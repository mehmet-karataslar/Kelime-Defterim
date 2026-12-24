import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen, Search, X, SlidersHorizontal, FolderOpen, ArrowUpDown,
  List, LayoutGrid, Plus, Trash2, Bookmark, Star, Clock, Download,
  Headphones, ArrowRight, Play,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { Article, LEVELS, Level, SrsState, WORD_TYPES, Word, WordType, foldForSearch } from '../../core/types';
import { isDue, isStruggling } from '../../core/srs';
import { TopBar, Modal, ConfirmModal, EmptyState, statusOf } from '../../shared/ui';
import { RichWordCard, getSenseTexts, wordAccentColor } from '../../shared/WordCard';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';
import { downloadCsv } from '../backup/exporters';

type SortKey = 'newest' | 'oldest' | 'alpha' | 'reviewed' | 'wrong' | 'due';

export default function VocabularyScreen() {
  const { t } = useI18n();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const ttsRate = useStore((s) => s.settings.ttsRate);
  const articleColors = useStore((s) => s.settings.articleColors);
  const meaningLang = useStore((s) => s.settings.meaningLang);
  const deleteWords = useStore((s) => s.deleteWords);
  const undoDelete = useStore((s) => s.undoDelete);
  const setFavoriteBulk = useStore((s) => s.setFavoriteBulk);
  const assignToCollection = useStore((s) => s.assignToCollection);
  const addToReviewList = useStore((s) => s.addToReviewList);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const { push, setTab } = useNav();

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [quick, setQuick] = useState<'all' | 'fav' | Level>('all');
  const [dueOnly, setDueOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('newest');
  const [grid, setGrid] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<WordType | null>(null);
  const [statusFilter, setStatusFilter] = useState<SrsState | 'struggling' | null>(null);
  const [articleFilter, setArticleFilter] = useState<Article | null>(null);
  const [colFilter, setColFilter] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [colPicker, setColPicker] = useState(false);
  const [visibleCount, setVisibleCount] = useState(60);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selecting = selected.size > 0;
  const extraFilters = [typeFilter, statusFilter, articleFilter, colFilter].filter(Boolean).length;
  const hasAnyFilter = Boolean(deferredQuery.trim()) || quick !== 'all' || dueOnly || extraFilters > 0;

  const now = useMemo(() => Date.now(), [words.length, dueOnly, statusFilter, sort]);

  const counts = useMemo(() => {
    let dueCount = 0;
    let learnedCount = 0;
    let strugglingCount = 0;
    let newCount = 0;
    for (const w of words) {
      if (isDue(w, now)) dueCount += 1;
      if (w.srs.state === 'learned') learnedCount += 1;
      if (isStruggling(w)) strugglingCount += 1;
      if (w.srs.state === 'new') newCount += 1;
    }
    return { dueCount, learnedCount, strugglingCount, newCount };
  }, [words, now]);

  const searchIndex = useMemo(
    () =>
      words.map((w) => ({
        w,
        blob: foldForSearch(
          [
            w.article ?? '',
            w.german,
            w.noun?.plural ?? '',
            w.noun?.genitiv ?? '',
            w.verb?.praesens3 ?? '',
            w.verb?.praeteritum ?? '',
            w.verb?.partizip2 ?? '',
            w.verb?.preposition ?? '',
            w.adjective?.komparativ ?? '',
            w.adjective?.superlativ ?? '',
            w.notes ?? '',
            w.mnemonic ?? '',
            ...w.senses.map((s) => `${s.tr} ${s.en ?? ''}`),
            ...w.tags,
            ...w.examples.map((e) => `${e.de} ${e.tr}`),
          ].join(' '),
        ),
      })),
    [words],
  );

  const filtered = useMemo(() => {
    const colIds = colFilter ? new Set(collections.find((c) => c.id === colFilter)?.wordIds ?? []) : null;
    const q = deferredQuery.trim() ? foldForSearch(deferredQuery) : '';

    const list: Word[] = [];
    for (const item of searchIndex) {
      const w = item.w;
      if (quick === 'fav') {
        if (!w.favorite) continue;
      } else if (quick !== 'all') {
        if (w.level !== quick && !(quick === 'B1.1' && w.level === 'B1')) continue;
      }
      if (dueOnly && !isDue(w, now)) continue;
      if (typeFilter && w.type !== typeFilter) continue;
      if (articleFilter && w.article !== articleFilter) continue;
      if (statusFilter && statusOf(w) !== statusFilter) continue;
      if (colIds && !colIds.has(w.id)) continue;
      if (q && !item.blob.includes(q)) continue;
      list.push(w);
    }

    switch (sort) {
      case 'newest': list.sort((a, b) => b.createdAt - a.createdAt); break;
      case 'oldest': list.sort((a, b) => a.createdAt - b.createdAt); break;
      case 'alpha': list.sort((a, b) => a.german.localeCompare(b.german, 'de')); break;
      case 'reviewed': list.sort((a, b) => b.stats.reviews - a.stats.reviews); break;
      case 'wrong': list.sort((a, b) => b.stats.wrong - a.stats.wrong); break;
      case 'due': list.sort((a, b) => (a.srs.due ?? Infinity) - (b.srs.due ?? Infinity)); break;
    }
    return list;
  }, [searchIndex, collections, deferredQuery, quick, dueOnly, now, sort, typeFilter, statusFilter, articleFilter, colFilter]);

  useEffect(() => {
    setVisibleCount(60);
  }, [deferredQuery, quick, dueOnly, sort, typeFilter, statusFilter, articleFilter, colFilter]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || visibleCount >= filtered.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(filtered.length, c + 60));
        }
      },
      { rootMargin: '300px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visibleCount, filtered.length]);

  const visibleWords = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const toggleSelect = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleOpen = useCallback((id: string) => {
    push({ name: 'wordDetail', id });
  }, [push]);

  const handleSpeak = useCallback((text: string) => {
    speakGerman(text, ttsRate, () => toast(t('learn.ttsMissing'), 'err'));
  }, [ttsRate, t]);

  const handleAddToReview = useCallback((id: string) => {
    addToReviewList([id]);
    toast(t('detail.addedToReview'));
  }, [addToReviewList, t]);

  const clearExtraFilters = () => {
    setDueOnly(false);
    setTypeFilter(null);
    setStatusFilter(null);
    setArticleFilter(null);
    setColFilter(null);
  };

  const doDelete = () => {
    const ids = [...selected];
    deleteWords(ids);
    setSelected(new Set());
    toast(t('words.wordsDeleted', { n: ids.length }), 'ok', t('common.undo'), undoDelete);
  };

  const startStudyFiltered = () => {
    if (filtered.length === 0) return;
    push({
      name: 'session',
      mode: 'flashcard',
      wordIds: filtered.slice(0, 20).map((w) => w.id),
    });
  };

  const sortLabels: Record<SortKey, string> = {
    newest: t('words.sortNewest'), oldest: t('words.sortOldest'), alpha: t('words.sortAlpha'),
    reviewed: t('words.sortReviewed'), wrong: t('words.sortWrong'), due: t('words.sortDue'),
  };

  const activeCollectionName = colFilter
    ? collections.find((c) => c.id === colFilter)?.name
    : null;

  const playLabel = t('learn.playAudio');
  const favLabel = t('common.favorites');

  return (
    <div className="screen">
      <TopBar title={t('tabs.words')} icon={<BookOpen size={19} />} solidProfile />
      <div className="screen-body">
        <div className="vc-head anim-in">
          <div>
            <h1 className="words-title">{t('words.title')}</h1>
            <div className="words-count">
              <span className="status-dot learned" /> {t('words.registered', { n: words.length })}
            </div>
          </div>
          <button className="folder-btn" onClick={() => push({ name: 'collections' })} aria-label={t('common.collections')}>
            <FolderOpen size={21} />
          </button>
        </div>

        <div className="vc-status-strip anim-in" aria-label="Kelime durum özeti">
          <button
            type="button"
            className={`vc-stat-pill indigo ${dueOnly ? 'active' : ''}`}
            onClick={() => {
              setDueOnly((v) => !v);
              setStatusFilter(null);
            }}
          >
            <b>{counts.dueCount}</b>
            <span>Tekrar</span>
          </button>
          <button
            type="button"
            className={`vc-stat-pill green ${statusFilter === 'learned' ? 'active' : ''}`}
            onClick={() => {
              setDueOnly(false);
              setStatusFilter(statusFilter === 'learned' ? null : 'learned');
            }}
          >
            <b>{counts.learnedCount}</b>
            <span>Öğrenildi</span>
          </button>
          <button
            type="button"
            className={`vc-stat-pill rose ${statusFilter === 'struggling' ? 'active' : ''}`}
            onClick={() => {
              setDueOnly(false);
              setStatusFilter(statusFilter === 'struggling' ? null : 'struggling');
            }}
          >
            <b>{counts.strugglingCount}</b>
            <span>Zor</span>
          </button>
          <button
            type="button"
            className={`vc-stat-pill gray ${statusFilter === 'new' ? 'active' : ''}`}
            onClick={() => {
              setDueOnly(false);
              setStatusFilter(statusFilter === 'new' ? null : 'new');
            }}
          >
            <b>{counts.newCount}</b>
            <span>Yeni</span>
          </button>
        </div>

        <div className="search-bar vc-search anim-in-1">
          <Search size={18} />
          <input
            ref={searchInputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                searchInputRef.current?.blur();
              }
            }}
            placeholder={t('words.searchPlaceholder')}
            aria-label={t('common.search')}
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label={t('common.close')}>
              <X size={16} />
            </button>
          ) : null}
          <button
            type="button"
            className={`search-filter-trigger ${extraFilters > 0 ? 'on' : ''}`}
            onClick={() => setFilterOpen(true)}
            aria-label={t('words.filterTitle')}
          >
            <SlidersHorizontal size={16} />
            {extraFilters > 0 ? <span className="filter-badge">{extraFilters}</span> : null}
          </button>
        </div>

        <div className="filter-row anim-in-2" style={{ margin: '0.7rem 0 0.55rem' }}>
          <button className={`filter-chip ${quick === 'all' ? 'active' : ''}`} onClick={() => setQuick('all')}>
            {t('common.all')}
          </button>
          <button className={`filter-chip ${quick === 'fav' ? 'active' : ''}`} onClick={() => setQuick('fav')}>
            ★ {t('common.favorites')}
          </button>
          {(['A1', 'A2', 'B1.1', 'B1.2', 'B2', 'C1'] as Level[]).map((l) => (
            <button key={l} className={`filter-chip ${quick === l ? 'active' : ''}`} onClick={() => setQuick(quick === l ? 'all' : l)}>
              {l}
            </button>
          ))}
        </div>

        {dueOnly || extraFilters > 0 ? (
          <div className="active-filters-strip" style={{ margin: '0 0 0.6rem' }}>
            {dueOnly ? (
              <button type="button" className="active-filter-pill" onClick={() => setDueOnly(false)}>
                Tekrar bekleyen <X size={12} />
              </button>
            ) : null}
            {articleFilter ? (
              <button type="button" className="active-filter-pill" onClick={() => setArticleFilter(null)}>
                {articleFilter} <X size={12} />
              </button>
            ) : null}
            {typeFilter ? (
              <button type="button" className="active-filter-pill" onClick={() => setTypeFilter(null)}>
                {t(`common.${typeFilter}`)} <X size={12} />
              </button>
            ) : null}
            {statusFilter ? (
              <button type="button" className="active-filter-pill" onClick={() => setStatusFilter(null)}>
                {t(`common.${statusFilter}`)} <X size={12} />
              </button>
            ) : null}
            {activeCollectionName ? (
              <button type="button" className="active-filter-pill" onClick={() => setColFilter(null)}>
                {activeCollectionName} <X size={12} />
              </button>
            ) : null}
            <button type="button" className="link-btn" style={{ fontSize: '0.72rem', marginLeft: 'auto' }} onClick={clearExtraFilters}>
              {t('words.clear')}
            </button>
          </div>
        ) : null}

        <div className="vc-toolbar anim-in-2">
          <div className="vc-toolbar-left">
            <span className="vc-count">{filtered.length} {t('common.words')}</span>
            {hasAnyFilter && filtered.length > 0 ? (
              <button type="button" className="vc-study-btn" onClick={startStudyFiltered}>
                <Play size={11} fill="currentColor" /> Çalış
              </button>
            ) : null}
          </div>
          <div className="vc-toolbar-right">
            <div className="sort-select-wrap">
              <span className="sort-icon"><ArrowUpDown size={13} /></span>
              <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="sort">
                {(Object.keys(sortLabels) as SortKey[]).map((k) => <option key={k} value={k}>{sortLabels[k]}</option>)}
              </select>
            </div>
            <div className="view-toggle" style={{ marginLeft: 0 }}>
              <button type="button" className={!grid ? 'active' : ''} onClick={() => setGrid(false)} aria-label="list"><List size={16} /></button>
              <button type="button" className={grid ? 'active' : ''} onClick={() => setGrid(true)} aria-label="grid"><LayoutGrid size={16} /></button>
            </div>
          </div>
        </div>

        {quick === 'fav' && filtered.length > 0 ? (
          <button className="fav-vocab-cta anim-in-2" onClick={() => setTab('favorites')}>
            <span className="fav-vocab-cta-icon"><Headphones size={18} /></span>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>Favorileri Podcast / Slayt Dinle</div>
              <div style={{ fontSize: '0.72rem', opacity: 0.85 }}>{filtered.length} kelimeyi otomatik seslendir ve tekrarla</div>
            </div>
            <ArrowRight size={17} />
          </button>
        ) : null}

        {words.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={30} />}
            title={t('words.empty')} desc={t('words.emptyDesc')}
            actionLabel={t('words.addFirst')} onAction={() => push({ name: 'wordEditor' })}
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Search size={28} />} title={t('words.noResults')} desc={t('words.noResultsDesc')} />
        ) : (
          <>
            <div className={grid ? 'words-grid' : 'wc-list'}>
              {visibleWords.map((w, idx) => {
                const st = statusOf(w);
                const senses = getSenseTexts(w, meaningLang);
                return (
                  <RichWordCard
                    key={w.id}
                    word={w}
                    meaningText={senses.primary}
                    secondaryMeaning={senses.secondary}
                    extraSenseCount={senses.extraCount}
                    typeLabel={t(`common.${w.type}`)}
                    statusLabel={t(`common.${st}`)}
                    statusKey={st}
                    accentColor={wordAccentColor(w, articleColors)}
                    isDueNow={isDue(w, now)}
                    grid={grid}
                    selecting={selecting}
                    selected={selected.has(w.id)}
                    deferRender={idx >= 8}
                    highlightQuery={deferredQuery}
                    playLabel={playLabel}
                    favLabel={favLabel}
                    onOpen={handleOpen}
                    onToggleFavorite={toggleFavorite}
                    onSpeak={handleSpeak}
                    onAddToReview={handleAddToReview}
                    onLongPress={toggleSelect}
                    onToggleSelect={toggleSelect}
                  />
                );
              })}
            </div>
            {visibleCount < filtered.length ? (
              <div ref={loadMoreRef} style={{ display: 'flex', justifyContent: 'center', padding: '1rem 0 2rem' }}>
                <button className="btn outline" onClick={() => setVisibleCount((c) => Math.min(filtered.length, c + 60))}>
                  +{Math.min(60, filtered.length - visibleCount)} ({visibleCount}/{filtered.length})
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      {!selecting ? (
        <button className="fab" onClick={() => push({ name: 'wordEditor' })}>
          <Plus size={19} strokeWidth={2.6} /> {t('home.addWord')}
        </button>
      ) : (
        <div className="selection-bar">
          <span className="selection-count">{t('words.selected', { n: selected.size })}</span>
          <button onClick={() => { setFavoriteBulk([...selected], true); toast(t('words.addedToFav')); setSelected(new Set()); }} aria-label={t('common.favorites')}>
            <Star size={17} />
          </button>
          <button onClick={() => setColPicker(true)} aria-label={t('words.addToCollection')}>
            <Bookmark size={17} />
          </button>
          <button onClick={() => { addToReviewList([...selected]); toast(t('detail.addedToReview')); setSelected(new Set()); }} aria-label={t('words.addToReview')}>
            <Clock size={17} />
          </button>
          <button
            onClick={() => {
              downloadCsv(words.filter((w) => selected.has(w.id)));
              toast(t('settings.backupDone'));
            }}
            aria-label={t('words.exportSelected')}
          >
            <Download size={17} />
          </button>
          <button className="danger" onClick={() => setConfirmDelete(true)} aria-label={t('words.deleteSelected')}>
            <Trash2 size={17} />
          </button>
          <button onClick={() => setSelected(new Set())} aria-label={t('common.close')}><X size={17} /></button>
        </div>
      )}

      {filterOpen ? (
        <Modal title={t('words.filterTitle')} onClose={() => setFilterOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={clearExtraFilters}>
                {t('words.clear')}
              </button>
              <button className="btn primary" onClick={() => setFilterOpen(false)}>{t('words.apply')}</button>
            </>
          }
        >
          <div className="field">
            <label className="field-label">{t('common.article')}</label>
            <div className="article-picker" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
              {([null, 'der', 'die', 'das'] as (Article | null)[]).map((a) => (
                <button
                  key={a ?? 'none'}
                  className={`article-pick ${a ?? 'none'} small ${articleFilter === a ? 'on' : ''}`}
                  onClick={() => setArticleFilter(articleFilter === a ? null : a)}
                >
                  {a ?? t('common.all')}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="field-label">{t('words.type')}</label>
            <div className="type-scroll">
              {WORD_TYPES.map((tp) => (
                <button key={tp} className={`type-chip ${typeFilter === tp ? 'on' : ''}`} onClick={() => setTypeFilter(typeFilter === tp ? null : tp)}>
                  {t(`common.${tp}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="field-label">{t('words.status')}</label>
            <div className="type-scroll">
              {(['new', 'learning', 'review', 'learned', 'struggling'] as const).map((st) => (
                <button key={st} className={`type-chip ${statusFilter === st ? 'on' : ''}`} onClick={() => setStatusFilter(statusFilter === st ? null : st)}>
                  {t(`common.${st}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="field-label">{t('common.level')}</label>
            <div className="level-picker">
              {LEVELS.map((l) => (
                <button key={l} className={`level-pick ${quick === l ? 'on' : ''}`} onClick={() => setQuick(quick === l ? 'all' : l)}>{l}</button>
              ))}
            </div>
          </div>
          {collections.length > 0 ? (
            <div className="field">
              <label className="field-label">{t('common.collection')}</label>
              <div className="type-scroll">
                {collections.map((c) => (
                  <button key={c.id} className={`type-chip ${colFilter === c.id ? 'on' : ''}`} onClick={() => setColFilter(colFilter === c.id ? null : c.id)}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </Modal>
      ) : null}

      {colPicker ? (
        <Modal title={t('words.addToCollection')} onClose={() => setColPicker(false)}>
          {collections.length === 0 ? (
            <p className="modal-desc">{t('collections.emptyDesc')}</p>
          ) : collections.map((c) => (
            <button
              key={c.id} className="lang-option"
              onClick={() => {
                assignToCollection(c.id, [...selected]);
                toast(t('common.saved'));
                setColPicker(false);
                setSelected(new Set());
              }}
            >
              <span className="legend-dot" style={{ background: c.color, width: '0.8rem', height: '0.8rem' }} />
              {c.name}
              <span className="setting-value">{t('collections.wordsCount', { n: c.wordIds.length })}</span>
            </button>
          ))}
        </Modal>
      ) : null}

      {confirmDelete ? (
        <ConfirmModal
          title={t('words.deleteSelected')}
          desc={t('words.deleteConfirm', { n: selected.size })}
          confirmLabel={t('common.delete')} danger
          onConfirm={doDelete} onClose={() => setConfirmDelete(false)}
        />
      ) : null}
    </div>
  );
}
