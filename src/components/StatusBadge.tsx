import React from 'react';
import type { HealthStatus } from '../types';

const STYLES: Record<HealthStatus, string> = {
  safe: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  danger: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

const LABELS: Record<HealthStatus, string> = {
  safe: 'Safe',
  warning: 'Warning',
  danger: 'Danger',
};

export const StatusBadge: React.FC<{ health: HealthStatus }> = ({ health }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STYLES[health]}`}
    data-testid={`status-${health}`}
  >
    {LABELS[health]}
  </span>
);
