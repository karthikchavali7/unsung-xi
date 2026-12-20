import { useState } from 'react';

export default function ShareButton({ title, text, className }) {
  const [done, setDone] = useState('');

  async function share() {
    const url = window.location.href.split('?')[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setDone('Link copied');
    } catch {
      setDone('');
      return;
    }
    setTimeout(() => setDone(''), 2000);
  }

  return (
    <button type="button" className={className || 'btn-ghost'} onClick={share}>
      {done || 'Share'}
    </button>
  );
}
