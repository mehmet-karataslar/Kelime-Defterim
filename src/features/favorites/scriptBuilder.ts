import { Collection, MeaningLang, Word } from '../../core/types';
import { isStruggling } from '../../core/srs';
import { rescueQueue } from '../../core/smartMemory';
import { getDailyFocus } from '../../core/dailyFocus';
import { AudioStep, PodcastSettings } from './types';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function formatGermanHeadword(word: Word): string {
  return word.article ? `${word.article} ${word.german}` : word.german;
}

export function formatPrimaryMeaning(word: Word, meaningLang: MeaningLang): string {
  const first = word.senses[0];
  if (!first) return '';
  if (meaningLang === 'en' && first.en?.trim()) return first.en.trim();
  return first.tr.trim();
}

export function formatGrammarLine(word: Word): string {
  if (word.type === 'noun' && word.noun?.plural && !word.noun.noPlural) {
    const p = word.noun.plural.trim();
    return p.toLowerCase().startsWith('die ') ? `Plural: ${p}` : `Plural: die ${p}`;
  }
  if (word.type === 'verb' && word.verb?.partizip2) {
    const aux = word.verb.auxiliary === 'sein' ? 'ist' : 'hat';
    const parts = [`${aux} ${word.verb.partizip2}`];
    if (word.verb.praeteritum) parts.unshift(word.verb.praeteritum);
    return parts.join(', ');
  }
  return '';
}

export function sourceKeyOf(settings: Pick<PodcastSettings, 'source' | 'collectionId'>): string {
  return settings.source === 'collection'
    ? `collection:${settings.collectionId ?? 'none'}`
    : settings.source;
}

export function buildQueueWords(
  words: Word[],
  collections: Collection[],
  settings: Pick<PodcastSettings, 'source' | 'collectionId' | 'sort'>,
  shuffleSeed: number,
  now = Date.now(),
): Word[] {
  let pool: Word[] = [];
  const favs = words.filter((w) => w.favorite);

  switch (settings.source) {
    case 'favorites':
      pool = [...favs];
      break;
    case 'focus5':
      pool = getDailyFocus(words).words;
      break;
    case 'favHard':
      pool = favs.filter((w) => isStruggling(w) || w.stats.wrong > 0);
      break;
    case 'favRecent':
      pool = [...favs].sort((a, b) => b.createdAt - a.createdAt).slice(0, 30);
      break;
    case 'favRescue': {
      const ids = new Set(rescueQueue(favs, now, Math.max(50, favs.length)).map((w) => w.id));
      pool = favs.filter((w) => ids.has(w.id));
      break;
    }
    case 'rescue':
      pool = rescueQueue(words, now, 50);
      break;
    case 'collection': {
      const col = collections.find((c) => c.id === settings.collectionId);
      if (col) {
        const set = new Set(col.wordIds);
        pool = words.filter((w) => set.has(w.id));
      } else {
        pool = [...favs];
      }
      break;
    }
  }

  switch (settings.sort) {
    case 'recent':
      pool.sort((a, b) => b.createdAt - a.createdAt);
      break;
    case 'hardest':
      pool.sort((a, b) => b.stats.wrong - a.stats.wrong || b.srs.lapses - a.srs.lapses || b.createdAt - a.createdAt);
      break;
    case 'alpha':
      pool.sort((a, b) => a.german.localeCompare(b.german, 'de'));
      break;
    case 'shuffle': {
      const rand = seededRand(shuffleSeed || 1);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      break;
    }
  }

  return pool;
}

