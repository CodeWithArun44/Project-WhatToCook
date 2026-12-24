import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChefHat, Clock, Search, X } from 'lucide-react';
import { getIngredientName, t } from '../lib/i18n';
import { parseIngredientInput } from '../lib/ingredientInput';
import { soundEngine } from '../lib/sound';
import type { IngredientCategory, IngredientDef, Language } from '../types';

const POPULAR_BY_CATEGORY: { category: IngredientCategory; ids: string[] }[] = [
  { category: 'vegetables', ids: ['onion', 'tomato', 'potato', 'garlic', 'spinach', 'okra', 'brinjal', 'carrot', 'cauliflower', 'drumstick'] },
  { category: 'non-veg', ids: ['egg', 'chicken', 'chicken_curry_cut', 'mutton_curry_cut', 'fish', 'seer_fish', 'prawns', 'crab'] },
  { category: 'spices', ids: ['turmeric', 'cumin_seeds', 'mustard_seeds', 'chilli_powder', 'black_pepper', 'garam_masala', 'sambar_powder', 'curry_leaves'] },
  { category: 'grains', ids: ['rice', 'basmati_rice', 'idli_batter', 'wheat_flour', 'toor_dal', 'moong_dal', 'bread', 'millet', 'poha', 'oats'] },
  { category: 'dairy', ids: ['curd', 'paneer', 'milk', 'butter', 'ghee', 'cheese', 'buttermilk', 'coconut_milk'] },
  { category: 'other', ids: ['peanut', 'cashew', 'jaggery', 'coconut', 'tamarind', 'lemon', 'soy_sauce', 'tofu'] },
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
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [listMode, setListMode] = useState(false);
  const [activeCatTab, setActiveCatTab] = useState<IngredientCategory>('vegetables');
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
    'non-veg': labels.catNonVeg,
    spices: labels.catSpices,
    grains: labels.catGrains,
    dairy: labels.catDairy,
    other: labels.catOther,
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

  const moveHighlight = (nextIdx: number) => {
    if (suggestions.length === 0) return;
    const wrapped =
      ((nextIdx % suggestions.length) + suggestions.length) % suggestions.length;
    setActiveIndex(wrapped);
    const target = suggestions[wrapped];
    if (target) {
      optionRefs.current.get(target.id)?.scrollIntoView({ block: 'nearest' });
    }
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
    setActiveIndex(-1);
    setListMode(false);
    inputRef.current?.focus();
  };

  const handleEnter = () => {
    if (open && activeIndex >= 0 && suggestions[activeIndex]) {
      handleSelectSuggestion(suggestions[activeIndex].id);
      return;
    }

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
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open && suggestions.length > 0}
          aria-controls="ingredient-suggestions-listbox"
          aria-activedescendant={
            open && activeIndex >= 0 && suggestions[activeIndex]
              ? `suggestion-opt-${suggestions[activeIndex].id}`
              : undefined
          }
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setFeedback(null);
            setOpen(true);
            setActiveIndex(-1);
            setListMode(false);
          }}
          onKeyDown={(e) => {
            const hasSuggestions = open && suggestions.length > 0;

            if (e.key === 'ArrowDown') {
              if (hasSuggestions) {
                e.preventDefault();
                setListMode(true);
                moveHighlight(activeIndex < 0 ? 0 : activeIndex + 1);
              }
              return;
            }
            if (e.key === 'ArrowUp') {
              if (hasSuggestions) {
                e.preventDefault();
                setListMode(true);
                moveHighlight(activeIndex < 0 ? suggestions.length - 1 : activeIndex - 1);
              }
              return;
            }
            if (e.key === 'Tab' && hasSuggestions && !e.shiftKey && !listMode) {
              e.preventDefault();
              setListMode(true);
              moveHighlight(0);
              return;
            }
            if (e.key === 'Home' && hasSuggestions) {
              e.preventDefault();
              moveHighlight(0);
              return;
            }
            if (e.key === 'End' && hasSuggestions) {
              e.preventDefault();
              moveHighlight(suggestions.length - 1);
              return;
            }
            if (listMode && (e.key === 'w' || e.key === 'W') && hasSuggestions) {
              e.preventDefault();
              moveHighlight(activeIndex < 0 ? suggestions.length - 1 : activeIndex - 1);
              return;
            }
            if (listMode && (e.key === 's' || e.key === 'S') && hasSuggestions) {
              e.preventDefault();
              moveHighlight(activeIndex < 0 ? 0 : activeIndex + 1);
              return;
            }
            if (listMode && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
              // Any other letter exits list mode and resumes normal typing
              setListMode(false);
              setActiveIndex(-1);
              return;
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              handleEnter();
            } else if (e.key === 'Backspace') {
              if (listMode) {
                setListMode(false);
                setActiveIndex(-1);
              }
              if (query === '' && pantryIds.length > 0) {
                const lastId = pantryIds[pantryIds.length - 1];
                if (lastId) {
                  onRemoveIngredient(lastId);
                  soundEngine.play('tick');
                }
              }
            } else if (e.key === 'Escape') {
              setOpen(false);
              setActiveIndex(-1);
              setListMode(false);
              inputRef.current?.focus();
            }
          }}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm sm:text-base"
          data-testid="ingredient-search-input"
        />

        <div className="sr-only" aria-live="polite" data-testid="suggestions-live-region">
          {open && query.trim() ? `${suggestions.length} suggestions` : ''}
        </div>

        {open && suggestions.length > 0 && (
          <ul
            id="ingredient-suggestions-listbox"
            role="listbox"
            aria-label="Ingredient suggestions"
            className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800"
          >
            {suggestions.map((ing, idx) => {
              const isHighlighted = idx === activeIndex;
              return (
                <li key={ing.id}>
                  <button
                    ref={(el) => {
                      if (el) optionRefs.current.set(ing.id, el);
                      else optionRefs.current.delete(ing.id);
                    }}
                    id={`suggestion-opt-${ing.id}`}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    onClick={() => handleSelectSuggestion(ing.id)}
                    className={`w-full text-left px-3.5 py-2.5 text-sm flex items-center justify-between pressable ${
                      isHighlighted
                        ? 'bg-emerald-600/20 text-emerald-300 ring-1 ring-inset ring-emerald-500/50'
                        : 'hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                    }`}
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
              );
            })}
          </ul>
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        ↑↓ or W/S to move, Enter to add
      </p>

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

      {/* Popular tap-to-add chips with category tabs */}
      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {labels.popularIngredients}
          </p>
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Ingredient categories">
            {POPULAR_BY_CATEGORY.map(({ category }) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCatTab === category}
                onClick={() => {
                  soundEngine.play('tick');
                  setActiveCatTab(category);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold pressable ${
                  activeCatTab === category
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                data-testid={`cat-tab-${category}`}
              >
                {categoryLabels[category]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tabpanel">
          {(POPULAR_BY_CATEGORY.find((c) => c.category === activeCatTab)?.ids ?? []).map((id) => {
            const ing = ingMap.get(id);
            if (!ing || pantrySet.has(id)) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectSuggestion(id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-amber-500 text-xs font-medium pressable"
                data-testid={`quick-add-${id}`}
              >
                {ing.emoji && <span aria-hidden="true">{ing.emoji}</span>}
                <span>+ {getIngredientName(ing, language)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
