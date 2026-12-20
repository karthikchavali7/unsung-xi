import Link from 'next/link';
import Layout from '../components/Layout';
import styles from '../styles/HowItWorks.module.css';

const SIGNALS = [
  { key: 'economy', cls: 'badge-economy', label: 'Tight economy', max: 30,
    desc: 'Economy rate against a par for the format (Test 3.0, ODI 5.5, T20I 8.5, IPL 9.0), from 2 overs up. More overs carry more weight, and a wicketless spell under par gets a bonus, because nobody else will credit it.' },
  { key: 'partnership', cls: 'badge-partnership', label: 'Partnership anchor', max: 25,
    desc: 'One point per 4 runs a player added to a key partnership, only if they weren’t their side’s top scorer. It rewards the batter who held an end while someone else made the headlines. Scorecards don’t record partnerships, so auto-picked heroes score 0 here.' },
  { key: 'fielding', cls: 'badge-fielding', label: 'Fielding impact', max: 25,
    desc: 'Catches (and stumpings) are worth 8 points each and run-outs 12. Fielding almost never wins the award, but a run-out at the right moment can be worth more than any boundary.' },
  { key: 'dots', cls: 'badge-dots', label: 'Dot ball pressure', max: 20,
    desc: 'Share of balls bowled that were dots, from 1 over up. A high dot-ball rate builds pressure that leads to wickets at the other end. Most live scorecards don’t include dots, so auto-picked heroes usually score 0 here.' },
];

export default function HowItWorks({ mode }) {
  return (
    <Layout title="How hero scores work" description="How Unsung XI scores the players the scoreboard ignores." mode={mode}>
      <div className={styles.main}>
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

          <div className={styles.note}>
            <h2 className={styles.noteTitle}>Where heroes come from</h2>
            <p>Fans nominate heroes with their figures and the story behind them. Once a day, Unsung XI can also read finished matches from CricAPI and pick the best hero score among players who weren’t their side’s top scorer. Those carry an “auto” tag. Each fan can upvote a hero once.</p>
          </div>

          <div className={styles.cta}>
            <Link href="/submit" className="btn-primary">Nominate a hero</Link>
            <Link href="/" className="btn-ghost">Browse matches</Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export async function getServerSideProps() {
  const { mode } = await import('../lib/server/store');
  return { props: { mode: mode() } };
}
