import { buildAliasIndex, resolveIngredientId } from './matching';
import type { IngredientDef } from '../types';

export interface ParsedIngredientInput {
  shouldScrollToResults: boolean;
  addedIds: string[];
  duplicateIds: string[];
  unknownTokens: string[];
  closestSuggestions: IngredientDef[];
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0] ?? 0;
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min((dp[j] ?? 0) + 1, (dp[j - 1] ?? 0) + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n] ?? m;
}

export function findClosestIngredients(
  token: string,
  ingredients: IngredientDef[],
  limit = 3,
): IngredientDef[] {
  const q = token.toLowerCase().trim();
  if (!q) return [];

  const scored = ingredients.map((ing) => {
    const candidates = [ing.name, ing.taName, ...ing.aliases].map((s) => s.toLowerCase());
    let best = Infinity;
    for (const c of candidates) {
      if (c.startsWith(q) || c.includes(q)) {
        best = Math.min(best, 0);
      } else {
        best = Math.min(best, levenshtein(q, c));
      }
    }
    return { ing, score: best };
  });

  return scored
    .filter((item) => item.score <= 4)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((item) => item.ing);
}

export function parseIngredientInput(
  rawInput: string,
  existingPantryIds: string[],
  ingredients: IngredientDef[],
): ParsedIngredientInput {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      shouldScrollToResults: true,
      addedIds: [],
      duplicateIds: [],
      unknownTokens: [],
      closestSuggestions: [],
    };
  }

  const aliasIndex = buildAliasIndex(ingredients);
  const existingSet = new Set(existingPantryIds);
  const addedSet = new Set<string>();
  const addedIds: string[] = [];
  const duplicateIds: string[] = [];
  const unknownTokens: string[] = [];
  const suggestionMap = new Map<string, IngredientDef>();

  const tokens = rawInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const token of tokens) {
    const resolved = resolveIngredientId(token, aliasIndex);
    if (!resolved) {
      unknownTokens.push(token);
      for (const s of findClosestIngredients(token, ingredients, 3)) {
        suggestionMap.set(s.id, s);
      }
      continue;
    }

    if (existingSet.has(resolved) || addedSet.has(resolved)) {
      if (!duplicateIds.includes(resolved)) duplicateIds.push(resolved);
    } else {
      addedSet.add(resolved);
      addedIds.push(resolved);
    }
  }

  return {
    shouldScrollToResults: false,
    addedIds,
    duplicateIds,
    unknownTokens,
    closestSuggestions: Array.from(suggestionMap.values()).slice(0, 4),
  };
}
