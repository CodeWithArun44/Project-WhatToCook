import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  Download,
  LayoutDashboard,
  Moon,
  Sun,
  TableProperties,
  WifiOff,
} from 'lucide-react';
import { db } from '../db/dexie';
import type { AppSettings } from '../types';

interface LayoutProps {
  settings: AppSettings;
  children: React.ReactNode;
  syncBadge?: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/mark', label: 'Daily Mark', icon: CheckSquare },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/timetable', label: 'Timetable', icon: TableProperties },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/planner', label: 'Planner', icon: Compass },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/backup', label: 'Backup', icon: Download },
];

export const Layout: React.FC<LayoutProps> = ({ settings, children, syncBadge }) => {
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

  const toggleDarkMode = async () => {
    await db.settings.put({
      ...settings,
      id: 'app',
      darkMode: !settings.darkMode,
      updatedAt: Date.now(),
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">
              AS
            </span>
            <span className="font-bold text-base tracking-tight">AttendSafe</span>
          </div>

          <div className="flex items-center gap-2">
            {!online && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                role="status"
                data-testid="offline-indicator"
              >
                <WifiOff className="w-3.5 h-3.5" />
                Offline
              </span>
            )}
            {syncBadge}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-500"
              aria-label={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              data-testid="dark-mode-toggle"
            >
              {settings.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        <nav
          aria-label="Primary navigation"
          className="no-print md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-2 md:p-3 flex md:flex-col gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-6 min-w-0">{children}</main>
      </div>
    </div>
  );
};
