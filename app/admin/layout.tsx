import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { adminAuthorized } from "@/lib/adminAuth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
	const headerList = await headers();
	if (!adminAuthorized(headerList.get("authorization"))) notFound();
	return children;
}
