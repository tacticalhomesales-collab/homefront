// /text: opens the visitor's texting app to Kienan's number.
// Email apps like Gmail strip sms: links, so email buttons point here instead.
// Plain HTML on purpose: no site layout, no analytics, no chat, no lead capture.

const SMS = "sms:+14424368161";
const TEL = "tel:+14424368161";

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="refresh" content="0;url=${SMS}">
<title>Text HomeFront | 442-436-8161</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    background:#101c2e;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px}
  .card{width:100%;max-width:380px;background:#172840;border:1px solid #2b4568;border-radius:16px;padding:28px 22px;text-align:center}
  .brand{font-weight:800;font-size:20px;margin:0 0 4px}
  .sub{color:#94a3b8;font-size:14px;margin:0 0 22px}
  a.btn{display:block;text-decoration:none;font-weight:700;border-radius:12px;padding:16px;font-size:18px;margin-top:12px}
  .text{background:#38bdf8;color:#101c2e}
  .call{background:transparent;color:#fff;border:1px solid #2b4568}
  .fine{color:#94a3b8;font-size:12px;margin-top:20px;line-height:1.5}
</style>
</head>
<body>
<main class="card">
  <p class="brand">HomeFront Realty Group</p>
  <p class="brand">Stemmerman Realty Group</p>
  <p class="sub">Opening your texting app&hellip;</p>
  <a class="btn text" href="${SMS}">Text 442-436-8161</a>
  <a class="btn call" href="${TEL}">Call</a>
  <p class="fine">Stemmerman Realty Group DRE #02160224<br>Kienan Wubs DRE #02044387</p>
</main>
<script>try{window.location.href=${JSON.stringify(SMS)};}catch(e){}</script>
</body>
</html>`;

export const dynamic = "force-static";

export function GET() {
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "Cache-Control": "public, max-age=0, s-maxage=86400",
    },
  });
}
