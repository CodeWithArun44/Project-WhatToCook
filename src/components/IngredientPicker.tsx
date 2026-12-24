import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChefHat, Clock, Search, X } from 'lucide-react';
import { getIngredientName, t } from '../lib/i18n';
import { parseIngredientInput } from '../lib/ingredientInput';
import { soundEngine } from '../lib/sound';
import type { IngredientCategory, IngredientDef, Language } from '../types';

const POPULAR_BY_CATEGORY: { category: IngredientCategory; ids: string[] }[] = [
  { category: 'vegetables', ids: ['onion', 'tomato', 'potato', 'garlic', 'spinach'] },
  { category: 'grains', ids: ['rice', 'idli_batter', 'wheat_flour', 'bread', 'millet'] },
  { category: 'dairy', ids: ['curd', 'paneer', 'milk', 'butter', 'cheese'] },
  { category: 'protein', ids: ['egg', 'toor_dal', 'moong_dal', 'chicken', 'chickpeas'] },
  { category: 'spices', ids: ['turmeric', 'cumin_seeds', 'mustard_seeds', 'chilli_powder', 'black_pepper'] },
];

interface IngredientPickerProps {
  ingredients: IngredientDef[];
  pantryIds: string[];
  useItSoonIds: string[];
  includeStaples: boolean;
  language: Language;
  onAddIngredients: (ids: string[]) => void;
  onRemoveIngredient: (id: string) => void;
  onToggleUseItSoon: (id: string) => void;
  onToggleStaples: () => void;
  onScrollToResults: () => void;
}

