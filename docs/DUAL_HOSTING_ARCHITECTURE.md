# IFJ Community — Dual Hosting Architecture

**Status:** standalone adapter, automated route tests, and Cloudflare Wrangler bundle dry-run are passing in CI. Live staging deployment and browser smoke tests remain pending. Mounted Core integration remains a separate reviewed change.
**Owner:** Drianda Alpha (RIAN) · Street Answer Artspace (SAA)

## Goal

Maintain one Community codebase with two installation modes: standalone hosting with its own hostname, and a mounted module inside IFJ Core at `/community/*`. Both modes share feature code, API handler, security boundaries, and the dedicated Community Supabase database.

## Runtime

- Static UI: `public/community/`.
- Route contract: `module/manifest.json`.
- Server-side read-only data adapter: `src/community/public-data.mjs`.
- Shared API handler: `src/community/http.mjs`.
- Standalone Worker: `src/community/standalone-worker.mjs`.
- Standalone Wrangler config: `wrangler.toml`.
- No D1 binding; the historical D1 prototype is not a fallback.
- Only `IFJ_COMMUNITY_SUPABASE_URL` and `IFJ_COMMUNITY_SUPABASE_ANON_KEY` are required by the current read-only adapter.

## Standalone mode

The Worker serves the Community static assets, maps root and friendly routes, delegates only `/api/community/*` to the shared handler, and returns 404 for unrelated legacy API paths. Report intake and tracking remain 503-disabled. Baseline security headers are added to Worker responses.

Run locally with `npx wrangler dev`. CI runs `npx wrangler@4 deploy --dry-run` to validate the Worker bundle without deploying. Configure the two Community Supabase values as Worker secrets before staging. A real staging deployment and browser smoke tests remain outstanding.

## Mounted IFJ Core mode

The Core server imports `handleCommunityApi` and delegates only `/api/community/*`. Core static routing serves Community assets at `/community/*`. Core's existing routes, APIs, database, and authentication must remain unchanged. This repository does not alter or deploy Core.

## Route contract

| Purpose | Standalone | Mounted |
|---|---|---|
| Home | `/`, `/community` | `/community` |
| Intelligence | `/intelligence` | `/community/intelligence` |
| Kotak Alat | `/kotak-alat` | `/community/kotak-alat` |
| Organisasi | `/organisasi` | `/community/organisasi` |
| OSINT | `/osint` | `/community/osint` |
| API | `/api/community/*` | `/api/community/*` |

Other published module paths, including UrusWarga Coming Soon, are listed in `module/manifest.json`.

## Data and safety

- Both modes use the isolated Community Supabase project and `community_*` tables.
- Public API reads are governed by RLS.
- Complaint intake/tracking remain disabled; no public report data access.
- Never expose service-role credentials. The current adapter uses the anon/publishable key server-side.
- No surveillance, covert tracking, profiling, impersonation, forgery, or claims of official authority.

## Acceptance gates

1. Root and all friendly routes load and survive direct refresh.
2. Mounted route tests prove Core homepage and unrelated routes remain unaffected.
3. Only declared `/api/community/*` endpoints are exposed; legacy `/api/reports*` remains unavailable.
4. Missing Supabase configuration returns a safe unavailable response.
5. RLS is verified against the dedicated Community project.
6. No secret appears in browser assets or responses.
7. CI and staging smoke tests pass before production use.

Implementation in this repository is not proof of a live deployment. Database migrations, staging deployment, and Core integration require separate review and approval.
