import { cpSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules/pdfjs-dist");
const dest = path.join(root, "public/pdfjs");

mkdirSync(dest, { recursive: true });
cpSync(path.join(src, "build/pdf.worker.min.mjs"), path.join(dest, "pdf.worker.min.mjs"));
cpSync(path.join(src, "standard_fonts"), path.join(dest, "standard_fonts"), { recursive: true });
cpSync(path.join(src, "cmaps"), path.join(dest, "cmaps"), { recursive: true });
cpSync(path.join(src, "wasm"), path.join(dest, "wasm"), { recursive: true });
cpSync(path.join(src, "iccs"), path.join(dest, "iccs"), { recursive: true });

console.log("copied pdf.js worker and font assets to public/pdfjs");
