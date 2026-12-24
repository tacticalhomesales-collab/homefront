import { isBlockedPartialPath, slugPartialFormName, type PartialLeadFields } from "@/lib/partialLead";

const BLOCKED_FIELD = /pass(word)?|card|cvv|cvc|cc-|payment|iban|routing|account.?number/i;

export function shouldCapturePartialPage(pathname: string): boolean {
	return Boolean(pathname) && pathname.startsWith("/") && !isBlockedPartialPath(pathname);
}

export function isSecretPartialField(field: { type?: string; name?: string; autocomplete?: string; id?: string }): boolean {
	const type = (field.type || "").toLowerCase();
	if (type === "password" || type === "hidden" || type === "checkbox" || type === "radio" || type === "submit" || type === "button" || type === "file") {
		return true;
	}
	const haystack = `${field.name || ""} ${field.autocomplete || ""} ${field.id || ""}`;
	return BLOCKED_FIELD.test(haystack);
}

export function isPartialManagedForm(form: { getAttribute?: (name: string) => string | null; hasAttribute?: (name: string) => boolean }): boolean {
	if (typeof form.hasAttribute === "function") return form.hasAttribute("data-partial-managed");
	return Boolean(form.getAttribute?.("data-partial-managed"));
}

export function formNameFor(pathname: string, form: HTMLFormElement, index: number): string {
	const marked = form.getAttribute("data-hf-partial-form");
	if (marked) return slugPartialFormName(marked);
	const path = slugPartialFormName(pathname === "/" ? "home" : pathname);
	return index > 0 ? `${path}_${index + 1}` : path;
}

function labelText(field: Element): string {
	const id = field.getAttribute("id");
	if (id) {
		const label = field.ownerDocument.querySelector(`label[for="${id}"]`);
		if (label?.textContent) return label.textContent;
	}
	const parent = field.closest("label");
	return parent?.textContent || "";
}

export function readFormPartialFields(form: HTMLFormElement): PartialLeadFields {
	const fields: PartialLeadFields = { fields: {} };
	const extras: Record<string, string> = {};
	const controls = Array.from(form.querySelectorAll("input, textarea, select"));
	for (const control of controls) {
		if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement)) continue;
		const type = control instanceof HTMLInputElement ? control.type : control.tagName.toLowerCase();
		if (isSecretPartialField({ type, name: control.name, autocomplete: control.getAttribute("autocomplete") || "", id: control.id })) continue;
		if (control.tabIndex < 0 || control.getAttribute("aria-hidden") === "true") continue;
		const value = control.value.trim();
		if (!value) continue;
		const placeholder = "placeholder" in control ? control.placeholder : "";
		const hint = `${control.name} ${control.getAttribute("autocomplete") || ""} ${placeholder || ""} ${labelText(control)}`.toLowerCase();
		if (!fields.name && /(^|\b)(name|first name|full name)/.test(hint)) fields.name = value;
		else if (!fields.phone && /(tel|phone|mobile)/.test(hint)) fields.phone = value;
		else if (!fields.email && /(email)/.test(hint)) fields.email = value;
		else if (!fields.area && /(address-level2|city|area|zip|location|neighborhood)/.test(hint)) fields.area = value;
		else if (!fields.address && /(street-address|property address|\baddress\b)/.test(hint)) fields.address = value;
		else if (!fields.budget && /(budget|price)/.test(hint)) fields.budget = value;
		else if (!fields.notes && (control instanceof HTMLTextAreaElement || /note|message|looking/.test(hint))) fields.notes = value;
		else extras[slugPartialFormName(control.name || labelText(control) || "field")] = value;
	}
	fields.fields = extras;
	return fields;
}
