import { Article, VerbDetails } from './types';

export interface ArticleRuleResult {
  article: Article;
  suffix: string;
  confidence: string;
  ruleTr: string;
}

const SUFFIX_RULES: { suffix: string; article: Article; confidence: string; ruleTr: string }[] = [
  // DIE (feminine) — very high reliability
  { suffix: 'schaft', article: 'die', confidence: '%100', ruleTr: '-schaft ile biten tüm isimler die.' },
  { suffix: 'heit', article: 'die', confidence: '%100', ruleTr: '-heit ile biten tüm isimler die.' },
  { suffix: 'keit', article: 'die', confidence: '%100', ruleTr: '-keit ile biten tüm isimler die.' },
  { suffix: 'ung', article: 'die', confidence: '%99', ruleTr: '-ung son eki neredeyse her zaman die.' },
  { suffix: 'tät', article: 'die', confidence: '%100', ruleTr: '-tät ile biten yabancı kökenli isimler die.' },
  { suffix: 'ion', article: 'die', confidence: '%99', ruleTr: '-ion ile biten isimler die (die Diskussion).' },
  { suffix: 'anz', article: 'die', confidence: '%99', ruleTr: '-anz ile biten isimler die (die Toleranz).' },
  { suffix: 'enz', article: 'die', confidence: '%99', ruleTr: '-enz ile biten isimler die (die Konferenz).' },
  { suffix: 'ik', article: 'die', confidence: '%95', ruleTr: '-ik ile biten çoğu isim die (die Kritik, die Politik).' },
  { suffix: 'ur', article: 'die', confidence: '%90', ruleTr: '-ur ile biten çoğu isim die (die Natur, die Reparatur).' },
  { suffix: 'ie', article: 'die', confidence: '%92', ruleTr: '-ie ile biten çoğu isim die (die Energie, die Garantie).' },
  { suffix: 'ei', article: 'die', confidence: '%95', ruleTr: '-ei ile biten isimler die (die Polizei, die Bäckerei).' },

  // DAS (neuter)
  { suffix: 'chen', article: 'das', confidence: '%100', ruleTr: '-chen küçültme eki alan tüm isimler das.' },
  { suffix: 'lein', article: 'das', confidence: '%100', ruleTr: '-lein küçültme eki alan tüm isimler das.' },
  { suffix: 'ment', article: 'das', confidence: '%98', ruleTr: '-ment ile biten çoğu isim das (das Dokument, das Argument).' },
  { suffix: 'tum', article: 'das', confidence: '%90', ruleTr: '-tum ile biten isimlerin çoğu das (istisna: der Irrtum, der Reichtum).' },
  { suffix: 'nis', article: 'das', confidence: '%75', ruleTr: '-nis çoğu zaman das (istisna: die Erlaubnis, die Kenntnis).' },
  { suffix: 'um', article: 'das', confidence: '%95', ruleTr: '-um ile biten isimler genelde das (das Datum, das Zentrum).' },
  { suffix: 'ma', article: 'das', confidence: '%90', ruleTr: '-ma ile biten Yunanca kökenli isimler das (das Thema, das Klima).' },

  // DER (masculine)
  { suffix: 'ismus', article: 'der', confidence: '%100', ruleTr: '-ismus ile biten tüm isimler der.' },
  { suffix: 'ling', article: 'der', confidence: '%99', ruleTr: '-ling ile biten isimler der (der Lehrling).' },
  { suffix: 'ich', article: 'der', confidence: '%95', ruleTr: '-ich ile biten isimler der (der Teppich).' },
  { suffix: 'ig', article: 'der', confidence: '%90', ruleTr: '-ig ile biten isimler genelde der (der König, der Honig).' },
  { suffix: 'or', article: 'der', confidence: '%92', ruleTr: '-or ile biten meslek/alet isimleri der (der Motor, der Doktor).' },
  { suffix: 'ant', article: 'der', confidence: '%90', ruleTr: '-ant ile biten isimler genelde der.' },
  { suffix: 'ent', article: 'der', confidence: '%85', ruleTr: '-ent kişi isimleri genelde der (der Patient, der Student).' },
  { suffix: 'er', article: 'der', confidence: '%75', ruleTr: '-er ile biten alet/meslek isimleri çoğunlukla der (der Richter, der Lehrer).' },
];

export function detectArticleRule(rawGerman: string): ArticleRuleResult | null {
  const clean = rawGerman
    .trim()
    .replace(/^(der|die|das)\s+/i, '')
    .toLocaleLowerCase('de-DE');
  if (clean.length < 4) return null;

  for (const r of SUFFIX_RULES) {
    if (clean.endsWith(r.suffix) && clean.length > r.suffix.length + 1) {
      return {
        article: r.article,
        suffix: `-${r.suffix}`,
        confidence: r.confidence,
        ruleTr: r.ruleTr,
      };
    }
  }
  return null;
}

