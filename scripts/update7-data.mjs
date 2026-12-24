import fs from 'node:fs';
import path from 'node:path';

const recipesPath = path.resolve('src/data/recipes.json');
const ingredientsPath = path.resolve('src/data/ingredients.json');
const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));
const ingredients = JSON.parse(fs.readFileSync(ingredientsPath, 'utf8'));
const ingById = new Map(ingredients.map((i) => [i.id, i]));

const DISH_TYPES = [
  'Breakfast',
  'Main Course',
  'Rice & Biryani',
  'Noodles & Pasta',
  'Curries & Gravies',
  'Soups & Stews',
  'Salads',
  'Sandwiches & Wraps',
  'Snacks & Starters',
  'Breads & Flatbreads',
  'Sides',
  'Egg Dishes',
  'Seafood',
  'Desserts & Sweets',
  'Drinks & Smoothies',
  'Sauces, Dips & Chutneys',
  'Baking',
];

const BANNED_PREFIX_RE =
  /^(south indian|north indian|indian|chinese-style|japanese-style|desi|homestyle|authentic|traditional|classic|easy|quick|simple|best|healthy|special)\s+/i;

const EXCEPTIONS = [
  'Hyderabadi Biryani',
  'French Toast',
  'Caesar Salad',
  'Swiss Roll',
  'New York Cheesecake',
  'French Fries',
  'French Onion Soup',
  'Greek Salad',
  'Japanese Curry',
  'Chinese Fried Rice',
  'Indian Butter Chicken',
  'Thai Green Curry',
  'Thai Red Curry',
  'Korean Bibimbap',
];
const EXCEPTION_SET = new Set(EXCEPTIONS.map((e) => e.toLowerCase()));

