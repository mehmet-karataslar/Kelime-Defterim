import { create } from 'zustand';
import { Article, Level, SrsState, WordType } from '../../core/types';
import { SearchDirection, SearchFilters, SearchSort } from '../../core/searchEngine';

const RECENTS_KEY = 'kd-recent-searches-v1';

function loadRecents(): string[] {
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

function saveRecents(items: string[]) {
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(items));
  } catch { /* ignore storage errors */ }
}

interface SearchStoreState extends SearchFilters {
  query: string;
  sort: SearchSort;
  recentSearches: string[];

  setQuery: (q: string) => void;
  setDirection: (dir: SearchDirection) => void;
  setFilters: (patch: Partial<SearchFilters>) => void;
  clearFilters: () => void;
  setSort: (sort: SearchSort) => void;
  pushRecent: (q: string) => void;
  removeRecent: (q: string) => void;
  clearRecents: () => void;
}

export const useSearchStore = create<SearchStoreState>((set, get) => ({
  query: '',
  direction: 'all',
  level: null,
  type: null,
  article: null,
  status: null,
  collectionId: null,
  favOnly: false,
  sort: 'relevance',
  recentSearches: loadRecents(),

  setQuery: (query) => set({ query }),
  setDirection: (direction) => set({ direction }),
  setFilters: (patch) => set((s) => ({ ...s, ...patch })),
  clearFilters: () =>
    set({
      direction: 'all',
      level: null as Level | null,
      type: null as WordType | null,
      article: null as Article | null,
      status: null as (SrsState | 'struggling') | null,
      collectionId: null,
      favOnly: false,
    }),
  setSort: (sort) => set({ sort }),
  pushRecent: (raw) => {
    const q = raw.trim();
    if (q.length < 2) return;
    const prev = get().recentSearches;
    const next = [q, ...prev.filter((x) => x.toLocaleLowerCase('tr-TR') !== q.toLocaleLowerCase('tr-TR'))].slice(0, 8);
    saveRecents(next);
    set({ recentSearches: next });
  },
  removeRecent: (raw) => {
    const next = get().recentSearches.filter((x) => x !== raw);
    saveRecents(next);
    set({ recentSearches: next });
  },
  clearRecents: () => {
    saveRecents([]);
    set({ recentSearches: [] });
  },
}));
