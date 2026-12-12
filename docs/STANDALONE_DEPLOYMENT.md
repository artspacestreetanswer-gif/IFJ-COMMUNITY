# IFJ Community — Standalone Deployment Guide

**Target runtime:** Cloudflare Workers with static assets.
**Config:** `wrangler.community.toml`.
**Status:** adapter implemented; staging deployment and live smoke tests still required.

## 1. Before deployment

- Use a dedicated Cloudflare Worker name and hostname for Community.
- Use the dedicated Community Supabase project, not IFJ Core tables or credentials.
- Review and apply `database/supabase/001_community_schema.sql` followed by `002_community_operations.sql` only in the Community Supabase SQL Editor.
- Do not apply these migrations to the IFJ Core database.
- Do not enable public complaint intake. The report and tracking endpoints intentionally return HTTP 503.
- Use test data only until staging checks and security review are complete.

## 2. Configure secrets

From the repository root, authenticate Wrangler:

```sh
npx wrangler login
npx wrangler whoami
```

Set the Community Supabase URL and publishable/anon key as Worker secrets:

```sh
npx wrangler secret put IFJ_COMMUNITY_SUPABASE_URL --config wrangler.community.toml
npx wrangler secret put IFJ_COMMUNITY_SUPABASE_ANON_KEY --config wrangler.community.toml
```

The adapter uses these variables server-side. Never place a service-role key in browser code, static files, `.env`, or this repository. The current public-data adapter requires only the anon/publishable key and relies on RLS.

For local development, create an ignored `.dev.vars` file with the same variable names. Never commit it.

## 3. Run checks

Use Node.js 20 or newer:

```sh
npm run check:syntax
npm test
```

Start a local Worker preview:

```sh
npx wrangler dev --config wrangler.community.toml
```

Check at minimum:

- `/` and `/community` show the Community home.
- `/community/intelligence`, `/community/kotak-alat`, `/community/organisasi`, and `/community/osint` load directly and after refresh.
- `/community/aduan`, `/community/arsip`, and `/community/direktori` navigate to the correct home sections.
- `/api/community/institutions` and `/api/community/articles` return public data or a safe unavailable response.
- `POST /api/community/reports` and `POST /api/community/reports/track` return 503.
- Legacy `/api/reports` and `/api/reports/track` return 404 and never activate D1.
- No secrets appear in page source, browser network responses, or static assets.

## 4. Deploy to a staging Worker

Only after the database is prepared and local checks pass:

```sh
npx wrangler deploy --config wrangler.community.toml
```

Use the generated Worker URL as a staging URL first. Do not point a public production domain at it until the smoke tests and access review pass.

## 5. Mounted module mode

Standalone deployment does not automatically install the module into IFJ Core. The mounted mode requires a separate reviewed Core change:

1. Copy or publish the `public/community/` assets into the Core static asset build.
2. Register the friendly `/community/*` route map.
3. Delegate only `/api/community/*` to `handleCommunityApi`.
4. Keep Core's existing routes and APIs unchanged.
5. Configure the Community Supabase variables in the Core server runtime.
6. Run Core build, route-refresh, and API regression tests.

Do not deploy or modify the live Core application as part of the standalone deployment. See [Central Integration Contract](CENTRAL_INTEGRATION.md).

## 6. Rollback

- Disable or roll back the standalone Worker deployment through Cloudflare if smoke tests fail.
- Do not delete the Community Supabase project or tables as a rollback shortcut.
- Keep the module source branch and the Core production branch separate.
- Record the failed route, response status, and deployment version before retrying.
