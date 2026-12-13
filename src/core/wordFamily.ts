import { Word } from './types';
import { foldTurkishGerman } from './searchEngine';

export type FamilyRelation = 'root' | 'synonym' | 'antonym' | 'related' | 'stem';

export interface FamilyNode {
  label: string;
  word: Word | null;
  relation: FamilyRelation;
}

const COMMON_PREFIXES = [
  'zurück', 'wieder', 'durch', 'unter', 'über', 'auf', 'aus', 'ein', 'ab', 'an',
  'be', 'ent', 'er', 'ge', 'mit', 'nach', 'ver', 'vor', 'zu',
];

function extractStem(german: string): string {
  let f = foldTurkishGerman(german).replace(/[^a-z]/g, '');
  for (const p of COMMON_PREFIXES) {
    const pf = foldTurkishGerman(p);
    if (f.startsWith(pf) && f.length - pf.length >= 4) {
      f = f.slice(pf.length);
      break;
    }
  }
  f = f.replace(/(ungen|ung|heit|keit|schaft|ieren|ern|eln|en|er|e)$/i, '');
  return f;
}

export function buildWordFamily(root: Word, allWords: Word[]): FamilyNode[] {
  const nodes: FamilyNode[] = [{ label: root.german, word: root, relation: 'root' }];
  const seenLabels = new Set<string>([foldTurkishGerman(root.german)]);

  const byFold = new Map<string, Word>();
  for (const w of allWords) {
    const k = foldTurkishGerman(w.german);
    if (!byFold.has(k)) byFold.set(k, w);
  }

  const add = (rawLabel: string, relation: FamilyRelation, explicitWord?: Word) => {
    const label = rawLabel.trim();
    if (!label) return;
    const key = foldTurkishGerman(label);
    if (seenLabels.has(key)) return;
    seenLabels.add(key);
    nodes.push({
      label,
      word: explicitWord ?? byFold.get(key) ?? null,
      relation,
    });
  };

  for (const s of root.synonyms) add(s, 'synonym');
  for (const a of root.antonyms) add(a, 'antonym');
  for (const r of root.related) add(r, 'related');

  const stem = extractStem(root.german);
  if (stem.length >= 5) {
    for (const w of allWords) {
      if (nodes.length >= 13) break;
      const wf = foldTurkishGerman(w.german);
      if (wf.includes(stem) && w.id !== root.id) {
        add(w.german, 'stem', w);
      }
    }
  }

  return nodes.slice(0, 13);
}

const FEATURED_SEEDS = [
  'heizen', 'Wärme', 'Druck', 'Wasser', 'Temperatur', 'ausziehen',
  'hüpfen', 'Stift', 'untersuchen', 'Pumpe', 'Rohr', 'Ventil',
];

export function pickFeaturedFamilies(allWords: Word[]): Word[] {
  const byFold = new Map<string, Word>();
  for (const w of allWords) {
    const k = foldTurkishGerman(w.german);
    if (!byFold.has(k)) byFold.set(k, w);
  }

  const picks: Word[] = [];
  const used = new Set<string>();
  for (const seed of FEATURED_SEEDS) {
    const found = byFold.get(foldTurkishGerman(seed));
    if (found && !used.has(found.id)) {
      used.add(found.id);
      picks.push(found);
    }
  }

  if (picks.length < 8) {
    const rich = [...allWords]
      .filter((w) => !used.has(w.id))
      .sort(
        (a, b) =>
          (b.related.length + b.synonyms.length + b.antonyms.length)
          - (a.related.length + a.synonyms.length + a.antonyms.length),
      );
    for (const w of rich) {
      picks.push(w);
      if (picks.length >= 8) break;
    }
  }

  return picks;
}
