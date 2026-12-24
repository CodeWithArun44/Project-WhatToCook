import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ListOrdered,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Utensils,
  X,
} from 'lucide-react';
import { getIngredientName, getRecipeName, t } from '../lib/i18n';
import { formatTimerSeconds } from '../lib/scale';
import { soundEngine } from '../lib/sound';
import { CookVideoBackground } from '../components/CookVideoBackground';
import type { IngredientDef, Language, Recipe } from '../types';

const CookScene = lazy(() =>
  import('../components/CookScene').then((m) => ({ default: m.CookScene })),
);

interface CookModePageProps {
  recipes: Recipe[];
  ingredients: IngredientDef[];
  language: Language;
  reduceAnimations: boolean;
}

export const CookModePage: React.FC<CookModePageProps> = ({
  recipes,
  ingredients,
  language,
  reduceAnimations,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const labels = t(language);
  const recipe = recipes.find((r) => r.id === id);

  const [stepIndex, setStepIndex] = useState(0);
  const [stepsDrawerOpen, setStepsDrawerOpen] = useState(false);
  const [ingredientsOpen, setIngredientsOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const currentStep = recipe?.steps[stepIndex];
  const initialTimer = currentStep?.timerSec ?? (currentStep?.minutes ? currentStep.minutes * 60 : 0);

  const [remainingSec, setRemainingSec] = useState(initialTimer);
  const [running, setRunning] = useState(false);

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  // Keep screen awake while in Cooking Mode (Wake Lock API where supported)
  useEffect(() => {
    let sentinel: { release: () => Promise<void> } | null = null;
    const wakeLock = (
      navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      }
    ).wakeLock;

    if (wakeLock) {
      void wakeLock
        .request('screen')
        .then((s) => {
          sentinel = s;
        })
        .catch(() => {});
    }
    return () => {
      if (sentinel) void sentinel.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const nextSec = currentStep?.timerSec ?? (currentStep?.minutes ? currentStep.minutes * 60 : 0);
    setRemainingSec(nextSec);
    setRunning(false);
  }, [stepIndex, currentStep?.timerSec, currentStep?.minutes]);

  useEffect(() => {
    if (!running) return;
    if (remainingSec <= 0) {
      setRunning(false);
      soundEngine.play('timerDone');
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) {
          setRunning(false);
          soundEngine.play('timerDone');
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, remainingSec]);

  // Keyboard arrows Left/Right
  useEffect(() => {
    if (!recipe) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setStepIndex((i) => Math.min(recipe.steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recipe]);

  if (!recipe || !currentStep) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-slate-500">{labels.recipeNotFound}</p>
        <Link to="/" className="text-amber-500 font-semibold underline">
          {labels.backToRecipes}
        </Link>
      </div>
    );
  }

  const totalSteps = recipe.steps.length;
  const isLast = stepIndex === totalSteps - 1;
  const progressPct = ((stepIndex + 1) / totalSteps) * 100;
  const timerTotal = currentStep.timerSec ?? (currentStep.minutes ? currentStep.minutes * 60 : 0);
  const stepText =
    language === 'ta' && currentStep.textTa ? currentStep.textTa : currentStep.text;
  const showTamilFallback = language === 'ta' && !currentStep.textTa;

  return (
    <div
      className="max-w-4xl mx-auto space-y-5 py-3"
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
        touchStartXRef.current = null;
        if (dx < -50) setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
        if (dx > 50) setStepIndex((i) => Math.max(0, i - 1));
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={`/recipe/${recipe.id}`}
          onClick={() => soundEngine.play('tick')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-amber-500"
        >
          <ArrowLeft className="w-4 h-4" />
          {getRecipeName(recipe, language)}
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIngredientsOpen((o) => !o)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold pressable"
          >
            <Utensils className="w-3.5 h-3.5" />
            {labels.ingredients}
          </button>
          <button
            type="button"
            onClick={() => setStepsDrawerOpen((o) => !o)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold pressable"
            data-testid="cook-steps-list-btn"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            Steps
          </button>
          <span className="text-xs sm:text-sm font-bold text-amber-500" data-testid="cook-step-counter">
            {labels.stepOf} {stepIndex + 1} of {totalSteps}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
        role="progressbar"
        aria-valuenow={stepIndex + 1}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
      >
        <motion.div
          className="h-full bg-amber-500"
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      {ingredientsOpen && (
        <div className="glass-panel rounded-xl p-3.5 text-xs space-y-1.5">
          <div className="flex items-center justify-between font-bold">
            <span>{labels.ingredients}</span>
            <button type="button" onClick={() => setIngredientsOpen(false)} aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <ul className="grid sm:grid-cols-2 gap-1">
            {recipe.ingredients.map((item) => {
              const def = ingMap.get(item.id);
              return (
                <li key={item.id}>
                  <strong>
                    {item.qty} {item.unit}
                  </strong>{' '}
                  {def ? getIngredientName(def, language) : item.id}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {stepsDrawerOpen && (
        <div className="glass-panel rounded-xl p-3.5 text-xs space-y-1.5">
          <div className="flex items-center justify-between font-bold">
            <span>{labels.allSteps}</span>
            <button type="button" onClick={() => setStepsDrawerOpen(false)} aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <ol className="space-y-1">
            {recipe.steps.map((s, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => {
                    setStepIndex(idx);
                    setStepsDrawerOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1 rounded ${
                    idx === stepIndex ? 'bg-amber-500/20 text-amber-300 font-bold' : 'hover:bg-slate-800/40'
                  }`}
                >
                  {idx + 1}. {s.text}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      <motion.div
        key={stepIndex}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="relative glass-panel rounded-2xl p-6 sm:p-10 aspect-video w-full flex flex-col justify-between gap-6 overflow-hidden"
      >
        <CookVideoBackground
          action={currentStep.action}
          enabled={true}
          reduceMotion={reduceAnimations}
          fallback={
            <Suspense fallback={null}>
              <CookScene
                action={currentStep.action}
                text={currentStep.text}
                reducedMotion={reduceAnimations}
              />
            </Suspense>
          }
        />

        <div className="relative z-10 space-y-2">
          {currentStep.action && (
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
              {currentStep.action}
              {currentStep.heat && currentStep.heat !== 'none' ? ` · ${currentStep.heat} heat` : ''}
            </span>
          )}
          <p className="text-xl sm:text-3xl font-semibold leading-relaxed drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]" data-testid="cook-step-text">
            {showTamilFallback && (
            <p className="text-xs font-semibold text-amber-400">{labels.tamilComingSoon}</p>
          )}
          {stepText}
          </p>
        </div>

        {timerTotal > 0 && (
          <div className="relative z-10 rounded-xl bg-amber-50/90 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-2xl font-mono font-bold text-amber-900 dark:text-amber-200">
              <Timer className="w-6 h-6" />
              <span data-testid="cook-timer-display">{formatTimerSeconds(remainingSec)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setRunning((r) => !r);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold pressable"
                data-testid="cook-timer-toggle"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? labels.pauseTimer : labels.startTimer}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tick');
                  setRunning(false);
                  setRemainingSec(timerTotal);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-700 text-xs font-semibold pressable"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {labels.resetTimer}
              </button>
            </div>
          </div>
        )}

        {isLast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: [1, 1.04, 1] }}
            transition={{ duration: 0.35 }}
            className="relative z-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-sm font-bold text-emerald-400"
            data-testid="cook-celebration"
          >
            <Sparkles className="w-5 h-5" />
            <span>{labels.celebrationDone}</span>
          </motion.div>
        )}
      </motion.div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => {
            soundEngine.play('tick');
            setStepIndex((i) => Math.max(0, i - 1));
          }}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-sm font-semibold pressable"
          data-testid="cook-prev-btn"
        >
          <ChevronLeft className="w-4 h-4" />
          {labels.prevStep}
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.play('chime');
              navigate(`/recipe/${recipe.id}`);
            }}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold pressable"
            data-testid="cook-finish-btn"
          >
            {labels.finishCooking}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tick');
              setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
            }}
            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold pressable"
            data-testid="cook-next-btn"
          >
            {labels.nextStep}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
