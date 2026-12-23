import { describe, expect, it } from 'vitest';
import ingredients from '../data/ingredients.json';
import recipes from '../data/recipes.json';

describe('bundled recipe and ingredient data integrity', () => {
  it('has ~120 unique recipes and valid canonical ingredient references', () => {
    const ingIds = new Set(ingredients.map((i) => i.id));
    expect(ingIds.size).toBe(ingredients.length);
    expect(recipes.length).toBeGreaterThanOrEqual(115);

    const recipeIds = new Set<string>();
    for (const r of recipes) {
      expect(recipeIds.has(r.id)).toBe(false);
      recipeIds.add(r.id);
      expect(r.steps.length).toBeGreaterThan(0);
      expect(r.ingredients.length).toBeGreaterThan(0);
      for (const ing of r.ingredients) {
        expect(ingIds.has(ing.id)).toBe(true);
      }
      for (const sub of r.substitutions) {
        expect(ingIds.has(sub.missingId)).toBe(true);
        expect(ingIds.has(sub.useId)).toBe(true);
      }
    }
  });
});