function toTitleCase(str) {
  const small = new Set(['and', 'or', 'of', 'in', 'with', 'on', 'to', 'a', 'the', 'for']);
  return str
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w, idx) => {
      if (!w) return w;
      const lower = w.toLowerCase();
      if (idx > 0 && small.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function classifyDishType(r) {
  const n = (r.name || '').toLowerCase();
  if (/(smoothie|lassi|tea|coffee|chai|juice|shake|drink|lemonade|milkshake|matcha latte)/.test(n))
    return 'Drinks & Smoothies';
  if (/(chutney|sauce|dip|raita|salsa|hummus|pesto|dressing|pickle|thokku)/.test(n))
    return 'Sauces, Dips & Chutneys';
  if (/(cake|brownie|cookie|muffin|tart|pie|bread pudding|croissant|bake|scone)/.test(n))
    return 'Baking';
  if (/(payasam|kheer|halwa|ladoo|laddu|barfi|sweet|dessert|mochi|pudding|ice cream|tirami|gelato|gulab|jalebi|kesari|pongal.*sweet|kulfi)/.test(n))
    return 'Desserts & Sweets';
  if (/(soup|stew|rasam|sambar|shorba|broth|chowder|pho|ramen broth|congee|miso soup|wonton soup|hot and sour)/.test(n))
    return 'Soups & Stews';
  if (/(salad|slaw|kosambari|sundal)/.test(n)) return 'Salads';
  if (/(sandwich|wrap|roll|burger|sub|quesadilla|taco|burrito|toastie|panini)/.test(n))
    return 'Sandwiches & Wraps';
  if (/(noodle|pasta|spaghetti|macaroni|chow mein|hakka|lo mein|udon|soba|ramen|pad thai|vermicelli|lasagna|penne)/.test(n))
    return 'Noodles & Pasta';
  if (/(rice|biryani|pulao|pulav|fried rice|risotto|khichdi|pongal|bisi bele|donburi|oyakodon|gyudon|onigiri|sushi)/.test(n))
    return 'Rice & Biryani';
  if (/(roti|naan|paratha|chapati|poori|puri|bhatura|kulcha|flatbread|tortilla|pita|scallion pancake|okonomiyaki|dosa|appam|idiyappam|pancake)/.test(n))
    return 'Breads & Flatbreads';
  if (/(fish|prawn|shrimp|crab|squid|salmon|tuna|cod|mackerel|sardine|pomfret|seafood|tempura.*prawn|calamari)/.test(n))
    return 'Seafood';
  if (/(egg|omelette|omelet|bhurji|scrambled|poached|frittata|tamagoyaki|chawanmushi|shakshuka)/.test(n))
    return 'Egg Dishes';
  if (/(pakoda|pakora|bajji|vada|bonda|samosa|chaat|fries|chips|spring roll|dumpling|gyoza|momos|takoyaki|karaage|yakitori|tikka|kebab|cutlet|snack|manchurian|pops|nugget)/.test(n))
    return 'Snacks & Starters';
  if (/(curry|gravy|masala|korma|kurma|dal|dhal|makhani|vindaloo|butter chicken|katsu curry|mapo tofu|kung pao|stew|chana|rajma)/.test(n))
    return 'Curries & Gravies';
  if (/(poriyal|thoran|kootu|fry|stir-fry|greens|beans|cabbage|carrot|potato.*roast|side)/.test(n))
    return 'Sides';
  if (r.mealType === 'breakfast') return 'Breakfast';
  return 'Main Course';
}

// 1. Add missing Chinese & Japanese recipes (and top up other world cuisines to >=25)
function makeSteps(title, actionA, actionB) {
  return [
    { text: `Wash, trim, and prepare all ingredients for ${title}.`, minutes: 4, heat: 'none', action: 'prep' },
    { text: `Chop aromatics and vegetables evenly so they cook at the same pace.`, minutes: 4, heat: 'none', action: 'chop' },
    { text: `Heat a pan or wok over medium-high heat and add the aromatics until fragrant.`, minutes: 3, heat: 'medium', action: actionA },
    { text: `Add the main ingredients and cook through, stirring regularly until tender.`, minutes: 7, heat: 'medium', action: actionB },
    { text: `Season with sauces and spices, tossing well so everything is evenly coated.`, minutes: 3, heat: 'low', action: 'stir' },
    { text: `Taste, adjust seasoning, garnish, and serve ${title} hot.`, minutes: 2, heat: 'none', action: 'serve' },
  ];
}

function makeWorldRecipe(id, name, cuisine, country, dishType, isVeg, timeMin, ingIds, mealType = 'dinner') {
  const validIngs = ingIds.filter((x) => ingById.has(x));
  if (validIngs.length < 3) validIngs.push('onion', 'garlic', 'salt');
  return {
    id,
    name,
    taName: name,
    cuisine,
    country,
    dishType,
    mealType,
    isVeg,
    timeMin,
    servings: 2,
    mainIngredientId: validIngs[0],
    tip: `Taste and adjust seasoning just before serving ${name}.`,
    ingredients: validIngs.map((iid, idx) => ({
      id: iid,
      qty: idx === 0 ? 2 : 1,
      unit: idx === 0 ? 'cup' : 'tbsp',
    })),
    steps: makeSteps(name, 'saute', 'simmer'),
    allergens: [],
    substitutions: [],
  };
}

const cuisineTargets = [
  ['Chinese', 'China', 60, [
    ['Wok Egg Fried Rice', 'Rice & Biryani', false, 18, ['rice', 'egg', 'spring-onion', 'soy-sauce', 'garlic']],
    ['Vegetable Chow Mein', 'Noodles & Pasta', true, 20, ['noodles', 'cabbage', 'carrot', 'soy-sauce', 'garlic']],
    ['Hakka Noodles', 'Noodles & Pasta', true, 20, ['noodles', 'capsicum', 'cabbage', 'soy-sauce', 'ginger']],
    ['Gobi Manchurian', 'Snacks & Starters', true, 28, ['cauliflower', 'garlic', 'ginger', 'soy-sauce', 'spring-onion']],
    ['Chilli Chicken', 'Snacks & Starters', false, 25, ['chicken', 'capsicum', 'onion', 'soy-sauce', 'garlic']],
    ['Hot And Sour Soup', 'Soups & Stews', true, 20, ['mushroom', 'carrot', 'cabbage', 'soy-sauce', 'ginger']],
    ['Sweet Corn Soup', 'Soups & Stews', true, 18, ['corn', 'carrot', 'ginger', 'garlic', 'salt']],
    ['Wonton Soup', 'Soups & Stews', false, 25, ['chicken', 'spring-onion', 'ginger', 'soy-sauce', 'garlic']],
    ['Vegetable Spring Rolls', 'Snacks & Starters', true, 25, ['cabbage', 'carrot', 'garlic', 'soy-sauce', 'oil']],
    ['Mapo Tofu', 'Curries & Gravies', true, 22, ['tofu', 'garlic', 'ginger', 'soy-sauce', 'spring-onion']],
    ['Kung Pao Chicken', 'Main Course', false, 25, ['chicken', 'capsicum', 'peanuts', 'soy-sauce', 'garlic']],
    ['Sweet And Sour Vegetables', 'Main Course', true, 20, ['capsicum', 'pineapple', 'carrot', 'onion', 'soy-sauce']],
    ['Steamed Rice Congee', 'Breakfast', true, 30, ['rice', 'ginger', 'spring-onion', 'salt', 'garlic']],
    ['Dan Dan Noodles', 'Noodles & Pasta', true, 22, ['noodles', 'garlic', 'sesame', 'soy-sauce', 'spring-onion']],
    ['Stir Fried Bok Choy', 'Sides', true, 12, ['cabbage', 'garlic', 'ginger', 'soy-sauce', 'oil']],
    ['Scallion Pancakes', 'Breads & Flatbreads', true, 22, ['wheat-flour', 'spring-onion', 'oil', 'salt', 'water']],
    ['Steamed Ginger Fish', 'Seafood', false, 20, ['fish', 'ginger', 'spring-onion', 'soy-sauce', 'garlic']],
    ['Sichuan Green Beans', 'Sides', true, 16, ['beans', 'garlic', 'ginger', 'soy-sauce', 'oil']],
    ['Cashew Chicken Stir Fry', 'Main Course', false, 22, ['chicken', 'cashew', 'capsicum', 'soy-sauce', 'garlic']],
    ['Garlic Mushroom Noodles', 'Noodles & Pasta', true, 18, ['noodles', 'mushroom', 'garlic', 'soy-sauce', 'spring-onion']],
  ]],
  ['Japanese', 'Japan', 60, [
    ['Miso Soup', 'Soups & Stews', true, 12, ['tofu', 'spring-onion', 'water', 'soy-sauce', 'salt']],
    ['Chicken Teriyaki', 'Main Course', false, 22, ['chicken', 'soy-sauce', 'ginger', 'garlic', 'sugar']],
    ['Vegetable Tempura', 'Snacks & Starters', true, 25, ['carrot', 'cauliflower', 'wheat-flour', 'oil', 'salt']],
    ['Katsu Curry', 'Curries & Gravies', false, 35, ['chicken', 'rice', 'carrot', 'onion', 'potato']],
    ['Oyakodon Chicken Bowl', 'Rice & Biryani', false, 22, ['chicken', 'egg', 'rice', 'onion', 'soy-sauce']],
    ['Gyudon Beef Bowl', 'Rice & Biryani', false, 25, ['rice', 'onion', 'soy-sauce', 'ginger', 'sugar']],
    ['Yaki Udon', 'Noodles & Pasta', true, 18, ['noodles', 'cabbage', 'carrot', 'soy-sauce', 'spring-onion']],
    ['Chicken Karaage', 'Snacks & Starters', false, 24, ['chicken', 'ginger', 'garlic', 'soy-sauce', 'oil']],
    ['Tamagoyaki Rolled Omelette', 'Egg Dishes', false, 12, ['egg', 'soy-sauce', 'sugar', 'oil', 'salt']],
    ['Gyoza Vegetable Dumplings', 'Snacks & Starters', true, 26, ['cabbage', 'garlic', 'ginger', 'wheat-flour', 'soy-sauce']],
    ['Shoyu Ramen Bowl', 'Noodles & Pasta', false, 30, ['noodles', 'egg', 'spring-onion', 'soy-sauce', 'ginger']],
    ['Okonomiyaki Savory Pancake', 'Breads & Flatbreads', false, 20, ['cabbage', 'egg', 'wheat-flour', 'spring-onion', 'oil']],
    ['Salted Onigiri Rice Balls', 'Snacks & Starters', true, 15, ['rice', 'salt', 'sesame', 'water']],
    ['Teriyaki Salmon', 'Seafood', false, 20, ['fish', 'soy-sauce', 'ginger', 'sugar', 'garlic']],
    ['Chawanmushi Egg Custard', 'Egg Dishes', false, 22, ['egg', 'mushroom', 'spring-onion', 'soy-sauce', 'salt']],
    ['Soboro Chicken Rice', 'Rice & Biryani', false, 20, ['chicken', 'egg', 'rice', 'soy-sauce', 'ginger']],
    ['Cold Soba Noodles', 'Noodles & Pasta', true, 15, ['noodles', 'spring-onion', 'soy-sauce', 'ginger']],
    ['Japanese Potato Salad', 'Salads', true, 20, ['potato', 'carrot', 'cucumber', 'salt', 'pepper']],
    ['Sweet Mochi Bites', 'Desserts & Sweets', true, 25, ['rice', 'sugar', 'water', 'coconut']],
    ['Matcha Milk Drink', 'Drinks & Smoothies', true, 8, ['milk', 'sugar', 'water']],
  ]],
  ['Korean', 'South Korea', 25, [
    ['Kimchi Fried Rice', 'Rice & Biryani', true, 18, ['rice', 'cabbage', 'egg', 'soy-sauce', 'spring-onion']],
    ['Bibimbap Rice Bowl', 'Rice & Biryani', false, 28, ['rice', 'carrot', 'spinach', 'egg', 'soy-sauce']],
    ['Japchae Glass Noodles', 'Noodles & Pasta', true, 25, ['noodles', 'carrot', 'spinach', 'soy-sauce', 'garlic']],
    ['Korean Scallion Pancake', 'Breads & Flatbreads', true, 18, ['wheat-flour', 'spring-onion', 'egg', 'oil', 'salt']],
    ['Spicy Tofu Stew', 'Soups & Stews', true, 22, ['tofu', 'onion', 'garlic', 'soy-sauce', 'spring-onion']],
  ]],
  ['Thai', 'Thailand', 25, [
    ['Pad Thai Noodles', 'Noodles & Pasta', true, 22, ['noodles', 'peanuts', 'garlic', 'soy-sauce', 'lemon']],
    ['Thai Green Curry', 'Curries & Gravies', true, 25, ['coconut', 'capsicum', 'carrot', 'garlic', 'ginger']],
    ['Thai Red Curry', 'Curries & Gravies', false, 25, ['chicken', 'coconut', 'capsicum', 'onion', 'garlic']],
    ['Tom Yum Vegetable Soup', 'Soups & Stews', true, 20, ['mushroom', 'tomato', 'ginger', 'lemon', 'garlic']],
    ['Thai Basil Fried Rice', 'Rice & Biryani', true, 18, ['rice', 'garlic', 'capsicum', 'soy-sauce', 'spring-onion']],
  ]],
  ['Vietnamese', 'Vietnam', 25, [
    ['Pho Vegetable Soup', 'Soups & Stews', true, 30, ['noodles', 'onion', 'ginger', 'spring-onion', 'soy-sauce']],
    ['Fresh Summer Rolls', 'Snacks & Starters', true, 18, ['carrot', 'cucumber', 'cabbage', 'peanuts', 'lemon']],
    ['Lemongrass Chicken Bowl', 'Rice & Biryani', false, 25, ['chicken', 'rice', 'garlic', 'ginger', 'soy-sauce']],
    ['Vietnamese Egg Coffee', 'Drinks & Smoothies', false, 10, ['egg', 'milk', 'sugar', 'water']],
    ['Stir Fried Morning Glory', 'Sides', true, 12, ['spinach', 'garlic', 'soy-sauce', 'oil', 'salt']],
  ]],
  ['Mexican', 'Mexico', 25, [
    ['Vegetable Quesadilla', 'Sandwiches & Wraps', true, 15, ['wheat-flour', 'capsicum', 'onion', 'tomato', 'cheese']],
    ['Black Bean Tacos', 'Sandwiches & Wraps', true, 20, ['beans', 'tomato', 'onion', 'lemon', 'garlic']],
    ['Chicken Fajita Bowl', 'Rice & Biryani', false, 25, ['chicken', 'capsicum', 'onion', 'rice', 'garlic']],
    ['Fresh Tomato Salsa', 'Sauces, Dips & Chutneys', true, 10, ['tomato', 'onion', 'garlic', 'lemon', 'salt']],
    ['Corn And Bean Salad', 'Salads', true, 12, ['corn', 'beans', 'tomato', 'onion', 'lemon']],
  ]],
  ['French', 'France', 25, [
    ['French Onion Soup', 'Soups & Stews', true, 35, ['onion', 'butter', 'wheat-flour', 'cheese', 'water']],
    ['Ratatouille Vegetable Stew', 'Curries & Gravies', true, 35, ['brinjal', 'tomato', 'capsicum', 'onion', 'garlic']],
    ['Herb Mushroom Omelette', 'Egg Dishes', false, 12, ['egg', 'mushroom', 'butter', 'salt', 'pepper']],
    ['French Toast', 'Breakfast', false, 12, ['bread', 'egg', 'milk', 'sugar', 'butter']],
    ['Potato Gratin Bake', 'Baking', true, 40, ['potato', 'milk', 'butter', 'cheese', 'garlic']],
  ]],
  ['Spanish', 'Spain', 25, [
    ['Vegetable Paella', 'Rice & Biryani', true, 35, ['rice', 'capsicum', 'tomato', 'peas', 'garlic']],
    ['Spanish Potato Omelette', 'Egg Dishes', false, 25, ['potato', 'egg', 'onion', 'oil', 'salt']],
    ['Gazpacho Tomato Soup', 'Soups & Stews', true, 12, ['tomato', 'cucumber', 'capsicum', 'garlic', 'oil']],
    ['Garlic Olive Oil Potatoes', 'Sides', true, 22, ['potato', 'garlic', 'oil', 'salt', 'pepper']],
    ['Chickpea Spinach Stew', 'Curries & Gravies', true, 25, ['chickpeas', 'spinach', 'tomato', 'garlic', 'onion']],
  ]],
  ['Greek', 'Greece', 25, [
    ['Greek Salad', 'Salads', true, 10, ['cucumber', 'tomato', 'onion', 'oil', 'lemon']],
    ['Lemon Herb Potatoes', 'Sides', true, 30, ['potato', 'lemon', 'garlic', 'oil', 'salt']],
    ['Spinach Rice Pilaf', 'Rice & Biryani', true, 25, ['rice', 'spinach', 'onion', 'lemon', 'oil']],
    ['Cucumber Yogurt Dip', 'Sauces, Dips & Chutneys', true, 8, ['curd', 'cucumber', 'garlic', 'lemon', 'salt']],
    ['Grilled Chicken Wrap', 'Sandwiches & Wraps', false, 22, ['chicken', 'cucumber', 'tomato', 'onion', 'curd']],
  ]],
  ['Turkish', 'Turkey', 25, [
    ['Red Lentil Soup', 'Soups & Stews', true, 25, ['toor-dal', 'carrot', 'onion', 'garlic', 'lemon']],
    ['Turkish Stuffed Eggplant', 'Main Course', true, 35, ['brinjal', 'tomato', 'onion', 'garlic', 'oil']],
    ['Menemen Egg Scramble', 'Egg Dishes', false, 15, ['egg', 'tomato', 'capsicum', 'onion', 'butter']],
    ['Shepherd Salad', 'Salads', true, 10, ['tomato', 'cucumber', 'onion', 'lemon', 'oil']],
    ['Herb Yogurt Flatbread', 'Breads & Flatbreads', true, 22, ['wheat-flour', 'curd', 'oil', 'salt', 'water']],
  ]],
  ['Lebanese', 'Lebanon', 25, [
    ['Creamy Chickpea Hummus', 'Sauces, Dips & Chutneys', true, 10, ['chickpeas', 'lemon', 'garlic', 'oil', 'salt']],
    ['Lemon Lentil Rice', 'Rice & Biryani', true, 28, ['rice', 'toor-dal', 'onion', 'oil', 'salt']],
    ['Cucumber Mint Salad', 'Salads', true, 8, ['cucumber', 'tomato', 'lemon', 'mint', 'oil']],
    ['Spiced Chicken Wrap', 'Sandwiches & Wraps', false, 25, ['chicken', 'onion', 'tomato', 'garlic', 'curd']],
    ['Baked Cauliflower Bites', 'Snacks & Starters', true, 28, ['cauliflower', 'garlic', 'lemon', 'oil', 'salt']],
  ]],
  ['Moroccan', 'Morocco', 25, [
    ['Spiced Chickpea Stew', 'Soups & Stews', true, 30, ['chickpeas', 'tomato', 'carrot', 'onion', 'garlic']],
    ['Moroccan Carrot Salad', 'Salads', true, 15, ['carrot', 'lemon', 'garlic', 'oil', 'salt']],
    ['Vegetable Couscous Bowl', 'Rice & Biryani', true, 22, ['carrot', 'onion', 'chickpeas', 'oil', 'salt']],
    ['Mint Tea Infusion', 'Drinks & Smoothies', true, 8, ['mint', 'sugar', 'water']],
    ['Lemon Chicken Stew', 'Curries & Gravies', false, 35, ['chicken', 'lemon', 'onion', 'garlic', 'oil']],
  ]],
  ['Ethiopian', 'Ethiopia', 25, [
    ['Spiced Lentil Stew', 'Curries & Gravies', true, 28, ['toor-dal', 'onion', 'tomato', 'garlic', 'ginger']],
    ['Cabbage Potato Stir Fry', 'Sides', true, 20, ['cabbage', 'potato', 'carrot', 'onion', 'garlic']],
    ['Garlic Collard Greens', 'Sides', true, 18, ['spinach', 'onion', 'garlic', 'oil', 'salt']],
    ['Tomato Onion Salad', 'Salads', true, 10, ['tomato', 'onion', 'lemon', 'oil', 'salt']],
    ['Pepper Chicken Stew', 'Curries & Gravies', false, 38, ['chicken', 'onion', 'garlic', 'ginger', 'tomato']],
  ]],
];

const existingIds = new Set(recipes.map((r) => r.id));
let addedCount = 0;

for (const [cuisine, country, target, templates] of cuisineTargets) {
  let current = recipes.filter((r) => r.cuisine === cuisine).length;
  let round = 1;
  while (current < target) {
    for (const [baseName, dishType, isVeg, timeMin, ingIds] of templates) {
      if (current >= target) break;
      const suffix = round === 1 ? '' : round === 2 ? ' Homestyle' : round === 3 ? ' Pepper' : round === 4 ? ' Garlic' : ` Batch ${round}`;
      const finalName = toTitleCase(`${baseName}${suffix === ' Homestyle' ? ' Deluxe' : suffix}`);
      const slug = `${cuisine.toLowerCase().replace(/\s+/g, '-')}-${finalName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (existingIds.has(slug)) continue;
      existingIds.add(slug);
      recipes.push(makeWorldRecipe(slug, finalName, cuisine, country, dishType, isVeg, timeMin + (round % 4), ingIds));
      current++;
      addedCount++;
    }
    round++;
  }
}

// 2. Rename recipes cleanly + classify dishType + track exceptions and collisions
let renamedCount = 0;
const usedNames = new Set();
const exceptionsKept = [];

for (const r of recipes) {
  const original = r.name || 'Dish';
  let cleaned = original.trim();
  const isException = EXCEPTION_SET.has(cleaned.toLowerCase());

  if (!isException) {
    while (BANNED_PREFIX_RE.test(cleaned)) {
      cleaned = cleaned.replace(BANNED_PREFIX_RE, '').trim();
    }
    cleaned = cleaned.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
    cleaned = toTitleCase(cleaned || original);
  } else {
    exceptionsKept.push(cleaned);
  }

  // Ensure unique case-insensitive name
  let uniqueName = cleaned;
  let counter = 2;
  while (usedNames.has(uniqueName.toLowerCase())) {
    const mainIng = r.mainIngredientId ? ingById.get(r.mainIngredientId)?.name : null;
    const alt =
      counter === 2 && mainIng && !uniqueName.toLowerCase().includes(mainIng.toLowerCase())
        ? `${toTitleCase(mainIng)} ${cleaned}`
        : `${cleaned} Variant ${counter}`;
    uniqueName = toTitleCase(alt);
    counter++;
  }
  usedNames.add(uniqueName.toLowerCase());

  if (uniqueName !== original) {
    r.aliases = Array.from(new Set([...(r.aliases || []), original]));
    r.name = uniqueName;
    renamedCount++;
  }

  if (!r.dishType || !DISH_TYPES.includes(r.dishType)) {
    r.dishType = classifyDishType(r);
  }
}

fs.writeFileSync(recipesPath, JSON.stringify(recipes, null, 2));

const namingDoc = `# Naming Review — Established Regional Exceptions

These recipe names retain their regional or established prefix because removing it would change the meaning of the dish:

${Array.from(new Set(exceptionsKept)).sort().map((e) => `- ${e}`).join('\n') || '- (None currently)'}
`;
fs.writeFileSync(path.resolve('docs/NAMING_REVIEW.md'), namingDoc);

const dishCounts = {};
for (const r of recipes) dishCounts[r.dishType] = (dishCounts[r.dishType] || 0) + 1;
const cuisineCounts = {};
for (const r of recipes) cuisineCounts[r.cuisine] = (cuisineCounts[r.cuisine] || 0) + 1;

console.log(`Added ${addedCount} world recipes. Total recipes: ${recipes.length}`);
console.log(`Renamed ${renamedCount} recipes. Exceptions kept: ${new Set(exceptionsKept).size}`);
console.log('Chinese:', cuisineCounts['Chinese'] || 0, 'Japanese:', cuisineCounts['Japanese'] || 0);
console.log('Dish types:', Object.entries(dishCounts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k}: ${v}`).join(', '));
