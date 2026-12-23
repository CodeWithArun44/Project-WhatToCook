import React, { useEffect, useState } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import ingredientsData from './data/ingredients.json';
import recipesData from './data/recipes.json';
import { loadPersistedState, savePersistedState, type PersistedState } from './lib/storage';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RecipePage } from './pages/RecipePage';
import { CookModePage } from './pages/CookModePage';
import { PantryPage } from './pages/PantryPage';
import type { IngredientDef, Recipe } from './types';

const ingredients = ingredientsData as IngredientDef[];
const recipes = recipesData as Recipe[];

export const App: React.FC = () => {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());

  useEffect(() => {
    savePersistedState(state);
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state]);

  const addIngredient = (id: string) => {
    setState((prev) =>
      prev.pantryIds.includes(id)
        ? prev
        : { ...prev, pantryIds: [...prev.pantryIds, id] },
    );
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

  return (
    <HashRouter>
      <Layout
        language={state.language}
        darkMode={state.darkMode}
        onToggleLanguage={toggleLanguage}
        onToggleDarkMode={toggleDarkMode}
      >
        <Routes>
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
                onAddIngredient={addIngredient}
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
                language={state.language}
                onToggleFavourite={toggleFavourite}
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
                language={state.language}
                onRemoveIngredient={removeIngredient}
                onToggleUseItSoon={toggleUseItSoon}
                onClearPantry={() =>
                  setState((prev) => ({ ...prev, pantryIds: [], useItSoonIds: [] }))
                }
                onToggleFavourite={toggleFavourite}
              />
            }
          />
        </Routes>
      </Layout>
    </HashRouter>
  );
};
