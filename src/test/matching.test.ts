import { describe, expect, it } from 'vitest';
import {
  buildAliasIndex,
  matchRecipes,
  resolveIngredientId,
} from '../lib/matching';
import { parseIngredientInput } from '../lib/ingredientInput';
import { scaleQuantity } from '../lib/scale';
import type { IngredientDef, Recipe } from '../types';

const INGREDIENTS: IngredientDef[] = [
  { id: 'onion', name: 'Onion', taName: 'வெங்காயம்', aliases: ['vengayam', 'pyaz'], isStaple: false },
  { id: 'tomato', name: 'Tomato', taName: 'தக்காளி', aliases: ['thakkali'], isStaple: false },
  { id: 'curd', name: 'Curd', taName: 'தயிர்', aliases: ['yogurt', 'thayir'], isStaple: false },
  { id: 'buttermilk', name: 'Buttermilk', taName: 'மோர்', aliases: ['mor'], isStaple: false },
  { id: 'coriander', name: 'Coriander Leaves', taName: 'கொத்தமல்லி', aliases: ['cilantro'], isStaple: false },
  { id: 'salt', name: 'Salt', taName: 'உப்பு', aliases: ['uppu'], isStaple: true },
  { id: 'oil', name: 'Cooking Oil', taName: 'சமையல் எண்ணெய்', aliases: ['oil'], isStaple: true },
  { id: 'peanut', name: 'Peanut', taName: 'வேர்க்கடலை', aliases: ['verkadalai'], isStaple: false },
];

const RECIPES: Recipe[] = [
  {
    id: 'r-onion-raita',
    name: 'Onion Raita',
    taName: 'வெங்காய தயிர் பச்சடி',
    mealType: 'lunch',
    isVeg: true,
    timeMin: 5,
    servings: 2,
    ingredients: [
      { id: 'onion', qty: 1, unit: 'medium' },
      { id: 'curd', qty: 1, unit: 'cup' },
      { id: 'salt', qty: 0.5, unit: 'tsp' },
      { id: 'coriander', qty: 2, unit: 'tbsp', optional: true },
    ],
    steps: [{ text: 'Mix chopped onion, curd, and salt.' }],
    allergens: ['dairy'],
    substitutions: [],
  },
  {
    id: 'r-mor-kuzhambu',
    name: 'Quick Mor Curry',
    taName: 'மோர் குழம்பு',
    mealType: 'lunch',
    isVeg: true,
    timeMin: 15,
    servings: 3,
    ingredients: [
      { id: 'buttermilk', qty: 2, unit: 'cups' },
      { id: 'onion', qty: 1, unit: 'small' },
      { id: 'oil', qty: 1, unit: 'tbsp' },
      { id: 'salt', qty: 1, unit: 'tsp' },
    ],
    steps: [{ text: 'Simmer seasoned buttermilk with sauteed onion.' }],
    allergens: ['dairy'],
    substitutions: [{ missingId: 'buttermilk', useId: 'curd', note: 'Whisk curd with water' }],
  },
  {
    id: 'r-peanut-chutney',
    name: 'Peanut Chutney',
    taName: 'வேர்க்கடலை சட்னி',
    mealType: 'breakfast',
    isVeg: true,
    timeMin: 10,
    servings: 2,
    ingredients: [
      { id: 'peanut', qty: 0.5, unit: 'cup' },
      { id: 'onion', qty: 1, unit: 'small' },
      { id: 'tomato', qty: 1, unit: 'small' },
      { id: 'oil', qty: 1, unit: 'tsp' },
      { id: 'salt', qty: 0.5, unit: 'tsp' },
    ],
    steps: [{ text: 'Roast peanuts, saute onion and tomato, grind with salt.' }],
    allergens: ['peanut'],
    substitutions: [],
  },
];

describe('ingredient aliases & matching', () => {
  it('resolves aliases like vengayam -> onion and yogurt -> curd', () => {
    const idx = buildAliasIndex(INGREDIENTS);
    expect(resolveIngredientId('vengayam', idx)).toBe('onion');
    expect(resolveIngredientId('yogurt', idx)).toBe('curd');
  });

  it('matches exact recipes when staples toggle is on, and ignores optional missing ingredients', () => {
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['vengayam', 'yogurt'],
      includeStaples: true,
    });

    const raita = results.find((r) => r.recipe.id === 'r-onion-raita')!;
    expect(raita.group).toBe('cook_now');
    expect(raita.missingIds).toEqual([]);
    expect(raita.optionalMissingIds).toEqual(['coriander']);

    // Without staples, salt is missing => almost_there
    const noStaples = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['onion', 'curd'],
      includeStaples: false,
    });
    const raitaNoStaple = noStaples.find((r) => r.recipe.id === 'r-onion-raita')!;
    expect(raitaNoStaple.group).toBe('almost_there');
    expect(raitaNoStaple.missingIds).toEqual(['salt']);
  });

  it('shows substitution hints without counting them as exact matches', () => {
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['onion', 'curd'],
      includeStaples: true,
    });
    const mor = results.find((r) => r.recipe.id === 'r-mor-kuzhambu')!;
    expect(mor.group).toBe('almost_there');
    expect(mor.missingIds).toEqual(['buttermilk']);
    expect(mor.matchingSubstitutions).toHaveLength(1);
    expect(mor.matchingSubstitutions[0]?.useId).toBe('curd');
  });

  it('filters out recipes matching avoided allergens', () => {
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['onion'],
      includeStaples: true,
      filters: { avoidAllergens: ['peanut'] },
    });
    expect(results.some((r) => r.recipe.id === 'r-peanut-chutney')).toBe(false);
  });

  it('never places a recipe in more than one group and ranks use-it-soon items first', () => {
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['onion', 'curd', 'peanut', 'tomato'],
      useItSoonIds: ['peanut'],
      includeStaples: true,
    });

    const ids = results.map((r) => r.recipe.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cookNow = results.filter((r) => r.group === 'cook_now');
    expect(cookNow[0]?.recipe.id).toBe('r-peanut-chutney');
  });
});

describe('servings scaler', () => {
  it('scales quantities cleanly without repeating decimals like 0.333333', () => {
    expect(scaleQuantity(1, 3, 1)).toBe('1/3');
    expect(scaleQuantity(1, 3, 2)).toBe('2/3');
    expect(scaleQuantity(1, 2, 1)).toBe('1/2');
    expect(scaleQuantity(2, 2, 3)).toBe('3');
    expect(scaleQuantity(1, 4, 3)).toBe('3/4');
  });
});

describe('Enter key ingredient input parser', () => {
  it('adds comma-separated ingredients and resolves aliases', () => {
    const parsed = parseIngredientInput('vengayam, tomato, yogurt', [], INGREDIENTS);
    expect(parsed.shouldScrollToResults).toBe(false);
    expect(parsed.addedIds).toEqual(['onion', 'tomato', 'curd']);
    expect(parsed.unknownTokens).toEqual([]);
  });

  it('ignores duplicates and rejects unknown items with closest suggestions', () => {
    const parsed = parseIngredientInput('onion, onoin, unknownxyz', ['onion'], INGREDIENTS);
    expect(parsed.duplicateIds).toEqual(['onion']);
    expect(parsed.unknownTokens).toEqual(['onoin', 'unknownxyz']);
    expect(parsed.closestSuggestions.some((s) => s.id === 'onion')).toBe(true);
  });

  it('signals scroll to results when Enter is pressed on empty input', () => {
    const parsed = parseIngredientInput('   ', ['onion'], INGREDIENTS);
    expect(parsed.shouldScrollToResults).toBe(true);
  });
});
