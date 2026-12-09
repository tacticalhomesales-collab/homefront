import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ConsultationForm from "./ConsultationForm";

export const metadata: Metadata = {
  title: "Free real estate consultation | HomeFront Realty Group",
  robots: { index: false, follow: false },
};

export default function ConsultationPage() {
  return (
    <main className="min-h-screen bg-[#0b0f14] px-5 pb-12 text-white">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between gap-4 border-b border-white/15 py-5">
          <span className="text-sm font-bold tracking-wide">HomeFront Realty Group</span>
          <Link href="/" className="rounded px-2 py-1 text-sm underline underline-offset-4">Home</Link>
        </header>
        <div className="grid gap-7 pt-6 md:grid-cols-2 md:gap-12 md:pt-12">
          <section>
            <Image src="/homefront-team-sharp.jpg" width={1000} height={700} sizes="(min-width: 768px) 420px, 100vw" alt="The three members of the HomeFront real estate team" priority className="mb-5 h-auto w-full rounded-xl" />
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">Buying or selling in North County?</h1>
            <p className="mt-3 text-base leading-relaxed text-white/80">Request a free consultation with our veteran-led real estate team. Tell us how we can help, and a HomeFront agent will follow up.</p>
          </section>
          <ConsultationForm />
        </div>
      </div>
    </main>
  );
}
