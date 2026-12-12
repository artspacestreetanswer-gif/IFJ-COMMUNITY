# IFJ Community — Central Platform Integration

**Target:** one Community codebase with standalone hosting and mounted-module modes.
**Mounted path:** `/community/*`; API namespace: `/api/community/*`.
**Standalone:** dedicated Cloudflare Worker configured by `wrangler.toml`.
**Database:** dedicated Supabase project `ruqomiqjvuwhkpiaalgu`, isolated from IFJ Core.
**Creator:** Drianda Alpha (RIAN) · Street Answer Artspace (SAA).

## Architecture status

- The standalone Worker adapter, Wrangler configuration, route mapping, and automated route-isolation tests are implemented in this repository.
- Latest CI on the current development branch passed. A real Cloudflare staging deployment and live smoke test are still pending.
- Mounted mode is prepared as an integration contract; it still requires a separate reviewed change in the IFJ Core repository.
- No IFJ Core production code has been changed, no Community database migration has been applied, and no deployment has been performed.

## Route contract

| URL | Purpose |
|---|---|
| `/community` | Community home |
| `/community/aduan` | Complaint information / currently disabled intake |
| `/community/arsip` | Community knowledge archive |
| `/community/direktori` | Assistance directory |
| `/community/intelligence` | Local-first Intelligence Workbench |
| `/community/kotak-alat` | Civic tools directory |
| `/community/organisasi` | Local-first organizing workspace |
| `/community/osint` | Local-first OSINT Recon |
| `/community/uruswarga` | Coming Soon |
| `/api/community/*` | Community server API namespace |

Standalone additionally maps `/`, `/intelligence`, `/kotak-alat`, `/organisasi`, and `/osint` to the same assets. Deep links and refresh behavior are covered by worker tests.

## Supabase separation

Apply migrations in order only to the dedicated Community Supabase project, after reviewing them:

1. `database/supabase/001_community_schema.sql`
2. `database/supabase/002_community_operations.sql`

The migrations create isolated `community_*` tables and enable RLS. Public access is limited to explicitly public, verified/published records. Reports and audit/editorial events have no public access policy. **These migrations have not yet been applied.**

The current read-only adapter requires only these server-side variables:

- `IFJ_COMMUNITY_SUPABASE_URL`
- `IFJ_COMMUNITY_SUPABASE_ANON_KEY` (publishable/anon key)

The current adapter does not require a service-role key. Never put any secret in browser code, HTML, static files, or this repository.

## Standalone deployment

The standalone target uses `wrangler.toml`, `src/community/standalone-worker.mjs`, and static assets in `public/`. It has no D1 binding and deliberately returns 404 for legacy `/api/*` endpoints outside the Community namespace. Complaint intake and tracking return 503 until a reviewed secure workflow exists.

See [Standalone Deployment Guide](STANDALONE_DEPLOYMENT.md). Deploy first to a staging Worker, configure the two Community Supabase secrets, and complete all route/API/security smoke tests before considering production use.

## Mounted integration steps

The Core repository must be changed separately and reviewed before deployment:

1. Copy or publish `public/community/` into the Core static asset build.
2. Register the `/community/*` route map and preserve direct refresh/deep links.
3. Delegate only `/api/community/*` to `handleCommunityApi`.
4. Configure the two Community Supabase variables in the Core server runtime.
5. Keep existing Core routes, APIs, database, and authentication behavior unchanged.
6. Run Core build, route-refresh, API regression, and staging tests.

The Core repository is not part of this Community PR. Do not merge, deploy, or modify Core as part of standalone staging.

## Safety gates

- No public direct insert/select access to complaint records.
- No public complaint intake or tracking until server-side validation, rate limiting, abuse controls, consent, audit, and retention/deletion procedures are reviewed.
- Human review before publication or referral.
- No automatic public publication of allegations or evidence.
- No government surveillance, covert tracking, profiling, impersonation, forgery, or claims of official authority.
- Public directory entries and events must use verified information and general locations; do not publish private contact details or meeting locations.

## Local checks

Use Node.js 20 or newer:

```sh
npm run check:syntax
npm test
npx wrangler dev
```

CI runs syntax and unit tests. A green CI run is not a substitute for staging, RLS verification, or a production security review.
