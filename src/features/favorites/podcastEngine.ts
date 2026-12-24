import { useStore } from '../../core/store';
import { playAudioDataUrl, playTone, speakUtterance, stopAllSpeech } from '../../core/audio';
import { Word } from '../../core/types';
import { toast } from '../../shared/toastStore';
import {
  podcastSleep,
  setKeepScreenOn,
  startOrUpdateMedia,
  stopMedia,
  subscribeMediaActions,
} from './podcastMedia';
import { usePodcastStore } from './podcastStore';
import {
  buildQueueWords,
  buildWordSteps,
  formatGermanHeadword,
  formatPrimaryMeaning,
  sourceKeyOf,
} from './scriptBuilder';
import { AudioStep, PlaybackPresetId, PlaybackViewMode, SleepTimerMinutes } from './types';

let loopRunId = 0;
let activeAbort: AbortController | null = null;
let unsubscribeMedia: (() => void) | null = null;
let sleepTickerId: ReturnType<typeof setInterval> | null = null;
const reviewedInSession = new Set<string>();

function getWordById(id: string): Word | undefined {
  return useStore.getState().words.find((w) => w.id === id);
}

function clearTimers() {
  if (sleepTickerId) {
    clearInterval(sleepTickerId);
    sleepTickerId = null;
  }
}

function abortCurrent() {
  loopRunId += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  void stopAllSpeech();
}

function syncMediaNotif(playing: boolean) {
  const ps = usePodcastStore.getState();
  if (!ps.settings.backgroundAudio) {
    void stopMedia();
    return;
  }
  const wordId = ps.queueIds[ps.currentIndex];
  const word = wordId ? getWordById(wordId) : undefined;
  const meaningLang = useStore.getState().settings.meaningLang;
  if (!word) {
    void stopMedia();
    return;
  }
  const title = formatGermanHeadword(word);
  const meaning = formatPrimaryMeaning(word, meaningLang);
  const subtitle = `${ps.currentIndex + 1}/${ps.queueIds.length}${meaning ? ` · ${meaning}` : ''}`;
  void startOrUpdateMedia({
    title,
    subtitle,
    playing,
    canPrev: ps.currentIndex > 0,
    canNext: ps.currentIndex < ps.queueIds.length - 1 || ps.settings.loop,
  });
}

function ensureMediaListener() {
  if (unsubscribeMedia) return;
  unsubscribeMedia = subscribeMediaActions((action) => {
    const st = usePodcastStore.getState().status;
    switch (action) {
      case 'play':
        if (st === 'paused' || st === 'completed') resumePodcast();
        break;
      case 'pause':
        if (st === 'playing') pausePodcast();
        break;
      case 'toggle':
        togglePlayPause();
        break;
      case 'next':
        nextWord();
        break;
      case 'prev':
        prevWord();
        break;
      case 'stop':
        stopPodcast();
        break;
    }
  });
}

function startSleepTimer(minutes: SleepTimerMinutes) {
  clearTimers();
  if (minutes <= 0) {
    usePodcastStore.getState().setRuntime({ sleepEndsAt: null, sleepExpired: false });
    return;
  }
  const endsAt = Date.now() + minutes * 60_000;
  usePodcastStore.getState().setRuntime({ sleepEndsAt: endsAt, sleepExpired: false });
  sleepTickerId = setInterval(() => {
    const ps = usePodcastStore.getState();
    if (!ps.sleepEndsAt) {
      clearTimers();
      return;
    }
    if (Date.now() >= ps.sleepEndsAt && ps.status === 'playing') {
      usePodcastStore.getState().setRuntime({ sleepExpired: true, sleepEndsAt: null });
      pausePodcast();
      toast('Zamanlayıcı süresi doldu — oynatma duraklatıldı.', 'info');
      clearTimers();
    }
  }, 1500);
}

