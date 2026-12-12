/** Public files stay at /photos in the app build and under the preview base on the web demo. */
export function publicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const clean = path.replace(/^\//, "");
  return `${base.endsWith("/") ? base : `${base}/`}${clean}`;
}
