import fs from 'node:fs';
import path from 'node:path';

const recipesPath = path.resolve('src/data/recipes.json');
const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));

const cache = new Map();

async function searchWikiPhoto(query) {
  const key = query.toLowerCase();
  if (cache.has(key)) return cache.get(key);

  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query,
  )}&gsrlimit=1&prop=pageimages&pithumbsize=500&format=json`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'WhatToCookApp/1.0 (educational portfolio project)' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      cache.set(key, null);
      return null;
    }
    const data = await res.json();
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    const img = pages[0]?.thumbnail?.source || null;
    cache.set(key, img);
    return img;
  } catch {
    cache.set(key, null);
    return null;
  }
}

function getSearchTerm(r) {
  const words = r.name
    .replace(/\([^)]*\)/g, '')
    .trim()
    .split(/\s+/);
  // Last 2 words usually capture the core dish (e.g. "Chicken Biryani", "Coconut Poriyal", "Orange Juice")
  return words.slice(-2).join(' ') || r.dishType || 'food';
}

const uniqueTerms = Array.from(new Set(recipes.map(getSearchTerm)));
console.log(`Fetching Wikipedia photos for ${uniqueTerms.length} unique dish terms...`);

const CONCURRENCY = 15;
for (let i = 0; i < uniqueTerms.length; i += CONCURRENCY) {
  await Promise.all(uniqueTerms.slice(i, i + CONCURRENCY).map(searchWikiPhoto));
}

let matched = 0;
for (const r of recipes) {
  const term = getSearchTerm(r);
  const img = cache.get(term.toLowerCase());
  if (img) {
    r.image = img;
    matched++;
  }
}

fs.writeFileSync(recipesPath, JSON.stringify(recipes, null, 2));
console.log(`Matched ${matched}/${recipes.length} recipes with Wikipedia dish photos!`);
