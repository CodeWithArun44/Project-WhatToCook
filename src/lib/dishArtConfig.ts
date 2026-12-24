import type { DishType } from '../types';

export type VesselType = 'plate' | 'bowl' | 'glass' | 'tray' | 'sauce-dish' | 'cake';
export type FoodShape = 'round' | 'slice' | 'leaf' | 'cube' | 'strand' | 'grain' | 'drizzle';

export interface IngredientVisual {
  color: string;
  shape: FoodShape;
}

export const VESSEL_BY_DISH_TYPE: Record<DishType, VesselType> = {
  Breakfast: 'plate',
  'Main Course': 'plate',
  'Egg Dishes': 'plate',
  Seafood: 'plate',
  Sides: 'plate',
  'Rice & Biryani': 'bowl',
  'Curries & Gravies': 'bowl',
  'Soups & Stews': 'bowl',
  Salads: 'bowl',
  'Noodles & Pasta': 'bowl',
  'Drinks & Smoothies': 'glass',
  'Snacks & Starters': 'tray',
  'Breads & Flatbreads': 'tray',
  'Sandwiches & Wraps': 'tray',
  'Sauces, Dips & Chutneys': 'sauce-dish',
  'Desserts & Sweets': 'cake',
  Baking: 'cake',
};

export const CUISINE_PALETTE: Record<string, { gradient: string; flag: string; glow: string }> = {
  'South Indian': { gradient: 'from-amber-500/30 via-orange-600/20 to-slate-900', flag: '🇮🇳', glow: 'hover:shadow-amber-500/15' },
  'North Indian': { gradient: 'from-orange-500/30 via-red-600/20 to-slate-900', flag: '🇮🇳', glow: 'hover:shadow-orange-500/15' },
  Italian: { gradient: 'from-emerald-500/30 via-rose-500/20 to-slate-900', flag: '🇮🇹', glow: 'hover:shadow-emerald-500/15' },
  Chinese: { gradient: 'from-red-500/30 via-amber-500/20 to-slate-900', flag: '🇨🇳', glow: 'hover:shadow-red-500/15' },
  Japanese: { gradient: 'from-rose-500/30 via-pink-500/20 to-slate-900', flag: '🇯🇵', glow: 'hover:shadow-rose-500/15' },
  Mexican: { gradient: 'from-lime-500/30 via-red-500/20 to-slate-900', flag: '🇲🇽', glow: 'hover:shadow-lime-500/15' },
  Thai: { gradient: 'from-teal-500/30 via-amber-500/20 to-slate-900', flag: '🇹🇭', glow: 'hover:shadow-teal-500/15' },
  Korean: { gradient: 'from-sky-500/30 via-rose-500/20 to-slate-900', flag: '🇰🇷', glow: 'hover:shadow-sky-500/15' },
  French: { gradient: 'from-indigo-500/30 via-amber-500/20 to-slate-900', flag: '🇫🇷', glow: 'hover:shadow-indigo-500/15' },
  International: { gradient: 'from-amber-500/25 via-slate-700/30 to-slate-900', flag: '🌍', glow: 'hover:shadow-amber-500/15' },
};

const INGREDIENT_SHAPES: Array<[RegExp, IngredientVisual]> = [
  [/tomato/, { color: '#ef4444', shape: 'slice' }],
  [/carrot/, { color: '#f97316', shape: 'slice' }],
  [/beetroot/, { color: '#be123c', shape: 'round' }],
  [/spinach|mint|coriander|curry|herb|leaf|keerai|cabbage/, { color: '#22c55e', shape: 'leaf' }],
  [/rice|poha|quinoa|oats/, { color: '#f8fafc', shape: 'grain' }],
  [/noodle|pasta|vermicelli|spaghetti/, { color: '#fde047', shape: 'strand' }],
  [/paneer|tofu|cheese|feta|mozzarella/, { color: '#fef9c3', shape: 'cube' }],
  [/potato|yam|aloo/, { color: '#eab308', shape: 'cube' }],
  [/chicken|mutton|beef|pork|fish|prawn|shrimp/, { color: '#fb7185', shape: 'cube' }],
  [/egg/, { color: '#facc15', shape: 'round' }],
  [/onion|garlic/, { color: '#e9d5ff', shape: 'slice' }],
  [/orange|mango|papaya|pumpkin/, { color: '#fb923c', shape: 'round' }],
  [/lemon|lime|mosambi|pineapple|corn/, { color: '#fde047', shape: 'slice' }],
  [/coconut|milk|curd|cream|yogurt/, { color: '#f1f5f9', shape: 'drizzle' }],
  [/chilli|pepper|paprika/, { color: '#dc2626', shape: 'slice' }],
];

export function getIngredientVisual(id: string): IngredientVisual {
  const lower = id.toLowerCase();
  for (const [re, vis] of INGREDIENT_SHAPES) {
    if (re.test(lower)) return vis;
  }
  return { color: '#f59e0b', shape: 'round' };
}

export function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function nextRand(seed: number): [number, number] {
  const next = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return [next / 4294967296, next];
}
