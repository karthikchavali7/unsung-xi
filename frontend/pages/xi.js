import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import Layout from '../components/Layout';
import { fetcher } from '../lib/api';
import { FORMATS, initials, SIGNAL_META } from '../lib/heroScore';
import styles from '../styles/XI.module.css';

export default function XIPage({ initial, mode }) {
  const [format, setFormat] = useState('');
  const { data } = useSWR(`/api/xi${format ? `?format=${format}` : ''}`, fetcher, {
    fallbackData: format ? undefined : initial,
    keepPreviousData: true,
  });
  const xi = data || { team: [], openSlots: 11, captainId: null };

  return (
    <Layout title="The Unsung XI" description="The best eleven unsung heroes, picked by hero score." mode={mode}>
      <div className="container">
        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>The Unsung XI</h1>
            <p className={styles.sub}>
              Eleven players, each picked for their single best unsung performance. Ranked by hero score,
              with fan votes breaking ties. The top scorer captains the side.
            </p>
          </div>
          <div className={styles.formats} role="group" aria-label="Format">
            {['', ...FORMATS].map(f => (
              <button key={f || 'all'} className={`${styles.fmt} ${format === f ? styles.fmtOn : ''}`}
                onClick={() => setFormat(f)} aria-pressed={format === f}>
                {f || 'All formats'}
              </button>
            ))}
          </div>
        </header>

        <ol className={styles.sheet}>
          {xi.team.map((m, i) => (
            <li key={m._id} className={styles.row}>
              <span className={styles.num}>{i + 1}</span>
              <span className={styles.avatar} aria-hidden="true">{initials(m.player)}</span>
              <span className={styles.who}>
                <Link href={`/player/${encodeURIComponent(m.player)}`} className={styles.player}>
                  {m.player}{m._id === xi.captainId && <span className={styles.captain} title="Captain"> (c)</span>}
                </Link>
                <span className={styles.meta}>{m.role} · {m.format} · {m.teams}</span>
              </span>
              <span className={styles.signals}>
                {(m.signals || []).slice(0, 2).map(s => (
                  <span key={s} className={`badge ${SIGNAL_META[s]?.cls}`}>{SIGNAL_META[s]?.label}</span>
                ))}
              </span>
              <Link href={`/hero/${m._id}`} className={styles.score} aria-label={`${m.player}, hero score ${m.heroScore}`}>
                {m.heroScore}
              </Link>
            </li>
          ))}
          {[...Array(xi.openSlots)].map((_, i) => (
            <li key={`open-${i}`} className={`${styles.row} ${styles.open}`}>
              <span className={styles.num}>{xi.team.length + i + 1}</span>
              <span className={styles.avatar} aria-hidden="true">?</span>
              <span className={styles.who}>
                <span className={styles.player}>Open slot</span>
                <span className={styles.meta}>Know someone who deserves it?</span>
              </span>
              <span />
              <Link href="/submit" className={styles.nominate}>Nominate</Link>
            </li>
          ))}
        </ol>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ res }) {
  const { pickXI, mode } = await import('../lib/server/store');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  try {
    return { props: { initial: await pickXI(), mode: mode() } };
  } catch (e) {
    console.error('[xi]', e.message);
    return { props: { initial: { team: [], openSlots: 11, captainId: null }, mode: mode() } };
  }
}
