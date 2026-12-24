import { Capacitor, PluginListenerHandle } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { useStore } from '../../core/store';
import { translate } from '../../localization';
import { Settings, Word } from '../../core/types';
import { toast } from '../../shared/toastStore';

const isNative = Capacitor.isNativePlatform();
const INTERVAL_ID = 1001;
const TIME_ID_BASE = 2000;
const TEST_ID = 9990;
const OPEN_ID = 9991;
const QUIZ_FEEDBACK_ID = 9992;
const CHANNEL_ID = 'kelime-reminders';
const ARTICLE_ACTION_TYPE = 'ARTICLE_QUIZ';
const MEANING_ACTION_TYPE = 'MEANING_QUIZ';

let webTimers: ReturnType<typeof setTimeout>[] = [];
let actionTypesRegistered = false;
let quizListenerActive = false;

function pickWord(preferArticle = false): Word | null {
  const { words } = useStore.getState();
  if (words.length === 0) return null;
  const pool = preferArticle ? words.filter((w) => w.article) : words;
  const list = pool.length > 0 ? pool : words;
  return list[Math.floor(Math.random() * list.length)];
}

export interface BuiltNotification {
  title: string;
  body: string;
  actionTypeId?: string;
  extra?: Record<string, string>;
}

export function buildNotification(forceQuiz = false): BuiltNotification | null {
  const { settings, words } = useStore.getState();
  const isQuiz = forceQuiz || settings.notificationContent === 'quiz';
  const w = pickWord(isQuiz);
  if (!w) return null;

  const lang = settings.uiLang;
  const head = `${w.article ? w.article + ' ' : ''}${w.german}`;
  const meaning = settings.meaningLang === 'en' && w.senses[0]?.en ? w.senses[0].en : w.senses[0]?.tr ?? '';

  if (settings.notificationContent === 'word' && !forceQuiz) {
    return { title: 'Kelime Defterim', body: head };
  }

  if (isQuiz && w.article) {
    return {
      title: `Kelime Defterim · ${translate(lang, 'learn.whichArticle')}`,
      body: `___ ${w.german}${meaning ? ` (${meaning})` : ''}`,
      actionTypeId: ARTICLE_ACTION_TYPE,
      extra: {
        mode: 'article',
        wordId: w.id,
        correctAction: `art_${w.article}`,
        headword: head,
        meaning,
      },
    };
  }

  if (isQuiz) {
    const wrongCandidate = words.find((x) => x.id !== w.id && x.senses[0]?.tr && x.senses[0].tr !== meaning);
    const wrongMeaning = wrongCandidate
      ? (settings.meaningLang === 'en' && wrongCandidate.senses[0]?.en ? wrongCandidate.senses[0].en : wrongCandidate.senses[0].tr)
      : '—';
    const correctIsA = Math.random() >= 0.5;
    return {
      title: `Kelime Defterim · Anlamı nedir?`,
      body: `${head}\nA) ${correctIsA ? meaning : wrongMeaning}   ·   B) ${correctIsA ? wrongMeaning : meaning}`,
      actionTypeId: MEANING_ACTION_TYPE,
      extra: {
        mode: 'meaning',
        wordId: w.id,
        correctAction: correctIsA ? 'opt_a' : 'opt_b',
        headword: head,
        meaning,
      },
    };
  }

  const ex = w.examples[0] ? `\n${w.examples[0].de}` : '';
  return { title: `Kelime Defterim · ${head}`, body: `${meaning}${ex}` };
}

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function inQuietHours(s: Settings, d = new Date()): boolean {
  if (!s.quietHoursOn) return false;
  const now = d.getHours() * 60 + d.getMinutes();
  const start = minutesOf(s.quietStart);
  const end = minutesOf(s.quietEnd);
  if (start === end) return false;
  return start < end ? now >= start && now < end : now >= start || now < end;
}

