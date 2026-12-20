import Layout from '../components/Layout';
import SubmitForm from '../components/SubmitForm';
import styles from '../styles/Submit.module.css';

export default function SubmitPage({ mode }) {
  return (
    <Layout title="Nominate a hero" description="Nominate a cricketer who won the match without the award." mode={mode}>
      <div className={styles.main}>
        <div className="container">
          <div className={styles.layout}>
            <div className={styles.sidebar}>
              <h1 className={styles.title}>Nominate<br />a hero</h1>
              <p className={styles.sub}>
                Enter their figures and the score updates as you type. It rewards what the scoreboard ignores, not wickets or big totals.
              </p>
              <div className={styles.signals}>
                {[
                  { color: '#085041', bg: '#E1F5EE', label: 'Tight economy', desc: 'Bowled miserly overs without wickets' },
                  { color: '#3C3489', bg: '#EEEDFE', label: 'Partnership anchor', desc: 'Held the other end without top-scoring' },
                  { color: '#712B13', bg: '#FAECE7', label: 'Fielding impact', desc: 'Crucial catches and run-outs' },
                  { color: '#633806', bg: '#FAEEDA', label: 'Dot ball pressure', desc: 'Built pressure over after over' },
                ].map(s => (
                  <div key={s.label} className={styles.signal} style={{ background: s.bg }}>
                    <span className={styles.signalLabel} style={{ color: s.color }}>{s.label}</span>
                    <span className={styles.signalDesc} style={{ color: s.color, opacity: 0.7 }}>{s.desc}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.formWrap}>
              <SubmitForm disabled={mode === 'demo'} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export async function getServerSideProps() {
  const { mode } = await import('../lib/server/store');
  return { props: { mode: mode() } };
}
