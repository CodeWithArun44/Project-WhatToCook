import React, { useMemo } from 'react';
import {
  CUISINE_PALETTE,
  VESSEL_BY_DISH_TYPE,
  getIngredientVisual,
  hashSeed,
  nextRand,
} from '../lib/dishArtConfig';
import type { DishType, Recipe } from '../types';

interface DishArtProps {
  recipe: Recipe;
  className?: string;
}

export const DishArt: React.FC<DishArtProps> = ({ recipe, className = '' }) => {
  const dishType = (recipe.dishType || 'Main Course') as DishType;
  const vessel = VESSEL_BY_DISH_TYPE[dishType] ?? 'plate';
  const palette = CUISINE_PALETTE[recipe.cuisine || 'International'] ?? CUISINE_PALETTE['International']!;
  const isHot = recipe.steps.some((s) => s.heat && s.heat !== 'none');

  const elements = useMemo(() => {
    const topIngs = recipe.ingredients.slice(0, 5);
    let seed = hashSeed(`${recipe.id}:${topIngs.map((i) => i.id).join(',')}`);
    return topIngs.map((ing, idx) => {
      const vis = getIngredientVisual(ing.id);
      let r1: number;
      let r2: number;
      [r1, seed] = nextRand(seed);
      [r2, seed] = nextRand(seed);
      const cx = 65 + r1 * 70;
      const cy = 50 + r2 * 42;
      const rot = Math.round((r1 - 0.5) * 60);
      return { id: `${ing.id}-${idx}`, vis, cx, cy, rot };
    });
  }, [recipe.id, recipe.ingredients]);

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${palette.gradient} flex items-center justify-center overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 200 140"
        className="w-4/5 h-4/5 drop-shadow-md group-hover:scale-105 group-hover:rotate-1 transition-transform duration-300"
        aria-hidden="true"
      >
        {/* Vessel */}
        {vessel === 'plate' && (
          <>
            <ellipse cx="100" cy="76" rx="68" ry="44" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            <ellipse cx="100" cy="74" rx="52" ry="32" fill="#0f172a" opacity="0.65" />
          </>
        )}
        {vessel === 'bowl' && (
          <>
            <ellipse cx="100" cy="68" rx="60" ry="34" fill="#1e293b" stroke="#475569" strokeWidth="3" />
            <path d="M40 68 Q100 125 160 68" fill="#0f172a" stroke="#475569" strokeWidth="2.5" />
          </>
        )}
        {vessel === 'glass' && (
          <>
            <rect x="72" y="34" width="56" height="82" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
            <line x1="112" y1="18" x2="100" y2="52" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        {vessel === 'tray' && (
          <rect x="36" y="42" width="128" height="68" rx="16" fill="#1e293b" stroke="#475569" strokeWidth="3" />
        )}
        {vessel === 'sauce-dish' && (
          <ellipse cx="100" cy="78" rx="44" ry="28" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
        )}
        {vessel === 'cake' && (
          <>
            <ellipse cx="100" cy="96" rx="56" ry="18" fill="#334155" />
            <rect x="58" y="54" width="84" height="40" rx="12" fill="#f59e0b" opacity="0.85" />
          </>
        )}

        {/* Ingredient shapes */}
        {elements.map((el) => {
          const { color, shape } = el.vis;
          if (shape === 'leaf') {
            return (
              <ellipse
                key={el.id}
                cx={el.cx}
                cy={el.cy}
                rx="9"
                ry="4.5"
                fill={color}
                transform={`rotate(${el.rot} ${el.cx} ${el.cy})`}
              />
            );
          }
          if (shape === 'cube') {
            return (
              <rect
                key={el.id}
                x={el.cx - 7}
                y={el.cy - 7}
                width="14"
                height="14"
                rx="3"
                fill={color}
                transform={`rotate(${el.rot} ${el.cx} ${el.cy})`}
              />
            );
          }
          if (shape === 'strand') {
            return (
              <path
                key={el.id}
                d={`M${el.cx - 12} ${el.cy} Q${el.cx} ${el.cy - 8} ${el.cx + 12} ${el.cy}`}
                stroke={color}
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
              />
            );
          }
          if (shape === 'grain') {
            return (
              <ellipse
                key={el.id}
                cx={el.cx}
                cy={el.cy}
                rx="5"
                ry="2.5"
                fill={color}
                transform={`rotate(${el.rot} ${el.cx} ${el.cy})`}
              />
            );
          }
          return <circle key={el.id} cx={el.cx} cy={el.cy} r="8" fill={color} opacity="0.92" />;
        })}

        {/* Optional steam for hot dishes */}
        {isHot && (
          <g stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" opacity="0.45" fill="none">
            <path d="M84 32 Q80 22 86 14" />
            <path d="M102 28 Q98 18 104 10" />
            <path d="M118 32 Q114 22 120 14" />
          </g>
        )}
      </svg>
    </div>
  );
};
