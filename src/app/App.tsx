import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { Home, Heart, Search, BookOpen, GraduationCap, FolderOpen } from 'lucide-react';
import { useStore } from '../core/store';
import { useNav, NavTab, Route } from './navigation';
import { useI18n } from '../localization';
import { ToastHost } from '../shared/ui';
import HomeScreen from '../features/home/HomeScreen';
import VocabularyScreen from '../features/vocabulary/VocabularyScreen';
import FavoritesScreen from '../features/favorites/FavoritesScreen';
import PodcastPlayerOverlay from '../features/favorites/PodcastPlayerOverlay';
import MiniPlayerBar from '../features/favorites/MiniPlayerBar';
import SearchScreen from '../features/search/SearchScreen';
import WordEditorScreen from '../features/vocabulary/WordEditorScreen';
import WordDetailScreen from '../features/vocabulary/WordDetailScreen';
import LearnScreen from '../features/learning/LearnScreen';
import SessionSetupScreen from '../features/learning/SessionSetupScreen';
import SessionScreen from '../features/learning/SessionScreen';
import StatsScreen from '../features/statistics/StatsScreen';
import SettingsScreen from '../features/settings/SettingsScreen';
import { CollectionsScreen, CollectionDetailScreen } from '../features/collections/CollectionsScreen';
import DoctorDialoguesScreen from '../features/practice/DoctorDialoguesScreen';
import OfficialCommsScreen from '../features/practice/OfficialCommsScreen';
import U9PrepScreen from '../features/practice/U9PrepScreen';
import WritingReviewScreen from '../features/practice/WritingReviewScreen';
import MicroSprintScreen from '../features/learning/MicroSprintScreen';
import ConfusionPairsScreen from '../features/learning/ConfusionPairsScreen';
import ArticleSwipeScreen from '../features/learning/ArticleSwipeScreen';
import SatzbauScreen from '../features/learning/SatzbauScreen';
import VerbDuelScreen from '../features/learning/VerbDuelScreen';
import PrepTrainerScreen from '../features/learning/PrepTrainerScreen';
import ShadowingScreen from '../features/practice/ShadowingScreen';
import RoleplayScreen from '../features/practice/RoleplayScreen';
import WordFamilyScreen from '../features/vocabulary/WordFamilyScreen';
import MicroJournalScreen from '../features/practice/MicroJournalScreen';
import DebateDefenseScreen from '../features/practice/DebateDefenseScreen';
import CheatSheetsScreen from '../features/practice/CheatSheetsScreen';
import CustomScriptsScreen from '../features/practice/CustomScriptsScreen';
import SmartExtractScreen from '../features/tools/SmartExtractScreen';
import QuickInboxScreen from '../features/tools/QuickInboxScreen';
import GrammarCheatScreen from '../features/tools/GrammarCheatScreen';
import BlindSpotScreen from '../features/tools/BlindSpotScreen';
import ClozeListeningScreen from '../features/learning/ClozeListeningScreen';
import { initShareInboxListener } from '../features/tools/inboxStore';
import { initNotificationQuizListener } from '../features/notifications/service';
import Onboarding from '../features/onboarding/Onboarding';
import { syncNotificationSchedule, notifyOnOpen } from '../features/notifications/service';
import { syncWidgetSnapshot } from '../features/widgets/service';
import { ensureBuiltInPackLoaded } from '../core/builtInPack';

function RouteView({ route }: { route: Route }) {
  switch (route.name) {
    case 'collections': return <CollectionsScreen />;
    case 'collectionDetail': return <CollectionDetailScreen id={route.id} />;
    case 'wordDetail': return <WordDetailScreen id={route.id} />;
    case 'wordEditor': return <WordEditorScreen id={route.id} prefillGerman={route.prefillGerman} />;
    case 'sessionSetup': return <SessionSetupScreen mode={route.mode} collectionId={route.collectionId} />;
    case 'session': return <SessionScreen mode={route.mode} wordIds={route.wordIds} collectionId={route.collectionId} level={route.level} />;
    case 'doctorDialogues': return <DoctorDialoguesScreen />;
    case 'officialComms': return <OfficialCommsScreen />;
    case 'u9Prep': return <U9PrepScreen />;
    case 'writingReview': return <WritingReviewScreen promptTitle={route.promptTitle} promptDesc={route.promptDesc} targetLevel={route.targetLevel} formal={route.formal} />;
    case 'microSprint': return <MicroSprintScreen />;
    case 'confusionPairs': return <ConfusionPairsScreen />;
    case 'articleSwipe': return <ArticleSwipeScreen />;
    case 'satzbau': return <SatzbauScreen />;
    case 'verbDuel': return <VerbDuelScreen />;
    case 'prepTrainer': return <PrepTrainerScreen />;
    case 'shadowing': return <ShadowingScreen />;
    case 'roleplay': return <RoleplayScreen />;
    case 'wordFamily': return <WordFamilyScreen wordId={route.wordId} />;
    case 'microJournal': return <MicroJournalScreen />;
    case 'debateDefense': return <DebateDefenseScreen />;
    case 'smartExtract': return <SmartExtractScreen initialText={route.initialText} />;
    case 'cheatSheets': return <CheatSheetsScreen />;
    case 'customScripts': return <CustomScriptsScreen />;
    case 'grammarCheat': return <GrammarCheatScreen />;
    case 'blindSpots': return <BlindSpotScreen />;
    case 'quickInbox': return <QuickInboxScreen />;
    case 'clozeListening': return <ClozeListeningScreen />;
  }
}

