import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import {
  ChefHat,
  Heart,
  Languages,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { Language } from '../types';

interface LayoutProps {
  language: Language;
  darkMode: boolean;
  soundMuted: boolean;
  soundVolume: number;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  language,
  darkMode,
  soundMuted,
  soundVolume,
  onToggleLanguage,
  onToggleDarkMode,
  onToggleMute,
  onChangeVolume,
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
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-20 sm:pb-0">
        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-4">
              <NavLink
                to="/"
                onClick={() => soundEngine.play('tick')}
                className="flex items-center gap-2 font-bold text-base pressable rounded-lg px-1"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <ChefHat className="w-4 h-4" />
                </span>
                <span>{labels.appName}</span>
              </NavLink>

              <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-1">
                <NavLink
                  to="/"
                  end
                  onClick={() => soundEngine.play('tick')}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg text-sm font-medium pressable ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {labels.navHome}
                </NavLink>
                <NavLink
                  to="/pantry"
                  onClick={() => soundEngine.play('tick')}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium pressable ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                  role="status"
                  data-testid="offline-indicator"
                >
                  <WifiOff className="w-3.5 h-3.5" />
                  {labels.offline}
                </span>
              )}

              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                  aria-pressed={soundMuted}
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 pressable"
                  data-testid="sound-mute-btn"
                >
                  {soundMuted ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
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
                  className="w-12 sm:w-20 accent-emerald-500 cursor-pointer"
                  data-testid="sound-volume-slider"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  onToggleLanguage();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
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
                className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                data-testid="dark-mode-toggle"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">{children}</main>

        {/* Thumb-friendly bottom navigation for small phones */}
        <nav
          aria-label="Mobile bottom navigation"
          className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-4 py-2 flex gap-3"
        >
          <NavLink
            to="/"
            end
            onClick={() => soundEngine.play('tick')}
            className={({ isActive }) =>
              `flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold pressable ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800'
              }`
            }
          >
            <Search className="w-4 h-4" />
            <span>{labels.navHome}</span>
          </NavLink>
          <NavLink
            to="/pantry"
            onClick={() => soundEngine.play('tick')}
            className={({ isActive }) =>
              `flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold pressable ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800'
              }`
            }
          >
            <Heart className="w-4 h-4" />
            <span>{labels.navPantry}</span>
          </NavLink>
        </nav>
      </div>
    </MotionConfig>
  );
};
