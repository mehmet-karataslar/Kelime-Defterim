import {
  Article, ConfusionRecord, DAY, ReviewLog, SessionRecord, Word, startOfDay,
} from './types';
import { foldTurkishGerman } from './searchEngine';

export interface RetentionInfo {
  pct: number;
  daysToThreshold: number | null;
  risk: 'safe' | 'fading' | 'critical' | 'unseen';
}

export function computeRetention(w: Word, now: number): RetentionInfo {
  if (w.srs.lastReview === null || w.stats.reviews === 0) {
    return { pct: 0, daysToThreshold: null, risk: 'unseen' };
  }
  const stability = Math.max(0.5, (w.srs.interval || 0.5) * (w.srs.ease / 2.2));
  const elapsedDays = Math.max(0, (now - w.srs.lastReview) / DAY);
  const r = Math.exp((-elapsedDays * Math.LN2) / (stability * 1.45));
  const pct = Math.round(Math.max(5, Math.min(100, r * 100)));
  const threshold = 0.7;
  const totalDaysToThreshold = (stability * 1.45 * -Math.log(threshold)) / Math.LN2;
  const daysToThreshold = Math.max(0, Math.round(totalDaysToThreshold - elapsedDays));
  const risk = pct < 50 ? 'critical' : pct < 75 ? 'fading' : 'safe';
  return { pct, daysToThreshold, risk };
}

export function rescueQueue(words: Word[], now: number, limit = 15): Word[] {
  return words
    .map((w) => ({ w, ret: computeRetention(w, now) }))
    .filter((x) => x.ret.risk === 'critical' || x.ret.risk === 'fading')
    .sort((a, b) => a.ret.pct - b.ret.pct || (a.w.srs.due ?? Infinity) - (b.w.srs.due ?? Infinity))
    .slice(0, limit)
    .map((x) => x.w);
}

export function retentionSummary(words: Word[], now: number): {
  safe: number; fading: number; critical: number; unseen: number;
} {
  let safe = 0, fading = 0, critical = 0, unseen = 0;
  for (const w of words) {
    const r = computeRetention(w, now).risk;
    if (r === 'safe') safe += 1;
    else if (r === 'fading') fading += 1;
    else if (r === 'critical') critical += 1;
    else unseen += 1;
  }
  return { safe, fading, critical, unseen };
}

export interface ConfusionPair {
  id: string;
  a: Word;
  b: Word;
  reason: string;
  mistakeCount: number;
}

const OPPOSITE_PREFIXES: [string, string, string][] = [
  ['aus', 'ein', 'Zıt ön ekler (aus- / ein-)'],
  ['ab', 'an', 'Yakın/zıt ön ekler (ab- / an-)'],
  ['auf', 'zu', 'Açma/kapama ön ekleri (auf- / zu-)'],
  ['vor', 'rück', 'Yön ön ekleri (vor- / rück-)'],
  ['ver', 'be', 'Benzer gövdeli ön ekler (ver- / be-)'],
  ['ent', 'ver', 'Ön ek farkı (ent- / ver-)'],
];

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function findConfusionPairs(
  words: Word[],
  confusions: ConfusionRecord[],
  maxPairs = 24,
): ConfusionPair[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const seen = new Set<string>();
  const out: ConfusionPair[] = [];

  const pushPair = (a: Word, b: Word, reason: string, mistakeCount: number) => {
    if (a.id === b.id) return;
    const key = [a.id, b.id].sort().join('|');
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ id: key, a, b, reason, mistakeCount });
  };

  // 1. User-recorded mistakes first
  const sortedRecs = [...confusions].sort((x, y) => y.count - x.count || y.lastTs - x.lastTs);
  for (const rec of sortedRecs) {
    const a = byId.get(rec.wordA);
    const b = byId.get(rec.wordB);
    if (a && b) {
      pushPair(a, b, `Testte ${rec.count} kez karıştırıldı`, rec.count);
    }
    if (out.length >= maxPairs) return out;
  }

  // 2. Prefix pairs (e.g. ausziehen / einziehen, abfahren / anfahren, aufdrehen / zudrehen)
  const byFoldType = new Map<string, Word>();
  for (const w of words) {
    byFoldType.set(`${foldTurkishGerman(w.german)}|${w.type}`, w);
  }

  for (const w of words) {
    if (out.length >= maxPairs) break;
    const f = foldTurkishGerman(w.german);
    for (const [p1, p2, label] of OPPOSITE_PREFIXES) {
      if (f.startsWith(p1) && f.length > p1.length + 3) {
        const stem = f.slice(p1.length);
        const twin = byFoldType.get(`${p2}${stem}|${w.type}`);
        if (twin) pushPair(w, twin, label, 0);
      }
    }
  }

  // 3. Base verb vs prefixed verb or small edit distance (same type)
  if (out.length < maxPairs) {
    const candidates = words.filter((w) => w.german.length >= 5 && w.german.length <= 13);
    const limitPool = candidates.slice(0, 450);
    for (let i = 0; i < limitPool.length && out.length < maxPairs; i++) {
      const w1 = limitPool[i];
      const f1 = foldTurkishGerman(w1.german);
      for (let j = i + 1; j < limitPool.length && out.length < maxPairs; j++) {
        const w2 = limitPool[j];
        if (w1.type !== w2.type) continue;
        const f2 = foldTurkishGerman(w2.german);
        if (f1[0] !== f2[0]) continue;
        if (Math.abs(f1.length - f2.length) > 2) continue;
        if (levenshtein(f1, f2) <= 2) {
          pushPair(w1, w2, 'Benzer yazılışlı kelime çifti', 0);
        }
      }
    }
  }

  return out.slice(0, maxPairs);
}