async function runThinkCountdown(totalMs: number, signal: AbortSignal): Promise<boolean> {
  const tick = 100;
  let elapsed = 0;
  usePodcastStore.getState().setRuntime({ thinkTotalMs: totalMs, thinkRemainingMs: totalMs });
  while (elapsed < totalMs) {
    if (signal.aborted) return false;
    const wait = Math.min(tick, totalMs - elapsed);
    const ok = await podcastSleep(wait, signal);
    if (!ok || signal.aborted) return false;
    elapsed += wait;
    usePodcastStore.getState().setRuntime({ thinkRemainingMs: Math.max(0, totalMs - elapsed) });
  }
  usePodcastStore.getState().setRuntime({ thinkRemainingMs: 0, thinkTotalMs: 0 });
  return true;
}

async function executeStep(step: AudioStep, word: Word, signal: AbortSignal): Promise<boolean> {
  const ps = usePodcastStore.getState();
  const soundOn = useStore.getState().settings.soundOn;

  const revealPatch: Partial<ReturnType<typeof usePodcastStore.getState>> = {
    activeStep: step.kind,
    activeStepLabel: step.label,
    activeStepText: step.text ?? '',
    activeExampleIdx: step.exampleIdx ?? -1,
  };
  if (step.kind === 'meaning_tr') revealPatch.revealedMeaning = true;
  if (step.kind === 'example_de' || step.kind === 'example_tr') revealPatch.revealedExample = true;
  ps.setRuntime(revealPatch);

  switch (step.kind) {
    case 'chime':
      playTone('chime', soundOn);
      return podcastSleep(step.pauseMs ?? 280, signal);

    case 'pause_think':
      return runThinkCountdown(step.pauseMs ?? 2500, signal);

    case 'pause_short':
    case 'pause_word':
      return podcastSleep(step.pauseMs ?? 500, signal);

    case 'mnemonic_audio':
      if (!step.dataUrl) return true;
      await playAudioDataUrl(step.dataUrl, signal);
      return !signal.aborted;

    case 'word_de':
    case 'word_de_slow':
    case 'grammar_de':
    case 'meaning_tr':
    case 'example_de':
    case 'example_tr':
    case 'mnemonic_tr': {
      if (!step.text) return true;
      const isDe = step.lang === 'de-DE';
      const voiceId = isDe ? ps.settings.deVoiceId : ps.settings.trVoiceId;
      await speakUtterance({
        text: step.text,
        lang: step.lang ?? 'de-DE',
        rate: step.rate ?? (isDe ? ps.settings.deRate : ps.settings.trRate),
        voiceId,
        signal,
      });
      // Continue cleanly even if a single voice utterance failed
      return !signal.aborted;
    }
  }
}

