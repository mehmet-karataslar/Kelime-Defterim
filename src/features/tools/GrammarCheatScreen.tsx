import { useMemo, useState } from 'react';
import { BookType, Search, Sparkles } from 'lucide-react';
import { buildNounDeclension, buildVerbConjugation, detectArticleRule } from '../../core/germanGrammar';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { ArticleBadge, TopBar } from '../../shared/ui';

type GMode = 'noun' | 'verb';

export default function GrammarCheatScreen() {
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const [mode, setMode] = useState<GMode>('noun');
  const [query, setQuery] = useState('Bescheinigung');

  const matchedWord = useMemo(() => {
    const clean = query.trim().replace(/^(der|die|das)\s+/i, '').toLocaleLowerCase('de-DE');
    if (!clean) return undefined;
    return words.find((w) => w.german.toLocaleLowerCase('de-DE') === clean);
  }, [query, words]);

  const rule = useMemo(() => detectArticleRule(query), [query]);
  const nounArticle = matchedWord?.article ?? rule?.article ?? 'der';
  const nounRows = useMemo(
    () => buildNounDeclension(query || 'Beispiel', nounArticle, matchedWord?.noun?.plural, matchedWord?.noun?.nDeclension),
    [query, nounArticle, matchedWord],
  );
  const verbRows = useMemo(
    () => buildVerbConjugation(query || 'machen', matchedWord?.verb),
    [query, matchedWord],
  );

  const quickExamples = mode === 'noun'
    ? ['Bescheinigung', 'Verantwortung', 'Freiheit', 'Möglichkeit', 'Dokument', 'Mädchen', 'Standpunkt']
    : ['machen', 'arbeiten', 'widersprechen', 'einreichen', 'können', 'sein', 'haben'];

  return (
    <div className="screen">
      <TopBar title="Gramer & Çekim Asistanı" icon={<BookType size={19} />} onBack={back} />
      <div className="screen-body no-nav">
        <div className="segmented anim-in" style={{ marginTop: '0.85rem' }}>
          <button className={mode === 'noun' ? 'active' : ''} onClick={() => { setMode('noun'); setQuery('Bescheinigung'); }}>
            İsim · Artikel & Hâl
          </button>
          <button className={mode === 'verb' ? 'active' : ''} onClick={() => { setMode('verb'); setQuery('widersprechen'); }}>
            Fiil · 4 Zaman Çekimi
          </button>
        </div>

        <div className="search-bar" style={{ marginTop: '0.7rem' }}>
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'noun' ? 'İsim yaz (ör. Zeitung, Dokument)…' : 'Fiil yaz (ör. gehen, einhalten)…'}
          />
        </div>

        <div className="filter-row" style={{ marginTop: '0.45rem' }}>
          {quickExamples.map((ex) => (
            <button key={ex} className={`filter-chip ${query === ex ? 'active' : ''}`} onClick={() => setQuery(ex)}>
              {ex}
            </button>
          ))}
        </div>

        {mode === 'noun' ? (
          <div className="anim-in-1" style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div className="card" style={{ padding: '0.95rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.4rem' }}>
                <ArticleBadge article={nounArticle} solid lg />
                <strong style={{ fontSize: '1.15rem' }}>{query.trim().replace(/^(der|die|das)\s+/i, '') || '—'}</strong>
                {matchedWord ? <span className="chip green">Defterden</span> : null}
              </div>
              {rule ? (
                <div className="grammar-rule-banner">
                  <Sparkles size={14} />
                  <span>
                    <strong>{rule.suffix}</strong> → <strong>{rule.article}</strong> ({rule.confidence}) · {rule.ruleTr}
                  </span>
                </div>
              ) : (
                <div className="muted" style={{ fontSize: '0.76rem' }}>
                  Bu kelime için kesin son ek kuralı yok. Artikel varsayılan/defterden gösteriliyor.
                </div>
              )}
            </div>

            <div className="card grammar-table-card">
              <div className="grammar-table-title">Nominativ / Akkusativ / Dativ / Genitiv</div>
              <div className="grammar-table-scroll">
                <table className="grammar-table">
                  <thead>
                    <tr>
                      <th>Hâl</th>
                      <th>Belirli</th>
                      <th>Belirsiz</th>
                      <th>Çoğul</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nounRows.map((r) => (
                      <tr key={r.caseName}>
                        <td><strong>{r.caseName}</strong><br /><span className="muted-3">{r.question}</span></td>
                        <td>{r.singularDef}</td>
                        <td>{r.singularIndef}</td>
                        <td>{r.pluralDef}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="anim-in-1 card grammar-table-card" style={{ marginTop: '0.75rem' }}>
            <div className="grammar-table-title">
              {query || '—'} · Çekim Tablosu {matchedWord ? '(Defterden)' : '(Tahmini)'}
            </div>
            <div className="grammar-table-scroll">
              <table className="grammar-table">
                <thead>
                  <tr>
                    <th>Şahıs</th>
                    <th>Präsens</th>
                    <th>Präteritum</th>
                    <th>Perfekt</th>
                    <th>Konj. II</th>
                  </tr>
                </thead>
                <tbody>
                  {verbRows.map((r) => (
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
