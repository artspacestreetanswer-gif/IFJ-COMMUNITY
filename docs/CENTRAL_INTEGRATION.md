# IFJ Community — Central Platform Integration

**Target:** one Community codebase with standalone hosting and mounted-module modes.
**Mounted path:** `/community/*`; API namespace: `/api/community/*`.
**Standalone target:** dedicated Cloudflare Worker + static assets, with no legacy D1 dependency.
**Database:** dedicated Supabase project `ruqomiqjvuwhkpiaalgu`, isolated from the Core database.
**Creator:** Drianda Alpha (RIAN) · Street Answer Artspace (SAA).

See [Dual Hosting Architecture](DUAL_HOSTING_ARCHITECTURE.md) for the shared runtime, route contract, deployment targets, and acceptance tests.

## Agreed architecture

- IFJ Community remains a separately maintained source repository and one codebase.
- The same Community codebase is intended to support a standalone deployment and a mounted installation inside IFJ Core.
- Standalone deployment must use a dedicated Community Worker entrypoint; it must not reuse the legacy D1 prototype.
- The central application exposes the module under the distinct path `/community`.
- Community data remains in its own Supabase project and uses the `community_*` table namespace.
- The module must not read or write Core tables unless a later, explicit integration contract permits it.
- The mounted installation does not require a second domain or separate Community deployment.
- The standalone installation may use its own domain and dedicated hosting runtime.

## Route map

| URL | Module surface |
|---|---|
| `/community` | Community home |
| `/community/aduan` | Complaint intake and tracking |
| `/community/arsip` | Community knowledge archive |
| `/community/direktori` | Verified assistance directory |
| `/community/intelligence` | Local-first Intelligence Workbench |
| `/community/kotak-alat` | Civic tools directory |
| `/api/community/*` | Server-side Community API namespace |

These are the required public route names. The central router must map them to module assets/components and preserve deep links on refresh.

## Supabase separation

Apply migrations in order only to the Community Supabase project:

1. `database/supabase/001_community_schema.sql` — private reports/audit and public read-only directory/articles.
2. `database/supabase/002_community_operations.sql` — verified organizations, public projects/tasks/events, and mutual-aid needs/offers. It creates isolated tables:

- `community_reports`
- `community_audit_events`
- `community_institutions`
- `community_articles`
- `community_editorial_events`

The migration enables RLS. Anonymous/public users can read only active, verified institutions and published articles. Complaint records, audit events, and editorial events have no public policies. Complaint intake must remain disabled until a protected server endpoint provides validation, rate limiting, abuse controls, consent, and a retention policy.

### Required environment variables

Set these only in the central hosting environment / server runtime:

- `IFJ_COMMUNITY_SUPABASE_URL` = `https://ruqomiqjvuwhkpiaalgu.supabase.co`
- `IFJ_COMMUNITY_SUPABASE_ANON_KEY` = the project's publishable/anon key (public data access only)
- `IFJ_COMMUNITY_SUPABASE_SERVICE_ROLE_KEY` = server-only secret; never expose in browser bundles, HTML, source maps, or public repository files.

Prefer server-side access for all writes. If the service role is not yet configured, keep private write operations unavailable rather than weakening RLS.

## Integration steps in the central repository

1. Copy the module UI assets into the central app's static/module directory (suggested: `public/community/`) or import the React components into the central route tree.
2. Register `/community/*` routes in the central router. Keep the central navigation link separate from Core routes.
3. Route Community API requests through `/api/community/*`; do not reuse or shadow Core API endpoints.
4. Connect the Community server adapter to the dedicated Supabase project using the environment variables above.
5. Keep Core authentication as the identity provider only if the central platform explicitly supports a safe cross-module session contract. Do not assume the two Supabase projects share auth users or sessions.
6. Run build, route-refresh, RLS, and permission tests in a staging branch/environment.
7. Only after review, merge the central integration and let the existing Core deployment publish it.

## Important current limitation

The central production repository is not accessible through the currently connected GitHub repository permission, so this repository cannot safely register the route, add the module to the Core build, or verify the live URL. This integration contract is prepared here; it is not a claim that `/community` is already live. Standalone hosting is also not yet deploy-ready until its dedicated adapter and smoke tests are implemented.

The central repository must be made available to the GitHub connection or its relevant source files supplied before making production changes. No change to the Core production repository has been made by this module PR.

## Safety gates before real complaint use

- No public direct insert/select access to complaint records.
- Server-side validation, request throttling, bot/abuse controls, and audit logging.
- Clear consent, confidentiality limits, retention/deletion process, and referral rules.
- Human review before publication or referral.
- No automatic public publication of allegations or evidence.
- Never store credentials, access tokens, or service-role keys in this repository.

## Module files and route mapping

The copy-ready static module UI lives in `public/community/`:

- `index.html` — Community home, local document workshop, and disabled complaint form.
- `intelligence.html` — local-first Intelligence Workbench.
- `kotak-alat.html` — open civic tools directory.
- `organisasi.html` — local-first task board, event planner, and mutual-aid needs/offers register; browser storage only, with JSON backup/restore.

The manifest's `routeAssets` maps friendly URLs to these files. The Core router must implement this mapping or equivalent rewrites; the presence of files in this repository does not make the routes live by itself.

## Server API adapter

- `src/community/public-data.mjs` provides read-only Supabase access using the Community project's anon/publishable key and RLS.
- `src/community/http.mjs` exposes same-origin GET routes for verified institutions and published articles.
- The handler returns `null` for paths outside `/api/community/*`, allowing the Core server to continue routing other modules.
- Report intake and tracking return HTTP 503 and do not contact the database. This is intentional until the security gate is implemented.
- Import these files only in the Core server runtime, never in a browser bundle.

## Local quality checks

Run `npm test` and `npm run check:syntax` with Node.js 20 or newer. GitHub Actions runs both checks on pushes and pull requests.

The shared operations schema is available for a later authenticated multi-user release. The current `organisasi.html` tool is deliberately local-only and does not synchronize its browser data with Supabase.
