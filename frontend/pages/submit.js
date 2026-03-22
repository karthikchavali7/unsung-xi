import Head from 'next/head';
import Navbar from '../components/Navbar';
import SubmitForm from '../components/SubmitForm';
import styles from '../styles/Submit.module.css';

export default function SubmitPage() {
  return (
    <>
      <Head>
        <title>Submit a hero — Unsung XI</title>
      </Head>
      <Navbar />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.layout}>
            <div className={styles.sidebar}>
              <h1 className={styles.title}>Submit<br />a hero</h1>
              <p className={styles.sub}>
                Enter the raw stats. We'll calculate the hero score automatically — rewarding what the scoreboard ignores.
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
              <SubmitForm />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
