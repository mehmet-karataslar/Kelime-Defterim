import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, X, SlidersHorizontal, ArrowUpDown, Volume2, Heart, Clock, Plus,
  Sparkles, Baby, Zap, Flame, Droplets, Star, AlertTriangle, BookOpen, Trash2,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import {
  Article, LEARN_LEVELS, LEVELS, Level, WORD_TYPES,
} from '../../core/types';
import {
  SearchDirection, SearchSort, buildSearchIndex, highlightMatches, runWordSearch,
} from '../../core/searchEngine';
import { useSearchStore } from './searchStore';
import { ArticleBadge, EmptyState, Modal, StatusDot, TopBar } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

const UMLAUTS = ['ä', 'ö', 'ü', 'ß'] as const;

function HighlightText({ text, query }: { text: string; query: string }) {
  const parts = useMemo(() => highlightMatches(text, query), [text, query]);
  return (
    <>
      {parts.map((p, i) =>
        p.hit ? (
          <mark key={i} className="search-hl">{p.text}</mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

export default function SearchScreen() {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { push } = useNav();

  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const settings = useStore((s) => s.settings);
  const toggleFavorite = useStore((s) => s.toggleFavorite);

  const {
    query, direction, level, type, article, status, collectionId, favOnly, sort, recentSearches,
    setQuery, setDirection, setFilters, clearFilters, setSort, pushRecent, removeRecent, clearRecents,
  } = useSearchStore();

  const deferredQuery = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(50);

  const searchIndex = useMemo(() => buildSearchIndex(words, collections), [words, collections]);

  const filters = useMemo(
    () => ({ direction, level, type, article, status, collectionId, favOnly }),
    [direction, level, type, article, status, collectionId, favOnly],
  );

  const activeFilterCount =
    [level, type, article, status, collectionId].filter(Boolean).length
    + (favOnly ? 1 : 0);

  const isSearching = Boolean(deferredQuery.trim()) || activeFilterCount > 0 || direction !== 'all';

  const results = useMemo(() => {
    if (!isSearching) return [];
    return runWordSearch(searchIndex, deferredQuery, filters, sort);
  }, [isSearching, searchIndex, deferredQuery, filters, sort]);

  useEffect(() => {
    setVisibleCount(50);
  }, [deferredQuery, direction, level, type, article, status, collectionId, favOnly, sort]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || visibleCount >= results.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(results.length, c + 50));
        }
      },
      { rootMargin: '300px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visibleCount, results.length]);

  const visibleResults = useMemo(() => results.slice(0, visibleCount), [results, visibleCount]);

  const insertChar = (ch: string) => {
    const input = inputRef.current;
    if (!input) {
      setQuery(query + ch);
      return;
    }
    const start = input.selectionStart ?? query.length;
    const end = input.selectionEnd ?? query.length;
    const next = query.slice(0, start) + ch + query.slice(end);
    setQuery(next);
    requestAnimationFrame(() => {
      input.focus();
      const pos = start + ch.length;
      input.setSelectionRange(pos, pos);
    });
  };

  const openWord = (id: string) => {
    if (query.trim().length >= 2) {
      pushRecent(query);
    }
    push({ name: 'wordDetail', id });
  };

  const speak = (text: string) =>
    speakGerman(text, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'));

  const activeCollectionName = collectionId
    ? collections.find((c) => c.id === collectionId)?.name
    : null;

  const discoverCards = useMemo(() => {
    const colSet = new Set(collections.map((c) => c.id));
    const cards: {
      id: string;
      title: string;
      sub: string;
      tone: 'green' | 'violet' | 'rose' | 'blue' | 'amber' | 'indigo';
      icon: typeof Sparkles;
      onClick: () => void;
    }[] = [];

    if (colSet.has('col-u9-all')) {
      const cnt = collections.find((c) => c.id === 'col-u9-all')?.wordIds.length ?? 0;
      cards.push({
        id: 'disc-u9',
        title: 'U9 Muayenesi',
        sub: `${cnt} kelime`,
        tone: 'green',
        icon: Baby,
        onClick: () => setFilters({ collectionId: 'col-u9-all' }),
      });
    }
    if (colSet.has('col-b12-verben')) {
      const cnt = collections.find((c) => c.id === 'col-b12-verben')?.wordIds.length ?? 0;
      cards.push({
        id: 'disc-b12',
        title: 'B1.2 Fiiller',
        sub: `${cnt} fiil`,
        tone: 'violet',
        icon: Zap,
        onClick: () => setFilters({ collectionId: 'col-b12-verben' }),
      });
    }
    if (colSet.has('col-heizung')) {
      const cnt = collections.find((c) => c.id === 'col-heizung')?.wordIds.length ?? 0;
      cards.push({
        id: 'disc-heiz',
        title: 'Isıtma Sistemleri',
        sub: `${cnt} terim`,
        tone: 'rose',
        icon: Flame,
        onClick: () => setFilters({ collectionId: 'col-heizung' }),
      });
    }
    if (colSet.has('col-sanitaer')) {
      const cnt = collections.find((c) => c.id === 'col-sanitaer')?.wordIds.length ?? 0;
      cards.push({
        id: 'disc-san',
        title: 'Sıhhi Tesisat',
        sub: `${cnt} terim`,
        tone: 'blue',
        icon: Droplets,
        onClick: () => setFilters({ collectionId: 'col-sanitaer' }),
      });
    }
    cards.push(
      {
        id: 'disc-fav',
        title: t('common.favorites'),
        sub: `${words.filter((w) => w.favorite).length} ${t('common.words')}`,
        tone: 'amber',
        icon: Star,
        onClick: () => setFilters({ favOnly: true }),
      },
      {
        id: 'disc-hard',
        title: t('common.struggling'),
        sub: t('learn.hardDesc'),
        tone: 'rose',
        icon: AlertTriangle,
        onClick: () => setFilters({ status: 'struggling' }),
      },
      {
        id: 'disc-b2',
        title: 'B2 Seviyesi',
        sub: `${words.filter((w) => w.level === 'B2').length} ${t('common.words')}`,
        tone: 'indigo',
        icon: BookOpen,
        onClick: () => setFilters({ level: 'B2' }),
      },
      {
        id: 'disc-all',
        title: t('learn.allWords'),
        sub: `${words.length} ${t('common.words')}`,
        tone: 'indigo',
        icon: Sparkles,
        onClick: () => setFilters({ level: 'A1' }),
      },
    );
    return cards;
  }, [collections, words, setFilters, t]);

  const sortLabels: Record<SearchSort, string> = {
    relevance: t('search.sortRelevance'),
    alpha: t('search.sortAlpha'),
    level: t('search.sortLevel'),
    newest: t('search.sortNewest'),
  };

  return (
    <div className="screen">
      <TopBar title={t('tabs.search')} icon={<Search size={19} />} solidProfile />
      <div className="screen-body">
        <div className="search-sticky anim-in">
          <div className="search-bar search-hero">
            <Search size={18} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim().length >= 2) {
                  pushRecent(query);
                  inputRef.current?.blur();
                }
              }}
              placeholder={t('search.placeholder')}
              aria-label={t('tabs.search')}
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button className="search-clear" onClick={() => setQuery('')} aria-label={t('common.close')}>
                <X size={16} />
              </button>
            ) : null}
            <button
              className={`search-filter-trigger ${activeFilterCount > 0 ? 'on' : ''}`}
              onClick={() => setFilterOpen(true)}
              aria-label={t('search.filters')}
            >
              <SlidersHorizontal size={16} />
              {activeFilterCount > 0 ? <span className="filter-badge">{activeFilterCount}</span> : null}
            </button>
          </div>

          <div className="search-controls-row">
            <div className="search-umlaut-row" aria-label="Almanca özel karakterler">
              {UMLAUTS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className="umlaut-pill"
                  onClick={() => insertChar(ch)}
                >
                  {ch}
                </button>
              ))}
            </div>
            <div className="search-dir-row">
              {([
                ['all', t('search.dirAll')],
                ['de', t('search.dirDe')],
                ['tr', t('search.dirTr')],
              ] as [SearchDirection, string][]).map(([dir, label]) => (
                <button
                  key={dir}
                  className={`dir-pill ${direction === dir ? 'active' : ''}`}
                  onClick={() => setDirection(dir)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-row" style={{ margin: '0.5rem 0 0' }}>
            <button
              className={`filter-chip ${favOnly ? 'active' : ''}`}
              onClick={() => setFilters({ favOnly: !favOnly })}
            >
              ★ {t('common.favorites')}
            </button>
            {(['der', 'die', 'das'] as Article[]).map((art) => (
              <button
                key={art}
                className={`filter-chip ${article === art ? 'active' : ''}`}
                onClick={() => setFilters({ article: article === art ? null : art })}
              >
                {art}
              </button>
            ))}
            {LEARN_LEVELS.map((lvl) => (
              <button
                key={lvl}
                className={`filter-chip ${level === lvl ? 'active' : ''}`}
                onClick={() => setFilters({ level: level === lvl ? null : lvl })}
              >
                {lvl}
              </button>
            ))}
          </div>

          {(activeFilterCount > 0 || activeCollectionName) ? (
            <div className="active-filters-strip">
              {activeCollectionName ? (
                <button className="active-filter-pill" onClick={() => setFilters({ collectionId: null })}>
                  {activeCollectionName} <X size={12} />
                </button>
              ) : null}
              {type ? (
                <button className="active-filter-pill" onClick={() => setFilters({ type: null })}>
                  {t(`common.${type}`)} <X size={12} />
                </button>
              ) : null}
              {status ? (
                <button className="active-filter-pill" onClick={() => setFilters({ status: null })}>
                  {t(`common.${status}`)} <X size={12} />
                </button>
              ) : null}
              <button className="link-btn" style={{ fontSize: '0.72rem', marginLeft: 'auto' }} onClick={clearFilters}>
                {t('search.clearFilters')}
              </button>
            </div>
          ) : null}
        </div>

        {!isSearching ? (
          <div className="anim-in-1">
            <div className="search-info-banner">
              <Sparkles size={15} />
              <span>{t('search.searchableCount', { n: words.length, c: collections.length })}</span>
            </div>

            {recentSearches.length > 0 ? (
              <>
                <div className="section-head">
                  <span className="section-title">{t('search.recentSearches')}</span>
                  <button className="link-btn" onClick={clearRecents}>
                    <Trash2 size={13} style={{ verticalAlign: -2, marginRight: 3 }} />
                    {t('search.clearAll')}
                  </button>
                </div>
                <div className="recent-chips-wrap">
                  {recentSearches.map((rq) => (
                    <div key={rq} className="recent-chip">
                      <button
                        className="recent-chip-main"
                        onClick={() => setQuery(rq)}
                      >
                        <Clock size={13} />
                        <span>{rq}</span>
                      </button>
                      <button
                        className="recent-chip-x"
                        onClick={() => removeRecent(rq)}
                        aria-label={t('common.delete')}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            <div className="section-head">
              <span className="section-title">{t('search.discoverTopics')}</span>
            </div>
            <div className="discover-grid">
              {discoverCards.map((c) => {
                const Icon = c.icon;
                return (
                  <button key={c.id} className="card discover-card" onClick={c.onClick}>
                    <span className={`mode-icon ${c.tone}`} style={{ width: '2.2rem', height: '2.2rem' }}>
                      <Icon size={16} />
                    </span>
                    <div className="discover-body">
                      <div className="discover-title">{c.title}</div>
                      <div className="discover-sub">{c.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="anim-in-1">
            <div className="sort-row" style={{ marginTop: '0.85rem' }}>
              <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                {t('search.resultsCount', { n: results.length })}
              </span>
              <div className="sort-select-wrap" style={{ marginLeft: 'auto' }}>
                <span className="sort-icon"><ArrowUpDown size={14} /></span>
                <select
                  className="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SearchSort)}
                  aria-label="sort"
                >
                  {(Object.keys(sortLabels) as SearchSort[]).map((k) => (
                    <option key={k} value={k}>{sortLabels[k]}</option>
                  ))}
                </select>
              </div>
            </div>

            {results.length === 0 ? (
              <div style={{ marginTop: '0.5rem' }}>
                <EmptyState
                  icon={<Search size={28} />}
                  title={t('search.noResults')}
                  desc={t('search.noResultsDesc')}
                  actionLabel={t('search.addMissingWord')}
                  onAction={() => push({ name: 'wordEditor' })}
                />
                {activeFilterCount > 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-1.2rem' }}>
                    <button className="btn outline" onClick={clearFilters}>{t('search.clearFilters')}</button>
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                <div>
                  {visibleResults.map(({ word: w, matchKind, matchHint }) => {
                    const accent = w.article ? settings.articleColors[w.article] : 'transparent';
                    const primaryMeaning = meaning(w);
                    return (
                      <div
                        key={w.id}
                        className="card word-card search-result-card"
                        style={{ ['--accent' as string]: accent }}
                        role="button"
                        tabIndex={0}
                        onClick={() => openWord(w.id)}
                        onKeyDown={(e) => e.key === 'Enter' && openWord(w.id)}
                      >
                        <div className="word-main">
                          <div className="word-top">
                            <ArticleBadge article={w.article} />
                            <span className="word-german">
                              <HighlightText text={w.german} query={deferredQuery} />
                            </span>
                            <StatusDot word={w} />
                          </div>
                          <div className="word-meaning">
                            <HighlightText text={primaryMeaning} query={deferredQuery} />
                            {w.senses.length > 1 ? (
                              <span className="sense-more-pill">+{w.senses.length - 1}</span>
                            ) : null}
                          </div>
                          <div className="word-meta">
                            {t(`common.${w.type}`)}
                            {w.level ? <> · <span className="level-chip">{w.level}</span></> : null}
                            {matchHint && matchKind !== 'german' && matchKind !== 'meaning' ? (
                              <span className="search-match-pill">
                                {matchKind === 'form' ? t('search.matchForm')
                                  : matchKind === 'relation' ? t('search.matchRelation')
                                  : matchKind === 'tag' ? t('search.matchTag')
                                  : t('search.matchExample')}: {matchHint}
                              </span>
                            ) : null}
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
                {visibleCount < results.length ? (
                  <div ref={loadMoreRef} style={{ display: 'flex', justifyContent: 'center', padding: '0.8rem 0 2rem' }}>
                    <button
                      className="btn outline"
                      onClick={() => setVisibleCount((c) => Math.min(results.length, c + 50))}
                    >
                      +{Math.min(50, results.length - visibleCount)} ({visibleCount}/{results.length})
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        )}
      </div>

      {!isSearching ? (
        <button className="fab" onClick={() => push({ name: 'wordEditor' })}>
          <Plus size={19} strokeWidth={2.6} /> {t('home.addWord')}
        </button>
      ) : null}

      {filterOpen ? (
        <Modal
          title={t('search.filters')}
          onClose={() => setFilterOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={clearFilters}>{t('words.clear')}</button>
              <button className="btn primary" onClick={() => setFilterOpen(false)}>{t('words.apply')}</button>
            </>
          }
        >
          <div className="field">
            <label className="field-label">{t('common.article')}</label>
            <div className="article-picker" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
              {([null, 'der', 'die', 'das'] as (Article | null)[]).map((a) => (
                <button
                  key={a ?? 'all'}
                  className={`article-pick ${a ?? 'none'} small ${article === a ? 'on' : ''}`}
                  onClick={() => setFilters({ article: article === a ? null : a })}
                >
                  {a ?? t('common.all')}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label">{t('common.level')}</label>
            <div className="level-picker">
              {LEVELS.map((l: Level) => (
                <button
                  key={l}
                  className={`level-pick ${level === l ? 'on' : ''}`}
                  onClick={() => setFilters({ level: level === l ? null : l })}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label">{t('words.type')}</label>
            <div className="type-scroll">
              {WORD_TYPES.map((tp) => (
                <button
                  key={tp}
                  className={`type-chip ${type === tp ? 'on' : ''}`}
                  onClick={() => setFilters({ type: type === tp ? null : tp })}
                >
                  {t(`common.${tp}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label">{t('words.status')}</label>
            <div className="type-scroll">
              {(['new', 'learning', 'review', 'learned', 'struggling'] as const).map((st) => (
                <button
                  key={st}
                  className={`type-chip ${status === st ? 'on' : ''}`}
                  onClick={() => setFilters({ status: status === st ? null : st })}
                >
                  {t(`common.${st}`)}
                </button>
              ))}
            </div>
          </div>

          {collections.length > 0 ? (
            <div className="field">
              <label className="field-label">{t('common.collection')}</label>
              <div className="type-scroll">
                {collections.map((c) => (
                  <button
                    key={c.id}
                    className={`type-chip ${collectionId === c.id ? 'on' : ''}`}
                    onClick={() => setFilters({ collectionId: collectionId === c.id ? null : c.id })}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </Modal>
      ) : null}
    </div>
  );
}
