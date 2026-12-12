import { createCommunityPublicDataClient } from "./public-data.mjs";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=60, stale-while-revalidate=300" : "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

/**
 * Same-origin route adapter for the IFJ Core server.
 * Return null for paths owned by other Core modules.
 * Writes are deliberately disabled until a reviewed security workflow exists.
 */
export async function handleCommunityApi(request, env, fetchImpl = fetch) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (!path.startsWith("/api/community/")) return null;

  if (method === "GET" && path === "/api/community/institutions") {
    try {
      const client = createCommunityPublicDataClient(env, fetchImpl);
      return json({ institutions: await client.listInstitutions() });
    } catch {
      return json({ error: "Direktori bantuan sementara tidak tersedia." }, 503);
    }
  }

  if (method === "GET" && path === "/api/community/articles") {
    try {
      const client = createCommunityPublicDataClient(env, fetchImpl);
      return json({ articles: await client.listPublishedArticles() });
    } catch {
      return json({ error: "Arsip komunitas sementara tidak tersedia." }, 503);
    }
  }

  const publicCollections = {
    "/api/community/organizations": ["organizations", "listVerifiedOrganizations", "organisations"],
    "/api/community/projects": ["projects", "listPublicProjects", "projects"],
    "/api/community/tasks": ["tasks", "listOpenTasks", "tasks"],
    "/api/community/events": ["events", "listPublishedEvents", "events"],
    "/api/community/resources": ["resources", "listOpenResources", "resources"]
  };
  const collection = publicCollections[path];
  if (method === "GET" && collection) {
    try {
      const client = createCommunityPublicDataClient(env, fetchImpl);
      return json({ [collection[2]]: await client[collection[1]]() });
    } catch {
      return json({ error: "Data komunitas sementara tidak tersedia." }, 503);
    }
  }

  if (
    (method === "POST" && path === "/api/community/reports") ||
    (method === "POST" && path === "/api/community/reports/track")
  ) {
    return json({
      error: "Fitur aduan belum dibuka. Jangan kirim data perkara melalui endpoint ini."
    }, 503);
  }

  return json({ error: "Endpoint Community tidak ditemukan." }, 404);
}
