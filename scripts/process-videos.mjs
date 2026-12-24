import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rawDir = path.resolve('public/videos/raw');
const outDir = path.resolve('public/videos');
const manifestPath = path.join(outDir, 'manifest.json');
const MAX_CLIP = 700 * 1024;
const MAX_TOTAL = 20 * 1024 * 1024;

if (!fs.existsSync(rawDir)) {
  console.log('No public/videos/raw/ directory found. See docs/VIDEO_TODO.md.');
  process.exit(0);
}

const files = fs.readdirSync(rawDir).filter((f) => /\.(mp4|mov|webm|mkv)$/i.test(f));
if (files.length === 0) {
  console.log('No raw clips in public/videos/raw/. See docs/VIDEO_TODO.md.');
  process.exit(0);
}

const clips = [];
let totalBytes = 0;

for (const file of files) {
  const action = path.parse(file).name.toLowerCase();
  const input = path.join(rawDir, file);
  const mp4 = path.join(outDir, `${action}.mp4`);
  const webm = path.join(outDir, `${action}.webm`);
  const poster = path.join(outDir, `${action}.jpg`);

  execFileSync('ffmpeg', ['-y', '-i', input, '-t', '6', '-vf', 'scale=-2:720', '-an', '-c:v', 'libx264', '-crf', '30', '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-i', input, '-t', '6', '-vf', 'scale=-2:720', '-an', '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', webm], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-i', input, '-frames:v', '1', '-vf', 'scale=-2:480', '-q:v', '6', poster], { stdio: 'inherit' });

  const mp4Size = fs.statSync(mp4).size;
  const webmSize = fs.statSync(webm).size;
  if (mp4Size > MAX_CLIP) throw new Error(`${action}.mp4 exceeds 700 KB (${mp4Size} bytes)`);
  totalBytes += mp4Size + webmSize;
  clips.push({
    action,
    mp4: `videos/${action}.mp4`,
    webm: `videos/${action}.webm`,
    poster: `videos/${action}.jpg`,
    sizeBytes: mp4Size,
    sourceUrl: 'TODO: fill source page URL',
    author: 'TODO: fill author',
    licence: 'TODO: fill licence name',
    licenceUrl: 'TODO: fill licence URL',
    durationSec: 6,
  });
}

if (totalBytes > MAX_TOTAL) throw new Error(`Total video size exceeds 20 MB (${totalBytes} bytes)`);
fs.writeFileSync(manifestPath, JSON.stringify({ clips, budgetPerClipBytes: MAX_CLIP, budgetTotalBytes: MAX_TOTAL }, null, 2));
console.log(`Processed ${clips.length} clips (${(totalBytes / 1024 / 1024).toFixed(2)} MB total).`);
