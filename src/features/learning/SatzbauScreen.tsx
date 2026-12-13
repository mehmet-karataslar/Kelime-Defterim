import { useMemo, useRef, useState } from 'react';
import {
  X, Shuffle, Volume2, Lightbulb, RotateCcw, CheckCircle2, XCircle, ArrowRight, Trophy,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { Word, matchesSelectedLevels, uid } from '../../core/types';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar, EmptyState } from '../../shared/ui';

type SatzbauScope = 'all' | 'clause';

interface PuzzleItem {
  word: Word;
  de: string;
  tr: string;
  tokens: string[];
}

const CLAUSE_RE = /\b(weil|dass|obwohl|wenn|damit|bevor|nachdem|ob|während|deshalb|sobald)\b/i;

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

function tokenizeSentence(de: string): string[] {
  return de.trim().split(/\s+/).filter(Boolean);
}

export default function SatzbauScreen() {
  const { t } = useI18n();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);
  const recordPersonalBest = useStore((s) => s.recordPersonalBest);
  const satzbauBest = useStore((s) => s.personalBests.satzbauBest);

  const [scope, setScope] = useState<SatzbauScope>('all');
  const [runKey, setRunKey] = useState(0);
  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [checked, setChecked] = useState<null | { ok: boolean }>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const startedAt = useRef(Date.now());

  const puzzles = useMemo<PuzzleItem[]>(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter((w) => matchesSelectedLevels(w.level, selected));
    const base = scoped.length >= 10 ? scoped : words;
    const candidates: PuzzleItem[] = [];

    for (const w of base) {
      for (const ex of w.examples) {
        const tokens = tokenizeSentence(ex.de);
        if (tokens.length < 5 || tokens.length > 11) continue;
        if (scope === 'clause' && !CLAUSE_RE.test(ex.de)) continue;
        candidates.push({ word: w, de: ex.de, tr: ex.tr, tokens });
      }
    }

    return shuffle(candidates).slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, runKey, words.length]);

  const current = puzzles[idx];

  const shuffledMap = useMemo(() => {
    if (!current) return [];
    return shuffle(current.tokens.map((text, origIdx) => ({ text, origIdx })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, scope, runKey, current?.de]);

  const placeToken = (shufIdx: number) => {
    if (checked) return;
    if (pickedIndices.includes(shufIdx)) return;
    setPickedIndices((p) => [...p, shufIdx]);
  };

  const removePlaced = (pos: number) => {
    if (checked) return;
    setPickedIndices((p) => p.filter((_, i) => i !== pos));
  };

  const hintNext = () => {
    if (!current || checked) return;
    const nextPos = pickedIndices.length;
    if (nextPos >= current.tokens.length) return;
    const neededText = current.tokens[nextPos];
    const availIdx = shuffledMap.findIndex(
      (item, i) => !pickedIndices.includes(i) && item.text === neededText,
    );
    if (availIdx >= 0) {
      setPickedIndices((p) => [...p, availIdx]);
    }
  };

  const checkAnswer = () => {
    if (!current || checked) return;
    const built = pickedIndices.map((i) => shuffledMap[i].text).join(' ');
    const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
    const ok = norm(built) === norm(current.tokens.join(' '));
    setChecked({ ok });
    review(current.word.id, ok ? 2 : 0, 'sentence', ok);
    playTone(ok ? 'correct' : 'wrong', settings.soundOn);
    speakGerman(current.de, settings.ttsRate);
    if (ok) setCorrect((c) => c + 1);
    else setWrong((w) => w + 1);
  };

  const advance = () => {
    setPickedIndices([]);
    setChecked(null);
    if (idx + 1 >= puzzles.length) {
      const total = correct + wrong;
      if (total > 0) {
        addSession({
          id: uid(),
          mode: 'sentence',
          ts: Date.now(),
          total,
          correct,
          wrong,
          hard: 0,
          durationSec: Math.round((Date.now() - startedAt.current) / 1000),
          level: null,
        });
      }
      if (recordPersonalBest('satzbauBest', correct)) setNewBest(true);
      setDone(true);
      playTone('success', settings.soundOn);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const restart = (nextScope = scope) => {
    startedAt.current = Date.now();
    setScope(nextScope);
    setIdx(0);
    setPickedIndices([]);
    setChecked(null);
    setCorrect(0);
    setWrong(0);
    setDone(false);
    setNewBest(false);
    setRunKey((k) => k + 1);
  };

  if (puzzles.length === 0) {
    return (
      <div className="screen">
        <TopBar title="Cümle İnşa (Satzbau)" icon={<Shuffle size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <div className="segmented" style={{ marginTop: '0.9rem' }}>
            <button className={scope === 'all' ? 'active' : ''} onClick={() => restart('all')}>Tüm Cümleler</button>
            <button className={scope === 'clause' ? 'active' : ''} onClick={() => restart('clause')}>Yan Cümle & Bağlaç</button>
          </div>
          <EmptyState icon={<Shuffle size={28} />} title={t('learn.noExamples')} desc={t('learn.notEnoughDesc')} />
        </div>
      </div>
    );
  }

  if (done) {
    const total = correct + wrong;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return (
      <div className="screen">
        <TopBar title="Cümle İnşa (Satzbau)" icon={<Shuffle size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <div className="results-hero anim-in">
            <div className="results-emoji">{newBest ? '🏆' : '🧩'}</div>
            <div className="results-title">{newBest ? 'Yeni Satzbau Rekoru!' : 'Cümle Kurma Tamamlandı'}</div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
              {correct}/{total} doğru (%{pct})
            </p>
          </div>
          <div className="results-grid anim-in-1">
            <div className="card result-stat"><div className="n" style={{ color: 'var(--green)' }}>{correct}</div><div className="l">Doğru</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--rose)' }}>{wrong}</div><div className="l">Yanlış</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--primary)' }}>%{pct}</div><div className="l">Başarı</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--amber)' }}>{Math.max(satzbauBest, correct)}</div><div className="l">Rekor</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.2rem' }}>
            <button className="btn gradient block lg" onClick={() => restart()}>
              <RotateCcw size={16} /> Yeni 10 Cümle
            </button>
            <button className="btn outline block" onClick={back}>{t('common.back')}</button>
          </div>
        </div>
      </div>
    );
  }

  const allPlaced = pickedIndices.length === current.tokens.length;

  return (
    <div className="screen">
      <div className="session-top">
        <button className="topbar-back" onClick={back} aria-label={t('common.close')}><X size={20} /></button>
        <div className="session-progress-track">
          <div className="session-progress-fill" style={{ width: `${((idx + (checked ? 1 : 0)) / puzzles.length) * 100}%` }} />
        </div>
        <span className="session-count">{idx + 1} / {puzzles.length}</span>
      </div>

      <div className="screen-body no-nav">
        <div className="segmented" style={{ marginTop: '0.3rem', marginBottom: '0.7rem' }}>
          <button className={scope === 'all' ? 'active' : ''} onClick={() => restart('all')}>Tüm Cümleler</button>
          <button className={scope === 'clause' ? 'active' : ''} onClick={() => restart('clause')}>Yan Cümle & Bağlaç</button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
          <span className="chip">{current.word.article ? `${current.word.article} ` : ''}{current.word.german}</span>
          <span className="chip gray"><Trophy size={12} /> Rekor: {satzbauBest}</span>
        </div>

        <div className="card" style={{ padding: '1rem', marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span className="quiz-prompt">TÜRKÇESİNDEN ALMANCA CÜMLEYİ KUR</span>
            <button className="icon-btn sm" onClick={() => speakGerman(current.de, settings.ttsRate)} aria-label={t('learn.playAudio')}>
              <Volume2 size={15} />
            </button>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '0.45rem', lineHeight: 1.45 }}>
            {current.tr}
          </div>
        </div>

        <div className="card satzbau-zone">
          {pickedIndices.length === 0 ? (
            <span className="muted-3" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Aşağıdaki kelimelere sırayla dokunarak cümleyi kur…
            </span>
          ) : (
            pickedIndices.map((shufIdx, pos) => {
              const txt = shuffledMap[shufIdx].text;
              const isPosOk = checked ? txt === current.tokens[pos] : undefined;
              return (
                <button
                  key={`${shufIdx}-${pos}`}
                  className={`token-chip placed ${checked ? (isPosOk ? 'ok' : 'bad') : ''}`}
                  onClick={() => removePlaced(pos)}
                >
                  {txt}
                </button>
              );
            })
          )}
        </div>

        <div className="satzbau-pool">
          {shuffledMap.map((item, i) => {
            const used = pickedIndices.includes(i);
            return (
              <button
                key={`${item.origIdx}-${i}`}
                className={`token-chip ${used ? 'used' : ''}`}
                disabled={used || Boolean(checked)}
                onClick={() => placeToken(i)}
              >
                {item.text}
              </button>
            );
          })}
        </div>

        {!checked ? (
          <div style={{ display: 'flex', gap: '0.55rem', marginTop: '1rem' }}>
            <button className="btn outline" onClick={() => setPickedIndices([])} disabled={pickedIndices.length === 0}>
              Temizle
            </button>
            <button className="btn outline" onClick={hintNext} disabled={allPlaced}>
              <Lightbulb size={15} /> İpucu
            </button>
            <button className="btn gradient" style={{ flex: 1 }} disabled={!allPlaced} onClick={checkAnswer}>
              {t('common.check')}
            </button>
          </div>
        ) : (
          <>
            <div className={`quiz-feedback ${checked.ok ? 'ok' : 'bad'}`}>
              <div className="quiz-feedback-title">
                {checked.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {checked.ok ? t('learn.wellDone') : t('learn.notQuite')}
              </div>
              <div className="quiz-feedback-body">
                <strong>Doğru cümle:</strong> {current.de}
              </div>
            </div>
            <button className="btn primary block" style={{ marginTop: '0.85rem' }} onClick={advance}>
              {idx + 1 >= puzzles.length ? t('common.finish') : t('common.next')} <ArrowRight size={15} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