async function nativeEnsurePermission(): Promise<boolean> {
  const perm = await LocalNotifications.checkPermissions();
  if (perm.display === 'granted') return true;
  const req = await LocalNotifications.requestPermissions();
  return req.display === 'granted';
}

async function ensureActionTypes(): Promise<void> {
  if (!isNative || actionTypesRegistered) return;
  try {
    await LocalNotifications.registerActionTypes({
      types: [
        {
          id: ARTICLE_ACTION_TYPE,
          actions: [
            { id: 'art_der', title: 'der' },
            { id: 'art_die', title: 'die' },
            { id: 'art_das', title: 'das' },
          ],
        },
        {
          id: MEANING_ACTION_TYPE,
          actions: [
            { id: 'opt_a', title: 'A Şıkkı' },
            { id: 'opt_b', title: 'B Şıkkı' },
          ],
        },
      ],
    });
    actionTypesRegistered = true;
  } catch {
    // ignore unsupported platform
  }
}

export function initNotificationQuizListener(): () => void {
  if (!isNative || quizListenerActive) return () => {};
  quizListenerActive = true;
  void ensureActionTypes();

  let handle: PluginListenerHandle | null = null;
  let disposed = false;

  LocalNotifications.addListener('localNotificationActionPerformed', (ev) => {
    const actionId = ev.actionId;
    const extra = (ev.notification?.extra ?? {}) as Record<string, string>;
    if (!extra.wordId || !extra.correctAction) return;
    if (!actionId.startsWith('art_') && !actionId.startsWith('opt_')) return;

    const correct = actionId === extra.correctAction;
    const mode = extra.mode === 'article' ? 'article' : 'meaning';
    useStore.getState().review(extra.wordId, correct ? 2 : 0, mode, correct);

    const feedbackTitle = correct ? 'Doğru! ✓' : 'Yanlış ✗';
    const feedbackBody = `${extra.headword}${extra.meaning ? ` — ${extra.meaning}` : ''}`;
    toast(`${feedbackTitle} ${feedbackBody}`, correct ? 'ok' : 'err');

    void LocalNotifications.schedule({
      notifications: [
        {
          id: QUIZ_FEEDBACK_ID,
          title: `Kelime Defterim · ${feedbackTitle}`,
          body: feedbackBody,
          channelId: CHANNEL_ID,
          smallIcon: 'ic_launcher',
          iconColor: correct ? '#059669' : '#E11D48',
        },
      ],
    }).catch(() => {});
  })
    .then((h) => {
      if (disposed) void h.remove();
      else handle = h;
    })
    .catch(() => {});

  return () => {
    disposed = true;
    quizListenerActive = false;
    if (handle) void handle.remove();
  };
}

async function nativeSchedule(
  items: (BuiltNotification & { id: number; schedule?: object })[],
): Promise<void> {
  await ensureActionTypes();
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID, name: 'Kelime Defterim', description: 'Kelime hatırlatmaları',
      importance: 4, vibration: true, lights: true, lightColor: '#4338CA',
    });
  } catch { /* channel already exists or unsupported */ }
  const base = items.map((it) => ({
    id: it.id,
    title: it.title,
    body: it.body,
    channelId: CHANNEL_ID,
    smallIcon: 'ic_launcher',
    iconColor: '#4338CA',
    ...(it.actionTypeId ? { actionTypeId: it.actionTypeId } : {}),
    ...(it.extra ? { extra: it.extra } : {}),
    schedule: it.schedule ? { allowWhileIdle: true, ...it.schedule } : undefined,
  }));
  try {
    await LocalNotifications.schedule({ notifications: base });
  } catch {
    await LocalNotifications.schedule({
      notifications: base.map((n) => ({
        ...n,
        schedule: n.schedule ? { ...n.schedule, allowWhileIdle: false } : undefined,
      })),
    });
  }
}

async function nativeCancelAll(): Promise<void> {
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
  } catch { /* nothing pending */ }
}

