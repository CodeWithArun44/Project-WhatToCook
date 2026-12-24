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

export type CookAction =
  | 'prep'
  | 'wash'
  | 'soak'
  | 'chop'
  | 'grind'
  | 'mix'
  | 'marinate'
  | 'knead'
  | 'rest'
  | 'heat'
  | 'temper'
  | 'fry'
  | 'saute'
  | 'roast'
  | 'boil'
  | 'simmer'
  | 'pressure-cook'
  | 'steam'
  | 'bake'
  | 'deep-fry'
  | 'grill'
  | 'stir'
  | 'mash'
  | 'blend'
  | 'garnish'
  | 'serve';

export type HeatLevel = 'low' | 'medium' | 'high' | 'none';

export interface RecipeStep {
  text: string;
  timerSec?: number;
  minutes?: number;
  heat?: HeatLevel;
  action?: CookAction;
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
