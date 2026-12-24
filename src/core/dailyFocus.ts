import { Word } from './types';
import { dueWords } from './srs';
import { rescueQueue } from './smartMemory';

const STORAGE_KEY = 'kelime-defterim-focus5-v1';

export interface DailyFocusState {
  dateKey: string;
  wordIds: string[];
  checkedIds: string[];
}

function todayKey(now = Date.now()): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadState(): DailyFocusState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DailyFocusState) : null;
  } catch {
    return null;
  }
}

function saveState(state: DailyFocusState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function pickFive(words: Word[], excludeIds: Set<string>, now = Date.now()): Word[] {
  const pool = words.filter((w) => !excludeIds.has(w.id));
  const source = pool.length >= 5 ? pool : words;
  const chosen: Word[] = [];
  const used = new Set<string>();

  const pushUnique = (list: Word[]) => {
    for (const w of list) {
      if (chosen.length >= 5) break;
      if (!used.has(w.id)) {
        used.add(w.id);
        chosen.push(w);
      }
    }
  };

  // Priority: rescue -> due -> favorites -> unlearned -> any
  pushUnique(rescueQueue(source, now, 3));
  pushUnique(dueWords(source, now).slice(0, 3));
  pushUnique(source.filter((w) => w.favorite && w.srs.state !== 'learned'));
  const shuffledNew = [...source.filter((w) => w.srs.state === 'new')].sort(() => Math.random() - 0.5);
  pushUnique(shuffledNew);
  pushUnique(source);

  return chosen.slice(0, 5);
}

export function getDailyFocus(words: Word[], forceRefresh = false): {
  words: Word[];
  checkedIds: string[];
  dateKey: string;
} {
  const key = todayKey();
  const wordMap = new Map(words.map((w) => [w.id, w]));
  const stored = loadState();

  if (!forceRefresh && stored && stored.dateKey === key && stored.wordIds.length > 0) {
    const resolved = stored.wordIds.map((id) => wordMap.get(id)).filter((w): w is Word => Boolean(w));
    if (resolved.length >= Math.min(5, words.length)) {
      return {
        words: resolved,
        checkedIds: stored.checkedIds.filter((id) => wordMap.has(id)),
        dateKey: key,
      };
    }
  }

  const exclude = forceRefresh && stored ? new Set(stored.wordIds) : new Set<string>();
  const picked = pickFive(words, exclude);
  const next: DailyFocusState = {
    dateKey: key,
    wordIds: picked.map((w) => w.id),
    checkedIds: [],
  };
  saveState(next);
  return { words: picked, checkedIds: [], dateKey: key };
}

export function toggleFocusChecked(wordId: string): string[] {
  const key = todayKey();
  const stored = loadState();
  if (!stored || stored.dateKey !== key) return [];
  const exists = stored.checkedIds.includes(wordId);
  const nextChecked = exists
    ? stored.checkedIds.filter((id) => id !== wordId)
    : [...stored.checkedIds, wordId];
  saveState({ ...stored, checkedIds: nextChecked });
  return nextChecked;
}
