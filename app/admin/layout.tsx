import { headers } from "next/headers";
import { adminAuthorized } from "@/lib/adminAuth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  if (!adminAuthorized(headerList.get("authorization"))) {
    return (
      <main className="mx-auto max-w-lg px-5 py-16 text-white">
        <h1 className="text-2xl font-bold">Authentication required</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/80">This page is locked.</p>
      </main>
    );
  }
  return children;
}
