import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { image_search } from 'duckduckgo-images-api';

const recipesPath = path.resolve('src/data/recipes.json');
const outDir = path.resolve('public/local-photos');
const sourcesPath = path.resolve('data/local-photos-sources.json');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(sourcesPath), { recursive: true });

const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));
const sources = fs.existsSync(sourcesPath)
  ? JSON.parse(fs.readFileSync(sourcesPath, 'utf8'))
  : {};

const usedUrls = new Set(Object.values(sources).map((s) => s.url));
const usedHashes = new Set(Object.values(sources).map((s) => s.hash));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ffmpegBin = process.env.FFMPEG_BIN || 'ffmpeg';

const maxBatch = Number(process.env.MAX_DISHES || 30);
let tried = 0;
let saved = 0;
let consecutiveErrors = 0;

for (const r of recipes) {
  if (r.image) continue; // already has licensed photo
  const webpPath = path.join(outDir, `${r.id}.webp`);
  if (fs.existsSync(webpPath)) continue; // already fetched locally
  if (tried >= maxBatch) break;
  tried++;

  try {
    const results = await image_search({ query: `${r.name} food`, moderate: true });
    await sleep(500);
    const candidate = (results || []).find(
      (item) =>
        item.image &&
        item.width >= 400 &&
        item.width >= item.height &&
        /\.(jpe?g|png|webp)(\?|$)/i.test(item.image) &&
        !usedUrls.has(item.image),
    );
    if (!candidate) {
      consecutiveErrors = 0;
      continue;
    }

    const res = await fetch(candidate.image, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    if (usedHashes.has(hash)) continue;

    const tmpPath = path.join(outDir, `${r.id}.tmp`);
    fs.writeFileSync(tmpPath, buf);
    try {
      execFileSync(
        ffmpegBin,
        ['-y', '-i', tmpPath, '-vf', 'scale=640:-2', '-q:v', '75', webpPath],
        { stdio: 'ignore' },
      );
    } finally {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    }

    if (fs.existsSync(webpPath) && fs.statSync(webpPath).size <= 80 * 1024) {
      usedUrls.add(candidate.image);
      usedHashes.add(hash);
      sources[r.id] = { url: candidate.image, hash };
      fs.writeFileSync(sourcesPath, JSON.stringify(sources, null, 2));
      saved++;
      consecutiveErrors = 0;
      console.log(`[${tried}/${maxBatch}] + ${r.id}.webp`);
    } else if (fs.existsSync(webpPath)) {
      fs.unlinkSync(webpPath);
    }
  } catch {
    consecutiveErrors++;
    if (consecutiveErrors >= 5) {
      console.log('Repeated blocks/errors detected. Stopping cleanly to resume later.');
      break;
    }
  }
}

console.log(`Done: tried ${tried}, saved ${saved} local WebP photos.`);
