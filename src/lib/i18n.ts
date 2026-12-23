import type { IngredientDef, Language, MealType, Recipe } from '../types';

const STRINGS = {
  en: {
    appName: 'WhatToCook',
    navHome: 'Find Recipes',
    navPantry: 'My Pantry & Favourites',
    offline: 'Offline',
    pickTitle: 'What is in your kitchen?',
    searchPlaceholder: 'Type an ingredient or alias (e.g. onion, vengayam, curd)...',
    includeStaples: 'Include pantry staples (Salt, Water, Cooking Oil)',
    useItSoonHint: 'Tap clock to mark "Use it soon"',
    useItSoonActive: 'Use it soon',
    cookNow: 'Available now',
    almostThere: 'Possible with 1-2 more items',
    needMore: 'Need more',
    noMatches: 'Add ingredients above or adjust filters to see dishes you can cook.',
    notFound: 'Not found',
    alreadyAdded: 'already added',
    closestMatches: 'Closest:',
    dishesCanCookNow: 'dishes you can cook now',
    dishCanCookNow: 'dish you can cook now',
    missingLabel: 'Missing:',
    subHintLabel: 'Substitution tip:',
    usesExpiring: 'Uses expiring item',
    vegOnly: 'Veg',
    nonVegOnly: 'Non-Veg',
    allDiet: 'All',
    allMeals: 'All meals',
    maxTime: 'Max time',
    anyTime: 'Any time',
    avoidAllergens: 'Avoid allergens:',
    servings: 'Servings',
    ingredients: 'Ingredients',
    steps: 'Steps',
    startCooking: 'Start Cooking Mode',
    backToRecipes: 'Back to recipes',
    stepOf: 'Step',
    prevStep: 'Previous',
    nextStep: 'Next',
    finishCooking: 'Finish',
    startTimer: 'Start Timer',
    pauseTimer: 'Pause',
    resetTimer: 'Reset',
    favourites: 'Favourite Recipes',
    noFavourites: 'No favourite recipes yet. Tap the heart on any recipe to save it.',
    myPantry: 'My Pantry',
    noPantry: 'Your pantry is empty. Add ingredients on the home page.',
    clearPantry: 'Clear pantry',
    showAllNeedMore: 'Show all',
    mins: 'min',
    optional: 'optional',
    inPantry: 'in pantry',
    missing: 'missing',
  },
  ta: {
    appName: 'WhatToCook (என்ன சமைக்கலாம்)',
    navHome: 'சமையல் தேடல்',
    navPantry: 'என் சமையலறை & விருப்பம்',
    offline: 'ஆஃப்லைன்',
    pickTitle: 'வீட்டில் என்ன பொருட்கள் உள்ளன?',
    searchPlaceholder: 'பொருள் பெயர் (எ.கா. வெங்காயம், onion, தயிர்)...',
    includeStaples: 'அடிப்படை பொருட்கள் சேர்க்க (உப்பு, தண்ணீர், எண்ணெய்)',
    useItSoonHint: 'விரைவில் கெடும் பொருளை குறிக்கவும்',
    useItSoonActive: 'விரைவில் பயன்படுத்து',
    cookNow: 'இப்போதே கிடைக்கும்',
    almostThere: 'இன்னும் 1–2 பொருட்களில் செய்யலாம்',
    needMore: 'மேலும் பொருட்கள் தேவை',
    noMatches: 'சமையல்களைப் பார்க்க மேலே பொருட்களைச் சேர்க்கவும்.',
    notFound: 'பொருள் கிடைக்கவில்லை',
    alreadyAdded: 'ஏற்கனவே சேர்க்கப்பட்டது',
    closestMatches: 'நெருங்கிய பொருட்கள்:',
    dishesCanCookNow: 'சமையல்கள் இப்போது செய்யலாம்',
    dishCanCookNow: 'சமையல் இப்போது செய்யலாம்',
    missingLabel: 'தேவையானவை:',
    subHintLabel: 'மாற்று யோசனை:',
    usesExpiring: 'விரைவில் கெடும் பொருள்',
    vegOnly: 'சைவம்',
    nonVegOnly: 'அசைவம்',
    allDiet: 'அனைத்தும்',
    allMeals: 'அனைத்து வேளை',
    maxTime: 'அதிகபட்ச நேரம்',
    anyTime: 'எந்த நேரமும்',
    avoidAllergens: 'தவிர்க்க வேண்டியவை:',
    servings: 'பரிமாறும் அளவு',
    ingredients: 'தேவையான பொருட்கள்',
    steps: 'செய்முறை',
    startCooking: 'சமையல் முறை தொடங்கு',
    backToRecipes: 'திரும்பி செல்',
    stepOf: 'படி',
    prevStep: 'முந்தையது',
    nextStep: 'அடுத்தது',
    finishCooking: 'முடிந்தது',
    startTimer: 'டைமர் தொடங்கு',
    pauseTimer: 'நிறுத்து',
    resetTimer: 'மீட்டமை',
    favourites: 'விருப்பமான சமையல்கள்',
    noFavourites: 'விருப்பமான சமையல் இன்னும் இல்லை.',
    myPantry: 'என் சமையலறை பொருட்கள்',
    noPantry: 'பொருட்கள் இன்னும் சேர்க்கப்படவில்லை.',
    clearPantry: 'அனைத்தையும் நீக்கு',
    showAllNeedMore: 'அனைத்தையும் காட்டு',
    mins: 'நிமிடம்',
    optional: 'விருப்பம்',
    inPantry: 'உள்ளது',
    missing: 'இல்லை',
  },
} as const;

const MEAL_LABELS: Record<Language, Record<MealType, string>> = {
  en: { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' },
  ta: { breakfast: 'காலை உணவு', lunch: 'மதிய உணவு', dinner: 'இரவு உணவு', snack: 'சிற்றுண்டி' },
};

export function t(lang: Language) {
  return STRINGS[lang];
}

export function getMealLabel(mealType: MealType, lang: Language): string {
  return MEAL_LABELS[lang][mealType];
}

export function getIngredientName(ing: IngredientDef, lang: Language): string {
  return lang === 'ta' ? ing.taName : ing.name;
}

export function getRecipeName(recipe: Recipe, lang: Language): string {
  return lang === 'ta' ? recipe.taName : recipe.name;
}
