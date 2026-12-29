"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { SMS_DRAFTS, SMS_PHONE, smsHref, type SmsOffer } from "@/lib/smsLink";
import { formControlIsFocused, resolveStickyOffer, stickyContactVisible } from "@/lib/stickyContact";

const SENTINEL = "[data-hf-contact-cta]";
const NOTE_ID = "hf-sticky-sms-note";

function readFocusedControl(): boolean {
	const active = document.activeElement;
	if (!(active instanceof HTMLElement)) return false;
	const type = active instanceof HTMLInputElement ? active.type : null;
	return formControlIsFocused(active.tagName, type);
}

/**
 * Phone-only Text / Call bar. The Get the App bar stays in normal flow at the top
 * of the page, so the two do not overlap. This one sits on the bottom edge.
 */
export default function StickyContactBar() {
	const pathname = usePathname() || "/";
	const quiet = pathname === "/chat" || pathname.startsWith("/chat/") || pathname === "/report" || pathname.startsWith("/report/") || pathname === "/r" || pathname.startsWith("/r/") || pathname === "/market-analysis" || pathname.startsWith("/market-analysis/") || /^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(pathname);
	const [offer, setOffer] = useState<SmsOffer>("general");
	const [hideAdSticky, setHideAdSticky] = useState(false);
	const [phone, setPhone] = useState(SMS_PHONE);
	const [tel, setTel] = useState("tel:+14424368161");
	const [customDraft, setCustomDraft] = useState<string | null>(null);
	const [visible, setVisible] = useState(false);
	const [armed, setArmed] = useState(false);

	useEffect(() => {
		let frame = 0;
		let focusTimer = 0;
		let alive = true;
		let observed = new Set<Element>();
		const observer = new IntersectionObserver(() => schedule(), { threshold: [0, 1] });

		const read = () => {
			if (!alive) return;
			const offer = new URLSearchParams(window.location.search).get("offer");
			const hideSticky = pathname === "/buying" || (pathname === "/consultation" && (offer === "buyer" || offer === "pcs"));
			setHideAdSticky(hideSticky);
			if (quiet || hideSticky) {
				setVisible(false);
				document.body.classList.remove("hf-sticky-contact");
				return;
			}
			const textButtons = [...document.querySelectorAll<HTMLElement>("[data-hf-text-us]")];
			const regions = [...document.querySelectorAll<HTMLElement>("[data-hf-contact-region]")];
			const nextObserved = new Set<Element>([...textButtons, ...regions]);
			const sameTargets = nextObserved.size === observed.size && [...nextObserved].every((node) => observed.has(node));
			if (!sameTargets) {
				observer.disconnect();
				observed = nextObserved;
				for (const node of nextObserved) observer.observe(node);
			}
			const sentinel = document.querySelector<HTMLElement>(SENTINEL);
			const menuOpen = document.querySelector("header button[aria-expanded='true']") !== null;
			const nextVisible =
				!menuOpen &&
				stickyContactVisible({
					buttons: textButtons.map((button) => {
						const rect = button.getBoundingClientRect();
						return { top: rect.top, bottom: rect.bottom };
					}),
					regions: regions.map((region) => {
						const rect = region.getBoundingClientRect();
						return { top: rect.top, bottom: rect.bottom };
					}),
					viewportHeight: window.innerHeight,
					inputFocused: readFocusedControl(),
					viewportWidth: window.innerWidth,
				});
			const nextOffer = resolveStickyOffer(sentinel?.getAttribute("data-sms-offer"));
			const nextPhone = sentinel?.getAttribute("data-sms-phone") || SMS_PHONE;
			const nextTel = sentinel?.getAttribute("data-tel") || "tel:+14424368161";
			const nextDraft = sentinel?.getAttribute("data-sms-body")?.trim() || null;
			setArmed((current) => current || sentinel != null);
			setVisible((current) => (current === nextVisible ? current : nextVisible));
			setOffer((current) => (current === nextOffer ? current : nextOffer));
			setPhone((current) => (current === nextPhone ? current : nextPhone));
			setTel((current) => (current === nextTel ? current : nextTel));
			setCustomDraft((current) => (current === nextDraft ? current : nextDraft));
			document.body.classList.toggle("hf-sticky-contact", nextVisible);
		};

		const schedule = () => {
			if (!alive) return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(read);
		};

		const onFocusOut = () => {
			window.clearTimeout(focusTimer);
			focusTimer = window.setTimeout(schedule, 0);
		};

		schedule();
		const mutations = new MutationObserver(schedule);
		mutations.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["data-sms-offer", "data-sms-body", "aria-expanded"],
		});
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		document.addEventListener("focusin", schedule);
		document.addEventListener("focusout", onFocusOut);

		return () => {
			alive = false;
			cancelAnimationFrame(frame);
			window.clearTimeout(focusTimer);
			observer.disconnect();
			mutations.disconnect();
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			document.removeEventListener("focusin", schedule);
			document.removeEventListener("focusout", onFocusOut);
			document.body.classList.remove("hf-sticky-contact");
		};
	}, [quiet, pathname]);

	useEffect(() => {
		if (!visible) return;
		const bar = document.querySelector<HTMLElement>(".hf-sticky-contact-bar");
		if (!bar) return;
		const height = Math.ceil(bar.getBoundingClientRect().height);
		if (height > 0) document.documentElement.style.setProperty("--hf-sticky-bar", `${height}px`);
	}, [visible]);

	if (quiet || hideAdSticky || !armed) return null;

	const draft = customDraft && !/\b(homefront|kienan|wubs)\b/i.test(customDraft) ? customDraft : SMS_DRAFTS[offer];
	return (
		<div
			className="hf-sticky-contact-bar fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(20,35,58,0.14)] bg-white px-3 shadow-[0_-8px_24px_rgba(20,35,58,0.12)] md:hidden"
			role="region"
			aria-label="Text or call HomeFront"
			hidden={!visible}
		>
			<div className="mx-auto flex max-w-3xl items-stretch gap-2">
				<a
					href={smsHref(draft, "ios", phone)}
					aria-describedby={NOTE_ID}
					onClick={(event) => onTextUsClick(draft, event, phone)}
					className="flex min-h-12 min-w-0 flex-[1.7] items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
				>
					Text us
				</a>
				<a
					href={tel}
					aria-label={tel === "tel:+14424368161" ? "Call (442) 436-8161" : "Call"}
					onClick={onCallUsClick}
					className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
				>
					Call
				</a>
			</div>
			<p id={NOTE_ID} className="sr-only">
				Opens your Messages app with a draft you can edit.
			</p>
		</div>
	);
}
