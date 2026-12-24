import fs from 'node:fs';
import path from 'node:path';

const recipesPath = path.resolve('src/data/recipes.json');
const ingredientsPath = path.resolve('src/data/ingredients.json');
const archiveDir = path.resolve('data/archive');
fs.mkdirSync(archiveDir, { recursive: true });

const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));
const ingredients = JSON.parse(fs.readFileSync(ingredientsPath, 'utf8'));
const ingById = new Map(ingredients.map((i) => [i.id, i]));

// 1. Add any missing juice ingredients
const newIngredients = [
  ['mosambi', 'Mosambi (Sweet Lime)', 'சாத்துக்குடி', ['sweet lime', 'sathukudi'], 'other', '🍊'],
  ['amla', 'Amla (Gooseberry)', 'நெல்லிக்காய்', ['indian gooseberry', 'nellikkai'], 'other', '🍏'],
  ['sugarcane', 'Sugarcane', 'கரும்பு', ['karumbu'], 'other', '🎋'],
  ['tender-coconut', 'Tender Coconut', 'இளநீர்', ['ilaneer', 'coconut water'], 'other', '🥥'],
  ['celery', 'Celery', 'செலரி', ['celery stalk'], 'vegetables', '🥬'],
  ['kiwi', 'Kiwi', 'கிவி', ['kiwi fruit'], 'other', '🥝'],
  ['strawberry', 'Strawberry', 'ஸ்ட்ராபெரி', ['strawberries'], 'other', '🍓'],
  ['dragon-fruit', 'Dragon Fruit', 'டிராகன் பழம்', ['pitaya'], 'other', '🐉'],
  ['lychee', 'Lychee', 'லிச்சி', ['litchi'], 'other', '🍒'],
  ['pear', 'Pear', 'பேரிக்காய்', ['pears'], 'other', '🍐'],
  ['plum', 'Plum', 'பிளம்', ['plums'], 'other', '🟣'],
  ['peach', 'Peach', 'பீச்', ['peaches'], 'other', '🍑'],
  ['jackfruit', 'Jackfruit', 'பலாப்பழம்', ['palapazham'], 'other', '🍈'],
  ['muskmelon', 'Muskmelon', 'முலாம்பழம்', ['cantaloupe', 'kharbuja'], 'other', '🍈'],
  ['pomegranate', 'Pomegranate', 'மாதுளை', ['anar', 'mathulai'], 'other', '🍎'],
  ['guava', 'Guava', 'கொய்யா', ['koyya'], 'other', '🍐'],
  ['papaya', 'Papaya', 'பப்பாளி', ['pappali'], 'other', '🥭'],
];

const defaultNutrition = {
  calories: 48,
  protein: 0.7,
  carbs: 11.5,
  fibre: 2.0,
  fat: 0.2,
  satFat: 0.0,
  sugar: 8.5,
  sodiumMg: 4,
  ironMg: 0.3,
  calciumMg: 18,
  potassiumMg: 180,
  vitAMcg: 25,
  vitCMg: 28,
  vitB12Mcg: 0,
  folateMcg: 14,
  magnesiumMg: 12,
  zincMg: 0.15,
};

let addedIngs = 0;
for (const [id, name, taName, aliases, category, emoji] of newIngredients) {
  if (!ingById.has(id)) {
    const def = {
      id,
      name,
      taName,
      aliases,
      isStaple: false,
      category,
      emoji,
      image: `ingredients/${category}.svg`,
      costTier: 'cheap',
      gramsPerUnit: { cup: 150, piece: 120, tbsp: 15, tsp: 5, g: 1, ml: 1 },
      nutritionPer100g: defaultNutrition,
      nutritionSource: 'estimated',
    };
    ingredients.push(def);
    ingById.set(id, def);
    addedIngs++;
  }
}

// 2. Archive template / repetitive / made-up dishes while keeping >= 12 per cuisine
const TEMPLATE_RE = /(Herb Salad|Skillet Bowl|Variant \d+|Batch \d+)$/i;
const cuisineCounts = new Map();
for (const r of recipes) {
  const c = r.cuisine || 'International';
  cuisineCounts.set(c, (cuisineCounts.get(c) ?? 0) + 1);
}

const kept = [];
const removed = [];
const seenNames = new Set();

for (const r of recipes) {
  const c = r.cuisine || 'International';
  const count = cuisineCounts.get(c) ?? 0;
  const isTemplate = TEMPLATE_RE.test(r.name);
  const isDup = seenNames.has(r.name.toLowerCase());

  if ((isTemplate || isDup) && count > 12) {
    removed.push({
      id: r.id,
      name: r.name,
      cuisine: c,
      reason: isDup ? 'duplicate-name' : 'template-generated',
    });
    cuisineCounts.set(c, count - 1);
  } else {
    seenNames.add(r.name.toLowerCase());
    kept.push(r);
  }
}

