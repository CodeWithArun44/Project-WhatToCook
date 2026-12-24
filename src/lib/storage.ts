import type { Language, ShoppingItem } from '../types';

const STORAGE_KEY = 'whattocook-state-v1';

export interface PersistedState {
  pantryIds: string[];
  useItSoonIds: string[];
  includeStaples: boolean;
  favouriteIds: string[];
  shoppingList: ShoppingItem[];
  recentSearches: string[];
  language: Language;
  darkMode: boolean;
  soundMuted: boolean;
  soundVolume: number;
  ambientCookSound: boolean;
  reduceAnimations: boolean;
  backgroundVideos: boolean;
}

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  pantryIds: [],
  useItSoonIds: [],
  includeStaples: true,
  favouriteIds: [],
  shoppingList: [],
  recentSearches: [],
  language: 'en',
  darkMode: true,
  soundMuted: false,
  soundVolume: 0.25,
  ambientCookSound: false,
  reduceAnimations: false,
  backgroundVideos: true,
};

export function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState> & {
      shoppingListIds?: string[];
    };

    let shoppingList: ShoppingItem[] = [];
    if (Array.isArray(parsed.shoppingList)) {
      shoppingList = parsed.shoppingList.filter(
        (item): item is ShoppingItem =>
          Boolean(item && typeof item.id === 'string'),
      );
    } else if (Array.isArray(parsed.shoppingListIds)) {
      shoppingList = parsed.shoppingListIds.map((id) => ({
        id,
        qty: '1',
        checked: false,
      }));
    }

    return {
      pantryIds: Array.isArray(parsed.pantryIds) ? parsed.pantryIds : [],
      useItSoonIds: Array.isArray(parsed.useItSoonIds) ? parsed.useItSoonIds : [],
      includeStaples:
        typeof parsed.includeStaples === 'boolean' ? parsed.includeStaples : true,
      favouriteIds: Array.isArray(parsed.favouriteIds) ? parsed.favouriteIds : [],
      shoppingList,
      recentSearches: Array.isArray(parsed.recentSearches)
        ? parsed.recentSearches.filter((s): s is string => typeof s === 'string').slice(0, 8)
        : [],
      language: parsed.language === 'ta' ? 'ta' : 'en',
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : true,
      soundMuted: typeof parsed.soundMuted === 'boolean' ? parsed.soundMuted : false,
      soundVolume:
        typeof parsed.soundVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.soundVolume))
          : 0.25,
      ambientCookSound:
        typeof parsed.ambientCookSound === 'boolean' ? parsed.ambientCookSound : false,
      reduceAnimations:
        typeof parsed.reduceAnimations === 'boolean' ? parsed.reduceAnimations : false,
      backgroundVideos:
        typeof parsed.backgroundVideos === 'boolean' ? parsed.backgroundVideos : true,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted environments
  }
}
