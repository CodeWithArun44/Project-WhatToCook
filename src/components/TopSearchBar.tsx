import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dices, Search, X } from 'lucide-react';
import { pickRandomRecipe, searchRecipes } from '../lib/recipeSearch';
import { getRecipeName } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { IngredientDef, Language, Recipe } from '../types';

const TRY_SUGGESTIONS = ['Paneer', 'Dosa', 'Egg', 'Biryani', 'Millet'];

interface TopSearchBarProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  recentSearches: string[];
  language: Language;
  onSaveRecentSearch: (q: string) => void;
  onClearRecentSearches: () => void;
}

export const TopSearchBar: React.FC<TopSearchBarProps> = ({
  recipes,
  ingredients,
  recentSearches,
  language,
  onSaveRecentSearch,
  onClearRecentSearches,
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const lastRandomIdRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 150);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Global shortcut: "/" or Ctrl+K focuses top search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const hits = useMemo(
    () => searchRecipes(debounced, recipes, ingredients),
    [debounced, recipes, ingredients],
  );
  const topHits = hits.slice(0, 8);

  const openRecipe = (recipe: Recipe) => {
    if (query.trim()) onSaveRecentSearch(query.trim());
    soundEngine.play('tick');
    setOpen(false);
    setActiveIndex(-1);
    navigate(`/recipe/${recipe.id}`);
  };

  const openAllResults = () => {
    const q = query.trim();
    if (!q) return;
    onSaveRecentSearch(q);
    soundEngine.play('tick');
    setOpen(false);
    setActiveIndex(-1);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleSurpriseMe = () => {
    const picked = pickRandomRecipe(recipes, lastRandomIdRef.current);
    if (!picked) return;
    lastRandomIdRef.current = picked.id;
    soundEngine.play('chime');
    setOpen(false);
    navigate(`/recipe/${picked.id}`);
  };

  const highlightMatch = (text: string, q: string) => {
    const clean = q.trim();
    if (!clean) return text;
    const idx = text.toLowerCase().indexOf(clean.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-amber-500/30 text-amber-300 rounded px-0.5">
          {text.slice(idx, idx + clean.length)}
        </mark>
        {text.slice(idx + clean.length)}
      </>
    );
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls="top-recipe-search-listbox"
          aria-activedescendant={
            open && activeIndex >= 0 && topHits[activeIndex]
              ? `top-search-opt-${topHits[activeIndex].recipe.id}`
              : undefined
          }
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && topHits.length > 0) {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((i) => (i + 1) % topHits.length);
            } else if (e.key === 'ArrowUp' && topHits.length > 0) {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((i) => (i <= 0 ? topHits.length - 1 : i - 1));
            } else if (e.key === 'Home' && topHits.length > 0) {
              e.preventDefault();
              setActiveIndex(0);
            } else if (e.key === 'End' && topHits.length > 0) {
              e.preventDefault();
              setActiveIndex(topHits.length - 1);
            } else if (e.key === 'Escape') {
              setOpen(false);
              setActiveIndex(-1);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              if (activeIndex >= 0 && topHits[activeIndex]) {
                openRecipe(topHits[activeIndex].recipe);
              } else {
                openAllResults();
              }
            }
          }}
          placeholder="Search recipes... (/ or Ctrl+K)"
          aria-label="Search recipes"
          className="w-full pl-9 pr-8 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm"
          data-testid="top-search-input"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDebounced('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div
          id="top-recipe-search-listbox"
          role="listbox"
          aria-label="Recipe search results"
          className="absolute z-40 mt-1.5 w-full min-w-[260px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
          data-testid="top-search-dropdown"
        >
          {!debounced.trim() ? (
            <div className="p-3 space-y-3 text-xs">
              {recentSearches.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="font-semibold uppercase tracking-wider text-[11px]">
                      Recent searches
                    </span>
                    <button
                      type="button"
                      onClick={onClearRecentSearches}
                      className="text-rose-400 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((rs) => (
                      <button
                        key={rs}
                        type="button"
                        onClick={() => {
                          setQuery(rs);
                          setDebounced(rs);
                        }}
                        className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/20"
                      >
                        {rs}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="font-semibold uppercase tracking-wider text-[11px] text-slate-500">
                  Try something
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TRY_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setQuery(s);
                        setDebounced(s);
                      }}
                      className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 hover:border-amber-500"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSurpriseMe}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold pressable"
                data-testid="top-surprise-btn"
              >
                <Dices className="w-4 h-4" />
                Surprise me
              </button>
            </div>
          ) : topHits.length === 0 ? (
            <p className="p-4 text-xs text-slate-500 text-center">
              No recipes found for &ldquo;{debounced}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {topHits.map((hit, idx) => {
                const isSelected = idx === activeIndex;
                const name = getRecipeName(hit.recipe, language);
                return (
                  <li key={hit.recipe.id}>
                    <button
                      id={`top-search-opt-${hit.recipe.id}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => openRecipe(hit.recipe)}
                      className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      data-testid={`top-search-hit-${hit.recipe.id}`}
                    >
                      <span className="font-medium truncate">
                        {highlightMatch(name, debounced)}
                      </span>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        {hit.recipe.timeMin} min
                      </span>
                    </button>
                  </li>
                );
              })}
              {hits.length > 8 && (
                <li>
                  <button
                    type="button"
                    onClick={openAllResults}
                    className="w-full text-center py-2.5 text-xs font-bold text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    data-testid="top-search-see-all"
                  >
                    See all {hits.length} results
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
