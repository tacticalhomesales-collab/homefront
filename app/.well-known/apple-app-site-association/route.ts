import { IOS_BUNDLE_ID } from "@/lib/referrals/model";

export const dynamic = "force-dynamic";

function appId(): string {
  const team = (process.env.APPLE_TEAM_ID || "").trim().toUpperCase();
  const teamId = /^[A-Z0-9]{10}$/.test(team) ? team : "REPLACE0ID";
  return `${teamId}.${IOS_BUNDLE_ID}`;
}

export function GET() {
  const body = {
    applinks: {
      apps: [],
      details: [
        {
          appIDs: [appId()],
          components: [
            { "/": "/p/*", comment: "Partner links open the HomeFront app" },
            { "/": "/join", comment: "Partner join link opens the HomeFront app" },
          ],
        },
      ],
    },
  };
  return new Response(JSON.stringify(body), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300",
    },
  });
}
