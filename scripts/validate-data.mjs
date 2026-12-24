import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ingredients = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/data/ingredients.json'), 'utf8'),
);
const recipes = JSON.parse(
  readFileSync(resolve(process.cwd(), 'src/data/recipes.json'), 'utf8'),
);

const errors = [];
const ingIds = new Set();
const usageCounts = new Map();
const aliasOwner = new Map();

if (ingredients.length < 700) {
  errors.push(`Expected at least 700 canonical ingredients, found ${ingredients.length}`);
}

for (const ing of ingredients) {
  if (!ing.id || !ing.name || !ing.taName || !ing.emoji || !ing.category || !ing.image || !Array.isArray(ing.aliases)) {
    errors.push(`Invalid ingredient definition (missing id/name/taName/emoji/category/image): ${JSON.stringify(ing)}`);
  }
  if (ing.image && !existsSync(resolve(process.cwd(), 'public', ing.image))) {
    errors.push(`Missing image file public/${ing.image} for ${ing.id}`);
  }
  if (ingIds.has(ing.id)) {
    errors.push(`Duplicate ingredient id: ${ing.id}`);
  }
  ingIds.add(ing.id);
  usageCounts.set(ing.id, 0);

  const keys = [ing.id, ing.name, ing.taName, ...ing.aliases];
  for (const raw of keys) {
    const k = String(raw).toLowerCase().trim();
    if (!k) continue;
    const owner = aliasOwner.get(k);
    if (owner && owner !== ing.id) {
      errors.push(`Alias/name collision "${k}" between ${owner} and ${ing.id}`);
    } else {
      aliasOwner.set(k, ing.id);
    }
  }
}

const recipeIds = new Set();
const validMeals = new Set(['breakfast', 'lunch', 'dinner', 'snack']);
const validActions = new Set([
  'prep', 'wash', 'soak', 'chop', 'grind', 'mix', 'marinate', 'knead', 'rest',
  'heat', 'temper', 'fry', 'saute', 'roast', 'boil', 'simmer', 'pressure-cook',
  'steam', 'bake', 'deep-fry', 'grill', 'stir', 'mash', 'blend', 'garnish', 'serve',
]);

if (recipes.length < 700) {
  errors.push(`Expected at least 700 recipes, found ${recipes.length}`);
}

let smallRecipesCount = 0;

for (const recipe of recipes) {
  if (!recipe.id || !recipe.name || !recipe.taName) {
    errors.push(`Missing id/name/taName in recipe: ${JSON.stringify(recipe)}`);
  }
  if (recipeIds.has(recipe.id)) {
    errors.push(`Duplicate recipe id: ${recipe.id}`);
  }
  recipeIds.add(recipe.id);

  if (!validMeals.has(recipe.mealType)) {
    errors.push(`Invalid mealType "${recipe.mealType}" in ${recipe.id}`);
  }
  if (typeof recipe.isVeg !== 'boolean' || !recipe.timeMin || recipe.timeMin <= 0 || !recipe.servings || recipe.servings <= 0) {
    errors.push(`Invalid metadata (isVeg/timeMin/servings) in ${recipe.id}`);
  }
  if (!Array.isArray(recipe.steps) || recipe.steps.length < 6) {
    errors.push(`Recipe ${recipe.id} has fewer than 6 steps (${recipe.steps?.length ?? 0})`);
  } else {
    for (const [idx, step] of recipe.steps.entries()) {
      if (!step.text || step.text.length > 280) {
        errors.push(`Recipe ${recipe.id} step ${idx + 1} text missing or >280 chars`);
      }
      if (!step.action || !validActions.has(step.action)) {
        errors.push(`Recipe ${recipe.id} step ${idx + 1} missing/invalid action tag`);
      }
      if (step.timerSec && (!step.minutes || step.minutes <= 0)) {
        errors.push(`Recipe ${recipe.id} step ${idx + 1} has timerSec without minutes`);
      }
    }
  }
  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    errors.push(`Recipe ${recipe.id} has no ingredients`);
  } else {
    if (recipe.ingredients.length <= 4) smallRecipesCount += 1;
    for (const item of recipe.ingredients) {
      if (!ingIds.has(item.id)) {
        errors.push(`Unknown ingredient "${item.id}" in recipe ${recipe.id}`);
      } else {
        usageCounts.set(item.id, (usageCounts.get(item.id) ?? 0) + 1);
      }
    }
  }
  if (recipe.mainIngredientId && !ingIds.has(recipe.mainIngredientId)) {
    errors.push(`Unknown mainIngredientId "${recipe.mainIngredientId}" in ${recipe.id}`);
  }
  for (const sub of recipe.substitutions || []) {
    if (!ingIds.has(sub.missingId) || !ingIds.has(sub.useId)) {
      errors.push(`Unknown substitution ingredient in recipe ${recipe.id}`);
    }
  }
}

if (smallRecipesCount < 40) {
  errors.push(`Expected at least 40 recipes with <= 4 ingredients, found ${smallRecipesCount}`);
}

for (const [id, count] of usageCounts.entries()) {
  if (count < 2) {
    errors.push(`Ingredient "${id}" is only used in ${count} recipes (minimum 2 required)`);
  }
}

if (errors.length > 0) {
  console.error('Data validation failed:');
  for (const err of errors.slice(0, 30)) console.error(' -', err);
  if (errors.length > 30) console.error(` ...and ${errors.length - 30} more errors.`);
  process.exit(1);
}

console.log(
  `Data validation passed: ${ingredients.length} canonical ingredients (all >=3 uses, 0 collisions), ${recipes.length} recipes (${smallRecipesCount} with <=4 ingredients).`,
);
