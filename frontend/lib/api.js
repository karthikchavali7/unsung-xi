// The API lives in this same Next.js app, so every call is same-origin.
async function apiFetch(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  getMatches: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return apiFetch(`/matches${qs ? `?${qs}` : ''}`);
  },
  getMatch: id => apiFetch(`/matches/${encodeURIComponent(id)}`),
  createMatch: body => apiFetch('/matches', { method: 'POST', body: JSON.stringify(body) }),
  vote: (id, direction) =>
    apiFetch(`/matches/${encodeURIComponent(id)}/vote`, { method: 'POST', body: JSON.stringify({ direction }) }),
  getLeaderboard: () => apiFetch('/players/leaderboard'),
  getPlayer: name => apiFetch(`/players/${encodeURIComponent(name)}`),
  getXI: format => apiFetch(`/xi${format ? `?format=${encodeURIComponent(format)}` : ''}`),
};

export const fetcher = url => fetch(url).then(r => {
  if (!r.ok) throw new Error('Request failed');
  return r.json();
});
