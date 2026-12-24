import { useMemo, useState } from 'react';
import {
  BookOpen, GraduationCap, Flame, Bell, Pencil, Sparkles, Volume2, Heart,
  ChevronRight, Play, PlusCircle, ClipboardList, Bookmark, Zap,
  Coffee, ShieldAlert, Search, RefreshCw, Check, Headphones, Inbox, FileSearch, Crosshair,
} from 'lucide-react';
import { getDailyFocus, toggleFocusChecked } from '../../core/dailyFocus';
import { useInboxStore } from '../tools/inboxStore';
import { startPodcast } from '../favorites/podcastEngine';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning, formatLocaleDate } from '../../localization';
import { dueWords, overdueWords, recallRate, isStruggling } from '../../core/srs';
import { todayProgress, computeStreak, wordOfDay } from '../../core/selectors';
import { rescueQueue } from '../../core/smartMemory';
import { ArticleBadge, ProgressRing, TopBar, Modal, Stepper } from '../../shared/ui';
import { formatGrammarSummary, speakWordText } from '../../shared/WordCard';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';
import { startOfDay } from '../../core/types';

export default function HomeScreen() {
  const { t, lang } = useI18n();
  const meaning = useMeaning();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const logs = useStore((s) => s.reviewLogs);
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const { push, setTab } = useNav();
  const [goalModal, setGoalModal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(settings.dailyGoal);

  const now = Date.now();
  const today = startOfDay(now);
  const done = todayProgress(logs, now);
  const goalPct = settings.dailyGoal > 0 ? Math.min(100, Math.round((done / settings.dailyGoal) * 100)) : 0;
  const due = useMemo(() => dueWords(words, now), [words, today]);
  const overdue = useMemo(() => overdueWords(words, today), [words, today]);
  const dueToday = Math.max(0, due.length - overdue.length);
  const streak = computeStreak(logs, now);
  const wod = useMemo(() => wordOfDay(words, now), [words, today]);
  const wodGrammar = useMemo(() => (wod ? formatGrammarSummary(wod) : null), [wod]);
  const learned = useMemo(() => words.filter((w) => w.srs.state === 'learned').length, [words]);
  const hardList = useMemo(() => words.filter(isStruggling), [words]);
  const recent = useMemo(() => [...words].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3), [words]);
  const rescue = useMemo(() => rescueQueue(words, now, 15), [words, today]);
  const inboxCount = useInboxStore((s) => s.items.length);
  const [focusRefresh, setFocusRefresh] = useState(0);
  const [focusChecked, setFocusChecked] = useState<string[]>(() => getDailyFocus(words).checkedIds);
  const focusData = useMemo(() => getDailyFocus(words, focusRefresh > 0), [words, today, focusRefresh]);
  const focusWords = focusData.words;

  const onToggleFocus = (id: string) => {
    setFocusChecked(toggleFocusChecked(id));
  };

  const hour = new Date(now).getHours();
  const greeting =
    hour < 6 ? t('home.goodNight') : hour < 12 ? t('home.goodMorning')
    : hour < 18 ? t('home.goodDay') : t('home.goodEvening2');

  const speak = (text: string) => {
    speakGerman(text, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'));
  };

  const startSmartReview = () => {
    const pool = due.length > 0 ? due : words.filter((w) => w.srs.state === 'new');
    if (pool.length === 0) {
      toast(t('home.noReview'), 'info');
      return;
    }
    push({ name: 'session', mode: 'flashcard', wordIds: pool.slice(0, 20).map((w) => w.id) });
  };

  const heroStatusLine = done >= settings.dailyGoal
    ? t('home.goalDone')
    : due.length > 0
      ? t('home.overdueToday', { o: overdue.length, t: dueToday })
      : t('home.remaining', { n: Math.max(0, settings.dailyGoal - done) });

  return (
    <div className="screen">
      <TopBar title={t('tabs.home')} icon={<BookOpen size={19} />} />
      <div className="screen-body">
        <div className="greet-row anim-in">
          <div className="greet-avatar"><GraduationCap size={24} /></div>
          <div style={{ minWidth: 0 }}>
            <div className="greet-date">{formatLocaleDate(now, lang)}</div>
            <div className="greet-title">{greeting}</div>
          </div>
          <div className="greet-actions">
            <span className="streak-pill"><Flame size={14} /> {t('home.streakPill', { n: streak })}</span>
            <button className="bell-btn" onClick={() => setTab('settings')} aria-label={t('settings.notifications')}>
              <Bell size={17} />
              {due.length > 0 ? <span className="bell-dot" /> : null}
            </button>
          </div>
        </div>

        <section className="card hm-hero anim-in-1" aria-label={t('home.dailyGoal')}>
          <div className="lh-hero-top">
            <div className="lh-hero-info">
              <div className="hm-hero-eyebrow-row">
                <span className="eyebrow">{t('home.dailyGoal')}</span>
                <button
                  type="button"
                  className="goal-edit"
                  onClick={() => { setGoalDraft(settings.dailyGoal); setGoalModal(true); }}
                  aria-label={t('home.editGoal')}
                >
                  <Pencil size={12} />
                </button>
              </div>
              <div className="hm-hero-num">
                {done}<span> {t('home.ofWords', { n: settings.dailyGoal })}</span>
              </div>
              <p className="hm-hero-sub">{heroStatusLine}</p>
            </div>
            <ProgressRing pct={goalPct} size={62} stroke={6} small />
          </div>

          {due.length > 0 ? (
            <button type="button" className="btn gradient block lg lh-primary-cta" onClick={startSmartReview}>
              <span className="lh-cta-main">
                <Play size={17} fill="currentColor" />
                <span>{t('home.startReview')}</span>
              </span>
              <span className="lh-cta-badge">{due.length} {t('common.words')}</span>
            </button>
          ) : words.length > 0 ? (
            <button type="button" className="btn gradient block lg lh-primary-cta" onClick={() => setTab('learn')}>
              <span className="lh-cta-main">
                <Sparkles size={17} />
                <span>{t('tabs.learn')}</span>
              </span>
              <span className="lh-cta-badge">Hazır</span>
            </button>
          ) : (
            <button type="button" className="btn gradient block lg lh-primary-cta" onClick={() => push({ name: 'wordEditor' })}>
              <span className="lh-cta-main">
                <PlusCircle size={17} />
                <span>{t('home.addWord')}</span>
              </span>
            </button>
          )}

          <div className="lh-tool-strip">
            <button type="button" className="lh-tool-pill" onClick={() => push({ name: 'microSprint' })}>
              <Coffee size={13} />
              <span>Kahve Molası · 90 sn</span>
            </button>
            <button
              type="button"
              className={`lh-tool-pill ${rescue.length > 0 ? 'amber' : ''}`}
              onClick={() => {
                if (rescue.length === 0) {
                  toast('Hafıza güçlü — unutma riski yok!', 'ok');
                  return;
                }
                push({ name: 'session', mode: 'flashcard', wordIds: rescue.map((w) => w.id) });
              }}
            >
              <ShieldAlert size={13} />
              <span>Kurtarma ({rescue.length})</span>
            </button>
            <button type="button" className="lh-tool-pill" onClick={() => setTab('search')}>
              <Search size={13} />
              <span>{t('common.search')}</span>
            </button>
          </div>
        </section>

        {wod ? (
          <section className="card hm-wod anim-in-2" aria-label={t('home.wordOfDay')}>
            <div className="wod-head">
              <Sparkles size={14} /> {t('home.wordOfDay')}
              {wod.level ? <span className="level-chip" style={{ marginLeft: '0.2rem' }}>{wod.level}</span> : null}
              <div className="wod-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => speak(speakWordText(wod))}
                  aria-label={t('learn.playAudio')}
                >
                  <Volume2 size={16} />
                </button>
                <button
                  type="button"
                  className={`icon-btn ${wod.favorite ? 'fav' : ''}`}
                  onClick={() => toggleFavorite(wod.id)}
                  aria-label={t('common.favorites')}
                >
                  <Heart size={16} fill={wod.favorite ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
            <button
              type="button"
              style={{ width: '100%', textAlign: 'left' }}
              onClick={() => push({ name: 'wordDetail', id: wod.id })}
            >
              <div className="wod-word-row">
                <ArticleBadge article={wod.article} solid lg />
                <span className="wod-word">{wod.german}</span>
              </div>
              <div className="wod-meaning-row">
                <div style={{ minWidth: 0 }}>
                  <div className="wod-meaning">{meaning(wod)}</div>
                  <div className="wod-type">
                    {t(`common.${wod.type}`)}
                    {wodGrammar?.text ? ` · ${wodGrammar.text}` : ''}
                  </div>
                </div>
                <ChevronRight size={19} className="wod-chevron" />
              </div>
            </button>
            {wod.examples[0] ? (
              <div className="hm-wod-ex">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="hm-wod-ex-de">“{wod.examples[0].de}”</div>
                  {wod.examples[0].tr ? <div className="hm-wod-ex-tr">{wod.examples[0].tr}</div> : null}
                </div>
                <button
                  type="button"
                  className="icon-btn sm"
                  onClick={() => speak(wod.examples[0].de)}
                  aria-label={t('learn.playAudio')}
                >
                  <Volume2 size={14} />
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {focusWords.length > 0 ? (
          <section className="card focus5-card anim-in-2" aria-label="Günün Odak 5'lisi">
            <div className="focus5-head">
              <div>
                <div className="focus5-eyebrow">GÜNÜN ODAK 5'LİSİ</div>
                <div className="focus5-sub">{focusChecked.length}/5 tamamlandı · Bugün sadece bunlara odaklan</div>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  className="icon-btn sm"
                  onClick={() => startPodcast({ queueIds: focusWords.map((w) => w.id) })}
                  aria-label="5'liyi podcast dinle"
                >
                  <Headphones size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn sm ghost"
                  onClick={() => { setFocusRefresh((n) => n + 1); setFocusChecked([]); }}
                  aria-label="Yenile"
                >
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>
            <div className="focus5-list">
              {focusWords.map((fw) => {
                const checked = focusChecked.includes(fw.id);
                return (
                  <div key={fw.id} className={`focus5-row ${checked ? 'done' : ''}`}>
                    <button
                      type="button"
                      className={`focus5-check ${checked ? 'on' : ''}`}
                      onClick={() => onToggleFocus(fw.id)}
                      aria-label="Tamamlandı"
                    >
                      {checked ? <Check size={12} strokeWidth={3} /> : null}
                    </button>
                    <button
                      type="button"
                      className="focus5-main"
                      onClick={() => push({ name: 'wordDetail', id: fw.id })}
                    >
                      <ArticleBadge article={fw.article} />
                      <span className="focus5-de">{fw.german}</span>
                      <span className="focus5-tr">{meaning(fw)}</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn sm ghost"
                      onClick={() => speak(speakWordText(fw))}
                      aria-label="Dinle"
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className="btn outline block"
              style={{ marginTop: '0.6rem', padding: '0.5rem', fontSize: '0.78rem' }}
              onClick={() => push({ name: 'session', mode: 'meaning', wordIds: focusWords.map((w) => w.id) })}
            >
              <Play size={13} fill="currentColor" /> 5'liyi 1 dk Kontrol Et
            </button>
          </section>
        ) : null}

        <div className="hm-tool-pills anim-in-3">
          <button type="button" className="hm-tool-pill" onClick={() => push({ name: 'cheatSheets' })}>
            <Zap size={14} style={{ color: 'var(--rose)' }} /> Acil Kartlar
          </button>
          <button type="button" className="hm-tool-pill" onClick={() => push({ name: 'quickInbox' })}>
            <Inbox size={14} style={{ color: 'var(--primary)' }} /> Hızlı Kutu
            {inboxCount > 0 ? <span className="hm-pill-badge">{inboxCount}</span> : null}
          </button>
          <button type="button" className="hm-tool-pill" onClick={() => push({ name: 'smartExtract' })}>
            <FileSearch size={14} style={{ color: 'var(--green)' }} /> Metin Ayıkla
          </button>
          <button type="button" className="hm-tool-pill" onClick={() => push({ name: 'blindSpots' })}>
            <Crosshair size={14} style={{ color: 'var(--violet)' }} /> Kör Nokta
          </button>
        </div>

        <div className="hm-quick-grid anim-in-3">
          <button type="button" className="hm-quick-card indigo" onClick={() => push({ name: 'wordEditor' })}>
            <span className="quick-icon"><PlusCircle size={18} /></span>
            <span className="hm-quick-text">
              <b>{t('home.addWord')}</b>
              <small>Yeni kayıt</small>
            </span>
          </button>
          <button type="button" className="hm-quick-card violet" onClick={() => push({ name: 'sessionSetup', mode: 'meaning' })}>
            <span className="quick-icon"><ClipboardList size={18} /></span>
            <span className="hm-quick-text">
              <b>{t('home.solveTest')}</b>
              <small>Anlam testi</small>
            </span>
          </button>
          <button type="button" className="hm-quick-card green" onClick={() => push({ name: 'collections' })}>
            <span className="quick-icon"><Bookmark size={18} /></span>
            <span className="hm-quick-text">
              <b>{t('home.myCollections')}</b>
              <small>{collections.length} liste</small>
            </span>
          </button>
          <button
            type="button"
            className="hm-quick-card rose"
            onClick={() => {
              if (hardList.length === 0) { toast(t('learn.noHard'), 'info'); return; }
              push({ name: 'session', mode: 'hard', wordIds: hardList.slice(0, 20).map((w) => w.id) });
            }}
          >
            <span className="quick-icon"><Zap size={18} /></span>
            <span className="hm-quick-text">
              <b>{t('home.hardWords')}</b>
              <small>{hardList.length} {t('common.words')}</small>
            </span>
          </button>
        </div>

        <div className="section-head">
          <span className="section-title">{t('home.summary')}</span>
          <button type="button" className="link-btn" onClick={() => setTab('stats')}>{t('tabs.stats')}</button>
        </div>
        <div className="card hm-metrics anim-in-4">
          <div className="hm-metric-cell">
            <b className="indigo">{words.length}</b>
            <span>Toplam</span>
          </div>
          <div className="hm-metric-cell">
            <b className="green">{learned}</b>
            <span>Öğrenilen</span>
          </div>
          <div className="hm-metric-cell">
            <b className="indigo">%{recallRate(words)}</b>
            <span>Hatırlama</span>
          </div>
          <div className="hm-metric-cell">
            <b className="violet">{streak}g</b>
            <span>Seri</span>
          </div>
        </div>

        <div className="section-head">
          <span className="section-title">{t('home.recent')}</span>
          <button type="button" className="link-btn" onClick={() => setTab('words')}>{t('common.seeAll')}</button>
        </div>
        {recent.map((w) => {
          const gram = formatGrammarSummary(w);
          return (
            <button key={w.id} type="button" className="card hm-recent-row" onClick={() => push({ name: 'wordDetail', id: w.id })}>
              <ArticleBadge article={w.article} solid />
              <div className="hm-recent-body">
                <div className="hm-recent-top">
                  <span className="recent-word">{w.german}</span>
                  {w.level ? <span className="level-chip">{w.level}</span> : null}
                </div>
                <div className="recent-meaning">
                  {meaning(w)}
                  {gram?.text ? <span className="hm-recent-gram"> · {gram.text}</span> : null}
                </div>
              </div>
              <span
                className="icon-btn sm"
                role="button"
                tabIndex={0}
                onClick={(e) => { e.stopPropagation(); speak(speakWordText(w)); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation();
                    speak(speakWordText(w));
                  }
                }}
                aria-label={t('learn.playAudio')}
              >
                <Volume2 size={15} />
              </span>
            </button>
          );
        })}
      </div>

      {goalModal ? (
        <Modal
          title={t('home.goalTitle')} onClose={() => setGoalModal(false)}
          actions={
            <>
              <button className="btn outline" onClick={() => setGoalModal(false)}>{t('common.cancel')}</button>
              <button className="btn primary" onClick={() => { updateSettings({ dailyGoal: goalDraft }); setGoalModal(false); toast(t('common.saved')); }}>
                {t('common.save')}
              </button>
            </>
          }
        >
          <div className="goal-big">
            <div className="n">{goalDraft}</div>
            <div className="l">{t('onboarding.perDay')}</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Stepper value={goalDraft} min={1} max={100} step={1} onChange={setGoalDraft} />
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
