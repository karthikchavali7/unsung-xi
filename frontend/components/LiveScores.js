import useSWR from 'swr';
import { fetcher } from '../lib/api';
import styles from './LiveScores.module.css';

function scoreFor(team, score = []) {
  const t = team.toLowerCase();
  return score.filter(s => (s.inning || '').toLowerCase().startsWith(t));
}

export default function LiveScores() {
  const { data, error, isLoading } = useSWR('/api/live', fetcher, { refreshInterval: 60000 });

  if (isLoading) return (
    <div className={styles.wrap}>{[...Array(3)].map((_, i) => <div key={i} className={styles.skeleton} />)}</div>
  );
  if (error) return <div className={styles.error}>Live scores are unavailable right now.</div>;
  if (data && data.available === false) return (
    <div className={styles.empty}>Live scores switch on once a CricAPI key is added.</div>
  );
  const matches = data?.matches || [];
  if (!matches.length) return <div className={styles.empty}>No live matches right now. Check back soon.</div>;

  return (
    <div className={styles.wrap}>
      {data.fetchedAt && (
        <p className={styles.updated}>Updated {new Date(data.fetchedAt).toLocaleTimeString()} · refreshes every minute</p>
      )}
      <div className={styles.grid}>
        {matches.map(m => (
          <div key={m.id} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={`${styles.statusDot} ${m.matchEnded ? styles.ended : m.matchStarted ? styles.live : styles.upcoming}`} />
              <span className={styles.status}>{m.matchEnded ? 'Ended' : m.matchStarted ? 'Live' : 'Upcoming'}</span>
              <span className={styles.format}>{(m.matchType || '').toUpperCase()}</span>
            </div>
            <div className={styles.teams}>
              {(m.teams || []).map(team => (
                <div key={team} className={styles.teamRow}>
                  <span className={styles.teamName}>{team}</span>
                  <span className={styles.teamScore}>
                    {scoreFor(team, m.score).map((s, i) => (
                      <span key={i}>{i > 0 ? ' & ' : ''}{s.r}/{s.w}<span className={styles.teamOvers}> ({s.o})</span></span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
            <p className={styles.matchStatus}>{m.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
