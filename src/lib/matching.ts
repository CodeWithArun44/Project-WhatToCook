import type {
  IngredientDef,
  MatchFilters,
  MatchGroup,
  MatchOptions,
  MatchResult,
  Recipe,
} from '../types';

/**
 * Builds a lookup map from lowercase ingredient id, name, Tamil name, or alias
 * to canonical ingredient id.
 */
export function buildAliasIndex(
  ingredients: IngredientDef[],
): Map<string, string> {
  const index = new Map<string, string>();
  for (const ing of ingredients) {
    index.set(ing.id.toLowerCase(), ing.id);
    index.set(ing.name.toLowerCase(), ing.id);
    if (ing.taName) {
      index.set(ing.taName.toLowerCase(), ing.id);
    }
    for (const alias of ing.aliases) {
      index.set(alias.toLowerCase().trim(), ing.id);
    }
  }
  return index;
}

export function resolveIngredientId(
  query: string,
  aliasIndex: Map<string, string>,
): string | null {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return null;
  return aliasIndex.get(normalized) ?? null;
}

export function passesFilters(recipe: Recipe, filters?: MatchFilters): boolean {
  if (!filters) return true;
  if (filters.vegOnly && !recipe.isVeg) return false;
  if (filters.nonVegOnly && recipe.isVeg) return false;
  if (filters.mealType && filters.mealType !== 'all' && recipe.mealType !== filters.mealType) {
    return false;
  }
  if (
    typeof filters.maxTimeMin === 'number' &&
    filters.maxTimeMin > 0 &&
    recipe.timeMin > filters.maxTimeMin
  ) {
    return false;
  }
  if (filters.avoidAllergens && filters.avoidAllergens.length > 0) {
    const avoid = new Set(filters.avoidAllergens.map((a) => a.toLowerCase()));
    for (const allergen of recipe.allergens) {
      if (avoid.has(allergen.toLowerCase())) return false;
    }
  }
  return true;
}

export function matchRecipes(
  recipes: Recipe[],
  ingredients: IngredientDef[],
  options: MatchOptions,
): MatchResult[] {
  const aliasIndex = buildAliasIndex(ingredients);
  const stapleIds = new Set(
    ingredients.filter((i) => i.isStaple).map((i) => i.id),
  );

  // Non-staple ingredients explicitly in the user's pantry
  const userNonStapleAvailable = new Set<string>();
  for (const raw of options.pantryIds) {
    const resolved = resolveIngredientId(raw, aliasIndex) ?? raw;
    if (!stapleIds.has(resolved)) {
      userNonStapleAvailable.add(resolved);
    }
  }

  // Full available set (includes staples if toggle is on, or if user explicitly added a staple)
  const available = new Set<string>(userNonStapleAvailable);
  for (const raw of options.pantryIds) {
    const resolved = resolveIngredientId(raw, aliasIndex) ?? raw;
    available.add(resolved);
  }
  if (options.includeStaples) {
    for (const id of stapleIds) {
      available.add(id);
    }
  }

  const spoiling = new Set<string>();
  for (const raw of options.useItSoonIds ?? []) {
    const resolved = resolveIngredientId(raw, aliasIndex) ?? raw;
    spoiling.add(resolved);
  }

  const results: MatchResult[] = [];

  for (const recipe of recipes) {
    if (!passesFilters(recipe, options.filters)) continue;

    const missingIds: string[] = [];
    const optionalMissingIds: string[] = [];
    let usesSpoilingCount = 0;
    let matchedNonStapleCount = 0;
    let totalNonStapleCount = 0;
    let firstNonStapleId: string | null = null;

    for (const item of recipe.ingredients) {
      const isStaple = stapleIds.has(item.id);
      const hasItem = available.has(item.id);

      if (!item.optional && !isStaple) {
        totalNonStapleCount += 1;
        if (!firstNonStapleId) firstNonStapleId = item.id;
        if (userNonStapleAvailable.has(item.id)) {
          matchedNonStapleCount += 1;
        }
      }

      if (hasItem) {
        if (spoiling.has(item.id)) usesSpoilingCount += 1;
      } else if (item.optional) {
        optionalMissingIds.push(item.id);
      } else {
        missingIds.push(item.id);
      }
    }

    // Qualification rule:
    // 1. Staples never count toward a match.
    // 2. At least 2 non-staple ingredients (or all of them if fewer than 2) must be in user's list.
    // 3. The recipe's main ingredient must match.
    const requiredNonStapleMatches = Math.min(2, totalNonStapleCount);
    if (totalNonStapleCount === 0 || matchedNonStapleCount < requiredNonStapleMatches) {
      continue;
    }

    const mainId = recipe.mainIngredientId ?? firstNonStapleId;
    if (mainId && !userNonStapleAvailable.has(mainId)) {
      continue;
    }

    let group: MatchGroup;
    if (missingIds.length === 0) {
      group = 'cook_now';
    } else if (missingIds.length <= 2) {
      group = 'almost_there';
    } else {
      group = 'need_more';
    }

    const missingSet = new Set(missingIds);
    const matchingSubstitutions = recipe.substitutions.filter(
      (sub) => missingSet.has(sub.missingId) && available.has(sub.useId),
    );

    const nonStapleMatchRatio =
      totalNonStapleCount > 0 ? matchedNonStapleCount / totalNonStapleCount : 0;

    results.push({
      recipe,
      group,
      missingIds,
      optionalMissingIds,
      matchedNonStapleCount,
      totalNonStapleCount,
      nonStapleMatchRatio,
      usesSpoilingCount,
      matchingSubstitutions,
    });
  }

  const groupRank: Record<MatchGroup, number> = {
    cook_now: 0,
    almost_there: 1,
    need_more: 2,
  };

  // Sort: group -> usesSpoilingCount -> share of non-staple ingredients -> fewer missing -> time -> alphabetical
  return results.sort((a, b) => {
    if (groupRank[a.group] !== groupRank[b.group]) {
      return groupRank[a.group] - groupRank[b.group];
    }
    if (b.usesSpoilingCount !== a.usesSpoilingCount) {
      return b.usesSpoilingCount - a.usesSpoilingCount;
    }
    if (Math.abs(b.nonStapleMatchRatio - a.nonStapleMatchRatio) > 1e-9) {
      return b.nonStapleMatchRatio - a.nonStapleMatchRatio;
    }
    if (a.missingIds.length !== b.missingIds.length) {
      return a.missingIds.length - b.missingIds.length;
    }
    if (a.recipe.timeMin !== b.recipe.timeMin) {
      return a.recipe.timeMin - b.recipe.timeMin;
    }
    return a.recipe.name.localeCompare(b.recipe.name);
  });
}
