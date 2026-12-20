import { SIGNAL_META, SIGNAL_MAX } from '../lib/heroScore';
import styles from './ScoreBreakdown.module.css';

// Four horizontal bars, each filled against that signal's maximum.
export default function ScoreBreakdown({ breakdown = {}, compact, dark }) {
  return (
    <div className={`${styles.list} ${compact ? styles.compact : ''} ${dark ? styles.dark : ''}`}>
      {Object.keys(SIGNAL_MAX).map(k => {
        const v = breakdown[k] || 0;
        return (
          <div key={k} className={styles.row}>
            <span className={styles.label}>{compact ? SIGNAL_META[k].short : SIGNAL_META[k].label}</span>
            <span className={styles.track}>
              <span className={`${styles.fill} ${styles[k]}`} style={{ width: `${(v / SIGNAL_MAX[k]) * 100}%` }} />
            </span>
            <span className={styles.val}>{v}<span className={styles.max}>/{SIGNAL_MAX[k]}</span></span>
          </div>
        );
      })}
    </div>
  );
}
