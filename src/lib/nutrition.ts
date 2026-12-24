import type { IngredientDef, NutritionPer100g, Recipe } from '../types';

export const DAILY_VALUES = {
  calories: 2000,
  protein: 50,
  carbs: 275,
  fibre: 28,
  fat: 78,
  satFat: 20,
  sugar: 50,
  sodiumMg: 2300,
  ironMg: 18,
  calciumMg: 1300,
  potassiumMg: 4700,
  vitAMcg: 900,
  vitCMg: 90,
  vitB12Mcg: 2.4,
  folateMcg: 400,
  magnesiumMg: 420,
  zincMg: 11,
} as const;

export interface DerivedDietaryTags {
  vegetarian: boolean;
  vegan: boolean;
  hasEgg: boolean;
  containsPork: boolean;
  containsSeafood: boolean;
  containsDairy: boolean;
  containsGluten: boolean;
  containsNuts: boolean;
}

export function deriveDietaryTags(
  recipe: Recipe,
  ingMap: Map<string, IngredientDef>,
): DerivedDietaryTags {
  let hasMeatOrFish = false;
  let hasEgg = false;
  let containsPork = false;
  let containsSeafood = false;
  let containsDairy = false;
  let containsGluten = false;
  let containsNuts = false;

  for (const item of recipe.ingredients) {
    const id = item.id.toLowerCase();
    const ing = ingMap.get(item.id);
    if (ing?.category === 'non-veg') {
      if (id.includes('egg')) {
        hasEgg = true;
      } else {
        hasMeatOrFish = true;
      }
      if (id.includes('pork') || id.includes('bacon') || id.includes('ham') || id.includes('sausage_pork')) {
        containsPork = true;
      }
      if (
        id.includes('fish') || id.includes('prawn') || id.includes('shrimp') ||
        id.includes('crab') || id.includes('squid') || id.includes('salmon') ||
        id.includes('cod') || id.includes('tuna') || id.includes('rohu') ||
        id.includes('seer') || id.includes('sardine') || id.includes('mackerel') ||
        id.includes('pomfret') || id.includes('anchovy') || id.includes('basa') ||
        id.includes('lobster') || id.includes('scallop') || id.includes('oyster')
      ) {
        containsSeafood = true;
      }
    }
    if (
      ing?.category === 'dairy' &&
      !id.includes('coconut') &&
      !id.includes('oat_milk') &&
      !id.includes('almond_milk') &&
      !id.includes('soy_milk')
    ) {
      containsDairy = true;
    }
    if (
      id.includes('wheat') || id.includes('maida') || id.includes('rava') ||
      id.includes('pasta') || id.includes('noodles') || id.includes('bread') ||
      id.includes('couscous') || id.includes('bulgur') || id.includes('farro') ||
      id.includes('rye') || id.includes('spelt') || id.includes('barley') ||
      id.includes('seitan') || id.includes('vermicelli') || id.includes('baguette') ||
      id.includes('brioche') || id.includes('tortilla')
    ) {
      if (!id.includes('corn_tortilla') && !id.includes('rice_noodles') && !id.includes('rice_vermicelli')) {
        containsGluten = true;
      }
    }
    if (
      id.includes('peanut') || id.includes('cashew') || id.includes('almond') ||
      id.includes('walnut') || id.includes('pistachio') || id.includes('pecan') ||
      id.includes('hazelnut') || id.includes('macadamia') || id.includes('pine_nut')
    ) {
      containsNuts = true;
    }
  }

  const vegetarian = !hasMeatOrFish && !hasEgg && recipe.isVeg;
  const vegan = vegetarian && !containsDairy;

  return {
    vegetarian,
    vegan,
    hasEgg,
    containsPork,
    containsSeafood,
    containsDairy,
    containsGluten,
    containsNuts,
  };
}

export function convertToGrams(
  qty: number,
  unit: string,
  ing: IngredientDef,
): number {
  const u = unit.toLowerCase().trim();
  const factor = ing.gramsPerUnit?.[u] ?? 100;
  return Math.max(0, qty * factor);
}

export interface RecipeNutrition {
  perServing: NutritionPer100g;
  per100g: NutritionPer100g;
  totalGrams: number;
  goodSources: string[];
  excellentSources: string[];
}

