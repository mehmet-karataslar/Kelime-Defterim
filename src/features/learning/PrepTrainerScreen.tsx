import { useMemo, useRef, useState } from 'react';
import {
  X, Compass, Volume2, Flame, Trophy, RotateCcw, CheckCircle2, XCircle, ArrowRight,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { Word, matchesSelectedLevels, uid } from '../../core/types';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar, EmptyState } from '../../shared/ui';

const COMMON_PREPS = ['auf', 'für', 'mit', 'über', 'von', 'an', 'nach', 'gegen', 'zu', 'bei', 'in', 'um', 'vor'];

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

function normCase(c: string): 'Akkusativ' | 'Dativ' {
  return c.toLowerCase().includes('dativ') ? 'Dativ' : 'Akkusativ';
}

export default function PrepTrainerScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);
  const recordPersonalBest = useStore((s) => s.recordPersonalBest);
  const prepBest = useStore((s) => s.personalBests.prepBest);

  const [runKey, setRunKey] = useState(0);
  const [idx, setIdx] = useState(0);
  const [pickedPrep, setPickedPrep] = useState<string | null>(null);
  const [pickedCase, setPickedCase] = useState<'Akkusativ' | 'Dativ' | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const startedAt = useRef(Date.now());

  const deck = useMemo<Word[]>(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter(
      (w) => w.verb?.preposition && w.verb?.prepCase && matchesSelectedLevels(w.level, selected),
    );
    const pool = scoped.length >= 6
      ? scoped
      : words.filter((w) => w.verb?.preposition && w.verb?.prepCase);
    return shuffle(pool).slice(0, 12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, words.length]);

  const current = deck[idx];
  const targetPrep = current?.verb?.preposition?.split(/[,\s/]+/)[0] ?? '';
  const targetCase = current?.verb?.prepCase ? normCase(current.verb.prepCase) : 'Akkusativ';

  const prepOptions = useMemo(() => {
    if (!targetPrep) return [];
    const dist = shuffle(COMMON_PREPS.filter((p) => p !== targetPrep)).slice(0, 3);
    return shuffle([targetPrep, ...dist]);
  }, [targetPrep, idx, runKey]);

  const answered = Boolean(pickedPrep && pickedCase);

  const tryEvaluate = (nextPrep: string | null, nextCase: 'Akkusativ' | 'Dativ' | null) => {
    if (!current || !nextPrep || !nextCase) return;
    const ok = nextPrep === targetPrep && nextCase === targetCase;
    review(current.id, ok ? 2 : 0, 'meaning', ok);
    playTone(ok ? 'correct' : 'wrong', settings.soundOn);
    if (ok) { setCorrect((c) => c + 1); setStreak((s) => s + 1); }
    else { setWrong((w) => w + 1); setStreak(0); }
  };

  const advance = () => {
    setPickedPrep(null);
    setPickedCase(null);
    if (idx + 1 >= deck.length) {
      const total = correct + wrong;
      if (total > 0) {
        addSession({
          id: uid(),
          mode: 'meaning',
          ts: Date.now(),
          total,
          correct,
          wrong,
          hard: 0,
          durationSec: Math.round((Date.now() - startedAt.current) / 1000),
          level: null,
        });
      }
      if (recordPersonalBest('prepBest', correct)) setNewBest(true);
      setDone(true);
      playTone('success', settings.soundOn);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const restart = () => {
    startedAt.current = Date.now();
    setIdx(0);
    setPickedPrep(null);
    setPickedCase(null);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    setDone(false);
    setNewBest(false);
    setRunKey((k) => k + 1);
  };

  if (deck.length === 0) {
    return (
      <div className="screen">
        <TopBar title="Edat + Hâl Antrenmanı" icon={<Compass size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <EmptyState icon={<Compass size={28} />} title={t('learn.notEnough')} desc={t('learn.notEnoughDesc')} />
        </div>
      </div>
    );
  }

  if (done) {
    const total = correct + wrong;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return (
      <div className="screen">
        <TopBar title="Edat + Hâl Antrenmanı" icon={<Compass size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <div className="results-hero anim-in">
            <div className="results-emoji">{newBest ? '🏆' : '🧭'}</div>
            <div className="results-title">{newBest ? 'Yeni Edat + Hâl Rekoru!' : 'Antrenman Tamamlandı'}</div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
              {correct}/{total} doğru (%{pct})
            </p>
          </div>
          <div className="results-grid anim-in-1">
            <div className="card result-stat"><div className="n" style={{ color: 'var(--green)' }}>{correct}</div><div className="l">Doğru</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--rose)' }}>{wrong}</div><div className="l">Yanlış</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--primary)' }}>%{pct}</div><div className="l">Başarı</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--amber)' }}>{Math.max(prepBest, correct)}</div><div className="l">Rekor</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.2rem' }}>
            <button className="btn gradient block lg" onClick={restart}>
              <RotateCcw size={16} /> Yeni 12 Fiil
            </button>
            <button className="btn outline block" onClick={back}>{t('common.back')}</button>
          </div>
        </div>
      </div>
    );
  }

  const allOk = answered && pickedPrep === targetPrep && pickedCase === targetCase;
  const ex = current.examples[0];
  const blankedEx = ex && targetPrep
    ? ex.de.replace(new RegExp(`\\b${targetPrep}\\b`, 'i'), '___')
    : null;

  return (
    <div className="screen">
      <div className="session-top">
        <button className="topbar-back" onClick={back} aria-label={t('common.close')}><X size={20} /></button>
        <div className="session-progress-track">
          <div className="session-progress-fill" style={{ width: `${((idx + (answered ? 1 : 0)) / deck.length) * 100}%` }} />
        </div>
        <span className="session-count">{idx + 1} / {deck.length}</span>
      </div>

      <div className="screen-body no-nav">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
          <span className="streak-pill"><Flame size={13} /> {streak} seri</span>
          <span className="chip gray"><Trophy size={12} /> Rekor: {prepBest}</span>
        </div>

        <div className="card quiz-card anim-in" key={idx}>
          <div className="quiz-prompt">VERBEN MIT PRÄPOSITIONEN</div>
          <div className="quiz-word">{current.german}</div>
          <div className="quiz-sub">{meaning(current)}</div>
          {blankedEx ? (
            <div className="flash-example" style={{ marginTop: '0.75rem', textAlign: 'left' }}>
              <div>“{answered ? ex.de : blankedEx}”</div>
              {ex.tr ? <div className="flash-example-tr">{ex.tr}</div> : null}
            </div>
          ) : null}

          <div style={{ marginTop: '0.9rem' }}>
            <div className="muted-3" style={{ fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.4rem' }}>1. Doğru Edat</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {prepOptions.map((p) => {
                const cls = answered
                  ? (p === targetPrep ? 'correct' : pickedPrep === p ? 'wrong' : 'dim')
                  : (pickedPrep === p ? 'sel-soft' : '');
                return (
                  <button
                    key={p}
                    className={`quiz-option ${cls}`}
                    onClick={() => {
                      if (answered) return;
                      setPickedPrep(p);
                      tryEvaluate(p, pickedCase);
                    }}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: '0.9rem' }}>
            <div className="muted-3" style={{ fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.4rem' }}>2. Gerektirdiği Hâl</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {(['Akkusativ', 'Dativ'] as const).map((cs) => {
                const cls = answered
                  ? (cs === targetCase ? 'correct' : pickedCase === cs ? 'wrong' : 'dim')
                  : (pickedCase === cs ? 'sel-soft' : '');
                return (
                  <button
                    key={cs}
                    className={`quiz-option ${cls}`}
                    onClick={() => {
                      if (answered) return;
                      setPickedCase(cs);
                      tryEvaluate(pickedPrep, cs);
                    }}
                  >
                    {cs}
                  </button>
                );
              })}
            </div>
          </div>

          {answered ? (
            <>
              <div className={`quiz-feedback ${allOk ? 'ok' : 'bad'}`}>
                <div className="quiz-feedback-title">
                  {allOk ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                  {current.german} {targetPrep} + {targetCase}
                </div>
                {ex ? (
                  <div className="quiz-feedback-body" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <button className="icon-btn sm" onClick={() => speakGerman(ex.de, settings.ttsRate)}><Volume2 size={13} /></button>
                    <span>{ex.de}</span>
                  </div>
                ) : null}
              </div>
              <button className="btn primary block" style={{ marginTop: '0.85rem' }} onClick={advance}>
                {idx + 1 >= deck.length ? t('common.finish') : t('common.next')} <ArrowRight size={15} />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
