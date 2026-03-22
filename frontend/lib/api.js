const BASE = process.env.NEXT_PUBLIC_API_URL || '';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  getMatches: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/matches${qs ? '?' + qs : ''}`);
  },
  getMatch: (id) => apiFetch(`/matches/${id}`),
  createMatch: (body) => apiFetch('/matches', { method: 'POST', body: JSON.stringify(body) }),
  vote: (id, direction) =>
    apiFetch(`/matches/${id}/vote`, { method: 'PATCH', body: JSON.stringify({ direction }) }),
  getLeaderboard: () => apiFetch('/players/leaderboard'),
  getPlayer: (name) => apiFetch(`/players/${encodeURIComponent(name)}`),
};
