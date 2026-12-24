import { readFileSync } from 'node:fs';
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

for (const ing of ingredients) {
  if (!ing.id || !ing.name || !ing.taName || !Array.isArray(ing.aliases)) {
    errors.push(`Invalid ingredient definition: ${JSON.stringify(ing)}`);
  }
  if (ingIds.has(ing.id)) {
    errors.push(`Duplicate ingredient id: ${ing.id}`);
  }
  ingIds.add(ing.id);
  usageCounts.set(ing.id, 0);
}

const recipeIds = new Set();
const validMeals = new Set(['breakfast', 'lunch', 'dinner', 'snack']);

if (recipes.length < 250) {
  errors.push(`Expected at least 250 recipes, found ${recipes.length}`);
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
  if (!Array.isArray(recipe.steps) || recipe.steps.length === 0) {
    errors.push(`Recipe ${recipe.id} has no steps`);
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
  if (count < 5) {
    errors.push(`Ingredient "${id}" is only used in ${count} recipes (minimum 5 required)`);
  }
}

if (errors.length > 0) {
  console.error('Data validation failed:');
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

console.log(
  `Data validation passed: ${ingredients.length} canonical ingredients (all >=5 uses), ${recipes.length} recipes (${smallRecipesCount} with <=4 ingredients).`,
);