async function runPlaybackLoop(startIdx: number) {
  abortCurrent();
  const runId = loopRunId;
  const controller = new AbortController();
  activeAbort = controller;
  const { signal } = controller;

  ensureMediaListener();
  const ps = usePodcastStore.getState();
  if (ps.settings.keepScreenOn) void setKeepScreenOn(true);

  let idx = Math.max(0, startIdx);

  while (runId === loopRunId && !signal.aborted) {
    const state = usePodcastStore.getState();
    const queueIds = state.queueIds;

    if (queueIds.length === 0) {
      state.setRuntime({ status: 'completed', activeStep: null, activeStepText: '' });
      void stopMedia();
      void setKeepScreenOn(false);
      return;
    }

    if (idx >= queueIds.length) {
      if (state.settings.loop) {
        idx = 0;
      } else {
        const srcKey = sourceKeyOf(state.settings);
        state.clearResume(srcKey);
        state.setRuntime({
          status: 'completed',
          activeStep: null,
          activeStepLabel: 'Tamamlandı',
          activeStepText: '',
          thinkRemainingMs: 0,
          thinkTotalMs: 0,
        });
        void stopMedia();
        void setKeepScreenOn(false);
        return;
      }
    }

    const wordId = queueIds[idx];
    const word = getWordById(wordId);
    if (!word) {
      idx += 1;
      continue;
    }

    const srcKey = sourceKeyOf(state.settings);
    state.setResume(srcKey, { wordId: word.id, index: idx, updatedAt: Date.now() });

    const revealMeaningInitial = state.settings.preset === 'reverse' || state.settings.preset === 'immersion';
    state.setRuntime({
      status: 'playing',
      currentIndex: idx,
      activeStep: null,
      activeStepLabel: '',
      activeStepText: '',
      activeExampleIdx: -1,
      revealedMeaning: revealMeaningInitial && state.settings.preset === 'reverse',
      revealedExample: false,
      thinkRemainingMs: 0,
      thinkTotalMs: 0,
    });
    syncMediaNotif(true);

    const meaningLang = useStore.getState().settings.meaningLang;
    const steps = buildWordSteps(word, state.settings, meaningLang);

    for (const step of steps) {
      if (runId !== loopRunId || signal.aborted) return;
      const ok = await executeStep(step, word, signal);
      if (!ok || runId !== loopRunId || signal.aborted) return;
    }

    // Mark word as listened
    const post = usePodcastStore.getState();
    if (!post.listenedIds.includes(word.id)) {
      post.setRuntime({ listenedIds: [...post.listenedIds, word.id] });
    }
    if (post.settings.autoRecordReview && !reviewedInSession.has(word.id)) {
      reviewedInSession.add(word.id);
      useStore.getState().review(word.id, 2, 'listening', true);
    }

    idx += 1;
  }
}

export function startPodcast(opts?: {
  queueIds?: string[];
  startIndex?: number;
  viewMode?: PlaybackViewMode;
  openOverlay?: boolean;
}) {
  const appState = useStore.getState();
  const ps = usePodcastStore.getState();

  const effectiveSettings = opts?.viewMode
    ? { ...ps.settings, viewMode: opts.viewMode }
    : ps.settings;

  if (opts?.viewMode) ps.updateSettings({ viewMode: opts.viewMode });

  let queueIds = opts?.queueIds;
  if (!queueIds) {
    const built = buildQueueWords(
      appState.words,
      appState.collections,
      effectiveSettings,
      ps.shuffleSeed,
    );
    queueIds = built.map((w) => w.id);
  }

  if (queueIds.length === 0) {
    toast('Oynatılacak kelime bulunamadı. Önce favorilere kelime ekleyin.', 'info');
    return;
  }

  reviewedInSession.clear();
  const startIdx = Math.max(0, Math.min(queueIds.length - 1, opts?.startIndex ?? 0));

  ps.setRuntime({
    isOpen: opts?.openOverlay !== false,
    status: 'playing',
    queueIds,
    currentIndex: startIdx,
    listenedIds: [],
    requeuedIds: [],
    sleepExpired: false,
  });

  if (effectiveSettings.sleepTimerMin > 0) {
    startSleepTimer(effectiveSettings.sleepTimerMin);
  } else {
    startSleepTimer(0);
  }

  void runPlaybackLoop(startIdx);
}

export function pausePodcast() {
  abortCurrent();
  const ps = usePodcastStore.getState();
  ps.setRuntime({
    status: 'paused',
    thinkRemainingMs: 0,
    thinkTotalMs: 0,
  });
  syncMediaNotif(false);
  void setKeepScreenOn(false);
}

export function resumePodcast() {
  const ps = usePodcastStore.getState();
  if (ps.queueIds.length === 0) {
    startPodcast();
    return;
  }
  const idx = ps.status === 'completed' ? 0 : ps.currentIndex;
  ps.setRuntime({ status: 'playing', sleepExpired: false });
  if (ps.settings.sleepTimerMin > 0 && !ps.sleepEndsAt) {
    startSleepTimer(ps.settings.sleepTimerMin);
  }
  void runPlaybackLoop(idx);
}