export interface DeclensionRow {
  caseName: 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';
  question: string;
  singularDef: string;
  singularIndef: string;
  pluralDef: string;
}

const DEF_SING: Record<Article, Record<DeclensionRow['caseName'], string>> = {
  der: { Nominativ: 'der', Akkusativ: 'den', Dativ: 'dem', Genitiv: 'des' },
  die: { Nominativ: 'die', Akkusativ: 'die', Dativ: 'der', Genitiv: 'der' },
  das: { Nominativ: 'das', Akkusativ: 'das', Dativ: 'dem', Genitiv: 'des' },
};

const INDEF_SING: Record<Article, Record<DeclensionRow['caseName'], string>> = {
  der: { Nominativ: 'ein', Akkusativ: 'einen', Dativ: 'einem', Genitiv: 'eines' },
  die: { Nominativ: 'eine', Akkusativ: 'eine', Dativ: 'einer', Genitiv: 'einer' },
  das: { Nominativ: 'ein', Akkusativ: 'ein', Dativ: 'einem', Genitiv: 'eines' },
};

const DEF_PL: Record<DeclensionRow['caseName'], string> = {
  Nominativ: 'die',
  Akkusativ: 'die',
  Dativ: 'den',
  Genitiv: 'der',
};

export function buildNounDeclension(
  rawGerman: string,
  article: Article,
  pluralRaw?: string,
  nDeclension?: boolean,
): DeclensionRow[] {
  const noun = rawGerman.trim().replace(/^(der|die|das)\s+/i, '');
  const cleanPl = (pluralRaw ?? '').trim().replace(/^die\s+/i, '');
  const hasPlural = Boolean(cleanPl) && cleanPl !== '-';

  const inflectSing = (c: DeclensionRow['caseName']) => {
    if (article === 'der' && nDeclension && c !== 'Nominativ') {
      return noun.endsWith('e') ? `${noun}n` : `${noun}en`;
    }
    if ((article === 'der' || article === 'das') && c === 'Genitiv') {
      if (/[sßxz]$/i.test(noun)) return `${noun}es`;
      return `${noun}s`;
    }
    return noun;
  };

  const inflectPl = (c: DeclensionRow['caseName']) => {
    if (!hasPlural) return '—';
    if (c === 'Dativ' && !/[ns]$/i.test(cleanPl)) return `${cleanPl}n`;
    return cleanPl;
  };

  const cases: { caseName: DeclensionRow['caseName']; question: string }[] = [
    { caseName: 'Nominativ', question: 'wer / was?' },
    { caseName: 'Akkusativ', question: 'wen / was?' },
    { caseName: 'Dativ', question: 'wem?' },
    { caseName: 'Genitiv', question: 'wessen?' },
  ];

  return cases.map(({ caseName, question }) => ({
    caseName,
    question,
    singularDef: `${DEF_SING[article][caseName]} ${inflectSing(caseName)}`,
    singularIndef: `${INDEF_SING[article][caseName]} ${inflectSing(caseName)}`,
    pluralDef: hasPlural ? `${DEF_PL[caseName]} ${inflectPl(caseName)}` : '—',
  }));
}

export interface ConjugationRow {
  pronoun: string;
  praesens: string;
  praeteritum: string;
  perfekt: string;
  konjunktiv2: string;
}

const SPECIAL_KONJ2: Record<string, string[]> = {
  sein: ['wäre', 'wärst', 'wäre', 'wären', 'wärt', 'wären'],
  haben: ['hätte', 'hättest', 'hätte', 'hätten', 'hättet', 'hätten'],
  werden: ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'],
  können: ['könnte', 'könntest', 'könnte', 'könnten', 'könntet', 'könnten'],
  müssen: ['müsste', 'müsstest', 'müsste', 'müssten', 'müsstet', 'müssten'],
  dürfen: ['dürfte', 'dürftest', 'dürfte', 'dürften', 'dürftet', 'dürften'],
  sollen: ['sollte', 'solltest', 'sollte', 'sollten', 'solltet', 'sollten'],
  wollen: ['wollte', 'wolltest', 'wollte', 'wollten', 'wolltet', 'wollten'],
  mögen: ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'],
  wissen: ['wüsste', 'wüsstest', 'wüsste', 'wüssten', 'wüsstet', 'wüssten'],
  gehen: ['ginge', 'gingest', 'ginge', 'gingen', 'ginget', 'gingen'],
  kommen: ['käme', 'kämest', 'käme', 'kämen', 'kämet', 'kämen'],
  geben: ['gäbe', 'gäbest', 'gäbe', 'gäben', 'gäbet', 'gäben'],
  nehmen: ['nähme', 'nähmest', 'nähme', 'nähmen', 'nähmet', 'nähmen'],
};

