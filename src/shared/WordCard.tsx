import { memo, PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, ChevronDown, Clock, Heart, Sparkles, Volume2,
} from 'lucide-react';
import { Article, MeaningLang, SrsState, Word } from '../core/types';
import { highlightMatches } from '../core/searchEngine';
import { ArticleBadge, CheckBox } from './ui';

export function speakWordText(w: Word): string {
  if (w.type === 'noun' && w.article) return `${w.article} ${w.german}`;
  return w.german;
}

export function wordAccentColor(
  w: Word,
  articleColors: Record<Article, string>,
): string {
  if (w.article) return articleColors[w.article];
  if (w.type === 'verb') return 'var(--violet)';
  if (w.type === 'adjective') return 'var(--amber)';
  if (w.type === 'preposition') return 'var(--blue)';
  return 'var(--border)';
}

export function getSenseTexts(
  w: Word,
  meaningLang: MeaningLang,
): { primary: string; secondary?: string; extraCount: number } {
  const texts: string[] = [];
  for (const s of w.senses) {
    const val = (meaningLang === 'en' ? s.en || s.tr : s.tr || s.en || '').trim();
    if (val) texts.push(val);
  }
  if (texts.length === 0) return { primary: '—', extraCount: 0 };
  return {
    primary: texts[0],
    secondary: texts.length > 1 ? texts[1] : undefined,
    extraCount: texts.length > 2 ? texts.length - 2 : 0,
  };
}

export interface GrammarSummary {
  text: string;
  badges: string[];
}

export function formatGrammarSummary(w: Word): GrammarSummary | null {
  const parts: string[] = [];
  const badges: string[] = [];

  if (w.type === 'noun' && w.noun) {
    if (w.noun.pluralOnly) parts.push('sadece çoğul');
    else if (w.noun.noPlural) parts.push('çoğulu yok');
    else if (w.noun.plural?.trim()) parts.push(`Pl. ${w.noun.plural.trim()}`);
    if (w.noun.genitiv?.trim()) parts.push(`Gen. ${w.noun.genitiv.trim()}`);
    if (w.noun.nDeclension) badges.push('n-Dekl.');
  } else if (w.type === 'verb' && w.verb) {
    if (w.verb.partizip2?.trim()) {
      const aux = w.verb.auxiliary === 'sein' ? 'ist ' : w.verb.auxiliary === 'haben' ? 'hat ' : '';
      parts.push(`${aux}${w.verb.partizip2.trim()}`);
    }
    if (w.verb.praeteritum?.trim()) parts.push(w.verb.praeteritum.trim());
    if (w.verb.preposition?.trim()) {
      parts.push(`+ ${w.verb.preposition.trim()}${w.verb.prepCase ? ` (${w.verb.prepCase})` : ''}`);
    }
    if (w.verb.separable) badges.push('ayrılabilir');
    if (w.verb.reflexive) badges.push('sich');
    if (w.verb.modal) badges.push('modal');
  } else if (w.type === 'adjective' && w.adjective) {
    if (w.adjective.komparativ?.trim()) parts.push(w.adjective.komparativ.trim());
    if (w.adjective.superlativ?.trim()) parts.push(w.adjective.superlativ.trim());
  } else if (w.type === 'preposition' && w.preposition) {
    if (w.preposition.cases.length > 0) parts.push(`+ ${w.preposition.cases.join(' / ')}`);
    if (w.preposition.wechsel) badges.push('Wechsel');
  }

  if (parts.length === 0 && badges.length === 0) return null;
  return { text: parts.join(' · '), badges };
}

