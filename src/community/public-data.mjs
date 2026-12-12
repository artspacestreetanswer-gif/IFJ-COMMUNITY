/**
 * IFJ Community — server-side Supabase public-data adapter.
 * Read-only by design. Never import into browser bundles or pass a service-role key.
 */
const TABLES = Object.freeze({ institutions: "community_institutions", articles: "community_articles" });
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
  return Object.freeze({
    async listInstitutions() {
      return requestRows({ baseUrl, anonKey, table: TABLES.institutions, query: {
        select: "id,name,institution_type,region,contact_url,contact_phone,description",
        active: "eq.true", verified: "eq.true", order: "name.asc", limit: "100"
      }, fetchImpl });
    },
    async listPublishedArticles() {
      return requestRows({ baseUrl, anonKey, table: TABLES.articles, query: {
        select: "slug,title,summary,body,author_name,category,published_at",
        status: "eq.published", order: "published_at.desc", limit: "50"
      }, fetchImpl });
    }
  });
}
