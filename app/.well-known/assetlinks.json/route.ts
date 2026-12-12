import { ANDROID_PACKAGE_ID } from "@/lib/referrals/model";

export const dynamic = "force-dynamic";

const FINGERPRINT = /^[0-9A-F]{2}(?::[0-9A-F]{2}){31}$/;

function fingerprints(): string[] {
  const raw = process.env.ANDROID_SHA256_CERT_FINGERPRINTS || "";
  return raw
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter((value) => FINGERPRINT.test(value));
}

export function GET() {
  const body = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: ANDROID_PACKAGE_ID,
        sha256_cert_fingerprints: fingerprints(),
      },
    },
  ];
  return Response.json(body, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