export function HighlightText({ text, query }: { text: string; query?: string }) {
  const parts = useMemo(() => {
    if (!query || !query.trim()) return null;
    return highlightMatches(text, query);
  }, [text, query]);

  if (!parts) return <>{text}</>;
  return (
    <>
      {parts.map((p, i) =>
        p.hit ? <mark key={i} className="search-hl">{p.text}</mark> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}

export interface RichWordCardProps {
  word: Word;
  meaningText: string;
  secondaryMeaning?: string;
  extraSenseCount?: number;
  typeLabel: string;
  statusLabel: string;
  statusKey: SrsState | 'struggling';
  accentColor: string;
  isDueNow: boolean;
  grid?: boolean;
  selecting?: boolean;
  selected?: boolean;
  deferRender?: boolean;
  highlightQuery?: string;
  matchBadge?: string;
  playLabel: string;
  favLabel: string;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSpeak: (text: string) => void;
  onAddToReview?: (id: string) => void;
  onLongPress?: (id: string) => void;
  onToggleSelect?: (id: string) => void;
}

export const RichWordCard = memo(function RichWordCard({
  word,
  meaningText,
  secondaryMeaning,
  extraSenseCount = 0,
  typeLabel,
  statusLabel,
  statusKey,
  accentColor,
  isDueNow,
  grid = false,
  selecting = false,
  selected = false,
  deferRender = false,
  highlightQuery,
  matchBadge,
  playLabel,
  favLabel,
  onOpen,
  onToggleFavorite,
  onSpeak,
  onAddToReview,
  onLongPress,
  onToggleSelect,
}: RichWordCardProps) {
  const [expanded, setExpanded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const longFiredRef = useRef(false);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    startPosRef.current = null;
  };

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (selecting && expanded) setExpanded(false);
  }, [selecting, expanded]);

  const grammar = useMemo(() => formatGrammarSummary(word), [word]);
  const accuracyPct = word.stats.reviews > 0
    ? Math.round((word.stats.correct / word.stats.reviews) * 100)
    : null;

  const hasPeek =
    word.examples.length > 0
    || Boolean(word.mnemonic)
    || word.synonyms.length > 0
    || word.antonyms.length > 0;

  const relations = useMemo(() => {
    const items: { kind: 'syn' | 'ant'; label: string }[] = [];
    for (const s of word.synonyms) {
      if (items.length >= 4) break;
      items.push({ kind: 'syn', label: s });
    }
    for (const a of word.antonyms) {
      if (items.length >= 4) break;
      items.push({ kind: 'ant', label: a });
    }
    return items;
  }, [word.synonyms, word.antonyms]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!onLongPress) return;
    longFiredRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    timerRef.current = setTimeout(() => {
      longFiredRef.current = true;
      onLongPress(word.id);
    }, 450);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = startPosRef.current;
    if (!start) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
      clearTimer();
    }
  };

  const handleCardActivate = () => {
    if (longFiredRef.current) {
      longFiredRef.current = false;
      return;
    }
    if (selecting && onToggleSelect) {
      onToggleSelect(word.id);
    } else {
      onOpen(word.id);
    }
  };

  const cardClass = [
    'card',
    'wc-card',
    grid ? 'wc-grid-card' : '',
    selected ? 'selected' : '',
    deferRender ? 'wc-defer' : '',
  ].filter(Boolean).join(' ');

  if (grid) {
    return (
      <div
        className={cardClass}
        style={{ ['--accent' as string]: accentColor }}
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={clearTimer}
        onPointerLeave={clearTimer}
        onPointerCancel={clearTimer}
        onClick={handleCardActivate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardActivate();
          }
        }}
      >
        <div className="wc-grid-top">
          <div className="wc-grid-badges">
            {selecting ? <CheckBox on={selected} /> : null}
            {word.article ? (
              <ArticleBadge article={word.article} />
            ) : (
              <span className="wc-type-mini">{typeLabel}</span>
            )}
            {word.level ? <span className="level-chip">{word.level}</span> : null}
          </div>
          <button
            type="button"
            className={`icon-btn sm ${word.favorite ? 'fav' : 'fav-off'}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(word.id);
            }}
            aria-label={favLabel}
          >
            <Heart size={14} fill={word.favorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="wc-grid-german">
          <HighlightText text={word.german} query={highlightQuery} />
        </div>
        <div className="wc-grid-meaning">
          <HighlightText text={meaningText} query={highlightQuery} />
        </div>
        {grammar?.text ? <div className="wc-grid-grammar">{grammar.text}</div> : null}

        <div className="wc-grid-bottom">
          <span className={`wc-status ${statusKey}`}>
            <span className={`status-dot ${statusKey}`} />
            {statusLabel}
          </span>
          <button
            type="button"
            className="icon-btn sm"
            onClick={(e) => {
              e.stopPropagation();
              onSpeak(speakWordText(word));
            }}
            aria-label={playLabel}
          >
            <Volume2 size={14} />
          </button>
        </div>
      </div>
    );
  }

  const firstExample = word.examples[0];

  return (
    <div
      className={cardClass}
      style={{ ['--accent' as string]: accentColor }}
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={clearTimer}
      onPointerLeave={clearTimer}
      onPointerCancel={clearTimer}
      onClick={handleCardActivate}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardActivate();
        }
      }}
    >
      <div className="wc-top">
        <div className="wc-title-group">
          {selecting ? <CheckBox on={selected} /> : null}
          <ArticleBadge article={word.article} />
          <span className="wc-german">
            <HighlightText text={word.german} query={highlightQuery} />
          </span>
          {word.level ? <span className="level-chip">{word.level}</span> : null}
        </div>
        <div className="wc-actions">
          <button
            type="button"
            className="icon-btn sm"
            onClick={(e) => {
              e.stopPropagation();
              onSpeak(speakWordText(word));
            }}
            aria-label={playLabel}
          >
            <Volume2 size={15} />
          </button>
          <button
            type="button"
            className={`icon-btn sm ${word.favorite ? 'fav' : 'fav-off'}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(word.id);
            }}
            aria-label={favLabel}
          >
            <Heart size={15} fill={word.favorite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <div className="wc-meaning">
        <HighlightText text={meaningText} query={highlightQuery} />
        {secondaryMeaning ? <span className="wc-alt-sense"> · {secondaryMeaning}</span> : null}
        {extraSenseCount > 0 ? <span className="sense-more-pill">+{extraSenseCount}</span> : null}
      </div>

      {grammar ? (
        <div className="wc-grammar">
          {grammar.text ? <span className="wc-gram-text">{grammar.text}</span> : null}
          {grammar.badges.map((b) => (
            <span key={b} className="wc-gram-badge">{b}</span>
          ))}
        </div>
      ) : null}

      <div className="wc-footer">
        <div className="wc-footer-left">
          <span className={`wc-status ${statusKey}`}>
            <span className={`status-dot ${statusKey}`} />
            {statusLabel}
          </span>
          {isDueNow ? <span className="wc-due-pill">Tekrar</span> : null}
          {accuracyPct !== null ? <span className="wc-acc-pill">%{accuracyPct}</span> : null}
          <span className="wc-type">{typeLabel}</span>
          {matchBadge ? <span className="search-match-pill">{matchBadge}</span> : null}
        </div>

        {!selecting && hasPeek ? (
          <button
            type="button"
            className={`wc-peek-btn ${expanded ? 'open' : ''}`}
            aria-expanded={expanded}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((v) => !v);
            }}
          >
            <span>{word.examples.length > 0 ? `Örnek (${word.examples.length})` : 'Not'}</span>
            <ChevronDown size={13} className="wc-peek-chev" />
          </button>
        ) : null}
      </div>

      {expanded && !selecting ? (
        <div className="wc-peek anim-in" onClick={(e) => e.stopPropagation()}>
          {firstExample ? (
            <div className="wc-peek-ex">
              <div className="wc-peek-ex-body">
                <div className="wc-peek-ex-de">“{firstExample.de}”</div>
                {firstExample.tr ? <div className="wc-peek-ex-tr">{firstExample.tr}</div> : null}
              </div>
              <button
                type="button"
                className="icon-btn sm"
                onClick={() => onSpeak(firstExample.de)}
                aria-label={playLabel}
              >
                <Volume2 size={14} />
              </button>
            </div>
          ) : null}

          {word.mnemonic ? (
            <div className="wc-peek-note">
              <Sparkles size={13} className="wc-peek-note-ic" />
              <span>{word.mnemonic}</span>
            </div>
          ) : null}

          {relations.length > 0 ? (
            <div className="wc-peek-rels">
              {relations.map((rel, i) => (
                <span key={`${rel.kind}-${rel.label}-${i}`} className={`wc-rel-chip ${rel.kind}`}>
                  {rel.kind === 'syn' ? '=' : '≠'} {rel.label}
                </span>
              ))}
            </div>
          ) : null}

          <div className="wc-peek-actions">
            {onAddToReview ? (
              <button type="button" className="wc-peek-act" onClick={() => onAddToReview(word.id)}>
                <Clock size={13} /> Tekrara Ekle
              </button>
            ) : null}
            <button type="button" className="wc-peek-act primary" onClick={() => onOpen(word.id)}>
              Detaya Git <ArrowRight size={13} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
});
