"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
	GOOGLE_ONE_TAP_SCRIPT_SRC,
	buildOneTapPostBody,
	oneTapSuccessMessage,
	resolveGoogleClientId,
	oneTapTestOverride,
	shouldPromptGoogleOneTap,
	shouldRememberOneTapDismiss,
} from "@/lib/googleOneTap";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { buildApiUrl } from "@/lib/publicApp";
import {
	readCapturedLeadIdentity,
	readOneTapDismissedAt,
	rememberCapturedLead,
	rememberOneTapDismissed,
} from "@/lib/googleOneTapStorage";
import { logAnalyticsEvent } from "@/lib/analyticsEvents";
import { oneTapAnalyticsDetails, oneTapMomentLog, oneTapSuppressionReason, userAgentFamily } from "@/lib/oneTapAnalytics";

const TOAST_MS = 5000;

type GooglePromptNotification = {
	isDisplayMoment?: () => boolean;
	isDisplayed?: () => boolean;
	isDismissedMoment?: () => boolean;
	isSkippedMoment?: () => boolean;
	isNotDisplayed?: () => boolean;
	getDismissedReason?: () => string;
	getSkippedReason?: () => string;
	getNotDisplayedReason?: () => string;
};

type GoogleAccountsId = {
	initialize: (config: {
		client_id: string;
		callback: (response: { credential?: string }) => void;
		auto_select: boolean;
		cancel_on_tap_outside: boolean;
		use_fedcm_for_prompt: boolean;
	}) => void;
	prompt: (listener?: (notification: GooglePromptNotification) => void) => void;
	cancel: () => void;
};

function googleAccountsId(): GoogleAccountsId | null {
	const google = (window as Window & { google?: { accounts?: { id?: GoogleAccountsId } } }).google;
	return google?.accounts?.id ?? null;
}

function loadGoogleScript(): Promise<void> {
	if (googleAccountsId()) return Promise.resolve();
	const existing = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_ONE_TAP_SCRIPT_SRC}"]`);
	if (existing) {
		return new Promise((resolve, reject) => {
			if (googleAccountsId()) {
				resolve();
				return;
			}
			existing.addEventListener("load", () => resolve(), { once: true });
			existing.addEventListener("error", () => reject(new Error("gsi")), { once: true });
		});
	}
	return new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = GOOGLE_ONE_TAP_SCRIPT_SRC;
		script.async = true;
		script.defer = true;
		script.onload = () => resolve();
		script.onerror = () => reject(new Error("gsi"));
		document.head.appendChild(script);
	});
}

export default function GoogleOneTap() {
	const clientId = resolveGoogleClientId(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);
	const pathname = usePathname() || "/";
	const searchParams = useSearchParams();
	const search = searchParams.toString() ? `?${searchParams.toString()}` : "";
	const [toast, setToast] = useState("");
	const submitting = useRef(false);

	useEffect(() => {
		if (!toast) return;
		const timer = window.setTimeout(() => setToast(""), TOAST_MS);
		return () => window.clearTimeout(timer);
	}, [toast]);

	useEffect(() => {
		const suppression = oneTapSuppressionReason({
			clientId,
			pathname,
			search,
			identity: readCapturedLeadIdentity(),
			dismissedAt: readOneTapDismissedAt(),
		});
		if (suppression) {
			logAnalyticsEvent("one_tap_suppressed", oneTapAnalyticsDetails({ reason: suppression, userAgent: navigator.userAgent }));
			return;
		}
		if (userAgentFamily(navigator.userAgent) === "in-app" && !oneTapTestOverride(search)) return;
		const eligible = shouldPromptGoogleOneTap({
			clientId,
			pathname,
			search,
			identity: readCapturedLeadIdentity(),
			dismissedAt: readOneTapDismissedAt(),
		});
		if (!eligible) return;

		let cancelled = false;

		async function start() {
			try {
				await loadGoogleScript();
			} catch {
				return;
			}
			if (cancelled) return;
			const accounts = googleAccountsId();
			if (!accounts) return;

			accounts.initialize({
				client_id: clientId,
				auto_select: false,
				cancel_on_tap_outside: true,
				use_fedcm_for_prompt: true,
				callback: (response) => {
					const credential = typeof response.credential === "string" ? response.credential.trim() : "";
					if (!credential || submitting.current) return;
					submitting.current = true;
					void submitCredential(credential);
				},
			});
			accounts.prompt((notification) => {
				if (cancelled) return;
				const moment = oneTapMomentLog(notification);
				if (moment) {
					logAnalyticsEvent(moment.event, oneTapAnalyticsDetails({ reason: moment.reason, userAgent: navigator.userAgent }));
				}
				if (shouldRememberOneTapDismiss(notification)) rememberOneTapDismissed();
			});
		}

		async function submitCredential(credential: string) {
			rememberLandingAttribution(window.location.href);
			const attribution = attributionWithLanding(window.location.search, readLandingAttribution());
			try {
				const response = await fetch(buildApiUrl("/api/lead/google-one-tap"), {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(
						buildOneTapPostBody({
							credential,
							pagePath: window.location.pathname,
							referrer: document.referrer,
							search: window.location.search,
							pageUrl: window.location.href,
							attribution,
						}),
					),
				});
				const payload = (await response.json().catch(() => null)) as {
					ok?: boolean;
					name?: string;
					email?: string;
				} | null;
				if (!response.ok || payload?.ok !== true) return;
				const name = typeof payload.name === "string" ? payload.name : "";
				const email = typeof payload.email === "string" ? payload.email : "";
				rememberCapturedLead({ name, email, source: "google_one_tap" });
				window.dispatchEvent(new Event("hf-lead-identity"));
				logAnalyticsEvent("one_tap_signed_in", oneTapAnalyticsDetails({ userAgent: navigator.userAgent }));
				if (!cancelled) setToast(oneTapSuccessMessage(name));
			} catch {
				// Keep the visit quiet if the save fails; the visitor can still use a form.
			} finally {
				submitting.current = false;
			}
		}

		void start();
		return () => {
			cancelled = true;
			try {
				googleAccountsId()?.cancel();
			} catch {
				// GIS may already be gone after navigation.
			}
		};
	}, [clientId, pathname, search]);

	if (!clientId) return null;
	if (!toast) return null;

	return (
		<div
			role="status"
			aria-live="polite"
			className="fixed right-3 top-3 z-50 max-w-[min(24rem,calc(100vw-1.5rem))] rounded-[16px] border border-[#2b4568] bg-[#172840] px-4 py-3 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
		>
			<div className="flex items-start gap-3">
				<span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#38bdf8]" aria-hidden="true" />
				<p className="text-sm font-medium leading-snug text-white">{toast}</p>
				<button
					type="button"
					onClick={() => setToast("")}
					className="ml-1 shrink-0 text-sm font-bold text-[#38bdf8]"
					aria-label="Dismiss confirmation"
				>
					Close
				</button>
			</div>
		</div>
	);
}
