import React, { useMemo, useState } from 'react';
import { matchRecipes } from '../lib/matching';
import { t } from '../lib/i18n';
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
  onAddIngredient: (id: string) => void;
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
  onAddIngredient,
  onRemoveIngredient,
  onToggleUseItSoon,
  onToggleStaples,
  onToggleFavourite,
}) => {
  const labels = t(language);
  const [filters, setFilters] = useState<MatchFilters>({ mealType: 'all' });
  const [showAllNeedMore, setShowAllNeedMore] = useState(false);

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
  const needMore = results.filter((r) => r.group === 'need_more');
  const visibleNeedMore = showAllNeedMore ? needMore : needMore.slice(0, 12);

  return (
    <div className="space-y-5">
      <IngredientPicker
        ingredients={ingredients}
        pantryIds={pantryIds}
        useItSoonIds={useItSoonIds}
        includeStaples={includeStaples}
        language={language}
        onAddIngredient={onAddIngredient}
        onRemoveIngredient={onRemoveIngredient}
        onToggleUseItSoon={onToggleUseItSoon}
        onToggleStaples={onToggleStaples}
      />

      <FilterBar filters={filters} language={language} onChange={setFilters} />

      {results.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center">{labels.noMatches}</p>
      ) : (
        <div className="space-y-8">
          <section aria-label={labels.cookNow} data-testid="group-cook-now" className="space-y-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              {labels.cookNow} ({cookNow.length})
            </h2>
            {cookNow.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cookNow.map((res) => (
                  <RecipeCard
                    key={res.recipe.id}
                    result={res}
                    ingredientMap={ingredientMap}
                    isFavourite={favSet.has(res.recipe.id)}
                    language={language}
                    onToggleFavourite={onToggleFavourite}
                  />
                ))}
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
                {almostThere.map((res) => (
                  <RecipeCard
                    key={res.recipe.id}
                    result={res}
                    ingredientMap={ingredientMap}
                    isFavourite={favSet.has(res.recipe.id)}
                    language={language}
                    onToggleFavourite={onToggleFavourite}
                  />
                ))}
              </div>
            )}
          </section>

          <section aria-label={labels.needMore} data-testid="group-need-more" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                {labels.needMore} ({needMore.length})
              </h2>
              {needMore.length > 12 && !showAllNeedMore && (
                <button
                  type="button"
                  onClick={() => setShowAllNeedMore(true)}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {labels.showAllNeedMore} ({needMore.length})
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleNeedMore.map((res) => (
                <RecipeCard
                  key={res.recipe.id}
                  result={res}
                  ingredientMap={ingredientMap}
                  isFavourite={favSet.has(res.recipe.id)}
                  language={language}
                  onToggleFavourite={onToggleFavourite}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
