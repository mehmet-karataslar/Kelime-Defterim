import { useMemo, useRef, useState } from 'react';
import {
  Mic, MicOff, Volume2, ArrowRight, RotateCcw, CheckCircle2, Sparkles,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { Word, matchesSelectedLevels, uid } from '../../core/types';
import {
  isSpeechRecognitionSupported, scorePronunciation, startGermanRecognition,
} from '../../core/speechRecognition';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar, EmptyState } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

type ShadowMode = 'word' | 'sentence';

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

export default function ShadowingScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);

  const sttSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const [mode, setMode] = useState<ShadowMode>('word');
  const [speed, setSpeed] = useState<number>(settings.ttsRate);
  const [runKey, setRunKey] = useState(0);
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [spoken, setSpoken] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const startedAt = useRef(Date.now());

  const deck = useMemo<Word[]>(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter((w) => matchesSelectedLevels(w.level, selected));
    const base = scoped.length >= 8 ? scoped : words;
    const filtered = mode === 'sentence' ? base.filter((w) => w.examples.length > 0) : base;
    return shuffle(filtered).slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, runKey, words.length]);

  const current = deck[idx];
  const targetText = current
    ? (mode === 'sentence' && current.examples[0] ? current.examples[0].de : current.german)
    : '';
  const targetTr = current
    ? (mode === 'sentence' && current.examples[0] ? current.examples[0].tr : meaning(current))
    : '';

  const evalResult = useMemo(() => {
    if (!spoken || !targetText) return null;
    return scorePronunciation(targetText, spoken);
  }, [spoken, targetText]);

  const listen = () => {
    if (!targetText) return;
    speakGerman(targetText, speed, () => toast(t('learn.ttsMissing'), 'err'));
  };

  const toggleMic = () => {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }
    setInterim('');
    setSpoken(null);
    setListening(true);
    stopRef.current = startGermanRecognition({
      onInterim: (txt) => setInterim(txt),
      onResult: (txt) => {
        setListening(false);
        setInterim('');
        setSpoken(txt);
        const res = scorePronunciation(targetText, txt);
        playTone(res.score >= 70 ? 'correct' : 'wrong', settings.soundOn);
      },
      onError: (msg) => {
        setListening(false);
        setInterim('');
        toast(msg, 'err');
      },
      onEnd: () => setListening(false),
    });
  };

  const commitAndNext = (ok: boolean) => {
    if (!current) return;
    review(current.id, ok ? 2 : 1, 'listening', ok);
    if (ok) setCorrect((c) => c + 1);
    else setWrong((w) => w + 1);
    setSpoken(null);
    setInterim('');
    if (idx + 1 >= deck.length) {
      addSession({
        id: uid(),
        mode: 'listening',
        ts: Date.now(),
        total: deck.length,
        correct: correct + (ok ? 1 : 0),
        wrong: wrong + (ok ? 0 : 1),
        hard: 0,
        durationSec: Math.round((Date.now() - startedAt.current) / 1000),
        level: null,
      });
      setDone(true);
      playTone('success', settings.soundOn);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const restart = (nextMode = mode) => {
    startedAt.current = Date.now();
    setMode(nextMode);
    setIdx(0);
    setSpoken(null);
    setInterim('');
    setCorrect(0);
    setWrong(0);
    setDone(false);
    setRunKey((k) => k + 1);
  };

  if (deck.length === 0) {
    return (
      <div className="screen">
        <TopBar title="Sesli Telaffuz & Gölgeleme" icon={<Mic size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <EmptyState icon={<Mic size={28} />} title={t('learn.notEnough')} desc={t('learn.notEnoughDesc')} />
        </div>
      </div>
    );
  }

  if (done) {
    const pct = Math.round((correct / deck.length) * 100);
    return (
      <div className="screen">
        <TopBar title="Sesli Telaffuz & Gölgeleme" icon={<Mic size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <div className="results-hero anim-in">
            <div className="results-emoji">🎙️</div>
            <div className="results-title">Telaffuz Antrenmanı Tamamlandı</div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
              {correct}/{deck.length} net telaffuz (%{pct})
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
            <button className="btn gradient block lg" onClick={() => restart()}>
              <RotateCcw size={16} /> Yeni 10 Kart
            </button>
            <button className="btn outline block" onClick={back}>{t('common.back')}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title="Sesli Telaffuz & Gölgeleme" icon={<Mic size={18} />} onBack={back} />
      <div className="screen-body no-nav">
        <div className="segmented" style={{ marginTop: '0.9rem' }}>
          <button className={mode === 'word' ? 'active' : ''} onClick={() => restart('word')}>Kelime Telaffuzu</button>
          <button className={mode === 'sentence' ? 'active' : ''} onClick={() => restart('sentence')}>Cümle Gölgeleme</button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.7rem' }}>
          <span className="chip">{idx + 1} / {deck.length}</span>
          <div className="seg-inline">
            {[0.75, 0.9, 1.0].map((sp) => (
              <button key={sp} className={speed === sp ? 'active' : ''} onClick={() => setSpeed(sp)}>{sp}x</button>
            ))}
          </div>
        </div>

        {!sttSupported ? (
          <div className="card" style={{ padding: '0.75rem 0.9rem', marginBottom: '0.75rem', background: 'var(--amber-tint)', borderColor: 'var(--amber-border)' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--amber)', lineHeight: 1.45 }}>
              Bu cihaz/tarayıcı canlı mikrofon konuşma tanımayı desteklemiyor. “Dinle & Sesli Tekrar Et” öz değerlendirme modu aktif.
            </div>
          </div>
        ) : null}

        <div className="card quiz-card anim-in" key={`${idx}-${mode}`}>
          <div className="quiz-prompt">{mode === 'word' ? 'DİNLE VE ALMANCA SÖYLE' : 'CÜMLEYİ GÖLGELEYEREK SÖYLE'}</div>
          <div className="quiz-word" style={{ fontSize: mode === 'sentence' ? '1.2rem' : '1.75rem', lineHeight: 1.45 }}>
            {targetText}
          </div>
          <div className="quiz-sub" style={{ marginTop: '0.45rem' }}>{targetTr}</div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.9rem', marginTop: '1.2rem' }}>
            <button className="btn outline" onClick={listen}>
              <Volume2 size={17} /> Önce Dinle
            </button>
            {sttSupported ? (
              <button
                className={`btn gradient mic-btn ${listening ? 'recording' : ''}`}
                onClick={toggleMic}
              >
                {listening ? <><MicOff size={17} /> Dinleniyor…</> : <><Mic size={17} /> Konuş</>}
              </button>
            ) : null}
          </div>

          {interim ? (
            <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.8rem', fontStyle: 'italic' }}>
              “{interim}”
            </div>
          ) : null}

          {evalResult ? (
            <div className="shadowing-result anim-in">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <span className="eyebrow" style={{ margin: 0 }}>TELAFUZ SKORU</span>
                <span className={`chip ${evalResult.score >= 70 ? 'green' : 'rose'}`}>%{evalResult.score} eşleşme</span>
              </div>
              <div className="shadowing-tokens">
                {evalResult.wordResults.map((wr, i) => (
                  <span key={i} className={`shadow-tok ${wr.matched ? 'ok' : 'bad'}`}>{wr.word}</span>
                ))}
              </div>
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.45rem' }}>
                Algılanan: “{spoken}”
              </div>
              <div style={{ display: 'flex', gap: '0.55rem', marginTop: '0.85rem' }}>
                <button className="btn outline" style={{ flex: 1 }} onClick={toggleMic}>
                  <RotateCcw size={14} /> Tekrar Söyle
                </button>
                <button className="btn primary" style={{ flex: 1 }} onClick={() => commitAndNext(evalResult.score >= 70)}>
                  Devam <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.55rem', marginTop: '1.1rem' }}>
              <button className="btn outline" style={{ flex: 1 }} onClick={() => commitAndNext(false)}>
                Tekrar Çalış
              </button>
              <button className="btn primary" style={{ flex: 1 }} onClick={() => commitAndNext(true)}>
                <CheckCircle2 size={15} /> Net Söyledim
              </button>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: '0.8rem 0.95rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <Sparkles size={15} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
          <span className="muted" style={{ fontSize: '0.76rem', lineHeight: 1.45 }}>
            Gölgeleme tekniği: Kaydı dinledikten hemen 1 saniye sonra aynı vurgu ve ritimle yüksek sesle tekrar et.
          </span>
        </div>
      </div>
    </div>
  );
}
