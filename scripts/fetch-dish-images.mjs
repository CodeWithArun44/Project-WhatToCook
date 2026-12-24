import fs from 'node:fs';
import path from 'node:path';

const recipesPath = path.resolve('src/data/recipes.json');
const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));

const UA = 'WhatToCookApp/1.0 (https://github.com/CodeWithArun44/what-to-cook; educational portfolio)';
const ALLOWED_LICENCES = new Set(['pd', 'cc0', 'by', 'by-sa', 'public domain', 'cc-by', 'cc-by-sa']);
const usedUrls = new Set(recipes.map((r) => r.image).filter(Boolean));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function titleMatches(title, dishName) {
  const t = (title || '').toLowerCase();
  const words = dishName
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);
  if (words.length === 0) return false;
  const hits = words.filter((w) => t.includes(w));
  return hits.length >= Math.min(2, words.length);
}

async function queryOpenverse(dishName) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    dishName,
  )}&license=pdm,cc0,by,by-sa&page_size=5`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    for (const item of data?.results || []) {
      const lic = (item.license || '').toLowerCase();
      if (!ALLOWED_LICENCES.has(lic)) continue;
      if (!item.url || usedUrls.has(item.url)) continue;
      if (!titleMatches(item.title, dishName)) continue;
      return {
        image: item.thumbnail || item.url,
        imageAuthor: item.creator || 'Unknown',
        imageSourceUrl: item.foreign_landing_url || item.url,
        imageLicence: (item.license || '').toUpperCase(),
      };
    }
  } catch {
    // ignore network errors
  }
  return null;
}

async function queryCommons(dishName) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    dishName,
  )}&gsrlimit=5&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=500&format=json`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      const imgUrl = info?.thumburl || info?.url;
      if (!imgUrl || usedUrls.has(imgUrl)) continue;
      if (!titleMatches(p.title, dishName)) continue;
      const meta = info?.extmetadata || {};
      const lic = (meta.LicenseShortName?.value || '').toLowerCase();
      if (!/(cc0|public domain|cc by|cc-by)/i.test(lic)) continue;
      return {
        image: imgUrl,
        imageAuthor: (meta.Artist?.value || 'Wikimedia Commons contributor').replace(/<[^>]+>/g, '').trim(),
        imageSourceUrl: info.descriptionurl || imgUrl,
        imageLicence: meta.LicenseShortName?.value || 'CC',
      };
    }
  } catch {
    // ignore network errors
  }
  return null;
}

let matched = 0;
const maxPerRun = Number(process.env.MAX_DISHES || 40);
let tried = 0;

for (const r of recipes) {
  if (r.image) continue;
  if (tried >= maxPerRun) break;
  tried++;

  let hit = await queryCommons(r.name);
  await sleep(350);
  if (!hit) {
    hit = await queryOpenverse(r.name);
    await sleep(350);
  }
  if (hit && !usedUrls.has(hit.image)) {
    usedUrls.add(hit.image);
    r.image = hit.image;
    r.imageAuthor = hit.imageAuthor;
    r.imageSourceUrl = hit.imageSourceUrl;
    r.imageLicence = hit.imageLicence;
    matched++;
    // Save progress after each matched dish so script can resume
    fs.writeFileSync(recipesPath, JSON.stringify(recipes, null, 2));
    console.log(`[${tried}/${maxPerRun}] + ${r.name} -> ${hit.imageLicence}`);
  }
}

console.log(`Run complete: tried ${tried}, matched ${matched} unique dish photos.`);
