# DealRadar

A web-based e-commerce price tracking and smart alert system that lets users paste any product URL, track its price history, and receive in-app alerts when prices drop.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/deal-radar run dev` — run the frontend (port 19606)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)
- Required env: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — Clerk auth (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Clerk Auth
- DB: PostgreSQL + Drizzle ORM
- Frontend: React 18 + Vite 5 + Tailwind CSS 4 + Recharts
- Auth: Clerk (email/password + OAuth)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — Source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle ORM table definitions (products, priceHistory, notifications)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/scraper.ts` — Product URL scraper (deterministic demo fallback)
- `artifacts/deal-radar/src/` — React frontend
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — Generated Zod schemas (do not edit)

## Architecture decisions

- OpenAPI-first: all API contracts defined in `openapi.yaml`, both client hooks and server Zod validators are generated from it
- Demo scraper fallback: real scraping is not available, so the scraper uses a deterministic algorithm (URL hash → price + title) so the app is always fully functional
- Clerk auth proxy: all Clerk traffic routes through `/api/__clerk` on the Express server, allowing a single domain for auth and API
- Price history: every scrape (initial + refresh) appends a row to `price_history`, enabling full chart data
- Notifications: generated on server side when a refresh detects a price drop, target reached, or back-in-stock event

## Product

DealRadar lets authenticated users:
1. Paste any product URL → auto-extracts title, price, image, stock status
2. Set optional target price alerts
3. View a full price history AreaChart per product
4. Receive in-app notifications for price drops, target reached, and back-in-stock events
5. Mark notifications as read individually or all at once
6. Manually refresh product prices on demand

## User preferences

- Deep navy + emerald green color scheme
- Space Grotesk for headings, Inter for body
- Demo scraping fallback (isDemo=true products show a "Demo data" chip)

## Gotchas

- Always run `pnpm run typecheck:libs` after editing schema files before typechecking the API server
- After editing `openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen` before touching routes
- The Clerk "development keys" warning in browser console is expected and normal in dev

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
