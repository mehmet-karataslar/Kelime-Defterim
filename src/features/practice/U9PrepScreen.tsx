import { useMemo, useState } from 'react';
import {
  Baby, ClipboardList, MessageCircle, MessagesSquare, BookOpen, Volume2, Eye, EyeOff,
  CheckCircle2, XCircle, ChevronRight, Award, Plus, Heart, Play, Search, X, Sparkles,
  Check, Lightbulb,
} from 'lucide-react';
import {
  U9_CHECKLIST, U9_DIALOGUES, U9_FACTS, U9_PARENT_TIPS, U9_QUESTIONS, U9_STAGES,
  U9Dialogue, U9QuestionCategory, U9VocabRef,
} from '../../data/u9Exam';
import { useNav } from '../../app/navigation';
import { useStore } from '../../core/store';
import { useI18n, useMeaning } from '../../localization';
import { ArticleBadge, StatusDot, TopBar, CheckBox } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { freshSrs } from '../../core/srs';
import { Word, foldForSearch, uid } from '../../core/types';
import { toast } from '../../shared/toastStore';

type U9Tab = 'guide' | 'questions' | 'dialogues' | 'words';

const CHECKLIST_STORAGE_KEY = 'u9-checklist-v1';

function loadChecklist(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export default function U9PrepScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { push, back } = useNav();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const addWord = useStore((s) => s.addWord);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const addSession = useStore((s) => s.addSession);
  const ttsRate = useStore((s) => s.settings.ttsRate);

  const [tab, setTab] = useState<U9Tab>('guide');
  const [showTr, setShowTr] = useState(true);
  const [checklist, setChecklist] = useState<Record<string, boolean>>(loadChecklist);
  const [qCategory, setQCategory] = useState<'all' | U9QuestionCategory>('all');
  const [activeDialogueId, setActiveDialogueId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [savedQuiz, setSavedQuiz] = useState<Record<string, boolean>>({});
  const [wordScope, setWordScope] = useState<'all' | 'child' | 'medical'>('all');
  const [wordQuery, setWordQuery] = useState('');

  const speak = (text: string) =>
    speakGerman(text, ttsRate, () => toast(t('learn.ttsMissing'), 'err'));

  const toggleCheck = (id: string) => {
    setChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch { /* ignore storage quota */ }
      return next;
    });
  };

  const checkedCount = U9_CHECKLIST.filter((c) => checklist[c.id]).length;

  const filteredQuestions = useMemo(
    () => (qCategory === 'all' ? U9_QUESTIONS : U9_QUESTIONS.filter((q) => q.category === qCategory)),
    [qCategory],
  );

  const u9Words = useMemo(() => {
    const colId =
      wordScope === 'child' ? 'col-u9-child'
      : wordScope === 'medical' ? 'col-u9-medical'
      : 'col-u9-all';
    const col = collections.find((c) => c.id === colId);
    const wordMap = new Map(words.map((w) => [w.id, w]));
    let list: Word[] = [];
    if (col && col.wordIds.length > 0) {
      list = col.wordIds.map((id) => wordMap.get(id)).filter((w): w is Word => Boolean(w));
    } else if (wordScope === 'all') {
      list = words.filter((w) => w.tags.includes('u9'));
    }
    const q = wordQuery.trim() ? foldForSearch(wordQuery) : '';
    if (!q) return list;
    return list.filter((w) =>
      foldForSearch([w.article ?? '', w.german, ...w.senses.map((s) => `${s.tr} ${s.en ?? ''}`)].join(' ')).includes(q),
    );
  }, [collections, words, wordScope, wordQuery]);

  const u9TotalCount = useMemo(() => {
    const col = collections.find((c) => c.id === 'col-u9-all');
    if (col && col.wordIds.length > 0) return col.wordIds.length;
    return words.filter((w) => w.tags.includes('u9')).length;
  }, [collections, words]);

  const openOrSaveVocab = (v: U9VocabRef) => {
    const existing = words.find(
      (w) => w.german.toLocaleLowerCase('de-DE') === v.german.toLocaleLowerCase('de-DE') && w.type === v.type,
    );
    if (existing) {
      push({ name: 'wordDetail', id: existing.id });
      return;
    }
    const id = `u9-custom-${uid()}`;
    addWord({
      id,
      german: v.german,
      article: v.article,
      type: v.type,
      level: 'B1',
      senses: [{ id: uid(), tr: v.tr, context: 'U9 Muayenesi' }],
      examples: [],
      synonyms: [],
      antonyms: [],
      related: [],
      tags: ['u9', 'kinderarzt'],
      notes: v.note,
      favorite: false,
      createdAt: Date.now(),
      srs: freshSrs(),
      stats: { reviews: 0, correct: 0, wrong: 0 },
    });
    toast(`"${v.german}" defterine eklendi!`, 'ok');
  };

  const finishQuiz = (d: U9Dialogue) => {
    if (savedQuiz[d.id]) return;
    const total = d.quizzes.length;
    const correct = d.quizzes.filter((q) => answers[q.id] === q.correctIndex).length;
    addSession({
      id: uid(),
      mode: 'sentence',
      ts: Date.now(),
      total,
      correct,
      wrong: total - correct,
      hard: 0,
      durationSec: 120,
      level: d.level,
    });
    setSavedQuiz((p) => ({ ...p, [d.id]: true }));
    toast(`Test kaydedildi! (${correct}/${total} doğru)`, 'ok');
  };

  const startU9Study = () => {
    if (u9Words.length === 0) {
      toast('U9 kelimeleri henüz yüklenmedi.', 'info');
      return;
    }
    const colId =
      wordScope === 'child' ? 'col-u9-child'
      : wordScope === 'medical' ? 'col-u9-medical'
      : 'col-u9-all';
    const hasCol = collections.some((c) => c.id === colId && c.wordIds.length > 0);
    if (hasCol) {
      push({ name: 'sessionSetup', collectionId: colId });
    } else {
      push({ name: 'session', mode: 'flashcard', wordIds: u9Words.slice(0, 20).map((w) => w.id) });
    }
  };

  const activeDialogue: U9Dialogue | undefined = U9_DIALOGUES.find((d) => d.id === activeDialogueId);

  if (tab === 'dialogues' && activeDialogue) {
    const allAnswered = activeDialogue.quizzes.every((q) => answers[q.id] !== undefined);
    const correctCount = activeDialogue.quizzes.filter((q) => answers[q.id] === q.correctIndex).length;

    return (
      <div className="screen">
        <TopBar
          title={activeDialogue.titleTr}
          icon={<Baby size={18} />}
          onBack={() => setActiveDialogueId(null)}
          right={
            <button className="topbar-btn" onClick={() => setShowTr((v) => !v)} aria-label="Türkçe çeviri">
              {showTr ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>
          }
        />
        <div className="screen-body no-nav">
          <div className="card" style={{ padding: '1rem', marginTop: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="level-chip">{activeDialogue.level}</span>
              <span className="chip gray">{activeDialogue.category}</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>{activeDialogue.title}</div>
            <p className="muted" style={{ fontSize: '0.8rem', marginTop: '0.3rem', lineHeight: 1.5 }}>{activeDialogue.summaryTr}</p>
          </div>

          <div className="section-head">
            <span className="section-title">Örnek Diyalog</span>
            <button className="link-btn" onClick={() => setShowTr((v) => !v)}>
              {showTr ? 'Türkçeyi Gizle' : 'Türkçeyi Göster'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {activeDialogue.lines.map((line, i) => {
              const roleCls = line.speaker === 'Kind' ? 'kind' : line.speaker === 'Eltern' ? 'eltern' : 'doctor';
              const chipCls = line.speaker === 'Kind' ? 'green' : line.speaker === 'Eltern' ? 'violet' : '';
              return (
                <div key={i} className={`card dialogue-bubble ${roleCls}`}>
                  <div className="dialogue-head">
                    <span className={`chip ${chipCls}`}>{line.speaker}</span>
                    <button className="icon-btn sm" onClick={() => speak(line.de)} aria-label="Seslendir">
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <div className="dialogue-de">{line.de}</div>
                  {showTr ? <div className="dialogue-tr">{line.tr}</div> : null}
                </div>
              );
            })}
          </div>

          <div className="section-head">
            <span className="section-title">Anahtar Kelimeler</span>
            <span className="chip gray">{activeDialogue.vocab.length} terim</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {activeDialogue.vocab.map((v) => {
              const inNotebook = words.some(
                (w) => w.german.toLocaleLowerCase('de-DE') === v.german.toLocaleLowerCase('de-DE') && w.type === v.type,
              );
              return (
                <div key={v.german} className="card" style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                      {v.article ? <span style={{ color: 'var(--primary)', marginRight: '0.3rem' }}>{v.article}</span> : null}
                      {v.german}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', marginTop: '0.15rem' }}>{v.tr}</div>
                    <div className="muted" style={{ fontSize: '0.75rem', marginTop: '0.2rem' }}>{v.note}</div>
                  </div>
                  <button
                    className="btn outline"
                    style={{ padding: '0.4rem 0.65rem', fontSize: '0.72rem' }}
                    onClick={() => openOrSaveVocab(v)}
                  >
                    {inNotebook ? <><ChevronRight size={13} /> Aç</> : <><Plus size={13} /> Ekle</>}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="section-head">
            <span className="section-title">Anlama & Hazırlık Testi</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {activeDialogue.quizzes.map((q, qi) => {
              const picked = answers[q.id];
              const answered = picked !== undefined;
              return (
                <div key={q.id} className="card" style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.45rem' }}>
                    <span className="chip">{q.kind === 'comprehension' ? 'Diyalog Anlama' : 'U9 Bilgisi'}</span>
                    <span className="muted-3" style={{ fontSize: '0.72rem', fontWeight: 700 }}>Soru {qi + 1}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.7rem', lineHeight: 1.45 }}>{q.question}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {q.options.map((opt, oi) => {
                      const cls = !answered
                        ? ''
                        : oi === q.correctIndex
                        ? 'correct'
                        : picked === oi
                        ? 'wrong'
                        : 'dim';
                      return (
                        <button
                          key={oi}
                          className={`quiz-option ${cls}`}
                          style={{ textAlign: 'left', padding: '0.65rem 0.85rem', fontSize: '0.82rem' }}
                          onClick={() => !answered && setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered ? (
                    <div className="quiz-explain" style={{ marginTop: '0.65rem', fontSize: '0.78rem', display: 'flex', gap: '0.45rem', alignItems: 'flex-start' }}>
                      {picked === q.correctIndex
                        ? <CheckCircle2 size={15} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 2 }} />
                        : <XCircle size={15} style={{ color: 'var(--rose)', flexShrink: 0, marginTop: 2 }} />}
                      <span className="muted">{q.explanationTr}</span>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {allAnswered ? (
            <button
              className="btn gradient block lg"
              style={{ marginTop: '1rem' }}
              disabled={savedQuiz[activeDialogue.id]}
              onClick={() => finishQuiz(activeDialogue)}
            >
              <Award size={17} />
              {savedQuiz[activeDialogue.id]
                ? `İlerlemeye Kaydedildi (${correctCount}/${activeDialogue.quizzes.length})`
                : `Sonucu İlerlemeye Kaydet (${correctCount}/${activeDialogue.quizzes.length})`}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar
        title="U9 Muayenesi Hazırlık"
        icon={<Baby size={18} />}
        onBack={back}
        right={
          <button className="topbar-btn" onClick={() => setShowTr((v) => !v)} aria-label="Türkçe çeviri">
            {showTr ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        }
      />
      <div className="screen-body no-nav">
        <div className="card u9-hero anim-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className="chip green">Almanya · Kinderarzt</span>
            <span className="level-chip">A1 – B2</span>
          </div>
          <div className="u9-hero-title">U9 Çocuk Gelişim & Sağlık Muayenesi</div>
          <p className="muted" style={{ fontSize: '0.8rem', lineHeight: 1.5, marginTop: '0.3rem' }}>
            Okula başlamadan önceki en kapsamlı çocuk muayenesi için doktor soruları, çocuk–doktor diyalogları ve özel kelime paketi.
          </p>
          <div className="u9-facts-grid">
            {U9_FACTS.map((f) => (
              <div key={f.id} className="u9-fact-pill">
                <div className="u9-fact-label">{f.label}</div>
                <div className="u9-fact-val">{f.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="u9-subtabs anim-in-1" role="tablist">
          <button className={tab === 'guide' ? 'active' : ''} onClick={() => setTab('guide')}>
            <ClipboardList size={14} /> Rehber
          </button>
          <button className={tab === 'questions' ? 'active' : ''} onClick={() => setTab('questions')}>
            <MessageCircle size={14} /> Sorular
          </button>
          <button className={tab === 'dialogues' ? 'active' : ''} onClick={() => setTab('dialogues')}>
            <MessagesSquare size={14} /> Diyaloglar
          </button>
          <button className={tab === 'words' ? 'active' : ''} onClick={() => setTab('words')}>
            <BookOpen size={14} /> Kelimeler
          </button>
        </div>

        {tab === 'guide' ? (
          <div className="anim-in-1">
            <div className="section-head">
              <span className="section-title">Muayene Öncesi Hazırlık Listesi</span>
              <span className="chip">{checkedCount}/{U9_CHECKLIST.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {U9_CHECKLIST.map((item) => {
                const done = Boolean(checklist[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`card u9-checklist-item ${done ? 'done' : ''}`}
                    onClick={() => toggleCheck(item.id)}
                  >
                    <CheckBox on={done} />
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div className="u9-check-title">{item.titleTr}</div>
                      <div className="u9-check-de">{item.titleDe}</div>
                      <div className="muted" style={{ fontSize: '0.75rem', marginTop: '0.2rem', lineHeight: 1.4 }}>{item.descTr}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="section-head">
              <span className="section-title">Muayene Aşamaları (6 Adım)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {U9_STAGES.map((st) => (
                <div key={st.id} className="card u9-stage-card">
                  <div className="u9-stage-head">
                    <span className="u9-step-badge">{st.step}</span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{st.titleTr}</div>
                      <div className="muted-3" style={{ fontSize: '0.74rem', fontWeight: 700 }}>{st.titleDe}</div>
                    </div>
                  </div>
                  <p className="muted" style={{ fontSize: '0.78rem', marginTop: '0.45rem', lineHeight: 1.45 }}>{st.summaryTr}</p>
                  <ul className="u9-stage-list">
                    {st.tasksTr.map((task, idx) => (
                      <li key={idx}><Check size={13} /> <span>{task}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="section-head">
              <span className="section-title">Ebeveynler İçin İpuçları</span>
            </div>
            <div className="card" style={{ padding: '0.95rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {U9_PARENT_TIPS.map((tip, i) => (
                <div key={i} className="u9-tip-row">
                  <Sparkles size={15} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'questions' ? (
          <div className="anim-in-1">
            <div className="filter-row" style={{ marginTop: '0.2rem' }}>
              {([
                ['all', `Tümü (${U9_QUESTIONS.length})`],
                ['child_intro', 'Çocuğa Sorular'],
                ['motorik', 'Motorik'],
                ['language_logic', 'Dil & Mantık'],
                ['parent', 'Ebeveyne'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  className={`filter-chip ${qCategory === key ? 'active' : ''}`}
                  onClick={() => setQCategory(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {filteredQuestions.map((q) => (
                <div key={q.id} className="card u9-qa-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span className={`chip ${q.target === 'Kind' ? 'green' : 'violet'}`}>
                      {q.target === 'Kind' ? 'Doktor → Çocuk' : 'Doktor → Ebeveyn'}
                    </span>
                    <button className="icon-btn sm" onClick={() => speak(q.de)} aria-label="Soruyu seslendir">
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <div className="u9-qa-de">{q.de}</div>
                  {showTr ? <div className="u9-qa-tr">{q.tr}</div> : null}

                  <div className="u9-sample-box">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                      <span className="eyebrow" style={{ margin: 0 }}>ÖRNEK CEVAP</span>
                      <button className="icon-btn sm" onClick={() => speak(q.sampleAnswerDe)} aria-label="Cevabı seslendir">
                        <Volume2 size={14} />
                      </button>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: '0.25rem' }}>{q.sampleAnswerDe}</div>
                    {showTr ? <div className="muted" style={{ fontSize: '0.77rem', marginTop: '0.18rem' }}>{q.sampleAnswerTr}</div> : null}
                  </div>

                  <div className="u9-tip-box">
                    <Lightbulb size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{q.tipTr}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'dialogues' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }} className="anim-in-1">
            <p className="muted" style={{ fontSize: '0.82rem', margin: '0.2rem 0' }}>
              Gerçek U9 muayene akışına göre hazırlanmış 5 interaktif doktor–çocuk–ebeveyn diyaloğu, seslendirme ve testler.
            </p>
            {U9_DIALOGUES.map((d) => (
              <button
                key={d.id}
                className="card practice-card"
                onClick={() => { setActiveDialogueId(d.id); setAnswers({}); }}
              >
                <span className="mode-icon green"><MessagesSquare size={18} /></span>
                <div className="practice-card-body">
                  <div className="practice-card-title">
                    {d.title} <span className="level-chip">{d.level}</span>
                  </div>
                  <div className="practice-card-sub">{d.titleTr} · {d.category}</div>
                  <div className="practice-card-desc">{d.summaryTr}</div>
                </div>
                <ChevronRight size={18} className="muted-3" />
              </button>
            ))}
          </div>
        ) : null}

        {tab === 'words' ? (
          <div className="anim-in-1">
            <button className="btn gradient block lg" style={{ marginBottom: '0.85rem' }} onClick={startU9Study}>
              <Play size={17} fill="currentColor" /> U9 Kelimeleriyle Çalış ({u9Words.length})
            </button>

            <div className="search-bar" style={{ marginBottom: '0.7rem' }}>
              <Search size={17} />
              <input
                value={wordQuery}
                onChange={(e) => setWordQuery(e.target.value)}
                placeholder="U9 kelimelerinde ara…"
                aria-label="U9 kelimelerinde ara"
              />
              {wordQuery ? <button className="search-clear" onClick={() => setWordQuery('')}><X size={15} /></button> : null}
            </div>

            <div className="filter-row" style={{ marginTop: 0 }}>
              <button className={`filter-chip ${wordScope === 'all' ? 'active' : ''}`} onClick={() => setWordScope('all')}>
                Tümü ({u9TotalCount})
              </button>
              <button className={`filter-chip ${wordScope === 'child' ? 'active' : ''}`} onClick={() => setWordScope('child')}>
                Çocuk Görevleri
              </button>
              <button className={`filter-chip ${wordScope === 'medical' ? 'active' : ''}`} onClick={() => setWordScope('medical')}>
                Tıbbi & Ebeveyn
              </button>
            </div>

            {u9Words.length === 0 ? (
              <div className="card" style={{ padding: '1.3rem', textAlign: 'center' }}>
                <p className="muted" style={{ fontSize: '0.84rem' }}>
                  {wordQuery ? 'Aramanla eşleşen U9 kelimesi bulunamadı.' : 'U9 kelime paketi yükleniyor…'}
                </p>
              </div>
            ) : (
              <div>
                {u9Words.map((w) => {
                  const accent = w.article ? `var(--${w.article})` : 'transparent';
                  return (
                    <div
                      key={w.id}
                      className="card word-card"
                      style={{ ['--accent' as string]: accent }}
                      role="button"
                      tabIndex={0}
                      onClick={() => push({ name: 'wordDetail', id: w.id })}
                      onKeyDown={(e) => e.key === 'Enter' && push({ name: 'wordDetail', id: w.id })}
                    >
                      <div className="word-main">
                        <div className="word-top">
                          <ArticleBadge article={w.article} />
                          <span className="word-german">{w.german}</span>
                          <StatusDot word={w} />
                        </div>
                        <div className="word-meaning">{meaning(w)}</div>
                        <div className="word-meta">
                          {t(`common.${w.type}`)}
                          {w.level ? <> · <span className="level-chip">{w.level}</span></> : null}
                        </div>
                      </div>
                      <div className="word-actions">
                        <button
                          className="icon-btn sm"
                          onClick={(e) => { e.stopPropagation(); speak(w.german); }}
                          aria-label={t('learn.playAudio')}
                        >
                          <Volume2 size={15} />
                        </button>
                        <button
                          className={`icon-btn sm ${w.favorite ? 'fav' : 'fav-off'}`}
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(w.id); }}
                          aria-label={t('common.favorites')}
                        >
                          <Heart size={15} fill={w.favorite ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
