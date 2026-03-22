import Head from 'next/head';
import Navbar from '../../../components/Navbar';
import MatchCard from '../../../components/MatchCard';
import { initials, SIGNAL_META } from '../../../lib/heroScore';
import styles from '../../../styles/Player.module.css';

export default function PlayerPage({ stats }) {
  if (!stats) return (
    <>
      <Navbar />
      <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--ink-muted)' }}>
        Player not found.
      </div>
    </>
  );

  return (
    <>
      <Head><title>{stats.player} — Unsung XI</title></Head>
      <Navbar />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.profile}>
            <div className={styles.avatarLg}>{initials(stats.player)}</div>
            <div>
              <h1 className={styles.name}>{stats.player}</h1>
              <div className={styles.formats}>
                {stats.formats.map(f => (
                  <span key={f} className="badge badge-format">{f}</span>
                ))}
              </div>
            </div>
            <div className={styles.profileStats}>
              <div className={styles.pStat}>
                <span className={styles.pStatVal}>{stats.avgHeroScore}</span>
                <span className={styles.pStatLabel}>avg hero score</span>
              </div>
              <div className={styles.pStat}>
                <span className={styles.pStatVal}>{stats.totalMatches}</span>
                <span className={styles.pStatLabel}>matches</span>
              </div>
              <div className={styles.pStat}>
                <span className={styles.pStatVal}>{stats.totalVotes}</span>
                <span className={styles.pStatLabel}>total votes</span>
              </div>
            </div>
          </div>

          <div className={styles.signalFreq}>
            <h3 className={styles.freqTitle}>Signal frequency</h3>
            <div className={styles.freqBars}>
              {Object.entries(stats.signalFrequency).map(([k, v]) => (
                <div key={k} className={styles.freqItem}>
                  <span className={`badge ${SIGNAL_META[k]?.cls}`}>{SIGNAL_META[k]?.label}</span>
                  <div className={styles.freqBarWrap}>
                    <div
                      className={styles.freqBar}
                      style={{ width: `${stats.totalMatches > 0 ? (v / stats.totalMatches) * 100 : 0}%` }}
                    />
                  </div>
                  <span className={styles.freqCount}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <h2 className={styles.matchesTitle}>All matches</h2>
          <div className={styles.grid}>
            {stats.matches.map(m => <MatchCard key={m._id} match={m} />)}
          </div>
        </div>
      </main>
    </>
  );
}

export async function getServerSideProps({ params }) {
  const API = process.env.NEXT_PUBLIC_API_URL || '';
  try {
    const res = await fetch(`${API}/api/players/${encodeURIComponent(params.name)}`);
    if (!res.ok) return { props: { stats: null } };
    const stats = await res.json();
    return { props: { stats } };
  } catch {
    return { props: { stats: null } };
  }
}
