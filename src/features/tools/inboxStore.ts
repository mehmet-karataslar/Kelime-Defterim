import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { uid } from '../../core/types';
import { toast } from '../../shared/toastStore';

export interface InboxItem {
  id: string;
  text: string;
  source: 'manual' | 'share' | 'extract';
  createdAt: number;
}

interface InboxState {
  items: InboxItem[];
  addItem: (text: string, source?: InboxItem['source']) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
}

export const useInboxStore = create<InboxState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (raw, source = 'manual') => {
        const text = raw.trim();
        if (!text) return;
        set((s) => {
          if (s.items.some((x) => x.text.toLowerCase() === text.toLowerCase())) {
            return s;
          }
          return {
            items: [{ id: uid(), text, source, createdAt: Date.now() }, ...s.items].slice(0, 120),
          };
        });
      },
      removeItem: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
      clearAll: () => set({ items: [] }),
    }),
    {
      name: 'kelime-defterim-inbox-v1',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

interface ShareInboxNative {
  consumePending(): Promise<{ items: string[] }>;
  addListener(
    eventName: 'sharedText',
    cb: (data: { text: string }) => void,
  ): Promise<PluginListenerHandle>;
}

const nativeShare = Capacitor.isNativePlatform()
  ? registerPlugin<ShareInboxNative>('ShareInbox')
  : null;

let initialized = false;

export function initShareInboxListener(): () => void {
  if (!nativeShare || initialized) return () => {};
  initialized = true;
  let handle: PluginListenerHandle | null = null;
  let disposed = false;

  nativeShare
    .consumePending()
    .then((res) => {
      const list = res?.items ?? [];
      if (list.length > 0) {
        list.forEach((txt) => useInboxStore.getState().addItem(txt, 'share'));
        toast(`${list.length} paylaşılan metin Hızlı Kutu'ya eklendi.`, 'ok');
      }
    })
    .catch(() => {});

  nativeShare
    .addListener('sharedText', (data) => {
      if (data?.text) {
        useInboxStore.getState().addItem(data.text, 'share');
        toast('Paylaşılan metin Hızlı Kutu\'ya eklendi.', 'ok');
      }
    })
    .then((h) => {
      if (disposed) void h.remove();
      else handle = h;
    })
    .catch(() => {});

  return () => {
    disposed = true;
    initialized = false;
    if (handle) void handle.remove();
  };
}
