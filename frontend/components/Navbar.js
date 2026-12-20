import Link from 'next/link';
import { useRouter } from 'next/router';
import styles from './Navbar.module.css';

const LINKS = [
  { href: '/', label: 'Heroes' },
  { href: '/xi', label: 'The XI' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/how-it-works', label: 'How it works' },
];

export default function Navbar() {
  const { pathname } = useRouter();
  const isActive = href => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          <span className={styles.dot} />
          Unsung XI
        </Link>
        <div className={styles.links}>
          {LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`${styles.link} ${isActive(l.href) ? styles.active : ''}`}
              aria-current={isActive(l.href) ? 'page' : undefined}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <Link href="/submit" className={styles.cta}>+ Nominate</Link>
      </div>
    </nav>
  );
}
