import {
  Play, Pause, SkipBack, SkipForward, RotateCcw, CheckCircle2, Volume2, Brain, Sparkles,
} from 'lucide-react';
import { Word } from '../../core/types';
import { ArticleBadge } from '../../shared/ui';
import { useMeaning } from '../../localization';
import { formatGrammarLine, formatPrimaryMeaning } from './scriptBuilder';
import { usePodcastStore } from './podcastStore';
import {
  markLearnedAndRemoveFromFavorites,
  nextWord,
  prevWord,
  repeatCurrentAndRequeue,
  switchPresetLive,
  togglePlayPause,
} from './podcastEngine';
import { PODCAST_PRESETS } from './types';

export default function SlideStage({ word }: { word: Word }) {
  const meaning = useMeaning();
  const status = usePodcastStore((s) => s.status);
  const settings = usePodcastStore((s) => s.settings);
  const currentIndex = usePodcastStore((s) => s.currentIndex);
  const queueIds = usePodcastStore((s) => s.queueIds);
  const activeStep = usePodcastStore((s) => s.activeStep);
  const activeStepLabel = usePodcastStore((s) => s.activeStepLabel);
  const activeExampleIdx = usePodcastStore((s) => s.activeExampleIdx);
  const revealedMeaning = usePodcastStore((s) => s.revealedMeaning);
  const revealedExample = usePodcastStore((s) => s.revealedExample);
  const thinkRemainingMs = usePodcastStore((s) => s.thinkRemainingMs);
  const thinkTotalMs = usePodcastStore((s) => s.thinkTotalMs);

  const isPlaying = status === 'playing';
  const grammar = formatGrammarLine(word);
  const showMeaningNow =
    revealedMeaning
    || settings.preset === 'classic'
    || settings.preset === 'quickScan'
    || settings.preset === 'reverse'
    || status === 'paused';
  const showWordNow =
    settings.preset !== 'reverse'
    || activeStep === 'word_de'
    || activeStep === 'word_de_slow'
    || activeStep === 'grammar_de'
    || activeStep === 'example_de'
    || activeStep === 'example_tr'
    || activeStep === 'pause_word'
    || revealedExample
    || status === 'paused';
  const isGermanSpeaking =
    activeStep === 'word_de' || activeStep === 'word_de_slow' || activeStep === 'grammar_de';
  const isMeaningSpeaking = activeStep === 'meaning_tr';
  const isMnemonicSpeaking = activeStep === 'mnemonic_tr' || activeStep === 'mnemonic_audio';
  const thinking = activeStep === 'pause_think' && thinkTotalMs > 0;
  const thinkPct = thinking ? Math.max(0, Math.min(100, (thinkRemainingMs / thinkTotalMs) * 100)) : 0;
  const exampleCount =
    settings.preset === 'quickScan'
      ? 0
      : settings.preset === 'immersion'
        ? Math.max(1, settings.exampleCount === 0 ? 2 : settings.exampleCount)
        : settings.exampleCount;
  const examples = word.examples.slice(0, exampleCount);

  return (
    <div className="slide-stage">
      {/* Live Preset Strip */}
      <div className="live-preset-strip">
        {PODCAST_PRESETS.map((p) => (
          <button
            key={p.id}
            className={`live-preset-pill ${settings.preset === p.id ? 'active' : ''}`}
            onClick={() => switchPresetLive(p.id)}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* Center Slide Card */}
      <div className="slide-card">
        <div className="slide-phase-row">
          <span className={`slide-phase-pill ${activeStep === 'pause_think' ? 'think' : isPlaying ? 'live' : ''}`}>
            {isPlaying ? <Volume2 size={13} /> : <Pause size={13} />}
            {activeStepLabel || (isPlaying ? 'Okunuyor' : 'Duraklatıldı')}
          </span>
          <span className="slide-counter">
            {currentIndex + 1} / {queueIds.length}
          </span>
        </div>

        {/* Thinking Countdown Bar */}
        {thinking ? (
          <div className="think-bar-wrap">
            <div className="think-bar-fill" style={{ width: `${thinkPct}%` }} />
            <span className="think-bar-label">
              <Sparkles size={12} /> {(thinkRemainingMs / 1000).toFixed(1)} sn düşün…
            </span>
          </div>
        ) : null}

        {/* German Headword */}
        <div className={`slide-word-block ${isGermanSpeaking ? 'speaking' : ''} ${showWordNow ? 'revealed' : 'masked'}`}>
          {showWordNow ? (
            <>
              <div className="slide-word-row">
                <ArticleBadge article={word.article} solid lg />
                <span className="slide-word-text">{word.german}</span>
              </div>
              {grammar ? <div className="slide-grammar">{grammar}</div> : null}
              {word.level ? <span className="level-chip" style={{ marginTop: '0.35rem', display: 'inline-block' }}>{word.level}</span> : null}
            </>
          ) : (
            <div className="slide-masked-box">
              <span className="slide-masked-label">Almancasını hatırla…</span>
              <span className="slide-masked-sub">({word.type === 'noun' ? 'İsim — artikeliyle!' : word.type === 'verb' ? 'Fiil' : 'Kelime'})</span>
            </div>
          )}
        </div>

        {/* Meaning */}
        {settings.preset !== 'immersion' ? (
          <div className={`slide-meaning-block ${isMeaningSpeaking ? 'speaking' : ''} ${showMeaningNow ? 'revealed' : 'hidden-soft'}`}>
            <div className="slide-block-label">Anlam</div>
            <div className="slide-meaning-text">
              {showMeaningNow ? (meaning(word) || formatPrimaryMeaning(word, 'tr')) : '•••'}
            </div>
          </div>
        ) : null}

        {/* Mnemonic */}
        {settings.includeMnemonic && (word.mnemonic || word.mnemonicAudio) && showMeaningNow ? (
          <div className={`slide-mnemonic ${isMnemonicSpeaking ? 'speaking' : ''}`}>
            <Brain size={14} />
            <span>{word.mnemonic || 'Kayıtlı sesli hafıza çivisi'}</span>
          </div>
        ) : null}

        {/* Examples (karaoke highlight) */}
        {examples.length > 0 ? (
          <div className="slide-examples">
            {examples.map((ex, i) => {
              const isExDeActive = activeStep === 'example_de' && activeExampleIdx === i;
              const isExTrActive = activeStep === 'example_tr' && activeExampleIdx === i;
              const showEx = revealedExample || status === 'paused' || activeExampleIdx >= i;
              return (
                <div key={ex.id} className={`karaoke-card ${showEx ? 'shown' : 'dim'}`}>
                  <div className={`karaoke-line de ${isExDeActive ? 'active' : ''}`}>
                    {ex.de}
                  </div>
                  {settings.includeExampleTr && settings.preset !== 'immersion' && ex.tr ? (
                    <div className={`karaoke-line tr ${isExTrActive ? 'active' : ''}`}>
                      {ex.tr}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Transport Controls */}
      <div className="slide-controls">
        <div className="slide-transport">
          <button
            className="transport-btn"
            onClick={prevWord}
            disabled={currentIndex === 0}
            aria-label="Önceki kelime"
          >
            <SkipBack size={22} />
          </button>
          <button
            className="transport-btn main"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Duraklat' : 'Oynat'}
          >
            {isPlaying ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" style={{ marginLeft: 3 }} />}
          </button>
          <button
            className="transport-btn"
            onClick={nextWord}
            aria-label="Sonraki kelime"
          >
            <SkipForward size={22} />
          </button>
        </div>

        <div className="slide-quick-actions">
          <button className="slide-action-btn repeat" onClick={repeatCurrentAndRequeue}>
            <RotateCcw size={17} />
            <span>Tekrarla (+Sona)</span>
          </button>
          <button className="slide-action-btn learned" onClick={markLearnedAndRemoveFromFavorites}>
            <CheckCircle2 size={17} />
            <span>Öğrendim</span>
          </button>
        </div>
      </div>
    </div>
  );
}
