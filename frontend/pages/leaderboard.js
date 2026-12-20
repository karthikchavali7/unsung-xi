import Link from 'next/link';
import Layout from '../components/Layout';
import { initials } from '../lib/heroScore';
import styles from '../styles/Leaderboard.module.css';

export default function Leaderboard({ players, mode }) {
  return (
    <Layout title="Leaderboard" description="Unsung legends ranked by average hero score." mode={mode}>
      <div className={styles.main}>
        <div className="container">
          <h1 className={styles.title}>Unsung legends</h1>
          <p className={styles.sub}>Ranked by average hero score across every logged performance.</p>
          {players.length === 0 && <p className={styles.sub}>No players yet. <Link href="/submit">Nominate the first hero.</Link></p>}

          <div className={styles.table}>
            <div className={styles.thead}>
              <span>#</span>
              <span>Player</span>
              <span>Matches</span>
              <span>Avg score</span>
              <span>Best</span>
              <span>Votes</span>
              <span>Formats</span>
            </div>
            {players.map((p, i) => (
              <Link key={p.player} href={`/player/${encodeURIComponent(p.player)}`} className={styles.row}>
                <span className={styles.rank}>
                  {i === 0 ? '★' : i + 1}
                </span>
                <div className={styles.playerCell}>
                  <div className={styles.avatar}>{initials(p.player)}</div>
                  <span className={styles.playerName}>{p.player}</span>
                </div>
                <span className={styles.num}>{p.appearances}</span>
                <span className={styles.scoreCell}>
                  <span className={styles.avgScore}>{p.avgHeroScore}</span>
                  <div className={styles.scoreBar}>
                    <div className={styles.scoreBarFill} style={{ width: `${p.avgHeroScore}%` }} />
                  </div>
                </span>
                <span className={styles.num}>{p.topScore}</span>
                <span className={styles.num}>{p.totalVotes}</span>
                <span className={styles.formats}>
                  {p.formats.map(f => (
                    <span key={f} className={`badge badge-format ${styles.fmtBadge}`}>{f}</span>
                  ))}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ res }) {
  const { leaderboard, mode } = await import('../lib/server/store');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  try {
    return { props: { players: await leaderboard(), mode: mode() } };
  } catch (e) {
    console.error('[leaderboard]', e.message);
    return { props: { players: [], mode: mode() } };
  }
}