export async function sendTestNotification(): Promise<boolean> {
  const n = buildNotification(false);
  if (!n) return false;
  if (isNative) {
    if (!(await nativeEnsurePermission())) return false;
    await nativeSchedule([{ id: TEST_ID, ...n }]);
    return true;
  }
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'default') await Notification.requestPermission();
  if (Notification.permission !== 'granted') return false;
  new Notification(n.title, { body: n.body, icon: '/icon.png', tag: 'kelime-defterim-test' });
  return true;
}

export async function sendInteractiveQuizNotification(): Promise<boolean> {
  const n = buildNotification(true);
  if (!n) return false;
  if (isNative) {
    if (!(await nativeEnsurePermission())) return false;
    await nativeSchedule([{ id: TEST_ID + 5, ...n }]);
    return true;
  }
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'default') await Notification.requestPermission();
  if (Notification.permission !== 'granted') return false;
  new Notification(n.title, { body: n.body, icon: '/icon.png', tag: 'kelime-defterim-quiz' });
  return true;
}

export async function notifyOnOpen(): Promise<void> {
  const { settings } = useStore.getState();
  if (!settings.notificationsOn || !settings.notifyOnOpen || inQuietHours(settings)) return;
  const n = buildNotification(false);
  if (!n) return;
  if (isNative) {
    if (!(await nativeEnsurePermission())) return;
    await nativeSchedule([{ id: OPEN_ID, ...n }]);
    return;
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(n.title, { body: n.body, icon: '/icon.png', tag: 'kelime-defterim-open' });
  }
}

function clearWebTimers(): void {
  webTimers.forEach(clearTimeout);
  webTimers = [];
}

function webFire(tag: string): void {
  const { settings } = useStore.getState();
  if (!settings.notificationsOn || inQuietHours(settings)) return;
  const n = buildNotification(false);
  if (n) new Notification(n.title, { body: n.body, icon: '/icon.png', tag });
}

function scheduleWebDaily(hhmm: string): void {
  const [h, m] = hhmm.split(':').map(Number);
  const next = new Date();
  next.setHours(h || 0, m || 0, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  const id = setTimeout(() => {
    webFire(`kelime-defterim-time-${hhmm}`);
    scheduleWebDaily(hhmm);
  }, next.getTime() - Date.now());
  webTimers.push(id);
}

export async function syncNotificationSchedule(): Promise<void> {
  clearWebTimers();
  const { settings } = useStore.getState();

  if (isNative) {
    await nativeCancelAll();
    if (!settings.notificationsOn || !(await nativeEnsurePermission())) return;
    const items: (BuiltNotification & { id: number; schedule?: object })[] = [];
    const interval = Math.max(1, Math.round(settings.notificationInterval));
    const nInt = buildNotification(false);
    if (nInt) {
      items.push({
        id: INTERVAL_ID, ...nInt,
        schedule: { every: 'minute', count: interval, repeats: true },
      });
    }
    if (settings.notificationTimesOn) {
      settings.notificationTimes.forEach((hhmm, i) => {
        const n = buildNotification(false);
        if (!n) return;
        const [h, m] = hhmm.split(':').map(Number);
        items.push({
          id: TIME_ID_BASE + i, ...n,
          schedule: { on: { hour: h || 0, minute: m || 0 }, repeats: true },
        });
      });
    }
    if (items.length > 0) await nativeSchedule(items);
    return;
  }

  if (!settings.notificationsOn || !('Notification' in window) || Notification.permission !== 'granted') return;
  const ms = Math.max(1, settings.notificationInterval) * 60_000;
  const id = setInterval(() => webFire('kelime-defterim-reminder'), ms);
  webTimers.push(id as unknown as ReturnType<typeof setTimeout>);
  if (settings.notificationTimesOn) settings.notificationTimes.forEach(scheduleWebDaily);
}

export async function enableNotifications(): Promise<boolean> {
  if (isNative) return nativeEnsurePermission();
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'default') await Notification.requestPermission();
  return Notification.permission === 'granted';
}
