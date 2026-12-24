import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';

export type MediaAction = 'play' | 'pause' | 'toggle' | 'next' | 'prev' | 'stop';

interface PodcastMediaNative {
  startOrUpdate(opts: {
    title: string;
    subtitle: string;
    playing: boolean;
    canPrev: boolean;
    canNext: boolean;
  }): Promise<void>;
  stop(): Promise<void>;
  setKeepScreenOn(opts: { on: boolean }): Promise<void>;
  sleep(opts: { ms: number; id: string }): Promise<{ cancelled: boolean }>;
  cancelSleep(opts?: { id?: string }): Promise<void>;
  addListener(
    eventName: 'mediaAction',
    listenerFunc: (data: { action: MediaAction }) => void,
  ): Promise<PluginListenerHandle>;
}

const nativePlugin = Capacitor.isNativePlatform()
  ? registerPlugin<PodcastMediaNative>('PodcastMedia')
  : null;

let webWakeLock: WakeLockSentinel | null = null;
let sleepCounter = 0;

export async function startOrUpdateMedia(opts: {
  title: string;
  subtitle: string;
  playing: boolean;
  canPrev: boolean;
  canNext: boolean;
}): Promise<void> {
  if (nativePlugin) {
    try {
      await nativePlugin.startOrUpdate(opts);
    } catch {
      // ignore if OS restricts foreground start
    }
    return;
  }
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: opts.title,
        artist: opts.subtitle,
        album: 'Kelime Defterim',
      });
      navigator.mediaSession.playbackState = opts.playing ? 'playing' : 'paused';
    } catch {
      // ignore
    }
  }
}

export async function stopMedia(): Promise<void> {
  if (nativePlugin) {
    try {
      await nativePlugin.stop();
    } catch {
      // ignore
    }
    return;
  }
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = 'none';
    } catch {
      // ignore
    }
  }
}

export async function setKeepScreenOn(on: boolean): Promise<void> {
  if (nativePlugin) {
    try {
      await nativePlugin.setKeepScreenOn({ on });
    } catch {
      // ignore
    }
    return;
  }
  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
  try {
    if (on) {
      if (!webWakeLock) {
        webWakeLock = await navigator.wakeLock.request('screen');
        webWakeLock.addEventListener('release', () => {
          webWakeLock = null;
        });
      }
    } else if (webWakeLock) {
      await webWakeLock.release();
      webWakeLock = null;
    }
  } catch {
    // wakeLock may fail on insecure context or hidden tab
  }
}

export function podcastSleep(ms: number, signal?: AbortSignal): Promise<boolean> {
  if (ms <= 0 || signal?.aborted) return Promise.resolve(!signal?.aborted);
  if (nativePlugin) {
    const id = `slp_${++sleepCounter}_${Date.now()}`;
    return new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        signal?.removeEventListener('abort', onAbort);
        resolve(ok);
      };
      const onAbort = () => {
        void nativePlugin.cancelSleep({ id }).catch(() => {});
        done(false);
      };
      signal?.addEventListener('abort', onAbort, { once: true });
      nativePlugin
        .sleep({ ms: Math.round(ms), id })
        .then(() => done(!signal?.aborted))
        .catch(() => done(false));
    });
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      resolve(ok);
    };
    const onAbort = () => done(false);
    const timer = setTimeout(() => done(!signal?.aborted), ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function subscribeMediaActions(cb: (action: MediaAction) => void): () => void {
  if (nativePlugin) {
    let handle: PluginListenerHandle | null = null;
    let disposed = false;
    nativePlugin
      .addListener('mediaAction', (data) => {
        if (data?.action) cb(data.action);
      })
      .then((h) => {
        if (disposed) {
          void h.remove();
        } else {
          handle = h;
        }
      })
      .catch(() => {});
    return () => {
      disposed = true;
      if (handle) void handle.remove();
    };
  }

  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    const bindings: [MediaSessionAction, MediaAction][] = [
      ['play', 'play'],
      ['pause', 'pause'],
      ['nexttrack', 'next'],
      ['previoustrack', 'prev'],
      ['stop', 'stop'],
    ];
    for (const [msAction, mapped] of bindings) {
      try {
        navigator.mediaSession.setActionHandler(msAction, () => cb(mapped));
      } catch {
        // ignore unsupported
      }
    }
    return () => {
      for (const [msAction] of bindings) {
        try {
          navigator.mediaSession.setActionHandler(msAction, null);
        } catch {
          // ignore
        }
      }
    };
  }

  return () => {};
}
