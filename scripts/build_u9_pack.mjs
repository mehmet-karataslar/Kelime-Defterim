import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const RAW_PATH = path.join(ROOT, 'data', 'packs', 'u9-untersuchung.json');
const SHK_PATH = path.join(ROOT, 'public', 'datasets', 'shk-2000-v1.json');
const B12_PATH = path.join(ROOT, 'public', 'datasets', 'b12-verbs-500-v1.json');
const OUT_PUBLIC = path.join(ROOT, 'public', 'datasets', 'u9-untersuchung-v1.json');
const OUT_DATA = path.join(ROOT, 'data', 'u9-untersuchung-backup.json');
const OUT_REPORT = path.join(ROOT, 'data', 'u9-validation-report.json');

const VALID_TYPES = new Set([
  'noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun',
  'conjunction', 'numeral', 'interjection', 'phrase', 'other',
]);
const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B1.1', 'B1.2', 'B2', 'C1', 'C2']);
const VALID_ARTICLES = new Set(['der', 'die', 'das']);

const nfc = (s) => (typeof s === 'string' ? s.normalize('NFC').trim() : '');

function makeSlug(german, type) {
  const base = german
    .normalize('NFC')
    .toLocaleLowerCase('de-DE')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `u9-${base}-${type}`;
}

function dedupeStrings(arr) {
  const seen = new Set();
  const out = [];
  for (const item of arr || []) {
    const v = nfc(item);
    if (!v) continue;
    const key = v.toLocaleLowerCase('de-DE');
    if (!seen.has(key)) {
      seen.add(key);
      out.push(v);
    }
  }
  return out;
}

const U9_COLLECTIONS = [
  {
    id: 'col-u9-all',
    name: 'U9 Muayenesi – Tüm Kelimeler',
    description: 'Almanya U9 (5 yaş) çocuk gelişim ve sağlık muayenesi için temel kelimeler ve yönergeler (A1–B2)',
    color: '#059669',
    icon: 'heart',
  },
  {
    id: 'col-u9-child',
    name: 'U9 – Çocuk Görevleri & Yönergeler',
    description: 'Motorik oyunları, çizim, kesme, sayma, renkler, dil testi ve günlük beceri kelimeleri',
    color: '#D97706',
    icon: 'star',
  },
  {
    id: 'col-u9-medical',
    name: 'U9 – Tıbbi Muayene & Ebeveyn Görüşmesi',
    description: 'Doktor muayenesi, belgeler (Gelbes Heft, Impfpass), ölçümler, aşılar ve ebeveyn sohbeti',
    color: '#E11D48',
    icon: 'graduation',
  },
];