// 3. Add 40 Fresh Juices & Smoothies (6 no-fire steps each)
function makeJuice(id, name, taName, ingIds, timeMin = 6) {
  const validIngs = ingIds.filter((x) => ingById.has(x));
  return {
    id,
    name,
    taName,
    cuisine: 'International',
    country: 'Global',
    dishType: 'Drinks & Smoothies',
    mealType: 'snack',
    isVeg: true,
    timeMin,
    servings: 2,
    mainIngredientId: validIngs[0],
    tip: `Serve ${name} chilled right away for the best flavour and vitamins.`,
    ingredients: [
      ...validIngs.map((iid, idx) => ({
        id: iid,
        qty: idx === 0 ? 2 : 1,
        unit: idx === 0 ? 'cup' : 'tbsp',
      })),
      { id: 'water', qty: 1, unit: 'cup' },
    ],
    steps: [
      { text: `Wash the fresh produce thoroughly under cold running water.`, minutes: 1, heat: 'none', action: 'wash' },
      { text: `Peel, core, or deseed the main ingredients as needed.`, minutes: 2, heat: 'none', action: 'prep' },
      { text: `Chop into small even chunks so they blend smoothly.`, minutes: 1, heat: 'none', action: 'chop' },
      { text: `Add everything to a blender with chilled water and blend until smooth.`, minutes: 1, heat: 'none', action: 'blend' },
      { text: `Strain if desired and stir well to combine.`, minutes: 1, heat: 'none', action: 'stir' },
      { text: `Pour into glasses and serve ${name} immediately.`, minutes: 1, heat: 'none', action: 'serve' },
    ],
    allergens: [],
    substitutions: [],
    translationStatus: 'draft',
  };
}

