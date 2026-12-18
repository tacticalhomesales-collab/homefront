"use client";

import Image from "next/image";
import Link from "next/link";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { FOUNDER_NAME, FOUNDER_PARAGRAPHS, FOUNDER_ROLE } from "@/lib/homeIntro";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { TEAM_LINE_DIGITS, telHref } from "@/lib/site/roster";
import FounderCredentials from "./FounderCredentials";
import { homeDisplay } from "./homeFont";

const NOTE_ID = "hf-founder-sms-note";
const draft = SMS_DRAFTS.general;

/** Homepage portrait. The file is 561×748 (3:4). Facts are the ones already on /about. */
export default function FounderSection({ credentials }: { credentials: readonly string[] }) {
	return (
		<section aria-labelledby="founder-heading" data-hf-contact-region="" className="mt-10 md:mt-16">
			<article className="rounded-[18px] border border-white/10 bg-white p-6 text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)] md:p-8">
				<h2 id="founder-heading" className={`${homeDisplay.className} hf-section-title`}>
					Get to know me
				</h2>
				<div className="mt-6 lg:grid lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)] lg:items-start lg:gap-10">
					<div className="relative aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-[20px] lg:max-w-none">
						<Image
							src="/photos/team-kienan.jpg"
							alt="Portrait of Kienan Wubs"
							fill
							quality={85}
							sizes="(min-width: 1024px) 280px, 280px"
							className="object-cover"
							style={{ objectFit: "cover", objectPosition: "50% 18%" }}
						/>
					</div>
					<div>
						<h3 className="mt-8 text-[28px] leading-tight font-bold tracking-[-0.02em] text-[#14233a] lg:mt-0">{FOUNDER_NAME}</h3>
						<p className="mt-1 text-base font-semibold text-[#3e5166]">{FOUNDER_ROLE}</p>
						<FounderCredentials items={credentials} />
						<div className="mt-6 space-y-4 text-base leading-relaxed text-[#3e5166]">
							{FOUNDER_PARAGRAPHS.map((paragraph) => (
								<p key={paragraph}>{paragraph}</p>
							))}
						</div>
						<div className="mt-8 grid max-w-md grid-cols-2 gap-3">
							<a
								href={smsHref(draft)}
								data-hf-text-us=""
								aria-describedby={NOTE_ID}
								onClick={(event) => onTextUsClick(draft, event)}
								className="flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
							>
								Text me
							</a>
							<a
								href={telHref(TEAM_LINE_DIGITS)}
								onClick={onCallUsClick}
								aria-label="Call (442) 436-8161"
								className="flex min-h-12 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
							>
								Call me
							</a>
						</div>
						<p id={NOTE_ID} className="sr-only">
							Opens your Messages app with a draft you can edit.
						</p>
						<p className="mt-6 text-base font-bold">
							<Link href="/about" className="text-[#1f6fa8] underline underline-offset-4">
								About Kienan
							</Link>
						</p>
						<p className="mt-1 text-base font-bold">
							<Link href="/team" className="inline-flex min-h-11 items-center text-[#1f6fa8] underline underline-offset-4">
								See the full team
							</Link>
						</p>
					</div>
				</div>
			</article>
		</section>
	);
}