export const IngredientPicker: React.FC<IngredientPickerProps> = ({
  ingredients,
  pantryIds,
  useItSoonIds,
  includeStaples,
  language,
  onAddIngredients,
  onRemoveIngredient,
  onToggleUseItSoon,
  onToggleStaples,
  onScrollToResults,
}) => {
  const labels = t(language);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'info';
    text: string;
    suggestions?: IngredientDef[];
  } | null>(null);

  const pantrySet = useMemo(() => new Set(pantryIds), [pantryIds]);
  const soonSet = useMemo(() => new Set(useItSoonIds), [useItSoonIds]);
  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const categoryLabels: Record<IngredientCategory, string> = {
    vegetables: labels.catVegetables,
    grains: labels.catGrains,
    dairy: labels.catDairy,
    protein: labels.catProtein,
    spices: labels.catSpices,
  };

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || q.includes(',')) return [];
    return ingredients
      .filter((ing) => {
        if (pantrySet.has(ing.id)) return false;
        if (ing.name.toLowerCase().includes(q)) return true;
        if (ing.taName.toLowerCase().includes(q)) return true;
        return ing.aliases.some((a) => a.toLowerCase().includes(q));
      })
      .slice(0, 8);
  }, [ingredients, pantrySet, query]);

  const triggerShake = () => {
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
  };

  const handleSelectSuggestion = (id: string) => {
    if (pantrySet.has(id)) {
      const ing = ingMap.get(id);
      setFeedback({
        type: 'info',
        text: `${ing ? getIngredientName(ing, language) : id}: ${labels.alreadyAdded}`,
      });
      soundEngine.play('tick');
    } else {
      onAddIngredients([id]);
      setFeedback(null);
      soundEngine.play('pop');
    }
    setQuery('');
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleEnter = () => {
    const parsed = parseIngredientInput(query, pantryIds, ingredients);

    if (parsed.shouldScrollToResults) {
      setFeedback(null);
      setOpen(false);
      soundEngine.play('tick');
      onScrollToResults();
      return;
    }

    if (
      parsed.addedIds.length === 0 &&
      parsed.duplicateIds.length === 0 &&
      parsed.unknownTokens.length === 1 &&
      !query.includes(',') &&
      suggestions[0]
    ) {
      handleSelectSuggestion(suggestions[0].id);
      return;
    }

    if (parsed.addedIds.length > 0) {
      onAddIngredients(parsed.addedIds);
      soundEngine.play('pop');
      setQuery('');
      setOpen(false);
    }

    if (parsed.unknownTokens.length > 0) {
      soundEngine.play('buzz');
      triggerShake();
      setFeedback({
        type: 'error',
        text: `${labels.notFound}: ${parsed.unknownTokens.join(', ')}`,
        suggestions: parsed.closestSuggestions,
      });
      inputRef.current?.focus();
      return;
    }

    if (parsed.duplicateIds.length > 0 && parsed.addedIds.length === 0) {
      const names = parsed.duplicateIds
        .map((id) => {
          const ing = ingMap.get(id);
          return ing ? getIngredientName(ing, language) : id;
        })
        .join(', ');
      setFeedback({ type: 'info', text: `${names} (${labels.alreadyAdded})` });
      setQuery('');
      setOpen(false);
      soundEngine.play('tick');
      inputRef.current?.focus();
      return;
    }

    setFeedback(null);
    inputRef.current?.focus();
  };

  return (
    <section
      aria-label="Ingredient picker hero"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-900/80 p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="h-10 w-10 rounded-xl bg-emerald-600/15 text-emerald-500 flex items-center justify-center shrink-0"
          >
            <ChefHat className="w-5 h-5" />
          </motion.div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {labels.pickTitle}
            </h1>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={includeStaples}
            onChange={() => {
              soundEngine.play('tick');
              onToggleStaples();
            }}
            data-testid="staples-toggle"
          />
          <span>{labels.includeStaples}</span>
        </label>
      </div>

      <div className={`relative ${shaking ? 'animate-shake' : ''}`}>
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setFeedback(null);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleEnter();
            } else if (e.key === 'Backspace' && query === '' && pantryIds.length > 0) {
              const lastId = pantryIds[pantryIds.length - 1];
              if (lastId) {
                onRemoveIngredient(lastId);
                soundEngine.play('tick');
              }
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm sm:text-base"
          data-testid="ingredient-search-input"
        />

        {open && suggestions.length > 0 && (
          <ul
            role="listbox"
            className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800"
          >
            {suggestions.map((ing) => (
              <li key={ing.id}>
                <button
                  type="button"
                  role="option"
                  onClick={() => handleSelectSuggestion(ing.id)}
                  className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-emerald-50 dark:hover:bg-emerald-950/50 flex items-center justify-between pressable"
                  data-testid={`suggestion-${ing.id}`}
                >
                  <span className="font-medium">
                    {getIngredientName(ing, language)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {ing.aliases.slice(0, 2).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          data-testid="input-feedback"
          className={`rounded-xl px-3 py-2 text-xs flex flex-wrap items-center gap-2 ${
            feedback.type === 'error'
              ? 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <span className="font-semibold">{feedback.text}</span>
          {feedback.suggestions && feedback.suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span>{labels.closestMatches}</span>
              {feedback.suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSuggestion(s.id)}
                  className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 font-semibold hover:bg-rose-100 dark:hover:bg-rose-900 pressable"
                >
                  + {getIngredientName(s, language)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {pantryIds.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {labels.useItSoonHint}
          </p>
          <div className="flex flex-wrap gap-2" data-testid="pantry-chips">
            <AnimatePresence initial={false}>
              {pantryIds.map((id) => {
                const ing = ingMap.get(id);
                if (!ing) return null;
                const isSoon = soonSet.has(id);
                return (
                  <motion.span
                    key={id}
                    layout
                    initial={{ opacity: 0, scale: 0.78 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.72 }}
                    transition={{ duration: 0.16 }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border pressable ${
                      isSoon
                        ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'
                        : 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        onToggleUseItSoon(id);
                      }}
                      title={labels.useItSoonActive}
                      aria-pressed={isSoon}
                      aria-label={`Mark ${ing.name} as use it soon`}
                      className="hover:opacity-75 p-0.5"
                      data-testid={`soon-toggle-${id}`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                    </button>
                    <span>{getIngredientName(ing, language)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        onRemoveIngredient(id);
                      }}
                      aria-label={`Remove ${ing.name}`}
                      className="hover:opacity-75 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.span>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Popular tap-to-add chips grouped by type */}
      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {labels.popularIngredients}
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {POPULAR_BY_CATEGORY.map(({ category, ids }) => (
            <div key={category} className="space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {categoryLabels[category]}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ids.map((id) => {
                  const ing = ingMap.get(id);
                  if (!ing || pantrySet.has(id)) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectSuggestion(id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-emerald-500 text-xs font-medium pressable"
                      data-testid={`quick-add-${id}`}
                    >
                      + {getIngredientName(ing, language)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
