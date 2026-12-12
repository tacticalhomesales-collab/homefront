import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminCookieMatches, adminCookieValue, adminSecret } from "@/lib/adminGate";
import { allowLeadAttempt } from "@/lib/leadGuard";
import { cookies, headers } from "next/headers";

export const dynamic = "force-dynamic";

async function signIn(formData: FormData) {
  "use server";
  const secret = adminSecret();
  if (!secret) redirect("/admin");
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowLeadAttempt(`admin:${ip}`, 8, 15 * 60 * 1000)) redirect("/admin/login?error=1");
  const password = String(formData.get("password") || "");
  if (!(await adminCookieMatches(secret, await adminCookieValue(password)))) redirect("/admin/login?error=1");
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, await adminCookieValue(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!adminSecret()) {
    return (
      <main className="min-h-screen bg-[#0b0f14] text-white p-8">
        <p>Admin is unavailable until ADMIN_SECRET is set on the server.</p>
      </main>
    );
  }
  const params = await searchParams;
  return (
    <main className="min-h-screen bg-[#0b0f14] text-white flex items-center justify-center p-6">
      <form action={signIn} className="w-full max-w-sm flex flex-col gap-3">
        <h1 className="text-xl font-bold">Admin sign in</h1>
        {params.error ? <p className="text-sm text-red-300">That password was not accepted.</p> : null}
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          className="rounded-xl bg-white/10 border border-white/15 px-3 py-3"
          required
        />
        <button type="submit" className="rounded-xl bg-[#ff385c] py-3 font-bold">
          Continue
        </button>
      </form>
    </main>
  );
}
