import { useEffect, useMemo, useState } from 'react';
import { Headphones, Volume2, Award, RotateCcw, CheckCircle2, XCircle, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useMeaning } from '../../localization';
import { Word, foldForSearch, uid } from '../../core/types';
import { TopBar } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

interface ClozeQuestion {
  word: Word;
  sentenceDe: string;
  sentenceTr: string;
  maskedDe: string;
  answer: string;
  options: string[];
}

function buildClozeQuestions(words: Word[], count = 10): ClozeQuestion[] {
  const candidates = words.filter((w) => {
    const ex = w.examples[0]?.de;
    if (!ex || w.german.length < 3) return false;
    return ex.toLocaleLowerCase('de-DE').includes(w.german.toLocaleLowerCase('de-DE'));
  });
  const pool = [...candidates].sort(() => Math.random() - 0.5).slice(0, count);
  const allNames = words.map((w) => w.german).filter((g) => g.length >= 3);

  return pool.map((w) => {
    const ex = w.examples[0];
    const re = new RegExp(`(${w.german.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i');
    const match = ex.de.match(re);
    const answer = match ? match[1] : w.german;
    const maskedDe = ex.de.replace(re, '______');

    const distractors = new Set<string>();
    let tries = 0;
    while (distractors.size < 3 && tries < 40) {
      tries += 1;
      const d = allNames[Math.floor(Math.random() * allNames.length)];
      if (d && d.toLocaleLowerCase('de-DE') !== answer.toLocaleLowerCase('de-DE')) {
        distractors.add(d);
      }
    }
    const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
    return {
      word: w,
      sentenceDe: ex.de,
      sentenceTr: ex.tr,
      maskedDe,
      answer,
      options,
    };
  });
}

export default function ClozeListeningScreen() {
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const review = useStore((s) => s.review);
  const addSession = useStore((s) => s.addSession);
  const meaning = useMeaning();

  const [seed, setSeed] = useState(0);
  const [speed, setSpeed] = useState<0.85 | 1 | 1.15>(1);
  const [mode, setMode] = useState<'choice' | 'type'>('choice');
  const [showTr, setShowTr] = useState(false);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const questions = useMemo(() => buildClozeQuestions(words, 10), [words, seed]);
  const cur = questions[idx];

  useEffect(() => {
    if (cur && !done) {
      speakGerman(cur.sentenceDe, speed, () => toast('Almanca ses motoru bulunamadı.', 'err'));
    }
  }, [idx, seed, cur?.sentenceDe, done]);

  const submitAnswer = (ans: string) => {
    if (!cur || picked !== null) return;
    setPicked(ans);
    const ok = foldForSearch(ans) === foldForSearch(cur.answer);
    if (ok) setCorrectCount((c) => c + 1);
    review(cur.word.id, ok ? 2 : 0, 'listening', ok);
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
      addSession({
        id: uid(),
        ts: Date.now(),
        mode: 'listening',
        total: questions.length,
        correct: correctCount,
        wrong: questions.length - correctCount,
        hard: 0,
        durationSec: questions.length * 15,
        level: null,
      });
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setTyped('');
      setShowTr(false);
    }
  };

  const restart = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setPicked(null);
    setTyped('');
    setCorrectCount(0);
    setDone(false);
    setShowTr(false);
  };

  return (
    <div className="screen">
      <TopBar
        title="Cümle İçi Dinleme"
        icon={<Headphones size={19} />}
        onBack={back}
        right={
          <button className="topbar-btn" onClick={() => setShowTr((v) => !v)} aria-label="Türkçe ipucu">
            {showTr ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        }
      />
      <div className="screen-body no-nav">
        {questions.length === 0 ? (
          <div className="card" style={{ padding: '1.5rem', marginTop: '1rem', textAlign: 'center' }}>
            <p className="muted">Örnek cümleli yeterli kelime bulunamadı.</p>
          </div>
        ) : done ? (
          <div className="card podcast-complete anim-in" style={{ marginTop: '1.5rem' }}>
            <div className="podcast-complete-icon"><Award size={44} /></div>
            <h2>Dinleme Turu Bitti!</h2>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>
              {correctCount} / {questions.length}
            </div>
            <p>Kademeli hızda cümle içi boşluk doldurarak kulak alışkanlığını güçlendirdin.</p>
            <div className="podcast-complete-actions">
              <button className="btn primary" onClick={restart}><RotateCcw size={16} /> Yeni Tur Başlat</button>
              <button className="btn outline" onClick={back}>Geri Dön</button>
            </div>
          </div>
        ) : (
          <div className="anim-in" style={{ marginTop: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span className="chip">{idx + 1} / {questions.length}</span>
              <div className="fav-seg">
                {([0.85, 1, 1.15] as const).map((sp) => (
                  <button
                    key={sp}
                    className={speed === sp ? 'active' : ''}
                    onClick={() => { setSpeed(sp); speakGerman(cur.sentenceDe, sp); }}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
              <div className="fav-seg">
                <button className={mode === 'choice' ? 'active' : ''} onClick={() => setMode('choice')}>Şık</button>
                <button className={mode === 'type' ? 'active' : ''} onClick={() => setMode('type')}>Yaz</button>
              </div>
            </div>

            <div className="card" style={{ padding: '1.2rem', textAlign: 'center' }}>
              <button
                className="btn gradient"
                style={{ borderRadius: 999, padding: '0.75rem 1.4rem', marginBottom: '1rem' }}
                onClick={() => speakGerman(cur.sentenceDe, speed)}
              >
                <Volume2 size={20} /> Cümleyi Dinle ({speed}x)
              </button>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, lineHeight: 1.5 }}>
                {picked ? cur.sentenceDe : cur.maskedDe}
              </div>
              {showTr || picked ? (
                <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>
                  {cur.sentenceTr} · <span className="chip gray">{meaning(cur.word)}</span>
                </div>
              ) : null}
            </div>

            {mode === 'choice' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {cur.options.map((opt) => {
                  const isAns = foldForSearch(opt) === foldForSearch(cur.answer);
                  const isPicked = picked === opt;
                  const cls = !picked ? '' : isAns ? 'correct' : isPicked ? 'wrong' : 'dim';
                  return (
                    <button
                      key={opt}
                      className={`card quiz-opt-btn ${cls}`}
                      style={{ textAlign: 'center', fontWeight: 800, padding: '0.9rem 0.5rem' }}
                      disabled={picked !== null}
                      onClick={() => submitAnswer(opt)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <input
                  className="field-input"
                  value={typed}
                  disabled={picked !== null}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && typed.trim() && submitAnswer(typed.trim())}
                  placeholder="Boşluğa gelen kelimeyi yaz…"
                />
                {!picked ? (
                  <button className="btn primary" disabled={!typed.trim()} onClick={() => submitAnswer(typed.trim())}>
                    Kontrol Et
                  </button>
                ) : null}
              </div>
            )}

            {picked !== null ? (
              <div className="card" style={{
                padding: '0.9rem',
                background: foldForSearch(picked) === foldForSearch(cur.answer) ? 'var(--green-tint)' : 'var(--rose-tint)',
                borderColor: foldForSearch(picked) === foldForSearch(cur.answer) ? 'var(--green)' : 'var(--rose)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
                  {foldForSearch(picked) === foldForSearch(cur.answer) ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  {foldForSearch(picked) === foldForSearch(cur.answer) ? 'Doğru!' : `Doğru cevap: ${cur.answer}`}
                </div>
                <button className="btn primary block" style={{ marginTop: '0.65rem' }} onClick={next}>
                  {idx + 1 >= questions.length ? 'Sonucu Gör' : 'Sonraki Cümle →'}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
