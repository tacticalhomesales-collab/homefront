import type { Metadata } from "next";
import BrokerDisclosure from "@/components/BrokerDisclosure";
import TextCallActions from "@/components/TextCallActions";
import { HOUSING_TOPICS } from "@/lib/education/housingTopics";
import { PROGRAMS_LAST_CHECKED, programsYouMayQualifyFor } from "@/lib/education/programs";

export const metadata: Metadata = {
  title: "Housing notes | HomeFront",
  robots: { index: false, follow: false },
};

export default function LearnPage() {
  return (
    <main className="min-h-[100dvh] bg-[#0b0f14] text-white px-5 py-10">
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold">Housing notes</h1>
        <p className="text-white/70 text-sm">Educational only. These notes do not quote prices or payments.</p>
        {HOUSING_TOPICS.map((topic) => (
          <section key={topic.id} className="rounded-2xl border border-white/10 p-4">
            <h2 className="font-bold mb-1">{topic.title}</h2>
            <p className="text-white/80 text-sm">{topic.body}</p>
          </section>
        ))}
        <h2 className="text-xl font-bold mt-4">Programs you may qualify for</h2>
        <p className="text-white/60 text-sm">Last checked {PROGRAMS_LAST_CHECKED}. Educational only.</p>
        {programsYouMayQualifyFor({ veteran: true, california: true, firstHome: true }).map((program) => (
          <section key={program.id} className="rounded-2xl border border-white/10 p-4">
            <h3 className="font-bold">{program.name}</h3>
            <p className="text-white/80 text-sm mt-1">{program.summary}</p>
            <a className="text-sm text-[#ff385c] underline" href={program.officialUrl}>Official page</a>
          </section>
        ))}
        <TextCallActions />
        <BrokerDisclosure />
      </div>
    </main>
  );
}
