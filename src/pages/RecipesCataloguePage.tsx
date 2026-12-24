import React, { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Heart, LayoutGrid, List, Search } from 'lucide-react';
import { getMealLabel, getRecipeName, t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import { formatRecipeCount } from '../lib/format';
import type { DishType, Language, MealType, Recipe } from '../types';

const DISH_VISUAL: Record<string, { emoji: string; gradient: string; photo: string }> = {
  Breakfast: { emoji: '🍳', gradient: 'from-amber-500/25 via-orange-500/15 to-slate-900', photo: 'videos/fry.jpg' },
  'Main Course': { emoji: '🍽️', gradient: 'from-emerald-500/25 via-teal-500/15 to-slate-900', photo: 'videos/stir.jpg' },
  'Rice & Biryani': { emoji: '🍚', gradient: 'from-yellow-500/25 via-amber-500/15 to-slate-900', photo: 'videos/steam.jpg' },
  'Noodles & Pasta': { emoji: '🍜', gradient: 'from-orange-500/25 via-red-500/15 to-slate-900', photo: 'videos/boiling.jpg' },
  'Curries & Gravies': { emoji: '🍛', gradient: 'from-rose-500/25 via-amber-500/15 to-slate-900', photo: 'videos/marinatingspicies.jpg' },
  'Soups & Stews': { emoji: '🥣', gradient: 'from-sky-500/25 via-cyan-500/15 to-slate-900', photo: 'videos/boiling.jpg' },
  Salads: { emoji: '🥗', gradient: 'from-lime-500/25 via-emerald-500/15 to-slate-900', photo: 'videos/chopping.jpg' },
  'Sandwiches & Wraps': { emoji: '🥪', gradient: 'from-amber-500/25 via-yellow-500/15 to-slate-900', photo: 'videos/grill.jpg' },
  'Snacks & Starters': { emoji: '🥟', gradient: 'from-violet-500/25 via-fuchsia-500/15 to-slate-900', photo: 'videos/deepfry.jpg' },
  'Breads & Flatbreads': { emoji: '🫓', gradient: 'from-yellow-600/25 via-amber-500/15 to-slate-900', photo: 'videos/knead.jpg' },
  Sides: { emoji: '🥦', gradient: 'from-green-500/25 via-teal-500/15 to-slate-900', photo: 'videos/rinsing.jpg' },
  'Egg Dishes': { emoji: '🥚', gradient: 'from-amber-400/25 via-yellow-500/15 to-slate-900', photo: 'videos/fry.jpg' },
  Seafood: { emoji: '🐟', gradient: 'from-blue-500/25 via-cyan-500/15 to-slate-900', photo: 'videos/flame.jpg' },
  'Desserts & Sweets': { emoji: '🍮', gradient: 'from-pink-500/25 via-rose-500/15 to-slate-900', photo: 'videos/baking.jpg' },
  'Drinks & Smoothies': { emoji: '🥤', gradient: 'from-cyan-500/25 via-sky-500/15 to-slate-900', photo: 'videos/grind.jpg' },
  'Sauces, Dips & Chutneys': { emoji: '🥣', gradient: 'from-red-500/25 via-orange-500/15 to-slate-900', photo: 'videos/garnish.jpg' },
  Baking: { emoji: '🥐', gradient: 'from-amber-500/25 via-rose-500/15 to-slate-900', photo: 'videos/baking.jpg' },
};

const DISH_TYPES: DishType[] = [
  'Breakfast',
  'Main Course',
  'Rice & Biryani',
  'Noodles & Pasta',
  'Curries & Gravies',
  'Soups & Stews',
  'Salads',
  'Sandwiches & Wraps',
  'Snacks & Starters',
  'Breads & Flatbreads',
  'Sides',
  'Egg Dishes',
  'Seafood',
  'Desserts & Sweets',
  'Drinks & Smoothies',
  'Sauces, Dips & Chutneys',
  'Baking',
];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const BATCH_SIZE = 80;

interface RecipesCataloguePageProps {
  recipes: Recipe[];
  favouriteIds: string[];
  language: Language;
  onToggleFavourite: (id: string) => void;
}

function normalizeTitle(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const RecipesCataloguePage: React.FC<RecipesCataloguePageProps> = ({
  recipes,
  favouriteIds,
  language,
  onToggleFavourite,
}) => {
  const labels = t(language);
  const [searchParams] = useSearchParams();
  const initialCuisine = searchParams.get('cuisine') ?? 'all';
  const [search, setSearch] = useState('');
  const [diet, setDiet] = useState<'all' | 'veg' | 'nonveg'>('all');
  const [mealType, setMealType] = useState<MealType | 'all'>('all');
  const [cuisine, setCuisine] = useState<string>(initialCuisine);
  const [dishType, setDishType] = useState<DishType | 'all'>('all');
  const [groupBy, setGroupBy] = useState<'az' | 'dishType' | 'cuisine'>('az');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    try {
      return localStorage.getItem('wtc_recipes_view') === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [maxTime, setMaxTime] = useState<number | null>(null);
  const [sortOrder, setSortOrder] = useState<'az' | 'za' | 'quickest'>('az');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const letterRefs = useRef<Map<string, HTMLElement>>(new Map());
  const favSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);

  const dishTypeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of recipes) {
      if (r.dishType) map.set(r.dishType, (map.get(r.dishType) ?? 0) + 1);
    }
    return map;
  }, [recipes]);

  const toggleView = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    try {
      localStorage.setItem('wtc_recipes_view', mode);
    } catch {
      // ignore storage errors
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = recipes.filter((r) => {
      if (diet === 'veg' && !r.isVeg) return false;
      if (diet === 'nonveg' && r.isVeg) return false;
      if (mealType !== 'all' && r.mealType !== mealType) return false;
      if (dishType !== 'all' && r.dishType !== dishType) return false;
      if (cuisine !== 'all' && (r.cuisine || 'International') !== cuisine) return false;
      if (maxTime && r.timeMin > maxTime) return false;
      if (q) {
        return (
          r.name.toLowerCase().includes(q) ||
          r.taName.toLowerCase().includes(q) ||
          (r.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false)
        );
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortOrder === 'quickest') return a.timeMin - b.timeMin;
      const cmp = normalizeTitle(a.name).localeCompare(normalizeTitle(b.name), 'en', {
        sensitivity: 'base',
      });
      return sortOrder === 'az' ? cmp : -cmp;
    });
  }, [recipes, search, diet, mealType, dishType, cuisine, maxTime, sortOrder]);

  const visibleRecipes = filtered.slice(0, visibleCount);

  const grouped = useMemo(() => {
    const groups = new Map<string, Recipe[]>();
    for (const r of visibleRecipes) {
      let key: string;
      if (groupBy === 'dishType') {
        key = r.dishType || 'Main Course';
      } else if (groupBy === 'cuisine') {
        key = r.cuisine || 'International';
      } else {
        const ch = normalizeTitle(r.name).charAt(0).toUpperCase();
        key = /[A-Z]/.test(ch) ? ch : '#';
      }
      const arr = groups.get(key) ?? [];
      arr.push(r);
      groups.set(key, arr);
    }
    return Array.from(groups.entries());
  }, [visibleRecipes, groupBy]);

  const allAvailableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const r of filtered) {
      const ch = normalizeTitle(r.name).charAt(0).toUpperCase();
      if (/[A-Z]/.test(ch)) set.add(ch);
    }
    return set;
  }, [filtered]);

  const jumpToLetter = (letter: string) => {
    soundEngine.play('tick');
    // Ensure enough items are rendered so the letter section exists
    const idx = filtered.findIndex(
      (r) => normalizeTitle(r.name).charAt(0).toUpperCase() === letter,
    );
    if (idx >= visibleCount) {
      setVisibleCount(idx + BATCH_SIZE);
      window.setTimeout(() => {
        letterRefs.current.get(letter)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      letterRefs.current.get(letter)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Recipes</h1>
          <p className="text-xs text-slate-500" data-testid="catalogue-count">
            Showing {filtered.length} of {formatRecipeCount(recipes.length)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
            {(['az', 'dishType', 'cuisine'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupBy(g)}
                className={`px-2.5 py-1.5 text-xs font-semibold ${
                  groupBy === g
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {g === 'az' ? 'A–Z' : g === 'dishType' ? 'Dish type' : 'Cuisine'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setSortOrder((s) =>
                s === 'az' ? 'za' : s === 'za' ? 'quickest' : 'az',
              );
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold pressable"
            data-testid="catalogue-sort-btn"
          >
            Sort: {sortOrder === 'az' ? 'A → Z' : sortOrder === 'za' ? 'Z → A' : 'Quickest'}
          </button>

          <div className="inline-flex rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleView('grid')}
              aria-label="Grid view"
              className={`p-1.5 ${viewMode === 'grid' ? 'bg-amber-500 text-slate-950' : ''}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleView('list')}
              aria-label="List view"
              className={`p-1.5 ${viewMode === 'list' ? 'bg-amber-500 text-slate-950' : ''}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontally scrollable Dish Type pill row (no ugly native scrollbar) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => {
            setDishType('all');
            setVisibleCount(BATCH_SIZE);
          }}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
            dishType === 'all'
              ? 'bg-amber-500 text-slate-950 border-amber-500'
              : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All ({recipes.length})
        </button>
        {DISH_TYPES.map((dt) => {
          const count = dishTypeCounts.get(dt) ?? 0;
          return (
            <button
              key={dt}
              type="button"
              onClick={() => {
                setDishType(dt);
                setVisibleCount(BATCH_SIZE);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                dishType === dt
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {dt} ({count})
            </button>
          );
        })}
      </div>

      {/* Simple filters + inline search */}
      <div className="glass-panel rounded-2xl p-3.5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(BATCH_SIZE);
            }}
            placeholder="Filter catalogue..."
            aria-label="Filter recipe catalogue"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
            data-testid="catalogue-search-input"
          />
        </div>

        <select
          aria-label="Diet filter"
          value={diet}
          onChange={(e) => setDiet(e.target.value as 'all' | 'veg' | 'nonveg')}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          data-testid="catalogue-diet-select"
        >
          <option value="all">{labels.allDiet}</option>
          <option value="veg">{labels.vegOnly}</option>
          <option value="nonveg">{labels.nonVegOnly}</option>
        </select>

        <select
          aria-label="Meal type filter"
          value={mealType}
          onChange={(e) => setMealType(e.target.value as MealType | 'all')}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
        >
          <option value="all">{labels.allMeals}</option>
          <option value="breakfast">{getMealLabel('breakfast', language)}</option>
          <option value="lunch">{getMealLabel('lunch', language)}</option>
          <option value="dinner">{getMealLabel('dinner', language)}</option>
          <option value="snack">{getMealLabel('snack', language)}</option>
        </select>

        <select
          aria-label="Max cooking time"
          value={maxTime ?? ''}
          onChange={(e) => setMaxTime(e.target.value ? Number(e.target.value) : null)}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
        >
          <option value="">{labels.anyTime}</option>
          <option value="15">≤ 15 {labels.mins}</option>
          <option value="25">≤ 25 {labels.mins}</option>
        </select>
      </div>

      <div className="flex gap-4 items-start">
        <div className="flex-1 space-y-6 min-w-0">
          {grouped.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No recipes match.</p>
          ) : (
            grouped.map(([letter, list]) => (
              <section
                key={letter}
                ref={(el) => {
                  if (el) letterRefs.current.set(letter, el);
                  else letterRefs.current.delete(letter);
                }}
                className="space-y-2"
                data-testid={`letter-group-${letter}`}
              >
                <h2 className="sticky top-14 z-10 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur py-1 px-2 text-sm font-extrabold text-amber-500 border-b border-slate-200 dark:border-slate-800">
                  {letter}
                </h2>
                <div
                  className={
                    viewMode === 'list'
                      ? 'space-y-2'
                      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5'
                  }
                >
                  {list.map((recipe) => {
                    const isFav = favSet.has(recipe.id);
                    const hasEgg = recipe.ingredients.some((i) => i.id.includes('egg'));
                    const dot = recipe.isVeg
                      ? 'bg-emerald-500'
                      : hasEgg
                        ? 'bg-amber-400'
                        : 'bg-rose-500';
                    const vis = (DISH_VISUAL[recipe.dishType || 'Main Course'] ?? DISH_VISUAL['Main Course'])!;

                    if (viewMode === 'list') {
                      return (
                        <div
                          key={recipe.id}
                          className="glass-panel rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-amber-500/50"
                        >
                          <Link to={`/recipe/${recipe.id}`} className="min-w-0 flex-1 flex items-center gap-3">
                            <span
                              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${vis.gradient} flex items-center justify-center text-xl shrink-0`}
                              aria-hidden="true"
                            >
                              {vis.emoji}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-sm truncate hover:text-amber-500">
                                {getRecipeName(recipe, language)}
                              </p>
                              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <span className={`inline-block w-2 h-2 rounded-full ${dot}`} />
                                <span>{recipe.dishType || getMealLabel(recipe.mealType, language)}</span>
                                <span>·</span>
                                <Clock className="w-3 h-3" />
                                <span>
                                  {recipe.timeMin} {labels.mins}
                                </span>
                              </p>
                            </div>
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.play('tick');
                              onToggleFavourite(recipe.id);
                            }}
                            aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
                            className={`p-1.5 rounded-lg ${isFav ? 'text-rose-500' : 'text-slate-400'}`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={recipe.id}
                        className="group glass-panel rounded-2xl overflow-hidden flex flex-col hover:border-amber-500/60 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300"
                      >
                        <Link to={`/recipe/${recipe.id}`} className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-900">
                          <img
                            src={recipe.image || `${import.meta.env.BASE_URL || '/'}local-photos/${recipe.id}.webp`}
                            alt={getRecipeName(recipe, language)}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const next = e.currentTarget.nextElementSibling as HTMLElement | null;
                              if (next) next.style.display = 'flex';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div
                            style={{ display: 'none' }}
                            className={`w-full h-full bg-gradient-to-br ${vis.gradient} items-center justify-center group-hover:scale-105 transition-transform duration-300`}
                          >
                            <span className="text-5xl drop-shadow-sm" aria-hidden="true">
                              {vis.emoji}
                            </span>
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
                          {recipe.cuisine && (
                            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-[10px] font-bold text-slate-100">
                              {recipe.cuisine}
                            </span>
                          )}
                        </Link>
                        <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <Link to={`/recipe/${recipe.id}`} className="min-w-0 flex-1">
                              <p className="font-bold text-sm line-clamp-2 hover:text-amber-500 leading-snug">
                                {getRecipeName(recipe, language)}
                              </p>
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.play('tick');
                                onToggleFavourite(recipe.id);
                              }}
                              aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
                              className={`p-1 rounded-lg shrink-0 ${isFav ? 'text-rose-500' : 'text-slate-400'}`}
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                            <span className={`inline-block w-2 h-2 rounded-full ${dot}`} />
                            <span className="truncate">{recipe.dishType || getMealLabel(recipe.mealType, language)}</span>
                            <span>·</span>
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>
                              {recipe.timeMin} {labels.mins}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}

          {filtered.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + BATCH_SIZE)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold pressable"
              >
                Load more ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>

        {/* A-Z Letter Jump Bar */}
        <aside
          aria-label="A to Z letter jump bar"
          className="sticky top-20 flex flex-col gap-0.5 text-[11px] font-bold shrink-0"
        >
          {LETTERS.map((l) => {
            const hasItems = allAvailableLetters.has(l);
            return (
              <button
                key={l}
                type="button"
                disabled={!hasItems}
                onClick={() => jumpToLetter(l)}
                className={`w-6 h-5 rounded flex items-center justify-center ${
                  hasItems
                    ? 'text-slate-200 hover:bg-amber-500 hover:text-slate-950'
                    : 'text-slate-600 opacity-35 cursor-default'
                }`}
                data-testid={`jump-${l}`}
              >
                {l}
              </button>
            );
          })}
        </aside>
      </div>
    </div>
  );
};
