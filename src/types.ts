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

export type CostTier = 'cheap' | 'medium' | 'pricey';

export interface NutritionPer100g {
  calories: number;
  protein: number;
  carbs: number;
  fibre: number;
  fat: number;
  satFat: number;
  sugar: number;
  sodiumMg: number;
  ironMg: number;
  calciumMg: number;
  potassiumMg: number;
  vitAMcg: number;
  vitCMg: number;
  vitB12Mcg: number;
  folateMcg: number;
  magnesiumMg: number;
  zincMg: number;
}

export interface IngredientDef {
  id: string;
  name: string;
  taName: string;
  aliases: string[];
  isStaple: boolean;
  category?: IngredientCategory;
  emoji?: string;
  image?: string;
  costTier?: CostTier;
  gramsPerUnit?: Record<string, number>;
  nutritionPer100g?: NutritionPer100g;
  nutritionSource?: 'USDA' | 'estimated';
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
  textTa?: string;
  timerSec?: number;
  minutes?: number;
  heat?: HeatLevel;
  action?: CookAction;
}

export type DishType =
  | 'Breakfast'
  | 'Main Course'
  | 'Rice & Biryani'
  | 'Noodles & Pasta'
  | 'Curries & Gravies'
  | 'Soups & Stews'
  | 'Salads'
  | 'Sandwiches & Wraps'
  | 'Snacks & Starters'
  | 'Breads & Flatbreads'
  | 'Sides'
  | 'Egg Dishes'
  | 'Seafood'
  | 'Desserts & Sweets'
  | 'Drinks & Smoothies'
  | 'Sauces, Dips & Chutneys'
  | 'Baking';

export interface Recipe {
  id: string;
  name: string;
  taName: string;
  image?: string;
  aliases?: string[];
  dishType?: DishType;
  cuisine?: string;
  country?: string;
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
  cuisine?: string | 'all';
  maxTimeMin?: number | null;
  avoidAllergens?: string[];
  nutritionFilter?: 'all' | 'high_protein' | 'high_fibre' | 'low_cal' | 'low_carb';
  nutritionSort?: 'default' | 'protein_desc' | 'fibre_desc' | 'cal_asc';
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

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface MealPlanSlot {
  day: DayOfWeek;
  meal: MealType;
  recipeId: string;
}

export interface DietProfile {
  diet: 'all' | 'veg' | 'vegan';
  allergies: string[];
  dailyCalories: number;
  dailyProteinG: number;
}

export interface CookHistoryEntry {
  recipeId: string;
  cookedAt: string;
  rating: number;
  note?: string;
}
