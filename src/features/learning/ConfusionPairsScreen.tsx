import { useMemo, useState } from 'react';
import {
  GitBranch, Volume2, Play, ArrowLeft, CheckCircle2, XCircle, ArrowRight, RotateCcw,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { ConfusionPair, findConfusionPairs } from '../../core/smartMemory';
import { Word, uid } from '../../core/types';
import { ArticleBadge, TopBar, EmptyState } from '../../shared/ui';
import { playTone, speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

interface DrillQuestion {
  target: Word;
  other: Word;
  prompt: string;
  options: Word[];
}

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

export default function ConfusionPairsScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back, push } = useNav();
  const words = useStore((s) => s.words);
  const confusions = useStore((s) => s.confusions);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);

  const pairs = useMemo(() => findConfusionPairs(words, confusions, 24), [words, confusions]);
  const [drillPairs, setDrillPairs] = useState<ConfusionPair[] | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);

  const speak = (text: string) =>
    speakGerman(text, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'));

  const questions = useMemo<DrillQuestion[]>(() => {
    if (!drillPairs || drillPairs.length === 0) return [];
    const list: DrillQuestion[] = [];
    for (const p of drillPairs) {
      list.push({
        target: p.a,
        other: p.b,
        prompt: meaning(p.a),
        options: shuffle([p.a, p.b]),
      });
      list.push({
        target: p.b,
        other: p.a,
        prompt: meaning(p.b),
        options: shuffle([p.a, p.b]),
      });
    }
    return drillPairs.length === 1
      ? [...list, ...list].slice(0, 6)
      : shuffle(list).slice(0, 10);
  }, [drillPairs, meaning]);

  const startDrill = (selected: ConfusionPair[]) => {
    setDrillPairs(selected);
    setQIdx(0);
    setPickedId(null);
    setCorrect(0);
    setWrong(0);
    setDone(false);
  };

  if (drillPairs && questions.length > 0) {
    if (done) {
      const total = correct + wrong;
      const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
      return (
        <div className="screen">
          <TopBar title="Karıştırılan Çiftler Testi" icon={<GitBranch size={18} />} onBack={() => setDrillPairs(null)} />
          <div className="screen-body no-nav">
            <div className="results-hero anim-in">
              <div className="results-emoji">{pct >= 80 ? '🎯' : '💪'}</div>
              <div className="results-title">Kıyaslama Testi Tamamlandı</div>
              <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
                {correct}/{total} doğru (%{pct})
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
              <button className="btn gradient block lg" onClick={() => startDrill(drillPairs)}>
                <RotateCcw size={16} /> Tekrar Test Et
              </button>
              <button className="btn outline block" onClick={() => setDrillPairs(null)}>Çiftlere Dön</button>
            </div>
          </div>
        </div>
      );
    }

    const q = questions[qIdx];
    const isOk = pickedId === q.target.id;

    const pick = (opt: Word) => {
      if (pickedId) return;
      const ok = opt.id === q.target.id;
      setPickedId(opt.id);
      review(q.target.id, ok ? 2 : 0, 'meaning', ok);
      playTone(ok ? 'correct' : 'wrong', settings.soundOn);
      if (ok) setCorrect((c) => c + 1);
      else setWrong((w) => w + 1);
    };

    const next = () => {
      setPickedId(null);
      if (qIdx + 1 >= questions.length) {
        addSession({
          id: uid(),
          mode: 'meaning',
          ts: Date.now(),
          total: questions.length,
          correct: correct,
          wrong: wrong,
          hard: 0,
          durationSec: 60,
          level: null,
        });
        setDone(true);
      } else {
        setQIdx((i) => i + 1);
      }
    };

    return (
      <div className="screen">
        <div className="session-top">
          <button className="topbar-back" onClick={() => setDrillPairs(null)} aria-label={t('common.back')}><ArrowLeft size={20} /></button>
          <div className="session-progress-track">
            <div className="session-progress-fill" style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }} />
          </div>
          <span className="session-count">{qIdx + 1} / {questions.length}</span>
        </div>

        <div className="screen-body no-nav">
          <div className="card quiz-card anim-in" key={qIdx}>
            <div className="quiz-prompt">HANGİ KELİME BU ANLAMA GELİR?</div>
            <div className="quiz-word" style={{ fontSize: '1.35rem', lineHeight: 1.4 }}>{q.prompt}</div>
            <div className="quiz-options">
              {q.options.map((opt) => (
                <button
                  key={opt.id}
                  className={`quiz-option ${pickedId ? (opt.id === q.target.id ? 'correct' : pickedId === opt.id ? 'wrong' : 'dim') : ''}`}
                  onClick={() => pick(opt)}
                >
                  {opt.article ? `${opt.article} ` : ''}{opt.german}
                </button>
              ))}
            </div>

            {pickedId ? (
              <>
                <div className={`quiz-feedback ${isOk ? 'ok' : 'bad'}`}>
                  <div className="quiz-feedback-title">
                    {isOk ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    {isOk ? t('learn.wellDone') : `Doğru: ${q.target.article ? q.target.article + ' ' : ''}${q.target.german}`}
                  </div>
                  <div className="quiz-feedback-body">
                    <strong>{q.target.german}:</strong> {meaning(q.target)}
                    <br />
                    <strong>{q.other.german}:</strong> {meaning(q.other)}
                  </div>
                </div>
                <button className="btn primary block" style={{ marginTop: '0.85rem' }} onClick={next}>
                  {qIdx + 1 >= questions.length ? t('common.finish') : t('common.next')} <ArrowRight size={15} />
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title="Karıştırılan Çiftler" icon={<GitBranch size={18} />} onBack={back} />
      <div className="screen-body no-nav">
        <p className="muted anim-in" style={{ fontSize: '0.82rem', margin: '0.9rem 0 0.75rem', lineHeight: 1.5 }}>
          Zıt ön ekli (aus-/ein-, ab-/an-) veya testlerde karıştırdığın kelime çiftlerini yan yana kıyasla ve test et.
        </p>

        {pairs.length === 0 ? (
          <EmptyState icon={<GitBranch size={28} />} title="Henüz çift bulunamadı" desc="Kelime havuzun büyüdükçe benzer kelime çiftleri burada listelenir." />
        ) : (
          <>
            <button className="btn gradient block lg" style={{ marginBottom: '0.9rem' }} onClick={() => startDrill(pairs.slice(0, 5))}>
              <Play size={16} fill="currentColor" /> En Yakın 5 Çifti Karışık Test Et
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {pairs.map((p) => (
                <div key={p.id} className="card" style={{ padding: '0.9rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
                    <span className={`chip ${p.mistakeCount > 0 ? 'rose' : 'violet'}`}>{p.reason}</span>
                    <button
                      className="btn outline"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.72rem' }}
                      onClick={() => startDrill([p])}
                    >
                      Test Et
                    </button>
                  </div>
                  <div className="confusion-pair-grid">
                    {[p.a, p.b].map((w) => (
                      <div key={w.id} className="confusion-side" onClick={() => push({ name: 'wordDetail', id: w.id })}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.3rem' }}>
                          <ArticleBadge article={w.article} />
                          <button
                            className="icon-btn sm"
                            onClick={(e) => { e.stopPropagation(); speak(w.german); }}
                            aria-label={t('learn.playAudio')}
                          >
                            <Volume2 size={13} />
                          </button>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem', marginTop: '0.3rem' }}>{w.german}</div>
                        <div className="muted" style={{ fontSize: '0.74rem', marginTop: '0.15rem', lineHeight: 1.35 }}>{meaning(w)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
