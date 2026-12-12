import { handleCommunityApi } from "./http.mjs";

const ROUTES = new Map([
  ["/", "/community/index.html"],
  ["/community/", "/community/index.html"],
  ["/community", "/community/index.html"],
  ["/community/aduan", "/community/index.html#aduan"],
  ["/community/arsip", "/community/index.html#publikasi"],
  ["/community/direktori", "/community/index.html#direktori"],
  ["/community/intelligence", "/community/intelligence.html"],
  ["/community/kotak-alat", "/community/kotak-alat.html"],
  ["/community/organisasi", "/community/organisasi.html"],
  ["/community/osint", "/community/osint-recon.html"],
  ["/community/uruswarga", "/community/uruswarga.html"],
  ["/intelligence", "/community/intelligence.html"],
  ["/kotak-alat", "/community/kotak-alat.html"],
  ["/organisasi", "/community/organisasi.html"],
  ["/osint", "/community/osint-recon.html"],
  ["/uruswarga", "/community/uruswarga.html"]
]);

function securityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("X-Frame-Options", "DENY");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export async function handleStandaloneRequest(request, env, fetchImpl = fetch) {
  const url = new URL(request.url);

  if (url.pathname.startsWith("/api/community/")) {
    const response = await handleCommunityApi(request, env, fetchImpl);
    return securityHeaders(response || new Response("Not Found", { status: 404 }));
  }

  // Do not let the historical D1 prototype handle any API path.
  if (url.pathname.startsWith("/api/")) {
    return securityHeaders(new Response(
      JSON.stringify({ error: "Endpoint tidak ditemukan." }),
      { status: 404, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } }
    ));
  }

  const assetPath = ROUTES.get(url.pathname) || url.pathname;
  if (assetPath.includes("#")) {
    return securityHeaders(Response.redirect(new URL(assetPath, request.url), 302));
  }
  const assetUrl = new URL(request.url);
  assetUrl.pathname = assetPath;
  const assetRequest = new Request(assetUrl.toString(), request);
  const response = await env.ASSETS.fetch(assetRequest);
  return securityHeaders(response);
}

export default {
  async fetch(request, env) {
    try {
      return await handleStandaloneRequest(request, env);
    } catch {
      return securityHeaders(new Response(
        JSON.stringify({ error: "Layanan sementara tidak tersedia." }),
        { status: 503, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } }
      ));
    }
  }
};
