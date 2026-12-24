import { useMemo, useState } from 'react';
import {
  FileSearch, Sparkles, Play, Heart, Plus, Inbox, Trash2, CheckCircle2,
} from 'lucide-react';
import { SAMPLE_GERMAN_TEXTS, extractFromGermanText } from '../../core/textExtractor';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useMeaning } from '../../localization';
import { ArticleBadge, TopBar } from '../../shared/ui';
import { useInboxStore } from './inboxStore';
import { toast } from '../../shared/toastStore';

export default function SmartExtractScreen({ initialText = '' }: { initialText?: string }) {
  const { back, push } = useNav();
  const words = useStore((s) => s.words);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const meaning = useMeaning();
  const addInboxItem = useInboxStore((s) => s.addItem);

  const [text, setText] = useState(initialText);
  const result = useMemo(() => extractFromGermanText(text, words), [text, words]);

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) {
        setText(clip);
        toast('Panodan yapıştırıldı.', 'ok');
      }
    } catch {
      toast('Pano okunamadı — metni kutuya doğrudan yapıştırın.', 'info');
    }
  };

  return (
    <div className="screen">
      <TopBar title="Metinden Kelime Yakala" icon={<FileSearch size={19} />} onBack={back} />
      <div className="screen-body no-nav">
        <p className="muted anim-in" style={{ fontSize: '0.82rem', margin: '0.85rem 0 0.65rem' }}>
          Almanca bir mektubu, WhatsApp mesajını veya iş yazısını yapıştır; defterinde olup henüz öğrenmediğin ve hiç bilmediğin kelimeleri anında ayıklayalım.
        </p>

        <div className="filter-row" style={{ marginBottom: '0.55rem' }}>
          {SAMPLE_GERMAN_TEXTS.map((s) => (
            <button key={s.id} className="filter-chip" onClick={() => setText(s.text)}>
              Örnek: {s.category}
            </button>
          ))}
        </div>

        <div className="card" style={{ padding: '0.8rem' }}>
          <textarea
            className="field-input"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Almanca metni buraya yapıştırın…"
            style={{ resize: 'vertical', lineHeight: 1.45 }}
          />
          <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.55rem' }}>
            <button className="btn outline" style={{ flex: 1, fontSize: '0.78rem' }} onClick={() => void handlePaste()}>
              Panodan Yapıştır
            </button>
            {text ? (
              <button className="btn ghost" style={{ fontSize: '0.78rem' }} onClick={() => setText('')}>
                <Trash2 size={14} /> Temizle
              </button>
            ) : null}
          </div>
        </div>

        {result.totalTokens > 0 ? (
          <div className="anim-in-1" style={{ marginTop: '0.85rem' }}>
            <div className="card extract-summary">
              <div className="extract-stat">
                <strong>%{result.masteryPct}</strong>
                <span>Öğrenilmiş</span>
              </div>
              <div className="extract-stat">
                <strong style={{ color: 'var(--amber)' }}>{result.knownUnlearned.length}</strong>
                <span>Tekrar Gerekli</span>
              </div>
              <div className="extract-stat">
                <strong style={{ color: 'var(--rose)' }}>{result.unknown.length}</strong>
                <span>Defterde Yok</span>
              </div>
            </div>

            {result.knownUnlearned.length > 0 ? (
              <>
                <div className="section-head">
                  <span className="section-title" style={{ fontSize: '0.95rem' }}>
                    Defterde Var · Henüz Öğrenilmedi ({result.knownUnlearned.length})
                  </span>
                  <button
                    className="link-btn"
                    onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: result.knownUnlearned.map((w) => w.id) })}
                  >
                    <Play size={12} /> Çalış
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {result.knownUnlearned.map((w) => (
                    <div key={w.id} className="card word-card" role="button" tabIndex={0} onClick={() => push({ name: 'wordDetail', id: w.id })}>
                      <div className="word-main">
                        <div className="word-top">
                          <ArticleBadge article={w.article} />
                          <span className="word-german">{w.german}</span>
                        </div>
                        <div className="word-meaning">{meaning(w)}</div>
                      </div>
                      <button
                        className={`icon-btn sm ${w.favorite ? 'fav' : 'fav-off'}`}
                        onClick={(e) => { e.stopPropagation(); toggleFavorite(w.id); }}
                        aria-label="Favori"
                      >
                        <Heart size={14} fill={w.favorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {result.unknown.length > 0 ? (
              <>
                <div className="section-head">
                  <span className="section-title" style={{ fontSize: '0.95rem' }}>
                    Defterde Olmayanlar ({result.unknown.length})
                  </span>
                  <button
                    className="link-btn"
                    onClick={() => {
                      result.unknown.forEach((u) => addInboxItem(u.token, 'extract'));
                      toast(`${result.unknown.length} kelime Hızlı Kutu'ya eklendi.`, 'ok');
                    }}
                  >
                    Hepsini Kutuya Al
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {result.unknown.map((u) => (
                    <div key={u.token} className="card word-card">
                      <div className="word-main">
                        <div className="word-top">
                          {u.suggestedArticle ? <ArticleBadge article={u.suggestedArticle} /> : null}
                          <span className="word-german">{u.token}</span>
                          {u.suggestedArticle ? (
                            <span className="chip" style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem' }}>
                              <Sparkles size={10} /> Tahmin
                            </span>
                          ) : null}
                        </div>
                        <div className="word-meta" style={{ fontStyle: 'italic' }}>“{u.contextSentence}”</div>
                      </div>
                      <div className="word-actions">
                        <button
                          className="icon-btn sm ghost"
                          onClick={() => { addInboxItem(u.token, 'extract'); toast(`"${u.token}" Hızlı Kutu'ya eklendi.`, 'ok'); }}
                          aria-label="Kutuya ekle"
                        >
                          <Inbox size={14} />
                        </button>
                        <button
                          className="icon-btn sm"
                          onClick={() => push({ name: 'wordEditor', prefillGerman: u.token })}
                          aria-label="Deftere ekle"
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {result.knownLearned.length > 0 ? (
              <div className="card" style={{ marginTop: '0.85rem', padding: '0.85rem', background: 'var(--green-tint)', borderColor: 'var(--green-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.84rem', color: 'var(--green-text)' }}>
                  <CheckCircle2 size={15} /> Zaten Bildiğin Kelimeler ({result.knownLearned.length})
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginTop: 4 }}>
                  {result.knownLearned.map((w) => w.german).join(', ')}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
