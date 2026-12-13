import { useMemo, useRef, useState } from 'react';
import {
  X, Swords, Volume2, Flame, Trophy, RotateCcw, CheckCircle2, XCircle, ArrowRight,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { Word, matchesSelectedLevels, uid } from '../../core/types';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar, EmptyState } from '../../shared/ui';

type DuelMode = 'perfekt' | 'praeteritum';

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

function buildPartizipDistractors(target: Word, pool: Word[]): string[] {
  const correct = target.verb?.partizip2 ?? '';
  const variants = new Set<string>();
  if (correct.startsWith('ge')) variants.add(correct.slice(2));
  else variants.add(`ge${correct}`);
  if (correct.endsWith('t')) variants.add(`${correct.slice(0, -1)}en`);
  else if (correct.endsWith('en')) variants.add(`${correct.slice(0, -2)}t`);

  const others = shuffle(pool.filter((w) => w.id !== target.id && w.verb?.partizip2 && w.verb.partizip2 !== correct))
    .map((w) => w.verb!.partizip2!)
    .slice(0, 6);

  const combined = shuffle(
    [...variants, ...others].filter((v) => v && v !== correct),
  );
  return shuffle([correct, ...combined.slice(0, 3)]);
}

function buildPraeteritumDistractors(target: Word, pool: Word[]): string[] {
  const correct = target.verb?.praeteritum ?? '';
  const variants = new Set<string>();
  if (correct.endsWith('te')) variants.add(correct.slice(0, -2));
  else variants.add(`${correct}te`);

  const others = shuffle(pool.filter((w) => w.id !== target.id && w.verb?.praeteritum && w.verb.praeteritum !== correct))
    .map((w) => w.verb!.praeteritum!)
    .slice(0, 6);

  const combined = shuffle(
    [...variants, ...others].filter((v) => v && v !== correct),
  );
  return shuffle([correct, ...combined.slice(0, 3)]);
}

