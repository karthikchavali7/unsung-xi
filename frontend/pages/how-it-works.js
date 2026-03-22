import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import styles from '../styles/HowItWorks.module.css';

const SIGNALS = [
  { key: 'economy', cls: 'badge-economy', label: 'Tight economy', max: 30,
    desc: 'Economy rate vs format par rate. More overs bowled = higher weight. 0 wickets + economy under par = maximum points. The bowler who went for 3.8 in 15 Test overs with no wickets matters more than you think.' },
  { key: 'partnership', cls: 'badge-partnership', label: 'Partnership anchor', max: 25,
    desc: 'Runs contributed in a key partnership when not top scorer. Rewards the supporting batsman who allowed the striker to attack. The quiet 40 that enabled a Kohli century.' },
  { key: 'fielding', cls: 'badge-fielding', label: 'Fielding impact', max: 25,
    desc: 'Catches × 8 + run-outs × 12. Fielding almost never gets MOM credit. A run-out at a crucial moment is worth more than most boundaries. We score it accordingly.' },
  { key: 'dots', cls: 'badge-dots', label: 'Dot ball pressure', max: 20,
    desc: 'Dot ball percentage of total deliveries bowled. In T20 cricket especially, 50%+ dot ball rate builds pressure that forces reckless shots — setting up wickets for others.' },
];

export default function HowItWorks() {
  return (
    <>
      <Head><title>How it works — Unsung XI</title></Head>
      <Navbar />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.intro}>
            <h1 className={styles.title}>How hero<br />scores work</h1>
            <p className={styles.sub}>
              The hero score (0–100) doesn't measure how many wickets or runs. It measures how much a player shaped the match in ways the scoreboard doesn't capture.
            </p>
          </div>

          <div className={styles.signals}>
            {SIGNALS.map(s => (
              <div key={s.key} className={styles.signalCard}>
                <div className={styles.signalHeader}>
                  <span className={`badge ${s.cls}`}>{s.label}</span>
                  <span className={styles.maxPts}>{s.max} pts max</span>
                </div>
                <p className={styles.signalDesc}>{s.desc}</p>
                <div className={styles.maxBar}>
                  <div className={styles.maxBarFill} style={{ width: `${s.max}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className={styles.note}>
            <h2 className={styles.noteTitle}>The key insight</h2>
            <p>A player who takes 3 wickets will often score lower than one who bowled 10 economical overs with 45% dots — because the 3-wicket haul already gets the glory. This system deliberately ignores what gets celebrated and rewards only what gets ignored.</p>
          </div>

          <div className={styles.cta}>
            <Link href="/submit" className="btn-primary">Submit a hero</Link>
            <Link href="/" className="btn-ghost">Browse matches</Link>
          </div>
        </div>
      </main>
    </>
  );
}
