import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChefHat, Heart, Languages, Moon, Sun, WifiOff } from 'lucide-react';
import { t } from '../lib/i18n';
import type { Language } from '../types';

interface LayoutProps {
  language: Language;
  darkMode: boolean;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  language,
  darkMode,
  onToggleLanguage,
  onToggleDarkMode,
  children,
}) => {
  const labels = t(language);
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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <NavLink to="/" className="flex items-center gap-2 font-bold text-base">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <ChefHat className="w-4 h-4" />
              </span>
              <span>{labels.appName}</span>
            </NavLink>

            <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                {labels.navHome}
              </NavLink>
              <NavLink
                to="/pantry"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Heart className="w-3.5 h-3.5" />
                {labels.navPantry}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {!online && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                role="status"
                data-testid="offline-indicator"
              >
                <WifiOff className="w-3.5 h-3.5" />
                {labels.offline}
              </span>
            )}

            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-500"
              aria-label="Toggle language"
              data-testid="lang-toggle"
            >
              <Languages className="w-3.5 h-3.5" />
              {language === 'en' ? 'தமிழ்' : 'EN'}
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-500"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              data-testid="dark-mode-toggle"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="sm:hidden border-t border-slate-200 dark:border-slate-800 px-3 py-1.5 flex gap-2"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex-1 text-center py-1.5 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            {labels.navHome}
          </NavLink>
          <NavLink
            to="/pantry"
            className={({ isActive }) =>
              `flex-1 text-center py-1.5 rounded-lg text-xs font-semibold ${
                isActive ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            {labels.navPantry}
          </NavLink>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">{children}</main>
    </div>
  );
};