export interface WeeklyDigest {
  reviewedWords: number;
  totalReviews: number;
  accuracyPct: number;
  studyMinutes: number;
  sessionsCount: number;
  articleStats: Record<Article, { total: number; correct: number; pct: number | null }>;
  weakestArticle: Article | null;
  hardestThisWeek: Word[];
  fadingCount: number;
}

export function computeWeeklyDigest(
  words: Word[],
  logs: ReviewLog[],
  sessions: SessionRecord[],
  now: number,
): WeeklyDigest {
  const weekStart = startOfDay(now) - 6 * DAY;
  const weekLogs = logs.filter((l) => l.ts >= weekStart);
  const weekSessions = sessions.filter((s) => s.ts >= weekStart);

  const reviewedIds = new Set(weekLogs.map((l) => l.wordId));
  const totalReviews = weekLogs.length;
  const correctReviews = weekLogs.filter((l) => l.correct).length;
  const accuracyPct = totalReviews > 0 ? Math.round((correctReviews / totalReviews) * 100) : 0;
  const studyMinutes = Math.round(
    weekSessions.reduce((acc, s) => acc + s.durationSec, 0) / 60,
  );

  const wordMap = new Map(words.map((w) => [w.id, w]));
  const artRaw: Record<Article, { total: number; correct: number }> = {
    der: { total: 0, correct: 0 },
    die: { total: 0, correct: 0 },
    das: { total: 0, correct: 0 },
  };
  const wrongCounts = new Map<string, number>();

  for (const l of weekLogs) {
    const w = wordMap.get(l.wordId);
    if (!w) continue;
    if (l.mode === 'article' && w.article) {
      artRaw[w.article].total += 1;
      if (l.correct) artRaw[w.article].correct += 1;
    }
    if (!l.correct) {
      wrongCounts.set(w.id, (wrongCounts.get(w.id) ?? 0) + 1);
    }
  }

  const pctOf = (t: number, c: number) => (t > 0 ? Math.round((c / t) * 100) : null);
  const articleStats: WeeklyDigest['articleStats'] = {
    der: { ...artRaw.der, pct: pctOf(artRaw.der.total, artRaw.der.correct) },
    die: { ...artRaw.die, pct: pctOf(artRaw.die.total, artRaw.die.correct) },
    das: { ...artRaw.das, pct: pctOf(artRaw.das.total, artRaw.das.correct) },
  };

  let weakestArticle: Article | null = null;
  let minArtPct = 101;
  for (const art of ['der', 'die', 'das'] as Article[]) {
    const st = articleStats[art];
    if (st.total >= 2 && st.pct !== null && st.pct < minArtPct) {
      minArtPct = st.pct;
      weakestArticle = art;
    }
  }

  let hardestThisWeek = [...wrongCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => wordMap.get(id))
    .filter((w): w is Word => Boolean(w))
    .slice(0, 3);

  if (hardestThisWeek.length === 0) {
    hardestThisWeek = [...words]
      .filter((w) => w.stats.wrong > 0)
      .sort((a, b) => b.stats.wrong - a.stats.wrong)
      .slice(0, 3);
  }

  const fadingCount = rescueQueue(words, now, 999).length;

  return {
    reviewedWords: reviewedIds.size,
    totalReviews,
    accuracyPct,
    studyMinutes,
    sessionsCount: weekSessions.length,
    articleStats,
    weakestArticle,
    hardestThisWeek,
    fadingCount,
  };
}
