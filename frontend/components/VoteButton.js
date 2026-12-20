import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import styles from './VoteButton.module.css';

const KEY = 'unsung-xi:votes';
const readVotes = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
};
const saveVote = (id, on) => {
  try {
    const all = readVotes();
    if (on) all[id] = 1; else delete all[id];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* private mode */ }
};

export default function VoteButton({ id, votes: initial, disabled, large }) {
  const [votes, setVotes] = useState(initial || 0);
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { setVoted(Boolean(readVotes()[id])); }, [id]);
  useEffect(() => { setVotes(initial || 0); }, [initial]);

  async function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (busy || disabled) return;
    const next = !voted;
    setBusy(true);
    setMsg('');
    // Show the change straight away; undo it if the server says no.
    setVoted(next);
    setVotes(v => v + (next ? 1 : -1));
    try {
      const res = await api.vote(id, next ? 'up' : 'down');
      setVotes(res.votes);
      setVoted(res.voted);
      saveVote(id, res.voted);
    } catch (err) {
      setVoted(!next);
      setVotes(v => v + (next ? -1 : 1));
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className={styles.wrap}>
      <button
        type="button"
        className={`${styles.btn} ${voted ? styles.on : ''} ${large ? styles.large : ''}`}
        onClick={toggle}
        disabled={busy || disabled}
        aria-pressed={voted}
        title={disabled ? 'Voting opens once the database is connected' : voted ? 'Remove your vote' : 'Upvote this hero'}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1L11 8H1L6 1Z" fill="currentColor" /></svg>
        <span>{votes}</span>
        <span className={styles.label}>{voted ? 'voted' : 'upvote'}</span>
      </button>
      {msg && <span className={styles.msg} role="alert">{msg}</span>}
    </span>
  );
}
