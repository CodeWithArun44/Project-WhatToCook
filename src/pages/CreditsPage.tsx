import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const CreditsPage: React.FC = () => (
  <div className="max-w-2xl mx-auto space-y-6">
    <Link
      to="/"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-400 hover:text-amber-500"
    >
      <ArrowLeft className="w-4 h-4" />
      Back to recipes
    </Link>

    <div className="glass-panel rounded-2xl p-6 space-y-4">
      <h1 className="text-2xl font-extrabold">Credits & Data Sources</h1>
      <section className="space-y-1.5 text-sm">
        <h2 className="font-bold text-amber-400">Ingredient Illustrations</h2>
        <p className="text-slate-300">
          All category SVG illustrations (<code>public/ingredients/*.svg</code>) are original vector
          graphics created specifically for WhatToCook with zero external hotlinks.
        </p>
      </section>
      <section className="space-y-1.5 text-sm">
        <h2 className="font-bold text-amber-400">Nutrition Reference</h2>
        <p className="text-slate-300">
          Core staples and proteins use USDA FoodData Central (public domain) reference values;
          remaining ingredients use category-level estimates marked in <code>docs/NUTRITION_REVIEW.md</code>.
        </p>
      </section>
    </div>
  </div>
);
