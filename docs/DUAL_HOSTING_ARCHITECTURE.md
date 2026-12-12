# IFJ Community — Dual Hosting Architecture

**Status:** implementation specification; not yet deploy-ready.
**Owner:** Drianda Alpha (RIAN) · Street Answer Artspace (SAA)

## Goal

Maintain one Community codebase with two supported installation modes:

1. **Standalone:** deploy the Community site independently, with its own hostname and its own Community Supabase project.
2. **Mounted module:** install the same Community assets and API adapter under `/community/*` and `/api/community/*` on the existing IFJ Core website.

The two modes must share feature code, security boundaries, database schema, and tests. Only the route base and hosting adapter may differ.

## Runtime design

### Shared application layer

- Static UI assets in `public/community/`.
- Friendly route declarations in `module/manifest.json`.
- Server-side, read-only Supabase adapter in `src/community/public-data.mjs`.
- Same-origin API handler in `src/community/http.mjs`.
- Dedicated Community Supabase project; never reuse Core tables.
- No service-role key in browser code, static assets, or public repository files.

### Standalone adapter

Create a dedicated Community Worker entrypoint and Wrangler configuration. It must:

- Serve `/community/*` assets and map `/` to the Community home page.
- Provide friendly routes for Intelligence, Kotak Alat, Organisasi, OSINT, and other published pages.
- Mount the shared handler at `/api/community/*`.
- Return 404 for unknown API routes.
- Never route legacy `/api/reports` or `/api/reports/track` to the old D1 prototype.
- Use only the Community Supabase environment variables.
- Have no D1 binding and no dependency on the legacy Core Worker.

### IFJ Core module adapter

The Core server imports `handleCommunityApi` and delegates only `/api/community/*` to it. Core routing serves the Community static assets at `/community/*`. The handler returns `null` for paths it does not own so existing Core routes remain in control.

The Core repository must be changed only in a separately reviewed integration change. This Community repository does not deploy or modify Core.

## Route contract

| Purpose | Standalone | Mounted module |
|---|---|---|
| Home | `/` and `/community` | `/community` |
| Intelligence | `/intelligence` | `/community/intelligence` |
| Kotak Alat | `/kotak-alat` | `/community/kotak-alat` |
| Organisasi | `/organisasi` | `/community/organisasi` |
| OSINT | `/osint` | `/community/osint` |
| API | `/api/community/*` | `/api/community/*` |

All route mappings must support direct navigation and refresh, not only in-app links.

## Data and security rules

- Both modes use the same dedicated Community Supabase project and schema.
- Public API access is read-only and governed by Supabase RLS.
- Complaint intake and tracking remain disabled until a reviewed server-side workflow exists.
- The legacy D1 prototype is not a fallback data source.
- No private report, evidence, or personal information may be exposed through public API routes.
- Do not publish service-role keys. The anon/publishable key is used only server-side by the current adapter.
- No government surveillance, covert tracking, profiling, impersonation, forgery, or claims of official authority.

## Deployment targets

- **Standalone primary target:** Cloudflare Workers with static assets and the dedicated Community Worker entrypoint.
- **Module target:** existing IFJ Core hosting runtime, through its existing worker/router and static asset configuration.
- A generic static-only host is not a complete deployment target because the Community API requires a server runtime. Static preview may be offered separately, with API-dependent data clearly unavailable.

## Required acceptance tests

1. Standalone root and every friendly route return the intended page.
2. Mounted routes preserve the Core homepage and unrelated Core routes.
3. Direct refresh on every nested route works in both modes.
4. `/api/community/*` serves only declared Community endpoints.
5. `/api/reports` and `/api/reports/track` never activate the legacy D1 intake.
6. Missing Supabase configuration produces a safe, understandable unavailable response; it does not crash the site.
7. Public data remains restricted by RLS; no service-role key appears in client assets or build output.
8. CI runs syntax, unit, route-contract, and security-boundary tests.
9. Deploy to a non-production staging target and smoke-test before any production integration.

## Current limitations

This document specifies the target architecture. It does not mean standalone deployment is already implemented, that the Community database migrations have been applied, or that the module is live on IFJ Core. Those steps require implementation, review, and explicit deployment approval.
