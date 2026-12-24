import { Article, ConfusionRecord, DAY, Level, ReviewLog, Word, WordType } from './types';

export interface AccuracyStat {
  label: string;
  key: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface BlindSpotReport {
  totalLogs14d: number;
  articleStats: AccuracyStat[];
  levelStats: AccuracyStat[];
  typeStats: AccuracyStat[];
  weakestArticle: Article | null;
  weakestPrepVerbs: Word[];
  hardestWords: Word[];
  prescriptionIds: string[];
  diagnosisSummary: string;
}

export function analyzeBlindSpots(
  words: Word[],
  logs: ReviewLog[],
  _confusions: ConfusionRecord[],
  now = Date.now(),
): BlindSpotReport {
  const since = now - 14 * DAY;
  const recentLogs = logs.filter((l) => l.ts >= since);
  const wordMap = new Map(words.map((w) => [w.id, w]));

  const artBuckets: Record<Article, { total: number; correct: number }> = {
    der: { total: 0, correct: 0 },
    die: { total: 0, correct: 0 },
    das: { total: 0, correct: 0 },
  };
  const levelBuckets = new Map<Level, { total: number; correct: number }>();
  const typeBuckets = new Map<WordType, { total: number; correct: number }>();

  for (const log of recentLogs) {
    const w = wordMap.get(log.wordId);
    if (!w) continue;
    if (w.article) {
      artBuckets[w.article].total += 1;
      if (log.correct) artBuckets[w.article].correct += 1;
    }
    if (w.level) {
      const cur = levelBuckets.get(w.level) ?? { total: 0, correct: 0 };
      cur.total += 1;
      if (log.correct) cur.correct += 1;
      levelBuckets.set(w.level, cur);
    }
    const tb = typeBuckets.get(w.type) ?? { total: 0, correct: 0 };
    tb.total += 1;
    if (log.correct) tb.correct += 1;
    typeBuckets.set(w.type, tb);
  }

  const articleStats: AccuracyStat[] = (['der', 'die', 'das'] as Article[]).map((a) => {
    const b = artBuckets[a];
    return {
      key: a,
      label: a.toUpperCase(),
      total: b.total,
      correct: b.correct,
      accuracy: b.total > 0 ? Math.round((b.correct / b.total) * 100) : -1,
    };
  });

  const trackedArt = articleStats.filter((s) => s.total >= 2);
  const weakestArtStat = trackedArt.length > 0
    ? [...trackedArt].sort((a, b) => a.accuracy - b.accuracy)[0]
    : null;
  const weakestArticle = weakestArtStat ? (weakestArtStat.key as Article) : null;

  const levelStats: AccuracyStat[] = [...levelBuckets.entries()]
    .map(([lvl, b]) => ({
      key: lvl,
      label: lvl,
      total: b.total,
      correct: b.correct,
      accuracy: Math.round((b.correct / b.total) * 100),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const TYPE_LABELS: Record<WordType, string> = {
    noun: 'İsim', verb: 'Fiil', adjective: 'Sıfat', adverb: 'Zarf', preposition: 'Edat',
    pronoun: 'Zamir', conjunction: 'Bağlaç', numeral: 'Sayı', interjection: 'Ünlem',
    phrase: 'Kalıp', other: 'Diğer',
  };
  const typeStats: AccuracyStat[] = [...typeBuckets.entries()]
    .map(([tp, b]) => ({
      key: tp,
      label: TYPE_LABELS[tp],
      total: b.total,
      correct: b.correct,
      accuracy: Math.round((b.correct / b.total) * 100),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const hardestWords = [...words]
    .filter((w) => w.stats.wrong > 0 || w.srs.lapses > 0)
    .sort((a, b) => b.stats.wrong - a.stats.wrong || b.srs.lapses - a.srs.lapses)
    .slice(0, 20);

  const weakestPrepVerbs = words
    .filter((w) => w.type === 'verb' && w.verb?.preposition)
    .sort((a, b) => b.stats.wrong - a.stats.wrong || b.srs.lapses - a.srs.lapses)
    .slice(0, 8);

  const prescriptionIds = (
    hardestWords.length >= 6
      ? hardestWords.slice(0, 15)
      : [...hardestWords, ...words.filter((w) => w.article === (weakestArticle ?? 'das')).slice(0, 15)]
  )
    .slice(0, 15)
    .map((w) => w.id);

  let diagnosisSummary = 'Henüz son 14 günde yeterli tekrar verisi yok. Birkaç hızlı test çözdüğünde kör noktaların burada net olarak görünür.';
  if (recentLogs.length >= 5) {
    const parts: string[] = [];
    if (weakestArtStat && weakestArtStat.accuracy < 80) {
      parts.push(`en çok **${weakestArtStat.key}** artikelli isimlerde (%${weakestArtStat.accuracy} başarı)`);
    }
    if (levelStats[0] && levelStats[0].accuracy < 80) {
      parts.push(`**${levelStats[0].label}** seviyesinde (%${levelStats[0].accuracy})`);
    }
    if (parts.length > 0) {
      diagnosisSummary = `Son 14 günde ${parts.join(' ve ')} zorlandın. Aşağıdaki 3 dakikalık reçete doğrudan bu zayıf noktalara odaklanır.`;
    } else {
      diagnosisSummary = `Son 14 günde ${recentLogs.length} tekrarda dengeli ve güçlü bir performans gösterdin. Zor kelimeleri tekrar ederek seviyeyi koruyabilirsin.`;
    }
  }

  return {
    totalLogs14d: recentLogs.length,
    articleStats,
    levelStats,
    typeStats,
    weakestArticle,
    weakestPrepVerbs,
    hardestWords,
    prescriptionIds: [...new Set(prescriptionIds)],
    diagnosisSummary,
  };
}
