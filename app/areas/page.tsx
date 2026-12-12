import type { Metadata } from "next";
import Link from "next/link";
import { AREAS } from "@/lib/areas";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Areas we serve | HomeFront Realty Group",
  description: "Fallbrook, Oceanside, Vista, Bonsall, Escondido, Temecula, and Murrieta. Veteran-led real estate in North San Diego County and Southwest Riverside County.",
  path: "/areas",
});

export default function AreasIndexPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-white">
      <h1 className="text-3xl font-extrabold tracking-tight">Areas we serve</h1>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/80">
        HomeFront Realty Group works in North San Diego County and Southwest Riverside County. These notes are about the property: septic, wells, Mello-Roos, wind, and defensible space.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {AREAS.map((area) => (
          <li key={area.slug}>
            <Link href={area.path} className="block h-full rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-white/30">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">{area.county}</p>
              <h2 className="mt-1 text-2xl font-bold">{area.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/75">{area.quirks[0]?.body}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
