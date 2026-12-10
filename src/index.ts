interface D1Result<T = Record<string, unknown>> {
  success: boolean;
  results?: T[];
  meta?: Record<string, unknown>;
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

interface Env {
  DB: D1Database;
  ASSETS: { fetch(request: Request): Promise<Response> };
  APP_NAME?: string;
  APP_ENV?: string;
}

const CATEGORIES = [
  "hak-asasi-manusia",
  "kekerasan-aparat",
  "konflik-agraria",
  "penggusuran",
  "hak-pekerja",
  "kekerasan-berbasis-gender",
  "pelayanan-publik",
  "lingkungan",
  "lainnya"
];

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function makeCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return "IFJ-" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (method === "GET" && path === "/api/health") {
    return json({
      ok: true,
      name: env.APP_NAME || "IFJ FOR HUMANITY",
      environment: env.APP_ENV || "unknown",
      message: "API is running"
    });
  }

  if (method === "GET" && path === "/api/institutions") {
    const result = await env.DB.prepare(
      "SELECT id, name, institution_type, region, contact_url, contact_phone, description FROM institutions WHERE active = 1 AND verified = 1 ORDER BY name"
    ).all();
    return json({ institutions: result.results || [] });
  }

  if (method === "GET" && path === "/api/articles") {
    const result = await env.DB.prepare(
      "SELECT slug, title, summary, body, author_name, category, published_at FROM articles WHERE status = 'published' ORDER BY published_at DESC LIMIT 50"
    ).all();
    return json({ articles: result.results || [] });
  }

  if (method === "POST" && path === "/api/reports") {
    let body: Record<string, unknown>;
    try {
      body = await request.json() as Record<string, unknown>;
    } catch {
      return json({ error: "Format data tidak valid." }, 400);
    }

    const category = clean(body.category, 60);
    const title = clean(body.title, 140);
    const region = clean(body.region, 120);
    const summary = clean(body.summary, 3000);

    if (!CATEGORIES.includes(category)) {
      return json({ error: "Kategori aduan tidak valid." }, 400);
    }
    if (title.length < 5 || region.length < 2 || summary.length < 20) {
      return json({ error: "Judul, wilayah, atau uraian terlalu pendek." }, 400);
    }

    const id = crypto.randomUUID();
    const code = makeCode();
    const now = new Date().toISOString();
    const trackingHash = await sha256(code);

    await env.DB.prepare(
      "INSERT INTO reports (id, tracking_hash, category, title, region, summary, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'received', ?, ?)"
    ).bind(id, trackingHash, category, title, region, summary, now, now).run();

    await env.DB.prepare(
      "INSERT INTO audit_events (id, report_id, event_type, note, created_at) VALUES (?, ?, 'report_received', 'Aduan diterima oleh sistem', ?)"
    ).bind(crypto.randomUUID(), id, now).run();

    return json({
      success: true,
      tracking_code: code,
      message: "Simpan kode pelacakan ini. Kode tidak dapat diterbitkan ulang."
    }, 201);
  }

  if (method === "POST" && path === "/api/reports/track") {
    let body: Record<string, unknown>;
    try {
      body = await request.json() as Record<string, unknown>;
    } catch {
      return json({ error: "Format data tidak valid." }, 400);
    }

    const code = clean(body.code, 40).toUpperCase();
    if (!/^IFJ-[A-F0-9]{12}$/.test(code)) {
      return json({ error: "Format kode pelacakan tidak valid." }, 400);
    }

    const hash = await sha256(code);
    const report = await env.DB.prepare(
      "SELECT category, title, region, status, created_at, updated_at FROM reports WHERE tracking_hash = ?"
    ).bind(hash).first();

    if (!report) return json({ error: "Data tidak ditemukan. Periksa kembali kode." }, 404);
    return json({ report });
  }

  if (method === "POST" && path === "/api/articles") {
    return json({
      error: "Pengiriman artikel memerlukan akun dan sistem moderasi. Fitur ini belum dibuka."
    }, 503);
  }

  if (path.startsWith("/api/")) {
    return json({ error: "Endpoint tidak ditemukan." }, 404);
  }

  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await handleApi(request, env);
    } catch (error) {
      console.error("IFJ API error:", error);
      return json({ error: "Terjadi kesalahan sistem. Silakan coba lagi." }, 500);
    }
  }
};
