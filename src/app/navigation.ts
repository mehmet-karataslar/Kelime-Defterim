import { create } from 'zustand';
import { StudyMode, Level } from '../core/types';

export type Tab = 'home' | 'words' | 'search' | 'collections' | 'favorites' | 'learn' | 'stats' | 'settings';
export type NavTab = Exclude<Tab, 'stats' | 'settings'>;
export type LearnSection = 'overview' | 'modes' | 'reflex' | 'practice' | 'tools';
export type FavSection = 'queue' | 'flow' | 'audio';

export type Route =
  | { name: 'collections' }
  | { name: 'collectionDetail'; id: string }
  | { name: 'wordDetail'; id: string }
  | { name: 'wordEditor'; id?: string; prefillGerman?: string }
  | { name: 'sessionSetup'; mode?: StudyMode; collectionId?: string }
  | { name: 'session'; mode: StudyMode; wordIds: string[]; collectionId?: string; level?: Level | null }
  | { name: 'doctorDialogues' }
  | { name: 'officialComms' }
  | { name: 'u9Prep' }
  | { name: 'writingReview'; promptTitle?: string; promptDesc?: string; targetLevel?: Level; formal?: boolean }
  | { name: 'microSprint' }
  | { name: 'confusionPairs' }
  | { name: 'articleSwipe' }
  | { name: 'satzbau' }
  | { name: 'verbDuel' }
  | { name: 'prepTrainer' }
  | { name: 'shadowing' }
  | { name: 'roleplay' }
  | { name: 'wordFamily'; wordId?: string }
  | { name: 'microJournal' }
  | { name: 'debateDefense' }
  | { name: 'smartExtract'; initialText?: string }
  | { name: 'cheatSheets' }
  | { name: 'customScripts' }
  | { name: 'grammarCheat' }
  | { name: 'blindSpots' }
  | { name: 'quickInbox' }
  | { name: 'clozeListening' };

interface NavState {
  tab: Tab;
  prevTab: NavTab;
  learnSection: LearnSection;
  favSection: FavSection;
  stack: Route[];
  setTab: (t: Tab) => void;
  setLearnSection: (section: LearnSection) => void;
  setFavSection: (section: FavSection) => void;
  push: (r: Route) => void;
  back: () => void;
  reset: () => void;
}

export const useNav = create<NavState>((set) => ({
  tab: 'home',
  prevTab: 'home',
  learnSection: 'overview',
  favSection: 'queue',
  stack: [],
  setTab: (t) =>
    set((s) => ({
      tab: t,
      prevTab:
        t === 'settings' || t === 'stats'
          ? (s.tab === 'settings' || s.tab === 'stats' ? s.prevTab : s.tab)
          : t,
      stack: [],
    })),
  setLearnSection: (learnSection) => set({ learnSection }),
  setFavSection: (favSection) => set({ favSection }),
  push: (r) => set((s) => ({ stack: [...s.stack, r] })),
  back: () => set((s) => ({ stack: s.stack.slice(0, -1) })),
  reset: () => set({ stack: [] }),
}));