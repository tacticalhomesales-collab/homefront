import { REPORT_EXPIRED_MESSAGE } from "@/lib/reportLinks";

export default function ReportNotFound() {
	return (
		<main className="flex min-h-[100dvh] items-center bg-[#101c2e] px-4 text-white">
			<p className="mx-auto max-w-md text-center text-lg leading-relaxed">{REPORT_EXPIRED_MESSAGE}</p>
		</main>
	);
}
