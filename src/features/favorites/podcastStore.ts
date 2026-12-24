import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  AudioStepKind,
  DEFAULT_PODCAST_SETTINGS,
  PodcastSettings,
  ResumeEntry,
} from './types';

export type PodcastStatus = 'idle' | 'playing' | 'paused' | 'completed';

interface PodcastState {
  settings: PodcastSettings;
  resumeMap: Record<string, ResumeEntry>;

  isOpen: boolean;
  status: PodcastStatus;
  queueIds: string[];
  currentIndex: number;
  activeStep: AudioStepKind | null;
  activeStepLabel: string;
  activeStepText: string;
  activeExampleIdx: number;
  revealedMeaning: boolean;
  revealedExample: boolean;
  thinkRemainingMs: number;
  thinkTotalMs: number;
  listenedIds: string[];
  requeuedIds: string[];
  sleepEndsAt: number | null;
  shuffleSeed: number;
  sleepExpired: boolean;

  updateSettings: (patch: Partial<PodcastSettings>) => void;
  setResume: (sourceKey: string, entry: ResumeEntry) => void;
  clearResume: (sourceKey: string) => void;
  reshuffle: () => void;
  setOpen: (open: boolean) => void;
  setRuntime: (patch: Partial<PodcastState>) => void;
  resetRuntime: () => void;
}

const initialRuntime = {
  isOpen: false,
  status: 'idle' as PodcastStatus,
  queueIds: [] as string[],
  currentIndex: 0,
  activeStep: null as AudioStepKind | null,
  activeStepLabel: '',
  activeStepText: '',
  activeExampleIdx: -1,
  revealedMeaning: false,
  revealedExample: false,
  thinkRemainingMs: 0,
  thinkTotalMs: 0,
  listenedIds: [] as string[],
  requeuedIds: [] as string[],
  sleepEndsAt: null as number | null,
  sleepExpired: false,
};

export const usePodcastStore = create<PodcastState>()(
  persist(
    (set) => ({
      settings: DEFAULT_PODCAST_SETTINGS,
      resumeMap: {},
      shuffleSeed: Date.now(),
      ...initialRuntime,

      updateSettings: (patch) =>
        set((s) => ({
          settings: { ...s.settings, ...patch },
        })),

      setResume: (sourceKey, entry) =>
        set((s) => ({
          resumeMap: { ...s.resumeMap, [sourceKey]: entry },
        })),

      clearResume: (sourceKey) =>
        set((s) => {
          const next = { ...s.resumeMap };
          delete next[sourceKey];
          return { resumeMap: next };
        }),

      reshuffle: () => set({ shuffleSeed: Date.now() }),
      setOpen: (isOpen) => set({ isOpen }),
      setRuntime: (patch) => set((s) => ({ ...s, ...patch })),
      resetRuntime: () => set({ ...initialRuntime }),
    }),
    {
      name: 'kelime-defterim-podcast-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        settings: s.settings,
        resumeMap: s.resumeMap,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PodcastState>;
        return {
          ...current,
          ...p,
          settings: { ...DEFAULT_PODCAST_SETTINGS, ...(p.settings ?? {}) },
          resumeMap: p.resumeMap ?? {},
        };
      },
    },
  ),
);