const NAV_TABS: NavTab[] = ['home', 'words', 'search', 'collections', 'favorites', 'learn'];

const TAB_ICONS: Record<NavTab, typeof Home> = {
  home: Home,
  words: BookOpen,
  search: Search,
  collections: FolderOpen,
  favorites: Heart,
  learn: GraduationCap,
};

let openNotified = false;

export default function App() {
  const { t } = useI18n();
  const settings = useStore((s) => s.settings);
  const tab = useNav((s) => s.tab);
  const stack = useNav((s) => s.stack);
  const setTab = useNav((s) => s.setTab);
  const back = useNav((s) => s.back);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      document.documentElement.classList.add('is-native');
    }
  }, []);

  useEffect(() => {
    const runPack = () => {
      void ensureBuiltInPackLoaded();
    };
    if (useStore.persist.hasHydrated()) {
      runPack();
    } else {
      return useStore.persist.onFinishHydration(runPack);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings.theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', settings.palette);
    root.setAttribute('data-density', settings.density);
    root.setAttribute('data-reduce-motion', String(settings.reduceMotion));
    root.style.setProperty('--fs', String(settings.fontScale));
    root.style.setProperty('--der', settings.articleColors.der);
    root.style.setProperty('--die', settings.articleColors.die);
    root.style.setProperty('--das', settings.articleColors.das);
    root.lang = settings.uiLang;
  }, [settings.palette, settings.density, settings.reduceMotion, settings.fontScale, settings.articleColors, settings.uiLang]);

  useEffect(() => {
    void syncNotificationSchedule();
  }, [settings.notificationsOn, settings.notificationInterval, settings.notificationContent,
      settings.notificationTimesOn, settings.notificationTimes, settings.quietHoursOn,
      settings.quietStart, settings.quietEnd]);

  useEffect(() => {
    const cleanShare = initShareInboxListener();
    const cleanQuiz = initNotificationQuizListener();
    return () => {
      cleanShare();
      cleanQuiz();
    };
  }, []);

  useEffect(() => {
    if (settings.onboarded && !openNotified) {
      openNotified = true;
      void notifyOnOpen();
    }
  }, [settings.onboarded]);

  const words = useStore((s) => s.words);
  const reviewCount = useStore((s) => s.reviewLogs.length);
  useEffect(() => {
    const id = setTimeout(() => void syncWidgetSnapshot(), 400);
    return () => clearTimeout(id);
  }, [settings.widgets, words, reviewCount, settings.meaningLang, settings.dailyGoal]);

  useEffect(() => {
    const h = (e: PopStateEvent) => {
      if (useNav.getState().stack.length > 0) {
        e.preventDefault();
        back();
        history.pushState(null, '', location.href);
      }
    };
    history.pushState(null, '', location.href);
    window.addEventListener('popstate', h);
    return () => window.removeEventListener('popstate', h);
  }, [back]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, stack.length]);

  if (!settings.onboarded) {
    return (
      <div className="app-frame">
        <Onboarding />
        <ToastHost />
      </div>
    );
  }

  const top = stack[stack.length - 1];
  const fullscreen =
    top?.name === 'session'
    || top?.name === 'wordEditor'
    || top?.name === 'microSprint'
    || top?.name === 'articleSwipe'
    || top?.name === 'satzbau'
    || top?.name === 'verbDuel'
    || top?.name === 'prepTrainer'
    || top?.name === 'clozeListening';

  const tabScreen =
    tab === 'home' ? <HomeScreen /> :
    tab === 'words' ? <VocabularyScreen /> :
    tab === 'search' ? <SearchScreen /> :
    tab === 'collections' ? <CollectionsScreen asTab /> :
    tab === 'favorites' ? <FavoritesScreen /> :
    tab === 'learn' ? <LearnScreen /> :
    tab === 'stats' ? <StatsScreen /> :
    <SettingsScreen />;

  return (
    <div className="app-frame">
      {top ? <RouteView route={top} key={`${top.name}-${stack.length}`} /> : tabScreen}
      {!fullscreen ? <MiniPlayerBar /> : null}
      {!fullscreen ? (
        <nav className="bottomnav">
          {NAV_TABS.map((tb) => {
            const Icon = TAB_ICONS[tb];
            const active = tab === tb && !top;
            const isCenter = tb === 'search';
            return (
              <button
                key={tb}
                className={`nav-item ${isCenter ? 'nav-center' : ''} ${active ? 'active' : ''}`}
                onClick={() => setTab(tb)}
                aria-label={t(`tabs.${tb}`)}
              >
                {isCenter ? (
                  <span className="nav-center-fab">
                    <Icon size={21} strokeWidth={active ? 2.5 : 2.2} />
                  </span>
                ) : (
                  <Icon size={21} strokeWidth={active ? 2.4 : 2} />
                )}
                <span>{t(`tabs.${tb}`)}</span>
              </button>
            );
          })}
        </nav>
      ) : null}
      <PodcastPlayerOverlay />
      <ToastHost />
    </div>
  );
}