export function togglePlayPause() {
  const st = usePodcastStore.getState().status;
  if (st === 'playing') {
    pausePodcast();
  } else {
    resumePodcast();
  }
}

export function nextWord() {
  const ps = usePodcastStore.getState();
  if (ps.queueIds.length === 0) return;
  const nextIdx = ps.currentIndex + 1;
  if (nextIdx >= ps.queueIds.length) {
    if (ps.settings.loop) {
      void runPlaybackLoop(0);
    } else {
      abortCurrent();
      ps.setRuntime({ status: 'completed', activeStep: null, activeStepText: '' });
      void stopMedia();
      void setKeepScreenOn(false);
    }
    return;
  }
  void runPlaybackLoop(nextIdx);
}

export function prevWord() {
  const ps = usePodcastStore.getState();
  if (ps.queueIds.length === 0) return;
  const prevIdx = Math.max(0, ps.currentIndex - 1);
  void runPlaybackLoop(prevIdx);
}

export function jumpToIndex(idx: number) {
  const ps = usePodcastStore.getState();
  if (idx < 0 || idx >= ps.queueIds.length) return;
  void runPlaybackLoop(idx);
}

export function repeatCurrentAndRequeue() {
  const ps = usePodcastStore.getState();
  const wordId = ps.queueIds[ps.currentIndex];
  if (!wordId) return;
  const updatedQueue = [...ps.queueIds, wordId];
  const updatedRequeued = ps.requeuedIds.includes(wordId)
    ? ps.requeuedIds
    : [...ps.requeuedIds, wordId];
  ps.setRuntime({ queueIds: updatedQueue, requeuedIds: updatedRequeued });
  toast('Tekrar okunuyor ve kuyruğun sonuna eklendi.', 'ok');
  void runPlaybackLoop(ps.currentIndex);
}

export function markLearnedAndRemoveFromFavorites() {
  const ps = usePodcastStore.getState();
  const wordId = ps.queueIds[ps.currentIndex];
  if (!wordId) return;
  const word = getWordById(wordId);
  if (word?.favorite) {
    useStore.getState().toggleFavorite(wordId);
  }
  useStore.getState().review(wordId, 3, 'listening', true);

  const nextQueue = ps.queueIds.filter((_, i) => i !== ps.currentIndex);
  if (nextQueue.length === 0) {
    abortCurrent();
    ps.setRuntime({ queueIds: [], status: 'completed', activeStep: null, activeStepText: '' });
    void stopMedia();
    void setKeepScreenOn(false);
    toast('Favorilerden çıkarıldı — liste tamamlandı!', 'ok');
    return;
  }
  const nextIdx = Math.min(ps.currentIndex, nextQueue.length - 1);
  ps.setRuntime({ queueIds: nextQueue, currentIndex: nextIdx });
  toast('Öğrenildi olarak işaretlendi ve favorilerden çıkarıldı.', 'ok');
  if (ps.status === 'playing') {
    void runPlaybackLoop(nextIdx);
  } else {
    syncMediaNotif(false);
  }
}

export function switchPresetLive(preset: PlaybackPresetId) {
  const ps = usePodcastStore.getState();
  ps.updateSettings({ preset });
  if (ps.status === 'playing') {
    void runPlaybackLoop(ps.currentIndex);
  }
}

export function setSleepTimerLive(minutes: SleepTimerMinutes) {
  usePodcastStore.getState().updateSettings({ sleepTimerMin: minutes });
  if (usePodcastStore.getState().status === 'playing') {
    startSleepTimer(minutes);
  } else if (minutes === 0) {
    startSleepTimer(0);
  }
}

export function stopPodcast() {
  abortCurrent();
  clearTimers();
  void stopMedia();
  void setKeepScreenOn(false);
  if (unsubscribeMedia) {
    unsubscribeMedia();
    unsubscribeMedia = null;
  }
  usePodcastStore.getState().resetRuntime();
}
