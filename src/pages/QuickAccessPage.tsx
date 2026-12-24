import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Clock, Heart } from 'lucide-react';
import {
  QUICK_ACCESS_RULES,
  matchesQuickAccess,
  type QuickAccessId,
} from '../lib/quickAccess';
import { computeRecipeNutrition } from '../lib/nutrition';
import { matchRecipes } from '../lib/matching';
import { getMealLabel, getRecipeName, t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { IngredientDef, Language, Recipe } from '../types';

interface QuickAccessPageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  pantryIds: string[];
  includeStaples: boolean;
  favouriteIds: string[];
  language: Language;
  onToggleFavourite: (id: string) => void;
}

export const QuickAccessPage: React.FC<QuickAccessPageProps> = ({
  recipes,
  ingredients,
  pantryIds,
  includeStaples,
  favouriteIds,
  language,
  onToggleFavourite,
}) => {
  const { category } = useParams<{ category: string }>();
  const labels = t(language);
  const [onlyCookNow, setOnlyCookNow] = useState(false);
  const [gymMode, setGymMode] = useState<'all' | 'bulking' | 'cutting'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'time' | 'protein'>('default');
  const [limit, setLimit] = useState(24);

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );
  const favSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);

  const categoryCounts = useMemo(() => {
    if (category) return new Map<string, number>();
    const map = new Map<string, number>();
    for (const r of QUICK_ACCESS_RULES) {
      map.set(
        r.id,
        recipes.filter((rec) => matchesQuickAccess(r.id as QuickAccessId, rec, ingMap))
          .length,
      );
    }
    return map;
  }, [category, recipes, ingMap]);

  const rule =
    QUICK_ACCESS_RULES.find((r) => r.id === category) ?? QUICK_ACCESS_RULES[0]!;
  const cookNowIds = useMemo(() => {
    if (!onlyCookNow) return null;
    const matches = matchRecipes(recipes, ingredients, {
      pantryIds,
      includeStaples,
    });
    return new Set(matches.filter((m) => m.group === 'cook_now').map((m) => m.recipe.id));
  }, [onlyCookNow, recipes, ingredients, pantryIds, includeStaples]);

  const shortlisted = useMemo(() => {
    const list = recipes
      .filter((r) => {
        if (!matchesQuickAccess(rule.id as QuickAccessId, r, ingMap)) return false;
        if (cookNowIds && !cookNowIds.has(r.id)) return false;
        if (rule.id === 'gym' && gymMode !== 'all') {
          const cal = computeRecipeNutrition(r, ingMap).perServing.calories;
          if (gymMode === 'bulking' && cal < 400) return false;
          if (gymMode === 'cutting' && cal > 400) return false;
        }
        return true;
      })
      .map((r) => ({
        recipe: r,
        nutrition: computeRecipeNutrition(r, ingMap),
      }));

    if (sortBy === 'time') {
      return list.sort((a, b) => a.recipe.timeMin - b.recipe.timeMin);
    }
    if (sortBy === 'protein') {
      return list.sort(
        (a, b) => b.nutrition.perServing.protein - a.nutrition.perServing.protein,
      );
    }
    return list;
  }, [recipes, rule.id, ingMap, cookNowIds, gymMode, sortBy]);

  const visible = shortlisted.slice(0, limit);

  if (!category) {
    return (
      <div className="space-y-5">
        <header className="glass-panel rounded-2xl p-5">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Quick Access</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Curated shortcuts derived automatically from cooking time, ingredients, and nutrition.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {QUICK_ACCESS_RULES.map((r) => {
            const count = categoryCounts.get(r.id) ?? 0;
            return (
              <Link
                key={r.id}
                to={`/quick/${r.id}`}
                onClick={() => soundEngine.play('tick')}
                className={`glass-panel rounded-2xl p-4 bg-gradient-to-br ${r.colorClass} hover:-translate-y-0.5 transition flex flex-col gap-2`}
                data-testid={`quick-hub-card-${r.id}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-3xl" aria-hidden="true">
                    {r.emoji}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-950/60 text-xs font-bold text-amber-400">
                    {count} {count === 1 ? 'recipe' : 'recipes'}
                  </span>
                </div>
                <h2 className="font-bold text-base leading-snug">{r.title}</h2>
                <p className="text-xs text-slate-300 line-clamp-2">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
        <Link
          to="/quick"
          className="inline-flex items-center gap-1 hover:text-amber-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quick Access</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-100">{rule.title}</span>
      </nav>

      <header className={`glass-panel rounded-2xl p-5 bg-gradient-to-r ${rule.colorClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">
              {rule.emoji}
            </span>
            <div>
              <h1 className="text-2xl font-extrabold">{rule.title}</h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{rule.description}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-950/60 text-xs font-bold text-amber-400" data-testid="quick-access-count">
            {shortlisted.length} recipes
          </span>
        </div>
      </header>

      <div className="glass-panel rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={onlyCookNow}
              onChange={(e) => setOnlyCookNow(e.target.checked)}
              data-testid="only-cook-now-toggle"
            />
            <span>Only what I can cook now</span>
          </label>

          {rule.id === 'gym' && (
            <div className="inline-flex rounded-lg border border-slate-700 overflow-hidden text-xs font-semibold">
              {(['all', 'bulking', 'cutting'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setGymMode(m)}
                  className={`px-2.5 py-1 capitalize ${
                    gymMode === m ? 'bg-amber-500 text-slate-950' : ''
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>

        <select
          aria-label="Sort quick access recipes"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'default' | 'time' | 'protein')}
          className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 text-xs font-semibold"
        >
          <option value="default">Sort: Default</option>
          <option value="time">Sort: Fastest first</option>
          <option value="protein">Sort: Highest protein</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">
          No recipes match this filter right now.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ recipe, nutrition }) => {
            const isFav = favSet.has(recipe.id);
            return (
              <article
                key={recipe.id}
                className="glass-panel rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-amber-500/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/recipe/${recipe.id}`}
                    className="font-bold text-base hover:text-amber-500"
                  >
                    {getRecipeName(recipe, language)}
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

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{recipe.cuisine ?? 'Global'}</span>
                  <span>·</span>
                  <span>{getMealLabel(recipe.mealType, language)}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {recipe.timeMin} {labels.mins}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200">
                    {Math.round(nutrition.perServing.calories)} kcal
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                    {nutrition.perServing.protein.toFixed(0)}g protein
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {shortlisted.length > limit && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setLimit((l) => l + 24)}
            className="px-5 py-2.5 rounded-xl border border-slate-700 text-xs font-bold pressable"
          >
            Show more ({shortlisted.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  );
};
