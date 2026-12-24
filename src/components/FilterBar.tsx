import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { getMealLabel, t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { Language, MatchFilters, MealType } from '../types';

const ALLERGENS = ['dairy', 'peanut', 'tree_nut', 'gluten', 'egg', 'soy', 'fish', 'shellfish'];
const MEAL_TYPES: (MealType | 'all')[] = ['all', 'breakfast', 'lunch', 'dinner', 'snack'];

interface FilterBarProps {
  filters: MatchFilters;
  language: Language;
  onChange: (next: MatchFilters) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  language,
  onChange,
}) => {
  const labels = t(language);
  const [expanded, setExpanded] = useState(false);
  const avoided = new Set(filters.avoidAllergens ?? []);

  const toggleAllergen = (allergen: string) => {
    soundEngine.play('tick');
    const next = new Set(avoided);
    if (next.has(allergen)) next.delete(allergen);
    else next.add(allergen);
    onChange({ ...filters, avoidAllergens: Array.from(next) });
  };

  const activeChips: { key: string; label: string; onClear: () => void }[] = [];
  if (filters.vegOnly) {
    activeChips.push({
      key: 'veg',
      label: labels.vegOnly,
      onClear: () => onChange({ ...filters, vegOnly: false }),
    });
  }
  if (filters.nonVegOnly) {
    activeChips.push({
      key: 'nonveg',
      label: labels.nonVegOnly,
      onClear: () => onChange({ ...filters, nonVegOnly: false }),
    });
  }
  if (filters.mealType && filters.mealType !== 'all') {
    activeChips.push({
      key: 'meal',
      label: getMealLabel(filters.mealType, language),
      onClear: () => onChange({ ...filters, mealType: 'all' }),
    });
  }
  if (filters.maxTimeMin) {
    activeChips.push({
      key: 'time',
      label: `≤ ${filters.maxTimeMin} ${labels.mins}`,
      onClear: () => onChange({ ...filters, maxTimeMin: null }),
    });
  }
  for (const a of avoided) {
    activeChips.push({
      key: `allergen-${a}`,
      label: `No ${a.replace('_', ' ')}`,
      onClear: () => toggleAllergen(a),
    });
  }

  return (
    <section
      aria-label="Recipe filters"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.play('tick');
            setExpanded((e) => !e);
          }}
          aria-expanded={expanded}
          className="inline-flex items-center gap-2 text-sm font-bold px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
          data-testid="toggle-filters-btn"
        >
          <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
          <span>{labels.filters}</span>
          {activeChips.length > 0 && (
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-emerald-600 text-white">
              {activeChips.length}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        {activeChips.length > 0 && (
          <div className="flex flex-wrap gap-1.5" data-testid="active-filter-chips">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  chip.onClear();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 pressable"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    onChange({ ...filters, vegOnly: false, nonVegOnly: false });
                  }}
                  className={`px-3 py-2 ${
                    !filters.vegOnly && !filters.nonVegOnly
                      ? 'bg-emerald-600 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {labels.allDiet}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    onChange({ ...filters, vegOnly: true, nonVegOnly: false });
                  }}
                  className={`px-3 py-2 ${
                    filters.vegOnly
                      ? 'bg-emerald-600 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  data-testid="filter-veg"
                >
                  {labels.vegOnly}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tick');
                    onChange({ ...filters, vegOnly: false, nonVegOnly: true });
                  }}
                  className={`px-3 py-2 ${
                    filters.nonVegOnly
                      ? 'bg-emerald-600 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  data-testid="filter-nonveg"
                >
                  {labels.nonVegOnly}
                </button>
              </div>

              <select
                aria-label="Meal type"
                value={filters.mealType ?? 'all'}
                onChange={(e) =>
                  onChange({ ...filters, mealType: e.target.value as MealType | 'all' })
                }
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                data-testid="filter-meal"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m === 'all' ? labels.allMeals : getMealLabel(m, language)}
                  </option>
                ))}
              </select>

              <select
                aria-label={labels.maxTime}
                value={filters.maxTimeMin ?? ''}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    maxTimeMin: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                data-testid="filter-time"
              >
                <option value="">{labels.anyTime}</option>
                <option value="15">≤ 15 {labels.mins}</option>
                <option value="25">≤ 25 {labels.mins}</option>
                <option value="40">≤ 40 {labels.mins}</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">
                {labels.avoidAllergens}
              </span>
              {ALLERGENS.map((allergen) => {
                const active = avoided.has(allergen);
                return (
                  <button
                    key={allergen}
                    type="button"
                    onClick={() => toggleAllergen(allergen)}
                    aria-pressed={active}
                    className={`px-2.5 py-1 rounded-full border capitalize transition-colors pressable ${
                      active
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    data-testid={`allergen-${allergen}`}
                  >
                    {allergen.replace('_', ' ')}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
