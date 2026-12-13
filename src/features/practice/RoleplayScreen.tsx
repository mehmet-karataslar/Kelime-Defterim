import { useMemo, useState } from 'react';
import {
  MessageSquare, Volume2, Eye, EyeOff, ChevronRight, Award, RotateCcw, CheckCircle2,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS, RoleplayOption, RoleplayScenario } from '../../data/roleplayScenarios';
import { useNav } from '../../app/navigation';
import { useStore } from '../../core/store';
import { useI18n } from '../../localization';
import { uid } from '../../core/types';
import { playTone, speakGerman } from '../../core/audio';
import { TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

interface ChatHistoryEntry {
  turnIdx: number;
  npcSpeaker: string;
  npcDe: string;
  npcTr: string;
  chosen: RoleplayOption;
}

const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

export default function RoleplayScreen() {
  const { t } = useI18n();
  const { back } = useNav();
  const settings = useStore((s) => s.settings);
  const addSession = useStore((s) => s.addSession);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [showTr, setShowTr] = useState(true);
  const [turnIdx, setTurnIdx] = useState(0);
  const [history, setHistory] = useState<ChatHistoryEntry[]>([]);
  const [pendingChoice, setPendingChoice] = useState<RoleplayOption | null>(null);
  const [saved, setSaved] = useState(false);

  const active: RoleplayScenario | undefined = ROLEPLAY_SCENARIOS.find((s) => s.id === activeId);
  const currentTurn = active?.turns[turnIdx];

  const shuffledOptions = useMemo(() => {
    if (!currentTurn) return [];
    return shuffle(currentTurn.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, turnIdx]);

  const speak = (text: string) =>
    speakGerman(text, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'));

  const startScenario = (id: string) => {
    setActiveId(id);
    setTurnIdx(0);
    setHistory([]);
    setPendingChoice(null);
    setSaved(false);
  };

  if (!active) {
    return (
      <div className="screen">
        <TopBar title="İnteraktif Rol Yapma" icon={<MessageSquare size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <p className="muted anim-in" style={{ fontSize: '0.84rem', margin: '0.9rem 0' }}>
            Gerçek iş, şantiye, resmî daire ve doktor senaryolarında duruma en uygun Almanca yanıtı seçerek diyaloğu yönlendir.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {ROLEPLAY_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                className="card practice-card anim-in"
                onClick={() => startScenario(sc.id)}
              >
                <span className="mode-icon indigo"><MessageSquare size={18} /></span>
                <div className="practice-card-body">
                  <div className="practice-card-title">
                    {sc.title} <span className="level-chip">{sc.level}</span>
                  </div>
                  <div className="practice-card-sub">{sc.titleTr} · {sc.category}</div>
                  <div className="practice-card-desc">{sc.summaryTr}</div>
                </div>
                <ChevronRight size={18} className="muted-3" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const isComplete = turnIdx >= active.turns.length;

  const pickOption = (opt: RoleplayOption) => {
    if (!currentTurn || pendingChoice) return;
    setPendingChoice(opt);
    playTone(opt.quality === 'best' ? 'correct' : opt.quality === 'ok' ? 'flip' : 'wrong', settings.soundOn);
    speak(opt.replyDe);
  };

  const nextTurn = () => {
    if (!currentTurn || !pendingChoice) return;
    const nextHist: ChatHistoryEntry[] = [
      ...history,
      {
        turnIdx,
        npcSpeaker: currentTurn.npcSpeaker,
        npcDe: currentTurn.npcDe,
        npcTr: currentTurn.npcTr,
        chosen: pendingChoice,
      },
    ];
    setHistory(nextHist);
    setPendingChoice(null);
    const nextIdx = turnIdx + 1;
    setTurnIdx(nextIdx);
    if (nextIdx >= active.turns.length && !saved) {
      setSaved(true);
      const pts = nextHist.reduce(
        (a, h) => a + (h.chosen.quality === 'best' ? 1 : h.chosen.quality === 'ok' ? 0.6 : 0),
        0,
      );
      const correct = Math.round(pts);
      addSession({
        id: uid(),
        mode: 'sentence',
        ts: Date.now(),
        total: active.turns.length,
        correct,
        wrong: Math.max(0, active.turns.length - correct),
        hard: 0,
        durationSec: 120,
        level: active.level,
      });
      playTone('success', settings.soundOn);
    }
  };

  const totalScorePct = history.length > 0
    ? Math.round(
        (history.reduce(
          (a, h) => a + (h.chosen.quality === 'best' ? 100 : h.chosen.quality === 'ok' ? 65 : 20),
          0,
        ) / history.length),
      )
    : 0;

  return (
    <div className="screen">
      <TopBar
        title={active.titleTr}
        icon={<MessageSquare size={18} />}
        onBack={() => setActiveId(null)}
        right={
          <button className="topbar-btn" onClick={() => setShowTr((v) => !v)} aria-label="Türkçe çeviri">
            {showTr ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        }
      />
      <div className="screen-body no-nav">
        <div className="card" style={{ padding: '0.9rem 1rem', marginTop: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
            <span className="level-chip">{active.level}</span>
            <span className="chip gray">{active.category}</span>
            <span className="chip" style={{ marginLeft: 'auto' }}>
              Adım {Math.min(turnIdx + 1, active.turns.length)}/{active.turns.length}
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--text-2)' }}>{active.roleTr}</div>
        </div>

        <div className="roleplay-chat">
          {history.map((h) => (
            <div key={h.turnIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="card dialogue-bubble doctor">
                <div className="dialogue-head">
                  <span className="chip">{h.npcSpeaker}</span>
                  <button className="icon-btn sm" onClick={() => speak(h.npcDe)}><Volume2 size={14} /></button>
                </div>
                <div className="dialogue-de">{h.npcDe}</div>
                {showTr ? <div className="dialogue-tr">{h.npcTr}</div> : null}
              </div>

              <div className="card dialogue-bubble patient">
                <div className="dialogue-head">
                  <span className="chip green">Sen</span>
                  <button className="icon-btn sm" onClick={() => speak(h.chosen.de)}><Volume2 size={14} /></button>
                </div>
                <div className="dialogue-de">{h.chosen.de}</div>
                {showTr ? <div className="dialogue-tr">{h.chosen.tr}</div> : null}
              </div>

              <div className="card dialogue-bubble doctor">
                <div className="dialogue-head">
                  <span className="chip">{h.npcSpeaker}</span>
                  <button className="icon-btn sm" onClick={() => speak(h.chosen.replyDe)}><Volume2 size={14} /></button>
                </div>
                <div className="dialogue-de">{h.chosen.replyDe}</div>
                {showTr ? <div className="dialogue-tr">{h.chosen.replyTr}</div> : null}
              </div>
            </div>
          ))}

          {!isComplete && currentTurn ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div className="card dialogue-bubble doctor anim-in">
                <div className="dialogue-head">
                  <span className="chip">{currentTurn.npcSpeaker}</span>
                  <button className="icon-btn sm" onClick={() => speak(currentTurn.npcDe)}><Volume2 size={14} /></button>
                </div>
                <div className="dialogue-de">{currentTurn.npcDe}</div>
                {showTr ? <div className="dialogue-tr">{currentTurn.npcTr}</div> : null}
              </div>

              {!pendingChoice ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div className="eyebrow" style={{ marginTop: '0.2rem' }}>YANITINI SEÇ</div>
                  {shuffledOptions.map((opt) => (
                    <button
                      key={opt.id}
                      className="card roleplay-opt"
                      onClick={() => pickOption(opt)}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', lineHeight: 1.45 }}>{opt.de}</div>
                      {showTr ? <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.25rem' }}>{opt.tr}</div> : null}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="anim-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div className="card dialogue-bubble patient">
                    <div className="dialogue-head">
                      <span className={`chip ${pendingChoice.quality === 'best' ? 'green' : pendingChoice.quality === 'ok' ? '' : 'rose'}`}>
                        {pendingChoice.quality === 'best' ? 'En İyi Yanıt' : pendingChoice.quality === 'ok' ? 'Kabul Edilebilir' : 'Geliştirilebilir'}
                      </span>
                      <button className="icon-btn sm" onClick={() => speak(pendingChoice.de)}><Volume2 size={14} /></button>
                    </div>
                    <div className="dialogue-de">{pendingChoice.de}</div>
                    <div className="dialogue-tr">{pendingChoice.feedbackTr}</div>
                  </div>

                  <div className="card dialogue-bubble doctor">
                    <div className="dialogue-head">
                      <span className="chip">{currentTurn.npcSpeaker}</span>
                      <button className="icon-btn sm" onClick={() => speak(pendingChoice.replyDe)}><Volume2 size={14} /></button>
                    </div>
                    <div className="dialogue-de">{pendingChoice.replyDe}</div>
                    {showTr ? <div className="dialogue-tr">{pendingChoice.replyTr}</div> : null}
                  </div>

                  <button className="btn gradient block" onClick={nextTurn}>
                    {turnIdx + 1 >= active.turns.length ? 'Görüşmeyi Tamamla' : 'Sonraki Adım'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card anim-in" style={{ padding: '1.2rem', textAlign: 'center', marginTop: '0.4rem' }}>
              <Award size={28} style={{ color: 'var(--amber)', margin: '0 auto 0.4rem' }} />
              <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>Rol Yapma Tamamlandı · %{totalScorePct}</div>
              <p className="muted" style={{ fontSize: '0.8rem', marginTop: '0.3rem', lineHeight: 1.45 }}>
                <CheckCircle2 size={14} style={{ color: 'var(--green)', verticalAlign: -2, marginRight: 4 }} />
                İlerleme kaydına eklendi.
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.9rem' }}>
                <button className="btn outline" style={{ flex: 1 }} onClick={() => startScenario(active.id)}>
                  <RotateCcw size={14} /> Tekrar Oyna
                </button>
                <button className="btn primary" style={{ flex: 1 }} onClick={() => setActiveId(null)}>
                  Senaryolar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
