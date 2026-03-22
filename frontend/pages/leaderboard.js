import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import { initials } from '../lib/heroScore';
import styles from '../styles/Leaderboard.module.css';

export default function Leaderboard({ players }) {
  return (
    <>
      <Head><title>Leaderboard — Unsung XI</title></Head>
      <Navbar />
      <main className={styles.main}>
        <div className="container">
          <h1 className={styles.title}>Unsung legends</h1>
          <p className={styles.sub}>Ranked by average hero score across all logged matches.</p>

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
      </main>
    </>
  );
}

export async function getServerSideProps() {
  const API = process.env.NEXT_PUBLIC_API_URL || '';
  try {
    const res = await fetch(`${API}/api/players/leaderboard`);
    const players = await res.json();
    return { props: { players: Array.isArray(players) ? players : [] } };
  } catch {
    return { props: { players: [] } };
  }
}
