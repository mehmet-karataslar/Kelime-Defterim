import {
  Article, Collection, Level, SrsState, Word, WordType, matchesSelectedLevels,
} from './types';
import { isStruggling } from './srs';

export type SearchDirection = 'all' | 'de' | 'tr';
export type SearchSort = 'relevance' | 'alpha' | 'level' | 'newest';

export interface SearchFilters {
  direction: SearchDirection;
  level: Level | null;
  type: WordType | null;
  article: Article | null;
  status: (SrsState | 'struggling') | null;
  collectionId: string | null;
  favOnly: boolean;
}

export type MatchKind = 'german' | 'meaning' | 'form' | 'relation' | 'tag' | 'example';

export interface SearchResult {
  word: Word;
  score: number;
  matchKind: MatchKind;
  matchHint?: string;
}

interface IndexedForm {
  label: string;
  value: string;
  fold: string;
  altFold: string;
}

export interface SearchIndexItem {
  word: Word;
  germanFold: string;
  germanAltFold: string;
  articleGermanFold: string;
  sensesTr: string[];
  sensesTrFold: string[];
  sensesEnFold: string[];
  forms: IndexedForm[];
  relationsFold: { label: string; fold: string }[];
  tagsColsFold: { label: string; fold: string }[];
  examplesFold: { preview: string; fold: string }[];
  colIds: Set<string>;
}

const LEVEL_RANK: Record<string, number> = {
  A1: 1, A2: 2, B1: 3, 'B1.1': 4, 'B1.2': 5, B2: 6, C1: 7, C2: 8,
};

/**
 * Normalizes and folds both Turkish and German diacritics into ASCII-friendly
 * lowercase tokens so typing either "saglik"/"sağlık" or "hupfen"/"hüpfen" matches cleanly.
 */
export function foldTurkishGerman(s: string): string {
  return s
    .normalize('NFC')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/\u0307/g, '')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's');
}

/**
 * Alternative German transliteration fold (ä->ae, ö->oe, ü->ue, ß->ss)
 * so queries like "waermepumpe" or "rueckwaerts" also match "Wärmepumpe" / "rückwärts".
 */
function foldGermanAlt(s: string): string {
  return s
    .normalize('NFC')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/\u0307/g, '')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's');
}

function collectForms(w: Word): IndexedForm[] {
  const forms: IndexedForm[] = [];
  const push = (label: string, val?: string) => {
    if (!val || !val.trim()) return;
    forms.push({
      label,
      value: val,
      fold: foldTurkishGerman(val),
      altFold: foldGermanAlt(val),
    });
  };
  if (w.noun) {
    push('Plural', w.noun.plural);
    push('Genitiv', w.noun.genitiv);
  }
  if (w.verb) {
    push('Präsens', w.verb.praesens3);
    push('Präteritum', w.verb.praeteritum);
    push('Partizip II', w.verb.partizip2);
  }
  if (w.adjective) {
    push('Komparativ', w.adjective.komparativ);
    push('Superlativ', w.adjective.superlativ);
  }
  return forms;
}

export function buildSearchIndex(words: Word[], collections: Collection[]): SearchIndexItem[] {
  const wordCols = new Map<string, { id: string; name: string; fold: string }[]>();
  for (const col of collections) {
    const fold = foldTurkishGerman(col.name);
    for (const wid of col.wordIds) {
      let arr = wordCols.get(wid);
      if (!arr) {
        arr = [];
        wordCols.set(wid, arr);
      }
      arr.push({ id: col.id, name: col.name, fold });
    }
  }

  return words.map((w) => {
    const cols = wordCols.get(w.id) ?? [];
    const articleGerman = w.article ? `${w.article} ${w.german}` : w.german;
    const relations = [...w.synonyms, ...w.antonyms, ...w.related];
    const tagsCols: { label: string; fold: string }[] = [
      ...w.tags.map((tag) => ({ label: `#${tag}`, fold: foldTurkishGerman(tag) })),
      ...cols.map((c) => ({ label: c.name, fold: c.fold })),
    ];
    const examplesFold = [
      ...w.examples.map((e) => ({
        preview: e.de,
        fold: foldTurkishGerman(`${e.de} ${e.tr}`),
      })),
      ...(w.notes ? [{ preview: w.notes, fold: foldTurkishGerman(w.notes) }] : []),
    ];

    return {
      word: w,
      germanFold: foldTurkishGerman(w.german),
      germanAltFold: foldGermanAlt(w.german),
      articleGermanFold: foldTurkishGerman(articleGerman),
      sensesTr: w.senses.map((s) => s.tr),
      sensesTrFold: w.senses.map((s) => foldTurkishGerman(s.tr)),
      sensesEnFold: w.senses.map((s) => foldTurkishGerman(s.en ?? '')).filter(Boolean),
      forms: collectForms(w),
      relationsFold: relations.map((r) => ({ label: r, fold: foldTurkishGerman(r) })),
      tagsColsFold: tagsCols,
      examplesFold,
      colIds: new Set(cols.map((c) => c.id)),
    };
  });
}

