import { Play, Pause, SkipBack, SkipForward, RotateCcw, CheckCircle2, Volume2 } from 'lucide-react';
import { Word } from '../../core/types';
import { useMeaning } from '../../localization';
import { useStore } from '../../core/store';
import { usePodcastStore } from './podcastStore';
import {
  markLearnedAndRemoveFromFavorites,
  nextWord,
  prevWord,
  repeatCurrentAndRequeue,
  togglePlayPause,
} from './podcastEngine';

export default function CarStage({ word }: { word: Word }) {
  const meaning = useMeaning();
  const articleColors = useStore((s) => s.settings.articleColors);
  const status = usePodcastStore((s) => s.status);
  const settings = usePodcastStore((s) => s.settings);
  const currentIndex = usePodcastStore((s) => s.currentIndex);
  const queueIds = usePodcastStore((s) => s.queueIds);
  const activeStep = usePodcastStore((s) => s.activeStep);
  const activeStepLabel = usePodcastStore((s) => s.activeStepLabel);
  const thinkRemainingMs = usePodcastStore((s) => s.thinkRemainingMs);
  const thinkTotalMs = usePodcastStore((s) => s.thinkTotalMs);

  const isPlaying = status === 'playing';
  const accent = word.article ? articleColors[word.article] : '#6366f1';
  const showMeaning =
    settings.preset !== 'immersion'
    && (settings.preset === 'reverse'
      || activeStep === 'meaning_tr'
      || activeStep === 'example_de'
      || activeStep === 'example_tr'
      || activeStep === 'mnemonic_tr'
      || activeStep === 'pause_word'
      || status === 'paused');
  const thinking = activeStep === 'pause_think' && thinkTotalMs > 0;
  const thinkPct = thinking ? Math.max(0, Math.min(100, (thinkRemainingMs / thinkTotalMs) * 100)) : 0;

  return (
    <div className="car-stage">
      <div className="car-status-row">
        <span className="car-badge">
          <Volume2 size={14} /> {activeStepLabel || (isPlaying ? 'Araba Modu Aktif' : 'Duraklatıldı')}
        </span>
        <span className="car-count">{currentIndex + 1} / {queueIds.length}</span>
      </div>

      <div className="car-display" style={{ borderColor: accent }}>
        {word.article ? (
          <div className="car-article" style={{ background: accent }}>
            {word.article}
          </div>
        ) : null}
        <div className="car-word">{word.german}</div>

        {thinking ? (
          <div className="car-think-bar">
            <div className="car-think-fill" style={{ width: `${thinkPct}%` }} />
          </div>
        ) : null}

        {showMeaning ? (
          <div className="car-meaning">{meaning(word)}</div>
        ) : settings.preset !== 'immersion' ? (
          <div className="car-meaning-wait">Anlamı düşün…</div>
        ) : null}

        {word.examples[0] && settings.preset !== 'quickScan' && settings.exampleCount > 0 ? (
          <div className="car-example">{word.examples[0].de}</div>
        ) : null}
      </div>

      {/* Oversized thumb-safe controls */}
      <div className="car-controls">
        <button className="car-ctrl-btn" onClick={prevWord} disabled={currentIndex === 0} aria-label="Önceki">
          <SkipBack size={30} />
          <span>Önceki</span>
        </button>
        <button className="car-ctrl-btn primary" onClick={togglePlayPause} aria-label={isPlaying ? 'Duraklat' : 'Oynat'}>
          {isPlaying ? <Pause size={38} fill="currentColor" /> : <Play size={38} fill="currentColor" style={{ marginLeft: 4 }} />}
          <span>{isPlaying ? 'Duraklat' : 'Oynat'}</span>
        </button>
        <button className="car-ctrl-btn" onClick={nextWord} aria-label="Sonraki">
          <SkipForward size={30} />
          <span>Sonraki</span>
        </button>
      </div>

      <div className="car-bottom-actions">
        <button className="car-big-action repeat" onClick={repeatCurrentAndRequeue}>
          <RotateCcw size={22} />
          <span>Tekrarla</span>
        </button>
        <button className="car-big-action learned" onClick={markLearnedAndRemoveFromFavorites}>
          <CheckCircle2 size={22} />
          <span>Öğrendim</span>
        </button>
      </div>
    </div>
  );
}
