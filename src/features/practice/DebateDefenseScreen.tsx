import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Scale, ShieldCheck, MessageSquareQuote, MessagesSquare, Swords, BookOpen,
  Volume2, Square, Play, Eye, EyeOff, CheckCircle2, XCircle, ChevronRight,
  Heart, Plus, Search, X, Award, RotateCcw, Headphones, Sparkles, AlertTriangle,
} from 'lucide-react';
import {
  DEFENSE_STEPS,
  GERMAN_DEBATE_RULES,
  KEY_PHRASES,
  DEBATE_DIALOGUES,
  REHEARSAL_CASES,
  PHRASE_CATEGORIES,
  PhraseCategory,
  DebateDialogue,
  DebateVocabRef,
  RehearsalCase,
  RehearsalChoice,
} from '../../data/debateDefense';
import { useNav } from '../../app/navigation';
import { useStore } from '../../core/store';
import { useMeaning } from '../../localization';
import { ArticleBadge, StatusDot, TopBar } from '../../shared/ui';
import { speakGerman, speakUtterance, stopAllSpeech } from '../../core/audio';
import { freshSrs } from '../../core/srs';
import { Level, Word, foldForSearch, uid } from '../../core/types';
import { toast } from '../../shared/toastStore';
import { startPodcast } from '../favorites/podcastEngine';

type SubTab = 'guide' | 'phrases' | 'dialogues' | 'rehearsal' | 'words';

interface ThreadEntry {
  stageLabel: string;
  opponentName: string;
  opponentDe: string;
  opponentTr: string;
  choiceDe: string;
  choiceTr: string;
  quality: RehearsalChoice['quality'];
  replyDe: string;
  replyTr: string;
}

