import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useSWRInfinite from 'swr/infinite';
import Layout from '../components/Layout';
import MatchCard from '../components/MatchCard';
import LiveScores from '../components/LiveScores';
import { fetcher } from '../lib/api';
import { FORMATS, SIGNALS, SIGNAL_META } from '../lib/heroScore';
import styles from '../styles/Home.module.css';

const PAGE = 12;
const pick = (v, list, fallback = '') => (typeof v === 'string' && list.includes(v) ? v : fallback);

export default function Home({ initial, stats, mode, query }) {
  const router = useRouter();
  const [tab, setTab] = useState('heroes');
  const [format, setFormat] = useState(query.format);
  const [signal, setSignal] = useState(query.signal);
  const [sort, setSort] = useState(query.sort);
  const [q, setQ] = useState(query.q);
  const [debouncedQ, setDebouncedQ] = useState(query.q);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  // Keep the filters in the URL so a filtered view can be shared.
  useEffect(() => {
    const next = Object.fromEntries(Object.entries({ format, signal, q: debouncedQ, sort: sort === 'votes' ? '' : sort }).filter(([, v]) => v));
    router.replace({ pathname: '/', query: next }, undefined, { shallow: true, scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format, signal, debouncedQ, sort]);

  const params = new URLSearchParams(Object.entries({ format, signal, q: debouncedQ, sort, limit: PAGE }).filter(([, v]) => v));
  const sameAsInitial = format === query.format && signal === query.signal && debouncedQ === query.q && sort === query.sort;

  const { data, size, setSize, isLoading, isValidating, error } = useSWRInfinite(
    (i, prev) => (prev && i + 1 > prev.pagination.pages ? null : `/api/matches?${params}&page=${i + 1}`),
    fetcher,
    { fallbackData: sameAsInitial ? [initial] : undefined, revalidateFirstPage: false },
  );

  const pages = data || [];
  const matches = pages.flatMap(p => p.matches || []);
  const total = pages[0]?.pagination?.total ?? 0;
  const hasMore = matches.length < total;
  const filtered = Boolean(format || signal || debouncedQ);

  return (
    <Layout mode={mode}>
      <div className="container">
        <header className={styles.hero}>
          <div className={styles.heroText}>
            <p className={styles.kicker}>No award. No headlines.</p>
            <h1 className={styles.heroTitle}>The real<br />match winners</h1>
            <p className={styles.heroSub}>
              The spell that strangled a chase. The run-out that turned a game. Unsung XI ranks the players
              who shaped a match without ever being named Player of the Match.
            </p>
            <div className={styles.heroCtas}>
              <Link href="/xi" className="btn-primary">See the Unsung XI</Link>
              <Link href="/submit" className="btn-ghost">Nominate a hero</Link>
            </div>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}><span className={styles.heroStatVal}>{stats.heroes}</span><span className={styles.heroStatLabel}>heroes logged</span></div>
            <div className={styles.heroStat}><span className={styles.heroStatVal}>{stats.players}</span><span className={styles.heroStatLabel}>players</span></div>
            <div className={styles.heroStat}><span className={styles.heroStatVal}>{stats.votes}</span><span className={styles.heroStatLabel}>fan votes</span></div>
          </div>
        </header>

        <div className={styles.tabBar} role="tablist">
          <button role="tab" aria-selected={tab === 'heroes'} className={`${styles.tabBtn} ${tab === 'heroes' ? styles.tabActive : ''}`} onClick={() => setTab('heroes')}>
            Unsung heroes
          </button>
          <button role="tab" aria-selected={tab === 'live'} className={`${styles.tabBtn} ${tab === 'live' ? styles.tabActive : ''}`} onClick={() => setTab('live')}>
            <span className={styles.liveDot} /> Live scores
          </button>
        </div>

        {tab === 'live' ? <LiveScores /> : (
          <>
            <div className={styles.filters}>
              <input className={styles.search} type="search" aria-label="Search player or teams"
                placeholder="Search a player or team…" value={q} onChange={e => setQ(e.target.value)} />
              <select aria-label="Format" value={format} onChange={e => setFormat(e.target.value)}>
                <option value="">All formats</option>
                {FORMATS.map(f => <option key={f}>{f}</option>)}
              </select>
              <select aria-label="Signal" value={signal} onChange={e => setSignal(e.target.value)}>
                <option value="">All signals</option>
                {SIGNALS.map(s => <option key={s} value={s}>{SIGNAL_META[s].label}</option>)}
              </select>
              <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
                <option value="votes">Most upvoted</option>
                <option value="score">Highest hero score</option>
                <option value="recent">Newest</option>
              </select>
            </div>

            {filtered && !isLoading && (
              <p className={styles.resultCount}>
                {total} {total === 1 ? 'hero' : 'heroes'} found ·{' '}
                <button className={styles.clear} onClick={() => { setFormat(''); setSignal(''); setQ(''); }}>Clear filters</button>
              </p>
            )}

            {error ? (
              <div className={styles.empty}><p>Couldn’t load heroes. Please refresh.</p></div>
            ) : isLoading && !matches.length ? (
              <div className={styles.loading}>{[...Array(4)].map((_, i) => <div key={i} className={styles.skeleton} />)}</div>
            ) : matches.length === 0 ? (
              <div className={styles.empty}>
                <p>{filtered ? 'No heroes match those filters.' : 'No heroes yet.'}</p>
                <Link href="/submit" className="btn-primary">Nominate the first one</Link>
              </div>
            ) : (
              <>
                <div className={styles.grid}>
                  {matches.map(m => <MatchCard key={m._id} match={m} readOnly={mode === 'demo'} />)}
                </div>
                {hasMore && (
                  <div className={styles.more}>
                    <button className="btn-ghost" onClick={() => setSize(size + 1)} disabled={isValidating}>
                      {isValidating ? 'Loading…' : `Show more (${total - matches.length} left)`}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ query, res }) {
  const { listMatches, stats, mode } = await import('../lib/server/store');
  const clean = {
    format: pick(query.format, FORMATS),
    signal: pick(query.signal, SIGNALS),
    sort: pick(query.sort, ['votes', 'score', 'recent'], 'votes'),
    q: typeof query.q === 'string' ? query.q.trim().slice(0, 80) : '',
  };
  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
  try {
    const [initial, s] = await Promise.all([listMatches({ ...clean, page: 1, limit: PAGE }), stats()]);
    return { props: { initial, stats: s, mode: mode(), query: clean } };
  } catch (e) {
    console.error('[home]', e.message);
    return { props: { initial: { matches: [], pagination: { total: 0, page: 1, pages: 0 } },
      stats: { heroes: 0, players: 0, votes: 0 }, mode: mode(), query: clean } };
  }
}
