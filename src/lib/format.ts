export function pluralize(count: number, singular: string, plural?: string): string {
  const form = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count} ${form}`;
}

export function formatDishCount(count: number): string {
  return pluralize(count, 'dish', 'dishes');
}

export function formatRecipeCount(count: number): string {
  return pluralize(count, 'recipe', 'recipes');
}

export function formatItemCount(count: number): string {
  return pluralize(count, 'item', 'items');
}

export function formatStepCount(count: number): string {
  return pluralize(count, 'step', 'steps');
}

export function formatMinuteCount(count: number): string {
  return pluralize(count, 'minute', 'minutes');
}
