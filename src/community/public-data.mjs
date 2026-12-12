/**
 * IFJ Community — server-side Supabase public-data adapter.
 * Read-only by design. Never import into browser bundles or pass a service-role key.
 * RLS remains the authoritative public visibility boundary.
 */
const TABLES = Object.freeze({
  institutions: "community_institutions",
  articles: "community_articles",
  organizations: "community_organizations",
  projects: "community_projects",
  tasks: "community_tasks",
  events: "community_events",
  resources: "community_resource_posts"
});
function required(value, name) {
  if (typeof value !== "string" || value.trim() === "") throw new Error(`Missing required Community server configuration: ${name}`);
  return value.trim();
}
function normalizeBaseUrl(value) {
  const url = new URL(required(value, "IFJ_COMMUNITY_SUPABASE_URL"));
  if (url.protocol !== "https:") throw new Error("Community Supabase URL must use HTTPS.");
  return url.origin;
}
async function requestRows({ baseUrl, anonKey, table, query, fetchImpl }) {
  const url = new URL(`/rest/v1/${table}`, baseUrl);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  const response = await fetchImpl(url, {
    method: "GET",
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, Accept: "application/json" }
  });
  if (!response.ok) throw new Error("Community public data is temporarily unavailable.");
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Community data provider returned an invalid response.");
  return data;
}
export function createCommunityPublicDataClient(env, fetchImpl = fetch) {
  const baseUrl = normalizeBaseUrl(env.IFJ_COMMUNITY_SUPABASE_URL);
  const anonKey = required(env.IFJ_COMMUNITY_SUPABASE_ANON_KEY, "IFJ_COMMUNITY_SUPABASE_ANON_KEY");
  const list = (table, query) => requestRows({ baseUrl, anonKey, table, query, fetchImpl });
  return Object.freeze({
    listInstitutions: () => list(TABLES.institutions, {
      select: "id,name,institution_type,region,contact_url,contact_phone,description",
      active: "eq.true", verified: "eq.true", order: "name.asc", limit: "100"
    }),
    listPublishedArticles: () => list(TABLES.articles, {
      select: "slug,title,summary,body,author_name,category,published_at",
      status: "eq.published", order: "published_at.desc", limit: "50"
    }),
    listVerifiedOrganizations: () => list(TABLES.organizations, {
      select: "id,slug,name,description,region,website_url",
      verification_status: "eq.verified", visibility: "eq.public", order: "name.asc", limit: "100"
    }),
    listPublicProjects: () => list(TABLES.projects, {
      select: "id,organization_id,slug,title,description,region,status",
      status: "in.(active,completed)", visibility: "eq.public", order: "created_at.desc", limit: "100"
    }),
    listOpenTasks: () => list(TABLES.tasks, {
      select: "id,project_id,title,description,role_needed,due_date,status",
      status: "in.(open,in_progress)", visibility: "eq.public", order: "due_date.asc", limit: "100"
    }),
    listPublishedEvents: () => list(TABLES.events, {
      select: "id,organization_id,title,description,starts_at,ends_at,location_general",
      status: "eq.published", visibility: "eq.public", order: "starts_at.asc", limit: "100"
    }),
    listOpenResources: () => list(TABLES.resources, {
      select: "id,organization_id,post_type,item,description,region,status",
      status: "eq.open", visibility: "eq.public", order: "created_at.desc", limit: "100"
    })
  });
}