const SEPARABLE_PREFIXES = [
  'zurück', 'zusammen', 'weiter', 'wieder', 'vorbei', 'heraus', 'herein',
  'hinein', 'hinaus', 'durch', 'unter', 'nach', 'raus', 'rein', 'auf',
  'aus', 'ein', 'mit', 'vor', 'weg', 'bei', 'ab', 'an', 'um', 'zu',
];

export function buildVerbConjugation(rawInfinitive: string, details?: VerbDetails): ConjugationRow[] {
  const pronouns = ['ich', 'du', 'er / sie / es', 'wir', 'ihr', 'sie / Sie'];
  const refl = ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'];

  let inf = rawInfinitive.trim().replace(/\s+(auf|an|für|mit|über|unter|von|vor|nach|bei|zu|aus|in|gegen|um)$/i, '');
  const isRefl = Boolean(details?.reflexive) || /^sich\s+/i.test(inf);
  inf = inf.replace(/^sich\s+/i, '').trim();

  let sepPrefix = '';
  let baseInf = inf;
  if (details?.separable) {
    for (const p of SEPARABLE_PREFIXES) {
      if (inf.toLowerCase().startsWith(p) && inf.length > p.length + 2) {
        sepPrefix = p;
        baseInf = inf.slice(p.length);
        break;
      }
    }
  }

  const stem = baseInf.replace(/en$/i, '').replace(/n$/i, '');
  const needsE = /[dt]$/i.test(stem) || (/[mn]$/i.test(stem) && !/[lr]m$|[lr]n$/i.test(stem));
  const endsS = /[sßxz]$/i.test(stem);

  const praesens3Raw = details?.praesens3?.replace(/\bsich\b/gi, '').trim() ?? '';
  const p3Full = praesens3Raw || `${stem}${needsE ? 'e' : ''}t${sepPrefix ? ` ${sepPrefix}` : ''}`;
  const p3Base = sepPrefix ? p3Full.replace(new RegExp(`\\s+${sepPrefix}$`, 'i'), '').trim() : p3Full;

  const praesensForms =
    inf === 'sein'
      ? ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']
      : inf === 'haben'
        ? ['habe', 'hast', 'hat', 'haben', 'habt', 'haben']
        : inf === 'werden'
          ? ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden']
          : [
              `${stem}e`,
              `${stem}${needsE ? 'e' : endsS ? '' : ''}st`,
              p3Base,
              baseInf,
              `${stem}${needsE ? 'e' : ''}t`,
              baseInf,
            ];

  // Präteritum
  const praetRaw = details?.praeteritum?.replace(/\bsich\b/gi, '').trim() ?? '';
  let praetStem = '';
  if (praetRaw) {
    praetStem = sepPrefix ? praetRaw.replace(new RegExp(`\\s+${sepPrefix}$`, 'i'), '').trim() : praetRaw;
  } else {
    praetStem = `${stem}${needsE ? 'e' : ''}te`;
  }
  const isWeakPraet = /te$/i.test(praetStem);
  const praetForms = praetStem
    ? [
        praetStem,
        isWeakPraet ? `${praetStem}st` : `${praetStem}${/[dt]$/i.test(praetStem) ? 'e' : /[sßxz]$/i.test(praetStem) ? 'e' : ''}st`,
        praetStem,
        isWeakPraet ? `${praetStem}n` : `${praetStem}en`,
        isWeakPraet ? `${praetStem}t` : `${praetStem}${/[dt]$/i.test(praetStem) ? 'e' : ''}t`,
        isWeakPraet ? `${praetStem}n` : `${praetStem}en`,
      ]
    : Array(6).fill('—');

  // Perfekt
  const aux = details?.auxiliary === 'sein'
    ? ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']
    : ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'];
  const part2 = (details?.partizip2 ?? `${sepPrefix}ge${stem}${needsE ? 'e' : ''}t`)
    .replace(/\bsich\b/gi, '')
    .trim();

  // Konjunktiv II
  const specialK2 = SPECIAL_KONJ2[inf.toLowerCase()];
  const würde = ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'];

  return pronouns.map((pronoun, i) => {
    const r = isRefl ? ` ${refl[i]}` : '';
    const sp = sepPrefix ? ` ${sepPrefix}` : '';
    const pr = `${praesensForms[i]}${r}${sp}`;
    const pt = `${praetForms[i]}${r}${sp}`;
    const pf = `${aux[i]}${r} ${part2}`;
    const k2 = specialK2
      ? `${specialK2[i]}${r}`
      : `${würde[i]}${r} ${inf}`;
    return {
      pronoun,
      praesens: pr,
      praeteritum: pt,
      perfekt: pf,
      konjunktiv2: k2,
    };
  });
}
