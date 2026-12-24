import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

let audioCtx: AudioContext | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;

function ctx(): AudioContext | null {
  try {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function playTone(kind: 'correct' | 'wrong' | 'flip' | 'success' | 'chime', enabled: boolean): void {
  if (!enabled) return;
  const ac = ctx();
  if (!ac) return;
  const now = ac.currentTime;
  const notes: Record<string, number[]> = {
    correct: [523.25, 783.99],
    wrong: [220, 174.61],
    flip: [440],
    success: [523.25, 659.25, 783.99, 1046.5],
    chime: [587.33, 783.99],
  };
  const peak = kind === 'chime' ? 0.045 : kind === 'flip' ? 0.05 : 0.12;
  const stepGap = kind === 'chime' ? 0.11 : 0.09;
  notes[kind].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = kind === 'wrong' ? 'triangle' : 'sine';
    osc.frequency.value = freq;
    const t = now + i * stepGap;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'chime' ? 0.34 : 0.22));
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + (kind === 'chime' ? 0.36 : 0.25));
  });
}

let nativeLangs: string[] | null = null;

async function nativeSpeak(text: string, rate: number, onMissing?: () => void): Promise<boolean> {
  try {
    if (!nativeLangs) {
      const res = await TextToSpeech.getSupportedLanguages();
      nativeLangs = res.languages ?? [];
    }
    const hasGerman = nativeLangs.some((l) => l.toLowerCase().startsWith('de'));
    if (!hasGerman) {
      onMissing?.();
      return false;
    }
    await TextToSpeech.speak({ text, lang: 'de-DE', rate, pitch: 1, volume: 1, category: 'ambient' });
    return true;
  } catch {
    onMissing?.();
    return false;
  }
}

let webVoices: SpeechSynthesisVoice[] = [];
function refreshVoices() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    webVoices = window.speechSynthesis.getVoices();
  }
}

export function speakGerman(text: string, rate: number, onMissing?: () => void): boolean {
  if (Capacitor.isNativePlatform()) {
    void nativeSpeak(text, rate, onMissing);
    return true;
  }
  if (!('speechSynthesis' in window)) {
    onMissing?.();
    return false;
  }
  refreshVoices();
  const voice =
    webVoices.find((v) => v.lang === 'de-DE' && v.localService) ??
    webVoices.find((v) => v.lang === 'de-DE') ??
    webVoices.find((v) => v.lang.startsWith('de')) ??
    null;
  if (!voice) {
    let settled = false;
    const finish = (v2: SpeechSynthesisVoice | null) => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', retry);
      clearTimeout(timer);
      if (v2) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'de-DE';
        u.voice = v2;
        u.rate = rate;
        window.speechSynthesis.speak(u);
      } else {
        onMissing?.();
      }
    };
    const retry = () => {
      refreshVoices();
      const v2 = webVoices.find((v) => v.lang.startsWith('de')) ?? null;
      if (v2) finish(v2);
    };
    const timer = setTimeout(() => finish(null), 2500);
    window.speechSynthesis.addEventListener('voiceschanged', retry);
    return true;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  if (voice) u.voice = voice;
  u.rate = rate;
  window.speechSynthesis.speak(u);
  return true;
}

export interface VoiceOption {
  id: string;
  name: string;
  lang: string;
  index?: number;
}

async function getWebVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  refreshVoices();
  if (webVoices.length > 0) return webVoices;
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onChange);
      clearTimeout(timer);
      refreshVoices();
      resolve(webVoices);
    };
    const onChange = () => {
      refreshVoices();
      if (webVoices.length > 0) done();
    };
    const timer = setTimeout(done, 1200);
    window.speechSynthesis.addEventListener('voiceschanged', onChange);
  });
}

