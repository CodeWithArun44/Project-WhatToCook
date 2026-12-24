export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type Language = 'en' | 'ta';

export type MatchGroup = 'cook_now' | 'almost_there' | 'need_more';

export type IngredientCategory =
  | 'vegetables'
  | 'non-veg'
  | 'spices'
  | 'grains'
  | 'dairy'
  | 'other';

export interface IngredientDef {
  id: string;
  name: string;
  taName: string;
  aliases: string[];
  isStaple: boolean;
  category?: IngredientCategory;
  emoji?: string;
}

export interface ShoppingItem {
  id: string;
  qty: string;
  checked: boolean;
}

export interface RecipeIngredient {
  id: string;
  qty: number;
  unit: string;
  optional?: boolean;
}

export interface RecipeSubstitution {
  missingId: string;
  useId: string;
  note: string;
}

export interface RecipeStep {
  text: string;
  timerSec?: number;
}

export interface Recipe {
  id: string;
  name: string;
  taName: string;
  mealType: MealType;
  isVeg: boolean;
  timeMin: number;
  servings: number;
  mainIngredientId?: string;
  tip?: string;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  allergens: string[];
  substitutions: RecipeSubstitution[];
}

export interface MatchFilters {
  vegOnly?: boolean;
  nonVegOnly?: boolean;
  mealType?: MealType | 'all';
  maxTimeMin?: number | null;
  avoidAllergens?: string[];
}

export interface MatchOptions {
  pantryIds: string[];
  useItSoonIds?: string[];
  includeStaples?: boolean;
  filters?: MatchFilters;
}

export interface MatchResult {
  recipe: Recipe;
  group: MatchGroup;
  missingIds: string[];
  optionalMissingIds: string[];
  matchedNonStapleCount: number;
  totalNonStapleCount: number;
  nonStapleMatchRatio: number;
  usesSpoilingCount: number;
  matchingSubstitutions: RecipeSubstitution[];
}
