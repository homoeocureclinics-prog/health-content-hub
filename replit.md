# Medical Social Media Content Factory

A professional AI-powered tool that transforms a single medical topic into a post-ready social media bundle — including SEO titles, video scripts, platform captions, hashtags, and AI-generated imagery — with zero manual effort.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/content-factory run dev` — run the frontend (port 24148)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` — auto-provisioned by Replit AI Integrations

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: Replit-provided OpenAI integration (gpt-5.4 for content, gpt-image-1 for images)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/db/src/schema/contentBundles.ts` — DB schema for content bundles
- `artifacts/api-server/src/routes/content/` — Content generation API routes
- `artifacts/api-server/src/routes/content/generate.ts` — AI generation logic (OpenAI + research)
- `artifacts/content-factory/src/` — React frontend

## Architecture decisions

- Research is simulated via OpenAI (GPT-5.4 generates realistic medical research items with real journal URLs) since no Google Search API is available; can be swapped for a real Search API
- Images generated via Replit's OpenAI integration using `gpt-image-1` model and stored as base64 data URLs in the database
- Buffer export generates a JSON payload formatted for Buffer's API bulk scheduling format
- All content (scripts, captions, hashtags, research) stored as JSONB in PostgreSQL for flexible querying

## Product

- **Dashboard**: Enter a medical topic + optional clinic name, click "Generate Everything"
- **Content Bundle**: SEO title, 5-10 hashtags, video script (hook/body/CTA), platform captions for Instagram/LinkedIn/Facebook, AI image, research sources
- **History**: Browse all previously generated bundles with search
- **Detail View**: Full bundle view with copy buttons, image regeneration, and Buffer JSON export
- **Stats**: Total bundles, topics this week, avg hashtags across all generated content

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `openapi.yaml`, always run `pnpm --filter @workspace/api-spec run codegen` before writing backend routes
- Run `pnpm --filter @workspace/db run push` after schema changes
- Image generation uses `gpt-image-1` which returns base64; stored as data URLs in DB (can be large)
- The integrations-openai-ai-server lib requires `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` to be set at server startup

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