export default function DebateDefenseScreen() {
  const { push, back } = useNav();
  const meaning = useMeaning();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const addWord = useStore((s) => s.addWord);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const addSession = useStore((s) => s.addSession);
  const ttsRate = useStore((s) => s.settings.ttsRate);

  const [tab, setTab] = useState<SubTab>('guide');
  const [showTr, setShowTr] = useState(true);

  // Phrases state
  const [phraseCat, setPhraseCat] = useState<'all' | PhraseCategory>('all');
  const [phraseQuery, setPhraseQuery] = useState('');

  // Dialogue state
  const [activeDiaId, setActiveDiaId] = useState<string | null>(null);
  const [playingLineIdx, setPlayingLineIdx] = useState<number>(-1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const autoAbortRef = useRef<AbortController | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [savedQuiz, setSavedQuiz] = useState<Record<string, boolean>>({});

  // Rehearsal state
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedChoiceId, setPickedChoiceId] = useState<string | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [bestCount, setBestCount] = useState(0);
  const [rehearsalDone, setRehearsalDone] = useState(false);
  const [chatHistory, setChatHistory] = useState<ThreadEntry[]>([]);
  const [showThread, setShowThread] = useState(true);
  const replyEndRef = useRef<HTMLDivElement | null>(null);

  // Words state
  const [wordScope, setWordScope] = useState<'all' | 'opinion' | 'everyday' | 'defense'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'A2' | 'B1.1' | 'B1.2' | 'B2'>('all');
  const [wordQuery, setWordQuery] = useState('');

  const stopDialogueAudio = () => {
    if (autoAbortRef.current) {
      autoAbortRef.current.abort();
      autoAbortRef.current = null;
    }
    setIsAutoPlaying(false);
    setPlayingLineIdx(-1);
    void stopAllSpeech();
  };

  useEffect(() => {
    return () => {
      if (autoAbortRef.current) autoAbortRef.current.abort();
      void stopAllSpeech();
    };
  }, []);

  useEffect(() => {
    if (pickedChoiceId && replyEndRef.current) {
      replyEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [pickedChoiceId]);

  const speak = (text: string) =>
    speakGerman(text, ttsRate, () => toast('Almanca ses motoru bulunamadı.', 'err'));

  const playFullDialogue = async (dia: DebateDialogue) => {
    if (isAutoPlaying) {
      stopDialogueAudio();
      return;
    }
    stopDialogueAudio();
    const ctrl = new AbortController();
    autoAbortRef.current = ctrl;
    setIsAutoPlaying(true);

    try {
      for (let i = 0; i < dia.lines.length; i++) {
        if (ctrl.signal.aborted) break;
        setPlayingLineIdx(i);
        await speakUtterance({
          text: dia.lines[i].de,
          lang: 'de-DE',
          rate: dia.lines[i].role === 'self' ? Math.max(0.75, ttsRate - 0.04) : ttsRate,
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted) break;
        await new Promise((r) => {
          const t = setTimeout(r, 450);
          ctrl.signal.addEventListener('abort', () => { clearTimeout(t); r(null); }, { once: true });
        });
      }
    } finally {
      if (!ctrl.signal.aborted) {
        setIsAutoPlaying(false);
        setPlayingLineIdx(-1);
      }
    }
  };

  const openOrSaveVocab = (v: DebateVocabRef) => {
    const existing = words.find(
      (w) => w.german.toLocaleLowerCase('de-DE') === v.german.toLocaleLowerCase('de-DE'),
    );
    if (existing) {
      push({ name: 'wordDetail', id: existing.id });
      return;
    }
    const newId = uid();
    const w: Word = {
      id: newId,
      german: v.german,
      article: v.type === 'noun' ? (v.article ?? null) : null,
      type: v.type,
      level: 'B2',
      senses: [{ id: uid(), tr: v.tr }],
      examples: [],
      synonyms: [],
      antonyms: [],
      related: [],
      tags: ['debate', 'savunma'],
      favorite: false,
      createdAt: Date.now(),
      srs: freshSrs(),
      stats: { reviews: 0, correct: 0, wrong: 0 },
    };
    addWord(w);
    toast(`"${v.german}" deftere eklendi.`, 'ok');
  };

  const savePhraseAsWord = (de: string, tr: string, level: Level) => {
    const existing = words.find(
      (w) => w.german.toLocaleLowerCase('de-DE') === de.toLocaleLowerCase('de-DE'),
    );
    if (existing) {
      if (!existing.favorite) toggleFavorite(existing.id);
      toast('Favorilere eklendi.', 'ok');
      return;
    }
    addWord({
      id: uid(),
      german: de,
      article: null,
      type: 'phrase',
      level,
      senses: [{ id: uid(), tr }],
      examples: [],
      synonyms: [],
      antonyms: [],
      related: [],
      tags: ['debate', 'savunma', 'redemittel'],
      favorite: true,
      createdAt: Date.now(),
      srs: freshSrs(),
      stats: { reviews: 0, correct: 0, wrong: 0 },
    });
    toast('Kalıp deftere ve favorilere eklendi.', 'ok');
  };

  const filteredPhrases = useMemo(() => {
    const base = phraseCat === 'all' ? KEY_PHRASES : KEY_PHRASES.filter((p) => p.category === phraseCat);
    const q = phraseQuery.trim() ? foldForSearch(phraseQuery) : '';
    if (!q) return base;
    return base.filter((p) => foldForSearch(`${p.de} ${p.tr} ${p.tip} ${p.tone}`).includes(q));
  }, [phraseCat, phraseQuery]);

  const scopeCounts = useMemo(() => {
    const countOf = (id: string) => collections.find((c) => c.id === id)?.wordIds.length ?? 0;
    const all = countOf('col-debate-all') || words.filter((w) => w.tags.includes('debate')).length;
    return {
      all,
      opinion: countOf('col-debate-opinion'),
      everyday: countOf('col-debate-everyday'),
      defense: countOf('col-debate-defense'),
    };
  }, [collections, words]);

  const debateWords = useMemo(() => {
    const colId =
      wordScope === 'opinion' ? 'col-debate-opinion'
      : wordScope === 'everyday' ? 'col-debate-everyday'
      : wordScope === 'defense' ? 'col-debate-defense'
      : 'col-debate-all';
    const col = collections.find((c) => c.id === colId);
    const wordMap = new Map(words.map((w) => [w.id, w]));
    let list: Word[] = [];
    if (col && col.wordIds.length > 0) {
      list = col.wordIds.map((id) => wordMap.get(id)).filter((w): w is Word => Boolean(w));
    } else if (wordScope === 'all') {
      list = words.filter((w) => w.tags.includes('debate'));
    }
    if (levelFilter !== 'all') {
      list = list.filter((w) => w.level === levelFilter);
    }
    const q = wordQuery.trim() ? foldForSearch(wordQuery) : '';
    if (!q) return list;
    return list.filter((w) =>
      foldForSearch([w.article ?? '', w.german, ...w.senses.map((s) => `${s.tr} ${s.en ?? ''}`)].join(' ')).includes(q),
    );
  }, [collections, words, wordScope, levelFilter, wordQuery]);

  const activeDia = activeDiaId ? DEBATE_DIALOGUES.find((d) => d.id === activeDiaId) ?? null : null;
  const activeCase: RehearsalCase | null = activeCaseId
    ? REHEARSAL_CASES.find((c) => c.id === activeCaseId) ?? null
    : null;

  const startRehearsal = (c: RehearsalCase) => {
    stopDialogueAudio();
    setActiveCaseId(c.id);
    setRoundIdx(0);
    setPickedChoiceId(null);
    setTotalScore(0);
    setBestCount(0);
    setRehearsalDone(false);
    setChatHistory([]);
    setShowThread(true);
    speak(c.rounds[0].opponentDe);
  };

  const handleBack = () => {
    stopDialogueAudio();
    if (activeDiaId) { setActiveDiaId(null); return; }
    if (activeCaseId) { setActiveCaseId(null); return; }
    back();
  };

  return (
    <div className="screen">
      <TopBar
        title="Tartışma & Savunma"
        icon={<Scale size={19} />}
        onBack={handleBack}
        right={
          <button
            className="topbar-btn"
            onClick={() => setShowTr((v) => !v)}
            aria-label={showTr ? 'Türkçeyi gizle' : 'Türkçeyi göster'}
          >
            {showTr ? <Eye size={17} /> : <EyeOff size={17} />}
          </button>
        }
      />

      <div className="screen-body">
        {!activeDia && !activeCase ? (
          <div className="debate-tabs anim-in">
            {([
              { id: 'guide', label: 'Rehber', icon: ShieldCheck },
              { id: 'phrases', label: 'Kalıplar', icon: MessageSquareQuote },
              { id: 'dialogues', label: 'Diyaloglar', icon: MessagesSquare },
              { id: 'rehearsal', label: 'Prova', icon: Swords },
              { id: 'words', label: 'Kelimeler', icon: BookOpen },
            ] as const).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`debate-tab-btn ${tab === item.id ? 'active' : ''}`}
                  onClick={() => { stopDialogueAudio(); setTab(item.id); }}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* ==================== 1. GUIDE TAB ==================== */}
        {tab === 'guide' && !activeDia && !activeCase ? (
          <div className="anim-in-1">
            <div className="debate-hero">
              <div className="debate-hero-eyebrow">
                <Scale size={13} /> A2 – B2 · GÜNLÜK & RESMÎ ALMANCA
              </div>
              <div className="debate-hero-title">Sakin, Net & Güçlü Savunma</div>
              <div className="debate-hero-sub">
                Siyasetten doktora, iş yerinden ev sahibine, tüketici hakkından avukat ve mahkemeye kadar
                günlük hayatta kendini savunma adımları, Almanca kuralları ve canlı prova stüdyosu.
              </div>
              <div className="debate-hero-stats">
                <span>6 Altın Adım</span>
                <span>{KEY_PHRASES.length} Kalıp</span>
                <span>{DEBATE_DIALOGUES.length} Diyalog</span>
                <span>{REHEARSAL_CASES.length} Prova</span>
                <span>{scopeCounts.all} Kelime</span>
              </div>
              <button className="btn white" style={{ width: '100%', marginTop: '0.85rem' }} onClick={() => setTab('rehearsal')}>
                <Swords size={16} /> Canlı Savunma Provasına Başla
              </button>
            </div>

            <div className="section-head"><span className="section-title">6 Altın Savunma Adımı</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {DEFENSE_STEPS.map((st) => (
                <div key={st.num} className="card debate-step-card">
                  <div className="debate-step-head">
                    <span className="debate-step-num">{st.num}</span>
                    <div style={{ flex: 1 }}>
                      <div className="debate-step-title">{st.title}</div>
                      <div className="debate-step-goal">{st.goal}</div>
                    </div>
                  </div>
                  <div className="debate-anchor-box">
                    <div style={{ flex: 1 }}>
                      <div className="debate-anchor-de">{st.anchorDe}</div>
                      {showTr ? <div className="debate-anchor-tr">{st.anchorTr}</div> : null}
                    </div>
                    <button className="icon-btn sm" onClick={() => speak(st.anchorDe)} aria-label="Dinle">
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <div className="debate-step-advice">{st.adviceTr}</div>
                </div>
              ))}
            </div>

            <div className="section-head"><span className="section-title">Almanca Tartışma & Savunma Kuralları</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {GERMAN_DEBATE_RULES.map((rule) => (
                <div key={rule.id} className="card debate-rule-card">
                  <div className="debate-rule-head">
                    <span className="debate-rule-title">{rule.title}</span>
                    <span className="chip">{rule.tag}</span>
                  </div>
                  <div className="compare-box dont">
                    <div className="compare-label"><XCircle size={13} /> Kaçın</div>
                    <div className="compare-de">{rule.dontDe}</div>
                    {showTr ? <div className="compare-tr">{rule.dontTr}</div> : null}
                  </div>
                  <div className="compare-box do">
                    <div className="compare-label"><CheckCircle2 size={13} /> Kullan</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div className="compare-de" style={{ flex: 1 }}>{rule.doDe}</div>
                      <button className="icon-btn sm" onClick={() => speak(rule.doDe)} aria-label="Dinle">
                        <Volume2 size={14} />
                      </button>
                    </div>
                    {showTr ? <div className="compare-tr">{rule.doTr}</div> : null}
                  </div>
                  <div className="debate-rule-why">{rule.whyTr}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ==================== 2. PHRASES TAB (90) ==================== */}
        {tab === 'phrases' && !activeDia && !activeCase ? (
          <div className="anim-in-1">
            <div className="search-bar" style={{ marginTop: '0.75rem' }}>
              <Search size={17} />
              <input
                value={phraseQuery}
                onChange={(e) => setPhraseQuery(e.target.value)}
                placeholder={`${KEY_PHRASES.length} kalıp içinde ara (DE / TR)…`}
              />
              {phraseQuery ? (
                <button className="search-clear" onClick={() => setPhraseQuery('')}><X size={15} /></button>
              ) : null}
            </div>

            <div className="filter-row" style={{ marginTop: '0.55rem' }}>
              {PHRASE_CATEGORIES.map((c) => {
                const count = c.id === 'all'
                  ? KEY_PHRASES.length
                  : KEY_PHRASES.filter((p) => p.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    className={`filter-chip ${phraseCat === c.id ? 'active' : ''}`}
                    onClick={() => setPhraseCat(c.id)}
                  >
                    {c.label} ({count})
                  </button>
                );
              })}
            </div>

            <div style={{ fontSize: '0.74rem', color: 'var(--text-2)', fontWeight: 700, margin: '0.35rem 0 0.5rem' }}>
              {filteredPhrases.length} kalıp gösteriliyor
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {filteredPhrases.map((p) => {
                const saved = words.find((w) => w.german.toLocaleLowerCase('de-DE') === p.de.toLocaleLowerCase('de-DE'));
                return (
                  <div key={p.id} className="card phrase-card">
                    <div className="phrase-top">
                      <span className="level-chip">{p.level}</span>
                      <span className="chip gray">{p.tone}</span>
                      <div style={{ flex: 1 }} />
                      <button className="icon-btn sm" onClick={() => speak(p.de)} aria-label="Dinle">
                        <Volume2 size={15} />
                      </button>
                      <button
                        className={`icon-btn sm ${saved?.favorite ? 'fav' : 'fav-off'}`}
                        onClick={() => savePhraseAsWord(p.de, p.tr, p.level)}
                        aria-label="Favorilere kaydet"
                      >
                        <Heart size={14} fill={saved?.favorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="phrase-de">{p.de}</div>
                    {showTr ? <div className="phrase-tr">{p.tr}</div> : null}
                    <div className="phrase-tip"><Sparkles size={12} /> {p.tip}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* ==================== 3. DIALOGUES LIST (8) ==================== */}
        {tab === 'dialogues' && !activeDia && !activeCase ? (
          <div className="anim-in-1" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
            {DEBATE_DIALOGUES.map((d) => (
              <button
                key={d.id}
                className="card practice-card"
                onClick={() => { stopDialogueAudio(); setActiveDiaId(d.id); }}
              >
                <span className="mode-icon indigo"><MessagesSquare size={20} /></span>
                <div className="practice-card-body">
                  <div className="practice-card-title">
                    {d.title} <span className="level-chip">{d.level}</span>
                  </div>
                  <div className="practice-card-desc">{d.summary}</div>
                  <div style={{ marginTop: '0.3rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <span className="chip gray">{d.tag}</span>
                    <span className="chip">{d.lines.length} replik</span>
                    <span className="chip green">{d.quiz.length} soru</span>
                  </div>
                </div>
                <ChevronRight size={18} className="muted-3" />
              </button>
            ))}
          </div>
        ) : null}

        {/* ==================== DIALOGUE DETAIL VIEW ==================== */}
        {activeDia ? (
          <div className="anim-in">
            <div className="card dialogue-playbar">
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>{activeDia.title}</div>
                <div className="muted" style={{ fontSize: '0.74rem', marginTop: 2 }}>{activeDia.context}</div>
              </div>
              <button
                className={`btn ${isAutoPlaying ? 'danger' : 'primary'}`}
                style={{ padding: '0.55rem 0.85rem', fontSize: '0.78rem' }}
                onClick={() => void playFullDialogue(activeDia)}
              >
                {isAutoPlaying ? <><Square size={14} fill="currentColor" /> Durdur</> : <><Play size={14} fill="currentColor" /> Tümünü Dinle</>}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.75rem' }}>
              {activeDia.lines.map((line, idx) => {
                const isSelf = line.role === 'self';
                const isPlaying = playingLineIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`card dia-bubble ${isSelf ? 'self' : 'other'} ${isPlaying ? 'speaking' : ''}`}
                  >
                    <div className="dia-bubble-head">
                      <span className="dia-speaker">{line.speaker}</span>
                      {line.tactic ? <span className="tactic-chip">{line.tactic}</span> : null}
                      <div style={{ flex: 1 }} />
                      <button className="icon-btn sm" onClick={() => speak(line.de)} aria-label="Repliği dinle">
                        <Volume2 size={14} />
                      </button>
                    </div>
                    <div className="dia-de">{line.de}</div>
                    {showTr ? <div className="dia-tr">{line.tr}</div> : null}
                  </div>
                );
              })}
            </div>

            <div className="section-head"><span className="section-title">Kilit Kelimeler</span></div>
            <div className="dia-vocab-grid">
              {activeDia.keyVocab.map((v) => {
                const exists = words.some((w) => w.german.toLocaleLowerCase('de-DE') === v.german.toLocaleLowerCase('de-DE'));
                return (
                  <button key={v.german} className="card dia-vocab-chip" onClick={() => openOrSaveVocab(v)}>
                    <div style={{ fontWeight: 800, fontSize: '0.82rem' }}>
                      {v.article ? `${v.article} ` : ''}{v.german}
                    </div>
                    <div className="muted" style={{ fontSize: '0.7rem' }}>{v.tr}</div>
                    {!exists ? <Plus size={13} className="dia-vocab-plus" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="section-head"><span className="section-title">Strateji Kontrol Soruları</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {activeDia.quiz.map((q, qi) => {
                const key = `${activeDia.id}-${qi}`;
                const picked = quizAnswers[key];
                const answered = picked !== undefined;
                return (
                  <div key={key} className="card" style={{ padding: '0.9rem' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.55rem' }}>{q.question}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {q.options.map((opt, oi) => {
                        const cls = !answered
                          ? ''
                          : oi === q.correctIdx
                            ? 'correct'
                            : oi === picked
                              ? 'wrong'
                              : 'dim';
                        return (
                          <button
                            key={oi}
                            className={`quiz-opt-btn ${cls}`}
                            disabled={answered}
                            onClick={() => {
                              setQuizAnswers((prev) => ({ ...prev, [key]: oi }));
                              if (!savedQuiz[activeDia.id] && qi === activeDia.quiz.length - 1) {
                                setSavedQuiz((prev) => ({ ...prev, [activeDia.id]: true }));
                              }
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered ? (
                      <div className="quiz-explain">
                        {picked === q.correctIdx ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                        <span>{q.explain}</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* ==================== 4. REHEARSAL LIST (8) ==================== */}
        {tab === 'rehearsal' && !activeDia && !activeCase ? (
          <div className="anim-in-1" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
            <div className="card" style={{ padding: '0.95rem', background: 'var(--tint)', borderColor: 'var(--primary-soft)' }}>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--primary)' }}>
                {REHEARSAL_CASES.length} Bağlantılı Canlı Prova Senaryosu
              </div>
              <div className="muted" style={{ fontSize: '0.78rem', marginTop: 3 }}>
                Her seçimde karşı taraf senin cümlene özel canlı tepki verir; önceki turlar sohbet geçmişi olarak üstte akar.
              </div>
            </div>
            {REHEARSAL_CASES.map((c) => (
              <button key={c.id} className="card practice-card" onClick={() => startRehearsal(c)}>
                <span className="mode-icon rose"><Swords size={20} /></span>
                <div className="practice-card-body">
                  <div className="practice-card-title">
                    {c.title} <span className="level-chip">{c.level}</span>
                  </div>
                  <div className="practice-card-desc">{c.subtitle}</div>
                  <div style={{ marginTop: '0.28rem' }}>
                    <span className="chip">{c.rounds.length} Bağlantılı Tur · {c.rounds.length * 25} Puan</span>
                  </div>
                </div>
                <ChevronRight size={18} className="muted-3" />
              </button>
            ))}
          </div>
        ) : null}

        {/* ==================== REHEARSAL SIMULATOR ==================== */}
        {activeCase ? (
          rehearsalDone ? (
            <div className="card podcast-complete anim-in" style={{ marginTop: '1rem' }}>
              <div className="podcast-complete-icon">
                <Award size={42} />
              </div>
              <h2>Prova Tamamlandı!</h2>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>
                {totalScore} / {activeCase.rounds.length * 25}
              </div>
              <p>
                <strong>{activeCase.rounds.length}</strong> turun <strong>{bestCount}</strong> tanesinde en güçlü ve sakin Almanca yanıtı seçtin.
              </p>
              <div className="podcast-complete-actions">
                <button className="btn primary" onClick={() => startRehearsal(activeCase)}>
                  <RotateCcw size={16} /> Tekrar Prova Yap
                </button>
                <button className="btn outline" onClick={() => setActiveCaseId(null)}>
                  Diğer Senaryolara Dön
                </button>
              </div>
            </div>
          ) : (() => {
            const round = activeCase.rounds[roundIdx];
            const picked = round.choices.find((c) => c.id === pickedChoiceId) ?? null;
            const bestChoice = round.choices.find((c) => c.quality === 'best');
            const maxScore = activeCase.rounds.length * 25;
            const pct = Math.round(((roundIdx + (picked ? 1 : 0)) / activeCase.rounds.length) * 100);

            return (
              <div className="anim-in">
                <div className="rehearsal-progress-row">
                  <span className="chip">{round.stageLabel}</span>
                  <span className="chip green">Puan: {totalScore} / {maxScore}</span>
                </div>
                <div className="podcast-progress-track" style={{ borderRadius: 999, marginBottom: '0.7rem' }}>
                  <div className="podcast-progress-fill" style={{ width: `${pct}%`, borderRadius: 999 }} />
                </div>

                {/* Unfolding Connected Chat History */}
                {chatHistory.length > 0 ? (
                  <div className="rehearsal-thread-wrap">
                    <button className="thread-toggle" onClick={() => setShowThread((v) => !v)}>
                      <span>Sohbet Akışı ({chatHistory.length} önceki tur)</span>
                      <span>{showThread ? 'Gizle' : 'Göster'}</span>
                    </button>
                    {showThread ? (
                      <div className="rehearsal-thread">
                        {chatHistory.map((h, i) => (
                          <div key={i} className="thread-turn">
                            <div className="thread-msg other">
                              <strong>{h.opponentName}:</strong> {h.opponentDe}
                            </div>
                            <div className={`thread-msg self ${h.quality}`}>
                              <strong>Sen:</strong> {h.choiceDe}
                            </div>
                            <div className="thread-msg reply">
                              <strong>↳ Tepki:</strong> {h.replyDe}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Current Opponent Line */}
                <div className="card opponent-card">
                  <div className="opponent-head">
                    <span>{round.opponentName}</span>
                    <button className="icon-btn sm" onClick={() => speak(round.opponentDe)} aria-label="Dinle">
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <div className="opponent-de">“{round.opponentDe}”</div>
                  {showTr ? <div className="opponent-tr">{round.opponentTr}</div> : null}
                </div>

                <div className="section-head" style={{ marginTop: '0.9rem', marginBottom: '0.45rem' }}>
                  <span className="section-title" style={{ fontSize: '0.93rem' }}>Nasıl karşılık verirsin?</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {round.choices.map((ch) => {
                    const isPicked = pickedChoiceId === ch.id;
                    const revealClass = pickedChoiceId
                      ? ch.quality === 'best'
                        ? 'best'
                        : isPicked
                          ? ch.quality
                          : 'dim'
                      : '';
                    return (
                      <button
                        key={ch.id}
                        className={`card rehearsal-choice ${revealClass}`}
                        disabled={Boolean(pickedChoiceId)}
                        onClick={() => {
                          setPickedChoiceId(ch.id);
                          setTotalScore((s) => s + ch.points);
                          if (ch.quality === 'best') setBestCount((c) => c + 1);
                          speak(ch.replyDe);
                        }}
                      >
                        <div className="rehearsal-choice-de">{ch.de}</div>
                        {showTr ? <div className="rehearsal-choice-tr">{ch.tr}</div> : null}
                        {pickedChoiceId && (isPicked || ch.quality === 'best') ? (
                          <div className="rehearsal-choice-tag">
                            {ch.quality === 'best' ? 'En Güçlü' : ch.quality === 'aggressive' ? 'Fazla Sert' : 'Çok Pasif'} · +{ch.points}
                          </div>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Live Opponent Reaction & Strategic Feedback */}
                {picked ? (
                  <div ref={replyEndRef} className="anim-in" style={{ marginTop: '0.7rem' }}>
                    <div className="card opponent-reply-card">
                      <div className="opponent-head" style={{ color: 'var(--primary)' }}>
                        <span>{round.opponentName} · Canlı Tepki</span>
                        <button className="icon-btn sm" onClick={() => speak(picked.replyDe)} aria-label="Tepkiyi dinle">
                          <Volume2 size={14} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 800 }}>“{picked.replyDe}”</div>
                      {showTr ? <div className="opponent-tr">{picked.replyTr}</div> : null}
                    </div>

                    <div className={`card rehearsal-feedback ${picked.quality}`}>
                      <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{picked.feedbackTr}</div>
                      {bestChoice?.grammarTip ? (
                        <div className="rehearsal-grammar">
                          <Sparkles size={13} /> {bestChoice.grammarTip}
                        </div>
                      ) : null}
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.7rem' }}>
                        {bestChoice ? (
                          <button className="btn outline" style={{ flex: 1 }} onClick={() => speak(bestChoice.de)}>
                            <Volume2 size={15} /> İdeal Yanıt
                          </button>
                        ) : null}
                        <button
                          className="btn primary"
                          style={{ flex: 1 }}
                          onClick={() => {
                            setChatHistory((prev) => [
                              ...prev,
                              {
                                stageLabel: round.stageLabel,
                                opponentName: round.opponentName,
                                opponentDe: round.opponentDe,
                                opponentTr: round.opponentTr,
                                choiceDe: picked.de,
                                choiceTr: picked.tr,
                                quality: picked.quality,
                                replyDe: picked.replyDe,
                                replyTr: picked.replyTr,
                              },
                            ]);
                            if (roundIdx + 1 >= activeCase.rounds.length) {
                              setRehearsalDone(true);
                              addSession({
                                id: uid(),
                                ts: Date.now(),
                                mode: 'sentence',
                                total: activeCase.rounds.length,
                                correct: bestCount,
                                wrong: activeCase.rounds.length - bestCount,
                                hard: 0,
                                durationSec: activeCase.rounds.length * 25,
                                level: activeCase.level,
                              });
                            } else {
                              const nextIdx = roundIdx + 1;
                              setRoundIdx(nextIdx);
                              setPickedChoiceId(null);
                              speak(activeCase.rounds[nextIdx].opponentDe);
                            }
                          }}
                        >
                          {roundIdx + 1 >= activeCase.rounds.length ? 'Sonucu Gör' : 'Sohbete Devam →'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })()
        ) : null}

        {/* ==================== 5. WORDS TAB (320 B2-MAX) ==================== */}
        {tab === 'words' && !activeDia && !activeCase ? (
          <div className="anim-in-1">
            <div className="filter-row" style={{ marginTop: '0.7rem' }}>
              {([
                { id: 'all', label: `Tümü (${scopeCounts.all})` },
                { id: 'opinion', label: `Fikir & İkna (${scopeCounts.opinion})` },
                { id: 'everyday', label: `Günlük Yapılar (${scopeCounts.everyday})` },
                { id: 'defense', label: `Savunma & Hukuk (${scopeCounts.defense})` },
              ] as const).map((sc) => (
                <button
                  key={sc.id}
                  className={`filter-chip ${wordScope === sc.id ? 'active' : ''}`}
                  onClick={() => setWordScope(sc.id)}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <div className="filter-row" style={{ marginTop: '0.3rem' }}>
              {(['all', 'A2', 'B1.1', 'B1.2', 'B2'] as const).map((lv) => (
                <button
                  key={lv}
                  className={`filter-chip ${levelFilter === lv ? 'active' : ''}`}
                  onClick={() => setLevelFilter(lv)}
                >
                  {lv === 'all' ? 'Tüm Seviyeler' : lv}
                </button>
              ))}
            </div>

            <div className="search-bar" style={{ margin: '0.6rem 0' }}>
              <Search size={17} />
              <input
                value={wordQuery}
                onChange={(e) => setWordQuery(e.target.value)}
                placeholder="Tartışma/savunma kelimesi ara…"
              />
              {wordQuery ? (
                <button className="search-clear" onClick={() => setWordQuery('')}><X size={15} /></button>
              ) : null}
            </div>

            {debateWords.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <button
                  className="btn primary"
                  style={{ fontSize: '0.8rem', padding: '0.65rem' }}
                  onClick={() =>
                    push({ name: 'session', mode: 'flashcard', wordIds: debateWords.slice(0, 30).map((w) => w.id) })
                  }
                >
                  <BookOpen size={15} /> Flashcard Çalış
                </button>
                <button
                  className="btn outline"
                  style={{ fontSize: '0.8rem', padding: '0.65rem' }}
                  onClick={() => startPodcast({ queueIds: debateWords.map((w) => w.id) })}
                >
                  <Headphones size={15} /> Podcast Dinle
                </button>
              </div>
            ) : null}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {debateWords.map((w) => (
                <div
                  key={w.id}
                  className="card word-card"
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
                      {w.level ? <span className="level-chip">{w.level}</span> : null}
                      {w.examples[0] ? ` · ${w.examples[0].de}` : ''}
                    </div>
                  </div>
                  <div className="word-actions">
                    <button
                      className="icon-btn sm"
                      onClick={(e) => { e.stopPropagation(); speak(w.article ? `${w.article} ${w.german}` : w.german); }}
                      aria-label="Dinle"
                    >
                      <Volume2 size={15} />
                    </button>
                    <button
                      className={`icon-btn sm ${w.favorite ? 'fav' : 'fav-off'}`}
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(w.id); }}
                      aria-label="Favori"
                    >
                      <Heart size={14} fill={w.favorite ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