function run() {
  const raw = JSON.parse(fs.readFileSync(RAW_PATH, 'utf8'));
  const shk = fs.existsSync(SHK_PATH) ? JSON.parse(fs.readFileSync(SHK_PATH, 'utf8')) : { words: [] };
  const b12 = fs.existsSync(B12_PATH) ? JSON.parse(fs.readFileSync(B12_PATH, 'utf8')) : { words: [] };

  const existingKeys = new Set(
    [...shk.words, ...b12.words].map(
      (w) => `${w.german.normalize('NFC').toLocaleLowerCase('de-DE')}|${w.type}`,
    ),
  );

  const seenInternal = new Set();
  const usedIds = new Set();
  const words = [];
  const errors = [];
  const warnings = [];
  const overlapsWithExisting = [];

  const colMap = new Map(U9_COLLECTIONS.map((c) => [c.id, []]));
  const now = 1763900000000;

  let idx = 0;
  for (const item of raw) {
    const german = nfc(item.german);
    const type = nfc(item.type);
    const level = nfc(item.level);
    const article = type === 'noun' ? item.article ?? null : null;

    if (!german) { errors.push('Empty german field'); continue; }
    if (!VALID_TYPES.has(type)) { errors.push(`Invalid type "${type}" for ${german}`); continue; }
    if (!VALID_LEVELS.has(level)) { errors.push(`Invalid level "${level}" for ${german}`); continue; }

    const key = `${german.toLocaleLowerCase('de-DE')}|${type}`;
    if (seenInternal.has(key)) {
      warnings.push(`Skipped internal duplicate: ${german} (${type})`);
      continue;
    }
    seenInternal.add(key);

    if (existingKeys.has(key)) {
      overlapsWithExisting.push(`${german} (${type})`);
    }

    if (type === 'noun') {
      if (!VALID_ARTICLES.has(article)) {
        errors.push(`Missing/invalid article for noun: ${german}`);
        continue;
      }
      if (!/^[A-ZÄÖÜ]/.test(german)) {
        errors.push(`Noun must start with uppercase letter: ${german}`);
        continue;
      }
    }

    if (type === 'verb') {
      const v = item.verb || {};
      if (!v.praesens3 || !v.praeteritum || !v.partizip2 || !v.auxiliary) {
        errors.push(`Incomplete verb conjugation: ${german}`);
        continue;
      }
    }

    const senses = (item.senses || [])
      .map((s) => ({
        tr: nfc(s.tr),
        ...(nfc(s.en) ? { en: nfc(s.en) } : {}),
        ...(nfc(s.context) ? { context: nfc(s.context) } : {}),
      }))
      .filter((s) => s.tr.length > 0);
    if (senses.length === 0) {
      errors.push(`Missing Turkish sense: ${german}`);
      continue;
    }

    const examples = (item.examples || [])
      .map((e) => ({ de: nfc(e.de), tr: nfc(e.tr) }))
      .filter((e) => e.de.length > 0 && e.tr.length > 0);
    if (examples.length < 2) {
      errors.push(`Fewer than 2 examples: ${german}`);
      continue;
    }

    idx += 1;
    let id = makeSlug(german, type);
    if (usedIds.has(id)) {
      let n = 2;
      while (usedIds.has(`${id}-${n}`)) n += 1;
      id = `${id}-${n}`;
    }
    usedIds.add(id);

    const word = {
      id,
      german,
      article,
      type,
      level,
      senses: senses.map((s, i) => ({ id: `${id}-s${i + 1}`, ...s })),
      examples: examples.map((e, i) => ({ id: `${id}-e${i + 1}`, ...e })),
      ...(type === 'noun' && item.noun ? { noun: item.noun } : {}),
      ...(type === 'verb' && item.verb ? { verb: item.verb } : {}),
      ...(type === 'adjective' && item.adjective ? { adjective: item.adjective } : {}),
      ...(type === 'preposition' && item.preposition ? { preposition: item.preposition } : {}),
      synonyms: dedupeStrings(item.synonyms),
      antonyms: dedupeStrings(item.antonyms),
      related: dedupeStrings(item.related),
      tags: dedupeStrings(['u9', 'kinderarzt', ...(item.tags || [])]),
      ...(nfc(item.notes) ? { notes: nfc(item.notes) } : {}),
      favorite: false,
      createdAt: now - idx * 1000,
      srs: { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: null, lastReview: null, state: 'new' },
      stats: { reviews: 0, correct: 0, wrong: 0 },
    };

    words.push(word);
    colMap.get('col-u9-all').push(id);
    if (item.category === 'child') {
      colMap.get('col-u9-child').push(id);
    } else if (item.category === 'medical') {
      colMap.get('col-u9-medical').push(id);
    } else {
      errors.push(`Invalid or missing category "${item.category}" for ${german}`);
    }
  }

  const collections = U9_COLLECTIONS.map((c, i) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    color: c.color,
    icon: c.icon,
    wordIds: colMap.get(c.id),
    createdAt: now - (i + 1) * 60_000,
  }));

  const backup = {
    app: 'kelime-defterim',
    version: 1,
    exportedAt: Date.now(),
    words,
    collections,
    reviewLogs: [],
    sessions: [],
  };

  const jsonStr = JSON.stringify(backup);
  fs.writeFileSync(OUT_PUBLIC, jsonStr, 'utf8');
  fs.writeFileSync(OUT_DATA, jsonStr, 'utf8');

  const report = {
    generatedAt: new Date().toISOString(),
    rawCount: raw.length,
    uniqueU9Words: words.length,
    collections: collections.map((c) => ({ id: c.id, count: c.wordIds.length })),
    overlapsWithExistingCount: overlapsWithExisting.length,
    overlapsWithExisting,
    warningsCount: warnings.length,
    warnings,
    errorsCount: errors.length,
    errors,
    packBytes: Buffer.byteLength(jsonStr, 'utf8'),
    packKB: Math.round(Buffer.byteLength(jsonStr, 'utf8') / 1024),
  };
  fs.writeFileSync(OUT_REPORT, JSON.stringify(report, null, 2), 'utf8');

  console.log('=== U9 PACK SUMMARY ===');
  console.log('Unique U9 Words:', words.length);
  console.log('Collections:', report.collections);
  console.log('Overlaps with existing packs (auto-remapped by store):', overlapsWithExisting.length);
  console.log('Warnings:', warnings.length, '| Errors:', errors.length);
  console.log('Size:', report.packKB, 'KB');
  if (errors.length > 0) {
    console.error('Errors:', errors);
    process.exit(1);
  }
}

run();
