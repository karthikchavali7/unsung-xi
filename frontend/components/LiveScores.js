import { useState, useEffect } from 'react';
import styles from './LiveScores.module.css';

const API = process.env.NEXT_PUBLIC_API_URL || '';

export default function LiveScores() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState(null);
  const [error, setError] = useState('');

  async function fetchLive() {
    try {
      const res = await fetch(`${API}/api/live`);
      const data = await res.json();
      setMatches(data.matches || []);
      setFetchedAt(data.fetchedAt);
      setError('');
    } catch (e) {
      setError('Could not fetch live scores');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLive();
    const interval = setInterval(fetchLive, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className={styles.wrap}>
      {[...Array(3)].map((_, i) => (
        <div key={i} className={styles.skeleton} />
      ))}
    </div>
  );

  if (error) return (
    <div className={styles.error}>{error}</div>
  );

  if (matches.length === 0) return (
    <div className={styles.empty}>No live matches right now. Check back soon.</div>
  );

  return (
    <div className={styles.wrap}>
      {fetchedAt && (
        <p className={styles.updated}>
          Updated {new Date(fetchedAt).toLocaleTimeString()} · auto-refreshes every 60s
        </p>
      )}
      <div className={styles.grid}>
        {matches.map(m => (
          <div key={m.id} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={`${styles.statusDot} ${m.matchEnded ? styles.ended : m.matchStarted ? styles.live : styles.upcoming}`} />
              <span className={styles.status}>
                {m.matchEnded ? 'Ended' : m.matchStarted ? 'Live' : 'Upcoming'}
              </span>
              <span className={styles.format}>{m.matchType?.toUpperCase()}</span>
            </div>

            <div className={styles.teams}>
              {(m.teams || []).map((team, i) => {
                const scoreObj = (m.score || []).find(s =>
                  s.inning?.toLowerCase().includes(team.toLowerCase().split(' ')[0])
                );
                return (
                  <div key={i} className={styles.teamRow}>
                    <span className={styles.teamName}>{team}</span>
                    {scoreObj && (
                      <span className={styles.teamScore}>
                        {scoreObj.r}/{scoreObj.w}
                        <span className={styles.teamOvers}> ({scoreObj.o} ov)</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <p className={styles.matchStatus}>{m.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}