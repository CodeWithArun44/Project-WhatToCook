import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { getRecipeName, t } from '../lib/i18n';
import { formatTimerSeconds } from '../lib/scale';
import { soundEngine } from '../lib/sound';
import type { Language, Recipe } from '../types';

interface CookModePageProps {
  recipes: Recipe[];
  language: Language;
}

export const CookModePage: React.FC<CookModePageProps> = ({ recipes, language }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const labels = t(language);
  const recipe = recipes.find((r) => r.id === id);

  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = recipe?.steps[stepIndex];
  const initialTimer = currentStep?.timerSec ?? 0;

  const [remainingSec, setRemainingSec] = useState(initialTimer);
  const [running, setRunning] = useState(false);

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
        .catch(() => {
          // Ignore if browser blocks wake lock
        });
    }
    return () => {
      if (sentinel) {
        void sentinel.release().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    setRemainingSec(currentStep?.timerSec ?? 0);
    setRunning(false);
  }, [stepIndex, currentStep?.timerSec]);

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

  if (!recipe || !currentStep) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-slate-500">Recipe not found.</p>
        <Link to="/" className="text-emerald-600 font-semibold underline">
          {labels.backToRecipes}
        </Link>
      </div>
    );
  }

  const totalSteps = recipe.steps.length;
  const isLast = stepIndex === totalSteps - 1;
  const progressPct = ((stepIndex + 1) / totalSteps) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between">
        <Link
          to={`/recipe/${recipe.id}`}
          onClick={() => soundEngine.play('tick')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600"
        >
          <ArrowLeft className="w-4 h-4" />
          {getRecipeName(recipe, language)}
        </Link>
        <span className="text-sm font-bold text-slate-500" data-testid="cook-step-counter">
          {labels.stepOf} {stepIndex + 1} / {totalSteps}
        </span>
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
          className="h-full bg-emerald-500"
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      <motion.div
        key={stepIndex}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 min-h-[260px] flex flex-col justify-between gap-6"
      >
        <p className="text-xl sm:text-2xl font-semibold leading-relaxed" data-testid="cook-step-text">
          {currentStep.text}
        </p>

        {typeof currentStep.timerSec === 'number' && currentStep.timerSec > 0 && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex flex-wrap items-center justify-between gap-3">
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
                  setRemainingSec(currentStep.timerSec ?? 0);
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
            className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 flex items-center gap-2 text-sm font-bold text-emerald-400"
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
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold pressable"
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
            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold pressable"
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
