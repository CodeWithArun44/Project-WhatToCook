import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Heart, Trash2, X } from 'lucide-react';
import { getIngredientName, getMealLabel, getRecipeName, t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { IngredientDef, Language, Recipe } from '../types';

interface PantryPageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  pantryIds: string[];
  useItSoonIds: string[];
  favouriteIds: string[];
  shoppingListIds: string[];
  language: Language;
  onRemoveIngredient: (id: string) => void;
  onToggleUseItSoon: (id: string) => void;
  onClearPantry: () => void;
  onToggleFavourite: (id: string) => void;
  onMoveShoppingToPantry: (id: string) => void;
  onRemoveShoppingItem: (id: string) => void;
  onClearShoppingList: () => void;
}

export const PantryPage: React.FC<PantryPageProps> = ({
  recipes,
  ingredients,
  pantryIds,
  useItSoonIds,
  favouriteIds,
  shoppingListIds,
  language,
  onRemoveIngredient,
  onToggleUseItSoon,
  onClearPantry,
  onToggleFavourite,
  onMoveShoppingToPantry,
  onRemoveShoppingItem,
  onClearShoppingList,
}) => {
  const labels = t(language);
  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );
  const soonSet = useMemo(() => new Set(useItSoonIds), [useItSoonIds]);
  const favRecipes = useMemo(
    () => recipes.filter((r) => favouriteIds.includes(r.id)),
    [recipes, favouriteIds],
  );

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{labels.myPantry}</h1>
          {pantryIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                onClearPantry();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950 pressable"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {labels.clearPantry}
            </button>
          )}
        </div>

        {pantryIds.length === 0 ? (
          <p className="text-sm text-slate-500">{labels.noPantry}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {pantryIds.map((id) => {
              const ing = ingMap.get(id);
              if (!ing) return null;
              const isSoon = soonSet.has(id);
              return (
                <span
                  key={id}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                    isSoon
                      ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleUseItSoon(id)}
                    aria-label={`Toggle use it soon for ${ing.name}`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </button>
                  <span>{getIngredientName(ing, language)}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveIngredient(id)}
                    aria-label={`Remove ${ing.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </section>

      <section
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
        data-testid="shopping-list-section"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{labels.shoppingList}</h2>
          {shoppingListIds.length > 0 && (
            <button
              type="button"
              onClick={onClearShoppingList}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold pressable"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {labels.clearShopping}
            </button>
          )}
        </div>

        {shoppingListIds.length === 0 ? (
          <p className="text-sm text-slate-500">{labels.noShopping}</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {shoppingListIds.map((id) => {
              const ing = ingMap.get(id);
              if (!ing) return null;
              return (
                <li key={id} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-medium">{getIngredientName(ing, language)}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('pop');
                        onMoveShoppingToPantry(id);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 text-white pressable"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {labels.moveToPantry}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveShoppingItem(id)}
                      aria-label={`Remove ${ing.name} from shopping list`}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3" data-testid="favourites-section">
        <h2 className="text-xl font-bold">{labels.favourites}</h2>
        {favRecipes.length === 0 ? (
          <p className="text-sm text-slate-500">{labels.noFavourites}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favRecipes.map((recipe) => (
              <article
                key={recipe.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-2"
              >
                <div>
                  <Link
                    to={`/recipe/${recipe.id}`}
                    className="font-bold text-base hover:text-emerald-600"
                  >
                    {getRecipeName(recipe, language)}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1">
                    {getMealLabel(recipe.mealType, language)} · {recipe.timeMin} {labels.mins}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFavourite(recipe.id)}
                  aria-label="Remove from favourites"
                  className="p-1.5 text-rose-500"
                >
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
