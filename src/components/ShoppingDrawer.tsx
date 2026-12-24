import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, ShoppingBag, Trash2, X } from 'lucide-react';
import { getIngredientName, t } from '../lib/i18n';
import { soundEngine } from '../lib/sound';
import type { IngredientCategory, IngredientDef, Language, ShoppingItem } from '../types';

const CATEGORY_ORDER: IngredientCategory[] = [
  'vegetables',
  'non-veg',
  'spices',
  'grains',
  'dairy',
  'other',
];

interface ShoppingDrawerProps {
  open: boolean;
  items: ShoppingItem[];
  ingredients: IngredientDef[];
  language: Language;
  onClose: () => void;
  onToggleChecked: (id: string) => void;
  onUpdateQty: (id: string, qty: string) => void;
  onRemoveItem: (id: string) => void;
  onMoveToPantry: (id: string) => void;
  onClearChecked: () => void;
  onClearAll: () => void;
}

export const ShoppingDrawer: React.FC<ShoppingDrawerProps> = ({
  open,
  items,
  ingredients,
  language,
  onClose,
  onToggleChecked,
  onUpdateQty,
  onRemoveItem,
  onMoveToPantry,
  onClearChecked,
  onClearAll,
}) => {
  const labels = t(language);
  const [copied, setCopied] = useState(false);

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const categoryLabels: Record<IngredientCategory, string> = {
    vegetables: labels.catVegetables,
    'non-veg': labels.catNonVeg,
    spices: labels.catSpices,
    grains: labels.catGrains,
    dairy: labels.catDairy,
    other: labels.catOther,
  };

  const grouped = useMemo(() => {
    const groups = new Map<IngredientCategory, ShoppingItem[]>();
    for (const cat of CATEGORY_ORDER) groups.set(cat, []);
    for (const item of items) {
      const cat = ingMap.get(item.id)?.category ?? 'other';
      const arr = groups.get(cat) ?? [];
      arr.push(item);
      groups.set(cat, arr);
    }
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      list: groups.get(cat) ?? [],
    })).filter((g) => g.list.length > 0);
  }, [items, ingMap]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleCopyList = async () => {
    const lines = grouped.flatMap((g) => [
      `${categoryLabels[g.category]}:`,
      ...g.list.map((item) => {
        const ing = ingMap.get(item.id);
        const name = ing ? getIngredientName(ing, language) : item.id;
        return `- [${item.checked ? 'x' : ' '}] ${name}${item.qty ? ` (${item.qty})` : ''}`;
      }),
    ]);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      soundEngine.play('tick');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const tickedCount = items.filter((i) => i.checked).length;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end items-end sm:items-stretch"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onClose}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={labels.shoppingList}
            initial={{ opacity: 0, y: 30, x: 0 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 30, x: 0 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full sm:max-w-md max-h-[85vh] sm:max-h-none sm:h-full bg-white dark:bg-slate-900 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-none flex flex-col shadow-2xl"
            data-testid="shopping-drawer"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg font-bold">{labels.shoppingList}</h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400">
                  {items.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping list"
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 pressable"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {items.length === 0 ? (
                <div className="py-12 text-center space-y-2 text-sm text-slate-500">
                  <p>{labels.noShopping}</p>
                </div>
              ) : (
                grouped.map((group) => (
                  <div key={group.category} className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {categoryLabels[group.category]}
                    </h3>
                    <ul className="space-y-2">
                      {group.list.map((item) => {
                        const ing = ingMap.get(item.id);
                        return (
                          <li
                            key={item.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2.5 flex items-center justify-between gap-2"
                            data-testid={`shopping-item-${item.id}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <input
                                type="checkbox"
                                checked={item.checked}
                                onChange={() => {
                                  soundEngine.play('tick');
                                  onToggleChecked(item.id);
                                }}
                                aria-label={`Tick ${ing ? getIngredientName(ing, language) : item.id}`}
                                className="w-4 h-4 accent-amber-500 shrink-0"
                              />
                              <span
                                className={`text-sm font-medium truncate ${
                                  item.checked ? 'line-through text-slate-400' : ''
                                }`}
                              >
                                {ing?.emoji && <span className="mr-1.5">{ing.emoji}</span>}
                                {ing ? getIngredientName(ing, language) : item.id}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <input
                                type="text"
                                value={item.qty}
                                onChange={(e) => onUpdateQty(item.id, e.target.value)}
                                aria-label={`Quantity for ${ing?.name ?? item.id}`}
                                className="w-16 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-center"
                                data-testid={`shopping-qty-${item.id}`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.play('pop');
                                  onMoveToPantry(item.id);
                                }}
                                title={labels.moveToPantry}
                                aria-label={`I bought ${ing?.name ?? item.id}`}
                                className="p-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 pressable"
                                data-testid={`bought-btn-${item.id}`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.play('tick');
                                  onRemoveItem(item.id);
                                }}
                                aria-label={`Remove ${ing?.name ?? item.id}`}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 pressable"
                                data-testid={`remove-shopping-${item.id}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleCopyList}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold pressable"
                  data-testid="copy-shopping-btn"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Copied!' : 'Copy list'}
                </button>

                <div className="flex items-center gap-2">
                  {tickedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('tick');
                        onClearChecked();
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold pressable"
                    >
                      Clear ticked ({tickedCount})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('tick');
                      onClearAll();
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-500/40 text-rose-400 text-xs font-semibold pressable"
                    data-testid="clear-all-shopping-btn"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear all
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
