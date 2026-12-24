import { useState } from 'react';
import {
  ChevronDown, Car, Presentation, ListMusic, X, Timer, Award, RotateCcw, Zap,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { Modal } from '../../shared/ui';
import { usePodcastStore } from './podcastStore';
import { setSleepTimerLive, startPodcast, stopPodcast } from './podcastEngine';
import SlideStage from './SlideStage';
import CarStage from './CarStage';
import QueueDrawer from './QueueDrawer';
import { SleepTimerMinutes } from './types';

const SLEEP_OPTIONS: SleepTimerMinutes[] = [0, 5, 10, 15, 30];

export default function PodcastPlayerOverlay() {
  const isOpen = usePodcastStore((s) => s.isOpen);
  const status = usePodcastStore((s) => s.status);
  const settings = usePodcastStore((s) => s.settings);
  const queueIds = usePodcastStore((s) => s.queueIds);
  const currentIndex = usePodcastStore((s) => s.currentIndex);
  const listenedIds = usePodcastStore((s) => s.listenedIds);
  const sleepEndsAt = usePodcastStore((s) => s.sleepEndsAt);
  const updateSettings = usePodcastStore((s) => s.updateSettings);
  const setOpen = usePodcastStore((s) => s.setOpen);
  const words = useStore((s) => s.words);
  const { push } = useNav();

  const [queueOpen, setQueueOpen] = useState(false);
  const [sleepOpen, setSleepOpen] = useState(false);

  if (!isOpen || status === 'idle') return null;

  const isCar = settings.viewMode === 'car';
  const currentWord = words.find((w) => w.id === queueIds[currentIndex]);
  const pct = queueIds.length > 0 ? Math.min(100, Math.round(((currentIndex + (status === 'completed' ? 1 : 0)) / queueIds.length) * 100)) : 0;
  const remainingMin = sleepEndsAt ? Math.max(1, Math.ceil((sleepEndsAt - Date.now()) / 60_000)) : 0;

  return (
    <div className={`podcast-overlay ${isCar ? 'car-mode' : 'slide-mode'}`}>
      {/* Top Bar */}
      <div className="podcast-topbar">
        <button
          className={`podcast-icon-btn ${isCar ? 'dark' : ''}`}
          onClick={() => setOpen(false)}
          aria-label="Küçült"
        >
          <ChevronDown size={22} />
        </button>

        <div className="podcast-mode-switch">
          <button
            className={!isCar ? 'active' : ''}
            onClick={() => updateSettings({ viewMode: 'slide' })}
          >
            <Presentation size={14} /> Slayt
          </button>
          <button
            className={isCar ? 'active' : ''}
            onClick={() => updateSettings({ viewMode: 'car' })}
          >
            <Car size={14} /> Araba
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button
            className={`podcast-icon-btn ${isCar ? 'dark' : ''} ${sleepEndsAt ? 'accent' : ''}`}
            onClick={() => setSleepOpen(true)}
            aria-label="Zamanlayıcı"
          >
            <Timer size={18} />
          </button>
          <button
            className={`podcast-icon-btn ${isCar ? 'dark' : ''}`}
            onClick={() => setQueueOpen(true)}
            aria-label="Kuyruk"
          >
            <ListMusic size={18} />
          </button>
          <button
            className={`podcast-icon-btn ${isCar ? 'dark' : ''}`}
            onClick={() => stopPodcast()}
            aria-label="Kapat"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Linear Progress */}
      <div className="podcast-progress-track">
        <div className="podcast-progress-fill" style={{ width: `${pct}%` }} />
      </div>
      {remainingMin > 0 ? (
        <div className="podcast-sleep-banner">
          <Timer size={12} /> Zamanlayıcı: ~{remainingMin} dk kaldı
        </div>
      ) : null}

      {/* Body */}
      <div className="podcast-body">
        {status === 'completed' ? (
          <div className="podcast-complete">
            <div className="podcast-complete-icon">
              <Award size={44} />
            </div>
            <h2>Tur Tamamlandı!</h2>
            <p>
              Bu oturumda <strong>{listenedIds.length}</strong> kelime dinledin.
              Şimdi kısa bir testle kalıcı hale getirebilir veya baştan dinleyebilirsin.
            </p>
            <div className="podcast-complete-actions">
              {listenedIds.length > 0 ? (
                <button
                  className="btn primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    const testIds = listenedIds.slice(0, 20);
                    setOpen(false);
                    push({ name: 'session', mode: 'meaning', wordIds: testIds });
                  }}
                >
                  <Zap size={17} /> Dinlediklerini Hızlı Test Et ({Math.min(20, listenedIds.length)})
                </button>
              ) : null}
              <button
                className="btn outline"
                style={{ width: '100%' }}
                onClick={() => startPodcast({ queueIds: queueIds.length > 0 ? queueIds : undefined, startIndex: 0 })}
              >
                <RotateCcw size={17} /> Baştan Başlat
              </button>
              <button
                className="btn ghost"
                style={{ width: '100%' }}
                onClick={() => stopPodcast()}
              >
                Oynatıcıyı Kapat
              </button>
            </div>
          </div>
        ) : currentWord ? (
          isCar ? <CarStage word={currentWord} /> : <SlideStage word={currentWord} />
        ) : null}
      </div>

      {queueOpen ? <QueueDrawer onClose={() => setQueueOpen(false)} /> : null}

      {sleepOpen ? (
        <Modal
          title="Uyku / Yolculuk Zamanlayıcısı"
          desc="Seçtiğin süre dolduğunda podcast yumuşakça duraklatılır."
          onClose={() => setSleepOpen(false)}
        >
          <div className="sleep-grid">
            {SLEEP_OPTIONS.map((m) => (
              <button
                key={m}
                className={`sleep-opt ${settings.sleepTimerMin === m ? 'active' : ''}`}
                onClick={() => {
                  setSleepTimerLive(m);
                  setSleepOpen(false);
                }}
              >
                {m === 0 ? 'Kapalı' : `${m} dk`}
              </button>
            ))}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