export default function VerbDuelScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);
  const recordPersonalBest = useStore((s) => s.recordPersonalBest);
  const verbDuelBest = useStore((s) => s.personalBests.verbDuelBest);

  const [mode, setMode] = useState<DuelMode>('perfekt');
  const [runKey, setRunKey] = useState(0);
  const [idx, setIdx] = useState(0);
  const [pickedAux, setPickedAux] = useState<'haben' | 'sein' | null>(null);
  const [pickedForm, setPickedForm] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const startedAt = useRef(Date.now());

  const verbsPool = useMemo(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter(
      (w) => w.type === 'verb' && w.verb?.partizip2 && w.verb?.praeteritum && matchesSelectedLevels(w.level, selected),
    );
    const pool = scoped.length >= 10
      ? scoped
      : words.filter((w) => w.type === 'verb' && w.verb?.partizip2 && w.verb?.praeteritum);
    return shuffle(pool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, words.length]);

  const deck = useMemo(() => verbsPool.slice(0, 12), [verbsPool]);
  const current = deck[idx];

  const formOptions = useMemo(() => {
    if (!current) return [];
    return mode === 'perfekt'
      ? buildPartizipDistractors(current, verbsPool)
      : buildPraeteritumDistractors(current, verbsPool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, mode, runKey, current?.id]);

  const answered = mode === 'perfekt' ? Boolean(pickedAux && pickedForm) : Boolean(pickedForm);

  const evaluateIfComplete = (nextAux: 'haben' | 'sein' | null, nextForm: string | null) => {
    if (!current) return;
    if (mode === 'perfekt') {
      if (!nextAux || !nextForm) return;
      const ok = nextAux === (current.verb?.auxiliary ?? 'haben') && nextForm === current.verb?.partizip2;
      review(current.id, ok ? 2 : 0, 'meaning', ok);
      playTone(ok ? 'correct' : 'wrong', settings.soundOn);
      if (ok) { setCorrect((c) => c + 1); setStreak((s) => s + 1); }
      else { setWrong((w) => w + 1); setStreak(0); }
    } else if (nextForm) {
      const ok = nextForm === current.verb?.praeteritum;
      review(current.id, ok ? 2 : 0, 'meaning', ok);
      playTone(ok ? 'correct' : 'wrong', settings.soundOn);
      if (ok) { setCorrect((c) => c + 1); setStreak((s) => s + 1); }
      else { setWrong((w) => w + 1); setStreak(0); }
    }
  };

  const advance = () => {
    setPickedAux(null);
    setPickedForm(null);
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
      if (recordPersonalBest('verbDuelBest', correct)) setNewBest(true);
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
    setPickedAux(null);
    setPickedForm(null);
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
        <TopBar title="Fiil Düellosu" icon={<Swords size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <EmptyState icon={<Swords size={28} />} title={t('learn.notEnough')} desc={t('learn.notEnoughDesc')} />
        </div>
      </div>
    );
  }

  if (done) {
    const total = correct + wrong;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return (
      <div className="screen">
        <TopBar title="Fiil Düellosu" icon={<Swords size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <div className="results-hero anim-in">
            <div className="results-emoji">{newBest ? '🏆' : '⚔️'}</div>
            <div className="results-title">{newBest ? 'Yeni Fiil Düellosu Rekoru!' : 'Düello Tamamlandı'}</div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
              {correct}/{total} doğru (%{pct})
            </p>
          </div>
          <div className="results-grid anim-in-1">
            <div className="card result-stat"><div className="n" style={{ color: 'var(--green)' }}>{correct}</div><div className="l">Doğru</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--rose)' }}>{wrong}</div><div className="l">Yanlış</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--primary)' }}>%{pct}</div><div className="l">Başarı</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--amber)' }}>{Math.max(verbDuelBest, correct)}</div><div className="l">Rekor</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.2rem' }}>
            <button className="btn gradient block lg" onClick={() => restart()}>
              <RotateCcw size={16} /> Yeni 12 Fiil
            </button>
            <button className="btn outline block" onClick={back}>{t('common.back')}</button>
          </div>
        </div>
      </div>
    );
  }

  const targetAux = current.verb?.auxiliary ?? 'haben';
  const targetForm = mode === 'perfekt' ? current.verb?.partizip2 ?? '' : current.verb?.praeteritum ?? '';
  const allOk = answered && pickedForm === targetForm && (mode === 'praeteritum' || pickedAux === targetAux);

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
        <div className="segmented" style={{ marginTop: '0.3rem', marginBottom: '0.7rem' }}>
          <button className={mode === 'perfekt' ? 'active' : ''} onClick={() => restart('perfekt')}>Perfekt (haben/sein)</button>
          <button className={mode === 'praeteritum' ? 'active' : ''} onClick={() => restart('praeteritum')}>Präteritum</button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
          <span className="streak-pill"><Flame size={13} /> {streak} seri</span>
          <span className="chip gray"><Trophy size={12} /> Rekor: {verbDuelBest}</span>
        </div>

        <div className="card quiz-card anim-in" key={`${idx}-${mode}`}>
          <div className="quiz-prompt">
            {mode === 'perfekt' ? 'YARDIMCI FİİL + PARTİZİP II SEÇ' : 'DOĞRU PRÄTERİTUM BİÇİMİNİ SEÇ'}
          </div>
          <div className="quiz-word">{current.german}</div>
          <div className="quiz-sub">{meaning(current)}</div>
          <button
            className="icon-btn"
            style={{ margin: '0.5rem auto 0' }}
            onClick={() => speakGerman(current.german, settings.ttsRate)}
            aria-label={t('learn.playAudio')}
          >
            <Volume2 size={16} />
          </button>

          {mode === 'perfekt' ? (
            <div style={{ marginTop: '0.9rem' }}>
              <div className="muted-3" style={{ fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.4rem' }}>1. Yardımcı Fiil</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                {(['haben', 'sein'] as const).map((aux) => {
                  const cls = answered
                    ? (aux === targetAux ? 'correct' : pickedAux === aux ? 'wrong' : 'dim')
                    : (pickedAux === aux ? 'sel-soft' : '');
                  return (
                    <button
                      key={aux}
                      className={`quiz-option ${cls}`}
                      onClick={() => {
                        if (answered) return;
                        setPickedAux(aux);
                        evaluateIfComplete(aux, pickedForm);
                      }}
                    >
                      {aux === 'haben' ? 'hat (haben)' : 'ist (sein)'}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div style={{ marginTop: '0.9rem' }}>
            <div className="muted-3" style={{ fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.4rem' }}>
              {mode === 'perfekt' ? '2. Partizip II' : 'Präteritum (er/sie/es)'}
            </div>
            <div className="quiz-options" style={{ marginTop: 0 }}>
              {formOptions.map((opt) => {
                const cls = answered
                  ? (opt === targetForm ? 'correct' : pickedForm === opt ? 'wrong' : 'dim')
                  : (pickedForm === opt ? 'sel-soft' : '');
                return (
                  <button
                    key={opt}
                    className={`quiz-option ${cls}`}
                    onClick={() => {
                      if (answered) return;
                      setPickedForm(opt);
                      evaluateIfComplete(pickedAux, opt);
                    }}
                  >
                    {opt}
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
                  {allOk ? t('learn.wellDone') : `Doğru: ${targetAux === 'sein' ? 'ist' : 'hat'} ${current.verb?.partizip2}`}
                </div>
                <div className="quiz-feedback-body">
                  {current.verb?.praesens3} · {current.verb?.praeteritum} · {targetAux === 'sein' ? 'ist' : 'hat'} {current.verb?.partizip2}
                  {current.examples[0] ? <><br />“{current.examples[0].de}”</> : null}
                </div>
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
