import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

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
const UA = 'WhatToCookLocal/1.0 (https://github.com/CodeWithArun44/what-to-cook)';

async function searchOpenverse(query) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=5`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const data = await res.json();
    for (const item of data?.results || []) {
      const imgUrl = item.url || item.thumbnail;
      if (!imgUrl || usedUrls.has(imgUrl)) continue;
      if (item.width && item.height && (item.width < 400 || item.width < item.height)) continue;
      return imgUrl;
    }
  } catch {
    // ignore
  }
  return null;
}

async function searchCommons(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query,
  )}&gsrlimit=5&prop=imageinfo&iiprop=url|size&iiurlwidth=640&format=json`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      const imgUrl = info?.thumburl || info?.url;
      if (!imgUrl || usedUrls.has(imgUrl)) continue;
      if (info?.width && info?.height && (info.width < 400 || info.width < info.height)) continue;
      return imgUrl;
    }
  } catch {
    // ignore
  }
  return null;
}

const maxBatch = Number(process.env.MAX_DISHES || 50);
let tried = 0;
let saved = 0;

for (const r of recipes) {
  if (r.image) continue;
  const webpPath = path.join(outDir, `${r.id}.webp`);
  if (fs.existsSync(webpPath)) continue;
  if (tried >= maxBatch) break;
  tried++;

  const queries = [
    `${r.name} food plated`,
    `${r.name} recipe`,
    ...(r.aliases || []).slice(0, 1),
    `${r.name} dish`,
  ];

  let imgUrl = null;
  for (const q of queries) {
    imgUrl = await searchOpenverse(q);
    await sleep(250);
    if (imgUrl) break;
    imgUrl = await searchCommons(q);
    await sleep(250);
    if (imgUrl) break;
  }

  if (!imgUrl) continue;

  try {
    const res = await fetch(imgUrl, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(7000) });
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
      usedUrls.add(imgUrl);
      usedHashes.add(hash);
      sources[r.id] = { url: imgUrl, hash };
      fs.writeFileSync(sourcesPath, JSON.stringify(sources, null, 2));
      saved++;
      console.log(`[${tried}/${maxBatch}] + ${r.id}.webp`);
    } else if (fs.existsSync(webpPath)) {
      fs.unlinkSync(webpPath);
    }
  } catch {
    // skip failed download
  }
}

console.log(`Done: tried ${tried}, saved ${saved} local WebP photos.`);
