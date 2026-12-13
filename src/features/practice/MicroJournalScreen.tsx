import { useMemo, useRef, useState } from 'react';
import {
  BookMarked, RefreshCw, CheckCircle2, Sparkles, Volume2, Trash2, AlertTriangle,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { DAY, Word, matchesSelectedLevels, startOfDay, uid } from '../../core/types';
import { AnalysisResult, analyzeGermanText } from '../../core/germanAnalyzer';
import { foldTurkishGerman } from '../../core/searchEngine';
import { speakGerman } from '../../core/audio';
import { TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

function checkWordUsed(w: Word, foldedText: string): boolean {
  const candidates = [
    w.german,
    w.verb?.praesens3,
    w.verb?.praeteritum,
    w.verb?.partizip2,
    w.noun?.plural,
  ].filter((x): x is string => Boolean(x));

  for (const c of candidates) {
    const f = foldTurkishGerman(c).replace(/^(der|die|das)\s+/i, '');
    if (f.length >= 3 && foldedText.includes(f)) return true;
  }
  const base = foldTurkishGerman(w.german);
  if (w.type === 'verb' && base.endsWith('en') && base.length >= 5) {
    const stem = base.slice(0, -2);
    if (foldedText.includes(stem)) return true;
  }
  return false;
}

export default function MicroJournalScreen() {
  const { t, lang } = useI18n();
  const meaning = useMeaning();
  const { back, push } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const journalEntries = useStore((s) => s.journalEntries);
  const saveJournalEntry = useStore((s) => s.saveJournalEntry);
  const deleteJournalEntry = useStore((s) => s.deleteJournalEntry);
  const review = useStore((s) => s.review);

  const [seedOffset, setSeedOffset] = useState(0);
  const [text, setText] = useState('');
  const [lastResult, setLastResult] = useState<AnalysisResult | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const targetWords = useMemo<Word[]>(() => {
    const selected = settings.learnLevels ?? [];
    const scoped = words.filter((w) => matchesSelectedLevels(w.level, selected));
    const base = scoped.length >= 6 ? scoped : words;
    const b12Plus = base.filter((w) => w.level === 'B1.2' || w.level === 'B2' || w.level === 'B1');
    const pool = b12Plus.length >= 6 ? b12Plus : base;
    if (pool.length === 0) return [];
    const daySeed = Math.floor(startOfDay(Date.now()) / DAY) + seedOffset;
    if (seedOffset > 0) return shuffle(pool).slice(0, 3);
    const out: Word[] = [];
    for (let i = 0; i < Math.min(3, pool.length); i++) {
      out.push(pool[(daySeed * 7 + i * 19) % pool.length]);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.length, seedOffset]);

  const foldedText = useMemo(() => foldTurkishGerman(text), [text]);
  const usedIds = useMemo(
    () => targetWords.filter((w) => checkWordUsed(w, foldedText)).map((w) => w.id),
    [targetWords, foldedText],
  );

  const insertChar = (ch: string) => {
    const el = areaRef.current;
    if (!el) { setText((v) => v + ch); return; }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + ch + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    });
  };

  const submit = () => {
    if (!text.trim()) return;
    const res = analyzeGermanText(text, words);
    setLastResult(res);
    const now = Date.now();
    const d = new Date(now);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    saveJournalEntry({
      id: uid(),
      dateKey,
      ts: now,
      text: text.trim(),
      targetWordIds: targetWords.map((w) => w.id),
      usedWordIds: usedIds,
      score: res.score,
      issueCount: res.issues.length,
      estimatedLevel: res.estimatedLevel,
    });
    for (const wid of usedIds) {
      review(wid, 2, 'writing', true);
    }
    toast(`Günlük kaydedildi! (${res.score}/100)`, 'ok');
  };

  const wordMap = useMemo(() => new Map(words.map((w) => [w.id, w])), [words]);
  const locales = { tr: 'tr-TR', de: 'de-DE', en: 'en-US' };

  return (
    <div className="screen">
      <TopBar title="Tek Cümlelik Günlük" icon={<BookMarked size={18} />} onBack={back} />
      <div className="screen-body no-nav">
        <div className="card anim-in" style={{ padding: '0.95rem 1rem', marginTop: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
            <div className="eyebrow" style={{ margin: 0 }}>BUGÜNÜN HEDEF KELİMELERİ</div>
            <button
              className="link-btn"
              style={{ fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              onClick={() => setSeedOffset((s) => s + 1)}
            >
              <RefreshCw size={12} /> Değiştir
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {targetWords.map((w) => {
              const used = usedIds.includes(w.id);
              return (
                <button
                  key={w.id}
                  className={`journal-target ${used ? 'used' : ''}`}
                  onClick={() => push({ name: 'wordDetail', id: w.id })}
                >
                  <CheckCircle2 size={15} style={{ color: used ? 'var(--green)' : 'var(--text-3)', flexShrink: 0 }} />
                  <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>
                    {w.article ? `${w.article} ` : ''}{w.german}
                  </span>
                  <span className="muted" style={{ fontSize: '0.75rem', marginLeft: 'auto', textAlign: 'right' }}>
                    {meaning(w)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card anim-in-1" style={{ padding: '0.95rem 1rem', marginTop: '0.75rem' }}>
          <div className="field-label">1–3 cümle Almanca yaz (hedef kelimelerden en az 1–2 tanesini kullan)</div>
          <textarea
            ref={areaRef}
            className="writing-area"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Heute habe ich auf der Baustelle..."
          />
          <div className="umlaut-row" style={{ justifyContent: 'flex-start', marginBottom: '0.7rem' }}>
            {['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map((c) => (
              <button key={c} type="button" className="umlaut-key" onClick={() => insertChar(c)}>{c}</button>
            ))}
          </div>
          <button className="btn gradient block" disabled={!text.trim()} onClick={submit}>
            <Sparkles size={16} /> Kontrol Et & Günlüğe Kaydet
          </button>
        </div>

        {lastResult ? (
          <div className="card anim-in" style={{ padding: '0.95rem 1rem', marginTop: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="score-badge">{lastResult.score}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                  Tahmini Seviye: {lastResult.estimatedLevel}
                </div>
                <div className="muted" style={{ fontSize: '0.75rem', marginTop: '0.15rem' }}>{lastResult.levelNoteTr}</div>
              </div>
            </div>
            {lastResult.issues.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.75rem' }}>
                {lastResult.issues.map((iss) => (
                  <div key={iss.id} className="card issue-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.74rem', fontWeight: 800, color: 'var(--rose)' }}>
                      <AlertTriangle size={13} /> {iss.categoryLabel}
                    </div>
                    <div className="issue-diff" style={{ marginTop: '0.25rem' }}>
                      <span className="issue-wrong">{iss.excerpt}</span>
                      <span>→</span>
                      <span className="issue-right">{iss.suggestion}</span>
                    </div>
                    <div className="muted" style={{ fontSize: '0.74rem', marginTop: '0.25rem' }}>{iss.explanationTr}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="muted" style={{ fontSize: '0.78rem', marginTop: '0.6rem', color: 'var(--green-text)', fontWeight: 700 }}>
                ✓ Temel gramer kontrolünde hata bulunamadı!
              </div>
            )}
          </div>
        ) : null}

        <div className="section-head">
          <span className="section-title">Günlük Arşivi</span>
          <span className="chip gray">{journalEntries.length}</span>
        </div>
        {journalEntries.length === 0 ? (
          <div className="card" style={{ padding: '1.1rem', textAlign: 'center' }}>
            <p className="muted" style={{ fontSize: '0.82rem' }}>İlk Almanca günlük cümleni yukarıya yazarak başla.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {journalEntries.map((entry) => (
              <div key={entry.id} className="card" style={{ padding: '0.9rem 1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem' }}>
                  <span className="chip gray">
                    {new Date(entry.ts).toLocaleDateString(locales[lang], { day: 'numeric', month: 'short' })}
                  </span>
                  <span className="level-chip">{entry.estimatedLevel}</span>
                  <span className="chip green">%{entry.score}</span>
                  <button
                    className="icon-btn sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => speakGerman(entry.text, settings.ttsRate)}
                    aria-label={t('learn.playAudio')}
                  >
                    <Volume2 size={14} />
                  </button>
                  <button
                    className="icon-btn sm ghost"
                    onClick={() => deleteJournalEntry(entry.id)}
                    aria-label={t('common.delete')}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, lineHeight: 1.5 }}>{entry.text}</div>
                {entry.usedWordIds.length > 0 ? (
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                    {entry.usedWordIds.map((id) => {
                      const w = wordMap.get(id);
                      return w ? <span key={id} className="chip">✓ {w.german}</span> : null;
                    })}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
