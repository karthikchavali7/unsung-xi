# Unsung XI — The Real Match Winners

A full-stack cricket app that celebrates players who won matches without getting Man of the Match. Built with Next.js, Express, and MongoDB.

---

## Project Structure

```
unsung-xi/
├── frontend/          # Next.js app → deploy to Vercel
│   ├── components/    # Navbar, MatchCard, SubmitForm
│   ├── lib/           # API client, hero score utils
│   ├── pages/         # index, submit, leaderboard, how-it-works, player/[name]
│   └── styles/        # CSS modules
└── backend/           # Express API → deploy to Railway
    └── src/
        ├── config/    # MongoDB connection
        ├── controllers/
        ├── models/    # Match schema
        ├── routes/
        ├── scripts/   # seed.js
        └── utils/     # heroScore.js
```

---

## Local Development

### 1. Clone and install

```bash
git clone https://github.com/yourname/unsung-xi.git
cd unsung-xi

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Set up environment variables

**Backend** — create `backend/.env`:
```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/unsung-xi
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Frontend** — create `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Seed the database

```bash
cd backend
node src/scripts/seed.js
```

### 4. Run both servers

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

Open http://localhost:3000

---

## Hero Score Formula

The hero score (0–100) rewards what the scoreboard ignores:

| Signal | Max pts | Measurement |
|---|---|---|
| Tight economy | 30 | Economy vs format par. Bonus for 0 wickets + under par. |
| Partnership anchor | 25 | Partnership runs when not top scorer |
| Fielding impact | 25 | Catches × 8 + run-outs × 12 |
| Dot ball pressure | 20 | Dot ball % of total deliveries |

Format par rates: Test 3.0 · ODI 5.5 · T20I 8.5 · IPL 9.0

---

## API Reference

### Matches

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/matches` | List matches. Query: `format`, `signal`, `sort`, `page`, `limit`, `q` |
| GET | `/api/matches/:id` | Single match |
| POST | `/api/matches` | Submit a match (score computed server-side) |
| PATCH | `/api/matches/:id/vote` | Upvote/downvote. Body: `{ direction: "up" \| "down" }` |
| DELETE | `/api/matches/:id` | Delete a match |

### Players

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/players/leaderboard` | Top 20 players by avg hero score |
| GET | `/api/players/:name` | Player profile + all matches |

### Health

```
GET /api/health → { status: "ok", timestamp: "..." }
```

---

## Deployment

### Backend → Railway

1. Push `backend/` to a GitHub repo (or monorepo)
2. Create a new project on [railway.app](https://railway.app)
3. Connect your repo, set root directory to `backend`
4. Add environment variables in Railway dashboard:
   - `MONGODB_URI` — from MongoDB Atlas
   - `FRONTEND_URL` — your Vercel URL (set after frontend deploy)
   - `NODE_ENV=production`
5. Railway reads `railway.toml` automatically — no extra config needed
6. Note your Railway URL: `https://your-app.railway.app`

### Frontend → Vercel

1. Push `frontend/` to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Set environment variable:
   - `NEXT_PUBLIC_API_URL` = your Railway backend URL
4. Deploy — Vercel detects Next.js automatically

### MongoDB Atlas (free tier)

1. Create account at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free M0 cluster
3. Database Access → add user with read/write
4. Network Access → allow `0.0.0.0/0` (or Railway's IP)
5. Connect → Drivers → copy the connection string
6. Replace `<password>` and use as `MONGODB_URI`

---

## Features

- Submit any match across Test, ODI, T20I, IPL
- Auto-computed hero score from 4 signals
- Browse + filter by format, signal type, sort order
- Upvote community heroes
- Player profile pages with signal frequency breakdown
- Leaderboard ranked by average hero score
- SSR on all listing pages for fast initial load
- Rate limiting + helmet security on API

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 · CSS Modules · SWR |
| Backend | Node.js · Express 4 · Mongoose |
| Database | MongoDB Atlas |
| Frontend deploy | Vercel |
| Backend deploy | Railway |
| Fonts | Syne (display) · DM Sans (body) |
