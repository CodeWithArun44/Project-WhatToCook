import React, { useMemo, useState } from 'react';
import { Clock, Search, X } from 'lucide-react';
import { getIngredientName, t } from '../lib/i18n';
import type { IngredientDef, Language } from '../types';

interface IngredientPickerProps {
  ingredients: IngredientDef[];
  pantryIds: string[];
  useItSoonIds: string[];
  includeStaples: boolean;
  language: Language;
  onAddIngredient: (id: string) => void;
  onRemoveIngredient: (id: string) => void;
  onToggleUseItSoon: (id: string) => void;
  onToggleStaples: () => void;
}

export const IngredientPicker: React.FC<IngredientPickerProps> = ({
  ingredients,
  pantryIds,
  useItSoonIds,
  includeStaples,
  language,
  onAddIngredient,
  onRemoveIngredient,
  onToggleUseItSoon,
  onToggleStaples,
}) => {
  const labels = t(language);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const pantrySet = useMemo(() => new Set(pantryIds), [pantryIds]);
  const soonSet = useMemo(() => new Set(useItSoonIds), [useItSoonIds]);
  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ingredients
      .filter((ing) => {
        if (pantrySet.has(ing.id)) return false;
        if (ing.name.toLowerCase().includes(q)) return true;
        if (ing.taName.toLowerCase().includes(q)) return true;
        return ing.aliases.some((a) => a.toLowerCase().includes(q));
      })
      .slice(0, 8);
  }, [ingredients, pantrySet, query]);

  const handleSelect = (id: string) => {
    onAddIngredient(id);
    setQuery('');
    setOpen(false);
  };

  return (
    <section
      aria-label="Ingredient picker"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold">{labels.pickTitle}</h1>
        <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={includeStaples}
            onChange={onToggleStaples}
            data-testid="staples-toggle"
          />
          <span>{labels.includeStaples}</span>
        </label>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && suggestions[0]) {
              e.preventDefault();
              handleSelect(suggestions[0].id);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-2 focus:outline-emerald-500"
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
                  onClick={() => handleSelect(ing.id)}
                  className="w-full text-left px-3.5 py-2 text-sm hover:bg-emerald-50 dark:hover:bg-emerald-950/50 flex items-center justify-between"
                  data-testid={`suggestion-${ing.id}`}
                >
                  <span className="font-medium">
                    {getIngredientName(ing, language)}
                  </span>
                  <span className="text-xs text-slate-500">
                    {ing.aliases.slice(0, 2).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pantryIds.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {labels.useItSoonHint}
          </p>
          <div className="flex flex-wrap gap-2" data-testid="pantry-chips">
            {pantryIds.map((id) => {
              const ing = ingMap.get(id);
              if (!ing) return null;
              const isSoon = soonSet.has(id);
              return (
                <span
                  key={id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    isSoon
                      ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleUseItSoon(id)}
                    title={labels.useItSoonActive}
                    aria-pressed={isSoon}
                    aria-label={`Mark ${ing.name} as use it soon`}
                    className="hover:opacity-75"
                    data-testid={`soon-toggle-${id}`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </button>
                  <span>{getIngredientName(ing, language)}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveIngredient(id)}
                    aria-label={`Remove ${ing.name}`}
                    className="hover:opacity-75"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
