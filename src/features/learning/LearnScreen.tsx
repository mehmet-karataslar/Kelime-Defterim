import {
  BookOpen, ArrowLeft, Flame, Play, ArrowRight, ChevronRight, SlidersHorizontal,
  Copy, Tag, ClipboardList, PenLine, Headphones, CircleDot, AlignLeft, Zap,
  Stethoscope, Building2, FileCheck2, Check, Baby, Settings,
  Coffee, Layers, Shuffle, Swords, Compass, GitBranch, Mic, MessageSquare, BookMarked, Network, ShieldAlert, BarChart3, Scale,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import {
  StudyMode, DAY, LEARN_LEVELS, Level, matchesSelectedLevels, startOfDay,
} from '../../core/types';
import { dueWords, isStruggling } from '../../core/srs';
import { todayProgress, computeStreak } from '../../core/selectors';
import { rescueQueue } from '../../core/smartMemory';
import { ProgressRing } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

const MODES: { mode: StudyMode; icon: typeof Copy; color: string }[] = [
  { mode: 'flashcard', icon: Copy, color: 'indigo' },
  { mode: 'article', icon: Tag, color: 'violet' },
  { mode: 'meaning', icon: ClipboardList, color: 'green' },
  { mode: 'writing', icon: PenLine, color: 'blue' },
  { mode: 'listening', icon: Headphones, color: 'magenta' },
  { mode: 'matching', icon: CircleDot, color: 'green' },
  { mode: 'sentence', icon: AlignLeft, color: 'blue' },
  { mode: 'hard', icon: Zap, color: 'rose' },
];

export default function LearnScreen() {
  const { t } = useI18n();
  const words = useStore((s) => s.words);
  const logs = useStore((s) => s.reviewLogs);
  const sessions = useStore((s) => s.sessions);
  const settings = useStore((s) => s.settings);
  const personalBests = useStore((s) => s.personalBests);
  const updateSettings = useStore((s) => s.updateSettings);
  const { push, back, stack } = useNav();

  const selectedLevels: Level[] = settings.learnLevels ?? [];
  const toggleLevel = (lvl: Level) => {
    const next = selectedLevels.includes(lvl)
      ? selectedLevels.filter((x) => x !== lvl)
      : [...selectedLevels, lvl];
    updateSettings({ learnLevels: next });
  };
  const clearLevels = () => updateSettings({ learnLevels: [] });

  const scopedWords = words.filter((w) => matchesSelectedLevels(w.level, selectedLevels));
  const now = Date.now();
  const due = dueWords(scopedWords, now);
  const newWords = scopedWords.filter((w) => w.srs.state === 'new');
  const hard = scopedWords.filter(isStruggling);
  const done = todayProgress(logs, now);
  const goalPct = settings.dailyGoal > 0 ? Math.min(100, Math.round((done / settings.dailyGoal) * 100)) : 0;
  const streak = computeStreak(logs, now);
  const rescue = rescueQueue(scopedWords, now, 15);

  const smartStart = () => {
    const pool = [...due, ...newWords].slice(0, 20);
    if (pool.length === 0) { toast(t('learn.notEnough'), 'info'); return; }
    push({
      name: 'session',
      mode: 'flashcard',
      wordIds: pool.map((w) => w.id),
      level: selectedLevels.length === 1 ? selectedLevels[0] : null,
    });
  };

  const relTime = (ts: number): string => {
    const today = startOfDay(now);
    if (ts >= today) return t('common.today');
    if (ts >= today - DAY) return t('common.yesterday');
    return t('common.daysAgo', { n: Math.round((today - startOfDay(ts)) / DAY) });
  };

  return (
    <div className="screen">
      <header className="topbar">
        {stack.length > 0 ? (
          <button className="topbar-back" onClick={back} aria-label={t('common.back')}><ArrowLeft size={21} /></button>
        ) : null}
        <div className="topbar-title"><span className="topbar-tile"><BookOpen size={19} /></span>{t('learn.title')}</div>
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.9rem' }} className="anim-in">
          <p className="muted" style={{ fontSize: '0.85rem' }}>{t('learn.subtitle')}</p>
          <span className="streak-pill"><Flame size={14} /> {t('home.streakPill', { n: streak })}</span>
        </div>

        <div className="card learn-summary anim-in-1">
          <div className="learn-summary-head">
            <div>
              <div className="eyebrow">{t('learn.dailySummary')}</div>
              <div className="learn-summary-title">{t('learn.goalReady')}</div>
            </div>
            <ProgressRing pct={goalPct} size={62} stroke={7} small />
          </div>

          <div className="level-check-section">
            <div className="level-check-head">
              <span className="eyebrow" style={{ margin: 0 }}>SEVİYE SEÇİMİ</span>
              {selectedLevels.length > 0 ? (
                <button className="link-btn" style={{ fontSize: '0.72rem' }} onClick={clearLevels}>
                  Tümü ({words.length})
                </button>
              ) : (
                <span className="muted-3" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Tümü aktif</span>
              )}
            </div>
            <div className="level-check-grid">
              {LEARN_LEVELS.map((lvl) => {
                const checked = selectedLevels.includes(lvl);
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    className={`level-check-pill ${checked ? 'on' : ''}`}
                    onClick={() => toggleLevel(lvl)}
                  >
                    <span className={`mini-cb ${checked ? 'on' : ''}`}>
                      {checked ? <Check size={11} strokeWidth={3.2} /> : null}
                    </span>
                    <span>{lvl}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="learn-stats">
            <div className="learn-stat indigo"><div className="n">{due.length}</div><div className="l">{t('learn.dueCount')}</div></div>
            <div className="learn-stat green"><div className="n">{newWords.length}</div><div className="l">{t('learn.newCount')}</div></div>
            <div className="learn-stat rose"><div className="n">{hard.length}</div><div className="l">{t('learn.hardCount')}</div></div>
          </div>
          <button className="btn gradient block lg" onClick={smartStart}>
            <Play size={17} fill="currentColor" /> {t('learn.smartReview')}
            {selectedLevels.length > 0 ? ` (${selectedLevels.join(', ')})` : ''}
          </button>
          {rescue.length > 0 ? (
            <button
              className="btn outline block"
              style={{ marginTop: '0.55rem', borderColor: 'var(--amber-border)', color: 'var(--amber)' }}
              onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: rescue.map((w) => w.id) })}
            >
              <ShieldAlert size={16} /> Unutulmak Üzere Olanlar: Kurtarma Tekrarı ({rescue.length})
            </button>
          ) : null}
        </div>

        <div className="section-head">
          <span className="section-title">Etkileşimli Antrenman & Rekorlar</span>
          <span className="chip">Hızlı</span>
        </div>
        <div className="challenge-grid anim-in-1">
          <button className="card challenge-card" onClick={() => push({ name: 'microSprint' })}>
            <div className="challenge-top">
              <span className="mode-icon indigo"><Coffee size={18} /></span>
              {personalBests.sprintBest > 0 ? <span className="chip">Rekor {personalBests.sprintBest}</span> : null}
            </div>
            <div className="mode-title">Kahve Molası</div>
            <div className="mode-desc">90 sn karma refleks tekrarı</div>
          </button>
          <button className="card challenge-card" onClick={() => push({ name: 'articleSwipe' })}>
            <div className="challenge-top">
              <span className="mode-icon rose"><Layers size={18} /></span>
              {personalBests.articleSwipe60 > 0 ? <span className="chip">Rekor {personalBests.articleSwipe60}</span> : null}
            </div>
            <div className="mode-title">Artikel Refleksi</div>
            <div className="mode-desc">Tek el kaydır: der / die / das</div>
          </button>
          <button className="card challenge-card" onClick={() => push({ name: 'verbDuel' })}>
            <div className="challenge-top">
              <span className="mode-icon violet"><Swords size={18} /></span>
              {personalBests.verbDuelBest > 0 ? <span className="chip">Rekor {personalBests.verbDuelBest}</span> : null}
            </div>
            <div className="mode-title">Fiil Düellosu</div>
            <div className="mode-desc">Perfekt (haben/sein) & Präteritum</div>
          </button>
          <button className="card challenge-card" onClick={() => push({ name: 'satzbau' })}>
            <div className="challenge-top">
              <span className="mode-icon blue"><Shuffle size={18} /></span>
              {personalBests.satzbauBest > 0 ? <span className="chip">Rekor {personalBests.satzbauBest}</span> : null}
            </div>
            <div className="mode-title">Cümle İnşa (Satzbau)</div>
            <div className="mode-desc">Kelimeleri doğru sıraya diz</div>
          </button>
          <button className="card challenge-card" onClick={() => push({ name: 'prepTrainer' })}>
            <div className="challenge-top">
              <span className="mode-icon green"><Compass size={18} /></span>
              {personalBests.prepBest > 0 ? <span className="chip">Rekor {personalBests.prepBest}</span> : null}
            </div>
            <div className="mode-title">Edat + Hâl</div>
            <div className="mode-desc">Verben mit Präpositionen</div>
          </button>
          <button className="card challenge-card" onClick={() => push({ name: 'confusionPairs' })}>
            <div className="challenge-top">
              <span className="mode-icon magenta"><GitBranch size={18} /></span>
            </div>
            <div className="mode-title">Karıştırılan Çiftler</div>
            <div className="mode-desc">Benzer/zıt ön ekleri kıyasla</div>
          </button>
        </div>

        <div className="section-head">
          <span className="section-title">Pratik & İletişim</span>
          <span className="chip">A1 – B2</span>
        </div>
        <div className="practice-hub anim-in-1">
          <button className="card practice-card" onClick={() => push({ name: 'debateDefense' })}>
            <span className="mode-icon rose"><Scale size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Tartışma & Kendini Savunma <span className="level-chip">A2–B2</span></div>
              <div className="practice-card-desc">Siyaset, doktor, iş yeri, ev sahibi, kurum, tüketici, avukat ve mahkeme: 90 kalıp, 8 uzun diyalog, 8 bağlantılı prova ve 320 kelime</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'shadowing' })}>
            <span className="mode-icon magenta"><Mic size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Sesli Telaffuz & Gölgeleme <span className="level-chip">Konuşma</span></div>
              <div className="practice-card-desc">Dinle, Almanca söyle ve konuşma tanıma ile telaffuzunu anında ölç</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'roleplay' })}>
            <span className="mode-icon indigo"><MessageSquare size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">İnteraktif Rol Yapma <span className="level-chip">B1.2–B2</span></div>
              <div className="practice-card-desc">Müşteri, usta, Bürgeramt ve doktor senaryolarında yanıt seçerek ilerle</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'microJournal' })}>
            <span className="mode-icon blue"><BookMarked size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Tek Cümlelik Günlük <span className="level-chip">Aktif Yazım</span></div>
              <div className="practice-card-desc">Günün hedef kelimeleriyle 1–3 cümle yaz, anında gramer puanı al</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'wordFamily' })}>
            <span className="mode-icon violet"><Network size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Kelime Ailesi Haritası</div>
              <div className="practice-card-desc">Akraba, eş/zıt anlamlı ve kök bağlantılı kelimeleri ağ haritasıyla öğren</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'u9Prep' })}>
            <span className="mode-icon green"><Baby size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">U9 Muayenesi Hazırlık <span className="level-chip">A1–B2</span></div>
              <div className="practice-card-desc">Almanya 5 yaş gelişim kontrolü: doktor soruları, çocuk–doktor diyalogları ve kelimeler</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'doctorDialogues' })}>
            <span className="mode-icon rose"><Stethoscope size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Hasta–Doktor Diyalogları <span className="level-chip">B2</span></div>
              <div className="practice-card-desc">Randevu, şikâyet, muayene, teşhis, ilaç ve kontrol testleri</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'officialComms' })}>
            <span className="mode-icon blue"><Building2 size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Resmî Kurumlarla İletişim <span className="level-chip">B1.2</span></div>
              <div className="practice-card-desc">Bürgeramt, Ausländerbehörde, Jobcenter, Finanzamt & e-posta rehberi</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
          <button className="card practice-card" onClick={() => push({ name: 'writingReview' })}>
            <span className="mode-icon green"><FileCheck2 size={20} /></span>
            <div className="practice-card-body">
              <div className="practice-card-title">Metin Yazma & Gramer İnceleme</div>
              <div className="practice-card-desc">Almanca metin yaz, hatalarını gör, kişiselleştirilmiş gramer testi çöz</div>
            </div>
            <ChevronRight size={18} className="muted-3" />
          </button>
        </div>

        <div className="section-head">
          <span className="section-title">{t('learn.modes')}</span>
          <span className="chip gray">{t('learn.modesCount', { n: MODES.length })}</span>
        </div>
        <div className="mode-grid anim-in-2">
          {MODES.map(({ mode, icon: Icon, color }) => (
            <button key={mode} className="card mode-card" onClick={() => push({ name: 'sessionSetup', mode })}>
              <span className={`mode-icon ${color}`}><Icon size={19} /></span>
              <ArrowRight size={16} className="mode-arrow" />
              <div className="mode-title">{t(`learn.${mode}`)}</div>
              <div className="mode-desc">{t(`learn.${mode}Desc`)}</div>
            </button>
          ))}
        </div>

        <button className="custom-banner anim-in-3" onClick={() => push({ name: 'sessionSetup' })}>
          <span className="custom-icon"><SlidersHorizontal size={19} /></span>
          <span>
            <span className="custom-title">{t('learn.custom')}</span>
            <div className="custom-desc">{t('learn.customDesc')}</div>
          </span>
          <ChevronRight size={19} />
        </button>

        <div className="section-head"><span className="section-title">{t('learn.recentSessions')}</span></div>
        {sessions.length === 0 ? (
          <div className="card" style={{ padding: '1.2rem', textAlign: 'center' }}>
            <p className="muted" style={{ fontSize: '0.85rem' }}>{t('learn.noSessionsDesc')}</p>
          </div>
        ) : sessions.slice(0, 5).map((s) => {
          const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
          const meta = MODES.find((m) => m.mode === s.mode) ?? MODES[0];
          const Icon = meta.icon;
          return (
            <div key={s.id} className="card session-row">
              <span className={`mode-icon ${meta.color}`} style={{ width: '2.3rem', height: '2.3rem' }}><Icon size={16} /></span>
              <div>
                <div className="session-title">{t(`learn.${s.mode}`)} · %{pct}</div>
                <div className="session-meta">{t('collections.wordsCount', { n: s.total })} · {relTime(s.ts)}</div>
              </div>
              {pct >= 85 ? <span className="chip green">{t('learn.great')}</span>
                : s.level ? <span className="chip">{s.level}</span>
                : <span className="chip green">{t('learn.completed')}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
