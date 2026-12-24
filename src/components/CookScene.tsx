import React, { useEffect, useState } from 'react';
import type { CookAction } from '../types';

export type SceneKind =
  | 'boil'
  | 'simmer'
  | 'pan'
  | 'deep-fry'
  | 'pressure-cook'
  | 'steam'
  | 'chop'
  | 'mix'
  | 'grind'
  | 'knead'
  | 'rest'
  | 'oven'
  | 'serve';

export function resolveSceneKind(action?: CookAction, text = ''): SceneKind {
  if (action) {
    switch (action) {
      case 'boil':
        return 'boil';
      case 'simmer':
        return 'simmer';
      case 'fry':
      case 'saute':
      case 'temper':
      case 'heat':
        return 'pan';
      case 'deep-fry':
        return 'deep-fry';
      case 'pressure-cook':
        return 'pressure-cook';
      case 'steam':
        return 'steam';
      case 'chop':
      case 'prep':
      case 'wash':
        return 'chop';
      case 'mix':
      case 'stir':
      case 'mash':
      case 'blend':
        return 'mix';
      case 'grind':
        return 'grind';
      case 'knead':
        return 'knead';
      case 'marinate':
      case 'rest':
      case 'soak':
        return 'rest';
      case 'bake':
      case 'roast':
      case 'grill':
        return 'oven';
      case 'garnish':
      case 'serve':
        return 'serve';
    }
  }
  const s = text.toLowerCase();
  if (s.includes('boil')) return 'boil';
  if (s.includes('simmer')) return 'simmer';
  if (s.includes('fry') || s.includes('saute') || s.includes('temper')) return 'pan';
  if (s.includes('pressure')) return 'pressure-cook';
  if (s.includes('steam')) return 'steam';
  if (s.includes('chop') || s.includes('wash')) return 'chop';
  if (s.includes('serve') || s.includes('garnish')) return 'serve';
  return 'mix';
}

interface CookSceneProps {
  action?: CookAction;
  text?: string;
  reducedMotion?: boolean;
}

export const CookScene: React.FC<CookSceneProps> = ({
  action,
  text = '',
  reducedMotion = false,
}) => {
  const [hidden, setHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false,
  );

  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const kind = resolveSceneKind(action, text);
  const animate = !reducedMotion && !hidden;

  return (
    <div
      aria-hidden="true"
      data-testid={`cook-scene-${kind}`}
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-20 dark:opacity-15 flex items-center justify-end pr-6"
    >
      <svg viewBox="0 0 160 160" className="w-40 h-40 sm:w-48 sm:h-48 text-amber-400">
        {kind === 'boil' || kind === 'simmer' || kind === 'deep-fry' ? (
          <g>
            <rect x="35" y="75" width="90" height="55" rx="10" fill="currentColor" opacity="0.55" />
            <rect x="25" y="70" width="110" height="10" rx="5" fill="currentColor" />
            <circle cx="60" cy="60" r="6" fill="currentColor">
              {animate && (
                <animate attributeName="cy" values="65;25;65" dur={kind === 'simmer' ? '2.4s' : '1.2s'} repeatCount="indefinite" />
              )}
            </circle>
            <circle cx="85" cy="55" r="8" fill="currentColor">
              {animate && (
                <animate attributeName="cy" values="65;18;65" dur={kind === 'simmer' ? '2.8s' : '1.5s'} repeatCount="indefinite" />
              )}
            </circle>
            <circle cx="105" cy="62" r="5" fill="currentColor">
              {animate && (
                <animate attributeName="cy" values="66;28;66" dur={kind === 'simmer' ? '2.1s' : '1.1s'} repeatCount="indefinite" />
              )}
            </circle>
          </g>
        ) : kind === 'pan' ? (
          <g>
            <ellipse cx="75" cy="105" rx="50" ry="16" fill="currentColor" opacity="0.7" />
            <rect x="120" y="100" width="35" height="8" rx="4" fill="currentColor" />
            <circle cx="60" cy="85" r="5" fill="currentColor">
              {animate && (
                <animate attributeName="cy" values="95;65;95" dur="0.9s" repeatCount="indefinite" />
              )}
            </circle>
            <circle cx="88" cy="80" r="4" fill="currentColor">
              {animate && (
                <animate attributeName="cy" values="95;60;95" dur="1.1s" repeatCount="indefinite" />
              )}
            </circle>
          </g>
        ) : kind === 'pressure-cook' || kind === 'steam' ? (
          <g>
            <rect x="40" y="75" width="80" height="55" rx="12" fill="currentColor" opacity="0.6" />
            <rect x="35" y="66" width="90" height="10" rx="5" fill="currentColor" />
            <rect x="74" y="52" width="12" height="14" rx="3" fill="currentColor">
              {animate && (
                <animateTransform attributeName="transform" type="rotate" values="-8 80 65;8 80 65;-8 80 65" dur="0.7s" repeatCount="indefinite" />
              )}
            </rect>
            <circle cx="80" cy="34" r="7" fill="currentColor" opacity="0.5">
              {animate && (
                <animate attributeName="cy" values="45;12;45" dur="1.4s" repeatCount="indefinite" />
              )}
            </circle>
          </g>
        ) : kind === 'chop' ? (
          <g>
            <rect x="30" y="105" width="100" height="18" rx="6" fill="currentColor" opacity="0.5" />
            <path d="M55 45 L110 85 L95 95 L45 60 Z" fill="currentColor">
              {animate && (
                <animateTransform attributeName="transform" type="translate" values="0,0;0,12;0,0" dur="0.9s" repeatCount="indefinite" />
              )}
            </path>
          </g>
        ) : kind === 'oven' ? (
          <g>
            <rect x="30" y="45" width="100" height="80" rx="12" fill="none" stroke="currentColor" strokeWidth="6" />
            <path d="M50 105 Q60 85 70 105 T90 105 T110 105" fill="none" stroke="currentColor" strokeWidth="5">
              {animate && (
                <animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite" />
              )}
            </path>
          </g>
        ) : kind === 'serve' ? (
          <g>
            <ellipse cx="80" cy="110" rx="52" ry="14" fill="currentColor" opacity="0.6" />
            <path d="M80 40 L84 54 L98 58 L84 62 L80 76 L76 62 L62 58 L76 54 Z" fill="currentColor">
              {animate && (
                <animateTransform attributeName="transform" type="scale" values="0.85;1.15;0.85" additive="sum" dur="1.5s" repeatCount="indefinite" />
              )}
            </path>
          </g>
        ) : (
          <g>
            <path d="M35 80 Q80 135 125 80 Z" fill="currentColor" opacity="0.6" />
            <rect x="76" y="35" width="8" height="55" rx="4" fill="currentColor">
              {animate && (
                <animateTransform attributeName="transform" type="rotate" values="-12 80 80;12 80 80;-12 80 80" dur="1.3s" repeatCount="indefinite" />
              )}
            </rect>
          </g>
        )}
      </svg>
    </div>
  );
};
