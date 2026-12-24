import { X, Volume2, RotateCcw } from 'lucide-react';
import { useStore } from '../../core/store';
import { useMeaning } from '../../localization';
import { ArticleBadge } from '../../shared/ui';
import { usePodcastStore } from './podcastStore';
import { jumpToIndex } from './podcastEngine';

export default function QueueDrawer({ onClose }: { onClose: () => void }) {
  const words = useStore((s) => s.words);
  const meaning = useMeaning();
  const queueIds = usePodcastStore((s) => s.queueIds);
  const currentIndex = usePodcastStore((s) => s.currentIndex);
  const listenedIds = usePodcastStore((s) => s.listenedIds);
  const requeuedIds = usePodcastStore((s) => s.requeuedIds);

  const wordMap = new Map(words.map((w) => [w.id, w]));
  const listenedSet = new Set(listenedIds);
  const requeuedSet = new Set(requeuedIds);

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal-sheet queue-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <div className="modal-handle" />
        <div className="queue-sheet-head">
          <div>
            <div className="modal-title" style={{ marginBottom: 0 }}>Oynatma Kuyruğu</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>{queueIds.length} kelime · {currentIndex + 1}. sırada</div>
          </div>
          <button className="icon-btn sm ghost" onClick={onClose} aria-label="Kapat">
            <X size={16} />
          </button>
        </div>

        <div className="queue-list">
          {queueIds.map((id, idx) => {
            const w = wordMap.get(id);
            if (!w) return null;
            const isCurrent = idx === currentIndex;
            const isDone = idx < currentIndex || listenedSet.has(id);
            const isRequeued = requeuedSet.has(id) && idx > currentIndex;
            return (
              <button
                key={`${id}-${idx}`}
                className={`queue-row ${isCurrent ? 'current' : ''} ${isDone && !isCurrent ? 'done' : ''}`}
                onClick={() => {
                  jumpToIndex(idx);
                  onClose();
                }}
              >
                <span className="queue-idx">
                  {isCurrent ? <Volume2 size={14} /> : idx + 1}
                </span>
                <div className="queue-main">
                  <div className="queue-word-line">
                    <ArticleBadge article={w.article} />
                    <span className="queue-german">{w.german}</span>
                    {isRequeued ? (
                      <span className="queue-requeue-tag"><RotateCcw size={10} /> Tekrar</span>
                    ) : null}
                  </div>
                  <div className="queue-meaning">{meaning(w)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
