# Binary Perps Competition Dashboard

A standalone Next.js dashboard for the Binary Perps trading competition.

## Run locally

Requirements: Node.js 20+ and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Then open:

- `http://localhost:3000/` for mock leaderboard data
- `http://localhost:3000/?source=database` for the local canary database preview

Add the read-only database connection and temporary test dates to `.env.local`. Environment files
are ignored by Git.

Useful checks:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## What is built

- Competition UI with upcoming, live, completed, empty, loading, and error states
- Five Bound Bunny prize assets
- Decimal-safe scoring and deterministic ranking
- Server-only, read-only connector to the canary `which_firsts` MongoDB collection
- Masked public wallet labels; participants are grouped internally by `accountId`
- Tests covering the scoring, data mapping, and dashboard components

Current scoring assumes that only positive `actuals.netProceeds` from `won` positions resolved
inside the competition window count. Losses, cash-outs, and other states score zero. Competition
dates and the final tie-break rule still need to be confirmed before launch.

## Helpful BE data API

- **Current connector:** read-only canary MongoDB
- **Expected connector:** official public, read-only BE API

The preferred endpoint is a single competition dashboard response, for example:

```text
GET /api/competitions/binary-perps/current
```

It should return:

- Competition ID, status, start time, end time, prize count, and `updatedAt`
- Ranked leaderboard rows containing a masked wallet, decimal-string score, winning-position count,
  last scoring-win time, and prize-position flag
- Total participant count

The endpoint should be deterministic, safe to poll approximately every 30 seconds, and should not
expose internal `accountId` values. Once available, it will replace the MongoDB connector without
changing the dashboard UI.
