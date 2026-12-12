import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mobile = path.join(root, "mobile");
const outDir = path.join(mobile, "dist-preview");
const base = "/app-demo/ui/";

function run(command, args, cwd, env) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) process.exit(result.status || 1);
}

if (process.env.VERCEL || !existsSync(path.join(mobile, "node_modules", "vite"))) {
  run("npm", ["ci", "--include=dev", "--no-audit", "--no-fund"], mobile, { NODE_ENV: "development" });
}

run("npm", ["run", "build:preview"], mobile, {
  VITE_BASE: base,
  VITE_DEMO: "true",
  NODE_ENV: "production",
});

function rewritePublicPaths(text) {
  return text
    .replaceAll('"/photos/', '"/app-demo/ui/photos/')
    .replaceAll("'/photos/", "'/app-demo/ui/photos/")
    .replaceAll('"/fonts/', '"/app-demo/ui/fonts/')
    .replaceAll("'/fonts/", "'/app-demo/ui/fonts/")
    .replaceAll('"/badge.png', '"/app-demo/ui/badge.png')
    .replaceAll("'/badge.png", "'/app-demo/ui/badge.png")
    .replaceAll('"/icon-512.png', '"/app-demo/ui/icon-512.png')
    .replaceAll("'/icon-512.png", "'/app-demo/ui/icon-512.png")
    .replaceAll('url("/photos/', 'url("/app-demo/ui/photos/')
    .replaceAll("url('/photos/", "url('/app-demo/ui/photos/")
    .replaceAll('url("/fonts/', 'url("/app-demo/ui/fonts/')
    .replaceAll("url('/fonts/", "url('/app-demo/ui/fonts/")
    .replaceAll("url(/photos/", "url(/app-demo/ui/photos/")
    .replaceAll("url(/fonts/", "url(/app-demo/ui/fonts/");
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) {
      walk(file);
      continue;
    }
    if (!/\.(html|js|css)$/.test(name)) continue;
    let text = readFileSync(file, "utf8");
    text = rewritePublicPaths(text);
    if (name.endsWith(".html")) {
      text = text.replace(
        /<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=AW-18483340182"><\/script>\s*<script>[\s\S]*?<\/script>\s*/g,
        ""
      );
      if (!text.includes('name="robots"')) {
        text = text.replace(
          "<head>",
          '<head>\n    <meta name="robots" content="noindex, nofollow" />'
        );
      }
    }
    writeFileSync(file, text);
  }
}

walk(outDir);
