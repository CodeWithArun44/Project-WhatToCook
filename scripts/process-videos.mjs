import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const sourceDir = fs.existsSync('C:\\Users\\natra\\Videos\\WhatToCook')
  ? 'C:\\Users\\natra\\Videos\\WhatToCook'
  : path.resolve('public/videos/raw');
const outDir = path.resolve('public/videos');
const manifestPath = path.join(outDir, 'manifest.json');
const MAX_CLIP = 700 * 1024;
const MAX_TOTAL = 20 * 1024 * 1024;

const ACTION_MAP = {
  'baking.mp4': ['bake'],
  'Boiling.mp4': ['boil', 'simmer'],
  'chopping.mp4': ['chop', 'prep'],
  'Deepfry.mp4': ['deep-fry'],
  'flame.mp4': ['heat', 'temper', 'roast'],
  'fry.mp4': ['fry', 'saute'],
  'garnish.mp4': ['garnish', 'serve'],
  'grill.mp4': ['grill'],
  'Grind.mp4': ['grind', 'blend', 'mash'],
  'knead.mp4': ['knead'],
  'Marinatingspicies.mp4': ['marinate', 'rest', 'soak'],
  'Rinsing.mp4': ['wash'],
  'steam.mp4': ['steam', 'pressure-cook'],
  'stir.mp4': ['stir', 'mix'],
};

const ffmpegBin = process.env.FFMPEG_BIN || 'ffmpeg';
const files = fs.readdirSync(sourceDir).filter((f) => /\.(mp4|mov|webm|mkv)$/i.test(f));

const clips = [];
let totalBytes = 0;

for (const file of files) {
  const baseName = path.parse(file).name.toLowerCase();
  const actions = ACTION_MAP[file] || [baseName];
  const input = path.join(sourceDir, file);
  const mp4 = path.join(outDir, `${baseName}.mp4`);
  const poster = path.join(outDir, `${baseName}.jpg`);

  // Uniform 16:9 (1280x720) center crop, 6s loop, no audio, <= 700 KB
  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-i',
      input,
      '-t',
      '6',
      '-vf',
      'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1',
      '-an',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '32',
      '-maxrate',
      '800k',
      '-bufsize',
      '1200k',
      '-movflags',
      '+faststart',
      mp4,
    ],
    { stdio: 'inherit' },
  );

  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-i',
      mp4,
      '-frames:v',
      '1',
      '-vf',
      'scale=640:360',
      '-q:v',
      '6',
      poster,
    ],
    { stdio: 'inherit' },
  );

  const mp4Size = fs.statSync(mp4).size;
  if (mp4Size > MAX_CLIP) {
    throw new Error(`${baseName}.mp4 exceeds 700 KB (${mp4Size} bytes)`);
  }
  totalBytes += mp4Size;

  for (const action of actions) {
    clips.push({
      action,
      mp4: `videos/${baseName}.mp4`,
      poster: `videos/${baseName}.jpg`,
      sizeBytes: mp4Size,
      aspectRatio: '16:9',
      resolution: '1280x720',
      source: 'User-provided local footage',
      durationSec: 6,
    });
  }
}

if (totalBytes > MAX_TOTAL) {
  throw new Error(`Total video size exceeds 20 MB (${totalBytes} bytes)`);
}

fs.writeFileSync(
  manifestPath,
  JSON.stringify(
    { clips, budgetPerClipBytes: MAX_CLIP, budgetTotalBytes: MAX_TOTAL },
    null,
    2,
  ),
);
console.log(
  `Processed ${files.length} unique clips covering ${clips.length} action tags (${(
    totalBytes /
    1024 /
    1024
  ).toFixed(2)} MB total).`,
);
