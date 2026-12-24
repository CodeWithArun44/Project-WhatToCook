import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Clock, Heart, Lightbulb, Minus, Play, Plus, ShoppingCart } from 'lucide-react';
import { getIngredientName, getMealLabel, getRecipeName, t } from '../lib/i18n';
import { launchFlyToCart } from '../lib/flyToCart';
import { scaleQuantity } from '../lib/scale';
import { soundEngine } from '../lib/sound';
import type { IngredientDef, Language, Recipe, ShoppingItem } from '../types';

interface RecipePageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  pantryIds: string[];
  includeStaples: boolean;
  favouriteIds: string[];
  shoppingList: ShoppingItem[];
  language: Language;
  onToggleFavourite: (id: string) => void;
  onAddToShoppingList: (id: string, qty?: string) => void;
  onCartLand: () => void;
}

export const RecipePage: React.FC<RecipePageProps> = ({
  recipes,
  ingredients,
  pantryIds,
  includeStaples,
  favouriteIds,
  shoppingList,
  language,
  onToggleFavourite,
  onAddToShoppingList,
  onCartLand,
}) => {
  const { id } = useParams<{ id: string }>();
  const labels = t(language);
  const recipe = recipes.find((r) => r.id === id);

  const [servings, setServings] = useState<number>(() => recipe?.servings ?? 2);

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const availableSet = useMemo(() => {
    const set = new Set(pantryIds);
    if (includeStaples) {
      for (const ing of ingredients) {
        if (ing.isStaple) set.add(ing.id);
      }
    }
    return set;
  }, [pantryIds, includeStaples, ingredients]);

  const shoppingSet = useMemo(
    () => new Set(shoppingList.map((s) => s.id)),
    [shoppingList],
  );

  if (!recipe) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-slate-500">Recipe not found.</p>
        <Link to="/" className="text-amber-500 font-semibold underline">
          {labels.backToRecipes}
        </Link>
      </div>
    );
  }

  const isFav = favouriteIds.includes(recipe.id);
  const missingItems = recipe.ingredients.filter(
    (item) => !item.optional && !availableSet.has(item.id) && !shoppingSet.has(item.id),
  );

  const handleAddAllMissing = (e: React.MouseEvent<HTMLButtonElement>) => {
    const source = e.currentTarget;
    missingItems.forEach((item, idx) => {
      const def = ingMap.get(item.id);
      const scaled = scaleQuantity(item.qty, recipe.servings, servings);
      onAddToShoppingList(item.id, `${scaled} ${item.unit}`);
      window.setTimeout(() => {
        launchFlyToCart(source, def?.emoji ?? '🛒', onCartLand);
      }, idx * 90);
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={() => soundEngine.play('tick')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-amber-500"
        >
          <ArrowLeft className="w-4 h-4" />
          {labels.backToRecipes}
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onToggleFavourite(recipe.id);
            }}
            className={`p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 pressable ${
              isFav ? 'text-rose-500' : 'text-slate-500'
            }`}
            aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>

          <Link
            to={`/cook/${recipe.id}`}
            onClick={() => soundEngine.play('tick')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold pressable"
            data-testid="start-cooking-btn"
          >
            <Play className="w-4 h-4" />
            {labels.startCooking}
          </Link>
        </div>
      </div>

      <header className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full ${
              recipe.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          />
          <span>{getMealLabel(recipe.mealType, language)}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {recipe.timeMin} {labels.mins}
          </span>
        </div>

        <motion.h1
          layoutId={`recipe-title-${recipe.id}`}
          className="text-2xl font-extrabold"
        >
          {getRecipeName(recipe, language)}
        </motion.h1>

        {recipe.allergens.length > 0 && (
          <div className="flex flex-wrap gap-1.5 text-xs">
            {recipe.allergens.map((a) => (
              <span
                key={a}
                className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 capitalize"
              >
                {a.replace('_', ' ')}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Ingredients + Servings Scaler + One-Tap Shopping List */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold">{labels.ingredients}</h2>
            {missingItems.length > 0 && (
              <button
                type="button"
                onClick={handleAddAllMissing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold pressable"
                data-testid="add-all-missing-btn"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                Add all missing ({missingItems.length})
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">{labels.servings}:</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setServings((s) => Math.max(1, s - 1));
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
              aria-label="Decrease servings"
              data-testid="servings-dec"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-bold text-sm w-6 text-center" data-testid="servings-value">
              {servings}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tick');
                setServings((s) => Math.min(20, s + 1));
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
              aria-label="Increase servings"
              data-testid="servings-inc"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
          {recipe.ingredients.map((item) => {
            const def = ingMap.get(item.id);
            const hasItem = availableSet.has(item.id);
            const inShop = shoppingSet.has(item.id);
            const scaled = scaleQuantity(item.qty, recipe.servings, servings);
            return (
              <li
                key={item.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <span>
                  {def?.emoji && <span className="mr-1.5">{def.emoji}</span>}
                  <strong>
                    {scaled} {item.unit}
                  </strong>{' '}
                  {def ? getIngredientName(def, language) : item.id}
                  {item.optional && (
                    <span className="ml-1.5 text-xs text-slate-400">({labels.optional})</span>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      hasItem
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {hasItem ? labels.inPantry : labels.missing}
                  </span>

                  {!hasItem && !item.optional && (
                    <button
                      type="button"
                      disabled={inShop}
                      onClick={(e) => {
                        onAddToShoppingList(item.id, `${scaled} ${item.unit}`);
                        launchFlyToCart(e.currentTarget, def?.emoji ?? '🛒', onCartLand);
                      }}
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border pressable ${
                        inShop
                          ? 'border-emerald-500/40 text-emerald-400'
                          : 'border-slate-300 dark:border-slate-700 hover:border-amber-500'
                      }`}
                      data-testid={`add-shopping-${item.id}`}
                    >
                      {inShop ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      {inShop ? labels.inShopping : '+ Add'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {recipe.substitutions.length > 0 && (
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 p-3 text-xs text-indigo-800 dark:text-indigo-200 space-y-1">
            <p className="font-bold">{labels.subHintLabel}</p>
            {recipe.substitutions.map((sub, idx) => (
              <p key={idx}>• {sub.note}</p>
            ))}
          </div>
        )}
      </section>

      {/* Steps + Short Tip */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <h2 className="text-lg font-bold">{labels.steps}</h2>
        <ol className="space-y-3 list-decimal list-inside text-sm">
          {recipe.steps.map((step, idx) => (
            <li key={idx} className="leading-relaxed">
              {step.text}
              {step.timerSec && (
                <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  <Clock className="w-3 h-3" />
                  {Math.max(1, Math.round(step.timerSec / 60))} {labels.mins}
                </span>
              )}
            </li>
          ))}
        </ol>

        {recipe.tip && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2">
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <strong>{labels.tipLabel}: </strong>
              {recipe.tip}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
