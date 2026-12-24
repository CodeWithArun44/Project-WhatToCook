import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { searchRecipes } from '../lib/recipeSearch';
import { getMealLabel, getRecipeName, t } from '../lib/i18n';
import type { IngredientDef, Language, Recipe } from '../types';

interface SearchResultsPageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  language: Language;
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({
  recipes,
  ingredients,
  language,
}) => {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const labels = t(language);

  const hits = useMemo(
    () => searchRecipes(q, recipes, ingredients),
    [q, recipes, ingredients],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">
          Search results for &ldquo;{q}&rdquo; ({hits.length})
        </h1>
        <Link to="/" className="text-xs font-semibold text-amber-500 hover:underline">
          {labels.backToRecipes}
        </Link>
      </div>

      {hits.length === 0 ? (
        <p className="text-sm text-slate-500">No matching recipes found.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hits.map(({ recipe }) => (
            <Link
              key={recipe.id}
              to={`/recipe/${recipe.id}`}
              className="glass-panel rounded-xl p-4 hover:border-amber-500/60 transition-colors flex flex-col justify-between gap-2"
            >
              <span className="font-bold text-base">{getRecipeName(recipe, language)}</span>
              <span className="text-xs text-slate-500 flex items-center gap-2">
                <span>{getMealLabel(recipe.mealType, language)}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {recipe.timeMin} {labels.mins}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
