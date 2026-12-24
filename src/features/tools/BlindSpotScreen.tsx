import { useMemo } from 'react';
import {
  Crosshair, Play, Headphones, PenLine, Tag, AlertTriangle,
} from 'lucide-react';
import { analyzeBlindSpots } from '../../core/blindSpots';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useMeaning } from '../../localization';
import { ArticleBadge, TopBar } from '../../shared/ui';
import { startPodcast } from '../favorites/podcastEngine';

export default function BlindSpotScreen() {
  const { back, push } = useNav();
  const words = useStore((s) => s.words);
  const logs = useStore((s) => s.reviewLogs);
  const confusions = useStore((s) => s.confusions);
  const meaning = useMeaning();

  const report = useMemo(() => analyzeBlindSpots(words, logs, confusions), [words, logs, confusions]);

  return (
    <div className="screen">
      <TopBar title="Kör Nokta Radarı" icon={<Crosshair size={19} />} onBack={back} />
      <div className="screen-body no-nav">
        <div className="card blindspot-hero anim-in" style={{ marginTop: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.06em', opacity: 0.9 }}>
            <AlertTriangle size={13} /> SON 14 GÜN TEŞHİSİ · {report.totalLogs14d} TEKRAR
          </div>
          <p style={{ fontSize: '0.88rem', lineHeight: 1.45, marginTop: '0.45rem', fontWeight: 600 }}>
            {report.diagnosisSummary.replace(/\*\*/g, '')}
          </p>
          {report.prescriptionIds.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.8rem' }}>
              <button
                className="btn white"
                style={{ fontSize: '0.78rem', padding: '0.6rem' }}
                onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: report.prescriptionIds })}
              >
                <Play size={14} fill="currentColor" /> 3 dk Reçete
              </button>
              <button
                className="fav-mode-pill"
                onClick={() => startPodcast({ queueIds: report.prescriptionIds })}
              >
                <Headphones size={14} /> Podcast Dinle
              </button>
            </div>
          ) : null}
        </div>

        <div className="section-head"><span className="section-title">Artikel Doğruluk Radarı</span></div>
        <div className="card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {report.articleStats.map((st) => (
            <div key={st.key} className="radar-bar-row">
              <span className={`article-badge solid ${st.key}`} style={{ minWidth: '2.5rem', textAlign: 'center' }}>{st.key}</span>
              <div className="radar-track">
                <div
                  className="radar-fill"
                  style={{
                    width: `${st.accuracy >= 0 ? st.accuracy : 0}%`,
                    background: st.accuracy < 0 ? 'var(--bar-idle)' : st.accuracy >= 80 ? 'var(--green)' : st.accuracy >= 60 ? 'var(--amber)' : 'var(--rose)',
                  }}
                />
              </div>
              <strong style={{ minWidth: '3rem', textAlign: 'right', fontSize: '0.8rem' }}>
                {st.accuracy >= 0 ? `%${st.accuracy}` : '—'}
              </strong>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem', marginTop: '0.7rem' }}>
          <button className="card quick-card violet" onClick={() => push({ name: 'articleSwipe' })}>
            <span className="quick-icon"><Tag size={18} /></span>
            <span>Artikel Refleks</span>
          </button>
          <button className="card quick-card blue" onClick={() => push({ name: 'prepTrainer' })}>
            <span className="quick-icon"><PenLine size={18} /></span>
            <span>Edat + Hâl</span>
          </button>
        </div>

        {report.levelStats.length > 0 ? (
          <>
            <div className="section-head"><span className="section-title">Seviye Bazlı Başarı</span></div>
            <div className="card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {report.levelStats.map((st) => (
                <div key={st.key} className="radar-bar-row">
                  <span className="level-chip" style={{ minWidth: '2.8rem', textAlign: 'center' }}>{st.label}</span>
                  <div className="radar-track">
                    <div
                      className="radar-fill"
                      style={{
                        width: `${st.accuracy}%`,
                        background: st.accuracy >= 80 ? 'var(--green)' : st.accuracy >= 60 ? 'var(--amber)' : 'var(--rose)',
                      }}
                    />
                  </div>
                  <strong style={{ minWidth: '3rem', textAlign: 'right', fontSize: '0.8rem' }}>%{st.accuracy}</strong>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {report.hardestWords.length > 0 ? (
          <>
            <div className="section-head"><span className="section-title">En Çok Takıldıkların ({report.hardestWords.length})</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {report.hardestWords.map((w) => (
                <button key={w.id} className="card word-card" onClick={() => push({ name: 'wordDetail', id: w.id })}>
                  <div className="word-main">
                    <div className="word-top">
                      <ArticleBadge article={w.article} />
                      <span className="word-german">{w.german}</span>
                    </div>
                    <div className="word-meaning">{meaning(w)}</div>
                  </div>
                  <span className="chip rose">{w.stats.wrong} yanlış</span>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
