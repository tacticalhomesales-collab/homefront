export type AppTheme = "navy" | "fresh";

const KEY = "hf_theme";

export function readTheme(): AppTheme {
  try {
    return localStorage.getItem(KEY) === "fresh" ? "fresh" : "navy";
  } catch {
    return "navy";
  }
}

export function applyTheme(theme: AppTheme) {
  document.documentElement.dataset.theme = theme;
  const color = theme === "fresh" ? "#FAF7F2" : "#F6F1E9";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", color);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // The in-memory choice still paints this session.
  }
}
