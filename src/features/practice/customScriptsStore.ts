import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { uid } from '../../core/types';

export interface ScriptLine {
  id: string;
  role: 'self' | 'other';
  de: string;
  tr: string;
}

export interface CustomScript {
  id: string;
  title: string;
  context: string;
  lines: ScriptLine[];
  updatedAt: number;
}

const STARTER_SCRIPTS: CustomScript[] = [
  {
    id: 'starter-salary',
    title: 'Maaş & Zam Görüşmesi',
    context: 'Şefle yıllık değerlendirme ve ücret artışı talebi',
    updatedAt: 1766500000000,
    lines: [
      { id: 'sl-1', role: 'self', de: 'Vielen Dank, dass Sie sich Zeit für das Gespräch nehmen.', tr: 'Görüşme için zaman ayırdığınız teşekkür ederim.' },
      { id: 'sl-2', role: 'self', de: 'Im letzten Jahr habe ich mehr Verantwortung übernommen und alle Projekte pünktlich abgeschlossen.', tr: 'Geçen yıl daha fazla sorumluluk aldım ve tüm projeleri zamanında tamamladım.' },
      { id: 'sl-3', role: 'other', de: 'Das stimmt, aber das Budget ist dieses Jahr leider knapp.', tr: 'Bu doğru ama bütçe bu yıl maalesef dar.' },
      { id: 'sl-4', role: 'self', de: 'Das verstehe ich. Deshalb schlage ich eine Anpassung ab nächstem Monat oder in zwei Schritten vor.', tr: 'Bunu anlıyorum. Bu yüzden gelecek aydan itibaren ya da iki adımda bir artış öneriyorum.' },
      { id: 'sl-5', role: 'self', de: 'Können wir das Ergebnis bitte kurz schriftlich festhalten?', tr: 'Sonucu lütfen kısaca yazılı kaydedebilir miyiz?' },
    ],
  },
  {
    id: 'starter-kita',
    title: 'Kita / Okul Öğretmen Görüşmesi',
    context: 'Çocuğun gelişimi ve günlük uyumu hakkında görüşme',
    updatedAt: 1766499000000,
    lines: [
      { id: 'sk-1', role: 'self', de: 'Guten Tag, wie fühlt sich mein Kind zurzeit in der Gruppe?', tr: 'İyi günler, çocuğum şu sıralar grupta kendini nasıl hissediyor?' },
      { id: 'sk-2', role: 'other', de: 'Insgesamt gut, nur beim Teilen braucht es manchmal etwas Unterstützung.', tr: 'Genel olarak iyi, sadece paylaşmada bazen biraz desteğe ihtiyacı oluyor.' },
      { id: 'sk-3', role: 'self', de: 'Danke für die offene Rückmeldung. Was können wir zu Hause konkret üben?', tr: 'Açık geri dönüş için teşekkürler. Evde somut olarak ne çalışabiliriz?' },
      { id: 'sk-4', role: 'self', de: 'Bitte geben Sie uns kurz Bescheid, wenn sich etwas verändert.', tr: 'Bir şey değişirse lütfen bize kısaca haber verin.' },
    ],
  },
];

interface CustomScriptsState {
  scripts: CustomScript[];
  createScript: (title: string, context: string) => string;
  updateScript: (id: string, patch: Partial<Pick<CustomScript, 'title' | 'context' | 'lines'>>) => void;
  deleteScript: (id: string) => void;
  addLine: (scriptId: string, line: Omit<ScriptLine, 'id'>) => void;
  deleteLine: (scriptId: string, lineId: string) => void;
}

export const useCustomScriptsStore = create<CustomScriptsState>()(
  persist(
    (set) => ({
      scripts: STARTER_SCRIPTS,
      createScript: (title, context) => {
        const id = uid();
        set((s) => ({
          scripts: [
            { id, title: title.trim() || 'Yeni Senaryo', context: context.trim(), lines: [], updatedAt: Date.now() },
            ...s.scripts,
          ],
        }));
        return id;
      },
      updateScript: (id, patch) =>
        set((s) => ({
          scripts: s.scripts.map((sc) =>
            sc.id === id ? { ...sc, ...patch, updatedAt: Date.now() } : sc,
          ),
        })),
      deleteScript: (id) =>
        set((s) => ({
          scripts: s.scripts.filter((sc) => sc.id !== id),
        })),
      addLine: (scriptId, line) =>
        set((s) => ({
          scripts: s.scripts.map((sc) =>
            sc.id === scriptId
              ? { ...sc, updatedAt: Date.now(), lines: [...sc.lines, { id: uid(), ...line }] }
              : sc,
          ),
        })),
      deleteLine: (scriptId, lineId) =>
        set((s) => ({
          scripts: s.scripts.map((sc) =>
            sc.id === scriptId
              ? { ...sc, updatedAt: Date.now(), lines: sc.lines.filter((l) => l.id !== lineId) }
              : sc,
          ),
        })),
    }),
    {
      name: 'kelime-defterim-scripts-v1',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
