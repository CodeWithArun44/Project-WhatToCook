import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Clock, Heart, Plus, Sparkles } from 'lucide-react';
import { getIngredientName, getMealLabel, getRecipeName, t } from '../lib/i18n';
import { launchFlyToCart } from '../lib/flyToCart';
import { soundEngine } from '../lib/sound';
import type { IngredientDef, Language, MatchResult, MealType } from '../types';

const DISH_VISUALS: Record<MealType, { emoji: string; gradient: string }> = {
  breakfast: {
    emoji: '🥞',
    gradient: 'from-amber-500/20 to-orange-500/10',
  },
  lunch: {
    emoji: '🍛',
    gradient: 'from-emerald-500/20 to-teal-500/10',
  },
  dinner: {
    emoji: '🍲',
    gradient: 'from-amber-500/15 to-indigo-500/15',
  },
  snack: {
    emoji: '🥟',
    gradient: 'from-rose-500/20 to-amber-500/10',
  },
};

interface RecipeCardProps {
  result: MatchResult;
  index?: number;
  ingredientMap: Map<string, IngredientDef>;
  isFavourite: boolean;
  shoppingSet: Set<string>;
  language: Language;
  onToggleFavourite: (id: string) => void;
  onAddToShoppingList: (id: string, qty?: string) => void;
  onCartLand: () => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  result,
  index = 0,
  ingredientMap,
  isFavourite,
  shoppingSet,
  language,
  onToggleFavourite,
  onAddToShoppingList,
  onCartLand,
}) => {
  const labels = t(language);
  const [previewOpen, setPreviewOpen] = useState(false);
  const {
    recipe,
    missingIds,
    matchedNonStapleCount,
    totalNonStapleCount,
    usesSpoilingCount,
    matchingSubstitutions,
  } = result;

  const visual = DISH_VISUALS[recipe.mealType];
  const hasEgg = recipe.ingredients.some((i) => i.id.includes('egg'));
  const dietLabel = recipe.isVeg ? 'Veg' : hasEgg ? 'Egg' : 'Non-Veg';
  const dietDot = recipe.isVeg
    ? 'bg-emerald-500'
    : hasEgg
      ? 'bg-amber-400'
      : 'bg-rose-500';

  const ratio =
    totalNonStapleCount > 0 ? matchedNonStapleCount / totalNonStapleCount : 1;
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.16) }}
      className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between hover:border-amber-500/50 transition-colors"
      data-testid={`recipe-card-${recipe.id}`}
    >
      <div
        className={`bg-gradient-to-r ${visual.gradient} px-4 py-3 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/80`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden="true">
            {visual.emoji}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${dietDot}`} title={dietLabel} />
            {getMealLabel(recipe.mealType, language)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1.5"
            title={`${labels.youHave} ${matchedNonStapleCount}/${totalNonStapleCount}`}
          >
            <svg width="34" height="34" className="-rotate-90">
              <circle
                cx="17"
                cy="17"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-slate-200 dark:text-slate-700"
              />
              <motion.circle
                cx="17"
                cy="17"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.35 }}
                className="text-amber-500"
              />
            </svg>
            <span className="text-[11px] font-bold">
              {matchedNonStapleCount}/{totalNonStapleCount}
            </span>
          </div>

          <motion.button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              onToggleFavourite(recipe.id);
            }}
            animate={isFavourite ? { scale: [1, 1.35, 1] } : { scale: 1 }}
            transition={{ duration: 0.22 }}
            aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={isFavourite}
            className={`p-2 rounded-lg pressable ${
              isFavourite
                ? 'text-rose-500'
                : 'text-slate-400 hover:text-rose-500'
            }`}
            data-testid={`fav-btn-${recipe.id}`}
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-current' : ''}`} />
          </motion.button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <Link
            to={`/recipe/${recipe.id}`}
            onClick={() => soundEngine.play('tick')}
            className="block font-bold text-base leading-snug hover:text-amber-500 transition-colors"
          >
            <motion.span layoutId={`recipe-title-${recipe.id}`}>
              {getRecipeName(recipe, language)}
            </motion.span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {recipe.timeMin} {labels.mins}
            </span>
            {usesSpoilingCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold bg-amber-500/20 text-amber-300">
                <Sparkles className="w-3 h-3" />
                {labels.usesExpiring}
              </span>
            )}
          </div>

          {missingIds.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-rose-500 dark:text-rose-400">
                {labels.missingLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missingIds.map((id) => {
                  const ing = ingredientMap.get(id);
                  const inCart = shoppingSet.has(id);
                  const recItem = recipe.ingredients.find((ri) => ri.id === id);
                  const qtyStr = recItem ? `${recItem.qty} ${recItem.unit}` : '1';
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={inCart}
                      onClick={(e) => {
                        onAddToShoppingList(id, qtyStr);
                        launchFlyToCart(e.currentTarget, ing?.emoji ?? '🛒', onCartLand);
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border pressable ${
                        inCart
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : 'border-slate-300 dark:border-slate-700 hover:border-amber-500'
                      }`}
                      data-testid={`card-add-shop-${recipe.id}-${id}`}
                    >
                      {inCart ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      <span>{ing ? getIngredientName(ing, language) : id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matchingSubstitutions.length > 0 && (
            <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg px-2.5 py-1.5">
              <strong>{labels.subHintLabel} </strong>
              {matchingSubstitutions.map((s) => s.note).join('; ')}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setPreviewOpen((o) => !o);
            }}
            aria-expanded={previewOpen}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline pressable py-1"
            data-testid={`how-to-cook-btn-${recipe.id}`}
          >
            <span>{previewOpen ? labels.hideSteps : labels.howToCook}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${previewOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <AnimatePresence initial={false}>
            {previewOpen && (
              <motion.ol
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside"
                data-testid={`steps-preview-${recipe.id}`}
              >
                {recipe.steps.slice(0, 3).map((step, idx) => (
                  <li key={idx}>{step.text}</li>
                ))}
              </motion.ol>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};
