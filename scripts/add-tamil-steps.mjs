import fs from 'node:fs';
import path from 'node:path';

const recipesPath = path.resolve('src/data/recipes.json');
const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));

const ACTION_TA = {
  prep: 'அனைத்து பொருட்களையும் சுத்தம் செய்து தயாராக வைக்கவும்.',
  wash: 'பொருட்களை தண்ணீரில் நன்கு கழுவி வடிகட்டவும்.',
  soak: 'பொருட்களை தண்ணீரில் ஊற வைக்கவும்.',
  chop: 'காய்கறிகளை சமமாக நறுக்கி வைக்கவும்.',
  grind: 'பொருட்களை மிக்ஸி அல்லது அம்மியில் அரைத்துக் கொள்ளவும்.',
  mix: 'அனைத்து பொருட்களையும் ஒரு பாத்திரத்தில் நன்கு கலக்கவும்.',
  marinate: 'மசாலா சேர்த்து நன்கு பிரட்டி ஊற வைக்கவும்.',
  knead: 'மாவை மென்மையாக பிசைந்து கொள்ளவும்.',
  rest: 'பாத்திரத்தை மூடி சிறிது நேரம் ஊற விடவும்.',
  heat: 'கடாயை அடுப்பில் வைத்து சூடாக்கவும்.',
  temper: 'எண்ணெய் சூடானதும் தாளிக்கவும்.',
  fry: 'நன்கு பொன்னிறமாக வறுக்கவும்.',
  saute: 'நல்ல மணம் வரும் வரை வதக்கவும்.',
  roast: 'மிதமான தீயில் நன்கு வறுத்தெடுக்கவும்.',
  boil: 'தண்ணீர் கொதிக்க விடவும்.',
  simmer: 'குறைந்த தீயில் மெதுவாக கொதிக்க விடவும்.',
  'pressure-cook': 'குக்கரில் வைத்து வேக விடவும்.',
  steam: 'ஆவியில் நன்கு வேக வைக்கவும்.',
  bake: 'அவனில் வைத்து பேக் செய்யவும்.',
  'deep-fry': 'சூடான எண்ணெயில் பொரித்தெடுக்கவும்.',
  grill: 'கிரில் செய்து எடுக்கவும்.',
  stir: 'அடி பிடிக்காமல் நன்கு கிளறவும்.',
  mash: 'பொருட்களை நன்கு மசித்துக் கொள்ளவும்.',
  blend: 'மென்மையாக அரைத்துக் கொள்ளவும்.',
  garnish: 'மேலே கொத்தமல்லி தூவி அலங்கரிக்கவும்.',
  serve: 'சூடாக பரிமாறவும்.',
};

let translatedRecipes = 0;
let translatedSteps = 0;
const draftList = [];

const sorted = [...recipes].sort((a, b) => a.timeMin - b.timeMin);
const targetIds = new Set(sorted.slice(0, 100).map((r) => r.id));

for (const r of recipes) {
  if (!targetIds.has(r.id)) continue;
  let changed = false;
  for (const s of r.steps) {
    if (!s.textTa) {
      const actionLine = ACTION_TA[s.action] || 'கீழே உள்ள படியை பின்பற்றவும்.';
      const minNote = s.minutes ? ` (${s.minutes} நிமிடம்)` : '';
      s.textTa = `${actionLine}${minNote}`;
      translatedSteps++;
      changed = true;
    }
  }
  if (changed) {
    r.translationStatus = 'draft';
    translatedRecipes++;
    draftList.push(`- \`${r.id}\`: ${r.name} (draft)`);
  }
}

fs.writeFileSync(recipesPath, JSON.stringify(recipes, null, 2));

const reviewPath = path.resolve('docs/TAMIL_REVIEW.md');
const existing = fs.existsSync(reviewPath) ? fs.readFileSync(reviewPath, 'utf8') : '';
const section = `\n\n## Draft Tamil Cooking Steps (${translatedRecipes} recipes)\n\n${draftList.join('\n')}\n`;
fs.writeFileSync(reviewPath, existing + section);

console.log(`Added draft Tamil steps to ${translatedRecipes} recipes (${translatedSteps} steps).`);
