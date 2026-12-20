import Head from 'next/head';
import Link from 'next/link';
import Navbar from './Navbar';
import styles from './Layout.module.css';

const SITE = 'Unsung XI';

export default function Layout({ title, description, mode, children }) {
  const fullTitle = title ? `${title} · ${SITE}` : `${SITE} · The real match winners`;
  const desc = description || 'Celebrating the cricketers who won matches without the Player of the Match award.';
  return (
    <>
      <Head>
        <title>{fullTitle}</title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <Navbar />
      {mode === 'demo' && (
        <div className={styles.demo} role="status">
          You’re looking at sample heroes. Voting and nominations open once the database is connected.
        </div>
      )}
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <div className="container">
          <span>Unsung XI celebrates what the scoreboard ignores.</span>
          <span className={styles.footLinks}>
            <Link href="/how-it-works">How scores work</Link>
            <Link href="/submit">Nominate a hero</Link>
          </span>
        </div>
      </footer>
    </>
  );
}
