import fs from 'node:fs';
import path from 'node:path';

const recipesPath = path.resolve('src/data/recipes.json');
const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));

async function fetchWikiImage(name) {
  const clean = name.replace(/\([^)]*\)/g, '').trim();
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean)}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'WhatToCookApp/1.0 (educational portfolio project)' },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.thumbnail?.source || null;
  } catch {
    return null;
  }
}

const CONCURRENCY = 20;
let updated = 0;
let processed = 0;

for (let i = 0; i < recipes.length; i += CONCURRENCY) {
  const batch = recipes.slice(i, i + CONCURRENCY);
  const results = await Promise.all(
    batch.map(async (r) => {
      if (r.image) return null;
      const img = await fetchWikiImage(r.name);
      return { r, img };
    }),
  );
  for (const item of results) {
    processed++;
    if (item && item.img) {
      item.r.image = item.img;
      updated++;
    }
  }
  if (processed % 200 === 0 || i + CONCURRENCY >= recipes.length) {
    console.log(`Processed ${processed}/${recipes.length} — found ${updated} Wikipedia dish photos`);
  }
}

fs.writeFileSync(recipesPath, JSON.stringify(recipes, null, 2));
console.log(`Done! Added Wikipedia profile photos to ${updated} dishes.`);
