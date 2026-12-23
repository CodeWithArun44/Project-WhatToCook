import React from 'react';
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
  const avoided = new Set(filters.avoidAllergens ?? []);

  const toggleAllergen = (allergen: string) => {
    soundEngine.play('tick');
    const next = new Set(avoided);
    if (next.has(allergen)) next.delete(allergen);
    else next.add(allergen);
    onChange({ ...filters, avoidAllergens: Array.from(next) });
  };

  return (
    <section
      aria-label="Recipe filters"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Diet */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-semibold">
          <button
            type="button"
            onClick={() => onChange({ ...filters, vegOnly: false, nonVegOnly: false })}
            className={`px-3 py-1.5 ${
              !filters.vegOnly && !filters.nonVegOnly
                ? 'bg-emerald-600 text-white'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {labels.allDiet}
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...filters, vegOnly: true, nonVegOnly: false })}
            className={`px-3 py-1.5 ${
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
            onClick={() => onChange({ ...filters, vegOnly: false, nonVegOnly: true })}
            className={`px-3 py-1.5 ${
              filters.nonVegOnly
                ? 'bg-emerald-600 text-white'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            data-testid="filter-nonveg"
          >
            {labels.nonVegOnly}
          </button>
        </div>

        {/* Meal type */}
        <select
          aria-label="Meal type"
          value={filters.mealType ?? 'all'}
          onChange={(e) =>
            onChange({ ...filters, mealType: e.target.value as MealType | 'all' })
          }
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          data-testid="filter-meal"
        >
          {MEAL_TYPES.map((m) => (
            <option key={m} value={m}>
              {m === 'all' ? labels.allMeals : getMealLabel(m, language)}
            </option>
          ))}
        </select>

        {/* Max cooking time */}
        <select
          aria-label={labels.maxTime}
          value={filters.maxTimeMin ?? ''}
          onChange={(e) =>
            onChange({
              ...filters,
              maxTimeMin: e.target.value ? Number(e.target.value) : null,
            })
          }
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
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
              className={`px-2 py-0.5 rounded-full border capitalize transition-colors ${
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
    </section>
  );
};
