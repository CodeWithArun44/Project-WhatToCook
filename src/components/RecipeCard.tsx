import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Heart, Sparkles } from 'lucide-react';
import { getIngredientName, getMealLabel, getRecipeName, t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { IngredientDef, Language, MatchResult } from '../types';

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
  const { recipe, missingIds, usesSpoilingCount, matchingSubstitutions } = result;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.025, 0.2) }}
      whileTap={{ scale: 0.98 }}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3 hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors pressable"
      data-testid={`recipe-card-${recipe.id}`}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/recipe/${recipe.id}`}
            onClick={() => soundEngine.play('tick')}
            className="font-bold text-base leading-snug hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            {getRecipeName(recipe, language)}
          </Link>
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

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full ${
              recipe.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
            title={recipe.isVeg ? labels.vegOnly : labels.nonVegOnly}
          />
          <span>{getMealLabel(recipe.mealType, language)}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {recipe.timeMin} {labels.mins}
          </span>
        </div>

        {usesSpoilingCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <Sparkles className="w-3 h-3" />
            {labels.usesExpiring}
          </span>
        )}
      </div>

      <div className="space-y-1.5 text-xs">
        {missingIds.length > 0 && (
          <p className="text-slate-600 dark:text-slate-300">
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
          <p className="text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg px-2.5 py-1.5">
            <strong>{labels.subHintLabel} </strong>
            {matchingSubstitutions.map((s) => s.note).join('; ')}
          </p>
        )}
      </div>
    </motion.article>
  );
};
