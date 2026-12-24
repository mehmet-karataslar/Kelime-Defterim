import { useState } from 'react';
import {
  Inbox, Plus, Trash2, Volume2, Search, FileSearch, Share2,
} from 'lucide-react';
import { useInboxStore } from './inboxStore';
import { useNav } from '../../app/navigation';
import { useStore } from '../../core/store';
import { useSearchStore } from '../search/searchStore';
import { TopBar, EmptyState } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

export default function QuickInboxScreen() {
  const { back, push, setTab } = useNav();
  const items = useInboxStore((s) => s.items);
  const addItem = useInboxStore((s) => s.addItem);
  const removeItem = useInboxStore((s) => s.removeItem);
  const clearAll = useInboxStore((s) => s.clearAll);
  const ttsRate = useStore((s) => s.settings.ttsRate);
  const setSearchQuery = useSearchStore((s) => s.setQuery);

  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    if (!draft.trim()) return;
    addItem(draft.trim(), 'manual');
    setDraft('');
    toast('Hızlı Kutu\'ya eklendi.', 'ok');
  };

  return (
    <div className="screen">
      <TopBar
        title="Hızlı Yakalama Kutusu"
        icon={<Inbox size={19} />}
        onBack={back}
        right={
          items.length > 0 ? (
            <button className="topbar-btn" onClick={() => { clearAll(); toast('Kutu temizlendi.', 'info'); }} aria-label="Temizle">
              <Trash2 size={16} />
            </button>
          ) : undefined
        }
      />
      <div className="screen-body no-nav">
        <div className="card" style={{ padding: '0.75rem', marginTop: '0.85rem', background: 'var(--tint)', borderColor: 'var(--primary-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.8rem', color: 'var(--primary)' }}>
            <Share2 size={14} /> Android Paylaş Desteği Aktif
          </div>
          <div className="muted" style={{ fontSize: '0.73rem', marginTop: 2 }}>
            WhatsApp, tarayıcı veya haberde bir Almanca kelime/cümle seç → <strong>Paylaş → Kelime Defterim</strong> dediğinde doğrudan bu kutuya düşer.
          </div>
        </div>

        <div className="search-bar" style={{ marginTop: '0.75rem' }}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Hızlı kelime veya cümle yakala…"
          />
          <button className="icon-btn sm" onClick={handleAdd} aria-label="Ekle">
            <Plus size={16} />
          </button>
        </div>

        <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {items.length === 0 ? (
            <EmptyState
              icon={<Inbox size={28} />}
              title="Hızlı Kutu boş"
              desc="Gün içinde karşılaştığın Almanca kelimeleri buraya at; akşam sakin kafayla deftere ekle."
            />
          ) : items.map((it) => (
            <div key={it.id} className="card inbox-card">
              <div className="inbox-top">
                <span className="chip" style={{ fontSize: '0.62rem' }}>
                  {it.source === 'share' ? 'Paylaşıldı' : it.source === 'extract' ? 'Ayıklandı' : 'Manuel'}
                </span>
                <span className="muted-3" style={{ fontSize: '0.68rem' }}>
                  {new Date(it.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="inbox-text">{it.text}</div>
              <div className="inbox-actions">
                <button className="inbox-btn" onClick={() => speakGerman(it.text, ttsRate)}>
                  <Volume2 size={13} /> Dinle
                </button>
                <button
                  className="inbox-btn"
                  onClick={() => { setSearchQuery(it.text.slice(0, 60)); setTab('search'); }}
                >
                  <Search size={13} /> Ara
                </button>
                <button
                  className="inbox-btn"
                  onClick={() => push({ name: 'smartExtract', initialText: it.text })}
                >
                  <FileSearch size={13} /> Ayıkla
                </button>
                <button
                  className="inbox-btn primary"
                  onClick={() => push({ name: 'wordEditor', prefillGerman: it.text.slice(0, 60) })}
                >
                  <Plus size={13} /> Deftere Ekle
                </button>
                <button className="inbox-btn danger" onClick={() => removeItem(it.id)} aria-label="Sil">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
