"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { PARTIAL_SAVE_NOTICE } from "@/lib/partialLead";
import {
	formNameFor,
	isPartialManagedForm,
	readFormPartialFields,
	shouldCapturePartialPage,
} from "@/lib/partialFormCapture";
import {
	flushPartialLeadBeacon,
	flushPartialLeadSave,
	markPartialLeadSubmitted,
	schedulePartialIdleAlert,
	schedulePartialLeadSave,
	sendPartialIdleAlert,
} from "@/lib/partialLeadClient";

function ensureNotice(form: HTMLFormElement) {
	if (form.querySelector("[data-hf-partial-notice]")) return;
	if (form.textContent?.includes(PARTIAL_SAVE_NOTICE)) return;
	const parent = form.parentElement;
	if (parent?.textContent?.includes(PARTIAL_SAVE_NOTICE) && parent.querySelector("[data-hf-partial-notice], p")) {
		const existing = Array.from(parent.querySelectorAll("p")).some((node) => node.textContent?.includes(PARTIAL_SAVE_NOTICE));
		if (existing) return;
	}
	const notice = document.createElement("p");
	notice.dataset.hfPartialNotice = "1";
	notice.className = "mt-1.5 text-center text-[11px] leading-[14px] text-slate-400";
	notice.textContent = PARTIAL_SAVE_NOTICE;
	form.appendChild(notice);
}

export default function PartialSaveTracker() {
	const pathname = usePathname() || "/";

	useEffect(() => {
		if (!shouldCapturePartialPage(pathname)) return;
		const saveTimers = new Map<string, { current: number | null }>();
		const idleTimers = new Map<string, { current: number | null }>();
		const submitted = new Set<string>();

		const forms = () =>
			Array.from(document.querySelectorAll("form")).filter((form) => {
				if (isPartialManagedForm(form)) return false;
				if (form.closest("[data-hf-chat], .hf-chat-composer, #hf-chat-panel")) return false;
				if (form.querySelector("input[type='password']") && !form.querySelector("input[autocomplete='name'], input[type='tel'], input[type='email']")) {
					return false;
				}
				return true;
			});

		const bind = () => {
			forms().forEach((form, index) => {
				ensureNotice(form);
				form.dataset.hfPartialForm = form.dataset.hfPartialForm || formNameFor(pathname, form, index);
			});
		};

		const formFromEvent = (event: Event) => {
			const target = event.target;
			if (!(target instanceof Element)) return null;
			const form = target.closest("form");
			if (!form || !forms().includes(form)) return null;
			return form;
		};

		const fieldsOf = (form: HTMLFormElement) => readFormPartialFields(form);
		const nameOf = (form: HTMLFormElement) => form.dataset.hfPartialForm || formNameFor(pathname, form, 0);

		const onInput = (event: Event) => {
			const form = formFromEvent(event);
			if (!form) return;
			const name = nameOf(form);
			if (submitted.has(name)) return;
			const saveTimer = saveTimers.get(name) || { current: null };
			const idleTimer = idleTimers.get(name) || { current: null };
			saveTimers.set(name, saveTimer);
			idleTimers.set(name, idleTimer);
			const fields = fieldsOf(form);
			schedulePartialLeadSave(name, fields, saveTimer);
			schedulePartialIdleAlert(name, fields, idleTimer);
		};

		const onBlur = (event: Event) => {
			const form = formFromEvent(event);
			if (!form) return;
			const name = nameOf(form);
			if (submitted.has(name)) return;
			const saveTimer = saveTimers.get(name) || { current: null };
			saveTimers.set(name, saveTimer);
			flushPartialLeadSave(name, fieldsOf(form), saveTimer);
		};

		const onSubmit = (event: Event) => {
			const form = formFromEvent(event);
			if (!form) return;
			const name = nameOf(form);
			submitted.add(name);
			const idleTimer = idleTimers.get(name);
			if (idleTimer?.current) window.clearTimeout(idleTimer.current);
			void markPartialLeadSubmitted(name, fieldsOf(form));
		};

		const flushLeave = () => {
			for (const form of forms()) {
				const name = nameOf(form);
				if (submitted.has(name)) continue;
				const fields = fieldsOf(form);
				const saveTimer = saveTimers.get(name);
				if (saveTimer?.current) window.clearTimeout(saveTimer.current);
				if (saveTimer) saveTimer.current = null;
				flushPartialLeadBeacon(name, fields);
				sendPartialIdleAlert(name, fields);
			}
		};

		bind();
		const observer = new MutationObserver(bind);
		observer.observe(document.body, { childList: true, subtree: true });
		document.addEventListener("input", onInput, true);
		document.addEventListener("change", onInput, true);
		document.addEventListener("focusout", onBlur, true);
		document.addEventListener("submit", onSubmit, true);
		window.addEventListener("pagehide", flushLeave);
		const onHide = () => {
			if (document.visibilityState === "hidden") flushLeave();
		};
		document.addEventListener("visibilitychange", onHide);

		return () => {
			flushLeave();
			observer.disconnect();
			document.removeEventListener("input", onInput, true);
			document.removeEventListener("change", onInput, true);
			document.removeEventListener("focusout", onBlur, true);
			document.removeEventListener("submit", onSubmit, true);
			window.removeEventListener("pagehide", flushLeave);
			document.removeEventListener("visibilitychange", onHide);
			for (const timer of saveTimers.values()) {
				if (timer.current) window.clearTimeout(timer.current);
			}
			for (const timer of idleTimers.values()) {
				if (timer.current) window.clearTimeout(timer.current);
			}
		};
	}, [pathname]);

	return null;
}
