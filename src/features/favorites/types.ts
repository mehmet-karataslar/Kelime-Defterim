export type PlaybackPresetId = 'activeRecall' | 'classic' | 'reverse' | 'quickScan' | 'immersion';
export type PlaybackViewMode = 'slide' | 'car';
export type QueueSource = 'favorites' | 'focus5' | 'favHard' | 'favRecent' | 'favRescue' | 'rescue' | 'collection';
export type QueueSort = 'recent' | 'hardest' | 'shuffle' | 'alpha';
export type SleepTimerMinutes = 0 | 5 | 10 | 15 | 30;
export type ExampleCount = 0 | 1 | 2;

export type AudioStepKind =
  | 'chime'
  | 'word_de'
  | 'word_de_slow'
  | 'grammar_de'
  | 'meaning_tr'
  | 'example_de'
  | 'example_tr'
  | 'mnemonic_audio'
  | 'mnemonic_tr'
  | 'pause_think'
  | 'pause_short'
  | 'pause_word';

export interface AudioStep {
  kind: AudioStepKind;
  text?: string;
  lang?: 'de-DE' | 'tr-TR';
  rate?: number;
  pauseMs?: number;
  exampleIdx?: number;
  dataUrl?: string;
  label: string;
}

export interface PodcastSettings {
  preset: PlaybackPresetId;
  viewMode: PlaybackViewMode;
  source: QueueSource;
  collectionId: string | null;
  sort: QueueSort;
  loop: boolean;
  sleepTimerMin: SleepTimerMinutes;

  deRate: number;
  trRate: number;
  deVoiceId: string | null;
  trVoiceId: string | null;

  thinkPauseSec: number;
  wordGapSec: number;
  repeatGerman: boolean;
  includeGrammar: boolean;
  exampleCount: ExampleCount;
  includeExampleTr: boolean;
  includeMnemonic: boolean;
  transitionChime: boolean;

  keepScreenOn: boolean;
  backgroundAudio: boolean;
  autoRecordReview: boolean;
}

export interface ResumeEntry {
  wordId: string;
  index: number;
  updatedAt: number;
}

export interface PresetMeta {
  id: PlaybackPresetId;
  title: string;
  badge: string;
  desc: string;
  flowChips: string[];
  accent: 'indigo' | 'violet' | 'green' | 'amber' | 'blue';
}

export const PODCAST_PRESETS: PresetMeta[] = [
  {
    id: 'activeRecall',
    title: 'Aktif Hatırlama',
    badge: 'Önerilen',
    desc: 'Önce Almanca okur, zihnin bulsun diye sessizlik bırakır, sonra anlamı ve örneği söyler.',
    flowChips: ['DE', 'Bekle', 'TR', 'Örnek DE'],
    accent: 'indigo',
  },
  {
    id: 'classic',
    title: 'Klasik Podcast',
    badge: 'Akıcı',
    desc: 'Rahat dinleme için Almanca → Türkçe → Örnek cümle ve çevirisini dengeli akışta okur.',
    flowChips: ['DE', 'TR', 'Örnek DE', 'Örnek TR'],
    accent: 'violet',
  },
  {
    id: 'reverse',
    title: 'Ters Yön (TR → DE)',
    badge: 'Üretim',
    desc: 'Türkçe anlamı söyler, Almancasını hatırlaman için bekler, sonra Almancayı 2 kez okur.',
    flowChips: ['TR', 'Bekle', 'DE ×2', 'Örnek DE'],
    accent: 'green',
  },
  {
    id: 'quickScan',
    title: 'Hızlı Tarama',
    badge: 'Seri',
    desc: 'Örnek cümleleri atlayıp yalnızca kelime ve anlamları seri biçimde tarar.',
    flowChips: ['DE', 'TR'],
    accent: 'amber',
  },
  {
    id: 'immersion',
    title: 'Sadece Almanca',
    badge: 'Immersion',
    desc: 'Türkçe girmeden kelimeyi ve örnek cümleleri tamamen Almanca okur.',
    flowChips: ['DE', 'Örnek 1', 'Örnek 2'],
    accent: 'blue',
  },
];

export const DEFAULT_PODCAST_SETTINGS: PodcastSettings = {
  preset: 'activeRecall',
  viewMode: 'slide',
  source: 'favorites',
  collectionId: null,
  sort: 'recent',
  loop: false,
  sleepTimerMin: 0,

  deRate: 0.9,
  trRate: 1.0,
  deVoiceId: null,
  trVoiceId: null,

  thinkPauseSec: 2.5,
  wordGapSec: 1.4,
  repeatGerman: false,
  includeGrammar: true,
  exampleCount: 1,
  includeExampleTr: true,
  includeMnemonic: true,
  transitionChime: true,

  keepScreenOn: true,
  backgroundAudio: true,
  autoRecordReview: false,
};
