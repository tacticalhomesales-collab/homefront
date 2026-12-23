import { REPORT_PHONE_TEL } from "@/lib/reportLinks";

export default function ReportNotFound() {
	return (
		<main className="flex min-h-[100dvh] items-center bg-[#101c2e] px-4 text-white">
			<p className="mx-auto max-w-md text-center text-lg leading-relaxed">
				This link has expired. Call or text{" "}
				<a href={REPORT_PHONE_TEL} className="whitespace-nowrap underline underline-offset-2">
					442-436-8161
				</a>
				.
			</p>
		</main>
	);
}
