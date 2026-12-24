import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PART_FILES = [
  path.join(ROOT, 'data', 'packs', 'debate-part1-opinion.json'),
  path.join(ROOT, 'data', 'packs', 'debate-part2-defense.json'),
  path.join(ROOT, 'data', 'packs', 'debate-part3-legal.json'),
  path.join(ROOT, 'data', 'packs', 'debate-part4-everyday.json'),
  path.join(ROOT, 'data', 'packs', 'debate-part5-scenarios.json'),
];
const SHK_PATH = path.join(ROOT, 'public', 'datasets', 'shk-2000-v1.json');
const B12_PATH = path.join(ROOT, 'public', 'datasets', 'b12-verbs-500-v1.json');
const U9_PATH = path.join(ROOT, 'public', 'datasets', 'u9-untersuchung-v1.json');
const OUT_PUBLIC = path.join(ROOT, 'public', 'datasets', 'debate-defense-v1.json');
const OUT_DATA = path.join(ROOT, 'data', 'debate-defense-backup.json');
const OUT_REPORT = path.join(ROOT, 'data', 'debate-validation-report.json');

const VALID_TYPES = new Set([
  'noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun',
  'conjunction', 'numeral', 'interjection', 'phrase', 'other',
]);
// STRICT MAX B2 — C1 and C2 are rejected as hard errors!
const ALLOWED_LEVELS = new Set(['A2', 'B1.1', 'B1.2', 'B2']);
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
  return `deb-${base}-${type}`;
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

const DEBATE_COLLECTIONS = [
  {
    id: 'col-debate-all',
    name: 'Tartışma & Savunma – Tüm Kelimeler',
    description: 'Günlük tartışma, fikir beyanı, ikna, sınır çizme, hak arama, avukat ve mahkeme savunma kelimeleri (A2–B2)',
    color: '#4338CA',
    icon: 'scale',
  },
  {
    id: 'col-debate-opinion',
    name: 'Fikir Beyanı, İtiraz & İkna',
    description: 'Siyasi/günlük tartışmalarda fikir savunma, gerekçe sunma, itiraz etme ve uzlaşma kelimeleri (A2–B2)',
    color: '#7C3AED',
    icon: 'message',
  },
  {
    id: 'col-debate-everyday',
    name: 'Günlük Sık Tekrar Eden Yapılar',
    description: 'Konuşma akışını yöneten bağlaçlar, günlük kalıplar, iletişim fiilleri ve sınır cümleleri (A2–B2)',
    color: '#059669',
    icon: 'sparkles',
  },
  {
    id: 'col-debate-defense',
    name: 'Kendini Savunma, Hak Arama & Hukuk',
    description: 'Doktor, iş yeri, ev sahibi, resmî kurum, tüketici, avukat ve mahkeme savunma kelimeleri (A2–B2)',
    color: '#E11D48',
    icon: 'shield',
  },
];

function run() {
  const raw = PART_FILES.flatMap((p) => JSON.parse(fs.readFileSync(p, 'utf8')));
  const existingPacks = [SHK_PATH, B12_PATH, U9_PATH]
    .filter((p) => fs.existsSync(p))
    .flatMap((p) => JSON.parse(fs.readFileSync(p, 'utf8')).words || []);

  const existingKeys = new Set(
    existingPacks.map(
      (w) => `${w.german.normalize('NFC').toLocaleLowerCase('de-DE')}|${w.type}`,
    ),
  );

  const seenInternal = new Set();
  const usedIds = new Set();
  const words = [];
  const errors = [];
  const warnings = [];
  const overlapsWithExisting = [];
  const levelCounts = { A2: 0, 'B1.1': 0, 'B1.2': 0, B2: 0 };

  const colMap = new Map(DEBATE_COLLECTIONS.map((c) => [c.id, []]));
  const now = 1766500000000;

  let idx = 0;
  for (const item of raw) {
    const german = nfc(item.german);
    const type = nfc(item.type);
    const level = nfc(item.level);
    const article = type === 'noun' ? item.article ?? null : null;

    if (!german) { errors.push('Empty german field'); continue; }
    if (!VALID_TYPES.has(type)) { errors.push(`Invalid type "${type}" for ${german}`); continue; }
    if (!ALLOWED_LEVELS.has(level)) {
      errors.push(`Disallowed level "${level}" for ${german} (STRICT MAX B2!)`);
      continue;
    }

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
      if (!item.noun?.plural && !item.noun?.noPlural && !item.noun?.pluralOnly) {
        errors.push(`Missing noun plural info: ${german}`);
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

    levelCounts[level] = (levelCounts[level] || 0) + 1;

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
      tags: dedupeStrings(['debate', 'savunma', ...(item.tags || [])]),
      ...(nfc(item.notes) ? { notes: nfc(item.notes) } : {}),
      favorite: false,
      createdAt: now - idx * 1000,
      srs: { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: null, lastReview: null, state: 'new' },
      stats: { reviews: 0, correct: 0, wrong: 0 },
    };

    words.push(word);
    colMap.get('col-debate-all').push(id);
    if (item.category === 'opinion') {
      colMap.get('col-debate-opinion').push(id);
    } else if (item.category === 'everyday') {
      colMap.get('col-debate-everyday').push(id);
    } else if (item.category === 'defense' || item.category === 'legal') {
      colMap.get('col-debate-defense').push(id);
    } else {
      errors.push(`Invalid or missing category "${item.category}" for ${german}`);
    }
  }

  const collections = DEBATE_COLLECTIONS.map((c, i) => ({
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
    uniqueDebateWords: words.length,
    levelCounts,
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

  console.log('=== DEBATE & DEFENSE PACK SUMMARY ===');
  console.log('Unique Words:', words.length);
  console.log('Level Counts (MAX B2):', levelCounts);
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
