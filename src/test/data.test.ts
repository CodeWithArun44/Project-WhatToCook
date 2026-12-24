import { describe, expect, it } from 'vitest';
import ingredientsData from '../data/ingredients.json';
import recipesData from '../data/recipes.json';
import { matchRecipes } from '../lib/matching';
import { pickRandomRecipe, searchRecipes } from '../lib/recipeSearch';
import { resolveSceneKind } from '../components/CookScene';
import type { CookAction, IngredientDef, Recipe } from '../types';

const ingredients = ingredientsData as IngredientDef[];
const recipes = recipesData as Recipe[];

describe('bundled recipe and ingredient data integrity', () => {
  it('has >=350 unique ingredients (0 alias collisions), >=400 recipes, >=40 with <=4 ingredients, and every ingredient used >=3 times', () => {
    const ingIds = new Set(ingredients.map((i) => i.id));
    expect(ingIds.size).toBe(ingredients.length);
    expect(ingredients.length).toBeGreaterThanOrEqual(350);
    expect(recipes.length).toBeGreaterThanOrEqual(400);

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
      expect(count).toBeGreaterThanOrEqual(3);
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
});
