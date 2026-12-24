import { useEffect, useRef, useState } from 'react';
import {
  FileText, Plus, Trash2, Play, Square, Volume2, Mic, Edit3, Headphones,
  Repeat, CheckCircle2, ChevronRight,
} from 'lucide-react';
import { CustomScript, useCustomScriptsStore } from './customScriptsStore';
import { useNav } from '../../app/navigation';
import { useStore } from '../../core/store';
import { TopBar, Modal, ConfirmModal } from '../../shared/ui';
import { speakGerman, speakUtterance, stopAllSpeech } from '../../core/audio';
import { podcastSleep } from '../favorites/podcastMedia';
import { isSpeechRecognitionSupported, startGermanRecognition, scorePronunciation } from '../../core/speechRecognition';
import { toast } from '../../shared/toastStore';

type Mode = 'edit' | 'podcast' | 'shadow';

export default function CustomScriptsScreen() {
  const { back } = useNav();
  const scripts = useCustomScriptsStore((s) => s.scripts);
  const createScript = useCustomScriptsStore((s) => s.createScript);
  const deleteScript = useCustomScriptsStore((s) => s.deleteScript);
  const addLine = useCustomScriptsStore((s) => s.addLine);
  const deleteLine = useCustomScriptsStore((s) => s.deleteLine);
  const ttsRate = useStore((s) => s.settings.ttsRate);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('edit');
  const [newOpen, setNewOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [ctxDraft, setCtxDraft] = useState('');
  const [lineRole, setLineRole] = useState<'self' | 'other'>('self');
  const [lineDe, setLineDe] = useState('');
  const [lineTr, setLineTr] = useState('');

  // Podcast state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIdx, setPlayingIdx] = useState(-1);
  const [loop, setLoop] = useState(false);
  const [withTr, setWithTr] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  // Shadow state
  const [shadowIdx, setShadowIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [shadowResult, setShadowResult] = useState<{ score: number; transcript: string } | null>(null);

  const active: CustomScript | null = activeId ? scripts.find((x) => x.id === activeId) ?? null : null;
  const selfLines = active ? active.lines.filter((l) => l.role === 'self') : [];
  const canStt = isSpeechRecognitionSupported();

  const stopPlay = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsPlaying(false);
    setPlayingIdx(-1);
    void stopAllSpeech();
  };

  useEffect(() => () => stopPlay(), []);

  const togglePodcast = async () => {
    if (!active || active.lines.length === 0) return;
    if (isPlaying) {
      stopPlay();
      return;
    }
    stopPlay();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setIsPlaying(true);

    try {
      do {
        for (let i = 0; i < active.lines.length; i++) {
          if (ctrl.signal.aborted) return;
          const l = active.lines[i];
          setPlayingIdx(i);
          await speakUtterance({ text: l.de, lang: 'de-DE', rate: ttsRate, signal: ctrl.signal });
          if (ctrl.signal.aborted) return;
          if (withTr && l.tr.trim()) {
            await podcastSleep(400, ctrl.signal);
            await speakUtterance({ text: l.tr, lang: 'tr-TR', rate: 1.0, signal: ctrl.signal });
          }
          await podcastSleep(650, ctrl.signal);
        }
      } while (loop && !ctrl.signal.aborted);
    } finally {
      if (!ctrl.signal.aborted) {
        setIsPlaying(false);
        setPlayingIdx(-1);
      }
    }
  };

  const handleShadowSpeak = (target: string) => {
    if (!canStt) return;
    setListening(true);
    setShadowResult(null);
    startGermanRecognition({
      onResult: (transcript) => {
        const scored = scorePronunciation(target, transcript);
        setShadowResult({ score: scored.score, transcript });
        setListening(false);
      },
      onError: (msg) => {
        toast(msg, 'err');
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
  };

  return (
    <div className="screen">
      <TopBar
        title={active ? active.title : 'Görüşme Senaryolarım'}
        icon={<FileText size={19} />}
        onBack={() => { stopPlay(); active ? setActiveId(null) : back(); }}
        right={
          !active ? (
            <button className="topbar-btn solid" onClick={() => setNewOpen(true)} aria-label="Yeni senaryo">
              <Plus size={18} />
            </button>
          ) : (
            <button className="topbar-btn" onClick={() => setDelOpen(true)} aria-label="Sil">
              <Trash2 size={16} />
            </button>
          )
        }
      />

      <div className="screen-body no-nav">
        {!active ? (
          <div className="anim-in" style={{ marginTop: '0.8rem' }}>
            <p className="muted" style={{ fontSize: '0.82rem', marginBottom: '0.75rem' }}>
              Önünde önemli bir görüşme varsa (maaş, okul, doktor, ev sahibi) kendi konuşma metnini yaz, **Podcast** gibi dinle ve **Gölgeleme** ile sesli prova et.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {scripts.map((sc) => (
                <button
                  key={sc.id}
                  className="card practice-card"
                  onClick={() => { stopPlay(); setActiveId(sc.id); setMode('podcast'); setShadowIdx(0); setShadowResult(null); }}
                >
                  <span className="mode-icon indigo"><FileText size={20} /></span>
                  <div className="practice-card-body">
                    <div className="practice-card-title">{sc.title}</div>
                    {sc.context ? <div className="practice-card-desc">{sc.context}</div> : null}
                    <div style={{ marginTop: '0.25rem' }}>
                      <span className="chip">{sc.lines.length} satır</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="muted-3" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="anim-in" style={{ marginTop: '0.7rem' }}>
            <div className="segmented" style={{ marginBottom: '0.75rem' }}>
              <button className={mode === 'podcast' ? 'active' : ''} onClick={() => { stopPlay(); setMode('podcast'); }}>
                <Headphones size={13} /> Podcast
              </button>
              <button className={mode === 'shadow' ? 'active' : ''} onClick={() => { stopPlay(); setMode('shadow'); setShadowIdx(0); setShadowResult(null); }}>
                <Mic size={13} /> Prova
              </button>
              <button className={mode === 'edit' ? 'active' : ''} onClick={() => { stopPlay(); setMode('edit'); }}>
                <Edit3 size={13} /> Düzenle
              </button>
            </div>

            {mode === 'podcast' ? (
              <div>
                <div className="card dialogue-playbar" style={{ marginTop: 0, flexWrap: 'wrap' }}>
                  <button
                    className={`btn ${isPlaying ? 'danger' : 'primary'}`}
                    style={{ flex: 1 }}
                    onClick={() => void togglePodcast()}
                  >
                    {isPlaying ? <><Square size={15} fill="currentColor" /> Durdur</> : <><Play size={15} fill="currentColor" /> Podcast Başlat</>}
                  </button>
                  <button className={`fav-loop-pill ${withTr ? 'active' : ''}`} onClick={() => setWithTr((v) => !v)}>
                    TR {withTr ? 'Açık' : 'Kapalı'}
                  </button>
                  <button className={`fav-loop-pill ${loop ? 'active' : ''}`} onClick={() => setLoop((v) => !v)}>
                    <Repeat size={13} /> Döngü
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
                  {active.lines.map((l, i) => (
                    <div key={l.id} className={`card dia-bubble ${l.role} ${playingIdx === i ? 'speaking' : ''}`}>
                      <div className="dia-bubble-head">
                        <span className="dia-speaker">{l.role === 'self' ? 'Sen' : 'Karşı Taraf'}</span>
                        <div style={{ flex: 1 }} />
                        <button className="icon-btn sm" onClick={() => speakGerman(l.de, ttsRate)}>
                          <Volume2 size={14} />
                        </button>
                      </div>
                      <div className="dia-de">{l.de}</div>
                      {l.tr ? <div className="dia-tr">{l.tr}</div> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {mode === 'shadow' ? (
              selfLines.length === 0 ? (
                <div className="card" style={{ padding: '1.2rem', textAlign: 'center' }}>
                  <p className="muted">Önce "Düzenle" sekmesinden en az bir "Sen" satırı ekleyin.</p>
                </div>
              ) : (() => {
                const cur = selfLines[shadowIdx % selfLines.length];
                return (
                  <div className="card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <div className="dia-bubble-head">
                      <span className="chip">Satır {(shadowIdx % selfLines.length) + 1} / {selfLines.length}</span>
                    </div>
                    <div style={{ fontSize: '1.12rem', fontWeight: 800, lineHeight: 1.4 }}>{cur.de}</div>
                    {cur.tr ? <div className="muted" style={{ fontSize: '0.82rem' }}>{cur.tr}</div> : null}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn outline" style={{ flex: 1 }} onClick={() => speakGerman(cur.de, ttsRate)}>
                        <Volume2 size={16} /> Dinle
                      </button>
                      {canStt ? (
                        <button className="btn primary" style={{ flex: 1 }} disabled={listening} onClick={() => void handleShadowSpeak(cur.de)}>
                          <Mic size={16} /> {listening ? 'Dinleniyor…' : 'Söyle'}
                        </button>
                      ) : null}
                    </div>
                    {shadowResult ? (
                      <div className="card" style={{ padding: '0.75rem', background: shadowResult.score >= 70 ? 'var(--green-tint)' : 'var(--amber-tint)' }}>
                        <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <CheckCircle2 size={15} /> Eşleşme: %{shadowResult.score}
                        </div>
                        <div style={{ fontSize: '0.76rem', marginTop: 4 }}>Algılanan: “{shadowResult.transcript}”</div>
                      </div>
                    ) : null}
                    <button
                      className="btn outline"
                      onClick={() => { setShadowIdx((i) => (i + 1) % selfLines.length); setShadowResult(null); }}
                    >
                      Sonraki Satır →
                    </button>
                  </div>
                );
              })()
            ) : null}

            {mode === 'edit' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div className="card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button className={`filter-chip ${lineRole === 'self' ? 'active' : ''}`} onClick={() => setLineRole('self')}>Sen</button>
                    <button className={`filter-chip ${lineRole === 'other' ? 'active' : ''}`} onClick={() => setLineRole('other')}>Karşı Taraf</button>
                  </div>
                  <input className="field-input" value={lineDe} onChange={(e) => setLineDe(e.target.value)} placeholder="Almanca cümle…" />
                  <input className="field-input" value={lineTr} onChange={(e) => setLineTr(e.target.value)} placeholder="Türkçe anlamı (isteğe bağlı)…" />
                  <button
                    className="btn primary"
                    disabled={!lineDe.trim()}
                    onClick={() => {
                      addLine(active.id, { role: lineRole, de: lineDe.trim(), tr: lineTr.trim() });
                      setLineDe('');
                      setLineTr('');
                      toast('Satır eklendi.', 'ok');
                    }}
                  >
                    <Plus size={15} /> Satır Ekle
                  </button>
                </div>

                {active.lines.map((l) => (
                  <div key={l.id} className={`card dia-bubble ${l.role}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <div className="dia-speaker">{l.role === 'self' ? 'Sen' : 'Karşı Taraf'}</div>
                      <div className="dia-de">{l.de}</div>
                      {l.tr ? <div className="dia-tr">{l.tr}</div> : null}
                    </div>
                    <button className="icon-btn sm ghost" onClick={() => deleteLine(active.id, l.id)} aria-label="Sil">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>

      {newOpen ? (
        <Modal
          title="Yeni Görüşme Senaryosu"
          onClose={() => setNewOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={() => setNewOpen(false)}>Vazgeç</button>
              <button
                className="btn primary"
                disabled={!titleDraft.trim()}
                onClick={() => {
                  const id = createScript(titleDraft, ctxDraft);
                  setTitleDraft('');
                  setCtxDraft('');
                  setNewOpen(false);
                  setActiveId(id);
                  setMode('edit');
                }}
              >
                Oluştur
              </button>
            </>
          }
        >
          <div className="field">
            <label className="field-label">Senaryo Başlığı</label>
            <input className="field-input" value={titleDraft} onChange={(e) => setTitleDraft(e.target.value)} placeholder="Örn. Ev sahibi telefon görüşmesi" autoFocus />
          </div>
          <div className="field">
            <label className="field-label">Kısa Açıklama</label>
            <input className="field-input" value={ctxDraft} onChange={(e) => setCtxDraft(e.target.value)} placeholder="Örn. Isıtma arızası ve tamir süresi" />
          </div>
        </Modal>
      ) : null}

      {delOpen && active ? (
        <ConfirmModal
          title="Senaryo silinecek"
          desc={`"${active.title}" kalıcı olarak silinsin mi?`}
          confirmLabel="Sil"
          danger
          onClose={() => setDelOpen(false)}
          onConfirm={() => { deleteScript(active.id); setActiveId(null); }}
        />
      ) : null}
    </div>
  );
}
