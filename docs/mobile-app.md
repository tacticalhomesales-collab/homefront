# HomeFront mobile app

The Android and iOS apps are a Capacitor shell with the partner experience bundled in the app. The public website stays on Vercel. This pull request does not merge, deploy, or change the production database.

The debug APK uses **sample data stored on the phone**. It does not call production Supabase. Taps on Text and Call are marked with the existing `hf_test` flag so they do not send Google Ads conversion labels.

The home screen is for buyers and sellers. Each tool is a short set of steps that ends with contact details and the consent checkbox. A partner code already on the phone stays attached to that request. Get ready to buy is labeled “Mortgage services, coming in 2027” and is not a loan application. It can be replaced with a pre-qualification flow after January 1, 2027.

The market analysis opens with “In-depth MLS competitive market analysis, the kind some services charge for, free from HomeFront.” `CMA_VALUE_TEXT` in `lib/education/cma.ts` stays empty until a sourced price is added. See a sample report is ready for page images or a PDF; both lists are empty until those files are uploaded. Share with a friend uses a personal code stored like a partner code, so people who open that link stay connected to the person who shared it. Market update lists Fallbrook, Temecula, Oceanside, Vista, Murrieta, Escondido, and nearby areas. The rows on screen are labeled samples. `POST /api/market-updates` accepts a job only when `MARKET_UPDATE_TOKEN` is set, and it does not write to the database until the `market_updates` migration is approved.

Who we are is a tab with Kienan Wubs, then Leo Corda, Levi Cueto, and Michael Mariande, plus text and call buttons and the compliance footer. His photo is `mobile/public/photos/kienan.jpg`, the full portrait provided by Kienan Wubs. He approved the Marines and flags in that background. That approval is only for this portrait. His small card is a head-and-shoulders crop of that portrait. Leo Corda, Levi Cueto, and Michael Mariande use AI-generated portraits. The home strip shows a head-and-shoulders crop, and Who we are shows a fuller frame. Under his name the lines are “Founder & CEO, TheHomeFront.ai”, then “Licensed Mortgage Loan Originator” only when the mortgage preview is on, then “Team Lead, HomeFront Realty Group at Stemmerman Realty Group”. License numbers are small grey text under each person. The footer is the standard disclosure once. They are not in the bio or the title lines. The demo build previews the mortgage sentence without a license number in the bio. A store build leaves `MLO_ACTIVE` false and shows “Mortgage services, coming in 2027” instead. Kienan's license numbers stack on separate lines: DRE, then CSLB, then NMLS #2903501 only when that flag is on. The footer also includes NMLS #2903501 when the flag is on. See what you may qualify for is an educational quiz, not an application. A lender flow can replace it when that flag is on and a lender is chosen.

The home is the Search layout: a Buy, Sell, and Qualify card on the hero photo, then a row of one-tap actions and sideways cards. After Areas, and before Share with a friend, a sideways “Meet your local team” strip lists Kienan Wubs, Leo Corda, Levi Cueto, and Michael Mariande under “HomeFront Realty Group at Stemmerman Realty Group.” Buy starts with a city and Send me homes. Bedrooms and timeline are optional on the contact step, with name, phone, email, and the consent checkbox. The hero is the golden sunset street, `HOME_HERO = "d3"` in `mobile/src/consumer.tsx`. The photo is full-bleed, with the search card overlaid. The page is white `#FFFFFF`, ink `#14233A`, and the button is `#1F6FA8`. Type is Source Sans 3. The primary button starts a request that asks for an address and contact details, with the consent checkbox. Photo sources are in `mobile/PHOTO_CREDITS.md`. The public website is unchanged.

Preview deployments serve `/app-demo` so the demo app can be clicked through in a browser. The page is `noindex`, is not linked from the site, and is not in the sitemap. Production returns 404 for that path. Live URLs and the ads tag are unchanged.

## What you can install now

`homefront-debug.apk` is signed with the Android debug key. It is for sideloading only. It is not the Play Store upload.

On the phone: Settings, Security, install unknown apps, then open the APK.

Sample partner code: `HF-DEMO42` (Alex Rivera). Create your own profile after entering that code. Open Alex's network afterward and the new name is on the list. Reset sample data from Profile.

## What is mocked

- Partner profiles, codes, clicks, and invited people in the debug build live in the phone's local storage.
- "Coming in 2027: mortgage services" is a sentence on the About screen. There is no mortgage flow.
- Housing notes come from `lib/education/housingTopics.ts`, which the site page `/learn` and the app both read. No prices or payment amounts.
- `/consultation` was not edited. Its form does not yet have the new consent checkbox. See blockers.

## Approach

Capacitor, not a Trusted Web Activity. The partner screens, share sheet, QR code, consent checkbox, and About screen ship inside the app binary. The existing home-buying pages stay on https://www.thehomefront.ai. Android App Links and iOS Universal Links are limited to `/p/*` and `/join` so the rest of the site still opens in the browser.

