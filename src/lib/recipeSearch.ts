import type { IngredientDef, Recipe } from '../types';

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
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

export interface RecipeSearchHit {
  recipe: Recipe;
  score: number;
}

export function searchRecipes(
  query: string,
  recipes: Recipe[],
  ingredients: IngredientDef[],
): RecipeSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const ingMap = new Map(ingredients.map((i) => [i.id, i]));
  const hits: RecipeSearchHit[] = [];

  for (const recipe of recipes) {
    const nameLower = recipe.name.toLowerCase();
    const taLower = recipe.taName.toLowerCase();
    let score = 0;

    if (nameLower === q || taLower === q) {
      score += 100;
    } else if (nameLower.startsWith(q) || taLower.startsWith(q)) {
      score += 75;
    } else if (nameLower.includes(q) || taLower.includes(q)) {
      score += 55;
    } else {
      const words = nameLower.split(/\s+/);
      for (const w of words) {
        if (w.length >= 3 && levenshtein(q, w) <= 2) {
          score += 35;
          break;
        }
      }
    }

    if (recipe.mealType.toLowerCase().includes(q)) {
      score += 20;
    }
    const dietText = recipe.isVeg ? 'veg vegetarian' : 'non-veg nonveg';
    if (dietText.includes(q)) {
      score += 15;
    }

    // Match ingredients & aliases
    for (const item of recipe.ingredients) {
      const ing = ingMap.get(item.id);
      if (!ing) continue;
      if (
        ing.name.toLowerCase().includes(q) ||
        ing.taName.toLowerCase().includes(q) ||
        ing.aliases.some((a) => a.toLowerCase().includes(q))
      ) {
        score += 25;
        break;
      }
      if (q.length >= 4 && levenshtein(q, ing.name.toLowerCase()) <= 2) {
        score += 18;
        break;
      }
    }

    if (score > 0) {
      hits.push({ recipe, score });
    }
  }

  return hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.recipe.name.localeCompare(b.recipe.name);
  });
}

export function pickRandomRecipe(
  recipes: Recipe[],
  lastId?: string | null,
): Recipe | null {
  if (recipes.length === 0) return null;
  if (recipes.length === 1) return recipes[0] ?? null;
  const pool = lastId ? recipes.filter((r) => r.id !== lastId) : recipes;
  const source = pool.length > 0 ? pool : recipes;
  return source[Math.floor(Math.random() * source.length)] ?? null;
}
