export function bearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  return token || null;
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "";
  return req.headers.get("x-real-ip")?.trim() || "";
}

const SHARED_CORS: Record<string, string> = {
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

export const PARTNER_ORIGINS = new Set([
  "capacitor://localhost",
  "https://localhost",
  "https://www.thehomefront.ai",
  "https://thehomefront.ai",
]);

export function isPartnerOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (PARTNER_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" && (url.hostname === "thehomefront.ai" || url.hostname === "www.thehomefront.ai");
  } catch {
    return false;
  }
}

export function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  for (const [key, value] of Object.entries(SHARED_CORS)) headers.set(key, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export function withPartnerCors(req: Request, response: Response): Response {
  const headers = new Headers(response.headers);
  const origin = req.headers.get("origin");
  if (isPartnerOrigin(origin)) {
    headers.set("Access-Control-Allow-Origin", origin as string);
    headers.set("Vary", "Origin");
  }
  for (const [key, value] of Object.entries(SHARED_CORS)) headers.set(key, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export function partnerJson(req: Request, body: unknown, status = 200): Response {
  return withPartnerCors(req, Response.json(body, { status }));
}

export function partnerPreflight(req: Request): Response {
  return withPartnerCors(req, new Response(null, { status: 204 }));
}

export function json(body: unknown, status = 200): Response {
  return withCors(Response.json(body, { status }));
}

export function preflight(): Response {
  return withCors(new Response(null, { status: 204 }));
}
