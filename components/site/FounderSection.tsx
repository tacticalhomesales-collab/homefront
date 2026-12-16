"use client";

import Image from "next/image";
import Link from "next/link";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { FOUNDER_NAME, FOUNDER_PARAGRAPHS, FOUNDER_ROLE } from "@/lib/homeIntro";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { TEAM_LINE_DIGITS, telHref } from "@/lib/site/roster";
import { homeDisplay } from "./homeFont";

const NOTE_ID = "hf-founder-sms-note";
const draft = SMS_DRAFTS.general;

/** Homepage portrait. Facts are the ones already on /about. */
export default function FounderSection() {
	return (
		<section aria-labelledby="founder-heading" data-hf-contact-region="" className="mt-20 pb-8 md:mt-28 md:pb-0">
			<h2 id="founder-heading" className={`${homeDisplay.className} hf-section-title`}>
				Get to know me
			</h2>
			<div className="mt-10 max-w-xl md:mt-14">
				<Image
					src="/photos/team-kienan.jpg"
					alt="Portrait of Kienan Wubs"
					width={561}
					height={748}
					sizes="240px"
					className="h-[280px] w-[220px] rounded-[20px] object-cover object-[center_18%]"
				/>
				<h3 className="mt-8 text-[28px] leading-tight font-bold tracking-[-0.02em] text-[#14233a]">{FOUNDER_NAME}</h3>
				<p className="mt-1 text-base font-semibold text-[#3e5166]">{FOUNDER_ROLE}</p>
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
		</section>
	);
}
