import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import type { Recipe } from '../types';

const CUISINE_FLAGS: Record<string, string> = {
  'South Indian': '🇮🇳',
  'North Indian': '🇮🇳',
  Italian: '🇮🇹',
  French: '🇫🇷',
  Spanish: '🇪🇸',
  Greek: '🇬🇷',
  Turkish: '🇹🇷',
  Lebanese: '🇱🇧',
  Persian: '🇮🇷',
  Moroccan: '🇲🇦',
  Ethiopian: '🇪🇹',
  Nigerian: '🇳🇬',
  'South African': '🇿🇦',
  Mexican: '🇲🇽',
  Peruvian: '🇵🇪',
  Brazilian: '🇧🇷',
  Argentinian: '🇦🇷',
  Caribbean: '🏝️',
  American: '🇺🇸',
  Canadian: '🇨🇦',
  British: '🇬🇧',
  German: '🇩🇪',
  Polish: '🇵🇱',
  Russian: '🇷🇺',
  Scandinavian: '🇸🇪',
  Chinese: '🇨🇳',
  Japanese: '🇯🇵',
  Korean: '🇰🇷',
  Thai: '🇹🇭',
  Vietnamese: '🇻🇳',
  Indonesian: '🇮🇩',
  Filipino: '🇵🇭',
  Malaysian: '🇲🇾',
  'Sri Lankan': '🇱🇰',
  Pakistani: '🇵🇰',
  Bangladeshi: '🇧🇩',
  Nepali: '🇳🇵',
  Australian: '🇦🇺',
  International: '🌍',
};

interface CuisinesPageProps {
  recipes: Recipe[];
}

export const CuisinesPage: React.FC<CuisinesPageProps> = ({ recipes }) => {
  const cuisines = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of recipes) {
      const c = r.cuisine || 'International';
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        flag: CUISINE_FLAGS[name] ?? '🌍',
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [recipes]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
          <Globe className="w-6 h-6 text-amber-500" />
          World Cuisines ({cuisines.length})
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Explore recipes from {cuisines.length} regional and world cuisines.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {cuisines.map((c, idx) => (
          <motion.div
            key={c.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: Math.min(idx * 0.015, 0.2) }}
            whileHover={{ y: -2 }}
          >
            <Link
              to={`/recipes?cuisine=${encodeURIComponent(c.name)}`}
              className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-amber-500/60 transition-colors pressable"
              data-testid={`cuisine-card-${c.name}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl" aria-hidden="true">
                  {c.flag}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.count} recipes</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
