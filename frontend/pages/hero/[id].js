import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import VoteButton from '../../components/VoteButton';
import ScoreBreakdown from '../../components/ScoreBreakdown';
import ShareButton from '../../components/ShareButton';
import { SIGNAL_META, FORMAT_PAR, initials, economy, dotPct, roleOf } from '../../lib/heroScore';
import styles from '../../styles/Hero.module.css';

// Plain-language reasons behind each signal's points.
function reasons(m) {
  const out = [];
  const b = m.heroBreakdown || {};
  if (b.economy) out.push(`Went at ${economy(m.overs, m.runsConceded)} an over across ${m.overs} overs, against a ${m.format} par of ${FORMAT_PAR[m.format]}.`);
  if (b.dots) out.push(`${m.dotBalls} dot balls, ${dotPct(m)}% of everything they bowled.`);
  if (b.partnership) out.push(`${m.partnershipRuns} runs in a supporting stand without being the top scorer.`);
  if (b.fielding) out.push(`${m.catches || 0} catch${m.catches === 1 ? '' : 'es'} and ${m.runOuts || 0} run-out${m.runOuts === 1 ? '' : 's'} in the field.`);
  return out;
}

export default function HeroPage({ match, mode }) {
  const { query } = useRouter();
  if (!match) {
    return (
      <Layout title="Hero not found" mode={mode}>
        <div className="container"><div className={styles.notFound}>
          <h1>That hero isn’t here</h1>
          <p>It may have been removed, or the link is incomplete.</p>
          <Link href="/" className="btn-primary">Browse heroes</Link>
        </div></div>
      </Layout>
    );
  }

  const why = reasons(match);
  const title = `${match.player}, ${match.teams}`;
  const desc = match.why || `Hero score ${match.heroScore}/100 in ${match.teams}.`;

  return (
    <Layout title={title} description={desc} mode={mode}>
      <div className="container">
        {query.new && (
          <div className={styles.thanks} role="status">
            Thanks for the nomination. Share it so fans can vote {match.player} up the table.
          </div>
        )}
        <Link href="/" className={styles.back}>← All heroes</Link>

        <header className={styles.head}>
          <div className={styles.avatar} aria-hidden="true">{initials(match.player)}</div>
          <div className={styles.headText}>
            <div className={styles.badges}>
              <span className="badge badge-format">{match.format}</span>
              <span className={`badge ${styles.role}`}>{roleOf(match)}</span>
              {match.submittedBy === 'cricapi-sync' && <span className={`badge ${styles.role}`}>picked from scorecard</span>}
            </div>
            <h1 className={styles.name}>
              <Link href={`/player/${encodeURIComponent(match.player)}`}>{match.player}</Link>
            </h1>
            <p className={styles.match}>{match.teams}{match.result ? ` · ${match.result}` : ''}</p>
          </div>
          <div className={styles.scoreBox}>
            <span className={styles.score}>{match.heroScore}</span>
            <span className={styles.scoreLabel}>hero score</span>
          </div>
        </header>

        <div className={styles.actions}>
          <VoteButton id={match._id} votes={match.votes} disabled={mode === 'demo'} large />
          <ShareButton title={title} text={`${match.player}: the unsung hero of ${match.teams}`} />
        </div>

        <div className={styles.layout}>
          <section className={styles.panel}>
            <h2 className={styles.h2}>The story</h2>
            {match.why ? <blockquote className={styles.why}>{match.why}</blockquote> : <p className={styles.muted}>No story added yet.</p>}
            {why.length > 0 && (
              <>
                <h3 className={styles.h3}>Where the points came from</h3>
                <ul className={styles.reasons}>{why.map(r => <li key={r}>{r}</li>)}</ul>
              </>
            )}
            <div className={styles.signals}>
              {(match.signals || []).map(s => <span key={s} className={`badge ${SIGNAL_META[s]?.cls}`}>{SIGNAL_META[s]?.label}</span>)}
            </div>
          </section>

          <aside className={styles.panel}>
            <h2 className={styles.h2}>Score breakdown</h2>
            <ScoreBreakdown breakdown={match.heroBreakdown} />
            <h3 className={styles.h3}>Figures</h3>
            <dl className={styles.figures}>
              <div><dt>Bowling</dt><dd>{match.wickets || 0}/{match.runsConceded || 0} ({match.overs || 0} ov)</dd></div>
              <div><dt>Economy</dt><dd>{economy(match.overs, match.runsConceded)}</dd></div>
              <div><dt>Batting</dt><dd>{match.runs || 0} ({match.ballsFaced || 0})</dd></div>
              <div><dt>Dot balls</dt><dd>{match.dotBalls || 0}</dd></div>
              <div><dt>Partnership</dt><dd>{match.partnershipRuns || '—'}</dd></div>
              <div><dt>Catches</dt><dd>{match.catches || 0}</dd></div>
              <div><dt>Run-outs</dt><dd>{match.runOuts || 0}</dd></div>
              <div><dt>Votes</dt><dd>{match.votes || 0}</dd></div>
            </dl>
            <Link href="/how-it-works" className={styles.how}>How hero scores work →</Link>
          </aside>
        </div>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ params, res }) {
  const { getMatch, mode } = await import('../../lib/server/store');
  let match = null;
  try {
    match = await getMatch(String(params.id));
  } catch (e) {
    console.error('[hero]', e.message);
  }
  if (!match) res.statusCode = 404;
  return { props: { match, mode: mode() } };
}
