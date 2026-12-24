import React, { useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import ingredientsData from './data/ingredients.json';
import recipesData from './data/recipes.json';
import { loadPersistedState, savePersistedState, type PersistedState } from './lib/storage';
import { soundEngine } from './lib/sound';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RecipePage } from './pages/RecipePage';
import { CookModePage } from './pages/CookModePage';
import { PantryPage } from './pages/PantryPage';
import type { IngredientDef, Recipe } from './types';

const ingredients = ingredientsData as IngredientDef[];
const recipes = recipesData as Recipe[];

const AnimatedRoutes: React.FC<{
  state: PersistedState;
  setState: React.Dispatch<React.SetStateAction<PersistedState>>;
  addIngredients: (ids: string[]) => void;
  removeIngredient: (id: string) => void;
  toggleUseItSoon: (id: string) => void;
  toggleStaples: () => void;
  toggleFavourite: (id: string) => void;
}> = ({
  state,
  setState,
  addIngredients,
  removeIngredient,
  toggleUseItSoon,
  toggleStaples,
  toggleFavourite,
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
                language={state.language}
                onAddIngredients={addIngredients}
                onRemoveIngredient={removeIngredient}
                onToggleUseItSoon={toggleUseItSoon}
                onToggleStaples={toggleStaples}
                onToggleFavourite={toggleFavourite}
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
                shoppingListIds={state.shoppingListIds}
                language={state.language}
                onToggleFavourite={toggleFavourite}
                onAddToShoppingList={(id) =>
                  setState((prev) =>
                    prev.shoppingListIds.includes(id)
                      ? prev
                      : { ...prev, shoppingListIds: [...prev.shoppingListIds, id] },
                  )
                }
              />
            }
          />
          <Route
            path="/cook/:id"
            element={<CookModePage recipes={recipes} language={state.language} />}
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
                shoppingListIds={state.shoppingListIds}
                language={state.language}
                onRemoveIngredient={removeIngredient}
                onToggleUseItSoon={toggleUseItSoon}
                onClearPantry={() =>
                  setState((prev) => ({ ...prev, pantryIds: [], useItSoonIds: [] }))
                }
                onToggleFavourite={toggleFavourite}
                onMoveShoppingToPantry={(id) =>
                  setState((prev) => ({
                    ...prev,
                    pantryIds: prev.pantryIds.includes(id)
                      ? prev.pantryIds
                      : [...prev.pantryIds, id],
                    shoppingListIds: prev.shoppingListIds.filter((x) => x !== id),
                  }))
                }
                onRemoveShoppingItem={(id) =>
                  setState((prev) => ({
                    ...prev,
                    shoppingListIds: prev.shoppingListIds.filter((x) => x !== id),
                  }))
                }
                onClearShoppingList={() =>
                  setState((prev) => ({ ...prev, shoppingListIds: [] }))
                }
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

  const toggleStaples = () => {
    setState((prev) => ({ ...prev, includeStaples: !prev.includeStaples }));
  };

  const toggleFavourite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favouriteIds: prev.favouriteIds.includes(id)
        ? prev.favouriteIds.filter((x) => x !== id)
        : [...prev.favouriteIds, id],
    }));
  };

  const toggleLanguage = () => {
    setState((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'ta' : 'en',
    }));
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const toggleMute = () => {
    setState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
  };

  const changeVolume = (vol: number) => {
    setState((prev) => ({
      ...prev,
      soundVolume: vol,
      soundMuted: vol <= 0 ? true : false,
    }));
  };

  return (
    <HashRouter>
      <Layout
        language={state.language}
        darkMode={state.darkMode}
        soundMuted={state.soundMuted}
        soundVolume={state.soundVolume}
        onToggleLanguage={toggleLanguage}
        onToggleDarkMode={toggleDarkMode}
        onToggleMute={toggleMute}
        onChangeVolume={changeVolume}
      >
        <AnimatedRoutes
          state={state}
          setState={setState}
          addIngredients={addIngredients}
          removeIngredient={removeIngredient}
          toggleUseItSoon={toggleUseItSoon}
          toggleStaples={toggleStaples}
          toggleFavourite={toggleFavourite}
        />
      </Layout>
    </HashRouter>
  );
};
