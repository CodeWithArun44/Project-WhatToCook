import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Dices, Sparkles } from 'lucide-react';
import { matchRecipes } from '../lib/matching';
import { QUICK_ACCESS_RULES } from '../lib/quickAccess';
import { t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import { IngredientPicker } from '../components/IngredientPicker';
import { FilterBar } from '../components/FilterBar';
import { RecipeCard } from '../components/RecipeCard';
import type { IngredientDef, Language, MatchFilters, Recipe, ShoppingItem } from '../types';

const PAGE_SIZE = 12;

interface HomePageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  pantryIds: string[];
  useItSoonIds: string[];
  includeStaples: boolean;
  favouriteIds: string[];
  shoppingList: ShoppingItem[];
  language: Language;
  onAddIngredients: (ids: string[]) => void;
  onRemoveIngredient: (id: string) => void;
  onToggleUseItSoon: (id: string) => void;
  onToggleStaples: () => void;
  onToggleFavourite: (id: string) => void;
  onAddToShoppingList: (id: string, qty?: string) => void;
  onCartLand: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  recipes,
  ingredients,
  pantryIds,
  useItSoonIds,
  includeStaples,
  favouriteIds,
  shoppingList,
  language,
  onAddIngredients,
  onRemoveIngredient,
  onToggleUseItSoon,
  onToggleStaples,
  onToggleFavourite,
  onAddToShoppingList,
  onCartLand,
}) => {
  const labels = t(language);
  const navigate = useNavigate();
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [filters, setFilters] = useState<MatchFilters>({ mealType: 'all' });
  const [cookNowLimit, setCookNowLimit] = useState(PAGE_SIZE);
  const [almostLimit, setAlmostLimit] = useState(PAGE_SIZE);
  const [celebrating, setCelebrating] = useState(false);

  const ingredientMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );
  const favSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);
  const shoppingSet = useMemo(
    () => new Set(shoppingList.map((s) => s.id)),
    [shoppingList],
  );

  const results = useMemo(
    () =>
      matchRecipes(recipes, ingredients, {
        pantryIds,
        useItSoonIds,
        includeStaples,
        filters,
      }),
    [recipes, ingredients, pantryIds, useItSoonIds, includeStaples, filters],
  );

  const cookNow = results.filter((r) => r.group === 'cook_now');
  const almostThere = results.filter((r) => r.group === 'almost_there');

  useEffect(() => {
    setCookNowLimit(PAGE_SIZE);
    setAlmostLimit(PAGE_SIZE);
  }, [pantryIds.length, filters]);

  const prevCookNowCountRef = useRef<number>(cookNow.length);
  const prevPantryCountRef = useRef<number>(pantryIds.length);

  useEffect(() => {
    const prevCook = prevCookNowCountRef.current;
    const prevPantry = prevPantryCountRef.current;
    if (pantryIds.length > prevPantry) {
      if (prevCook === 0 && cookNow.length > 0) {
        soundEngine.play('chime');
        setCelebrating(true);
        const timer = window.setTimeout(() => setCelebrating(false), 1200);
        prevCookNowCountRef.current = cookNow.length;
        prevPantryCountRef.current = pantryIds.length;
        return () => window.clearTimeout(timer);
      } else if (cookNow.length + almostThere.length > 0) {
        soundEngine.play('whoosh');
      }
    }
    prevCookNowCountRef.current = cookNow.length;
    prevPantryCountRef.current = pantryIds.length;
  }, [pantryIds.length, cookNow.length, almostThere.length]);

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSurpriseMe = () => {
    const pool = cookNow.length > 0 ? cookNow : almostThere;
    if (pool.length === 0) return;
    soundEngine.play('chime');
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      navigate(`/recipe/${pick.recipe.id}`);
    }
  };

  const cookNowCountLabel =
    cookNow.length === 1
      ? `1 ${labels.dishCanCookNow}`
      : `${cookNow.length} ${labels.dishesCanCookNow}`;

  const visibleCookNow = cookNow.slice(0, cookNowLimit);
  const visibleAlmost = almostThere.slice(0, almostLimit);

  return (
    <div className="space-y-5">
      {/* Mobile Quick Access scrollable row */}
      <section aria-label="Quick Access categories" className="sm:hidden -mx-4 px-4 overflow-x-auto flex gap-2.5 pb-1">
        {QUICK_ACCESS_RULES.map((rule) => (
          <Link
            key={rule.id}
            to={`/quick/${rule.id}`}
            className={`shrink-0 rounded-xl border px-3 py-2 bg-gradient-to-r ${rule.colorClass} flex items-center gap-2 text-xs font-bold pressable`}
          >
            <span aria-hidden="true">{rule.emoji}</span>
            <span>{rule.title}</span>
          </Link>
        ))}
      </section>

      <IngredientPicker
        ingredients={ingredients}
        pantryIds={pantryIds}
        useItSoonIds={useItSoonIds}
        includeStaples={includeStaples}
        language={language}
        onAddIngredients={onAddIngredients}
        onRemoveIngredient={onRemoveIngredient}
        onToggleUseItSoon={onToggleUseItSoon}
        onToggleStaples={onToggleStaples}
        onScrollToResults={scrollToResults}
      />

      <div className="grid gap-5 lg:grid-cols-[270px_1fr] items-start">
        <aside className="lg:sticky lg:top-20">
          <FilterBar filters={filters} language={language} onChange={setFilters} />
        </aside>

        <div className="space-y-5 min-w-0">
          {/* Sticky summary bar */}
          {pantryIds.length > 0 && (
            <div
              className="sticky top-14 z-20 glass-panel rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
              data-testid="sticky-summary-bar"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="font-bold text-amber-500">
                  {pantryIds.length} selected
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-semibold">
                  {cookNow.length + almostThere.length} dishes found
                </span>
              </div>

              {(cookNow.length > 0 || almostThere.length > 0) && (
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold pressable"
                  data-testid="surprise-me-btn"
                >
                  <Dices className="w-4 h-4" />
                  {labels.surpriseMe}
                </button>
              )}
            </div>
          )}

          <div ref={resultsRef} id="results-section" className="space-y-8">
            {cookNow.length === 0 && almostThere.length === 0 ? (
              <div
                className="glass-panel rounded-2xl border-dashed p-8 text-center space-y-2"
                data-testid="empty-results-state"
              >
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  {labels.noMatches}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {labels.searchPlaceholder}
                </p>
              </div>
            ) : (
              <>
                <section
                  aria-label={labels.cookNow}
                  data-testid="group-cook-now"
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {labels.cookNow}
                      {celebrating && (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: [1, 1.25, 1], opacity: 1 }}
                          transition={{ duration: 0.35 }}
                          className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Ready!
                        </motion.span>
                      )}
                    </h2>
                    <motion.span
                      key={cookNow.length}
                      initial={{ scale: 0.9, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.18 }}
                      className="text-sm font-semibold text-emerald-500"
                      data-testid="cook-now-count"
                    >
                      {cookNowCountLabel}
                    </motion.span>
                  </div>

                  {visibleCookNow.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <AnimatePresence mode="popLayout">
                        {visibleCookNow.map((res, idx) => (
                          <RecipeCard
                            key={res.recipe.id}
                            result={res}
                            index={idx}
                            ingredientMap={ingredientMap}
                            isFavourite={favSet.has(res.recipe.id)}
                            shoppingSet={shoppingSet}
                            language={language}
                            onToggleFavourite={onToggleFavourite}
                            onAddToShoppingList={onAddToShoppingList}
                            onCartLand={onCartLand}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {cookNow.length > cookNowLimit && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.play('tick');
                          setCookNowLimit((n) => n + PAGE_SIZE);
                        }}
                        className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
                        data-testid="show-more-cook-now"
                      >
                        {labels.showMore} ({cookNow.length - cookNowLimit} left)
                      </button>
                    </div>
                  )}
                </section>

                <section
                  aria-label={labels.almostThere}
                  data-testid="group-almost-there"
                  className="space-y-3"
                >
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    {labels.almostThere} ({almostThere.length})
                  </h2>
                  {visibleAlmost.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <AnimatePresence mode="popLayout">
                        {visibleAlmost.map((res, idx) => (
                          <RecipeCard
                            key={res.recipe.id}
                            result={res}
                            index={idx}
                            ingredientMap={ingredientMap}
                            isFavourite={favSet.has(res.recipe.id)}
                            shoppingSet={shoppingSet}
                            language={language}
                            onToggleFavourite={onToggleFavourite}
                            onAddToShoppingList={onAddToShoppingList}
                            onCartLand={onCartLand}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {almostThere.length > almostLimit && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.play('tick');
                          setAlmostLimit((n) => n + PAGE_SIZE);
                        }}
                        className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
                        data-testid="show-more-almost"
                      >
                        {labels.showMore} ({almostThere.length - almostLimit} left)
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
