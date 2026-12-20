import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '../lib/api';
import { computeHeroScore, computeSignals, oversToBalls, SIGNAL_META, FORMATS } from '../lib/heroScore';
import ScoreBreakdown from './ScoreBreakdown';
import styles from './SubmitForm.module.css';

const EMPTY = {
  player: '', format: 'T20I', teams: '', result: '',
  runs: '', ballsFaced: '', partnershipRuns: '', wasTopScorer: false,
  overs: '', runsConceded: '', wickets: '', dotBalls: '',
  catches: '', runOuts: '', why: '', website: '',
};

const NUMBER_FIELDS = ['runs', 'ballsFaced', 'partnershipRuns', 'overs', 'runsConceded', 'wickets', 'dotBalls', 'catches', 'runOuts'];

function toPayload(form) {
  const out = { ...form };
  NUMBER_FIELDS.forEach(k => { out[k] = k === 'overs' ? parseFloat(form[k]) || 0 : parseInt(form[k], 10) || 0; });
  return out;
}

function NumberField({ id, label, hint, form, set, step = '1' }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="number" inputMode="decimal" min="0" step={step}
        value={form[id]} onChange={e => set(id, e.target.value)} placeholder="0" />
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

export default function SubmitForm({ disabled }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const payload = useMemo(() => toPayload(form), [form]);
  const preview = useMemo(() => computeHeroScore(payload), [payload]);
  const signals = useMemo(() => computeSignals(payload), [payload]);

  const balls = oversToBalls(payload.overs);
  const oversBad = Math.round((payload.overs % 1) * 10) > 5;
  const dotsBad = payload.dotBalls > balls;

  async function submit(e) {
    e.preventDefault();
    if (!form.player.trim() || !form.teams.trim()) {
      setError('Add the player’s name and the teams.');
      return;
    }
    if (oversBad || dotsBad) {
      setError('Check the bowling figures highlighted above.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const created = await api.createMatch(payload);
      router.push(`/hero/${created._id}?new=1`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.preview} aria-live="polite">
        <div>
          <div className={styles.previewScore}>{preview.total}</div>
          <div className={styles.previewLabel}>live hero score</div>
        </div>
        <div className={styles.previewRight}>
          <ScoreBreakdown breakdown={preview.breakdown} compact dark />
          <div className={styles.previewSignals}>
            {signals.length
              ? signals.map(s => <span key={s} className={`badge ${SIGNAL_META[s].cls}`}>{SIGNAL_META[s].label}</span>)
              : <span className={styles.previewHint}>Add stats to see which signals light up.</span>}
          </div>
        </div>
      </div>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>The match</h3>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="player">Player *</label>
            <input id="player" value={form.player} maxLength={80} onChange={e => set('player', e.target.value)} placeholder="e.g. Axar Patel" />
          </div>
          <div className={styles.field}>
            <label htmlFor="format">Format</label>
            <select id="format" value={form.format} onChange={e => set('format', e.target.value)}>
              {FORMATS.map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="teams">Teams *</label>
            <input id="teams" value={form.teams} maxLength={120} onChange={e => set('teams', e.target.value)} placeholder="India vs England" />
          </div>
          <div className={styles.field}>
            <label htmlFor="result">Result</label>
            <input id="result" value={form.result} maxLength={160} onChange={e => set('result', e.target.value)} placeholder="India won by 7 wickets" />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Bowling</h3>
        <div className={styles.grid4}>
          <div className={`${styles.field} ${oversBad ? styles.bad : ''}`}>
            <label htmlFor="overs">Overs</label>
            <input id="overs" type="number" inputMode="decimal" min="0" step="0.1"
              value={form.overs} onChange={e => set('overs', e.target.value)} placeholder="0" />
            <span className={styles.hint}>{oversBad ? 'Max 5 balls after the dot' : '3.4 = 3 overs 4 balls'}</span>
          </div>
          <NumberField id="runsConceded" label="Runs conceded" form={form} set={set} />
          <NumberField id="wickets" label="Wickets" form={form} set={set} />
          <div className={`${styles.field} ${dotsBad ? styles.bad : ''}`}>
            <label htmlFor="dotBalls">Dot balls</label>
            <input id="dotBalls" type="number" inputMode="numeric" min="0"
              value={form.dotBalls} onChange={e => set('dotBalls', e.target.value)} placeholder="0" />
            {dotsBad && <span className={styles.hint}>More than the {balls} balls bowled</span>}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Batting</h3>
        <div className={styles.grid3}>
          <NumberField id="runs" label="Runs" form={form} set={set} />
          <NumberField id="ballsFaced" label="Balls faced" form={form} set={set} />
          <NumberField id="partnershipRuns" label="Partnership runs" hint="Their share of a key stand" form={form} set={set} />
        </div>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.wasTopScorer} onChange={e => set('wasTopScorer', e.target.checked)} />
          They were their side’s top scorer (partnership points don’t count then)
        </label>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Fielding</h3>
        <div className={styles.grid2}>
          <NumberField id="catches" label="Catches and stumpings" form={form} set={set} />
          <NumberField id="runOuts" label="Run-outs" form={form} set={set} />
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>The real story</h3>
        <div className={styles.field}>
          <label htmlFor="why">Why were they the unsung hero?</label>
          <textarea id="why" rows={4} maxLength={1000} value={form.why} onChange={e => set('why', e.target.value)}
            placeholder="e.g. Bowled the 18th over for 4 runs when the chase needed 12 an over." />
          <span className={styles.hint}>{form.why.length}/1000</span>
        </div>
        {/* Hidden from people; bots tend to fill it in. */}
        <input className={styles.trap} tabIndex={-1} autoComplete="off" aria-hidden="true"
          value={form.website} onChange={e => set('website', e.target.value)} />
      </section>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={loading || disabled}>
        {disabled ? 'Nominations open soon' : loading ? 'Saving…' : 'Nominate this hero'}
      </button>
    </form>
  );
}
