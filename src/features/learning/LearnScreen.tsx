import { KeyboardEvent, useMemo, useRef, useState } from 'react';
import {
  BookOpen, ArrowLeft, Flame, Play, ChevronRight, ChevronDown, SlidersHorizontal,
  Copy, Tag, ClipboardList, PenLine, Headphones, CircleDot, AlignLeft, Zap,
  Stethoscope, Building2, FileCheck2, Check, Baby, Settings,
  Coffee, Layers, Shuffle, Swords, Compass, GitBranch, Mic, MessageSquare,
  BookMarked, Network, ShieldAlert, BarChart3, Scale, Filter, Clock, Trophy,
  FileSearch, Inbox, Crosshair, BookType, FileText, Wrench,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { LearnSection, Route, useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import {
  StudyMode, DAY, LEARN_LEVELS, Level, matchesSelectedLevels, startOfDay,
} from '../../core/types';
import { dueWords, isStruggling } from '../../core/srs';
import { todayProgress, computeStreak } from '../../core/selectors';
import { rescueQueue } from '../../core/smartMemory';
import { ProgressRing } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

interface ModeMeta {
  mode: StudyMode;
  icon: typeof Copy;
  color: string;
  tag: string;
}

const MODE_GROUPS: { title: string; items: ModeMeta[] }[] = [
  {
    title: 'Hatırlama & Anlam',
    items: [
      { mode: 'flashcard', icon: Copy, color: 'indigo', tag: 'Kart' },
      { mode: 'meaning', icon: ClipboardList, color: 'green', tag: 'Çoktan Seçmeli' },
      { mode: 'matching', icon: CircleDot, color: 'green', tag: 'Eşle' },
      { mode: 'hard', icon: Zap, color: 'rose', tag: 'Zor' },
    ],
  },
  {
    title: 'Dilbilgisi, Yazma & Dinleme',
    items: [
      { mode: 'article', icon: Tag, color: 'violet', tag: 'der/die/das' },
      { mode: 'writing', icon: PenLine, color: 'blue', tag: 'Klavye' },
      { mode: 'listening', icon: Headphones, color: 'magenta', tag: 'Sesli' },
      { mode: 'sentence', icon: AlignLeft, color: 'blue', tag: 'Bağlam' },
    ],
  },
];

const ALL_MODES: ModeMeta[] = MODE_GROUPS.flatMap((g) => g.items);

interface PracticeItem {
  route: Route;
  icon: typeof Mic;
  color: string;
  title: string;
  chip: string;
  desc: string;
}

const PRACTICE_GROUPS: { title: string; items: PracticeItem[] }[] = [
  {
    title: 'Konuşma & Aktif Yazma',
    items: [
      {
        route: { name: 'shadowing' },
        icon: Mic,
        color: 'magenta',
        title: 'Sesli Telaffuz & Gölgeleme',
        chip: 'Konuşma',
        desc: 'Dinle, Almanca söyle ve konuşma tanıma ile telaffuzunu anında ölç',
      },
      {
        route: { name: 'microJournal' },
        icon: BookMarked,
        color: 'blue',
        title: 'Tek Cümlelik Günlük',
        chip: 'Aktif Yazım',
        desc: 'Günün hedef kelimeleriyle 1–3 cümle yaz, anında gramer puanı al',
      },
      {
        route: { name: 'writingReview' },
        icon: FileCheck2,
        color: 'green',
        title: 'Metin Yazma & Gramer İnceleme',
        chip: 'Gramer',
        desc: 'Almanca metin yaz, hatalarını gör, kişiselleştirilmiş gramer testi çöz',
      },
    ],
  },
  {
    title: 'Gerçek Hayat Senaryoları',
    items: [
      {
        route: { name: 'debateDefense' },
        icon: Scale,
        color: 'rose',
        title: 'Tartışma & Kendini Savunma',
        chip: 'A2–B2',
        desc: 'Siyaset, doktor, iş, ev sahibi, kurum, tüketici, avukat ve mahkeme: 90 kalıp, 8 diyalog, 8 prova, 320 kelime',
      },
      {
        route: { name: 'cheatSheets' },
        icon: Zap,
        color: 'amber',
        title: '30 Sn Acil Durum Kartları',
        chip: '48 Cümle',
        desc: '112, kaza, şantiye, doktor, telefon ve resmî kurum için büyük ekranlı anında sesli kartlar',
      },
      {
        route: { name: 'customScripts' },
        icon: FileText,
        color: 'violet',
        title: 'Kendi Görüşme Senaryon',
        chip: 'Podcast+Prova',
        desc: 'Kendi konuşma metnini yaz, Podcast gibi dinle ve Gölgeleme ile sesli prova et',
      },
      {
        route: { name: 'roleplay' },
        icon: MessageSquare,
        color: 'indigo',
        title: 'İnteraktif Rol Yapma',
        chip: 'B1.2–B2',
        desc: 'Müşteri, usta, Bürgeramt ve doktor senaryolarında yanıt seçerek ilerle',
      },
      {
        route: { name: 'officialComms' },
        icon: Building2,
        color: 'blue',
        title: 'Resmî Kurumlarla İletişim',
        chip: 'B1.2',
        desc: 'Bürgeramt, Ausländerbehörde, Jobcenter, Finanzamt & e-posta rehberi',
      },
      {
        route: { name: 'doctorDialogues' },
        icon: Stethoscope,
        color: 'rose',
        title: 'Hasta–Doktor Diyalogları',
        chip: 'B2',
        desc: 'Randevu, şikâyet, muayene, teşhis, ilaç ve kontrol testleri',
      },
      {
        route: { name: 'u9Prep' },
        icon: Baby,
        color: 'green',
        title: 'U9 Muayenesi Hazırlık',
        chip: 'A1–B2',
        desc: 'Almanya 5 yaş gelişim kontrolü: doktor soruları, diyaloglar ve kelimeler',
      },
    ],
  },
  {
    title: 'Kelime Bağlantıları',
    items: [
      {
        route: { name: 'wordFamily' },
        icon: Network,
        color: 'violet',
        title: 'Kelime Ailesi Haritası',
        chip: 'Görsel Ağ',
        desc: 'Akraba, eş/zıt anlamlı ve kök bağlantılı kelimeleri ağ haritasıyla öğren',
      },
    ],
  },
];

const TABS: { id: LearnSection; label: string; icon: typeof Compass; count?: number }[] = [
  { id: 'overview', label: 'Özet', icon: Compass },
  { id: 'modes', label: 'Modlar', icon: Layers, count: ALL_MODES.length },
  { id: 'reflex', label: 'Refleks', icon: Zap, count: 7 },
  { id: 'practice', label: 'Pratik', icon: MessageSquare, count: 11 },
  { id: 'tools', label: 'Araçlar', icon: Wrench, count: 4 },
];

export default function LearnScreen() {
  const { t } = useI18n();
  const words = useStore((s) => s.words);
  const logs = useStore((s) => s.reviewLogs);
  const sessions = useStore((s) => s.sessions);
  const settings = useStore((s) => s.settings);
  const personalBests = useStore((s) => s.personalBests);
  const updateSettings = useStore((s) => s.updateSettings);
  const { push, back, stack, learnSection, setLearnSection } = useNav();

  const [levelsOpen, setLevelsOpen] = useState(false);
  const [showAllSessions, setShowAllSessions] = useState(false);
  const tabRefs = useRef<Record<LearnSection, HTMLButtonElement | null>>({
    overview: null,
    modes: null,
    reflex: null,
    practice: null,
    tools: null,
  });

  const selectedLevels: Level[] = settings.learnLevels ?? [];
  const toggleLevel = (lvl: Level) => {
    const next = selectedLevels.includes(lvl)
      ? selectedLevels.filter((x) => x !== lvl)
      : [...selectedLevels, lvl];
    updateSettings({ learnLevels: next });
  };
  const clearLevels = () => updateSettings({ learnLevels: [] });

  const now = Date.now();
  const scopedWords = useMemo(
    () => words.filter((w) => matchesSelectedLevels(w.level, selectedLevels)),
    [words, selectedLevels],
  );
  const due = useMemo(() => dueWords(scopedWords, now), [scopedWords, now]);
  const newWords = useMemo(() => scopedWords.filter((w) => w.srs.state === 'new'), [scopedWords]);
  const hard = useMemo(() => scopedWords.filter(isStruggling), [scopedWords]);
  const done = todayProgress(logs, now);
  const goalPct = settings.dailyGoal > 0 ? Math.min(100, Math.round((done / settings.dailyGoal) * 100)) : 0;
  const streak = computeStreak(logs, now);
  const rescue = useMemo(() => rescueQueue(scopedWords, now, 15), [scopedWords, now]);
  const smartPool = useMemo(() => [...due, ...newWords].slice(0, 20), [due, newWords]);

  const levelCounts = useMemo(() => {
    const map = {} as Record<Level, number>;
    for (const lvl of LEARN_LEVELS) {
      map[lvl] = words.filter((w) => matchesSelectedLevels(w.level, [lvl])).length;
    }
    return map;
  }, [words]);

  const recordCount = useMemo(
    () => [
      personalBests.sprintBest,
      personalBests.articleSwipe60,
      personalBests.verbDuelBest,
      personalBests.satzbauBest,
      personalBests.prepBest,
    ].filter((v) => v > 0).length,
    [personalBests],
  );

  const heroTitle = done >= settings.dailyGoal
    ? 'Bugünkü Hedef Tamamlandı'
    : due.length > 0
      ? t('learn.goalReady')
      : 'Yeni Kelimeler Seni Bekliyor';

  const heroSub = `${done} / ${settings.dailyGoal} kelime · ${
    selectedLevels.length > 0 ? selectedLevels.join(', ') : `Tüm seviyeler (${scopedWords.length})`
  }`;

  const smartStart = () => {
    if (smartPool.length === 0) {
      toast(t('learn.notEnough'), 'info');
      return;
    }
    push({
      name: 'session',
      mode: 'flashcard',
      wordIds: smartPool.map((w) => w.id),
      level: selectedLevels.length === 1 ? selectedLevels[0] : null,
    });
  };

  const startDue = () => {
    if (due.length === 0) {
      toast('Şu an tekrar bekleyen kelime yok.', 'info');
      return;
    }
    push({
      name: 'session',
      mode: 'flashcard',
      wordIds: due.slice(0, 20).map((w) => w.id),
      level: selectedLevels.length === 1 ? selectedLevels[0] : null,
    });
  };

  const startNew = () => {
    if (newWords.length === 0) {
      toast('Bu seviyede yeni kelime kalmadı!', 'info');
      return;
    }
    push({
      name: 'session',
      mode: 'flashcard',
      wordIds: newWords.slice(0, 20).map((w) => w.id),
      level: selectedLevels.length === 1 ? selectedLevels[0] : null,
    });
  };

  const startHard = () => {
    if (hard.length === 0) {
      toast(t('learn.noHard'), 'info');
      return;
    }
    push({
      name: 'session',
      mode: 'hard',
      wordIds: hard.slice(0, 20).map((w) => w.id),
      level: selectedLevels.length === 1 ? selectedLevels[0] : null,
    });
  };

  const startRescue = () => {
    if (rescue.length === 0) return;
    push({ name: 'session', mode: 'flashcard', wordIds: rescue.map((w) => w.id) });
  };

  const relTime = (ts: number): string => {
    const today = startOfDay(now);
    if (ts >= today) return t('common.today');
    if (ts >= today - DAY) return t('common.yesterday');
    return t('common.daysAgo', { n: Math.round((today - startOfDay(ts)) / DAY) });
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TABS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const target = TABS[nextIdx];
    setLearnSection(target.id);
    const el = tabRefs.current[target.id];
    el?.focus();
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const scoredDrills = [
    {
      route: { name: 'articleSwipe' } as Route,
      icon: Layers,
      color: 'rose',
      tag: 'Tek El',
      title: 'Artikel Refleksi',
      desc: 'Sola/sağa kaydır: der / die / das',
      best: personalBests.articleSwipe60,
    },
    {
      route: { name: 'verbDuel' } as Route,
      icon: Swords,
      color: 'violet',
      tag: 'Perfekt',
      title: 'Fiil Düellosu',
      desc: 'haben / sein ve Präteritum çekimleri',
      best: personalBests.verbDuelBest,
    },
    {
      route: { name: 'satzbau' } as Route,
      icon: Shuffle,
      color: 'blue',
      tag: 'Satzbau',
      title: 'Cümle İnşa',
      desc: 'Kelimeleri doğru Almanca sıraya diz',
      best: personalBests.satzbauBest,
    },
    {
      route: { name: 'prepTrainer' } as Route,
      icon: Compass,
      color: 'green',
      tag: 'Dativ / Akk.',
      title: 'Edat + Hâl',
      desc: 'Verben mit Präpositionen pratiği',
      best: personalBests.prepBest,
    },
  ];

  const visibleSessions = sessions.slice(0, showAllSessions ? 5 : 3);

  return (
    <div className="screen">
      <header className="topbar">
        {stack.length > 0 ? (
          <button className="topbar-back" onClick={back} aria-label={t('common.back')}>
            <ArrowLeft size={21} />
          </button>
        ) : null}
        <div className="topbar-title">
          <span className="topbar-tile"><BookOpen size={19} /></span>
          {t('learn.title')}
        </div>
        <div className="topbar-actions">
          <button className="topbar-btn" onClick={() => useNav.getState().setTab('stats')} aria-label={t('tabs.stats')}>
            <BarChart3 size={17} />
          </button>
          <button className="topbar-btn solid" onClick={() => useNav.getState().setTab('settings')} aria-label={t('tabs.settings')}>
            <Settings size={17} />
          </button>
        </div>
      </header>

      <div className="screen-body">
        <section className="card lh-hero anim-in" aria-label={t('learn.dailySummary')}>
          <div className="lh-hero-top">
            <div className="lh-hero-info">
              <div className="lh-hero-badges">
                <span className="eyebrow">{t('learn.dailySummary')}</span>
                <span className="lh-streak-chip">
                  <Flame size={12} /> {t('home.streakPill', { n: streak })}
                </span>
              </div>
              <h1 className="lh-hero-title">{heroTitle}</h1>
              <p className="lh-hero-sub">{heroSub}</p>
            </div>
            <ProgressRing pct={goalPct} size={56} stroke={6} small />
          </div>

          <div className="lh-kpi-row">
            <button type="button" className="lh-kpi indigo" onClick={startDue}>
              <div className="lh-kpi-top">
                <span className="n">{due.length}</span>
                {due.length > 0 ? <Play size={11} fill="currentColor" className="lh-kpi-play" /> : null}
              </div>
              <span className="l">{t('learn.dueCount')}</span>
            </button>
            <button type="button" className="lh-kpi green" onClick={startNew}>
              <div className="lh-kpi-top">
                <span className="n">{newWords.length}</span>
                {newWords.length > 0 ? <Play size={11} fill="currentColor" className="lh-kpi-play" /> : null}
              </div>
              <span className="l">{t('learn.newCount')}</span>
            </button>
            <button type="button" className="lh-kpi rose" onClick={startHard}>
              <div className="lh-kpi-top">
                <span className="n">{hard.length}</span>
                {hard.length > 0 ? <Play size={11} fill="currentColor" className="lh-kpi-play" /> : null}
              </div>
              <span className="l">{t('learn.hardCount')}</span>
            </button>
          </div>

          <button type="button" className="btn gradient block lg lh-primary-cta" onClick={smartStart}>
            <span className="lh-cta-main">
              <Play size={17} fill="currentColor" />
              <span>{t('learn.smartReview')}</span>
            </span>
            {smartPool.length > 0 ? (
              <span className="lh-cta-badge">{smartPool.length} kelime</span>
            ) : null}
          </button>

          <div className="lh-tool-strip">
            <button
              type="button"
              className={`lh-tool-pill ${selectedLevels.length > 0 || levelsOpen ? 'on' : ''}`}
              aria-expanded={levelsOpen}
              onClick={() => setLevelsOpen((v) => !v)}
            >
              <Filter size={13} />
              <span>{selectedLevels.length > 0 ? `Seviye: ${selectedLevels.join(', ')}` : 'Seviye: Tümü'}</span>
              <ChevronDown size={13} className={`lh-chev ${levelsOpen ? 'lh-rot' : ''}`} />
            </button>

            {rescue.length > 0 ? (
              <button type="button" className="lh-tool-pill amber" onClick={startRescue}>
                <ShieldAlert size={13} />
                <span>Kurtarma ({rescue.length})</span>
              </button>
            ) : null}

            <button type="button" className="lh-tool-pill" onClick={() => push({ name: 'sessionSetup' })}>
              <SlidersHorizontal size={13} />
              <span>Özel Kur</span>
            </button>
          </div>

          {levelsOpen ? (
            <div className="lh-level-drawer anim-in">
              <div className="lh-level-head">
                <span>Hangi seviyeler çalışılsın?</span>
                {selectedLevels.length > 0 ? (
                  <button type="button" className="link-btn" style={{ fontSize: '0.72rem' }} onClick={clearLevels}>
                    Tümü ({words.length})
                  </button>
                ) : (
                  <span className="muted-3" style={{ fontSize: '0.71rem', fontWeight: 600 }}>Tümü aktif</span>
                )}
              </div>
              <div className="lh-level-grid">
                {LEARN_LEVELS.map((lvl) => {
                  const checked = selectedLevels.includes(lvl);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      className={`lh-level-pill ${checked ? 'on' : ''}`}
                      onClick={() => toggleLevel(lvl)}
                    >
                      <span className={`mini-cb ${checked ? 'on' : ''}`}>
                        {checked ? <Check size={10} strokeWidth={3.2} /> : null}
                      </span>
                      <span className="lh-level-name">{lvl}</span>
                      <span className="lh-level-cnt">{levelCounts[lvl]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>

        <div className="lh-tablist" role="tablist" aria-label="Öğrenme kategorileri">
          {TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const active = learnSection === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[tab.id] = el; }}
                type="button"
                role="tab"
                id={`lh-tab-${tab.id}`}
                className="lh-tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setLearnSection(tab.id)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' ? <span className="lh-tab-count">{tab.count}</span> : null}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          aria-labelledby={`lh-tab-${learnSection}`}
          key={learnSection}
          className="lh-panel anim-in"
        >
          {learnSection === 'overview' ? (
            <>
              <div className="lh-spot-grid">
                <button type="button" className="card lh-spot-card" onClick={() => push({ name: 'microSprint' })}>
                  <div className="lh-spot-top">
                    <span className="mode-icon indigo lh-icon-sm"><Coffee size={17} /></span>
                    <span className="chip">{personalBests.sprintBest > 0 ? `Rekor ${personalBests.sprintBest}` : '90 sn'}</span>
                  </div>
                  <div className="lh-spot-title">Kahve Molası</div>
                  <div className="lh-spot-desc">Hızlı karma refleks ısınması</div>
                </button>

                <button type="button" className="card lh-spot-card" onClick={() => push({ name: 'sessionSetup' })}>
                  <div className="lh-spot-top">
                    <span className="mode-icon violet lh-icon-sm"><SlidersHorizontal size={17} /></span>
                    <span className="chip violet">Özel</span>
                  </div>
                  <div className="lh-spot-title">Özel Çalışma</div>
                  <div className="lh-spot-desc">Mod, adet, koleksiyon ve seviye seç</div>
                </button>
              </div>

              <div className="section-head lh-section-head">
                <span className="section-title">Ne Çalışmak İstersin?</span>
                <span className="chip gray">3 Alan</span>
              </div>

              <div className="lh-area-list">
                <button type="button" className="card lh-area-card" onClick={() => setLearnSection('modes')}>
                  <span className="mode-icon indigo lh-area-icon"><BookOpen size={21} /></span>
                  <div className="lh-area-body">
                    <div className="lh-area-head">
                      <span className="lh-area-title">Kelime & Test Modları</span>
                      <span className="chip">8 mod</span>
                    </div>
                    <p className="lh-area-desc">
                      Hafıza kartı, artikel, anlam, yazma, dinleme, eşleştirme ve cümle tamamlama
                    </p>
                    <div className="lh-tag-row">
                      <span className="lh-micro-tag">Kart</span>
                      <span className="lh-micro-tag">Artikel</span>
                      <span className="lh-micro-tag">Yazma</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="lh-area-chev" />
                </button>

                <button type="button" className="card lh-area-card" onClick={() => setLearnSection('reflex')}>
                  <span className="mode-icon rose lh-area-icon"><Swords size={21} /></span>
                  <div className="lh-area-body">
                    <div className="lh-area-head">
                      <span className="lh-area-title">Refleks Oyunları & Rekorlar</span>
                      <span className="chip rose">6 oyun</span>
                    </div>
                    <p className="lh-area-desc">
                      Süreye karşı hızlı tekrar: artikel kaydır, fiil düellosu, cümle kur, edat çalış
                    </p>
                    <div className="lh-tag-row">
                      <span className="lh-micro-tag">90 sn</span>
                      <span className="lh-micro-tag">der/die/das</span>
                      <span className="lh-micro-tag">Perfekt</span>
                      {recordCount > 0 ? <span className="lh-micro-tag accent">{recordCount} rekor</span> : null}
                    </div>
                  </div>
                  <ChevronRight size={18} className="lh-area-chev" />
                </button>

                <button type="button" className="card lh-area-card" onClick={() => setLearnSection('practice')}>
                  <span className="mode-icon green lh-area-icon"><MessageSquare size={21} /></span>
                  <div className="lh-area-body">
                    <div className="lh-area-head">
                      <span className="lh-area-title">Konuşma & Gerçek Hayat</span>
                      <span className="chip green">9 stüdyo</span>
                    </div>
                    <p className="lh-area-desc">
                      Telaffuz, rol yapma, günlük, kendini savunma, doktor ve resmî kurum diyalogları
                    </p>
                    <div className="lh-tag-row">
                      <span className="lh-micro-tag">Telaffuz</span>
                      <span className="lh-micro-tag">Savunma</span>
                      <span className="lh-micro-tag">Doktor</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="lh-area-chev" />
                </button>
              </div>

              <details className="card lh-history" open={sessions.length > 0}>
                <summary className="lh-history-sum">
                  <ChevronRight size={15} className="lh-sum-chev" />
                  <Clock size={15} className="lh-sum-clock" />
                  <span className="lh-sum-title">{t('learn.recentSessions')}</span>
                  <span className="chip gray lh-sum-pill">
                    {sessions.length > 0 ? `${sessions.length} kayıt` : 'Henüz yok'}
                  </span>
                </summary>
                <div className="lh-history-body">
                  {sessions.length === 0 ? (
                    <p className="muted lh-history-empty">{t('learn.noSessionsDesc')}</p>
                  ) : (
                    <>
                      <div className="lh-session-list">
                        {visibleSessions.map((s) => {
                          const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                          const meta = ALL_MODES.find((m) => m.mode === s.mode) ?? ALL_MODES[0];
                          const Icon = meta.icon;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              className="lh-session-item"
                              onClick={() => push({ name: 'sessionSetup', mode: s.mode })}
                            >
                              <span className={`mode-icon ${meta.color} lh-session-icon`}>
                                <Icon size={15} />
                              </span>
                              <div className="lh-session-info">
                                <div className="session-title">{t(`learn.${s.mode}`)} · %{pct}</div>
                                <div className="session-meta">
                                  {t('collections.wordsCount', { n: s.total })} · {relTime(s.ts)}
                                </div>
                              </div>
                              {pct >= 85 ? (
                                <span className="chip green">{t('learn.great')}</span>
                              ) : s.level ? (
                                <span className="chip">{s.level}</span>
                              ) : (
                                <span className="chip gray">{t('learn.completed')}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {sessions.length > 3 ? (
                        <button
                          type="button"
                          className="lh-history-toggle"
                          onClick={() => setShowAllSessions((v) => !v)}
                        >
                          {showAllSessions ? 'Daha az göster' : `Daha fazla göster (${Math.min(5, sessions.length)})`}
                        </button>
                      ) : null}
                    </>
                  )}
                </div>
              </details>
            </>
          ) : null}

          {learnSection === 'modes' ? (
            <>
              <div className="lh-tab-intro">
                <p>Defterindeki kelimeleri seçtiğin yöntemle çalış. Dokunarak adet ve kaynağı ayarla.</p>
              </div>

              {MODE_GROUPS.map((group) => (
                <div key={group.title} className="lh-group">
                  <div className="lh-group-head">
                    <span>{group.title}</span>
                    <span className="lh-group-count">{group.items.length}</span>
                  </div>
                  <div className="lh-mode-grid">
                    {group.items.map(({ mode, icon: Icon, color, tag }) => (
                      <button
                        key={mode}
                        type="button"
                        className="card lh-mode-card"
                        onClick={() => push({ name: 'sessionSetup', mode })}
                      >
                        <div className="lh-mode-top">
                          <span className={`mode-icon ${color} lh-icon-sm`}><Icon size={17} /></span>
                          <span className="lh-micro-tag">{mode === 'hard' ? `${hard.length} kelime` : tag}</span>
                        </div>
                        <div className="lh-mode-title">{t(`learn.${mode}`)}</div>
                        <div className="lh-mode-desc">{t(`learn.${mode}Desc`)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <button type="button" className="custom-banner lh-custom-banner" onClick={() => push({ name: 'sessionSetup' })}>
                <span className="custom-icon"><SlidersHorizontal size={19} /></span>
                <span>
                  <span className="custom-title">{t('learn.custom')}</span>
                  <div className="custom-desc">{t('learn.customDesc')}</div>
                </span>
                <ChevronRight size={19} />
              </button>
            </>
          ) : null}

          {learnSection === 'reflex' ? (
            <>
              <div className="lh-tab-intro row">
                <p>Kısa süreli refleks oyunlarıyla hızlan ve kendi rekorlarını kır.</p>
                {recordCount > 0 ? (
                  <span className="chip lh-record-summary">
                    <Trophy size={12} /> {recordCount}/5
                  </span>
                ) : null}
              </div>

              <button type="button" className="card lh-featured-game" onClick={() => push({ name: 'microSprint' })}>
                <span className="mode-icon indigo lh-area-icon"><Coffee size={21} /></span>
                <div className="lh-area-body">
                  <div className="lh-area-head">
                    <span className="lh-area-title">Kahve Molası</span>
                    <span className="chip">90 sn · Karma</span>
                  </div>
                  <p className="lh-area-desc">
                    90 saniyede karışık hızlı refleks tekrarı — kısa molalar için ideal.
                  </p>
                  {personalBests.sprintBest > 0 ? (
                    <div className="lh-game-rec active" style={{ marginTop: '0.45rem' }}>
                      <Trophy size={12} /> Rekor: {personalBests.sprintBest}
                    </div>
                  ) : null}
                </div>
                <ChevronRight size={18} className="lh-area-chev" />
              </button>

              <div className="lh-game-grid">
                {scoredDrills.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      className="card lh-game-card"
                      onClick={() => push(item.route)}
                    >
                      <div className="lh-mode-top">
                        <span className={`mode-icon ${item.color} lh-icon-sm`}><Icon size={17} /></span>
                        <span className="lh-micro-tag">{item.tag}</span>
                      </div>
                      <div className="lh-mode-title">{item.title}</div>
                      <div className="lh-mode-desc">{item.desc}</div>
                      <div className={`lh-game-rec ${item.best > 0 ? 'active' : ''}`}>
                        <Trophy size={11} />
                        <span>{item.best > 0 ? `Rekor ${item.best}` : 'İlk rekorunu kır'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button type="button" className="card lh-wide-drill" onClick={() => push({ name: 'clozeListening' })}>
                <span className="mode-icon blue lh-area-icon"><Headphones size={20} /></span>
                <div className="lh-area-body">
                  <div className="lh-area-head">
                    <span className="lh-area-title">Cümle İçi Dinleme & Boşluk</span>
                    <span className="chip">0.85x–1.15x</span>
                  </div>
                  <p className="lh-area-desc">
                    Gerçek cümleyi kademeli hızda dinle, gizlenen kelimeyi seç veya yaz
                  </p>
                </div>
                <ChevronRight size={18} className="lh-area-chev" />
              </button>

              <button type="button" className="card lh-wide-drill" onClick={() => push({ name: 'confusionPairs' })}>
                <span className="mode-icon magenta lh-area-icon"><GitBranch size={20} /></span>
                <div className="lh-area-body">
                  <div className="lh-area-head">
                    <span className="lh-area-title">Karıştırılan Çiftler</span>
                    <span className="chip violet">Kıyasla</span>
                  </div>
                  <p className="lh-area-desc">
                    Benzer ve zıt ön ekli kelimeleri yan yana görerek ayırt et
                  </p>
                </div>
                <ChevronRight size={18} className="lh-area-chev" />
              </button>
            </>
          ) : null}

          {learnSection === 'tools' ? (
            <>
              <div className="lh-tab-intro">
                <p>Akıllı metin ayıklama, paylaşım kutusu, kör nokta teşhisi ve çevrimdışı gramer asistanı.</p>
              </div>
              <div className="lh-practice-list">
                {[
                  {
                    route: { name: 'smartExtract' } as Route,
                    icon: FileSearch,
                    color: 'green',
                    title: 'Metinden Kelime Yakala',
                    chip: 'Smart Paste',
                    desc: 'Mektup/WhatsApp metnini yapıştır; bilmediğin kelimeleri anında ayıkla',
                  },
                  {
                    route: { name: 'quickInbox' } as Route,
                    icon: Inbox,
                    color: 'indigo',
                    title: 'Hızlı Yakalama Kutusu',
                    chip: 'Paylaş→App',
                    desc: 'Android Paylaş menüsünden veya hızlıca attığın kelimeleri akşam deftere al',
                  },
                  {
                    route: { name: 'blindSpots' } as Route,
                    icon: Crosshair,
                    color: 'rose',
                    title: 'Kişisel Kör Nokta Radarı',
                    chip: '14 Gün',
                    desc: 'En çok takıldığın artikel/seviyeyi tespit edip 3 dk özel reçete başlatır',
                  },
                  {
                    route: { name: 'grammarCheat' } as Route,
                    icon: BookType,
                    color: 'violet',
                    title: 'Gramer & Çekim Asistanı',
                    chip: 'Çevrimdışı',
                    desc: 'Son ek artikel kuralları, 4 hâl isim ve 4 zaman fiil çekim tablosu',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      className="card lh-practice-card"
                      onClick={() => push(item.route)}
                    >
                      <span className={`mode-icon ${item.color} lh-practice-icon`}><Icon size={19} /></span>
                      <div className="lh-practice-body">
                        <div className="lh-practice-title">
                          <span>{item.title}</span>
                          <span className="level-chip">{item.chip}</span>
                        </div>
                        <div className="lh-practice-desc">{item.desc}</div>
                      </div>
                      <ChevronRight size={18} className="lh-area-chev" />
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          {learnSection === 'practice' ? (
            <>
              <div className="lh-tab-intro">
                <p>Gerçek Almanca senaryolarında konuş, yaz ve kendini akıcı şekilde ifade et.</p>
              </div>

              {PRACTICE_GROUPS.map((group) => (
                <div key={group.title} className="lh-group">
                  <div className="lh-group-head">
                    <span>{group.title}</span>
                    <span className="lh-group-count">{group.items.length}</span>
                  </div>
                  <div className="lh-practice-list">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.title}
                          type="button"
                          className="card lh-practice-card"
                          onClick={() => push(item.route)}
                        >
                          <span className={`mode-icon ${item.color} lh-practice-icon`}><Icon size={19} /></span>
                          <div className="lh-practice-body">
                            <div className="lh-practice-title">
                              <span>{item.title}</span>
                              <span className="level-chip">{item.chip}</span>
                            </div>
                            <div className="lh-practice-desc">{item.desc}</div>
                          </div>
                          <ChevronRight size={18} className="lh-area-chev" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
