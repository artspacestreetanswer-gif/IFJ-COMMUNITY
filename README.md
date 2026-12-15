# IFJ FOR HUMANITY — IFJ Community Module

**Technology for Justice. Infrastructure for Humanity.**

Independent Civic Justice Infrastructure for communities, activism, human-rights documentation, public knowledge, and accountability.

Created by **Drianda Alpha (RIAN)**  
Creative & Development Organization: **Street Answer Artspace (SAA)**  
Origin: North Sumatra, Indonesia.

## Target architecture

IFJ Community is one independently maintained codebase with two intended installation modes:

- **Standalone hosting:** a separately deployable Community website with its own hostname and hosting configuration.
- **Mounted module:** the same Community application mounted inside the live IFJ FOR HUMANITY website under `/community/*`, with its API under `/api/community/*`.

Both modes use the dedicated Community Supabase project `ruqomiqjvuwhkpiaalgu`, isolated from IFJ Core tables. The UI, feature logic, database schema, and security boundaries must remain consistent; only the hosting adapter and route base differ.

The dual-hosting design is documented in [Dual Hosting Architecture](docs/DUAL_HOSTING_ARCHITECTURE.md). The [Standalone Deployment Guide](docs/STANDALONE_DEPLOYMENT.md) covers Cloudflare Worker staging. The central integration contract is in [Central Integration Contract](docs/CENTRAL_INTEGRATION.md).

**Status:** the standalone Worker adapter, route-isolation tests, JavaScript syntax checks, unit tests, and Cloudflare Wrangler bundle dry-run pass in CI. A real staging deployment and browser smoke tests are still required. Mounted installation still requires a separately reviewed change in the IFJ Core repository. Neither mode should be called production-ready until its staging acceptance tests pass.

## Database

The dedicated Supabase migrations are provided at:

- `database/supabase/001_community_schema.sql`
- `database/supabase/002_community_operations.sql`

Apply them in numeric order only to the Community Supabase project, not to the IFJ Core database. The migration enables Row Level Security. Public access is limited to verified/active institutions and published articles. Reports and audit events have no public policies.

Required server environment variables are documented in [Central Integration Contract](docs/CENTRAL_INTEGRATION.md). Never put a Supabase service-role key in browser code or this repository.

## Legacy development scaffold

The initial experimental D1 prototype remains in `src/index.ts` and `database/schema.sql` as historical material. The active `wrangler.toml` now targets the dedicated Community Worker entrypoint and has no D1 binding. Do not create a separate Worker or D1 database for the intended central-module integration.

The current complaint intake prototype is not a secure reporting channel. Do not submit real complaints, personal data, victim identities, exact addresses, private documents, or evidence.

## Development status

The module integration contract and isolated Supabase schema are prepared. The central production route and server adapter have not yet been installed or tested because the central repository is not currently accessible to the connected GitHub integration. The module must not be described as live until the central integration is completed and deployed.

Authentication, secure complaint intake, contributor registration, editorial dashboard, evidence storage, referral workflows, community task management, rate limiting, and production security controls require further implementation and review.

## Project principles

- Community access and public benefit.
- Privacy and safety before publication.
- Human review before allegations or articles become public.
- No claim to replace lawyers, courts, or official complaint mechanisms.
- Transparent authorship and accountable governance.

## Module package and quality checks

Copy-ready assets for the future Core mount live in `public/community/`, including a local-first organizing and solidarity workspace (`organisasi.html`) and OSINT Recon (`osint-recon.html`) for local file hashing and public-source search links. OSINT Recon does not run network scans, upload files, or proxy arbitrary URLs. A separate schema migration defines the future shared organization/project/task/event/mutual-aid directory; the current browser tool does not sync those records. Friendly URL-to-file mapping is recorded in `module/manifest.json`.

The server-only, read-only Supabase adapter and same-origin API handler are in `src/community/`. They use the dedicated Community Supabase project and never expose a service-role key. Complaint intake and tracking remain disabled.

Run checks with Node.js 20+:

```sh
npm run check:syntax
npm test
```

GitHub Actions runs these checks automatically. The legacy D1 source files are historical prototype material and must not be used as a fallback for Community data or complaint intake. The standalone target now has a dedicated Community Worker entrypoint without a D1 binding (`wrangler.toml`); the mounted mode uses the Core server adapter. Both still require staging verification.


## Independensi, legalitas, dan privasi

Prinsip yang mengikat seluruh desain dan operasional modul dijelaskan dalam [Prinsip Independensi, Legalitas, dan Kepentingan Publik](docs/PRINSIP_INDEPENDENSI.md). IFJ bukan alat pengawasan pemerintah, bukan staf/relawan/mitra operasional pemerintah, dan bukan sistem tandingan atau alat pemalsuan. Fitur hanya membantu warga memahami informasi, menyiapkan kebutuhan, dan memeriksa data yang mereka masukkan sendiri; fitur tidak menggantikan kewenangan atau prosedur resmi.

### UrusWarga — Coming Soon

UrusWarga is intentionally held out of the active finishing scope. Its current page is a preview only and must not be represented as a completed service.

Halaman `/community/uruswarga` hanya menampilkan pemberitahuan Coming Soon. Tidak ada fitur input atau pengiriman data yang diaktifkan.
