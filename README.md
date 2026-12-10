# IFJ FOR HUMANITY

**Technology for Justice. Infrastructure for Humanity.**

Independent Civic Justice Infrastructure — open-source civic technology for communities, activism, human rights documentation, public knowledge, and accountability.

Created by **Drianda Alpha (RIAN)**  
Creative & Development Organization: **Street Answer Artspace (SAA)**  
Origin: North Sumatra, Indonesia.

## Current foundation

- Cloudflare Workers API
- Cloudflare D1 database
- Static public portal
- Test-only complaint intake and tracking code
- Public article and verified institution read endpoints
- Local document drafting tool

## Development status

Experimental foundation. Authentication, contributor registration, editorial dashboard, evidence storage, referral workflows, community task management, rate limiting, abuse protection, and production security controls are not yet implemented.

**Do not use this version for real or sensitive complaints.** Do not submit personal data, victim identities, exact addresses, private documents, or evidence. The current complaint endpoint is a development demonstration, not a secure reporting channel.

## Run / deploy

1. Create a Cloudflare D1 database named `ifj-community-db`.
2. Put its database ID in `wrangler.toml`.
3. Apply `database/schema.sql` to the database.
4. Connect this GitHub repository to Cloudflare Workers & Pages, or deploy with Wrangler from a supported environment.

## Project principles

- Community access and public benefit.
- Privacy and safety before publication.
- Human review before allegations or articles become public.
- No claim to replace lawyers, courts, or official complaint mechanisms.
- Transparent authorship and accountable governance.
