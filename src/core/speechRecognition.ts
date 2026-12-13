import { foldTurkishGerman } from './searchEngine';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getCtor() !== null;
}

export function startGermanRecognition(callbacks: {
  onInterim?: (text: string) => void;
  onResult: (text: string) => void;
  onError: (msg: string) => void;
  onEnd?: () => void;
}): () => void {
  const Ctor = getCtor();
  if (!Ctor) {
    callbacks.onError('Bu tarayıcıda/cihazda ses tanıma desteklenmiyor.');
    callbacks.onEnd?.();
    return () => {};
  }

  let settled = false;
  const rec = new Ctor();
  rec.lang = 'de-DE';
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;

  rec.onresult = (e) => {
    let transcript = '';
    let final = false;
    for (let i = 0; i < e.results.length; i++) {
      const res = e.results[i];
      transcript += res[0]?.transcript ?? '';
      if (res.isFinal) final = true;
    }
    const clean = transcript.trim();
    if (final) {
      settled = true;
      callbacks.onResult(clean);
    } else if (clean) {
      callbacks.onInterim?.(clean);
    }
  };

  rec.onerror = (e) => {
    settled = true;
    const msg =
      e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.'
      : e.error === 'no-speech' ? 'Ses algılanamadı, tekrar deneyin.'
      : `Ses tanıma hatası: ${e.error}`;
    callbacks.onError(msg);
  };

  rec.onend = () => {
    if (!settled) {
      callbacks.onEnd?.();
    } else {
      callbacks.onEnd?.();
    }
  };

  try {
    rec.start();
  } catch {
    callbacks.onError('Mikrofon başlatılamadı.');
    callbacks.onEnd?.();
  }

  return () => {
    try {
      rec.stop();
    } catch { /* ignore */ }
  };
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function scorePronunciation(
  target: string,
  spoken: string,
): { score: number; wordResults: { word: string; matched: boolean }[] } {
  const cleanTokens = (s: string) =>
    s
      .replace(/[.,!?;:„“"'()–—-]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = cleanTokens(target);
  const spokenFolded = cleanTokens(spoken).map(foldTurkishGerman);

  if (targetWords.length === 0) return { score: 0, wordResults: [] };

  let hits = 0;
  const wordResults = targetWords.map((word) => {
    const wf = foldTurkishGerman(word);
    const matched = spokenFolded.some((sf) => {
      if (sf === wf) return true;
      const maxEdits = wf.length >= 6 ? 2 : wf.length >= 4 ? 1 : 0;
      return maxEdits > 0 && editDistance(sf, wf) <= maxEdits;
    });
    if (matched) hits += 1;
    return { word, matched };
  });

  const score = Math.round((hits / targetWords.length) * 100);
  return { score, wordResults };
}
