import { KeyboardEvent, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart, Play, Presentation, Car, SlidersHorizontal,
  Shuffle, Repeat, Timer, Volume2, RotateCcw, Headphones, Search, X, Sparkles,
  BookOpen, ArrowRight, ListMusic,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { FavSection, useNav } from '../../app/navigation';
import { useMeaning } from '../../localization';
import { foldForSearch } from '../../core/types';
import { ArticleBadge, StatusDot, Switch, TopBar } from '../../shared/ui';
import { formatGrammarSummary } from '../../shared/WordCard';
import { listVoices, speakUtterance, VoiceOption } from '../../core/audio';
import { toast } from '../../shared/toastStore';
import { usePodcastStore } from './podcastStore';
import {
  buildQueueWords,
  estimateQueueSeconds,
  formatDuration,
  sourceKeyOf,
} from './scriptBuilder';
import { setSleepTimerLive, startPodcast } from './podcastEngine';
import {
  ExampleCount,
  PODCAST_PRESETS,
  QueueSort,
  QueueSource,
  SleepTimerMinutes,
} from './types';

const SOURCES: { id: QueueSource; label: string }[] = [
  { id: 'favorites', label: 'Favoriler' },
  { id: 'focus5', label: 'Günün 5\'lisi' },
  { id: 'favHard', label: 'Zor Favoriler' },
  { id: 'favRecent', label: 'Son Eklenen' },
  { id: 'favRescue', label: 'Unutma Riski' },
  { id: 'rescue', label: 'Tüm Kurtarma' },
  { id: 'collection', label: 'Koleksiyon' },
];

const SORTS: { id: QueueSort; label: string }[] = [
  { id: 'recent', label: 'Son Eklenen' },
  { id: 'hardest', label: 'En Zor' },
  { id: 'shuffle', label: 'Karışık' },
  { id: 'alpha', label: 'A → Z' },
];

const SLEEP_OPTIONS: SleepTimerMinutes[] = [0, 5, 10, 15, 30];

const FAV_TABS: { id: FavSection; label: string; icon: typeof ListMusic }[] = [
  { id: 'queue', label: 'Liste', icon: ListMusic },
  { id: 'flow', label: 'Akış', icon: Sparkles },
  { id: 'audio', label: 'Ses', icon: SlidersHorizontal },
];

export default function FavoritesScreen() {
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const meaning = useMeaning();
  const { push, setTab, favSection, setFavSection } = useNav();

  const settings = usePodcastStore((s) => s.settings);
  const resumeMap = usePodcastStore((s) => s.resumeMap);
  const shuffleSeed = usePodcastStore((s) => s.shuffleSeed);
  const updateSettings = usePodcastStore((s) => s.updateSettings);
  const reshuffle = usePodcastStore((s) => s.reshuffle);
  const clearResume = usePodcastStore((s) => s.clearResume);

  const [listFilter, setListFilter] = useState('');
  const deferredFilter = useDeferredValue(listFilter);
  const [visibleCount, setVisibleCount] = useState(60);
  const [deVoices, setDeVoices] = useState<VoiceOption[]>([]);
  const [trVoices, setTrVoices] = useState<VoiceOption[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Record<FavSection, HTMLButtonElement | null>>({
    queue: null,
    flow: null,
    audio: null,
  });

  const favCount = useMemo(() => words.filter((w) => w.favorite).length, [words]);

  const queue = useMemo(
    () => buildQueueWords(words, collections, settings, shuffleSeed),
    [words, collections, settings, shuffleSeed],
  );

  const queueIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    queue.forEach((w, i) => map.set(w.id, i));
    return map;
  }, [queue]);

  const filteredQueue = useMemo(() => {
    const q = deferredFilter.trim() ? foldForSearch(deferredFilter) : '';
    if (!q) return queue;
    return queue.filter((w) =>
      foldForSearch(`${w.article ?? ''} ${w.german} ${w.senses.map((s) => `${s.tr} ${s.en ?? ''}`).join(' ')}`).includes(q),
    );
  }, [queue, deferredFilter]);

  useEffect(() => {
    setVisibleCount(60);
  }, [deferredFilter, settings.source, settings.collectionId, settings.sort, shuffleSeed]);

  const visibleQueue = useMemo(
    () => filteredQueue.slice(0, visibleCount),
    [filteredQueue, visibleCount],
  );

  const estSeconds = useMemo(() => estimateQueueSeconds(queue, settings), [queue, settings]);
  const srcKey = sourceKeyOf(settings);
  const resumeEntry = resumeMap[srcKey];
  const resumeIdx = useMemo(() => {
    if (!resumeEntry || queue.length === 0) return -1;
    const byId = queueIndexMap.get(resumeEntry.wordId);
    if (byId !== undefined) return byId;
    if (resumeEntry.index > 0 && resumeEntry.index < queue.length) return resumeEntry.index;
    return -1;
  }, [resumeEntry, queue.length, queueIndexMap]);

  useEffect(() => {
    if (favSection !== 'audio' || voicesLoaded) return;
    let mounted = true;
    Promise.all([listVoices('de'), listVoices('tr')]).then(([de, tr]) => {
      if (!mounted) return;
      setDeVoices(de);
      setTrVoices(tr);
      setVoicesLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, [favSection, voicesLoaded]);

  const handleStart = (viewMode?: 'slide' | 'car', startIndex = 0) => {
    if (queue.length === 0) {
      toast('Bu listede henüz kelime yok.', 'info');
      return;
    }
    startPodcast({
      queueIds: queue.map((w) => w.id),
      startIndex,
      viewMode,
    });
  };

  const handleTestVoice = (lang: 'de-DE' | 'tr-TR') => {
    const isDe = lang === 'de-DE';
    void speakUtterance({
      text: isDe ? 'Guten Tag! Ich lerne jeden Tag neue Wörter.' : 'Merhaba! Bugünkü favori kelimeler başlıyor.',
      lang,
      rate: isDe ? settings.deRate : settings.trRate,
      voiceId: isDe ? settings.deVoiceId : settings.trVoiceId,
    });
  };

  const adjust = (val: number, delta: number, min: number, max: number) =>
    Math.round(Math.max(min, Math.min(max, val + delta)) * 100) / 100;

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % FAV_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + FAV_TABS.length) % FAV_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = FAV_TABS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const target = FAV_TABS[nextIdx];
    setFavSection(target.id);
    tabRefs.current[target.id]?.focus();
  };

  const activePresetTitle = PODCAST_PRESETS.find((p) => p.id === settings.preset)?.title ?? 'Aktif Hatırlama';
  const activeSourceLabel = SOURCES.find((s) => s.id === settings.source)?.label ?? 'Favoriler';

  return (
    <div className="screen">
      <TopBar title="Favorilerim" icon={<Heart size={19} fill="currentColor" />} />
      <div className="screen-body">
        <div className="fav-hero fv-hero anim-in">
          <div className="fav-hero-top">
            <span className="fav-hero-eyebrow">
              <Headphones size={13} /> PODCAST & SLAYT STÜDYOSU
            </span>
            <span className="fav-hero-pill">{favCount} favori</span>
          </div>

          <div className="fav-hero-title">
            {queue.length > 0 ? `${queue.length} kelime hazır` : 'Favorilerini dinlemeye başla'}
          </div>
          <div className="fav-hero-sub">
            {queue.length > 0
              ? `${activePresetTitle} · ${formatDuration(estSeconds)} · ${activeSourceLabel}`
              : 'Beğendiğin kelimelerdeki kalbe dokun; tek tuşla slayt veya podcast gibi dinle.'}
          </div>

          <div className="fav-hero-actions">
            {resumeIdx > 0 ? (
              <button className="btn white fav-hero-main" onClick={() => handleStart(settings.viewMode, resumeIdx)}>
                <Play size={17} fill="currentColor" /> Devam Et ({resumeIdx + 1}/{queue.length})
              </button>
            ) : (
              <button
                className="btn white fav-hero-main"
                onClick={() => handleStart(settings.viewMode, 0)}
                disabled={queue.length === 0}
              >
                <Play size={17} fill="currentColor" /> Tümünü Başlat
              </button>
            )}
            {resumeIdx > 0 ? (
              <button
                className="fav-hero-ghost-btn"
                onClick={() => {
                  clearResume(srcKey);
                  handleStart(settings.viewMode, 0);
                }}
                aria-label="Baştan başlat"
              >
                <RotateCcw size={16} />
              </button>
            ) : null}
          </div>

          <div className="fav-mode-pills">
            <button
              className={`fav-mode-pill ${settings.viewMode === 'slide' ? 'active' : ''}`}
              onClick={() => {
                updateSettings({ viewMode: 'slide' });
                if (queue.length > 0) handleStart('slide', resumeIdx > 0 ? resumeIdx : 0);
              }}
            >
              <Presentation size={15} /> Slayt Modu
            </button>
            <button
              className={`fav-mode-pill ${settings.viewMode === 'car' ? 'active' : ''}`}
              onClick={() => {
                updateSettings({ viewMode: 'car' });
                if (queue.length > 0) handleStart('car', resumeIdx > 0 ? resumeIdx : 0);
              }}
            >
              <Car size={15} /> Araba Modu
            </button>
          </div>
        </div>

        <div className="lh-tablist cols-3" role="tablist" aria-label="Favoriler bölümleri">
          {FAV_TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const active = favSection === tab.id;
            const count = tab.id === 'queue' ? queue.length : tab.id === 'flow' ? PODCAST_PRESETS.length : undefined;
            return (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[tab.id] = el; }}
                type="button"
                role="tab"
                id={`fv-tab-${tab.id}`}
                className="lh-tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setFavSection(tab.id)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {typeof count === 'number' ? <span className="lh-tab-count">{count}</span> : null}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          aria-labelledby={`fv-tab-${favSection}`}
          key={favSection}
          className="lh-panel anim-in"
        >
          {favSection === 'queue' ? (
            <>
              <div className="card fv-source-card">
                <div className="filter-row" style={{ margin: 0, paddingBottom: '0.2rem' }}>
                  {SOURCES.map((src) => (
                    <button
                      key={src.id}
                      className={`filter-chip ${settings.source === src.id ? 'active' : ''}`}
                      onClick={() =>
                        updateSettings({
                          source: src.id,
                          collectionId:
                            src.id === 'collection'
                              ? settings.collectionId ?? collections[0]?.id ?? null
                              : settings.collectionId,
                        })
                      }
                    >
                      {src.label}
                    </button>
                  ))}
                </div>

                {settings.source === 'collection' && collections.length > 0 ? (
                  <div style={{ marginTop: '0.55rem' }}>
                    <select
                      className="input-select"
                      value={settings.collectionId ?? ''}
                      onChange={(e) => updateSettings({ collectionId: e.target.value || null })}
                    >
                      {collections.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.wordIds.length})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div className="fav-panel-row" style={{ marginTop: '0.68rem', marginBottom: '0.35rem' }}>
                  <div className="fav-panel-label" style={{ margin: 0 }}>Sıralama</div>
                  {settings.sort === 'shuffle' ? (
                    <button className="link-btn" onClick={reshuffle} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Shuffle size={12} /> Yeniden Karıştır
                    </button>
                  ) : null}
                </div>
                <div className="fav-chip-grid">
                  {SORTS.map((st) => (
                    <button
                      key={st.id}
                      className={`fav-mini-chip ${settings.sort === st.id ? 'active' : ''}`}
                      onClick={() => {
                        updateSettings({ sort: st.id });
                        if (st.id === 'shuffle') reshuffle();
                      }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {queue.length > 5 ? (
                <div className="search-bar">
                  <Search size={17} />
                  <input
                    ref={searchInputRef}
                    value={listFilter}
                    onChange={(e) => setListFilter(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                        searchInputRef.current?.blur();
                      }
                    }}
                    placeholder="Bu listede kelime ara…"
                    aria-label="Bu listede kelime ara"
                  />
                  {listFilter ? (
                    <button className="search-clear" onClick={() => setListFilter('')} aria-label="Temizle">
                      <X size={15} />
                    </button>
                  ) : null}
                </div>
              ) : null}

              {queue.length === 0 ? (
                <div className="card fav-empty">
                  <div className="fav-empty-icon">
                    <Heart size={28} />
                  </div>
                  <h3>
                    {settings.source === 'favorites'
                      ? 'Henüz favori kelimen yok'
                      : 'Bu kaynak listede kelime yok'}
                  </h3>
                  <p>
                    {settings.source === 'favorites'
                      ? 'Kelimelerim veya Ara sekmesinde kalp ikonuna basarak favorilerini ekle. İstersen hemen bir koleksiyonu da podcast gibi dinleyebilirsin.'
                      : 'Farklı bir kaynak seçebilir veya Kelimelerim ekranından favori ekleyebilirsin.'}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button className="btn primary" onClick={() => setTab('words')}>
                      <BookOpen size={16} /> Kelimelere Git
                    </button>
                    {collections.length > 0 ? (
                      <button
                        className="btn outline"
                        onClick={() => updateSettings({ source: 'collection', collectionId: collections[0].id })}
                      >
                        <Sparkles size={16} /> Koleksiyon Dinle
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : (
                <>
                  <div className="fav-word-list">
                    {visibleQueue.map((w, idx) => {
                      const queueIdx = queueIndexMap.get(w.id) ?? idx;
                      const isResume = queueIdx === resumeIdx && resumeIdx > 0;
                      const gram = formatGrammarSummary(w);
                      return (
                        <div
                          key={w.id}
                          className={`card word-card fv-queue-item ${isResume ? 'resume' : ''} ${idx >= 8 ? 'wc-defer' : ''}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => push({ name: 'wordDetail', id: w.id })}
                          onKeyDown={(e) => {
                            if (e.target !== e.currentTarget) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              push({ name: 'wordDetail', id: w.id });
                            }
                          }}
                        >
                          <div className="word-main">
                            <div className="word-top">
                              <span className="fav-q-num">{queueIdx + 1}</span>
                              <ArticleBadge article={w.article} />
                              <span className="word-german">{w.german}</span>
                              {w.level ? <span className="level-chip">{w.level}</span> : null}
                              <StatusDot word={w} />
                            </div>
                            <div className="word-meaning">{meaning(w)}</div>
                            <div className="word-meta" style={{ flexWrap: 'wrap' }}>
                              {gram?.text ? <span>{gram.text} ·</span> : null}
                              <span>{w.examples[0] ? `${w.examples.length} örnek` : 'Örnek yok'}</span>
                              {w.mnemonic || w.mnemonicAudio ? <span>· Hafıza çivisi</span> : null}
                              {isResume ? <span style={{ color: 'var(--primary)', fontWeight: 800 }}>· Kaldığın yer</span> : null}
                            </div>
                          </div>
                          <div className="word-actions">
                            <button
                              className="icon-btn sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStart(settings.viewMode, Math.max(0, queueIdx));
                              }}
                              aria-label="Buradan başlat"
                            >
                              <Play size={14} fill="currentColor" style={{ marginLeft: 1 }} />
                            </button>
                            <button
                              className={`icon-btn sm ${w.favorite ? 'fav' : 'fav-off'}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(w.id);
                              }}
                              aria-label="Favoriden çıkar"
                            >
                              <Heart size={14} fill={w.favorite ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {visibleCount < filteredQueue.length ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '0.5rem 0 1.2rem' }}>
                      <button
                        type="button"
                        className="btn outline"
                        onClick={() => setVisibleCount((c) => Math.min(filteredQueue.length, c + 60))}
                      >
                        +{Math.min(60, filteredQueue.length - visibleCount)} ({visibleCount}/{filteredQueue.length})
                      </button>
                    </div>
                  ) : null}
                </>
              )}
            </>
          ) : null}

          {favSection === 'flow' ? (
            <>
              <div className="lh-tab-intro">
                <p>Kelimelerin hangi akışla okunacağını, döngüyü ve uyku zamanlayıcısını ayarla.</p>
              </div>

              <div className="fv-preset-list">
                {PODCAST_PRESETS.map((p) => {
                  const active = settings.preset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`card preset-card fv-preset-card ${p.accent} ${active ? 'active' : ''}`}
                      onClick={() => updateSettings({ preset: p.id })}
                    >
                      <div className="preset-head">
                        <span className="preset-title">{p.title}</span>
                        <span className="preset-badge">{p.badge}</span>
                      </div>
                      <div className="preset-desc" style={{ minHeight: 0 }}>{p.desc}</div>
                      <div className="preset-flow">
                        {p.flowChips.map((chip, i) => (
                          <span key={chip} className="preset-step-wrap">
                            <span className="preset-step">{chip}</span>
                            {i < p.flowChips.length - 1 ? <ArrowRight size={10} className="preset-arrow" /> : null}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="card fv-studio-group">
                <div className="fav-panel-row" style={{ marginBottom: '0.5rem' }}>
                  <div className="fv-group-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
                    <Timer size={14} /> Zamanlayıcı & Döngü
                  </div>
                  <button
                    className={`fav-loop-pill ${settings.loop ? 'active' : ''}`}
                    onClick={() => updateSettings({ loop: !settings.loop })}
                  >
                    <Repeat size={13} /> {settings.loop ? 'Döngü Açık' : 'Döngü Kapalı'}
                  </button>
                </div>
                <div className="fav-sleep-row">
                  {SLEEP_OPTIONS.map((m) => (
                    <button
                      key={m}
                      className={`fav-mini-chip ${settings.sleepTimerMin === m ? 'active' : ''}`}
                      onClick={() => setSleepTimerLive(m)}
                    >
                      {m === 0 ? 'Kapalı' : `${m} dk`}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {favSection === 'audio' ? (
            <>
              <div className="lh-tab-intro">
                <p>Konuşma hızını, duraklama sürelerini, ses tonunu ve okuma detaylarını özelleştir.</p>
              </div>

              <div className="card fv-studio-group">
                <div className="fv-group-title">Hız & Ritim</div>
                <div className="fav-control-row">
                  <span>Almanca Hız</span>
                  <div className="fav-stepper">
                    <button onClick={() => updateSettings({ deRate: adjust(settings.deRate, -0.05, 0.65, 1.3) })}>−</button>
                    <strong>{settings.deRate.toFixed(2)}x</strong>
                    <button onClick={() => updateSettings({ deRate: adjust(settings.deRate, 0.05, 0.65, 1.3) })}>+</button>
                  </div>
                </div>
                <div className="fav-control-row">
                  <span>Türkçe Hız</span>
                  <div className="fav-stepper">
                    <button onClick={() => updateSettings({ trRate: adjust(settings.trRate, -0.05, 0.75, 1.4) })}>−</button>
                    <strong>{settings.trRate.toFixed(2)}x</strong>
                    <button onClick={() => updateSettings({ trRate: adjust(settings.trRate, 0.05, 0.75, 1.4) })}>+</button>
                  </div>
                </div>
                <div className="fav-control-row">
                  <span>Düşünme Boşluğu</span>
                  <div className="fav-stepper">
                    <button onClick={() => updateSettings({ thinkPauseSec: adjust(settings.thinkPauseSec, -0.5, 1, 6) })}>−</button>
                    <strong>{settings.thinkPauseSec.toFixed(1)} sn</strong>
                    <button onClick={() => updateSettings({ thinkPauseSec: adjust(settings.thinkPauseSec, 0.5, 1, 6) })}>+</button>
                  </div>
                </div>
                <div className="fav-control-row">
                  <span>Kelimeler Arası Bekleme</span>
                  <div className="fav-stepper">
                    <button onClick={() => updateSettings({ wordGapSec: adjust(settings.wordGapSec, -0.2, 0.6, 4) })}>−</button>
                    <strong>{settings.wordGapSec.toFixed(1)} sn</strong>
                    <button onClick={() => updateSettings({ wordGapSec: adjust(settings.wordGapSec, 0.2, 0.6, 4) })}>+</button>
                  </div>
                </div>
              </div>

              <div className="card fv-studio-group">
                <div className="fv-group-title">Ses Seçimi</div>
                <div className="fav-voice-box">
                  <div className="fav-voice-head">
                    <span>Almanca Ses (Sabit Ton)</span>
                    <button className="link-btn" onClick={() => handleTestVoice('de-DE')}>
                      <Volume2 size={12} /> Test Et
                    </button>
                  </div>
                  <select
                    className="input-select"
                    value={settings.deVoiceId ?? ''}
                    onChange={(e) => updateSettings({ deVoiceId: e.target.value || null })}
                  >
                    <option value="">Varsayılan Almanca Ses</option>
                    {deVoices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="fav-voice-box">
                  <div className="fav-voice-head">
                    <span>Türkçe Ses (Sabit Ton)</span>
                    <button className="link-btn" onClick={() => handleTestVoice('tr-TR')}>
                      <Volume2 size={12} /> Test Et
                    </button>
                  </div>
                  <select
                    className="input-select"
                    value={settings.trVoiceId ?? ''}
                    onChange={(e) => updateSettings({ trVoiceId: e.target.value || null })}
                  >
                    <option value="">Varsayılan Türkçe Ses</option>
                    {trVoices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="card fv-studio-group">
                <div className="fv-group-title">Okuma İçeriği & Cihaz</div>
                <div className="fav-control-row">
                  <span>Örnek Cümle Sayısı</span>
                  <div className="fav-seg">
                    {([0, 1, 2] as ExampleCount[]).map((c) => (
                      <button
                        key={c}
                        className={settings.exampleCount === c ? 'active' : ''}
                        onClick={() => updateSettings({ exampleCount: c })}
                      >
                        {c === 0 ? 'Yok' : c === 1 ? '1' : '2'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fav-toggle-list">
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Almanca kelimeyi 2 kez oku</div>
                      <div className="fav-toggle-sub">İkinci tekrarı biraz daha yavaş seslendirir</div>
                    </div>
                    <Switch on={settings.repeatGerman} onChange={(v) => updateSettings({ repeatGerman: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Çoğul & Perfekt bilgisini ekle</div>
                      <div className="fav-toggle-sub">İsimlerde çoğulu, fiillerde Perfekt biçimini okur</div>
                    </div>
                    <Switch on={settings.includeGrammar} onChange={(v) => updateSettings({ includeGrammar: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Örnek cümle çevirisini (TR) oku</div>
                      <div className="fav-toggle-sub">Almanca cümleden sonra Türkçe karşılığını söyler</div>
                    </div>
                    <Switch on={settings.includeExampleTr} onChange={(v) => updateSettings({ includeExampleTr: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Hafıza Çivisi & Sesli Notu çal</div>
                      <div className="fav-toggle-sub">Varsa kişisel çağrışım notunu ve kaydını okur</div>
                    </div>
                    <Switch on={settings.includeMnemonic} onChange={(v) => updateSettings({ includeMnemonic: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Yumuşak geçiş sinyali</div>
                      <div className="fav-toggle-sub">Yeni kelimeye geçerken hafif tını çalar</div>
                    </div>
                    <Switch on={settings.transitionChime} onChange={(v) => updateSettings({ transitionChime: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Ekranı açık tut (Wake Lock)</div>
                      <div className="fav-toggle-sub">Slayt ve araç tutucuda ekranın kapanmasını önler</div>
                    </div>
                    <Switch on={settings.keepScreenOn} onChange={(v) => updateSettings({ keepScreenOn: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Arka Plan & Bluetooth Kontrolü</div>
                      <div className="fav-toggle-sub">Bildirim çubuğu ve direksiyon tuşlarıyla kontrol</div>
                    </div>
                    <Switch on={settings.backgroundAudio} onChange={(v) => updateSettings({ backgroundAudio: v })} />
                  </div>
                  <div className="fav-toggle-item">
                    <div>
                      <div className="fav-toggle-title">Dinlenenleri SRS tekrarına kaydet</div>
                      <div className="fav-toggle-sub">Her tamamlanan kelimeyi günlük hedefe işler</div>
                    </div>
                    <Switch on={settings.autoRecordReview} onChange={(v) => updateSettings({ autoRecordReview: v })} />
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
