"use client";

import Image from "next/image";
import Link from "next/link";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS } from "@/lib/smsLink";
import { ROSTER, formatPhone, telHref } from "@/lib/site/roster";
import FounderCredentials from "./FounderCredentials";

export default function TeamSection({
	founderCredentials = [],
	onNavy = false,
	memberIds,
}: {
	founderCredentials?: readonly string[];
	onNavy?: boolean;
	/** Roster ids to show, in roster order. Omit to show everyone. */
	memberIds?: readonly string[];
}) {
	const members = memberIds ? ROSTER.filter((member) => memberIds.includes(member.id)) : ROSTER;
	const photoPx = onNavy ? 88 : 72;
	return (
		<section aria-labelledby="team-heading">
			<h2
				id="team-heading"
				className={
					onNavy
						? "hf-on-navy text-[26px] font-semibold tracking-[-0.02em] text-white lg:text-[32px]"
						: "text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]"
				}
			>
				Meet your local team
			</h2>
			<div className={onNavy ? "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "mt-4 grid gap-3 sm:grid-cols-2"}>
				{members.map((member) => {
					const showText = member.text !== false;
					return (
						<article
							key={member.id}
							className={
								onNavy
									? "rounded-[18px] border border-white/10 bg-white p-4 text-[#14233a] shadow-[0_16px_40px_rgba(0,0,0,0.28)]"
									: "rounded-[18px] border border-[rgba(20,35,58,0.08)] bg-white p-4"
							}
						>
							<Link href={`/team/${member.id}`} className="flex gap-3">
								<Image
									src={member.photo}
									alt={`Portrait of ${member.name}`}
									width={320}
									height={320}
									quality={85}
									sizes={`${photoPx}px`}
									className="shrink-0 rounded-full"
									style={{
										width: photoPx,
										height: photoPx,
										maxWidth: "none",
										objectFit: "cover",
										objectPosition: member.photoPosition ?? "50% 18%",
									}}
								/>
								<div>
									<h3 className="text-lg font-bold text-[#14233a] underline decoration-[#1f6fa8] underline-offset-2">{member.name}</h3>
									<p className="text-sm font-semibold text-[#3e5166]">{member.title}</p>
									<p className="text-sm text-[#3e5166]">{member.license}</p>
									{member.id === "kienan" ? <FounderCredentials items={founderCredentials} /> : null}
									<p className="text-sm font-semibold text-[#14233a]">{formatPhone(member.phone)}</p>
								</div>
							</Link>
							<p className="mt-3 text-sm leading-relaxed text-[#3e5166]">{member.note}</p>
							<div className={showText ? "mt-3 grid grid-cols-2 gap-2" : "mt-3"}>
								{showText ? (
									<a
										href={smsHref(SMS_DRAFTS.general, "ios", `+1${member.phone}`)}
										onClick={(event) => {
											event.currentTarget.href = smsHref(SMS_DRAFTS.general, detectSmsPlatform(), `+1${member.phone}`);
											trackContactAction("sms");
										}}
										className="flex min-h-11 items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] text-sm font-bold text-[#14233a]"
									>
										Text
									</a>
								) : null}
								<a
									href={telHref(member.phone)}
									onClick={() => trackContactAction("call")}
									className="flex min-h-11 items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] text-sm font-bold text-[#14233a]"
								>
									Call
								</a>
							</div>
						</article>
					);
				})}
			</div>
			<p className="mt-4 text-sm font-bold">
				<Link
					href="/team"
					className={
						onNavy
							? "hf-on-navy inline-flex min-h-11 items-center text-white underline underline-offset-2"
							: "text-[#1f6fa8] underline underline-offset-2"
					}
				>
					See the full team
				</Link>
			</p>
		</section>
	);
}