const juiceSpecs = [
  ['fresh-orange-juice', 'Fresh Orange Juice', 'ஆரஞ்சு ஜூஸ்', ['orange', 'lemon']],
  ['mosambi-juice', 'Mosambi Sweet Lime Juice', 'சாத்துக்குடி ஜூஸ்', ['mosambi', 'lemon']],
  ['watermelon-juice', 'Watermelon Mint Juice', 'தர்பூசணி ஜூஸ்', ['watermelon', 'mint', 'lemon']],
  ['pineapple-juice', 'Fresh Pineapple Juice', 'அன்னாசி பழ ஜூஸ்', ['pineapple', 'ginger']],
  ['apple-juice', 'Crisp Apple Juice', 'ஆப்பிள் ஜூஸ்', ['apple', 'lemon']],
  ['pomegranate-juice', 'Pomegranate Juice', 'மாதுளை ஜூஸ்', ['pomegranate', 'lemon']],
  ['grape-juice', 'Black Grape Juice', 'திராட்சை ஜூஸ்', ['grapes', 'lemon']],
  ['mango-juice', 'Fresh Mango Juice', 'மாம்பழ ஜூஸ்', ['mango', 'lemon']],
  ['papaya-juice', 'Papaya Lime Juice', 'பப்பாளி ஜூஸ்', ['papaya', 'lemon']],
  ['guava-juice', 'Pink Guava Juice', 'கொய்யா ஜூஸ்', ['guava', 'lemon']],
  ['banana-smoothie', 'Creamy Banana Smoothie', 'வாழைப்பழ ஸ்மூத்தி', ['banana', 'milk']],
  ['muskmelon-juice', 'Muskmelon Juice', 'முலாம்பழ ஜூஸ்', ['muskmelon', 'lemon']],
  ['fresh-lemon-juice', 'Classic Lemon Juice', 'எலுமிச்சை ஜூஸ்', ['lemon', 'sugar']],
  ['carrot-juice', 'Fresh Carrot Juice', 'கேரட் ஜூஸ்', ['carrot', 'ginger', 'lemon']],
  ['beetroot-juice', 'Beetroot Lemon Juice', 'பீட்ரூட் ஜூஸ்', ['beetroot', 'lemon', 'ginger']],
  ['abc-juice', 'ABC Apple Beetroot Carrot Juice', 'ஏபிசி ஜூஸ்', ['apple', 'beetroot', 'carrot']],
  ['cucumber-mint-juice', 'Cucumber Mint Cooler', 'வெள்ளரி புதினா ஜூஸ்', ['cucumber', 'mint', 'lemon']],
  ['amla-juice', 'Amla Ginger Juice', 'நெல்லிக்காய் ஜூஸ்', ['amla', 'ginger', 'lemon']],
  ['sugarcane-juice', 'Sugarcane Ginger Lime', 'கரும்பு ஜூஸ்', ['sugarcane', 'ginger', 'lemon']],
  ['tender-coconut-water', 'Tender Coconut Cooler', 'இளநீர்', ['tender-coconut', 'mint']],
  ['spinach-apple-green-juice', 'Spinach Apple Green Juice', 'பசலை ஆப்பிள் ஜூஸ்', ['spinach', 'apple', 'lemon']],
  ['celery-green-juice', 'Celery Lemon Juice', 'செலரி ஜூஸ்', ['celery', 'apple', 'lemon']],
  ['ginger-lemon-juice', 'Ginger Lemon Shot', 'இஞ்சி எலுமிச்சை ஜூஸ்', ['ginger', 'lemon', 'honey']],
  ['tomato-juice', 'Spiced Tomato Juice', 'தக்காளி ஜூஸ்', ['tomato', 'pepper', 'lemon']],
  ['kiwi-juice', 'Kiwi Lime Juice', 'கிவி ஜூஸ்', ['kiwi', 'lemon']],
  ['strawberry-juice', 'Fresh Strawberry Juice', 'ஸ்ட்ராபெரி ஜூஸ்', ['strawberry', 'lemon']],
  ['dragon-fruit-juice', 'Dragon Fruit Cooler', 'டிராகன் பழ ஜூஸ்', ['dragon-fruit', 'lemon']],
  ['lychee-juice', 'Chilled Lychee Juice', 'லிச்சி ஜூஸ்', ['lychee', 'lemon']],
  ['pear-juice', 'Fresh Pear Juice', 'பேரிக்காய் ஜூஸ்', ['pear', 'ginger']],
  ['plum-juice', 'Tangy Plum Juice', 'பிளம் ஜூஸ்', ['plum', 'lemon']],
  ['peach-juice', 'Sweet Peach Juice', 'பீச் ஜூஸ்', ['peach', 'lemon']],
  ['jackfruit-smoothie', 'Jackfruit Banana Smoothie', 'பலாப்பழ ஸ்மூத்தி', ['jackfruit', 'banana', 'milk']],
  ['banana-dates-shake', 'Banana Dates Shake', 'வாழைப்பழ பேரீச்சம்பழ ஷேக்', ['banana', 'dates', 'milk']],
  ['mixed-fruit-juice', 'Mixed Fruit Juice', 'கலவை பழ ஜூஸ்', ['apple', 'mango', 'orange']],
  ['mint-lemonade', 'Mint Lemonade', 'புதினா எலுமிச்சை ஜூஸ்', ['lemon', 'mint', 'sugar']],
  ['jaljeera-cooler', 'Jaljeera Spiced Cooler', 'ஜல்ஜீரா', ['mint', 'cumin', 'lemon']],
  ['carrot-orange-juice', 'Carrot Orange Glow Juice', 'கேரட் ஆரஞ்சு ஜூஸ்', ['carrot', 'orange', 'ginger']],
  ['beetroot-carrot-juice', 'Beetroot Carrot Juice', 'பீட்ரூட் கேரட் ஜூஸ்', ['beetroot', 'carrot', 'lemon']],
  ['pineapple-mint-juice', 'Pineapple Mint Cooler', 'அன்னாசி புதினா ஜூஸ்', ['pineapple', 'mint', 'lemon']],
  ['watermelon-ginger-juice', 'Watermelon Ginger Juice', 'தர்பூசணி இஞ்சி ஜூஸ்', ['watermelon', 'ginger', 'lemon']],
];

const keptIds = new Set(kept.map((r) => r.id));
let addedJuices = 0;
for (const [id, name, taName, ingIds] of juiceSpecs) {
  if (!keptIds.has(id) && !seenNames.has(name.toLowerCase())) {
    kept.push(makeJuice(id, name, taName, ingIds));
    keptIds.add(id);
    seenNames.add(name.toLowerCase());
    addedJuices++;
  }
}

fs.writeFileSync(ingredientsPath, JSON.stringify(ingredients, null, 2));
fs.writeFileSync(recipesPath, JSON.stringify(kept, null, 2));
fs.writeFileSync(path.join(archiveDir, 'removed-recipes.json'), JSON.stringify(removed, null, 2));

console.log(`Added ${addedIngs} ingredients. Removed ${removed.length} template/duplicate recipes. Kept ${kept.length - addedJuices} + added ${addedJuices} juices = ${kept.length} total.`);