const ZERO_NUTRITION: NutritionPer100g = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fibre: 0,
  fat: 0,
  satFat: 0,
  sugar: 0,
  sodiumMg: 0,
  ironMg: 0,
  calciumMg: 0,
  potassiumMg: 0,
  vitAMcg: 0,
  vitCMg: 0,
  vitB12Mcg: 0,
  folateMcg: 0,
  magnesiumMg: 0,
  zincMg: 0,
};

const NUTRIENT_LABELS: [keyof NutritionPer100g, string, number][] = [
  ['protein', 'Protein', DAILY_VALUES.protein],
  ['fibre', 'Fibre', DAILY_VALUES.fibre],
  ['ironMg', 'Iron', DAILY_VALUES.ironMg],
  ['calciumMg', 'Calcium', DAILY_VALUES.calciumMg],
  ['potassiumMg', 'Potassium', DAILY_VALUES.potassiumMg],
  ['vitAMcg', 'Vitamin A', DAILY_VALUES.vitAMcg],
  ['vitCMg', 'Vitamin C', DAILY_VALUES.vitCMg],
  ['vitB12Mcg', 'Vitamin B12', DAILY_VALUES.vitB12Mcg],
  ['folateMcg', 'Folate', DAILY_VALUES.folateMcg],
  ['magnesiumMg', 'Magnesium', DAILY_VALUES.magnesiumMg],
  ['zincMg', 'Zinc', DAILY_VALUES.zincMg],
];

export function computeRecipeNutrition(
  recipe: Recipe,
  ingMap: Map<string, IngredientDef>,
): RecipeNutrition {
  const totals: NutritionPer100g = { ...ZERO_NUTRITION };
  let totalGrams = 0;

  const isDeepFry = recipe.steps.some((s) => s.action === 'deep-fry');

  for (const item of recipe.ingredients) {
    const ing = ingMap.get(item.id);
    if (!ing || !ing.nutritionPer100g) continue;

    let grams = convertToGrams(item.qty, item.unit, ing);
    // Oil absorption rule: for deep-frying with >= 100ml oil, count 12% absorbed oil
    if (isDeepFry && (item.id === 'oil' || item.id.endsWith('_oil')) && grams >= 100) {
      grams = grams * 0.12;
    }

    totalGrams += grams;
    const ratio = grams / 100;
    const n = ing.nutritionPer100g;

    totals.calories += n.calories * ratio;
    totals.protein += n.protein * ratio;
    totals.carbs += n.carbs * ratio;
    totals.fibre += n.fibre * ratio;
    totals.fat += n.fat * ratio;
    totals.satFat += n.satFat * ratio;
    totals.sugar += n.sugar * ratio;
    totals.sodiumMg += n.sodiumMg * ratio;
    totals.ironMg += n.ironMg * ratio;
    totals.calciumMg += n.calciumMg * ratio;
    totals.potassiumMg += n.potassiumMg * ratio;
    totals.vitAMcg += n.vitAMcg * ratio;
    totals.vitCMg += n.vitCMg * ratio;
    totals.vitB12Mcg += n.vitB12Mcg * ratio;
    totals.folateMcg += n.folateMcg * ratio;
    totals.magnesiumMg += n.magnesiumMg * ratio;
    totals.zincMg += n.zincMg * ratio;
  }

  const servings = Math.max(1, recipe.servings || 1);
  const perServing: NutritionPer100g = { ...ZERO_NUTRITION };
  const per100g: NutritionPer100g = { ...ZERO_NUTRITION };

  for (const key of Object.keys(ZERO_NUTRITION) as (keyof NutritionPer100g)[]) {
    perServing[key] = Math.round((totals[key] / servings) * 10) / 10;
    per100g[key] =
      totalGrams > 0 ? Math.round(((totals[key] / totalGrams) * 100) * 10) / 10 : 0;
  }

  const goodSources: string[] = [];
  const excellentSources: string[] = [];

  for (const [key, label, dv] of NUTRIENT_LABELS) {
    const pct = (perServing[key] / dv) * 100;
    if (pct >= 20) excellentSources.push(label);
    else if (pct >= 10) goodSources.push(label);
  }

  return {
    perServing,
    per100g,
    totalGrams: Math.round(totalGrams),
    goodSources,
    excellentSources,
  };
}
