import { NextRequest, NextResponse } from "next/server";
import { TCPA_DISCLOSURE_VERSION } from "@/lib/compliance";
import { recordConsent } from "@/lib/consents";
import { ensureReferrer, ReferrerKind } from "@/lib/referrers";
import { clientIp } from "@/lib/referrals/http";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const {
      type,
      firstName,
      lastName,
      email,
      phone,
      licenseState,
      licenseNumber,
      brokerageName,
      confirmLicensed,
      refCode,
      tcpa_checked,
    } = data;

    if (tcpa_checked !== true) {
      return NextResponse.json({ error: "Consent is required." }, { status: 400 });
    }

    // Basic required fields for all partner types
    if (!type || !firstName || !phone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Additional required fields for realtor partners only
    if (
      type === "realtor" &&
      (!lastName || !licenseState || !licenseNumber || !brokerageName || !confirmLicensed)
    ) {
      return NextResponse.json({ error: "Missing realtor fields" }, { status: 400 });
    }

    const name = firstName + (lastName ? ` ${lastName}` : "");

    const kind: ReferrerKind = type === "realtor" ? "agent" : "partner";

    const result = await ensureReferrer({
      name,
      phone,
      email: email || null,
      kind,
      refCode: refCode || null,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    const consent = await recordConsent({
      subjectType: "partner_signup",
      subjectRef: result.ref_code,
      disclosureVersion: TCPA_DISCLOSURE_VERSION,
      pageUrl: String(data.page_url || "").slice(0, 300) || null,
      ip: clientIp(req).slice(0, 80) || null,
    });
    if (!consent.ok && !consent.pendingMigration) {
      return NextResponse.json({ error: "Could not store consent." }, { status: 500 });
    }

    return NextResponse.json({ ref_code: result.ref_code });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
