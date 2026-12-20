import Link from 'next/link';
import { SIGNAL_META, initials, economy, dotPct } from '../lib/heroScore';
import VoteButton from './VoteButton';
import ScoreBreakdown from './ScoreBreakdown';
import styles from './MatchCard.module.css';

export default function MatchCard({ match, readOnly }) {
  const auto = match.submittedBy === 'cricapi-sync';
  return (
    <article className={styles.card}>
      <div className={styles.heroBar} style={{ width: `${match.heroScore}%` }} />

      <div className={styles.header}>
        <div className={styles.avatar} aria-hidden="true">{initials(match.player)}</div>
        <div className={styles.meta}>
          <div className={styles.nameRow}>
            <Link href={`/player/${encodeURIComponent(match.player)}`} className={styles.name}>{match.player}</Link>
            <span className={`badge badge-format ${styles.formatBadge}`}>{match.format}</span>
            {auto && <span className={`badge ${styles.autoBadge}`} title="Picked automatically from a live scorecard">auto</span>}
          </div>
          <div className={styles.matchInfo}>{match.teams}{match.result ? ` · ${match.result}` : ''}</div>
        </div>
        <Link href={`/hero/${match._id}`} className={styles.scoreWrap} aria-label={`Hero score ${match.heroScore}, open details`}>
          <span className={styles.score}>{match.heroScore}</span>
          <span className={styles.scoreLabel}>hero score</span>
        </Link>
      </div>

      {(match.signals || []).length > 0 && (
        <div className={styles.signals}>
          {match.signals.map(s => (
            <span key={s} className={`badge ${SIGNAL_META[s]?.cls}`}>{SIGNAL_META[s]?.label}</span>
          ))}
        </div>
      )}

      <div className={styles.stats}>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{economy(match.overs, match.runsConceded)}</span>
          <span className={styles.statLabel}>economy</span>
          <span className={styles.statSub}>{match.overs || 0} ov · {match.wickets || 0} wk</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{match.dotBalls || 0}</span>
          <span className={styles.statLabel}>dot balls</span>
          <span className={styles.statSub}>{dotPct(match)}% of balls</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{match.partnershipRuns || match.runs || 0}</span>
          <span className={styles.statLabel}>{match.partnershipRuns ? 'partnership' : 'runs'}</span>
          <span className={styles.statSub}>{match.wasTopScorer ? 'top scorer' : 'supporting role'}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statVal}>{match.catches || 0}c · {match.runOuts || 0}ro</span>
          <span className={styles.statLabel}>fielding</span>
          <span className={styles.statSub}>catches · run-outs</span>
        </div>
      </div>

      {match.why && <blockquote className={styles.why}>{match.why}</blockquote>}

      <ScoreBreakdown breakdown={match.heroBreakdown} compact />

      <div className={styles.footer}>
        <VoteButton id={match._id} votes={match.votes} disabled={readOnly} />
        <Link href={`/hero/${match._id}`} className={styles.more}>Full story →</Link>
      </div>
    </article>
  );
}