function wordStatus(w: Word): SrsState | 'struggling' {
  return isStruggling(w) ? 'struggling' : w.srs.state;
}

interface TokenMatch {
  score: number;
  kind: MatchKind;
  hint?: string;
}

function matchToken(item: SearchIndexItem, tok: string, dir: SearchDirection): TokenMatch | null {
  let best: TokenMatch | null = null;
  const consider = (score: number, kind: MatchKind, hint?: string) => {
    if (!best || score > best.score) best = { score, kind, hint };
  };

  if (dir === 'all' || dir === 'de') {
    if (item.germanFold === tok || item.germanAltFold === tok || item.articleGermanFold === tok) {
      consider(100, 'german');
    } else if (item.germanFold.startsWith(tok) || item.germanAltFold.startsWith(tok)) {
      consider(80, 'german');
    } else if (
      item.germanFold.includes(tok)
      || item.germanAltFold.includes(tok)
      || item.articleGermanFold.includes(tok)
    ) {
      consider(60, 'german');
    }

    for (const f of item.forms) {
      if (f.fold === tok || f.altFold === tok) {
        consider(52, 'form', `${f.label}: ${f.value}`);
      } else if (f.fold.includes(tok) || f.altFold.includes(tok)) {
        consider(45, 'form', `${f.label}: ${f.value}`);
      }
    }
  }

  if (dir === 'all' || dir === 'tr') {
    for (const sf of item.sensesTrFold) {
      if (sf === tok) consider(100, 'meaning');
      else if (sf.startsWith(tok)) consider(80, 'meaning');
      else if (sf.includes(tok)) consider(60, 'meaning');
    }
    for (const ef of item.sensesEnFold) {
      if (ef === tok) consider(92, 'meaning');
      else if (ef.startsWith(tok)) consider(74, 'meaning');
      else if (ef.includes(tok)) consider(55, 'meaning');
    }
  }

  if (dir === 'all' || dir === 'de') {
    for (const r of item.relationsFold) {
      if (r.fold.includes(tok)) {
        consider(30, 'relation', r.label);
        break;
      }
    }
  }

  for (const tc of item.tagsColsFold) {
    if (tc.fold.includes(tok)) {
      consider(30, 'tag', tc.label);
      break;
    }
  }

  for (const ex of item.examplesFold) {
    if (ex.fold.includes(tok)) {
      consider(15, 'example', ex.preview);
      break;
    }
  }

  return best;
}

