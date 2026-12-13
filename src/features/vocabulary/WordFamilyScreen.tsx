import { useMemo, useState } from 'react';
import {
  Network, Volume2, Play, Search, X, ArrowUpRight,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { Word } from '../../core/types';
import { buildWordFamily, pickFeaturedFamilies } from '../../core/wordFamily';
import { foldTurkishGerman } from '../../core/searchEngine';
import { ArticleBadge, TopBar, EmptyState } from '../../shared/ui';
import { speakGerman } from '../../core/audio';
import { toast } from '../../shared/toastStore';

export default function WordFamilyScreen({ wordId }: { wordId?: string }) {
  const { t } = useI18n();
  const meaning = useMeaning();
  const { back, push } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);

  const featured = useMemo(() => pickFeaturedFamilies(words), [words]);
  const [selectedId, setSelectedId] = useState<string | undefined>(wordId ?? featured[0]?.id);
  const [query, setQuery] = useState('');

  const root: Word | undefined = words.find((w) => w.id === selectedId) ?? featured[0];

  const family = useMemo(
    () => (root ? buildWordFamily(root, words) : []),
    [root, words],
  );

  const quickResults = useMemo(() => {
    const q = query.trim() ? foldTurkishGerman(query) : '';
    if (!q) return [];
    return words
      .filter((w) => foldTurkishGerman(w.german).includes(q))
      .slice(0, 6);
  }, [query, words]);

  const speak = (text: string) =>
    speakGerman(text, settings.ttsRate, () => toast(t('learn.ttsMissing'), 'err'));

  const storedIds = family.map((n) => n.word?.id).filter((id): id is string => Boolean(id));

  if (!root) {
    return (
      <div className="screen">
        <TopBar title="Kelime Ailesi Haritası" icon={<Network size={18} />} onBack={back} />
        <div className="screen-body no-nav">
          <EmptyState icon={<Network size={28} />} title={t('words.empty')} desc={t('words.emptyDesc')} />
        </div>
      </div>
    );
  }

  const synonyms = family.filter((n) => n.relation === 'synonym');
  const antonyms = family.filter((n) => n.relation === 'antonym');
  const relatives = family.filter((n) => n.relation === 'related' || n.relation === 'stem');

  return (
    <div className="screen">
      <TopBar title="Kelime Ailesi Haritası" icon={<Network size={18} />} onBack={back} />
      <div className="screen-body no-nav">
        <div className="search-bar anim-in" style={{ marginTop: '0.9rem' }}>
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kök kelime seç (örn. heizen, Druck, Wasser)…"
          />
          {query ? <button className="search-clear" onClick={() => setQuery('')}><X size={15} /></button> : null}
        </div>

        {quickResults.length > 0 ? (
          <div className="live-match-box" style={{ marginBottom: '0.6rem' }}>
            {quickResults.map((w) => (
              <button
                key={w.id}
                className="live-match-item"
                onClick={() => { setSelectedId(w.id); setQuery(''); }}
              >
                <ArticleBadge article={w.article} />
                <span className="live-match-de">{w.german}</span>
                <span className="live-match-tr">{meaning(w)}</span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="filter-row">
          {featured.map((fw) => (
            <button
              key={fw.id}
              className={`filter-chip ${fw.id === root.id ? 'active' : ''}`}
              onClick={() => setSelectedId(fw.id)}
            >
              {fw.german}
            </button>
          ))}
        </div>

        <div className="card family-hub anim-in-1">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <ArticleBadge article={root.article} solid lg />
              <span style={{ fontSize: '1.35rem', fontWeight: 800 }}>{root.german}</span>
              {root.level ? <span className="level-chip">{root.level}</span> : null}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button className="icon-btn sm" onClick={() => speak(root.german)} aria-label={t('learn.playAudio')}>
                <Volume2 size={15} />
              </button>
              <button className="icon-btn sm ghost" onClick={() => push({ name: 'wordDetail', id: root.id })} aria-label={t('detail.title')}>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '0.35rem' }}>{meaning(root)}</div>
          <div className="muted" style={{ fontSize: '0.75rem', marginTop: '0.2rem' }}>
            Bu ailede {family.length} bağlantılı kavram ({storedIds.length} defterde kayıtlı)
          </div>
          {storedIds.length >= 2 ? (
            <button
              className="btn gradient block"
              style={{ marginTop: '0.8rem' }}
              onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: storedIds })}
            >
              <Play size={15} fill="currentColor" /> Bu Kelime Ailesini Çalış ({storedIds.length} kelime)
            </button>
          ) : null}
        </div>

        {synonyms.length > 0 ? (
          <>
            <div className="section-head"><span className="section-title">Eş Anlamlılar (≈)</span></div>
            <div className="family-grid">
              {synonyms.map((n) => (
                <button
                  key={n.label}
                  className="card family-node syn"
                  onClick={() => n.word ? setSelectedId(n.word.id) : speak(n.label)}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>
                    {n.word?.article ? `${n.word.article} ` : ''}{n.label}
                  </div>
                  <div className="muted" style={{ fontSize: '0.72rem', marginTop: '0.15rem' }}>
                    {n.word ? meaning(n.word) : 'Seslendirmek için dokun'}
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : null}

        {antonyms.length > 0 ? (
          <>
            <div className="section-head"><span className="section-title">Zıt Anlamlılar (↔)</span></div>
            <div className="family-grid">
              {antonyms.map((n) => (
                <button
                  key={n.label}
                  className="card family-node ant"
                  onClick={() => n.word ? setSelectedId(n.word.id) : speak(n.label)}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>
                    {n.word?.article ? `${n.word.article} ` : ''}{n.label}
                  </div>
                  <div className="muted" style={{ fontSize: '0.72rem', marginTop: '0.15rem' }}>
                    {n.word ? meaning(n.word) : 'Seslendirmek için dokun'}
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : null}

        {relatives.length > 0 ? (
          <>
            <div className="section-head"><span className="section-title">Akraba & Türev Kelimeler</span></div>
            <div className="family-grid">
              {relatives.map((n) => (
                <button
                  key={n.label}
                  className="card family-node"
                  onClick={() => n.word ? setSelectedId(n.word.id) : speak(n.label)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.3rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.86rem' }}>
                      {n.word?.article ? `${n.word.article} ` : ''}{n.label}
                    </span>
                    {n.relation === 'stem' ? <span className="level-chip">Kök</span> : null}
                  </div>
                  <div className="muted" style={{ fontSize: '0.72rem', marginTop: '0.15rem' }}>
                    {n.word ? meaning(n.word) : 'Seslendirmek için dokun'}
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
