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
  const available = new Set<string>();

  for (const raw of options.pantryIds) {
    const resolved = resolveIngredientId(raw, aliasIndex) ?? raw;
    available.add(resolved);
  }

  if (options.includeStaples) {
    for (const ing of ingredients) {
      if (ing.isStaple) available.add(ing.id);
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

    for (const item of recipe.ingredients) {
      const hasItem = available.has(item.id);
      if (hasItem) {
        if (spoiling.has(item.id)) usesSpoilingCount += 1;
      } else if (item.optional) {
        optionalMissingIds.push(item.id);
      } else {
        missingIds.push(item.id);
      }
    }

    let group: MatchGroup;
    if (missingIds.length === 0) {
      group = 'cook_now';
    } else if (missingIds.length <= 2) {
      group = 'almost_there';
    } else {
      group = 'need_more';
    }

    // Substitution hints: shown when missingId is missing AND useId is available,
    // never counted as an exact match.
    const missingSet = new Set(missingIds);
    const matchingSubstitutions = recipe.substitutions.filter(
      (sub) => missingSet.has(sub.missingId) && available.has(sub.useId),
    );

    results.push({
      recipe,
      group,
      missingIds,
      optionalMissingIds,
      usesSpoilingCount,
      matchingSubstitutions,
    });
  }

  // Rank within groups: items using "Use it soon" first, then fewer missing, then faster cook time
  const groupRank: Record<MatchGroup, number> = {
    cook_now: 0,
    almost_there: 1,
    need_more: 2,
  };

  return results.sort((a, b) => {
    if (groupRank[a.group] !== groupRank[b.group]) {
      return groupRank[a.group] - groupRank[b.group];
    }
    if (b.usesSpoilingCount !== a.usesSpoilingCount) {
      return b.usesSpoilingCount - a.usesSpoilingCount;
    }
    if (a.missingIds.length !== b.missingIds.length) {
      return a.missingIds.length - b.missingIds.length;
    }
    return a.recipe.timeMin - b.recipe.timeMin;
  });
}
