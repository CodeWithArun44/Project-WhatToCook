import { describe, expect, it } from 'vitest';
import {
  buildAliasIndex,
  matchRecipes,
  resolveIngredientId,
} from '../lib/matching';
import { parseIngredientInput } from '../lib/ingredientInput';
import { scaleQuantity } from '../lib/scale';
import { DEFAULT_PERSISTED_STATE, loadPersistedState, savePersistedState } from '../lib/storage';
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
  { id: 'idli_batter', name: 'Idli Batter', taName: 'இட்லி மாவு', aliases: ['maavu'], isStaple: false },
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
    mainIngredientId: 'curd',
    ingredients: [
      { id: 'curd', qty: 1, unit: 'cup' },
      { id: 'onion', qty: 1, unit: 'medium' },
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
    mainIngredientId: 'buttermilk',
    ingredients: [
      { id: 'buttermilk', qty: 2, unit: 'cups' },
      { id: 'onion', qty: 1, unit: 'small' },
      { id: 'tomato', qty: 1, unit: 'small' },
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
    mainIngredientId: 'peanut',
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
  {
    id: 'r-plain-dosa',
    name: 'Plain Dosa',
    taName: 'தோசை',
    mealType: 'breakfast',
    isVeg: true,
    timeMin: 10,
    servings: 2,
    mainIngredientId: 'idli_batter',
    ingredients: [
      { id: 'idli_batter', qty: 2, unit: 'cups' },
      { id: 'oil', qty: 1, unit: 'tsp' },
    ],
    steps: [{ text: 'Spread batter on hot tawa and roast.' }],
    allergens: [],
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

  it('regression: staples never count toward a match and 1-ingredient dishes do not show when user lacks their main ingredient', () => {
    // User only has onion and tomato; Plain Dosa (only idli_batter + oil) must NOT qualify!
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['onion', 'tomato'],
      includeStaples: true,
    });
    expect(results.some((r) => r.recipe.id === 'r-plain-dosa')).toBe(false);

    // User has only staples => 0 recipes qualify
    const staplesOnly = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['salt', 'oil'],
      includeStaples: true,
    });
    expect(staplesOnly).toHaveLength(0);
  });

  it('regression: requires main ingredient match (Quick Mor Curry excluded if buttermilk is missing)', () => {
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['onion', 'tomato', 'curd'],
      includeStaples: true,
    });
    // Quick Mor Curry has mainIngredientId = buttermilk, which is missing
    expect(results.some((r) => r.recipe.id === 'r-mor-kuzhambu')).toBe(false);

    // When buttermilk is present and tomato is missing, it qualifies and shows substitution hint if curd is also present
    const withButtermilk = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['buttermilk', 'onion'],
      includeStaples: true,
    });
    expect(withButtermilk.some((r) => r.recipe.id === 'r-mor-kuzhambu')).toBe(true);
  });

  it('filters out recipes matching avoided allergens', () => {
    const results = matchRecipes(RECIPES, INGREDIENTS, {
      pantryIds: ['peanut', 'onion', 'tomato'],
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

describe('shopping list persistence', () => {
  it('saves and loads shopping list items with quantities', () => {
    const store = new Map<string, string>();
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
    };
    savePersistedState({
      ...DEFAULT_PERSISTED_STATE,
      shoppingList: [{ id: 'onion', qty: '2 medium', checked: false }],
    });
    const loaded = loadPersistedState();
    expect(loaded.shoppingList).toEqual([{ id: 'onion', qty: '2 medium', checked: false }]);
  });
});