Live URLs are unchanged: `/consultation`, `/real-estate/fallbrook`, `/real-estate/oceanside`, `/info`, `/home-value`, `/buy`, `/pcs`. The Google tag `AW-18483340182`, conversion events, `?hf_test=1` suppression, and the Meta domain-verification tag are unchanged. New routes are `/p/<code>`, `/join`, and `/learn`. They are `noindex` and are not in the sitemap.

Public pages say **partner code**. The partner list says "people you've invited" or "your network". The app does not promise a fee for inviting someone. Kienan is licensed in California and the app says he does not represent clients outside California.

Primary action is **Text 442-436-8161**. Call is second. The text drafts are unchanged:

- Hi, I'd like to know what my home is worth.
- Hi, I'd like a list of homes for sale in my area.
- Hi, I have a real estate question.

`?ref=` is stored in the first-party cookie `hf_partner_code` and in `localStorage`. `utm_*` and `gclid` are stored in `hf_attr`. Lead create reads those cookies and the existing `Leads` columns. Consent (checkbox, time, IP, page URL, disclosure version `2026-12-12`) is stored on the lead `journey` JSON. After you apply the migration below and set `LEADS_EXTENDED_COLUMNS=1`, the same values are also written to new columns.

## Security fixes in this pull request

These take effect when the site is deployed. They do not require the database migration:

- `/admin` and `/admin/lead-test` are no longer public. Set `ADMIN_SECRET` in Vercel. Until that variable exists, those URLs return 404. With the secret set, `/admin/login` asks for it and stores an httpOnly cookie.
- `/api/lead` no longer logs names, phones, emails, or the saved row. It returns `{ ok: true }` only.
- `/api/lead` and partner signup reject a filled `company_website` honeypot and rate-limit by IP. The limit is per server instance. It is not a global firewall.

## Live schema check (read-only, 12 Dec 2026)

Queried the production Supabase project without writing:

- There is no `public.partners` table and no `role` column.
- `is_admin()` selects `public.partners` where `role = 'ADMIN'`. That table is not there, so the function cannot succeed.
- `public."Partners"` and `public."Agents"` views exist. Nothing else depends on them.
- `public."Leads"` and `public."Referrers"` are ordinary tables.

Migration 1 creates `public.partners` when it is missing, and adds missing columns when a table with that name already exists. Policies still run after that step. Consent rows go in `public.consents`, not in `Referrers.notes`. Until `consents` exists, web partner signup still completes and does not change `notes`.

Migration 2 drops and recreates the two views only when nothing depends on them. If a dependent view shows up later, it sets `security_invoker` instead of dropping them.

`/api/partners/*` allows browser calls only from `capacitor://localhost`, `https://localhost`, `https://thehomefront.ai`, and `https://www.thehomefront.ai`.

`/api/partner/leads` now requires the partner's access token and returns names and status only, for that partner. `/api/leads/bulk` ignores any partner id sent by the browser and uses the signed-in partner.

The lead rate limit is in memory on each server instance. A shared store such as Upstash is the follow-up if one limit has to cover every instance.

Local `supabase start` was not run. This environment has no Docker and no local Postgres, so live mode against a local database could not be executed.

## Blockers until you apply the migrations

The migrations in `supabase/migrations/` were **not** applied to the Supabase project `gqgsbvztvwrbvgbitdua`. Production is unchanged. Do not run them until you have read them.

Until `20261212031250_security_views_and_lead_consent.sql` is applied:

1. `public."Partners"` and `public."Agents"` are still security-definer views. Anyone who can call the Data API can read partner name, email, and phone through those views. The migration recreates them as `security_invoker` and revokes anon and authenticated access.
2. `is_admin()` still looks for `public.partners.role = 'ADMIN'`, which is not how admins are stored. The migration replaces it so it is true only when `app_metadata.role` is `admin`. After applying it, set that claim on your user in the Supabase Auth admin. Do not put the role in user-editable user metadata.
3. `Leads` does not yet have `partner_code`, `gclid`, `attribution`, or `tcpa_*` columns. The app already stores those values inside `journey`. Set `LEADS_EXTENDED_COLUMNS=1` only after this migration succeeds.

Until `20261212025801_partner_referral_platform.sql` is applied, the new partner tables do not exist. The debug APK does not need them. The live partner API will fail until you apply it.

`20261212181500_lead_agent_code.sql` is also **not applied**. It adds `Leads.agent_code` for the team share codes `HF-KIENAN`, `HF-LEO`, `HF-LEVI`, and `HF-MICHAEL`. Do not run it until you approve it. Until then the app stores that code inside `Leads.journey` as `agent_code`, next to the existing partner code. Leave `LEADS_AGENT_CODE_COLUMN` unset. The team passcode for Profile is `HF-TEAM` in `lib/people/team.ts`. Each agent's card texts and calls that agent's number: Leo Corda 760-576-8447, Levi Cueto 951-514-1058, Michael Mariande 713-501-2342. Kienan and the home quick actions stay on 442-436-8161.

