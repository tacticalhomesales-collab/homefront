import Link from "next/link";
import {
	MARKET_REPORT_CITIES,
	MARKET_REPORT_COMMENTARY,
	MARKET_REPORT_COMMENTARY_TITLE,
	MARKET_REPORT_ESTIMATE_LABEL,
	MARKET_REPORT_EXAMPLE_HEADING,
	MARKET_REPORT_EYEBROW,
	MARKET_REPORT_PERIOD,
	MARKET_REPORT_SNAPSHOT_NOTE,
	MARKET_REPORT_SOURCE_NOTE,
	MARKET_REPORT_TITLE,
	MARKET_REPORT_YOUR_AREA,
	customMarketAnalysisSubtitle,
	customMarketAnalysisTitle,
	orderedMarketReportCities,
} from "@/lib/marketReport";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { TEAM_LINE_DIGITS, telHref } from "@/lib/site/roster";
import { isMarketReportCity, type VisitorLocation } from "@/lib/visitorLocation";
import CustomMarketReportForm from "./CustomMarketReportForm";
import { ChartIcon, ChatBubbleIcon, DollarIcon, IconBadge, PhoneHandsetIcon } from "./HomeIcons";
import { homeDisplay } from "./homeFont";
import NavyPageClass from "./NavyPageClass";

const NOTE_ID = "hf-market-sms-note";
const CARD = "relative overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840]";
const draft = SMS_DRAFTS.general;

