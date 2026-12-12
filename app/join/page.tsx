import type { Metadata } from "next";
import Link from "next/link";
import BrokerDisclosure from "@/components/BrokerDisclosure";
import TextCallActions from "@/components/TextCallActions";
import { CONNECT_LINE } from "@/lib/compliance";

export const metadata: Metadata = {
  title: "Join HomeFront",
  robots: { index: false, follow: false },
};

export default function JoinPage() {
  return (
    <main className="min-h-[100dvh] bg-[#0b0f14] text-white px-5 py-10 flex justify-center">
      <div className="w-full max-w-md flex flex-col items-center text-center gap-4">
        <img src="/homefront-badge.png" alt="HomeFront" className="w-48 h-auto" />
        <h1 className="text-3xl font-extrabold tracking-tight">Share HomeFront</h1>
        <p className="text-white/75">
          Partners get a code and a private list of people they've invited. {CONNECT_LINE}
        </p>
        <TextCallActions />
        <Link href="/partner/signup" className="text-sm font-semibold text-white/70 underline underline-offset-4">
          Set up a partner profile on the web
        </Link>
        <Link href="/learn" className="text-sm font-semibold text-white/70 underline underline-offset-4">
          Housing notes
        </Link>
        <BrokerDisclosure />
      </div>
    </main>
  );
}
