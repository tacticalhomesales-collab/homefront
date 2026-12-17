"use client";

import Image from "next/image";
import Link from "next/link";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS } from "@/lib/smsLink";
import { ROSTER, formatPhone, telHref } from "@/lib/site/roster";
import FounderCredentials from "./FounderCredentials";

export default function TeamSection({ founderCredentials = [] }: { founderCredentials?: readonly string[] }) {
	return (
		<section aria-labelledby="team-heading">
			<h2 id="team-heading" className="text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">
				Meet your local team
			</h2>
			<div className="mt-4 grid gap-3 sm:grid-cols-2">
				{ROSTER.map((member) => {
					const showText = member.text !== false;
					return (
						<article key={member.id} className="rounded-[18px] border border-[rgba(20,35,58,0.08)] bg-white p-4">
							<Link href={`/team/${member.id}`} className="flex gap-3">
								<Image
									src={member.photo}
									alt={`Portrait of ${member.name}`}
									width={72}
									height={72}
									className="h-[72px] w-[72px] rounded-full object-cover"
									style={member.photoPosition ? { objectPosition: member.photoPosition } : undefined}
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
										className="flex min-h-11 items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] text-sm font-bold"
									>
										Text
									</a>
								) : null}
								<a
									href={telHref(member.phone)}
									onClick={() => trackContactAction("call")}
									className="flex min-h-11 items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] text-sm font-bold"
								>
									Call
								</a>
							</div>
						</article>
					);
				})}
			</div>
			<p className="mt-4 text-sm font-bold">
				<Link href="/team" className="text-[#1f6fa8] underline underline-offset-2">
					See the full team
				</Link>
			</p>
		</section>
	);
}
