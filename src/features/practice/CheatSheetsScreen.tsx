import { useState } from 'react';
import {
  Zap, Volume2, Maximize2, X, Pin, ChevronLeft, Eye, EyeOff, Gauge,
} from 'lucide-react';
import { CHEAT_DECKS, CheatDeck, CheatLine } from '../../data/cheatSheets';
import { useNav } from '../../app/navigation';
import { useStore } from '../../core/store';
import { TopBar } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

const PIN_KEY = 'kelime-defterim-cheats-pins';

function loadPins(): string[] {
  try {
    const raw = localStorage.getItem(PIN_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function CheatSheetsScreen() {
  const { back } = useNav();
  const baseRate = useStore((s) => s.settings.ttsRate);
  const [activeDeck, setActiveDeck] = useState<CheatDeck | null>(null);
  const [pins, setPins] = useState<string[]>(loadPins);
  const [showTr, setShowTr] = useState(true);
  const [slow, setSlow] = useState(false);
  const [bigLine, setBigLine] = useState<CheatLine | null>(null);

  const speak = (text: string) => {
    speakGerman(text, slow ? 0.72 : baseRate, () => toast('Almanca ses motoru bulunamadı.', 'err'));
  };

  const togglePin = (id: string) => {
    setPins((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem(PIN_KEY, JSON.stringify(next));
      } catch { /* ignore */ }
      return next;
    });
  };

  const sortedDecks = [...CHEAT_DECKS].sort((a, b) => {
    const ap = pins.includes(a.id) ? 0 : 1;
    const bp = pins.includes(b.id) ? 0 : 1;
    return ap - bp;
  });

  return (
    <div className="screen">
      <TopBar
        title={activeDeck ? activeDeck.title : '30 Sn Acil Kartlar'}
        icon={<Zap size={19} />}
        onBack={() => (activeDeck ? setActiveDeck(null) : back())}
        right={
          <div className="topbar-actions">
            <button
              className={`topbar-btn ${slow ? 'solid' : ''}`}
              onClick={() => setSlow((v) => !v)}
              aria-label="Yavaş ses"
              title="Yavaş ses"
            >
              <Gauge size={16} />
            </button>
            <button
              className="topbar-btn"
              onClick={() => setShowTr((v) => !v)}
              aria-label={showTr ? 'Türkçe gizle' : 'Türkçe göster'}
            >
              {showTr ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>
          </div>
        }
      />

      <div className="screen-body no-nav">
        {!activeDeck ? (
          <div className="anim-in">
            <p className="muted" style={{ fontSize: '0.82rem', margin: '0.85rem 0 0.75rem' }}>
              Doktora girmeden, müşterinin kapısında veya trafik kontrolünde 10 saniyede açıp dinleyebileceğin — ya da büyük ekranla karşı tarafa gösterebileceğin — acil cümle kartları.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {sortedDecks.map((d) => {
                const pinned = pins.includes(d.id);
                return (
                  <div key={d.id} className="card cheat-deck-card" style={{ borderLeftColor: d.color }}>
                    <button className="cheat-deck-main" onClick={() => setActiveDeck(d)}>
                      <div className="cheat-deck-top">
                        <span className="cheat-badge" style={{ background: `${d.color}1A`, color: d.color }}>
                          {d.badge}
                        </span>
                        <span className="muted-3" style={{ fontSize: '0.7rem', fontWeight: 700 }}>{d.lines.length} cümle</span>
                      </div>
                      <div className="cheat-deck-title">{d.title}</div>
                      <div className="cheat-deck-sub">{d.subtitle}</div>
                    </button>
                    <button
                      className={`icon-btn sm ${pinned ? 'fav' : 'ghost'}`}
                      onClick={() => togglePin(d.id)}
                      aria-label="Sabitle"
                    >
                      <Pin size={14} fill={pinned ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="anim-in" style={{ marginTop: '0.7rem' }}>
            <button className="link-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: '0.6rem' }} onClick={() => setActiveDeck(null)}>
              <ChevronLeft size={15} /> Tüm Acil Desteler
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {activeDeck.lines.map((line, i) => (
                <div key={i} className="card cheat-line-card">
                  <div style={{ flex: 1 }}>
                    <div className="cheat-line-de">{line.de}</div>
                    {showTr ? <div className="cheat-line-tr">{line.tr}</div> : null}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <button className="icon-btn sm" onClick={() => speak(line.de)} aria-label="Sesli oku">
                      <Volume2 size={15} />
                    </button>
                    <button className="icon-btn sm ghost" onClick={() => { setBigLine(line); speak(line.de); }} aria-label="Büyük göster">
                      <Maximize2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {bigLine ? (
        <div className="big-card-scrim" onClick={() => setBigLine(null)}>
          <div className="big-card-sheet" onClick={(e) => e.stopPropagation()}>
            <button className="big-card-close" onClick={() => setBigLine(null)} aria-label="Kapat">
              <X size={24} />
            </button>
            <div className="big-card-de">{bigLine.de}</div>
            <div className="big-card-tr">{bigLine.tr}</div>
            <button className="btn gradient lg" style={{ width: '100%', marginTop: '1.25rem' }} onClick={() => speak(bigLine.de)}>
              <Volume2 size={20} /> Sesli Çal {slow ? '(Yavaş)' : ''}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
