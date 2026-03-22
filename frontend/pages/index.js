import { useState } from 'react';
import useSWR from 'swr';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import MatchCard from '../components/MatchCard';
import LiveScores from '../components/LiveScores';
import styles from '../styles/Home.module.css';

const API = process.env.NEXT_PUBLIC_API_URL || '';
const fetcher = url => fetch(url).then(r => r.json());

export default function Home({ initialMatches, initialTotal }) {
  const [tab, setTab] = useState('heroes');
  const [format, setFormat] = useState('');
  const [signal, setSignal] = useState('');
  const [sort, setSort] = useState('votes');
  const [q, setQ] = useState('');

  const params = new URLSearchParams();
  if (format) params.set('format', format);
  if (signal) params.set('signal', signal);
  if (sort) params.set('sort', sort);
  if (q) params.set('q', q);

  const { data, isLoading } = useSWR(
    `${API}/api/matches?${params}`,
    fetcher,
    { fallbackData: { matches: initialMatches, pagination: { total: initialTotal } } }
  );

  const matches = data?.matches || [];
  const total = data?.pagination?.total || initialTotal;

  return (
    <>
      <Head>
        <title>Unsung XI — The real match winners</title>
        <meta name="description" content="Celebrating cricketers who won matches without getting Man of the Match" />
      </Head>
      <Navbar />
      <main className={styles.main}>
        <div className="container">
          <header className={styles.hero}>
            <div className={styles.heroText}>
              <h1 className={styles.heroTitle}>The real<br />match winners</h1>
              <p className={styles.heroSub}>
                No MOM award. No headlines. Just the players who quietly made the difference.
              </p>
            </div>
            <div className={styles.heroStats}>
              <div className={styles.heroStat}>
                <span className={styles.heroStatVal}>{total}</span>
                <span className={styles.heroStatLabel}>heroes logged</span>
              </div>
            </div>
          </header>

          <div className={styles.tabBar}>
            <button
              className={`${styles.tabBtn} ${tab === 'heroes' ? styles.tabActive : ''}`}
              onClick={() => setTab('heroes')}
            >
              Unsung heroes
            </button>
            <button
              className={`${styles.tabBtn} ${tab === 'live' ? styles.tabActive : ''}`}
              onClick={() => setTab('live')}
            >
              <span className={styles.liveDot} />
              Live scores
            </button>
          </div>

          {tab === 'live' ? (
            <LiveScores />
          ) : (
            <>
              <div className={styles.filters}>
                <input
                  className={styles.search}
                  type="text"
                  placeholder="Search player or teams..."
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
                <select value={format} onChange={e => setFormat(e.target.value)}>
                  <option value="">All formats</option>
                  {['Test','ODI','T20I','IPL'].map(f => <option key={f}>{f}</option>)}
                </select>
                <select value={signal} onChange={e => setSignal(e.target.value)}>
                  <option value="">All signals</option>
                  <option value="economy">Tight economy</option>
                  <option value="partnership">Partnership anchor</option>
                  <option value="fielding">Fielding impact</option>
                  <option value="dots">Dot ball pressure</option>
                </select>
                <select value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="votes">Most upvoted</option>
                  <option value="score">Hero score</option>
                  <option value="recent">Most recent</option>
                </select>
              </div>

              {isLoading ? (
                <div className={styles.loading}>
                  {[...Array(4)].map((_, i) => <div key={i} className={styles.skeleton} />)}
                </div>
              ) : matches.length === 0 ? (
                <div className={styles.empty}>
                  <p>No heroes found. Be the first to submit one.</p>
                </div>
              ) : (
                <div className={styles.grid}>
                  {matches.map(m => <MatchCard key={m._id} match={m} />)}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

export async function getServerSideProps() {
  try {
    const res = await fetch(`${API}/api/matches?sort=votes&limit=20`);
    const data = await res.json();
    return { props: { initialMatches: data.matches || [], initialTotal: data.pagination?.total || 0 } };
  } catch {
    return { props: { initialMatches: [], initialTotal: 0 } };
  }
}