import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  ChefHat,
  Globe,
  Heart,
  Home,
  Info,
  Languages,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShoppingCart,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import { TopSearchBar } from './TopSearchBar';
import type { IngredientDef, Language, Recipe } from '../types';

interface LayoutProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  recentSearches: string[];
  language: Language;
  darkMode: boolean;
  soundMuted: boolean;
  soundVolume: number;
  reduceAnimations: boolean;
  cartCount: number;
  cartBounceKey: number;
  onSaveRecentSearch: (q: string) => void;
  onClearRecentSearches: () => void;
  onOpenCart: () => void;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
  onToggleReduceAnimations: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  recipes,
  ingredients,
  recentSearches,
  language,
  darkMode,
  soundMuted,
  soundVolume,
  reduceAnimations,
  cartCount,
  cartBounceKey,
  onSaveRecentSearch,
  onClearRecentSearches,
  onOpenCart,
  onToggleLanguage,
  onToggleDarkMode,
  onToggleMute,
  onChangeVolume,
  onToggleReduceAnimations,
  children,
}) => {
  const labels = t(language);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <MotionConfig reducedMotion={reduceAnimations ? 'always' : 'user'}>
      <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-100 pb-20 sm:pb-0">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-2.5">
            <NavLink
              to="/"
              onClick={() => soundEngine.play('tick')}
              className="flex items-center gap-2 font-extrabold text-base pressable rounded-lg px-1 shrink-0"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-sm">
                <ChefHat className="w-4 h-4" />
              </span>
              <span className="hidden sm:inline">{labels.appName}</span>
            </NavLink>

            <TopSearchBar
              recipes={recipes}
              ingredients={ingredients}
              recentSearches={recentSearches}
              language={language}
              onSaveRecentSearch={onSaveRecentSearch}
              onClearRecentSearches={onClearRecentSearches}
            />

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {!online && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300"
                  role="status"
                  data-testid="offline-indicator"
                >
                  <WifiOff className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{labels.offline}</span>
                </span>
              )}

              <div className="hidden md:inline-flex items-center gap-1.5 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                  aria-pressed={soundMuted}
                  className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 pressable"
                  data-testid="sound-mute-btn"
                >
                  {soundMuted ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-amber-400" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={soundMuted ? 0 : soundVolume}
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  aria-label="Sound volume"
                  className="w-16 accent-amber-500 cursor-pointer"
                  data-testid="sound-volume-slider"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  onToggleLanguage();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
                aria-label="Toggle language"
                data-testid="lang-toggle"
              >
                <Languages className="w-3.5 h-3.5" />
                {language === 'en' ? 'தமிழ்' : 'EN'}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  onToggleDarkMode();
                }}
                className="hidden sm:inline-flex p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                data-testid="dark-mode-toggle"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <motion.button
                key={cartBounceKey}
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  onOpenCart();
                }}
                animate={cartBounceKey > 0 ? { scale: [1, 1.18, 0.96, 1] } : undefined}
                transition={{ duration: 0.28 }}
                aria-label={`Open shopping list (${cartCount} items)`}
                className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs pressable min-h-[40px]"
                data-testid="header-cart-btn"
              >
                <ShoppingCart className="w-4 h-4" />
                <span data-testid="header-cart-badge">{cartCount}</span>
              </motion.button>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl w-full mx-auto flex">
          {/* Left collapsible sidebar on laptops */}
          <aside
            aria-label="Left sidebar navigation"
            className={`hidden sm:flex flex-col border-r border-slate-200/80 dark:border-slate-800/80 p-2.5 gap-1 shrink-0 transition-all duration-200 ${
              sidebarCollapsed ? 'w-16' : 'w-56'
            }`}
          >
            <NavLink
              to="/"
              end
              onClick={() => soundEngine.play('tick')}
              title="Find Recipes"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Home className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Find Recipes</span>}
            </NavLink>

            <NavLink
              to="/recipes"
              onClick={() => soundEngine.play('tick')}
              title="Recipes"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
              data-testid="nav-recipes-link"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Recipes</span>}
            </NavLink>

            <NavLink
              to="/quick"
              onClick={() => soundEngine.play('tick')}
              title="Quick Access"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
              data-testid="nav-quick-link"
            >
              <Zap className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Quick Access</span>}
            </NavLink>

            <NavLink
              to="/cuisines"
              onClick={() => soundEngine.play('tick')}
              title="Cuisines"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
              data-testid="nav-cuisines-link"
            >
              <Globe className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Cuisines</span>}
            </NavLink>

            <NavLink
              to="/planner"
              onClick={() => soundEngine.play('tick')}
              title="Meal Planner"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
              data-testid="nav-planner-link"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Meal Planner</span>}
            </NavLink>

            <NavLink
              to="/pantry"
              onClick={() => soundEngine.play('tick')}
              title={labels.navPantry}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Heart className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>{labels.navPantry}</span>}
            </NavLink>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Settings"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
              data-testid="sidebar-settings-btn"
            >
              <Settings className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Settings</span>}
            </button>

            <NavLink
              to="/credits"
              onClick={() => soundEngine.play('tick')}
              title="Credits"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold pressable ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Info className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Credits</span>}
            </NavLink>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="mt-auto flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 shrink-0" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4 shrink-0" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </aside>

          <main className="flex-1 min-w-0 px-4 py-5">{children}</main>
        </div>

        {/* Thumb-friendly bottom navigation for small phones: Recipes first */}
        <nav
          aria-label="Mobile bottom navigation"
          className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md px-2 py-1.5 grid grid-cols-4 gap-1"
        >
          <NavLink
            to="/recipes"
            onClick={() => soundEngine.play('tick')}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold min-h-[44px] ${
                isActive ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <BookOpen className="w-4 h-4 mb-0.5" />
            <span>Recipes</span>
          </NavLink>

          <NavLink
            to="/"
            end
            onClick={() => soundEngine.play('tick')}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold min-h-[44px] ${
                isActive ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <Home className="w-4 h-4 mb-0.5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/pantry"
            onClick={() => soundEngine.play('tick')}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold min-h-[44px] ${
                isActive ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <Heart className="w-4 h-4 mb-0.5" />
            <span>Favourites</span>
          </NavLink>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setSettingsOpen(true);
            }}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold text-slate-500 dark:text-slate-400 min-h-[44px]"
          >
            <Settings className="w-4 h-4 mb-0.5" />
            <span>Settings</span>
          </button>
        </nav>

        {settingsOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSettingsOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="App Settings"
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">Settings</h2>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                  className="p-2 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Theme</span>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  {darkMode ? 'Dark Mode' : 'Light Mode'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Language</span>
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  {language === 'en' ? 'English' : 'தமிழ்'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Reduce animations</span>
                <button
                  type="button"
                  onClick={onToggleReduceAnimations}
                  aria-pressed={reduceAnimations}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                    reduceAnimations
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                  data-testid="reduce-animations-toggle"
                >
                  {reduceAnimations ? 'On' : 'Off'}
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">Sound</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    {soundMuted ? 'Muted' : 'On'}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={soundMuted ? 0 : soundVolume}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    aria-label="Mobile sound volume"
                    className="w-24 accent-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
};
