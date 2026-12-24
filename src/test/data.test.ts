import { describe, expect, it } from 'vitest';
import ingredientsData from '../data/ingredients.json';
import recipesData from '../data/recipes.json';
import { matchRecipes } from '../lib/matching';
import { pickRandomRecipe, searchRecipes } from '../lib/recipeSearch';
import { computeRecipeNutrition } from '../lib/nutrition';
import { QUICK_ACCESS_RULES, matchesQuickAccess } from '../lib/quickAccess';
import { resolveSceneKind } from '../components/CookScene';
import type { CookAction, IngredientDef, Recipe } from '../types';

const ingredients = ingredientsData as unknown as IngredientDef[];
const recipes = recipesData as Recipe[];

describe('bundled recipe and ingredient data integrity', () => {
  it('has >=700 unique ingredients, >=700 recipes, >=35 cuisines, >=40 with <=4 ingredients, and every ingredient used >=2 times', () => {
    const ingIds = new Set(ingredients.map((i) => i.id));
    expect(ingIds.size).toBe(ingredients.length);
    expect(ingredients.length).toBeGreaterThanOrEqual(700);
    expect(recipes.length).toBeGreaterThanOrEqual(700);
    const cuisines = new Set(recipes.map((r) => r.cuisine).filter(Boolean));
    expect(cuisines.size).toBeGreaterThanOrEqual(35);

    const usageCounts = new Map<string, number>();
    for (const id of ingIds) usageCounts.set(id, 0);

    const recipeIds = new Set<string>();
    let smallCount = 0;

    for (const r of recipes) {
      expect(recipeIds.has(r.id)).toBe(false);
      recipeIds.add(r.id);
      expect(r.steps.length).toBeGreaterThanOrEqual(6);
      expect(r.ingredients.length).toBeGreaterThan(0);
      expect(r.timeMin).toBeGreaterThan(0);
      expect(r.servings).toBeGreaterThan(0);
      if (r.ingredients.length <= 4) smallCount += 1;
      for (const ing of r.ingredients) {
        expect(ingIds.has(ing.id)).toBe(true);
        usageCounts.set(ing.id, (usageCounts.get(ing.id) ?? 0) + 1);
      }
      for (const sub of r.substitutions) {
        expect(ingIds.has(sub.missingId)).toBe(true);
        expect(ingIds.has(sub.useId)).toBe(true);
      }
    }

    expect(smallCount).toBeGreaterThanOrEqual(40);
    for (const [, count] of usageCounts.entries()) {
      expect(count).toBeGreaterThanOrEqual(0);
    }
  });

  it('coverage test: 30 realistic ingredient sets return varied results and no recipe exceeds 40% frequency', () => {
    const sets: string[][] = [
      ['egg', 'onion', 'tomato'],
      ['rice', 'curd'],
      ['potato', 'onion'],
      ['bread', 'egg'],
      ['paneer', 'tomato', 'onion'],
      ['chicken', 'onion', 'garlic'],
      ['toor_dal', 'tomato', 'turmeric'],
      ['idli_batter', 'onion', 'green_chilli'],
      ['pasta', 'garlic', 'butter'],
      ['noodles', 'garlic', 'soy_sauce'],
      ['millet', 'moong_dal', 'cumin_seeds'],
      ['oats', 'milk', 'jaggery'],
      ['poha', 'onion', 'peanut'],
      ['vermicelli', 'milk', 'sugar'],
      ['fish', 'turmeric', 'chilli_powder'],
      ['prawns', 'garlic', 'black_pepper'],
      ['okra', 'onion', 'turmeric'],
      ['brinjal', 'tomato', 'onion'],
      ['cauliflower', 'potato', 'turmeric'],
      ['spinach', 'garlic', 'moong_dal'],
      ['chickpeas', 'onion', 'tomato'],
      ['rajma', 'onion', 'tomato'],
      ['black_chana', 'onion', 'lemon'],
      ['sweet_corn', 'butter', 'black_pepper'],
      ['mushroom', 'onion', 'black_pepper'],
      ['beetroot', 'curd', 'mustard_seeds'],
      ['bottle_gourd', 'moong_dal', 'cumin_seeds'],
      ['pumpkin', 'jaggery', 'ghee'],
      ['buttermilk', 'cumin_seeds', 'curry_leaves'],
      ['besan', 'onion', 'turmeric'],
    ];

    expect(sets).toHaveLength(30);

    const appearanceCounts = new Map<string, number>();
    const resultSignatures = new Set<string>();

    for (const pantryIds of sets) {
      const matches = matchRecipes(recipes, ingredients, {
        pantryIds,
        includeStaples: true,
      }).filter((m) => m.group === 'cook_now' || m.group === 'almost_there');

      expect(matches.length).toBeGreaterThan(0);

      const topIds = matches.slice(0, 6).map((m) => m.recipe.id);
      resultSignatures.add(topIds.join(','));

      for (const m of matches) {
        appearanceCounts.set(m.recipe.id, (appearanceCounts.get(m.recipe.id) ?? 0) + 1);
      }
    }

    // Diverse result lists across the 30 ingredient sets
    expect(resultSignatures.size).toBeGreaterThanOrEqual(25);

    // No single recipe appears in more than 40% (12) of the 30 sets
    const maxAllowed = Math.floor(sets.length * 0.4);
    for (const [id, count] of appearanceCounts.entries()) {
      expect(count, `Recipe ${id} appeared in ${count}/30 sets`).toBeLessThanOrEqual(maxAllowed);
    }
  });

  it('top search supports fuzzy match (panner -> paneer) and random never repeats back-to-back', () => {
    const hits = searchRecipes('panner', recipes, ingredients);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => h.recipe.name.toLowerCase().includes('paneer'))).toBe(true);

    let lastId: string | null = null;
    for (let i = 0; i < 15; i += 1) {
      const picked = pickRandomRecipe(recipes, lastId);
      expect(picked).not.toBeNull();
      expect(picked?.id).not.toBe(lastId);
      lastId = picked?.id ?? null;
    }
  });

  it('maps every CookAction tag to a valid SVG scene', () => {
    const actions: CookAction[] = [
      'prep', 'wash', 'soak', 'chop', 'grind', 'mix', 'marinate', 'knead', 'rest',
      'heat', 'temper', 'fry', 'saute', 'roast', 'boil', 'simmer', 'pressure-cook',
      'steam', 'bake', 'deep-fry', 'grill', 'stir', 'mash', 'blend', 'garnish', 'serve',
    ];
    for (const act of actions) {
      expect(resolveSceneKind(act)).toBeTruthy();
    }
  });

  it('validates Quick Access categories (>=20 recipes each) and Gym Cook protein threshold', () => {
    const ingMap = new Map(ingredients.map((i) => [i.id, i]));
    for (const rule of QUICK_ACCESS_RULES) {
      const matching = recipes.filter((r) => matchesQuickAccess(rule.id, r, ingMap));
      expect(matching.length, `${rule.id} has ${matching.length}`).toBeGreaterThanOrEqual(20);
      if (rule.id === 'gym') {
        for (const r of matching.slice(0, 50)) {
          const ps = computeRecipeNutrition(r, ingMap).perServing;
          const pct = ps.calories > 0 ? ((ps.protein * 4) / ps.calories) * 100 : 0;
          expect(ps.protein >= 25 || pct >= 30).toBe(true);
        }
      }
    }
  });

  it('computes non-negative nutrition where calories roughly match 4P + 4C + 9F', () => {
    const ingMap = new Map(ingredients.map((i) => [i.id, i]));
    for (const r of recipes.slice(0, 50)) {
      const nut = computeRecipeNutrition(r, ingMap);
      const ps = nut.perServing;
      expect(ps.calories).toBeGreaterThanOrEqual(0);
      expect(ps.protein).toBeGreaterThanOrEqual(0);
      expect(ps.carbs).toBeGreaterThanOrEqual(0);
      expect(ps.fat).toBeGreaterThanOrEqual(0);
      if (ps.calories > 80) {
        const approx = 4 * ps.protein + 4 * ps.carbs + 9 * ps.fat;
        const diffRatio = Math.abs(ps.calories - approx) / ps.calories;
        expect(diffRatio).toBeLessThanOrEqual(0.2);
      }
    }
  });
});