export function buildWordSteps(
  word: Word,
  settings: PodcastSettings,
  meaningLang: MeaningLang,
): AudioStep[] {
  const steps: AudioStep[] = [];
  const headword = formatGermanHeadword(word);
  const meaning = formatPrimaryMeaning(word, meaningLang);
  const grammar = settings.includeGrammar ? formatGrammarLine(word) : '';
  const thinkMs = Math.max(500, Math.round(settings.thinkPauseSec * 1000));
  const gapMs = Math.max(400, Math.round(settings.wordGapSec * 1000));
  const trLang: 'tr-TR' = 'tr-TR';

  const pushGermanWord = (alwaysDouble = false) => {
    steps.push({
      kind: 'word_de',
      text: headword,
      lang: 'de-DE',
      rate: settings.deRate,
      label: 'Almanca',
    });
    if (alwaysDouble || settings.repeatGerman) {
      steps.push({ kind: 'pause_short', pauseMs: 420, label: 'Duraklama' });
      steps.push({
        kind: 'word_de_slow',
        text: headword,
        lang: 'de-DE',
        rate: Math.max(0.65, settings.deRate - 0.14),
        label: 'Yavaş Tekrar',
      });
    }
    if (grammar) {
      steps.push({ kind: 'pause_short', pauseMs: 320, label: 'Duraklama' });
      steps.push({
        kind: 'grammar_de',
        text: grammar.replace('Plural: ', ''),
        lang: 'de-DE',
        rate: Math.max(0.7, settings.deRate - 0.05),
        label: word.type === 'noun' ? 'Çoğul' : 'Çekim',
      });
    }
  };

  const pushExamples = (maxCount: number, withTr: boolean) => {
    const count = Math.min(maxCount, word.examples.length);
    for (let i = 0; i < count; i++) {
      const ex = word.examples[i];
      if (!ex?.de?.trim()) continue;
      steps.push({ kind: 'pause_short', pauseMs: 650, label: 'Duraklama', exampleIdx: i });
      steps.push({
        kind: 'example_de',
        text: ex.de.trim(),
        lang: 'de-DE',
        rate: Math.max(0.72, settings.deRate - 0.03),
        exampleIdx: i,
        label: count > 1 ? `Örnek ${i + 1} (DE)` : 'Örnek (DE)',
      });
      if (withTr && ex.tr?.trim()) {
        steps.push({ kind: 'pause_short', pauseMs: 450, label: 'Duraklama', exampleIdx: i });
        steps.push({
          kind: 'example_tr',
          text: ex.tr.trim(),
          lang: trLang,
          rate: settings.trRate,
          exampleIdx: i,
          label: count > 1 ? `Örnek ${i + 1} (TR)` : 'Örnek (TR)',
        });
      }
    }
  };

  const pushMnemonic = () => {
    if (!settings.includeMnemonic) return;
    if (word.mnemonicAudio) {
      steps.push({ kind: 'pause_short', pauseMs: 420, label: 'Duraklama' });
      steps.push({
        kind: 'mnemonic_audio',
        dataUrl: word.mnemonicAudio,
        label: 'Sesli Not',
      });
    }
    if (word.mnemonic?.trim()) {
      steps.push({ kind: 'pause_short', pauseMs: 420, label: 'Duraklama' });
      steps.push({
        kind: 'mnemonic_tr',
        text: word.mnemonic.trim(),
        lang: trLang,
        rate: settings.trRate,
        label: 'Hafıza Çivisi',
      });
    }
  };

  if (settings.transitionChime) {
    steps.push({ kind: 'chime', pauseMs: 280, label: 'Geçiş' });
  }

  switch (settings.preset) {
    case 'activeRecall':
      pushGermanWord(false);
      steps.push({ kind: 'pause_think', pauseMs: thinkMs, label: 'Düşünme Süresi' });
      if (meaning) {
        steps.push({ kind: 'meaning_tr', text: meaning, lang: trLang, rate: settings.trRate, label: 'Anlam' });
      }
      pushMnemonic();
      if (settings.exampleCount > 0) pushExamples(settings.exampleCount, settings.includeExampleTr);
      break;

    case 'classic':
      pushGermanWord(false);
      steps.push({ kind: 'pause_short', pauseMs: 850, label: 'Duraklama' });
      if (meaning) {
        steps.push({ kind: 'meaning_tr', text: meaning, lang: trLang, rate: settings.trRate, label: 'Anlam' });
      }
      pushMnemonic();
      if (settings.exampleCount > 0) pushExamples(settings.exampleCount, settings.includeExampleTr);
      break;

    case 'reverse':
      if (meaning) {
        steps.push({ kind: 'meaning_tr', text: meaning, lang: trLang, rate: settings.trRate, label: 'Anlam' });
      }
      steps.push({ kind: 'pause_think', pauseMs: thinkMs, label: 'Hatırlama Süresi' });
      pushGermanWord(true);
      pushMnemonic();
      if (settings.exampleCount > 0) pushExamples(settings.exampleCount, settings.includeExampleTr);
      break;

    case 'quickScan':
      pushGermanWord(false);
      steps.push({ kind: 'pause_short', pauseMs: 650, label: 'Duraklama' });
      if (meaning) {
        steps.push({ kind: 'meaning_tr', text: meaning, lang: trLang, rate: settings.trRate, label: 'Anlam' });
      }
      break;

    case 'immersion':
      pushGermanWord(false);
      pushExamples(Math.max(1, settings.exampleCount === 0 ? 2 : settings.exampleCount), false);
      break;
  }

  steps.push({ kind: 'pause_word', pauseMs: gapMs, label: 'Sonraki kelimeye geçiliyor' });
  return steps;
}

export function estimateWordSeconds(word: Word, settings: PodcastSettings): number {
  let sec = 2.0; // base word DE
  if (settings.repeatGerman || settings.preset === 'reverse') sec += 2.0;
  if (settings.includeGrammar && formatGrammarLine(word)) sec += 1.6;
  if (settings.preset === 'activeRecall' || settings.preset === 'reverse') {
    sec += settings.thinkPauseSec;
  }
  if (settings.preset !== 'immersion') sec += 1.8; // meaning TR
  if (settings.preset !== 'quickScan') {
    const exCount = settings.preset === 'immersion'
      ? Math.max(1, settings.exampleCount === 0 ? 2 : settings.exampleCount)
      : settings.exampleCount;
    const actual = Math.min(exCount, word.examples.length);
    sec += actual * (settings.includeExampleTr && settings.preset !== 'immersion' ? 6.8 : 3.6);
  }
  if (settings.includeMnemonic && (word.mnemonic || word.mnemonicAudio)) sec += 3.0;
  sec += settings.wordGapSec;
  return sec / Math.max(0.75, (settings.deRate + settings.trRate) / 2);
}

export function estimateQueueSeconds(queue: Word[], settings: PodcastSettings): number {
  return Math.round(queue.reduce((acc, w) => acc + estimateWordSeconds(w, settings), 0));
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return rem >= 15 ? `~${m + 1} dk` : `~${m} dk`;
  const h = Math.floor(m / 60);
  const mh = m % 60;
  return `~${h} sa ${mh} dk`;
}