export async function listVoices(langPrefix: 'de' | 'tr'): Promise<VoiceOption[]> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await TextToSpeech.getSupportedVoices();
      const voices = res.voices ?? [];
      return voices
        .map((v, idx) => ({
          id: v.voiceURI || `${v.lang}:${v.name}:${idx}`,
          name: v.name || v.voiceURI || `${v.lang} #${idx + 1}`,
          lang: v.lang,
          index: idx,
        }))
        .filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    }
    const voices = await getWebVoicesReady();
    return voices
      .filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
      .map((v) => ({
        id: v.voiceURI || `${v.lang}:${v.name}`,
        name: v.name,
        lang: v.lang,
      }));
  } catch {
    return [];
  }
}

export interface SpeakUtteranceOptions {
  text: string;
  lang: 'de-DE' | 'tr-TR';
  rate: number;
  pitch?: number;
  voiceId?: string | null;
  signal?: AbortSignal;
}

export async function stopAllSpeech(): Promise<void> {
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop();
    } catch {
      // ignore
    }
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export async function speakUtterance(opts: SpeakUtteranceOptions): Promise<boolean> {
  const text = opts.text.trim();
  if (!text || opts.signal?.aborted) return false;

  if (Capacitor.isNativePlatform()) {
    let voiceIndex: number | undefined;
    if (opts.voiceId) {
      try {
        const res = await TextToSpeech.getSupportedVoices();
        const voices = res.voices ?? [];
        const matchIdx = voices.findIndex(
          (v, idx) => (v.voiceURI || `${v.lang}:${v.name}:${idx}`) === opts.voiceId,
        );
        if (matchIdx >= 0) voiceIndex = matchIdx;
      } catch {
        // use default voice
      }
    }
    if (opts.signal?.aborted) return false;

    const onAbort = () => {
      void TextToSpeech.stop().catch(() => {});
    };
    opts.signal?.addEventListener('abort', onAbort, { once: true });
    try {
      await TextToSpeech.speak({
        text,
        lang: opts.lang,
        rate: Math.max(0.5, Math.min(1.6, opts.rate)),
        pitch: opts.pitch ?? 1,
        volume: 1,
        category: 'playback',
        ...(voiceIndex !== undefined ? { voice: voiceIndex } : {}),
      });
      return !opts.signal?.aborted;
    } catch {
      return false;
    } finally {
      opts.signal?.removeEventListener('abort', onAbort);
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  const voices = await getWebVoicesReady();
  if (opts.signal?.aborted) return false;

  const langPrefix = opts.lang.slice(0, 2).toLowerCase();
  const chosenVoice =
    (opts.voiceId
      ? voices.find((v) => (v.voiceURI || `${v.lang}:${v.name}`) === opts.voiceId)
      : undefined) ??
    voices.find((v) => v.lang.toLowerCase() === opts.lang.toLowerCase() && v.localService) ??
    voices.find((v) => v.lang.toLowerCase() === opts.lang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ??
    null;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onAbort);
      resolve(ok);
    };
    const onAbort = () => {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
      finish(false);
    };
    const maxMs = Math.max(4500, text.length * 160);
    const timer = setTimeout(() => finish(!opts.signal?.aborted), maxMs);

    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = opts.lang;
      if (chosenVoice) u.voice = chosenVoice;
      u.rate = Math.max(0.5, Math.min(1.6, opts.rate));
      u.pitch = opts.pitch ?? 1;
      u.onend = () => finish(!opts.signal?.aborted);
      u.onerror = () => finish(false);
      opts.signal?.addEventListener('abort', onAbort, { once: true });
      window.speechSynthesis.speak(u);
    } catch {
      finish(false);
    }
  });
}

export function playAudioDataUrl(dataUrl: string, signal?: AbortSignal): Promise<boolean> {
  if (!dataUrl || signal?.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const audio = new Audio(dataUrl);
    activeHtmlAudio = audio;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      resolve(ok);
    };
    const onAbort = () => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // ignore
      }
      finish(false);
    };
    const timer = setTimeout(() => finish(false), 10000);
    audio.onended = () => finish(!signal?.aborted);
    audio.onerror = () => finish(false);
    signal?.addEventListener('abort', onAbort, { once: true });
    audio.play().catch(() => finish(false));
  });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}
