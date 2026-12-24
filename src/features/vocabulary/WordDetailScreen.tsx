import { useEffect, useRef, useState } from 'react';
import {
  BookOpen, Volume2, Heart, Pencil, Trash2, Share2, Clock, Bookmark,
  ChevronRight, CheckCircle2, Lightbulb, Mic, Square, Play, Network, BookType, Sparkles,
} from 'lucide-react';
import { buildNounDeclension, buildVerbConjugation, detectArticleRule } from '../../core/germanGrammar';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { DAY, startOfDay } from '../../core/types';
import { computeRetention } from '../../core/smartMemory';
import { foldTurkishGerman } from '../../core/searchEngine';
import { ArticleBadge, TopBar, ConfirmModal, Modal, statusOf } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

export default function WordDetailScreen({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const meaning = useMeaning();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const settings = useStore((s) => s.settings);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const deleteWords = useStore((s) => s.deleteWords);
  const undoDelete = useStore((s) => s.undoDelete);
  const addToReviewList = useStore((s) => s.addToReviewList);
  const assignToCollection = useStore((s) => s.assignToCollection);
  const updateMnemonic = useStore((s) => s.updateMnemonic);
  const { push, back } = useNav();
  const [confirmDel, setConfirmDel] = useState(false);
  const [colPicker, setColPicker] = useState(false);
  const [showFullGrammar, setShowFullGrammar] = useState(false);

  const w = words.find((x) => x.id === id);
  const [mnemonicDraft, setMnemonicDraft] = useState(w?.mnemonic ?? '');
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMnemonicDraft(w?.mnemonic ?? '');
  }, [w?.id, w?.mnemonic]);

  if (!w) {
    return (
      <div className="screen">
        <TopBar title={t('detail.title')} onBack={back} />
        <div className="screen-body"><p className="modal-desc" style={{ padding: '2rem 0' }}>{t('words.noResults')}</p></div>
      </div>
    );
  }

  const accent = w.article ? settings.articleColors[w.article] : 'var(--primary)';
  const speak = (text: string) => speakGerman(text, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'));
  const state = statusOf(w);
  const retention = computeRetention(w, Date.now());
  const accuracy = w.stats.reviews > 0 ? Math.round((w.stats.correct / w.stats.reviews) * 100) : 0;
  const canRecord = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined';

  const findWordByGerman = (term: string) => {
    const f = foldTurkishGerman(term);
    return words.find((x) => x.id !== w.id && foldTurkishGerman(x.german) === f);
  };

  const toggleVoiceMemo = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        if (recTimerRef.current) clearTimeout(recTimerRef.current);
        stream.getTracks().forEach((tr) => tr.stop());
        setRecording(false);
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            updateMnemonic(w.id, mnemonicDraft, reader.result);
            toast('Sesli hafıza notu kaydedildi.', 'ok');
          }
        };
        reader.readAsDataURL(blob);
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
      recTimerRef.current = setTimeout(() => {
        if (rec.state === 'recording') rec.stop();
      }, 5000);
    } catch {
      setRecording(false);
      toast('Mikrofon erişimi alınamadı.', 'err');
    }
  };

  const playVoiceMemo = () => {
    if (!w.mnemonicAudio) return;
    try {
      const a = new Audio(w.mnemonicAudio);
      void a.play();
    } catch {
      toast('Ses kaydı oynatılamadı.', 'err');
    }
  };
  const wordCols = collections.filter((c) => c.wordIds.includes(w.id));
  const locales = { tr: 'tr-TR', de: 'de-DE', en: 'en-US' };
  const fmtDate = (ts: number) => new Date(ts).toLocaleDateString(locales[lang], { day: 'numeric', month: 'short' });

  const dueLabel = () => {
    if (w.srs.due === null) return t('detail.notReviewed');
    const now = Date.now();
    if (w.srs.due <= now) return t('detail.dueNow');
    if (w.srs.due < startOfDay(now) + DAY) return t('detail.dueToday');
    return t('detail.dueIn', { n: Math.ceil((w.srs.due - now) / DAY) });
  };

  const share = async () => {
    const text = `${w.article ? w.article + ' ' : ''}${w.german} — ${meaning(w)}${w.examples[0] ? `\n${w.examples[0].de}` : ''}\n\nKelime Defterim`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast(t('detail.copied')); }
    } catch { /* user cancelled */ }
  };

  const grammarRows: [string, string][] = [];
  if (w.type === 'noun' && w.noun) {
    if (w.noun.pluralOnly) grammarRows.push([t('common.plural'), `${w.noun.plural ?? ''} (${t('editor.pluralOnly')})`]);
    else if (w.noun.noPlural) grammarRows.push([t('common.plural'), t('editor.noPlural')]);
    else if (w.noun.plural) grammarRows.push([t('common.plural'), w.noun.plural]);
    if (w.noun.genitiv) grammarRows.push(['Genitiv', w.noun.genitiv]);
    if (w.noun.nDeclension) grammarRows.push(['N-Deklination', '✓']);
  }
  if (w.type === 'verb' && w.verb) {
    if (w.verb.praesens3) grammarRows.push(['Präsens (er/sie/es)', w.verb.praesens3]);
    if (w.verb.praeteritum) grammarRows.push(['Präteritum', w.verb.praeteritum]);
    if (w.verb.partizip2) grammarRows.push(['Partizip II', w.verb.partizip2]);
    if (w.verb.partizip2 && w.verb.auxiliary) grammarRows.push([t('detail.perfect'), `${w.verb.auxiliary === 'sein' ? 'ist' : 'hat'} ${w.verb.partizip2}`]);
    if (w.verb.preposition) grammarRows.push([t('editor.requiredPrep'), `${w.verb.preposition}${w.verb.prepCase ? ` + ${w.verb.prepCase}` : ''}`]);
    const flags = [w.verb.irregular && t('editor.irregular'), w.verb.separable && t('editor.separable'), w.verb.reflexive && t('editor.reflexive'), w.verb.modal && t('editor.modal')].filter(Boolean);
    if (flags.length) grammarRows.push([t('detail.forms'), flags.join(' · ')]);
  }
  if (w.type === 'adjective' && w.adjective) {
    if (w.adjective.komparativ) grammarRows.push(['Komparativ', w.adjective.komparativ]);
    if (w.adjective.superlativ) grammarRows.push(['Superlativ', w.adjective.superlativ]);
  }
  if (w.type === 'preposition' && w.preposition) {
    if (w.preposition.cases.length) grammarRows.push(['Kasus', w.preposition.cases.join(' / ')]);
    if (w.preposition.wechsel) grammarRows.push([t('editor.wechsel'), 'Akkusativ (yönelme) · Dativ (konum)']);
  }

  return (
    <div className="screen">
      <TopBar title={t('detail.title')} icon={<BookOpen size={19} />} onBack={back} solidProfile />
      <div className="screen-body no-nav">
        <div className="card detail-hero anim-in" style={{ ['--accent' as string]: accent }}>
          <div className="detail-word-row">
            <ArticleBadge article={w.article} solid lg />
            <span className="detail-word">{w.german}</span>
            <button className="icon-btn" onClick={() => speak(w.german)} aria-label={t('learn.playAudio')}><Volume2 size={17} /></button>
            <button className={`icon-btn ${w.favorite ? 'fav' : 'fav-off'}`} onClick={() => toggleFavorite(w.id)} aria-label={t('common.favorites')}>
              <Heart size={17} fill={w.favorite ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="detail-meta">
            <span className="level-chip">{t(`common.${w.type}`)}</span>
            {w.level ? <span className="level-chip">{w.level}</span> : null}
            <span className={`chip ${state === 'learned' ? 'green' : state === 'struggling' ? 'rose' : ''}`}>{t(`common.${state}`)}</span>
          </div>
          <div className="detail-actions">
            <button className="btn outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={() => push({ name: 'wordEditor', id: w.id })}>
              <Pencil size={14} /> {t('common.edit')}
            </button>
            <button className="btn outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={share}>
              <Share2 size={14} /> {t('detail.share')}
            </button>
            <button className="btn outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={() => { addToReviewList([w.id]); toast(t('detail.addedToReview')); }}>
              <Clock size={14} /> {t('detail.addToReviewList')}
            </button>
            <button className="btn danger-outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={() => setConfirmDel(true)}>
              <Trash2 size={14} /> {t('common.delete')}
            </button>
          </div>
        </div>

        <div className="card detail-section anim-in-1">
          <div className="detail-section-title">{t('detail.primaryMeaning')}</div>
          <div className="detail-meaning">{w.senses[0]?.tr}</div>
          {w.senses[0]?.en ? <div className="detail-meaning-en">{w.senses[0].en}</div> : null}
          {w.senses.length > 1 ? (
            <>
              <div className="detail-section-title" style={{ marginTop: '0.9rem' }}>{t('detail.altMeanings')}</div>
              {w.senses.slice(1).map((s) => (
                <div className="sense-item" key={s.id}>
                  <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{s.tr}</span>
                  {s.context ? <span className="sense-context">{s.context}</span> : null}
                  {s.en ? <div className="detail-meaning-en">{s.en}</div> : null}
                </div>
              ))}
            </>
          ) : null}
        </div>

        {grammarRows.length > 0 ? (
          <div className="card detail-section anim-in-2">
            <div className="detail-section-title">{w.type === 'verb' ? t('detail.conjugation') : t('editor.grammar')}</div>
            <table className="grammar-table">
              <tbody>
                {grammarRows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}
              </tbody>
            </table>
          </div>
        ) : null}

        {(w.type === 'noun' && w.article) || w.type === 'verb' ? (() => {
          const rule = w.type === 'noun' ? detectArticleRule(w.german) : null;
          return (
            <div className="card detail-section anim-in-2">
              <button
                type="button"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                onClick={() => setShowFullGrammar((v) => !v)}
              >
                <span className="detail-section-title" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <BookType size={13} style={{ color: 'var(--primary)' }} />
                  {w.type === 'noun' ? 'Artikel Kuralı & 4 Hâl Tablosu' : 'Tam Fiil Çekim Tablosu (4 Zaman)'}
                </span>
                <span className="link-btn" style={{ fontSize: '0.72rem' }}>{showFullGrammar ? 'Gizle' : 'Göster'}</span>
              </button>
              {rule ? (
                <div className="grammar-rule-banner" style={{ marginTop: '0.55rem' }}>
                  <Sparkles size={13} />
                  <span><strong>{rule.suffix}</strong> → <strong>{rule.article}</strong> ({rule.confidence}) · {rule.ruleTr}</span>
                </div>
              ) : null}
              {showFullGrammar ? (
                <div className="grammar-table-scroll" style={{ marginTop: '0.55rem' }}>
                  {w.type === 'noun' && w.article ? (
                    <table className="grammar-table">
                      <thead><tr><th>Hâl</th><th>Belirli</th><th>Belirsiz</th><th>Çoğul</th></tr></thead>
                      <tbody>
                        {buildNounDeclension(w.german, w.article, w.noun?.plural, w.noun?.nDeclension).map((r) => (
                          <tr key={r.caseName}>
                            <td><strong>{r.caseName}</strong></td>
                            <td>{r.singularDef}</td>
                            <td>{r.singularIndef}</td>
                            <td>{r.pluralDef}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table className="grammar-table">
                      <thead><tr><th>Şahıs</th><th>Präsens</th><th>Präteritum</th><th>Perfekt</th><th>Konj. II</th></tr></thead>
                      <tbody>
                        {buildVerbConjugation(w.german, w.verb).map((r) => (
                          <tr key={r.pronoun}>
                            <td><strong>{r.pronoun}</strong></td>
                            <td>{r.praesens}</td>
                            <td>{r.praeteritum}</td>
                            <td>{r.perfekt}</td>
                            <td>{r.konjunktiv2}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              ) : null}
            </div>
          );
        })() : null}

        {w.examples.length > 0 ? (
          <div className="card detail-section anim-in-2">
            <div className="detail-section-title">{t('common.examples')}</div>
            {w.examples.map((e) => (
              <div className="example-item" key={e.id}>
                <div className="example-de">
                  <button onClick={() => speak(e.de)} aria-label={t('learn.playAudio')}><Volume2 size={14} /></button>
                  <span>“{e.de}”</span>
                </div>
                {e.tr ? <div className="example-tr">{e.tr}</div> : null}
              </div>
            ))}
            {w.paragraph ? <div className="example-item" style={{ fontStyle: 'italic', fontSize: '0.85rem', lineHeight: 1.6 }}>{w.paragraph}</div> : null}
          </div>
        ) : null}

        {(w.synonyms.length > 0 || w.antonyms.length > 0 || w.related.length > 0) ? (
          <div className="card detail-section">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.7rem' }}>
              <div className="detail-section-title" style={{ marginBottom: 0 }}>{t('detail.relations')}</div>
              <button className="link-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => push({ name: 'wordFamily', wordId: w.id })}>
                <Network size={13} /> Aile Haritasını Aç
              </button>
            </div>
            <div className="tag-wrap">
              {w.synonyms.map((s) => {
                const target = findWordByGerman(s);
                return target ? (
                  <button key={'s' + s} className="relation-chip syn" onClick={() => push({ name: 'wordDetail', id: target.id })}>≈ {s}</button>
                ) : (
                  <span key={'s' + s} className="relation-chip syn">≈ {s}</span>
                );
              })}
              {w.antonyms.map((s) => {
                const target = findWordByGerman(s);
                return target ? (
                  <button key={'a' + s} className="relation-chip ant" onClick={() => push({ name: 'wordDetail', id: target.id })}>↔ {s}</button>
                ) : (
                  <span key={'a' + s} className="relation-chip ant">↔ {s}</span>
                );
              })}
              {w.related.map((s) => {
                const target = findWordByGerman(s);
                return target ? (
                  <button key={'r' + s} className="relation-chip" onClick={() => push({ name: 'wordDetail', id: target.id })}>{s}</button>
                ) : (
                  <span key={'r' + s} className="relation-chip">{s}</span>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="card detail-section">
          <div className="detail-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Lightbulb size={13} style={{ color: 'var(--amber)' }} /> Hafıza Çivisi (Çağrışım Notu)
          </div>
          <div className="mnemonic-box">
            <input
              className="field-input"
              value={mnemonicDraft}
              onChange={(e) => setMnemonicDraft(e.target.value)}
              placeholder="örn. entlüften = Luft çıkarmak = hava almak…"
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                className="btn primary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
                onClick={() => {
                  updateMnemonic(w.id, mnemonicDraft, w.mnemonicAudio);
                  toast('Hafıza çivisi kaydedildi.', 'ok');
                }}
              >
                Kaydet
              </button>
              {canRecord ? (
                <button
                  className={`btn outline ${recording ? 'danger-outline' : ''}`}
                  style={{ padding: '0.45rem 0.75rem', fontSize: '0.76rem' }}
                  onClick={toggleVoiceMemo}
                >
                  {recording ? <><Square size={13} /> Durdur (5sn)</> : <><Mic size={13} /> Sesli Not</>}
                </button>
              ) : null}
              {w.mnemonicAudio ? (
                <>
                  <button className="btn outline" style={{ padding: '0.45rem 0.75rem', fontSize: '0.76rem' }} onClick={playVoiceMemo}>
                    <Play size={13} /> Dinle
                  </button>
                  <button
                    className="link-btn"
                    style={{ color: 'var(--rose)', fontSize: '0.74rem' }}
                    onClick={() => {
                      updateMnemonic(w.id, mnemonicDraft, undefined);
                      toast('Ses notu silindi.', 'info');
                    }}
                  >
                    Sesi Sil
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {(w.tags.length > 0 || wordCols.length > 0) ? (
          <div className="card detail-section">
            <div className="detail-section-title">{t('detail.tags')} · {t('common.collections')}</div>
            <div className="tag-wrap">
              {w.tags.map((tag) => <span key={tag} className="chip gray">#{tag}</span>)}
              {wordCols.map((c) => (
                <button key={c.id} className="chip" style={{ background: c.color + '22', color: c.color }} onClick={() => push({ name: 'collectionDetail', id: c.id })}>
                  <Bookmark size={11} /> {c.name}
                </button>
              ))}
              <button className="chip gray" onClick={() => setColPicker(true)}>+ {t('detail.moveToCollection')}</button>
            </div>
          </div>
        ) : (
          <div className="card detail-section">
            <button className="add-inline" onClick={() => setColPicker(true)}><Bookmark size={14} /> {t('detail.moveToCollection')}</button>
          </div>
        )}

        {w.notes ? (
          <div className="card detail-section">
            <div className="detail-section-title">{t('detail.notes')}</div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-2)' }}>{w.notes}</p>
          </div>
        ) : null}

        <div className="card detail-section">
          <div className="detail-section-title">{t('detail.learningStatus')}</div>
          <div className="learn-state-row">
            <span className={`status-dot ${state}`} style={{ width: '0.7rem', height: '0.7rem' }} />
            <span className="learn-state-label">{t(`common.${state}`)}</span>
            <span className="chip gray" style={{ marginLeft: 'auto' }}>{dueLabel()}</span>
          </div>
          <table className="grammar-table" style={{ marginTop: '0.6rem' }}>
            <tbody>
              <tr><td>{t('detail.lastReview')}</td><td>{w.srs.lastReview ? fmtDate(w.srs.lastReview) : '—'}</td></tr>
              <tr><td>{t('detail.nextReview')}</td><td>{w.srs.due ? fmtDate(w.srs.due) : '—'}</td></tr>
              <tr><td>{t('detail.performance')}</td><td>{t('detail.reviewsCount', { n: w.stats.reviews })} · {t('detail.accuracy', { n: accuracy })}</td></tr>
            </tbody>
          </table>
          {w.stats.reviews > 0 ? (
            <>
              <div className="perf-bar"><div className="perf-fill" style={{ width: `${accuracy}%` }} /></div>
              <div className="retention-row">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  <span>Hafıza Gücü (Unutma Eşiği)</span>
                  <span style={{ color: retention.risk === 'critical' ? 'var(--rose)' : retention.risk === 'fading' ? 'var(--amber)' : 'var(--green)' }}>
                    %{retention.pct} · {retention.risk === 'safe' && retention.daysToThreshold !== null ? `~${retention.daysToThreshold} gün güvende` : 'Kurtarma tekrarı önerilir'}
                  </span>
                </div>
                <div className="retention-bar">
                  <div
                    className={`retention-fill ${retention.risk}`}
                    style={{ width: `${retention.pct}%` }}
                  />
                </div>
              </div>
            </>
          ) : null}
          <button className="btn gradient block" style={{ marginTop: '0.9rem' }} onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: [w.id] })}>
            <CheckCircle2 size={16} /> {t('home.startReview')}
          </button>
        </div>
      </div>

      {confirmDel ? (
        <ConfirmModal
          title={t('common.delete')} desc={t('detail.deleteWordConfirm', { w: w.german })}
          confirmLabel={t('common.delete')} danger
          onConfirm={() => {
            deleteWords([w.id]);
            back();
            toast(t('words.wordDeleted'), 'ok', t('common.undo'), undoDelete);
          }}
          onClose={() => setConfirmDel(false)}
        />
      ) : null}

      {colPicker ? (
        <Modal title={t('detail.moveToCollection')} onClose={() => setColPicker(false)}>
          {collections.length === 0 ? <p className="modal-desc">{t('collections.emptyDesc')}</p> : collections.map((c) => (
            <button key={c.id} className="lang-option" onClick={() => { assignToCollection(c.id, [w.id]); toast(t('common.saved')); setColPicker(false); }}>
              <span className="legend-dot" style={{ background: c.color, width: '0.8rem', height: '0.8rem' }} />
              {c.name}
              {c.wordIds.includes(w.id) ? <CheckCircle2 size={17} className="check" /> : <ChevronRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-3)' }} />}
            </button>
          ))}
        </Modal>
      ) : null}
    </div>
  );
}