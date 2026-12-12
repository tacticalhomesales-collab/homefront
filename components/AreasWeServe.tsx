import Link from "next/link";

/** Live area and about links. Only pages that exist are rendered. */
export const AREAS_WE_SERVE = [
  { href: "/real-estate/fallbrook", label: "Fallbrook" },
  { href: "/real-estate/oceanside", label: "Oceanside" },
  { href: "/real-estate/temecula", label: "Temecula" },
  { href: "/about", label: "About" },
] as const;

export default function AreasWeServe({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <nav aria-label="Areas we serve" className="mt-4 text-center text-[13px] leading-snug">
      <p>
        <span className={light ? "font-semibold text-[#1c1917]" : "font-semibold text-white"}>Areas we serve</span>
        {AREAS_WE_SERVE.map((area) => (
          <span key={area.href}>
            <span aria-hidden="true"> · </span>
            <Link href={area.href} className={light ? "text-[#57534e] underline underline-offset-2" : "text-white/85 underline underline-offset-2"}>
              {area.label}
            </Link>
          </span>
        ))}
      </p>
    </nav>
  );
}
