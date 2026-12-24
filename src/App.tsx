import React, { useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import ingredientsData from './data/ingredients.json';
import recipesData from './data/recipes.json';
import { loadPersistedState, savePersistedState, type PersistedState } from './lib/storage';
import { soundEngine } from './lib/sound';
import { Layout } from './components/Layout';
import { ShoppingDrawer } from './components/ShoppingDrawer';
import { HomePage } from './pages/HomePage';
import { RecipePage } from './pages/RecipePage';
import { CookModePage } from './pages/CookModePage';
import { PantryPage } from './pages/PantryPage';
import { RecipesCataloguePage } from './pages/RecipesCataloguePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { CuisinesPage } from './pages/CuisinesPage';
import { QuickAccessPage } from './pages/QuickAccessPage';
import { CreditsPage } from './pages/CreditsPage';
import { PlannerPage } from './pages/PlannerPage';
import type { IngredientDef, Recipe, ShoppingItem } from './types';

const ingredients = ingredientsData as unknown as IngredientDef[];
const recipes = recipesData as Recipe[];

const AnimatedRoutes: React.FC<{
  state: PersistedState;
  setState: React.Dispatch<React.SetStateAction<PersistedState>>;
  addIngredients: (ids: string[]) => void;
  removeIngredient: (id: string) => void;
  toggleUseItSoon: (id: string) => void;
  toggleStaples: () => void;
  toggleFavourite: (id: string) => void;
  addToShoppingList: (id: string, qty?: string) => void;
  onCartLand: () => void;
  onOpenCart: () => void;
}> = ({
  state,
  setState,
  addIngredients,
  removeIngredient,
  toggleUseItSoon,
  toggleStaples,
  toggleFavourite,
  addToShoppingList,
  onCartLand,
  onOpenCart,
}) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.18 }}
      >
        <Routes location={location}>
          <Route
            path="/"
            element={
              <HomePage
                recipes={recipes}
                ingredients={ingredients}
                pantryIds={state.pantryIds}
                useItSoonIds={state.useItSoonIds}
                includeStaples={state.includeStaples}
                favouriteIds={state.favouriteIds}
                shoppingList={state.shoppingList}
                language={state.language}
                onAddIngredients={addIngredients}
                onRemoveIngredient={removeIngredient}
                onToggleUseItSoon={toggleUseItSoon}
                onToggleStaples={toggleStaples}
                onToggleFavourite={toggleFavourite}
                onAddToShoppingList={addToShoppingList}
                onCartLand={onCartLand}
              />
            }
          />
          <Route
            path="/recipe/:id"
            element={
              <RecipePage
                recipes={recipes}
                ingredients={ingredients}
                pantryIds={state.pantryIds}
                includeStaples={state.includeStaples}
                favouriteIds={state.favouriteIds}
                shoppingList={state.shoppingList}
                language={state.language}
                onToggleFavourite={toggleFavourite}
                onAddToShoppingList={addToShoppingList}
                onCartLand={onCartLand}
              />
            }
          />
          <Route
            path="/recipes"
            element={
              <RecipesCataloguePage
                recipes={recipes}
                favouriteIds={state.favouriteIds}
                language={state.language}
                onToggleFavourite={toggleFavourite}
              />
            }
          />
          <Route
            path="/cuisines"
            element={<CuisinesPage recipes={recipes} />}
          />
          <Route
            path="/planner"
            element={
              <PlannerPage
                recipes={recipes}
                ingredients={ingredients}
                pantryIds={state.pantryIds}
                onAddMissingToShopping={(ids) => {
                  ids.forEach((id) => addToShoppingList(id));
                  onOpenCart();
                }}
              />
            }
          />
          <Route
            path="/quick"
            element={
              <QuickAccessPage
                recipes={recipes}
                ingredients={ingredients}
                pantryIds={state.pantryIds}
                includeStaples={state.includeStaples}
                favouriteIds={state.favouriteIds}
                language={state.language}
                onToggleFavourite={toggleFavourite}
              />
            }
          />
          <Route
            path="/quick/:category"
            element={
              <QuickAccessPage
                recipes={recipes}
                ingredients={ingredients}
                pantryIds={state.pantryIds}
                includeStaples={state.includeStaples}
                favouriteIds={state.favouriteIds}
                language={state.language}
                onToggleFavourite={toggleFavourite}
              />
            }
          />
          <Route path="/credits" element={<CreditsPage />} />
          <Route
            path="/search"
            element={
              <SearchResultsPage
                recipes={recipes}
                ingredients={ingredients}
                language={state.language}
              />
            }
          />
          <Route
            path="/cook/:id"
            element={
              <CookModePage
                recipes={recipes}
                ingredients={ingredients}
                language={state.language}
                reduceAnimations={state.reduceAnimations}
              />
            }
          />
          <Route
            path="/pantry"
            element={
              <PantryPage
                recipes={recipes}
                ingredients={ingredients}
                pantryIds={state.pantryIds}
                useItSoonIds={state.useItSoonIds}
                favouriteIds={state.favouriteIds}
                shoppingList={state.shoppingList}
                language={state.language}
                onRemoveIngredient={removeIngredient}
                onToggleUseItSoon={toggleUseItSoon}
                onClearPantry={() =>
                  setState((prev) => ({ ...prev, pantryIds: [], useItSoonIds: [] }))
                }
                onToggleFavourite={toggleFavourite}
                onOpenCart={onOpenCart}
              />
            }
          />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [cartOpen, setCartOpen] = useState(false);
  const [cartBounceKey, setCartBounceKey] = useState(0);
  const [toast, setToast] = useState<{
    text: string;
    undoList?: ShoppingItem[];
  } | null>(null);

  useEffect(() => {
    savePersistedState(state);
    document.documentElement.classList.toggle('dark', state.darkMode);
    soundEngine.configure(state.soundMuted, state.soundVolume);
  }, [state]);

  const addIngredients = (ids: string[]) => {
    setState((prev) => {
      const existing = new Set(prev.pantryIds);
      const next = [...prev.pantryIds];
      for (const id of ids) {
        if (!existing.has(id)) {
          existing.add(id);
          next.push(id);
        }
      }
      return { ...prev, pantryIds: next };
    });
  };

  const removeIngredient = (id: string) => {
    setState((prev) => ({
      ...prev,
      pantryIds: prev.pantryIds.filter((x) => x !== id),
      useItSoonIds: prev.useItSoonIds.filter((x) => x !== id),
    }));
  };

  const toggleUseItSoon = (id: string) => {
    setState((prev) => ({
      ...prev,
      useItSoonIds: prev.useItSoonIds.includes(id)
        ? prev.useItSoonIds.filter((x) => x !== id)
        : [...prev.useItSoonIds, id],
    }));
  };

  const addToShoppingList = (id: string, qty = '1') => {
    setState((prev) => {
      if (prev.shoppingList.some((s) => s.id === id)) return prev;
      return {
        ...prev,
        shoppingList: [...prev.shoppingList, { id, qty, checked: false }],
      };
    });
  };

  const handleCartLand = () => {
    soundEngine.play('pop');
    setCartBounceKey((k) => k + 1);
  };

  return (
    <HashRouter>
      <Layout
        recipes={recipes}
        ingredients={ingredients}
        recentSearches={state.recentSearches}
        language={state.language}
        darkMode={state.darkMode}
        soundMuted={state.soundMuted}
        soundVolume={state.soundVolume}
        reduceAnimations={state.reduceAnimations}
        cartCount={state.shoppingList.length}
        cartBounceKey={cartBounceKey}
        onSaveRecentSearch={(q) =>
          setState((prev) => ({
            ...prev,
            recentSearches: [q, ...prev.recentSearches.filter((x) => x !== q)].slice(0, 8),
          }))
        }
        onClearRecentSearches={() =>
          setState((prev) => ({ ...prev, recentSearches: [] }))
        }
        onOpenCart={() => setCartOpen(true)}
        onToggleLanguage={() =>
          setState((prev) => ({
            ...prev,
            language: prev.language === 'en' ? 'ta' : 'en',
          }))
        }
        onToggleDarkMode={() =>
          setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))
        }
        onToggleMute={() =>
          setState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }))
        }
        onChangeVolume={(vol) =>
          setState((prev) => ({
            ...prev,
            soundVolume: vol,
            soundMuted: vol <= 0,
          }))
        }
        onToggleReduceAnimations={() =>
          setState((prev) => ({
            ...prev,
            reduceAnimations: !prev.reduceAnimations,
          }))
        }
      >
        <AnimatedRoutes
          state={state}
          setState={setState}
          addIngredients={addIngredients}
          removeIngredient={removeIngredient}
          toggleUseItSoon={toggleUseItSoon}
          toggleStaples={() =>
            setState((prev) => ({ ...prev, includeStaples: !prev.includeStaples }))
          }
          toggleFavourite={(id) =>
            setState((prev) => ({
              ...prev,
              favouriteIds: prev.favouriteIds.includes(id)
                ? prev.favouriteIds.filter((x) => x !== id)
                : [...prev.favouriteIds, id],
            }))
          }
          addToShoppingList={addToShoppingList}
          onCartLand={handleCartLand}
          onOpenCart={() => setCartOpen(true)}
        />

        <ShoppingDrawer
          open={cartOpen}
          items={state.shoppingList}
          ingredients={ingredients}
          language={state.language}
          onClose={() => setCartOpen(false)}
          onToggleChecked={(id) =>
            setState((prev) => ({
              ...prev,
              shoppingList: prev.shoppingList.map((s) =>
                s.id === id ? { ...s, checked: !s.checked } : s,
              ),
            }))
          }
          onUpdateQty={(id, qty) =>
            setState((prev) => ({
              ...prev,
              shoppingList: prev.shoppingList.map((s) =>
                s.id === id ? { ...s, qty } : s,
              ),
            }))
          }
          onRemoveItem={(id) =>
            setState((prev) => ({
              ...prev,
              shoppingList: prev.shoppingList.filter((s) => s.id !== id),
            }))
          }
          onMoveToPantry={(id) =>
            setState((prev) => ({
              ...prev,
              pantryIds: prev.pantryIds.includes(id)
                ? prev.pantryIds
                : [...prev.pantryIds, id],
              shoppingList: prev.shoppingList.filter((s) => s.id !== id),
            }))
          }
          onClearChecked={() =>
            setState((prev) => ({
              ...prev,
              shoppingList: prev.shoppingList.filter((s) => !s.checked),
            }))
          }
          onClearAll={() => {
            const snapshot = state.shoppingList;
            setState((prev) => ({ ...prev, shoppingList: [] }));
            setToast({ text: 'Shopping list cleared.', undoList: snapshot });
            window.setTimeout(() => setToast(null), 4000);
          }}
        />

        {toast && (
          <div
            role="status"
            className="fixed bottom-20 sm:bottom-5 right-4 z-50 rounded-xl bg-slate-900 text-white border border-slate-700 px-4 py-2.5 shadow-xl flex items-center gap-3 text-xs font-semibold"
          >
            <span>{toast.text}</span>
            {toast.undoList && (
              <button
                type="button"
                onClick={() => {
                  const restore = toast.undoList ?? [];
                  setState((prev) => ({ ...prev, shoppingList: restore }));
                  setToast(null);
                }}
                className="text-amber-400 underline font-bold"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </Layout>
    </HashRouter>
  );
};
