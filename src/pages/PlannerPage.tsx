import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Download, ShoppingCart, Sparkles, Trash2, Upload } from 'lucide-react';
import { computeRecipeNutrition, deriveDietaryTags } from '../lib/nutrition';
import type {
  DayOfWeek,
  DietProfile,
  IngredientDef,
  MealPlanSlot,
  MealType,
  Recipe,
} from '../types';

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

interface PlannerPageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  pantryIds: string[];
  onAddMissingToShopping: (ids: string[]) => void;
}

const PLAN_KEY = 'wtc_meal_plan_v1';
const DIET_KEY = 'wtc_diet_profile_v1';

export const PlannerPage: React.FC<PlannerPageProps> = ({
  recipes,
  ingredients,
  pantryIds,
  onAddMissingToShopping,
}) => {
  const ingMap = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients]);
  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const pantrySet = useMemo(() => new Set(pantryIds), [pantryIds]);

  const [plan, setPlan] = useState<MealPlanSlot[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(PLAN_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [diet, setDiet] = useState<DietProfile>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem(DIET_KEY) || 'null') || {
          diet: 'all',
          allergies: [],
          dailyCalories: 2000,
          dailyProteinG: 60,
        }
      );
    } catch {
      return { diet: 'all', allergies: [], dailyCalories: 2000, dailyProteinG: 60 };
    }
  });

  const savePlan = (next: MealPlanSlot[]) => {
    setPlan(next);
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveDiet = (next: DietProfile) => {
    setDiet(next);
    try {
      localStorage.setItem(DIET_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const suggestWeek = () => {
    const eligible = recipes.filter((r) => {
      const tags = deriveDietaryTags(r, ingMap);
      if (diet.diet === 'veg' && !tags.vegetarian) return false;
      if (diet.diet === 'vegan' && !tags.vegan) return false;
      return true;
    });
    const next: MealPlanSlot[] = [...plan];
    let idx = 0;
    for (const day of DAYS) {
      for (const meal of MEALS) {
        if (next.some((s) => s.day === day && s.meal === meal)) continue;
        const pool = eligible.filter((r) => r.mealType === meal);
        const pick = (pool.length ? pool : eligible)[idx % (pool.length || eligible.length)];
        if (pick) next.push({ day, meal, recipeId: pick.id });
        idx++;
      }
    }
    savePlan(next);
  };

  const addWeekMissing = () => {
    const missing = new Set<string>();
    for (const slot of plan) {
      const r = recipeMap.get(slot.recipeId);
      if (!r) continue;
      for (const ing of r.ingredients) {
        if (!pantrySet.has(ing.id)) missing.add(ing.id);
      }
    }
    onAddMissingToShopping(Array.from(missing));
  };

  const exportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ plan, diet, exportedAt: new Date().toISOString() }, null, 2)],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'whattocook-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        const data = JSON.parse(txt);
        if (Array.isArray(data.plan)) savePlan(data.plan);
        if (data.diet) saveDiet(data.diet);
      } catch {
        // ignore invalid json
      }
    });
  };

  return (
    <div className="space-y-6">
      <header className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-500" />
            <span>Weekly Meal Planner</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Plan your 7-day meals, track daily calories & protein, and send missing items to your shopping list.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={suggestWeek}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold pressable"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Suggest my week</span>
          </button>
          <button
            type="button"
            onClick={addWeekMissing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-bold pressable"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add week's missing</span>
          </button>
          <button
            type="button"
            onClick={exportBackup}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 text-xs font-semibold pressable"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 text-xs font-semibold cursor-pointer pressable">
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
            <input type="file" accept="application/json" onChange={importBackup} className="hidden" />
          </label>
        </div>
      </header>

      {/* Diet Profile */}
      <section className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Diet Profile:</span>
          {(['all', 'veg', 'vegan'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => saveDiet({ ...diet, diet: d })}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                diet.diet === d ? 'bg-amber-500 text-slate-950' : 'border border-slate-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          General information only, not medical or dietary advice.
        </p>
      </section>

      {/* 7-Day Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {DAYS.map((day) => {
          const daySlots = plan.filter((s) => s.day === day);
          let cal = 0;
          let prot = 0;
          for (const s of daySlots) {
            const r = recipeMap.get(s.recipeId);
            if (!r) continue;
            const n = computeRecipeNutrition(r, ingMap);
            cal += n.perServing.calories;
            prot += n.perServing.protein;
          }
          return (
            <div key={day} className="glass-panel rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="font-extrabold text-sm">{day}</h2>
                <span className="text-[11px] text-amber-400 font-semibold">
                  {Math.round(cal)} kcal · {Math.round(prot)}g P
                </span>
              </div>
              {MEALS.map((meal) => {
                const slot = daySlots.find((s) => s.meal === meal);
                const r = slot ? recipeMap.get(slot.recipeId) : undefined;
                return (
                  <div key={meal} className="text-xs flex items-center justify-between gap-2 py-1">
                    <span className="capitalize text-slate-500 w-16 shrink-0">{meal}</span>
                    {r ? (
                      <>
                        <Link to={`/recipe/${r.id}`} className="truncate flex-1 font-semibold hover:text-amber-400">
                          {r.name}
                        </Link>
                        <button
                          type="button"
                          aria-label="Remove meal"
                          onClick={() => savePlan(plan.filter((p) => !(p.day === day && p.meal === meal)))}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-600 flex-1 italic">Empty</span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
