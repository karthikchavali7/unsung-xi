# Unsung XI — the real match winners

Unsung XI celebrates cricketers who shaped a match without being named Player of the Match:
the bowler who strangled a chase, the batter who held an end, the fielder whose run-out turned the game.

Fans nominate heroes with their figures and the story behind them, the app gives each performance a
**hero score** out of 100, and fans upvote the ones they agree with. The best eleven form **the Unsung XI**.

## What's in it

- **Heroes**: browse, search and filter by format or signal; filters live in the URL so views can be shared.
- **The Unsung XI**: the eleven best distinct players, each by their single best performance, by format.
- **Hero pages**: full breakdown of where the points came from, voting and a share button.
- **Player pages and leaderboard**: every logged performance per player, ranked by average hero score.
- **Nominate**: a form with a live hero-score preview and validation (cricket overs notation, dots vs balls).
- **Live scores** and a **daily auto-pick** of heroes from finished matches (needs a CricAPI key).

## How it's built

One Next.js app (Pages Router) in `frontend/`. The pages and the API (`/api/*`) deploy together on Vercel,
so there is no separate backend to host.

```
frontend/
├── pages/            # /, /xi, /hero/[id], /player/[name], /leaderboard, /submit, /how-it-works
│   └── api/          # matches, votes, players, xi, live, health, cron/sync
├── components/       # Layout, Navbar, MatchCard, VoteButton, ScoreBreakdown, SubmitForm, LiveScores
├── lib/heroScore.js  # the hero score, shared by the form preview and the API
├── lib/server/       # MongoDB models, data access, CricAPI client, scorecard hero extractor, sync
└── scripts/          # one-off maintenance (dedupe-synced.js)
```

### Modes

- **Demo** (no `MONGODB_URI`): read-only, serves built-in sample heroes. Voting and nominations are off.
- **Live** (`MONGODB_URI` set): everything on. Votes are one per visitor per hero (stored in MongoDB),
  nominations and votes are rate-limited per IP, and only whitelisted fields are accepted.

### Environment variables

See `frontend/.env.example`. All are optional; set them in Vercel → Project → Settings → Environment Variables.

| Variable | Turns on |
|---|---|
| `MONGODB_URI` | Real data, voting, nominations |
| `CRICAPI_KEY` | Live scores and the daily auto-pick |
| `CRON_SECRET` | The daily sync at `/api/cron/sync` (Vercel Cron sends it automatically) |
| `ADMIN_KEY` | Admin calls via `x-admin-key`: deleting a hero, triggering a sync |

Never commit real values.

## Hero score

Four signals, 100 points in all:

| Signal | Max | How |
|---|---|---|
| Tight economy | 30 | Economy vs a format par (Test 3.0, ODI 5.5, T20I 8.5, IPL 9.0), from 2 overs; bonus for a wicketless spell under par |
| Partnership anchor | 25 | 1 point per 4 partnership runs, only when not the side's top scorer |
| Fielding impact | 25 | 8 per catch or stumping, 12 per run-out |
| Dot ball pressure | 20 | Share of balls bowled that were dots, from 1 over |

Auto-picked heroes come from CricAPI scorecards, which don't record partnerships or dot balls, so those
two signals are 0 for them.

## Local development

```bash
cd frontend
npm install
cp .env.example .env.local   # fill in what you need, or leave it empty for demo mode
npm run dev                  # http://localhost:3000
```