export function runWordSearch(
  index: SearchIndexItem[],
  query: string,
  filters: SearchFilters,
  sort: SearchSort,
): SearchResult[] {
  const trimmed = query.trim();
  const tokens = trimmed
    ? foldTurkishGerman(trimmed).split(/\s+/).filter(Boolean)
    : [];

  const results: SearchResult[] = [];

  for (const item of index) {
    const w = item.word;
    if (filters.favOnly && !w.favorite) continue;
    if (filters.level && !matchesSelectedLevels(w.level, [filters.level])) continue;
    if (filters.type && w.type !== filters.type) continue;
    if (filters.article && w.article !== filters.article) continue;
    if (filters.status && wordStatus(w) !== filters.status) continue;
    if (filters.collectionId && !item.colIds.has(filters.collectionId)) continue;

    if (tokens.length === 0) {
      results.push({ word: w, score: 0, matchKind: 'german' });
      continue;
    }

    let totalScore = 0;
    let primaryMatch: TokenMatch | null = null;
    let allMatched = true;

    for (const tok of tokens) {
      const m = matchToken(item, tok, filters.direction);
      if (!m) {
        allMatched = false;
        break;
      }
      totalScore += m.score;
      if (!primaryMatch || m.score > primaryMatch.score) {
        primaryMatch = m;
      }
    }

    if (!allMatched || !primaryMatch) continue;

    // Bonus when full multi-word query matches German or a sense directly
    if (tokens.length > 1) {
      const fullQ = foldTurkishGerman(trimmed);
      if ((filters.direction === 'all' || filters.direction === 'de') && item.germanFold.includes(fullQ)) {
        totalScore += 35;
      }
      if ((filters.direction === 'all' || filters.direction === 'tr') && item.sensesTrFold.some((s) => s.includes(fullQ))) {
        totalScore += 35;
      }
    }

    results.push({
      word: w,
      score: totalScore,
      matchKind: primaryMatch.kind,
      matchHint: primaryMatch.hint,
    });
  }

  switch (sort) {
    case 'relevance':
      if (tokens.length > 0) {
        results.sort(
          (a, b) =>
            b.score - a.score
            || a.word.german.length - b.word.german.length
            || a.word.german.localeCompare(b.word.german, 'de'),
        );
      } else {
        results.sort((a, b) => a.word.german.localeCompare(b.word.german, 'de'));
      }
      break;
    case 'alpha':
      results.sort((a, b) => a.word.german.localeCompare(b.word.german, 'de'));
      break;
    case 'level':
      results.sort(
        (a, b) =>
          (LEVEL_RANK[a.word.level ?? ''] ?? 99) - (LEVEL_RANK[b.word.level ?? ''] ?? 99)
          || a.word.german.localeCompare(b.word.german, 'de'),
      );
      break;
    case 'newest':
      results.sort((a, b) => b.word.createdAt - a.word.createdAt);
      break;
  }

  return results;
}

/**
 * Splits `text` into matched / unmatched segments using Turkish & German diacritic folding,
 * preserving the original casing and characters in the rendered output.
 */
export function highlightMatches(text: string, query: string): { text: string; hit: boolean }[] {
  const trimmed = query.trim();
  if (!trimmed || !text) return [{ text, hit: false }];

  const tokens = foldTurkishGerman(trimmed).split(/\s+/).filter((t) => t.length >= 1);
  if (tokens.length === 0) return [{ text, hit: false }];

  const chars = Array.from(text);
  let folded = '';
  const mapStart: number[] = [];
  const mapEnd: number[] = [];

  for (let i = 0; i < chars.length; i++) {
    const f = foldTurkishGerman(chars[i]);
    for (let k = 0; k < f.length; k++) {
      folded += f[k];
      mapStart.push(i);
      mapEnd.push(i + 1);
    }
  }

  const hitMask = new Array<boolean>(chars.length).fill(false);

  for (const tok of tokens) {
    let from = 0;
    while (from < folded.length) {
      const idx = folded.indexOf(tok, from);
      if (idx === -1) break;
      const origStart = mapStart[idx];
      const origEnd = mapEnd[idx + tok.length - 1];
      for (let c = origStart; c < origEnd; c++) {
        hitMask[c] = true;
      }
      from = idx + tok.length;
    }
  }

  const segments: { text: string; hit: boolean }[] = [];
  let curText = '';
  let curHit = hitMask[0] ?? false;

  for (let i = 0; i < chars.length; i++) {
    if (hitMask[i] === curHit) {
      curText += chars[i];
    } else {
      if (curText) segments.push({ text: curText, hit: curHit });
      curText = chars[i];
      curHit = hitMask[i];
    }
  }
  if (curText) segments.push({ text: curText, hit: curHit });

  return segments;
}