export default function MarketReportView({
	visitor = null,
	estimateHref = "/consultation?offer=seller",
}: {
	visitor?: VisitorLocation | null;
	estimateHref?: string;
}) {
	const localCity = visitor && isMarketReportCity(visitor.city) ? visitor.city : null;
	const customCity = visitor && !localCity ? visitor : null;
	const cities = customCity ? [...MARKET_REPORT_CITIES] : orderedMarketReportCities(localCity);

	return (
		<main className="bg-[#101c2e] px-4 pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.75rem))] pb-28 text-white max-md:pr-[5.5rem] md:px-8 md:pt-28 md:pb-28">
			<NavyPageClass />
			<div className="mx-auto max-w-3xl">
				<p className="text-sm font-bold">
					<Link href="/" className="inline-flex min-h-11 items-center text-white underline underline-offset-2">
						← Home
					</Link>
				</p>
				<p className="mt-2 text-[12px] font-semibold tracking-[0.18em] text-white uppercase">{MARKET_REPORT_EYEBROW}</p>
				<div className="mt-4 flex items-start gap-3">
					<IconBadge>
						<ChartIcon />
					</IconBadge>
					<div>
						{customCity ? (
							<>
								<h1 className={`${homeDisplay.className} text-[32px] leading-[1.08] font-extrabold tracking-[-0.04em] text-white md:text-[42px]`}>
									{customMarketAnalysisTitle(customCity.city)}
								</h1>
								<p className="mt-2 max-w-2xl text-base leading-relaxed text-[#cbd5e1]">
									{customMarketAnalysisSubtitle(customCity.city, customCity.state)}
								</p>
							</>
						) : (
							<>
								<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">{MARKET_REPORT_PERIOD} closed sales</p>
								<h1 className={`${homeDisplay.className} mt-1 text-[32px] leading-[1.08] font-extrabold tracking-[-0.04em] text-white md:text-[42px]`}>
									{MARKET_REPORT_TITLE}
								</h1>
							</>
						)}
					</div>
				</div>
				{customCity ? null : <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#cbd5e1]">{MARKET_REPORT_SOURCE_NOTE}</p>}

				{customCity ? (
					<section className={`${CARD} mt-6 p-4 md:p-5`} aria-label={`Custom market report for ${customCity.city}, ${customCity.state}`}>
						<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<CustomMarketReportForm location={customCity} />
						<p className="mt-3 text-sm text-[#cbd5e1]">
							<a href="#north-county-snapshot" className="font-bold text-[#38bdf8] underline underline-offset-2">
								{MARKET_REPORT_SNAPSHOT_NOTE}
							</a>
						</p>
					</section>
				) : null}

				{customCity ? (
					<div id="north-county-snapshot" className="mt-8">
						<h2 className={`${homeDisplay.className} text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-white md:text-[28px]`}>
							{MARKET_REPORT_EXAMPLE_HEADING}
						</h2>
						<p className="mt-2 text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">{MARKET_REPORT_PERIOD} closed sales</p>
						<p className="mt-3 max-w-2xl text-base leading-relaxed text-[#cbd5e1]">{MARKET_REPORT_SOURCE_NOTE}</p>
					</div>
				) : null}

				<ul id={customCity ? undefined : "north-county-snapshot"} className="mt-6 grid gap-3">
					{cities.map((city) => {
						const yours = localCity != null && city.name.toLowerCase() === localCity.toLowerCase();
						return (
							<li key={city.id} className={`${CARD} p-4 md:p-5 ${yours ? "ring-1 ring-[#38bdf8]/70" : ""}`}>
								<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
								<div className="flex items-start justify-between gap-3">
									<p className="text-lg font-bold text-white">{city.name}</p>
									{yours ? (
										<span className="rounded-full border border-[#38bdf8]/50 bg-[#38bdf8]/15 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.04em] text-[#38bdf8]">
											{MARKET_REPORT_YOUR_AREA}
										</span>
									) : null}
								</div>
								<p className="mt-2 text-[28px] leading-none font-extrabold tracking-[-0.03em] text-[#fbbf24]">{city.medianSalePrice}</p>
								<p className="mt-1 text-sm text-[#cbd5e1]">Median sale price</p>
								<p className="mt-3 text-base font-semibold text-white">{city.homesSold} homes sold</p>
							</li>
						);
					})}
				</ul>

				<section className={`${CARD} mt-6 p-5 md:p-6`} aria-labelledby="market-commentary-heading">
					<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
					<h2 id="market-commentary-heading" className={`${homeDisplay.className} text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-white`}>
						{MARKET_REPORT_COMMENTARY_TITLE}
					</h2>
					<div className="mt-4 space-y-3 text-base leading-relaxed text-[#e2e8f0]">
						{MARKET_REPORT_COMMENTARY.map((paragraph) => (
							<p key={paragraph}>{paragraph}</p>
						))}
					</div>
				</section>

				<a
					href={estimateHref}
					className="relative mt-6 flex min-h-12 w-full items-center gap-2.5 overflow-hidden rounded-[16px] border border-[rgba(251,191,36,0.6)] px-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					style={{ background: "linear-gradient(135deg, #2b2a26 0%, #172840 60%)" }}
				>
					<span className="absolute inset-y-0 left-0 w-[3.5px] bg-[#fbbf24]" aria-hidden="true" />
					<IconBadge tone="amber">
						<DollarIcon />
					</IconBadge>
					<span className="min-w-0 flex-1 text-left text-[14px] font-bold leading-tight">{MARKET_REPORT_ESTIMATE_LABEL}</span>
					<span className="shrink-0 text-lg leading-none text-[#fbbf24]" aria-hidden="true">
						→
					</span>
				</a>

				<div className="mt-3 grid grid-cols-2 gap-3">
					<a
						href={smsHref(draft)}
						data-hf-text-us=""
						aria-describedby={NOTE_ID}
						className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#1d6fa5] px-3 text-[13px] font-bold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>
						<ChatBubbleIcon />
						Text us
					</a>
					<a
						href={telHref(TEAM_LINE_DIGITS)}
						aria-label="Call (442) 436-8161"
						className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-bold whitespace-nowrap text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>
						<PhoneHandsetIcon />
						Call us
					</a>
				</div>
				<p id={NOTE_ID} className="sr-only">
					Opens your Messages app with a draft you can edit.
				</p>
				<p className="mt-6 text-sm font-bold">
					<Link href="/" className="inline-flex min-h-11 items-center text-white underline underline-offset-2">
						HomeFront
					</Link>
				</p>
			</div>
		</main>
	);
}
