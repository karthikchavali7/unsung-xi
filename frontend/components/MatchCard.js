import { useState } from 'react';
import { api } from '../lib/api';
import { SIGNAL_META, initials, economy } from '../lib/heroScore';
import styles from './MatchCard.module.css';

export default function MatchCard({ match: initial }) {
  const [match, setMatch] = useState(initial);
  const [voted, setVoted] = useState(false);
  const [voting, setVoting] = useState(false);

  async function handleVote() {
    if (voting) return;
    setVoting(true);
    try {
      const direction = voted ? 'down' : 'up';
      const res = await api.vote(match._id, direction);
      setMatch(m => ({ ...m, votes: res.votes }));
      setVoted(v => !v);
    } catch (e) {
      console.error(e);
    } finally {
      setVoting(false);
    }
  }

  const econ = economy(match.overs, match.runsConceded);
  const dotPct = match.overs > 0
    ? Math.round((match.dotBalls / Math.round(match.overs * 6)) * 100)
    : 0;

  return (
    <article className={styles.card}>
      <div className={styles.heroBar} style={{ width: `${match.heroScore}%` }} />

      <div className={styles.header}>
        <div className={styles.avatar}>{initials(match.player)}</div>
        <div className={styles.meta}>
          <div className={styles.nameRow}>
            <span className={styles.name}>{match.player}</span>
            <span className={`badge badge-format ${styles.formatBadge}`}>{match.format}</span>
          </div>
          <div className={styles.matchInfo}>{match.teams} · {match.result}</div>
        </div>
        <div className={styles.scoreWrap}>
          <span className={styles.score}>{match.heroScore}</span>
          <span className={styles.scoreLabel}>hero score</span>
        </div>
      </div>

      <div className={styles.signals}>
        {(match.signals || []).map(s => (
          <span key={s} className={`badge ${SIGNAL_META[s]?.cls}`}>
            {SIGNAL_META[s]?.label}
          </span>
        ))}
      </div>

      <div className={styles.stats}>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{econ}</span>
          <span className={styles.statLabel}>economy</span>
          <span className={styles.statSub}>{match.overs}ov / {match.wickets}wk</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{match.dotBalls}</span>
          <span className={styles.statLabel}>dot balls</span>
          <span className={styles.statSub}>{dotPct}% of balls</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{match.partnershipRuns || '—'}</span>
          <span className={styles.statLabel}>partnership</span>
          <span className={styles.statSub}>{match.wasTopScorer ? 'top scorer' : 'supporting'}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{match.catches}c / {match.runOuts}ro</span>
          <span className={styles.statLabel}>fielding</span>
          <span className={styles.statSub}>catches / run-outs</span>
        </div>
      </div>

      {match.why && (
        <blockquote className={styles.why}>"{match.why}"</blockquote>
      )}

      <div className={styles.footer}>
        <button
          className={`${styles.upvote} ${voted ? styles.voted : ''}`}
          onClick={handleVote}
          disabled={voting}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1L11 8H1L6 1Z" fill="currentColor" />
          </svg>
          {match.votes} upvotes
        </button>
        <div className={styles.breakdown}>
          {['economy', 'partnership', 'fielding', 'dots'].map(k => (
            <div key={k} className={styles.bdItem} title={k}>
              <div
                className={styles.bdBar}
                style={{ height: `${(match.heroBreakdown?.[k] || 0) * 2}px` }}
              />
              <span className={styles.bdLabel}>{match.heroBreakdown?.[k] || 0}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
