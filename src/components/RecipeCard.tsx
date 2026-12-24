import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, Heart, Sparkles } from 'lucide-react';
import { getIngredientName, getMealLabel, getRecipeName, t } from '../lib/i18n';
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
    gradient: 'from-indigo-500/20 to-emerald-500/10',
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
  language: Language;
  onToggleFavourite: (id: string) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  result,
  index = 0,
  ingredientMap,
  isFavourite,
  language,
  onToggleFavourite,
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
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.16) }}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between hover:border-emerald-500/60 transition-colors"
      data-testid={`recipe-card-${recipe.id}`}
    >
      {/* Dish gradient banner */}
      <div
        className={`bg-gradient-to-r ${visual.gradient} px-4 py-3 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden="true">
            {visual.emoji}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                recipe.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
              title={recipe.isVeg ? labels.vegOnly : labels.nonVegOnly}
            />
            {getMealLabel(recipe.mealType, language)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Progress ring: "you have X/Y" */}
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
                className="text-emerald-500"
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
            className={`p-1.5 rounded-lg pressable ${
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
            className="block font-bold text-base leading-snug hover:text-emerald-600 dark:hover:text-emerald-400"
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
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <Sparkles className="w-3 h-3" />
                {labels.usesExpiring}
              </span>
            )}
          </div>

          {missingIds.length > 0 && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-rose-600 dark:text-rose-400">{labels.missingLabel} </strong>
              {missingIds
                .map((id) => {
                  const ing = ingredientMap.get(id);
                  return ing ? getIngredientName(ing, language) : id;
                })
                .join(', ')}
            </p>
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pressable"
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
