import { Play, Pause, SkipForward, X, Headphones } from 'lucide-react';
import { useStore } from '../../core/store';
import { useMeaning } from '../../localization';
import { usePodcastStore } from './podcastStore';
import { nextWord, stopPodcast, togglePlayPause } from './podcastEngine';

export default function MiniPlayerBar() {
  const isOpen = usePodcastStore((s) => s.isOpen);
  const status = usePodcastStore((s) => s.status);
  const queueIds = usePodcastStore((s) => s.queueIds);
  const currentIndex = usePodcastStore((s) => s.currentIndex);
  const setOpen = usePodcastStore((s) => s.setOpen);
  const words = useStore((s) => s.words);
  const meaning = useMeaning();

  if (isOpen || status === 'idle') return null;

  const word = words.find((w) => w.id === queueIds[currentIndex]);
  if (!word) return null;

  const isPlaying = status === 'playing';
  const pct = queueIds.length > 0 ? Math.min(100, Math.round(((currentIndex + 1) / queueIds.length) * 100)) : 0;

  return (
    <div className="mini-player" role="region" aria-label="Podcast oynatıcı">
      <div className="mini-player-progress" style={{ width: `${pct}%` }} />
      <button className="mini-player-main" onClick={() => setOpen(true)}>
        <span className={`mini-player-icon ${isPlaying ? 'pulse' : ''}`}>
          <Headphones size={16} />
        </span>
        <div className="mini-player-text">
          <div className="mini-player-word">
            {word.article ? `${word.article} ` : ''}{word.german}
          </div>
          <div className="mini-player-sub">
            {currentIndex + 1}/{queueIds.length} · {meaning(word)}
          </div>
        </div>
      </button>
      <div className="mini-player-actions">
        <button className="icon-btn sm" onClick={togglePlayPause} aria-label={isPlaying ? 'Duraklat' : 'Oynat'}>
          {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        </button>
        <button className="icon-btn sm ghost" onClick={nextWord} aria-label="Sonraki">
          <SkipForward size={15} />
        </button>
        <button className="icon-btn sm ghost" onClick={stopPodcast} aria-label="Kapat">
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
