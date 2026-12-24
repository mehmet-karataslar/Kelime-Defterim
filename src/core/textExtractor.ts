import { Article, Word } from './types';
import { foldTurkishGerman } from './searchEngine';
import { detectArticleRule } from './germanGrammar';

export interface SampleText {
  id: string;
  title: string;
  category: string;
  text: string;
}

export const SAMPLE_GERMAN_TEXTS: SampleText[] = [
  {
    id: 'sample-landlord',
    title: 'Ev Sahibi / Depozito Mektubu',
    category: 'Kira',
    text: 'Sehr geehrte Damen und Herren, ich habe das Übergabeprotokoll geprüft. Der Mangel im Boden war schon beim Einzug vorhanden. Deshalb stimme ich dem Abzug von der Kaution nicht zu und bitte um eine Erstattung innerhalb von 14 Tagen.',
  },
  {
    id: 'sample-work',
    title: 'İş / Şantiye Mesajı',
    category: 'İş Yeri',
    text: 'Guten Morgen, die Lieferung hat leider eine Verzögerung. Die Heizung und die Wärmepumpe können wir erst morgen prüfen. Bitte geben Sie dem Kunden rechtzeitig Bescheid und schicken Sie mir eine kurze Bestätigung per E-Mail.',
  },
  {
    id: 'sample-health',
    title: 'Doktor / Krankenkasse Yazısı',
    category: 'Sağlık',
    text: 'Sehr geehrte Patientin, sehr geehrter Patient, Ihr Befund ist eingegangen. Bei anhaltenden Schmerzen empfehlen wir eine Überweisung zum Facharzt sowie eine Zweitmeinung. Bitte bringen Sie Ihren Ausweis und die Krankmeldung zum Termin mit.',
  },
];

const STOPWORDS = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'und', 'oder', 'aber', 'denn', 'doch', 'nicht', 'auch', 'noch', 'nur', 'schon', 'sehr',
  'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'mich', 'dich', 'sich', 'mir', 'dir', 'ihm', 'uns', 'euch',
  'mein', 'meine', 'meinen', 'meinem', 'meiner', 'dein', 'deine', 'sein', 'seine', 'ihr', 'ihre', 'ihrem', 'ihren',
  'ist', 'sind', 'war', 'waren', 'bin', 'bist', 'seid', 'wird', 'werden', 'wurde', 'habe', 'haben', 'hat', 'hatte',
  'kann', 'können', 'muss', 'müssen', 'will', 'wollen', 'soll', 'sollen', 'darf', 'dürfen', 'mag',
  'mit', 'bei', 'von', 'vom', 'aus', 'nach', 'seit', 'vor', 'für', 'über', 'unter', 'auf', 'zum', 'zur',
  'als', 'wie', 'was', 'wer', 'wo', 'wann', 'warum', 'dass', 'weil', 'wenn', 'ob', 'hier', 'dort', 'da',
  'alle', 'alles', 'dieser', 'diese', 'dieses', 'diesem', 'diesen', 'jeder', 'jede', 'jedes', 'kein', 'keine',
  'bitte', 'danke', 'guten', 'tag', 'morgen', 'abend', 'herr', 'frau', 'herrn', 'damen', 'herren', 'geehrte', 'geehrter',
  'zum', 'zur', 'beim', 'ins', 'ans', 'im', 'am', 'um', 'zu', 'in', 'an', 'etwas', 'mehr', 'viel', 'viele', 'mal',
]);

export interface UnknownToken {
  token: string;
  contextSentence: string;
  suggestedArticle: Article | null;
}

export interface TextExtractResult {
  knownUnlearned: Word[];
  knownLearned: Word[];
  unknown: UnknownToken[];
  totalTokens: number;
  masteryPct: number;
}

function stemCandidates(folded: string): string[] {
  const out = [folded];
  if (folded.endsWith('en') && folded.length > 4) out.push(folded.slice(0, -2), folded.slice(0, -1));
  else if (folded.endsWith('er') && folded.length > 4) out.push(folded.slice(0, -2));
  else if (folded.endsWith('es') && folded.length > 4) out.push(folded.slice(0, -2));
  else if (folded.endsWith('em') && folded.length > 4) out.push(folded.slice(0, -2));
  else if ((folded.endsWith('e') || folded.endsWith('n') || folded.endsWith('s') || folded.endsWith('t')) && folded.length > 3) {
    out.push(folded.slice(0, -1));
  }
  return out;
}

export function extractFromGermanText(text: string, words: Word[]): TextExtractResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { knownUnlearned: [], knownLearned: [], unknown: [], totalTokens: 0, masteryPct: 0 };
  }

  // Index words for fast exact/folded lookup
  const exactMap = new Map<string, Word>();
  for (const w of words) {
    const f = foldTurkishGerman(w.german.replace(/^(der|die|das|sich)\s+/i, '').trim());
    if (f && !exactMap.has(f)) exactMap.set(f, w);
  }

  const sentences = trimmed.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const seenTokens = new Set<string>();
  const seenKnownIds = new Set<string>();
  const knownUnlearned: Word[] = [];
  const knownLearned: Word[] = [];
  const unknown: UnknownToken[] = [];

  for (const sentence of sentences) {
    const rawTokens = sentence.match(/[A-Za-zÄÖÜäöüß]{3,}/g) ?? [];
    for (const tok of rawTokens) {
      const lower = tok.toLocaleLowerCase('de-DE');
      const folded = foldTurkishGerman(tok);
      if (STOPWORDS.has(lower) || seenTokens.has(folded)) continue;
      seenTokens.add(folded);

      let matched: Word | undefined;
      for (const cand of stemCandidates(folded)) {
        const hit = exactMap.get(cand);
        if (hit) {
          matched = hit;
          break;
        }
      }

      if (matched) {
        if (seenKnownIds.has(matched.id)) continue;
        seenKnownIds.add(matched.id);
        if (matched.srs.state === 'learned') {
          knownLearned.push(matched);
        } else {
          knownUnlearned.push(matched);
        }
      } else {
        const rule = detectArticleRule(tok);
        unknown.push({
          token: tok,
          contextSentence: sentence.slice(0, 180),
          suggestedArticle: /^[A-ZÄÖÜ]/.test(tok) ? (rule?.article ?? null) : null,
        });
      }
    }
  }

  const totalTokens = knownLearned.length + knownUnlearned.length + unknown.length;
  const masteryPct = totalTokens > 0 ? Math.round((knownLearned.length / totalTokens) * 100) : 0;

  return {
    knownUnlearned,
    knownLearned,
    unknown: unknown.slice(0, 60),
    totalTokens,
    masteryPct,
  };
}