`/consultation` still posts leads without the new consent checkbox, because that page was left as-is. Add the checkbox there in a follow-up.

Older pages such as `/terms` and `/confirmation` still use the word "referral" in places this pull request did not rewrite.

## What you do yourself

### 1. Admin password

In Vercel, set `ADMIN_SECRET` to a long random password. Do not commit it. Open `/admin/login` after the next deploy.

### 2. Database

In the Supabase SQL editor, or with the Supabase CLI against a database you choose, review and run, in order:

1. `supabase/migrations/20261212025801_partner_referral_platform.sql`
2. `supabase/migrations/20261212031250_security_views_and_lead_consent.sql`

Then set `LEADS_EXTENDED_COLUMNS=1` on Vercel. Also set `REFERRAL_FINGERPRINT_SALT` to a long random string if you want install matching by a hashed IP. Leave it unset and that match is skipped. Manual codes and Play install referrers still work.

Set `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the publishable key. Never put the service role key in the app or in `NEXT_PUBLIC_` variables.

### 3. Google Play

1. Create a Play Console developer account and finish identity verification.
2. Create an upload keystore on a computer you control. Back it up. Losing it means you cannot ship updates to the same app.

```bash
keytool -genkeypair -v -keystore upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

3. Copy `mobile/android/keystore.properties.example` to `mobile/android/keystore.properties` and point it at that file. Both the keystore and the properties file stay out of git.
4. Build a release AAB only with that keystore. Do not upload an AAB signed by the debug key or by a throwaway CI key.
5. Package name: `ai.thehomefront.app`.
6. After the first upload, open Play Console, App signing, and copy the **app signing** certificate SHA-256 (not only the upload key). Set `ANDROID_SHA256_CERT_FINGERPRINTS` on Vercel and redeploy so `/.well-known/assetlinks.json` matches. App Links stay unverified until that value is live.
7. Store listing: privacy policy `https://www.thehomefront.ai/privacy-policy`. Short description under 80 characters. Full description. App icon 512. Feature graphic 1024x500. Phone screenshots at least two, 1080x1920 or 1080x2340. Content rating questionnaire. Data safety: name, email, phone, photos (optional profile), device id for the install match, and diagnostics. Data is not sold. Account deletion is in the app.
8. New personal Play accounts need a closed test before production. Follow the tester count and waiting period Play shows you.

### 4. Apple

1. Enroll in the Apple Developer Program and finish identity verification.
2. You need a Mac, or a Mac cloud build, with Xcode. This repository cannot archive the iOS app on Linux.
3. Open `mobile/ios/App/App.xcworkspace` after `npm install` and `npx cap sync ios` on the Mac.
4. Set the team, bundle id `ai.thehomefront.app`, and the Associated Domains entitlement `applinks:www.thehomefront.ai` and `applinks:thehomefront.ai`.
5. Set `APPLE_TEAM_ID` on Vercel (10 characters) so `/.well-known/apple-app-site-association` is real. Apple caches that file.
6. Create the app in App Store Connect. Privacy policy URL as above. Screenshots: 6.7-inch and 6.1-inch iPhone. Age rating. Export compliance: the app only uses HTTPS.
7. Provide a demo partner login in the review notes. Turn on push only after you add an APNs key. The app asks for notification permission and stores a token when Firebase and APNs are configured. Without `google-services.json` (gitignored) Android push stays off and the rest of the app still runs.
8. App Review risk: Apple rejects thin website wrappers (guideline 4.2) and apps that create accounts without a way to delete them (5.1.1). This build includes partner setup, a network list, native share, QR, deep links, a launch screen, and account delete on the sample profile. Reviewers may still ask why the home plan opens the website. The notes should say the partner tools are in the app and the public home search stays on the site. There is no in-app purchase.

### 5. Build the debug APK again

```bash
cd mobile
npm install
npm run build
npx cap sync android
cd android
export ANDROID_HOME="$HOME/android-sdk"
./gradlew assembleDebug
```

The APK is `mobile/android/app/build/outputs/apk/debug/app-debug.apk`.

A later store build must be produced with `VITE_DEMO=false` in `mobile/.env.production` after the website deploy and the database migration. That build registers and signs in through `/api/partners/register` and loads the invite list from `/api/partners/dashboard`. It does not use the sample list. A new account always receives a new partner code. An existing email on the old partner list is not treated as proof that the new account owns that code.

Android opens `https://www.thehomefront.ai/p/<code>` and `/join` in the app. The app reads the code from a cold start and from a link opened while it is already running, then shows the partner-code screen.

## Disclosure line

Kienan Wubs · DRE #02044387 · Brokered by Stemmerman Realty Group · Equal Housing Opportunity
