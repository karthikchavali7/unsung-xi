import { useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '../lib/api';
import { computeHeroScore } from '../lib/heroScore';
import styles from './SubmitForm.module.css';

const FIELD = (id, label, type = 'number', placeholder = '0') => ({ id, label, type, placeholder });

export default function SubmitForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);

  const [form, setForm] = useState({
    player: '', format: 'ODI', teams: '', result: '',
    runs: '', ballsFaced: '', partnershipRuns: '', wasTopScorer: false,
    overs: '', runsConceded: '', wickets: '', dotBalls: '',
    catches: '', runOuts: '', why: '',
  });

  function set(k, v) {
    const updated = { ...form, [k]: v };
    setForm(updated);
    const nums = {
      overs: parseFloat(updated.overs) || 0,
      runsConceded: parseInt(updated.runsConceded) || 0,
      wickets: parseInt(updated.wickets) || 0,
      dotBalls: parseInt(updated.dotBalls) || 0,
      catches: parseInt(updated.catches) || 0,
      runOuts: parseInt(updated.runOuts) || 0,
      partnershipRuns: parseInt(updated.partnershipRuns) || 0,
      wasTopScorer: updated.wasTopScorer,
      format: updated.format,
    };
    setPreview(computeHeroScore(nums));
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.player.trim() || !form.teams.trim()) {
      setError('Player name and teams are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        runs: parseInt(form.runs) || 0,
        ballsFaced: parseInt(form.ballsFaced) || 0,
        partnershipRuns: parseInt(form.partnershipRuns) || 0,
        overs: parseFloat(form.overs) || 0,
        runsConceded: parseInt(form.runsConceded) || 0,
        wickets: parseInt(form.wickets) || 0,
        dotBalls: parseInt(form.dotBalls) || 0,
        catches: parseInt(form.catches) || 0,
        runOuts: parseInt(form.runOuts) || 0,
      };
      await api.createMatch(payload);
      router.push('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      {preview && (
        <div className={styles.preview}>
          <div className={styles.previewScore}>{preview.total}</div>
          <div className={styles.previewLabel}>live hero score</div>
          <div className={styles.previewBars}>
            {Object.entries(preview.breakdown).map(([k, v]) => (
              <div key={k} className={styles.previewItem}>
                <div className={styles.previewBarWrap}>
                  <div className={styles.previewBar} style={{ height: `${v * 2}px` }} />
                </div>
                <span>{k.slice(0,3)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Match details</h3>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label>Player name *</label>
            <input value={form.player} onChange={e => set('player', e.target.value)} placeholder="e.g. Ravindra Jadeja" />
          </div>
          <div className={styles.field}>
            <label>Format</label>
            <select value={form.format} onChange={e => set('format', e.target.value)}>
              {['Test','ODI','T20I','IPL'].map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label>Teams *</label>
            <input value={form.teams} onChange={e => set('teams', e.target.value)} placeholder="India vs Australia" />
          </div>
          <div className={styles.field}>
            <label>Result</label>
            <input value={form.result} onChange={e => set('result', e.target.value)} placeholder="India won by 5 wickets" />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Batting</h3>
        <div className={styles.grid3}>
          {[FIELD('runs','Runs scored'), FIELD('ballsFaced','Balls faced'), FIELD('partnershipRuns','Partnership runs (your share)')].map(f => (
            <div key={f.id} className={styles.field}>
              <label>{f.label}</label>
              <input type="number" min="0" value={form[f.id]} onChange={e => set(f.id, e.target.value)} placeholder="0" />
            </div>
          ))}
        </div>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.wasTopScorer} onChange={e => set('wasTopScorer', e.target.checked)} />
          Was top scorer in the innings?
        </label>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Bowling</h3>
        <div className={styles.grid4}>
          {[FIELD('overs','Overs','number'), FIELD('runsConceded','Runs conceded'), FIELD('wickets','Wickets'), FIELD('dotBalls','Dot balls')].map(f => (
            <div key={f.id} className={styles.field}>
              <label>{f.label}</label>
              <input type="number" min="0" step={f.id === 'overs' ? '0.1' : '1'} value={form[f.id]} onChange={e => set(f.id, e.target.value)} placeholder="0" />
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Fielding</h3>
        <div className={styles.grid2}>
          {[FIELD('catches','Catches'), FIELD('runOuts','Run-outs')].map(f => (
            <div key={f.id} className={styles.field}>
              <label>{f.label}</label>
              <input type="number" min="0" value={form[f.id]} onChange={e => set(f.id, e.target.value)} placeholder="0" />
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>The real story</h3>
        <div className={styles.field}>
          <label>Why was this player the unsung hero?</label>
          <textarea
            value={form.why}
            onChange={e => set('why', e.target.value)}
            placeholder="e.g. His tight spell in overs 15-20 dried up runs when Australia were set to take the game away..."
            rows={4}
          />
        </div>
      </section>

      {error && <p className={styles.error}>{error}</p>}

      <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={loading}>
        {loading ? 'Submitting...' : 'Submit hero'}
      </button>
    </form>
  );
}
