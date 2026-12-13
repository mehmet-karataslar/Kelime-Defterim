import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Coffee, Volume2, Flame, Trophy, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { ARTICLES, Word, matchesSelectedLevels, uid } from '../../core/types';
import { dueWords, isStruggling } from '../../core/srs';
import { rescueQueue } from '../../core/smartMemory';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar, EmptyState } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

type SprintKind = 'article' | 'meaning' | 'listening';

interface SprintItem {
  word: Word;
  kind: SprintKind;
  options: string[];
  correct: string;
}

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

export default function MicroSprintScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);
  const recordPersonalBest = useStore((s) => s.recordPersonalBest);
  const sprintBest = useStore((s) => s.personalBests.sprintBest);

  const [runKey, setRunKey] = useState(0);
  const [secLeft, setSecLeft] = useState(90);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const [done, setDone] = useState(false);
  const savedRef = useRef(false);

  const deck = useMemo<SprintItem[]>(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter((w) => matchesSelectedLevels(w.level, selected));
    const poolBase = scoped.length >= 10 ? scoped : words;
    if (poolBase.length === 0) return [];

    const now = Date.now();
    const seen = new Set<string>();
    const ordered: Word[] = [];
    const pushUnique = (list: Word[]) => {
      for (const w of list) {
        if (!seen.has(w.id)) {
          seen.add(w.id);
          ordered.push(w);
        }
      }
    };

    pushUnique(shuffle(dueWords(poolBase, now)));
    pushUnique(rescueQueue(poolBase, now, 25));
    pushUnique(shuffle(poolBase.filter(isStruggling)));
    pushUnique(shuffle(poolBase).slice(0, 60));

    return ordered.slice(0, 50).map((w, i): SprintItem => {
      const canArticle = w.type === 'noun' && w.article !== null;
      const mod = i % 5;
      const kind: SprintKind =
        mod === 1 && canArticle ? 'article'
        : mod === 3 ? 'listening'
        : 'meaning';

      if (kind === 'article' && w.article) {
        return { word: w, kind: 'article', options: [...ARTICLES], correct: w.article };
      }
      if (kind === 'listening') {
        const dist = shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.german);
        return { word: w, kind: 'listening', options: shuffle([w.german, ...dist]), correct: w.german };
      }
      const m = meaning(w);
      const dist = shuffle(words.filter((x) => x.id !== w.id && meaning(x) && meaning(x) !== m))
        .slice(0, 3)
        .map((x) => meaning(x));
      return { word: w, kind: 'meaning', options: shuffle([m, ...dist]), correct: m };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, words.length]);

  useEffect(() => {
    if (done || deck.length === 0) return;
    const id = setInterval(() => {
      setSecLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [done, deck.length, runKey]);

  const current = deck[idx];

  useEffect(() => {
    if (!done && current?.kind === 'listening') {
      const tm = setTimeout(() => {
        speakGerman(current.word.german, settings.ttsRate);
      }, 150);
      return () => clearTimeout(tm);
    }
  }, [idx, done, current, settings.ttsRate]);

  useEffect(() => {
    if (done && !savedRef.current) {
      savedRef.current = true;
      const total = correctCount + wrongCount;
      if (total > 0) {
        addSession({
          id: uid(),
          mode: 'meaning',
          ts: Date.now(),
          total,
          correct: correctCount,
          wrong: wrongCount,
          hard: 0,
          durationSec: 90 - secLeft,
          level: null,
        });
      }
      if (recordPersonalBest('sprintBest', correctCount)) {
        setNewBest(true);
      }
      playTone('success', settings.soundOn);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const answer = (opt: string) => {
    if (!current || picked || done) return;
    const ok = opt === current.correct;
    setPicked(opt);
    review(current.word.id, ok ? 2 : 0, current.kind === 'article' ? 'article' : current.kind === 'listening' ? 'listening' : 'meaning', ok);
    playTone(ok ? 'correct' : 'wrong', settings.soundOn);
    if (ok) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setWrongCount((w) => w + 1);
      setStreak(0);
    }
    setTimeout(() => {
      setPicked(null);
      if (idx + 1 >= deck.length) setDone(true);
      else setIdx((i) => i + 1);
    }, ok ? 320 : 850);
  };

  const restart = () => {
    savedRef.current = false;
    setSecLeft(90);
    setIdx(0);
    setPicked(null);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setNewBest(false);
    setDone(false);
    setRunKey((k) => k + 1);
  };

  if (deck.length === 0) {
    return (
      <div className="screen">
        <TopBar title="Kahve Molası (90 sn)" icon={<Coffee size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <EmptyState icon={<Coffee size={28} />} title={t('learn.notEnough')} desc={t('learn.notEnoughDesc')} />
        </div>
      </div>
    );
  }

  if (done) {
    const total = correctCount + wrongCount;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    return (
      <div className="screen">
        <TopBar title="Kahve Molası Bitti" icon={<Coffee size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <div className="results-hero anim-in">
            <div className="results-emoji">{newBest ? '🏆' : '☕'}</div>
            <div className="results-title">{newBest ? 'Yeni Kahve Molası Rekoru!' : 'Harika 90 Saniye!'}</div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
              En iyi skorun: <strong>{Math.max(sprintBest, correctCount)}</strong> doğru
            </p>
          </div>
          <div className="results-grid anim-in-1">
            <div className="card result-stat"><div className="n" style={{ color: 'var(--green)' }}>{correctCount}</div><div className="l">Doğru</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--rose)' }}>{wrongCount}</div><div className="l">Yanlış</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--primary)' }}>%{pct}</div><div className="l">Başarı</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--amber)' }}>{Math.max(sprintBest, correctCount)}</div><div className="l">Rekor</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.2rem' }}>
            <button className="btn gradient block lg" onClick={restart}>
              <RotateCcw size={16} /> Bir 90 Sn Daha
            </button>
            <button className="btn outline block" onClick={back}>{t('common.back')}</button>
          </div>
        </div>
      </div>
    );
  }

  const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const ss = String(secLeft % 60).padStart(2, '0');

  return (
    <div className="screen">
      <div className="session-top">
        <button className="topbar-back" onClick={back} aria-label={t('common.close')}><X size={20} /></button>
        <div className="session-progress-track">
          <div className="session-progress-fill" style={{ width: `${(secLeft / 90) * 100}%` }} />
        </div>
        <span className={`chip ${secLeft <= 15 ? 'rose' : ''}`}>{mm}:{ss}</span>
      </div>

      <div className="screen-body no-nav">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.4rem' }}>
          <span className="chip green"><CheckCircle2 size={13} /> {correctCount}</span>
          <span className="streak-pill"><Flame size={13} /> {streak} seri</span>
          <span className="chip gray"><Trophy size={13} /> {sprintBest}</span>
        </div>

        <div className="card quiz-card anim-in" key={idx}>
          {current.kind === 'article' ? (
            <>
              <div className="quiz-prompt">HIZLI ARTİKEL</div>
              <div className="quiz-word">{current.word.german}</div>
              <div className="quiz-sub">{meaning(current.word)}</div>
              <div className="quiz-options" style={{ flexDirection: 'row' }}>
                {current.options.map((a) => (
                  <button
                    key={a}
                    className={`quiz-option article-opt ${picked ? (a === current.correct ? 'correct' : picked === a ? 'wrong' : 'dim') : ''}`}
                    style={{ flex: 1, color: picked ? undefined : settings.articleColors[a as 'der' | 'die' | 'das'] }}
                    onClick={() => answer(a)}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </>
          ) : current.kind === 'listening' ? (
            <>
              <div className="quiz-prompt">HIZLI DİNLEME</div>
              <button
                className="btn gradient"
                style={{ margin: '0.9rem auto 0.4rem', borderRadius: 999, width: '4rem', height: '4rem', padding: 0 }}
                onClick={() => speakGerman(current.word.german, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'))}
                aria-label={t('learn.playAudio')}
              >
                <Volume2 size={24} />
              </button>
              <div className="quiz-options">
                {current.options.map((opt) => (
                  <button
                    key={opt}
                    className={`quiz-option ${picked ? (opt === current.correct ? 'correct' : picked === opt ? 'wrong' : 'dim') : ''}`}
                    onClick={() => answer(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="quiz-prompt">HIZLI ANLAM</div>
              <div className="quiz-word" style={{ fontSize: '1.65rem' }}>
                {current.word.article ? `${current.word.article} ` : ''}{current.word.german}
              </div>
              <button
                className="icon-btn"
                style={{ margin: '0.2rem auto 0' }}
                onClick={() => speakGerman(current.word.german, settings.ttsRate)}
                aria-label={t('learn.playAudio')}
              >
                <Volume2 size={16} />
              </button>
              <div className="quiz-options">
                {current.options.map((opt) => (
                  <button
                    key={opt}
                    className={`quiz-option ${picked ? (opt === current.correct ? 'correct' : picked === opt ? 'wrong' : 'dim') : ''}`}
                    onClick={() => answer(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}
          {picked && picked !== current.correct ? (
            <div className="quiz-feedback bad">
              <div className="quiz-feedback-title"><XCircle size={15} /> Doğrusu: {current.correct}</div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
