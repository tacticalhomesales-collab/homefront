import { createHash, timingSafeEqual } from "crypto";

function digest(value: string) {
	return createHash("sha256").update(value).digest();
}

function basicPassword(authorization: string | null): string | null {
	if (!authorization || !authorization.startsWith("Basic ")) return null;
	let decoded = "";
	try {
		decoded = Buffer.from(authorization.slice(6).trim(), "base64").toString("utf8");
	} catch {
		return null;
	}
	const index = decoded.indexOf(":");
	if (index < 0) return null;
	return decoded.slice(index + 1);
}

/** True only when ADMIN_ACCESS_TOKEN is set and the Basic password matches it. */
export function adminAuthorized(authorization: string | null): boolean {
	const expected = process.env.ADMIN_ACCESS_TOKEN?.trim();
	if (!expected) return false;
	const password = basicPassword(authorization);
	if (password == null) return false;
	const left = digest(password);
	const right = digest(expected);
	return left.length === right.length && timingSafeEqual(left, right);
}
