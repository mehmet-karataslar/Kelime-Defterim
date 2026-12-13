import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Layers, Flame, Trophy, RotateCcw, ArrowLeft, ArrowUp, ArrowRight, Volume2 } from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { Article, Word, matchesSelectedLevels, uid } from '../../core/types';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar, EmptyState } from '../../shared/ui';

type SwipeMode = 'timed60' | 'streak';

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

export default function ArticleSwipeScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);
  const recordPersonalBest = useStore((s) => s.recordPersonalBest);
  const best60 = useStore((s) => s.personalBests.articleSwipe60);
  const bestStreak = useStore((s) => s.personalBests.articleMaxStreak);

  const [mode, setMode] = useState<SwipeMode | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [secLeft, setSecLeft] = useState(60);
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreakRun, setMaxStreakRun] = useState(0);
  const [flash, setFlash] = useState<null | { ok: boolean; article: Article; word: string; tr: string }>(null);
  const [done, setDone] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const [drag, setDrag] = useState({ x: 0, y: 0, dragging: false });
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const savedRef = useRef(false);

  const nouns = useMemo(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter((w) => w.type === 'noun' && w.article && matchesSelectedLevels(w.level, selected));
    const pool = scoped.length >= 10 ? scoped : words.filter((w) => w.type === 'noun' && w.article);
    return shuffle(pool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, words.length]);

  useEffect(() => {
    if (mode !== 'timed60' || done || nouns.length === 0) return;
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
  }, [mode, done, nouns.length, runKey]);

  useEffect(() => {
    if (done && mode && !savedRef.current) {
      savedRef.current = true;
      const total = correct + wrong;
      if (total > 0) {
        addSession({
          id: uid(),
          mode: 'article',
          ts: Date.now(),
          total,
          correct,
          wrong,
          hard: 0,
          durationSec: mode === 'timed60' ? 60 - secLeft : Math.max(10, total * 2),
          level: null,
        });
      }
      const b1 = mode === 'timed60' && recordPersonalBest('articleSwipe60', correct);
      const b2 = recordPersonalBest('articleMaxStreak', maxStreakRun);
      if (b1 || b2) setNewBest(true);
      playTone('success', settings.soundOn);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const current: Word | undefined = nouns[idx % Math.max(1, nouns.length)];

  const commit = (guess: Article) => {
    if (!current || flash || done || !mode) return;
    const ok = guess === current.article;
    review(current.id, ok ? 2 : 0, 'article', ok);
    playTone(ok ? 'correct' : 'wrong', settings.soundOn);
    try {
      navigator.vibrate?.(ok ? 12 : [25, 25, 25]);
    } catch { /* ignore */ }

    if (ok) {
      const nextStreak = streak + 1;
      setCorrect((c) => c + 1);
      setStreak(nextStreak);
      setMaxStreakRun((m) => Math.max(m, nextStreak));
      setFlash({ ok: true, article: current.article!, word: current.german, tr: meaning(current) });
      setTimeout(() => {
        setFlash(null);
        setDrag({ x: 0, y: 0, dragging: false });
        setIdx((i) => i + 1);
      }, 240);
    } else {
      setWrong((w) => w + 1);
      setStreak(0);
      setFlash({ ok: false, article: current.article!, word: current.german, tr: meaning(current) });
      setTimeout(() => {
        setFlash(null);
        setDrag({ x: 0, y: 0, dragging: false });
        if (mode === 'streak') setDone(true);
        else setIdx((i) => i + 1);
      }, 950);
    }
  };

  useEffect(() => {
    if (!mode || done) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); commit('der'); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); commit('die'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); commit('das'); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, done, current?.id, flash]);

  const startMode = (m: SwipeMode) => {
    savedRef.current = false;
    setMode(m);
    setSecLeft(60);
    setIdx(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    setMaxStreakRun(0);
    setFlash(null);
    setDone(false);
    setNewBest(false);
    setDrag({ x: 0, y: 0, dragging: false });
    setRunKey((k) => k + 1);
  };

  if (nouns.length === 0) {
    return (
      <div className="screen">
        <TopBar title="Artikel Refleksi" icon={<Layers size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <EmptyState icon={<Layers size={28} />} title={t('learn.noNouns')} desc={t('learn.notEnoughDesc')} />
        </div>
      </div>
    );
  }

  if (!mode) {
    return (
      <div className="screen">
        <TopBar title="Artikel Refleksi" icon={<Layers size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <p className="muted anim-in" style={{ fontSize: '0.84rem', margin: '0.9rem 0' }}>
            Kartı sola kaydır <strong style={{ color: settings.articleColors.der }}>der</strong>, yukarı <strong style={{ color: settings.articleColors.die }}>die</strong>, sağa <strong style={{ color: settings.articleColors.das }}>das</strong> — tek elle hızlı artikel refleksi!
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button className="card practice-card anim-in-1" onClick={() => startMode('timed60')}>
              <span className="mode-icon indigo"><Trophy size={20} /></span>
              <div className="practice-card-body">
                <div className="practice-card-title">60 Saniye Rekor Modu</div>
                <div className="practice-card-desc">1 dakikada en yüksek doğru artikel sayısına ulaş · Rekorun: <strong>{best60}</strong></div>
              </div>
            </button>
            <button className="card practice-card anim-in-2" onClick={() => startMode('streak')}>
              <span className="mode-icon rose"><Flame size={20} /></span>
              <div className="practice-card-body">
                <div className="practice-card-title">Hatasız Seri Modu</div>
                <div className="practice-card-desc">Tek hatada biter; kesintisiz en uzun serini kır · Rekorun: <strong>{bestStreak}</strong></div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="screen">
        <TopBar title="Artikel Refleksi" icon={<Layers size={18} />} onBack={() => setMode(null)} />
        <div className="screen-body no-nav">
          <div className="results-hero anim-in">
            <div className="results-emoji">{newBest ? '🏆' : '⚡'}</div>
            <div className="results-title">{newBest ? 'Yeni Kişisel Rekor!' : 'Oturum Tamamlandı'}</div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>
              {mode === 'timed60' ? `60 Sn Skoru: ${correct} doğru` : `Hatasız Seri: ${maxStreakRun}`}
            </p>
          </div>
          <div className="results-grid anim-in-1">
            <div className="card result-stat"><div className="n" style={{ color: 'var(--green)' }}>{correct}</div><div className="l">Doğru</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--rose)' }}>{wrong}</div><div className="l">Yanlış</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--primary)' }}>{maxStreakRun}</div><div className="l">Bu Tur Seri</div></div>
            <div className="card result-stat"><div className="n" style={{ color: 'var(--amber)' }}>{mode === 'timed60' ? Math.max(best60, correct) : Math.max(bestStreak, maxStreakRun)}</div><div className="l">Rekor</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.2rem' }}>
            <button className="btn gradient block lg" onClick={() => startMode(mode)}>
              <RotateCcw size={16} /> Tekrar Oyna
            </button>
            <button className="btn outline block" onClick={() => setMode(null)}>Mod Seçimine Dön</button>
          </div>
        </div>
      </div>
    );
  }

  const intent: Article | null =
    drag.x < -45 && Math.abs(drag.x) > Math.abs(drag.y) ? 'der'
    : drag.x > 45 && Math.abs(drag.x) > Math.abs(drag.y) ? 'das'
    : drag.y < -45 ? 'die'
    : null;

  return (
    <div className="screen">
      <div className="session-top">
        <button className="topbar-back" onClick={() => setMode(null)} aria-label={t('common.close')}><X size={20} /></button>
        <div className="session-progress-track">
          <div
            className="session-progress-fill"
            style={{ width: mode === 'timed60' ? `${(secLeft / 60) * 100}%` : '100%' }}
          />
        </div>
        {mode === 'timed60' ? (
          <span className={`chip ${secLeft <= 10 ? 'rose' : ''}`}>{secLeft} sn</span>
        ) : (
          <span className="streak-pill"><Flame size={13} /> {streak}</span>
        )}
      </div>

      <div className="screen-body no-nav" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.3rem' }}>
          <span className="chip green">{correct} doğru</span>
          <span className="streak-pill"><Flame size={13} /> {streak} seri</span>
          <span className="chip gray">Rekor {mode === 'timed60' ? best60 : bestStreak}</span>
        </div>

        <div className="swipe-stage">
          {current ? (
            <div
              className={`card swipe-card ${flash ? (flash.ok ? 'ok' : 'bad') : ''}`}
              style={{
                transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x * 0.05}deg)`,
                transition: drag.dragging ? 'none' : 'transform 0.22s ease, border-color 0.15s ease',
                borderColor: intent ? settings.articleColors[intent] : undefined,
              }}
              onPointerDown={(e) => {
                if (flash) return;
                pointerStart.current = { x: e.clientX, y: e.clientY };
                setDrag({ x: 0, y: 0, dragging: true });
              }}
              onPointerMove={(e) => {
                if (!pointerStart.current || flash) return;
                setDrag({
                  x: e.clientX - pointerStart.current.x,
                  y: Math.min(30, e.clientY - pointerStart.current.y),
                  dragging: true,
                });
              }}
              onPointerUp={() => {
                if (!pointerStart.current) return;
                pointerStart.current = null;
                if (drag.x < -65 && Math.abs(drag.x) > Math.abs(drag.y)) commit('der');
                else if (drag.x > 65 && Math.abs(drag.x) > Math.abs(drag.y)) commit('das');
                else if (drag.y < -65) commit('die');
                else setDrag({ x: 0, y: 0, dragging: false });
              }}
              onPointerCancel={() => {
                pointerStart.current = null;
                setDrag({ x: 0, y: 0, dragging: false });
              }}
            >
              {intent ? (
                <span className="swipe-stamp" style={{ background: settings.articleColors[intent] }}>
                  {intent}
                </span>
              ) : null}

              <button
                className="icon-btn"
                style={{ position: 'absolute', top: '0.9rem', right: '0.9rem' }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); speakGerman(current.german, settings.ttsRate); }}
                aria-label={t('learn.playAudio')}
              >
                <Volume2 size={16} />
              </button>

              <div className="quiz-prompt">{current.level ?? 'İsim'}</div>
              <div className="swipe-word">{current.german}</div>
              <div className="muted" style={{ fontSize: '0.92rem', fontWeight: 600, marginTop: '0.45rem' }}>
                {meaning(current)}
              </div>

              {flash ? (
                <div
                  className="chip"
                  style={{
                    marginTop: '1rem',
                    background: flash.ok ? 'var(--green-tint)' : 'var(--rose-tint)',
                    color: flash.ok ? 'var(--green-text)' : 'var(--rose-text)',
                  }}
                >
                  {flash.ok ? `✓ ${flash.article} ${flash.word}` : `✗ Doğrusu: ${flash.article} ${flash.word}`}
                </div>
              ) : (
                <div className="muted-3" style={{ fontSize: '0.74rem', marginTop: '1.2rem', fontWeight: 600 }}>
                  ← der · ↑ die · das →
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="swipe-btn-row">
          <button
            className="swipe-thumb-btn"
            style={{ borderColor: settings.articleColors.der, color: settings.articleColors.der }}
            onClick={() => commit('der')}
          >
            <ArrowLeft size={16} /> der
          </button>
          <button
            className="swipe-thumb-btn"
            style={{ borderColor: settings.articleColors.die, color: settings.articleColors.die }}
            onClick={() => commit('die')}
          >
            <ArrowUp size={16} /> die
          </button>
          <button
            className="swipe-thumb-btn"
            style={{ borderColor: settings.articleColors.das, color: settings.articleColors.das }}
            onClick={() => commit('das')}
          >
            das <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
