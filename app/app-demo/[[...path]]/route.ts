import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PREVIEW_ROOT = path.join(process.cwd(), "mobile", "dist-preview");

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

const FRAME = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title>HomeFront app demo</title>
  <style>
    html, body { margin: 0; height: 100%; background: #d7e3ec; }
    .stage { min-height: 100%; display: grid; place-items: center; padding: 24px; box-sizing: border-box; }
    .device {
      width: 390px;
      height: min(844px, calc(100vh - 48px));
      background: #101820;
      border-radius: 36px;
      padding: 12px;
      box-shadow: 0 24px 60px rgba(16, 24, 32, 0.28);
      box-sizing: border-box;
    }
    .device iframe { width: 100%; height: 100%; border: 0; border-radius: 26px; background: #fff; }
    @media (max-width: 820px) {
      html, body { background: #fff; }
      .stage { display: block; height: 100%; padding: 0; }
      .device { width: 100%; height: 100%; border-radius: 0; padding: 0; box-shadow: none; background: transparent; }
      .device iframe { border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="stage">
    <div class="device">
      <iframe src="/app-demo/ui" title="HomeFront app demo"></iframe>
    </div>
  </div>
</body>
</html>`;

function notFound() {
  return new NextResponse("Not found", {
    status: 404,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}

function insidePreview(file: string) {
  const root = path.resolve(PREVIEW_ROOT);
  const resolved = path.resolve(file);
  return resolved === root || resolved.startsWith(root + path.sep);
}

export async function GET(_request: Request, context: { params: Promise<{ path?: string[] }> }) {
  if (process.env.VERCEL_ENV === "production") return notFound();
  const { path: parts = [] } = await context.params;
  if (parts.length === 0) {
    return new NextResponse(FRAME, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }
  if (parts[0] !== "ui") return notFound();
  const relative = parts.slice(1);
  const requested = relative.length === 0 ? "index.html" : relative.join("/");
  const file = path.resolve(PREVIEW_ROOT, requested);
  if (!insidePreview(file)) return notFound();
  try {
    const info = await stat(file);
    if (!info.isFile()) return notFound();
  } catch {
    return notFound();
  }
  const body = await readFile(file);
  const ext = path.extname(file).toLowerCase();
  return new NextResponse(body, {
    headers: {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=300",
    },
  });
}
