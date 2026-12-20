import Link from 'next/link';
import Layout from '../../../components/Layout';
import MatchCard from '../../../components/MatchCard';
import { initials, SIGNAL_META } from '../../../lib/heroScore';
import styles from '../../../styles/Player.module.css';

export default function PlayerPage({ stats, mode, name }) {
  if (!stats) return (
    <Layout title="Player not found" mode={mode}>
      <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--ink-muted)' }}>
        <p>No unsung performances logged for {name} yet.</p>
        <p style={{ marginTop: 16 }}><Link href="/submit" className="btn-primary">Nominate them</Link></p>
      </div>
    </Layout>
  );

  return (
    <Layout title={stats.player} description={`${stats.player}: ${stats.totalMatches} unsung performances, average hero score ${stats.avgHeroScore}.`} mode={mode}>
      <div className={styles.main}>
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
            {stats.matches.map(m => <MatchCard key={m._id} match={m} readOnly={mode === 'demo'} />)}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ params, res }) {
  const { player, mode } = await import('../../../lib/server/store');
  const name = String(params.name || '');
  let stats = null;
  try {
    stats = await player(name);
  } catch (e) {
    console.error('[player]', e.message);
  }
  if (!stats) res.statusCode = 404;
  return { props: { stats, mode: mode(), name } };
}
