import { computeRecipeNutrition, deriveDietaryTags } from './nutrition';
import type { IngredientDef, Recipe } from '../types';

export type QuickAccessId =
  | 'bachelors'
  | 'full-fledged'
  | 'rush'
  | 'low-ingredient'
  | 'gym'
  | 'light-healthy'
  | 'budget'
  | 'comfort'
  | 'party'
  | 'no-fire'
  | 'kids-lunchbox'
  | 'veg-vegan'
  | 'fresh-juice';

export interface QuickAccessRule {
  id: QuickAccessId;
  title: string;
  description: string;
  emoji: string;
  colorClass: string;
}

export const QUICK_ACCESS_THRESHOLDS = {
  bachelorsMaxNonStaples: 6,
  bachelorsMaxTimeMin: 25,
  fullFledgedMinTimeMin: 45,
  fullFledgedMinSteps: 9,
  rushMaxTimeMin: 15,
  lowIngredientMaxNonStaples: 4,
  gymMinProteinG: 25,
  gymMinProteinCalPct: 30,
  lightMaxCalories: 350,
  lightMinFibreG: 3,
  partyMinServings: 4,
};

export const QUICK_ACCESS_RULES: QuickAccessRule[] = [
  {
    id: 'bachelors',
    title: "Bachelor's Cook",
    description: '6 or fewer non-staple ingredients, 25 minutes or less, one pot/pan.',
    emoji: '🎓',
    colorClass: 'from-amber-500/20 to-orange-500/10 border-amber-500/30',
  },
  {
    id: 'full-fledged',
    title: 'Full-Fledged Cook',
    description: '45+ minutes or 9+ steps — rich multi-step dishes for guests.',
    emoji: '👑',
    colorClass: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30',
  },
  {
    id: 'rush',
    title: 'Rush Cook',
    description: 'Ready in 15 minutes or less in total.',
    emoji: '⚡',
    colorClass: 'from-yellow-500/20 to-amber-500/10 border-yellow-500/30',
  },
  {
    id: 'low-ingredient',
    title: 'Low Ingredient Cook',
    description: '4 or fewer non-staple ingredients.',
    emoji: '🧺',
    colorClass: 'from-teal-500/20 to-emerald-500/10 border-teal-500/30',
  },
  {
    id: 'gym',
    title: 'Gym Cook',
    description: 'At least 25 g protein per serving or ≥ 30% calories from protein.',
    emoji: '💪',
    colorClass: 'from-rose-500/20 to-orange-500/10 border-rose-500/30',
  },
  {
    id: 'light-healthy',
    title: 'Light & Healthy',
    description: 'Lower calories (≤ 350 kcal), higher fibre (≥ 3 g), little frying.',
    emoji: '🥗',
    colorClass: 'from-emerald-500/20 to-green-500/10 border-emerald-500/30',
  },
  {
    id: 'budget',
    title: 'Budget Cook',
    description: 'Uses mostly low-cost ingredients (estimated).',
    emoji: '🪙',
    colorClass: 'from-lime-500/20 to-emerald-500/10 border-lime-500/30',
  },
  {
    id: 'comfort',
    title: 'Comfort Cook',
    description: 'Soups, stews, rice & noodle bowls, and warm bakes.',
    emoji: '🍲',
    colorClass: 'from-orange-500/20 to-rose-500/10 border-orange-500/30',
  },
  {
    id: 'party',
    title: 'Party Cook',
    description: 'Shareable dishes with 4 or more servings.',
    emoji: '🎉',
    colorClass: 'from-pink-500/20 to-purple-500/10 border-pink-500/30',
  },
  {
    id: 'no-fire',
    title: 'No-Fire Cook',
    description: 'Zero heat steps — salads, cold bowls, and no-cook snacks.',
    emoji: '❄️',
    colorClass: 'from-sky-500/20 to-cyan-500/10 border-sky-500/30',
  },
  {
    id: 'kids-lunchbox',
    title: "Kids' Lunchbox",
    description: 'Mild, easy to pack, and free of whole nuts.',
    emoji: '🎒',
    colorClass: 'from-indigo-500/20 to-sky-500/10 border-indigo-500/30',
  },
  {
    id: 'veg-vegan',
    title: 'Veg & Vegan Cook',
    description: 'Derived automatically from ingredients (no meat, fish, or eggs).',
    emoji: '🌱',
    colorClass: 'from-green-500/20 to-emerald-500/10 border-green-500/30',
  },
];

export function matchesQuickAccess(
  category: QuickAccessId,
  recipe: Recipe,
  ingMap: Map<string, IngredientDef>,
): boolean {
  const nonStaples = recipe.ingredients.filter((i) => {
    const def = ingMap.get(i.id);
    return !i.optional && !def?.isStaple;
  });
  const nutrition = computeRecipeNutrition(recipe, ingMap);
  const ps = nutrition.perServing;
  const dietary = deriveDietaryTags(recipe, ingMap);

  switch (category) {
    case 'bachelors':
      return (
        nonStaples.length <= QUICK_ACCESS_THRESHOLDS.bachelorsMaxNonStaples &&
        recipe.timeMin <= QUICK_ACCESS_THRESHOLDS.bachelorsMaxTimeMin
      );
    case 'full-fledged':
      return (
        recipe.timeMin >= QUICK_ACCESS_THRESHOLDS.fullFledgedMinTimeMin ||
        recipe.steps.length >= QUICK_ACCESS_THRESHOLDS.fullFledgedMinSteps
      );
    case 'rush':
      return recipe.timeMin <= QUICK_ACCESS_THRESHOLDS.rushMaxTimeMin;
    case 'low-ingredient':
      return nonStaples.length <= QUICK_ACCESS_THRESHOLDS.lowIngredientMaxNonStaples;
    case 'gym': {
      const proteinCalPct = ps.calories > 0 ? ((ps.protein * 4) / ps.calories) * 100 : 0;
      return (
        ps.protein >= QUICK_ACCESS_THRESHOLDS.gymMinProteinG ||
        proteinCalPct >= QUICK_ACCESS_THRESHOLDS.gymMinProteinCalPct
      );
    }
    case 'light-healthy': {
      const hasDeepFry = recipe.steps.some((s) => s.action === 'deep-fry');
      return (
        !hasDeepFry &&
        ps.calories <= QUICK_ACCESS_THRESHOLDS.lightMaxCalories &&
        ps.fibre >= QUICK_ACCESS_THRESHOLDS.lightMinFibreG
      );
    }
    case 'budget': {
      const cheapCount = nonStaples.filter(
        (i) => ingMap.get(i.id)?.costTier === 'cheap',
      ).length;
      return nonStaples.length > 0 && cheapCount / nonStaples.length >= 0.5;
    }
    case 'comfort':
      return /soup|stew|bowl|khichdi|rice|noodle|pasta|dal|curry|pongal|payasam/i.test(
        recipe.name,
      );
    case 'party':
      return recipe.servings >= QUICK_ACCESS_THRESHOLDS.partyMinServings;
    case 'no-fire':
      return recipe.steps.every((s) => !s.heat || s.heat === 'none');
    case 'kids-lunchbox':
      return (
        !dietary.containsNuts &&
        recipe.timeMin <= 25 &&
        !/chilli|pepper|spicy|vindaloo|scotch_bonnet/i.test(recipe.name)
      );
    case 'veg-vegan':
      return dietary.vegetarian;
    case 'fresh-juice':
      return recipe.dishType === 'Drinks & Smoothies';
  }
}
