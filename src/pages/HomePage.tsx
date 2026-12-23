import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { matchRecipes } from '../lib/matching';
import { t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import { IngredientPicker } from '../components/IngredientPicker';
import { FilterBar } from '../components/FilterBar';
import { RecipeCard } from '../components/RecipeCard';
import type { IngredientDef, Language, MatchFilters, Recipe } from '../types';

interface HomePageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  pantryIds: string[];
  useItSoonIds: string[];
  includeStaples: boolean;
  favouriteIds: string[];
  language: Language;
  onAddIngredients: (ids: string[]) => void;
  onRemoveIngredient: (id: string) => void;
  onToggleUseItSoon: (id: string) => void;
  onToggleStaples: () => void;
  onToggleFavourite: (id: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  recipes,
  ingredients,
  pantryIds,
  useItSoonIds,
  includeStaples,
  favouriteIds,
  language,
  onAddIngredients,
  onRemoveIngredient,
  onToggleUseItSoon,
  onToggleStaples,
  onToggleFavourite,
}) => {
  const labels = t(language);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [filters, setFilters] = useState<MatchFilters>({ mealType: 'all' });

  const ingredientMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );
  const favSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);

  const results = useMemo(
    () =>
      matchRecipes(recipes, ingredients, {
        pantryIds,
        useItSoonIds,
        includeStaples,
        filters,
      }),
    [recipes, ingredients, pantryIds, useItSoonIds, includeStaples, filters],
  );

  const cookNow = results.filter((r) => r.group === 'cook_now');
  const almostThere = results.filter((r) => r.group === 'almost_there');

  const prevCookNowCountRef = useRef<number>(cookNow.length);
  const prevPantryCountRef = useRef<number>(pantryIds.length);

  useEffect(() => {
    const prevCook = prevCookNowCountRef.current;
    const prevPantry = prevPantryCountRef.current;
    if (pantryIds.length > prevPantry) {
      if (prevCook === 0 && cookNow.length > 0) {
        soundEngine.play('chime');
      } else if (cookNow.length + almostThere.length > 0) {
        soundEngine.play('whoosh');
      }
    }
    prevCookNowCountRef.current = cookNow.length;
    prevPantryCountRef.current = pantryIds.length;
  }, [pantryIds.length, cookNow.length, almostThere.length]);

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cookNowCountLabel =
    cookNow.length === 1
      ? `1 ${labels.dishCanCookNow}`
      : `${cookNow.length} ${labels.dishesCanCookNow}`;

  return (
    <div className="space-y-5">
      <IngredientPicker
        ingredients={ingredients}
        pantryIds={pantryIds}
        useItSoonIds={useItSoonIds}
        includeStaples={includeStaples}
        language={language}
        onAddIngredients={onAddIngredients}
        onRemoveIngredient={onRemoveIngredient}
        onToggleUseItSoon={onToggleUseItSoon}
        onToggleStaples={onToggleStaples}
        onScrollToResults={scrollToResults}
      />

      <FilterBar filters={filters} language={language} onChange={setFilters} />

      <div ref={resultsRef} id="results-section" className="space-y-8">
        {cookNow.length === 0 && almostThere.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2"
            data-testid="empty-results-state"
          >
            <p className="font-semibold text-slate-700 dark:text-slate-200">
              {labels.noMatches}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {labels.searchPlaceholder}
            </p>
          </div>
        ) : (
          <>
            <section
              aria-label={labels.cookNow}
              data-testid="group-cook-now"
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {labels.cookNow}
                </h2>
                <span
                  className="text-sm font-semibold text-emerald-600 dark:text-emerald-400"
                  data-testid="cook-now-count"
                >
                  {cookNowCountLabel}
                </span>
              </div>

              {cookNow.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {cookNow.map((res, idx) => (
                      <RecipeCard
                        key={res.recipe.id}
                        result={res}
                        index={idx}
                        ingredientMap={ingredientMap}
                        isFavourite={favSet.has(res.recipe.id)}
                        language={language}
                        onToggleFavourite={onToggleFavourite}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>

            <section
              aria-label={labels.almostThere}
              data-testid="group-almost-there"
              className="space-y-3"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                {labels.almostThere} ({almostThere.length})
              </h2>
              {almostThere.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {almostThere.map((res, idx) => (
                      <RecipeCard
                        key={res.recipe.id}
                        result={res}
                        index={idx}
                        ingredientMap={ingredientMap}
                        isFavourite={favSet.has(res.recipe.id)}
                        language={language}
                        onToggleFavourite={onToggleFavourite}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};
