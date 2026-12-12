import Link from "next/link";
import LeadCapture from "@/components/site/LeadCapture";
import { AREAS, type Area } from "@/lib/areas";

export default function AreaPage({ area }: { area: Area }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">{area.county}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{area.h1}</h1>
      <p className="mt-3 text-base leading-relaxed text-white/80">{area.intro}</p>
      <div className="mt-6">
        <LeadCapture source={`area-${area.slug}`} />
      </div>
      <h2 className="mt-8 text-xl font-bold">Buying and selling</h2>
      <ul className="mt-3 grid gap-2 text-[15px] leading-snug text-white/85">
        <li><span className="font-semibold text-white">Selling.</span> {area.selling}</li>
        <li><span className="font-semibold text-white">Buying.</span> {area.buying}</li>
      </ul>
      <h2 className="mt-8 text-xl font-bold">Local property notes</h2>
      <div className="mt-3 grid gap-3">
        {area.quirks.map((quirk) => (
          <section key={quirk.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <h3 className="font-semibold">{quirk.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-white/80">{quirk.body}</p>
          </section>
        ))}
      </div>
      {area.faqs && area.faqs.length > 0 ? (
        <div className="mt-8">
          <h2 className="text-xl font-bold">Questions</h2>
          {area.faqs.map((item) => (
            <details key={item.question} className="border-b border-white/10 py-3">
              <summary className="cursor-pointer font-semibold">{item.question}</summary>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{item.answer}</p>
            </details>
          ))}
        </div>
      ) : null}
      <p className="mt-6 text-sm">
        <Link href="/find-programs" className="font-semibold underline underline-offset-2">Find programs you may qualify for</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/areas" className="font-semibold underline underline-offset-2">All areas</Link>
      </p>
      <ul className="mt-4 flex flex-wrap gap-2 text-sm">
        {AREAS.filter((item) => item.slug !== area.slug).map((item) => (
          <li key={item.slug}>
            <Link href={item.path} className="rounded-full border border-white/15 px-3 py-1 text-white/80 hover:text-white">{item.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
