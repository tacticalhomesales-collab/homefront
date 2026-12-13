# Conversion research

Studied in December 2026 for HomeFront Realty Group. The job of the site is to get a visitor to text, call, or send the form. Most traffic is mobile, and a large share comes from Google Ads. Notes below are from public pages and vendor docs, not from opening any live Google Ads click URL.

## Sites and docs reviewed

- Zillow, [How much is my home worth?](https://www.zillow.com/how-much-is-my-home-worth/) and [Sell](https://www.zillow.com/sell/). Address field first, a free estimate, then a path to an agent. The sell page offers a few-minute, no-commitment questionnaire.
- Realtor.com, [Seller’s Marketplace](https://www.realtor.com/sell/sellers-marketplace). Four named steps: address and a few home facts, see options, then a phone number, then complete the sale. “No commitment is required” sits on step 1.
- Redfin, [Sell](https://www.redfin.com/sell). The public sell page leads with an agent and a fee contrast. The fetched page did not show a multi-step seller quiz.
- HomeLight, [home value estimator](https://www.homelight.com/home-value-estimator), plus the [Growform walkthrough](https://www.growform.co/multi-step-form-examples/) of the live form. Promise up front (“8 quick questions”, “under 2 minutes”), a question counter, address first, contact details last, framed as “where should we send your estimate?”
- Opendoor, [how to request a cash offer](https://help.opendoor.com/selling/getting-your-offer/how-to-request-cash-offer). Address, short condition questions, an on-screen estimate, explicitly not a commitment. The full quiz is long (Growform counted 16 screens).
- Real Geeks. [Websites changelog](https://support.realgeeks.com/websites-changelog): a phone action bar at the bottom of the screen on phones, with Call, Text, and “Let’s Connect.” Text can use its own mobile number. Their home-valuation landing is a full-width “What’s Your Home Worth?” hero, one address row, and a short “what you get” section. The top nav is removed on that landing so the address box is the only next step. [Estate IQ](https://support.realgeeks.com/generate-custom-home-valuations-with-estate-iq) withholds the number until the visitor registers.
- Sierra Interactive. [Call Widget](https://help.sierrainteractive.com/helpcenter/setting-up-the-call-widget-for-mobile-lead-capture): a persistent one-tap call control on mobile and tablet only, not on desktop, dialing the header phone. [Seller lead sites](https://help.sierrainteractive.com/helpcenter/seller-lead-sites-setup-and-best-practices) push an instant valuation and will store an address even if the form is abandoned. Their own copy says the automated value is a starting point, not a CMA.
- kvCORE / BoldTrail, via [Ylopo’s integration note](https://www.yloposupportcenter.com/ylopo-boldtrail-integration). The pattern is a branded story site plus a separate home-search site. Leads register to keep browsing. HomeFront has no listing feed, so the search-registration half does not apply.
- Luxury Presence, [Optimize for mobile](https://www.luxurypresence.com/blogs/optimize-for-mobile-real-estate/). Contact and a specific CTA (“Get a Home Valuation”, “Schedule a Showing”) near the top, large tap targets, short menus.
- North County team sites on Luxury Presence: [Ken Follis & Sharon Robinson Group](https://kenfollisandsharonrobinsongroup.com/) (Fallbrook and Carlsbad offices, Buy / Sell / Invest, phone numbers on the page) and [The Bragg Team](https://braggteamsandiego.com/) (Oceanside and North County, Search Homes and Home Valuation in the hero). Bragg also publishes sold counts, sales volume, and star-review totals.
- Placement write-ups used as secondary sources, not as a substitute for the sites above: [Urban Marketing Edge](https://www.urbanmarketingedge.com/post/buyers-call-first-where-phone-number-goes-real-estate-website) (tap-to-call and tap-to-text before a form, three fields, say what happens next) and [Pillar’s mobile CTA note](https://usepillar.com/blog/mobile-first-cta-placement-button-position/) (Zillow, Redfin, and Homes.com use a sticky footer; the bar must not cover the thing the visitor is trying to use).

## Patterns that showed up more than once

1. **A phone action that stays on screen after the first buttons scroll away.** Real Geeks pins Call and Text to the bottom on phones. Sierra’s Call Widget is mobile and tablet only. The portal sites use a sticky footer on listing pages. The bar is a problem when it covers the photo, the filters, or the submit button.
2. **One concrete offer, not “Contact us.”** Home value, a list of homes, or a valuation report. The headline says what the visitor gets.
3. **Seller flow starts with the address and does not show a price until later.** Zillow, HomeLight, Realtor.com, Opendoor, Real Geeks, and Sierra all ask for the address first. HomeLight and Opendoor put the name and phone on the last step and show a progress count. Realtor.com says the first step is not a commitment.
4. **Text or call is easier than a form, and the form stays short.** On a phone, a tap opens the dialer or Messages. Forms that convert are a few fields (name, phone, the one fact the offer needs). The line under the button says what happens next.
5. **Trust sits next to the ask.** License numbers, a real person, and a local claim. Teams that have sales totals and star ratings put them in the hero. Those numbers are doing the work of a review widget.
6. **City and area pages end with a local version of the same offer.** Real Geeks area pages and Sierra seller pages are built to capture that city, not to dead-end in a paragraph.
7. **Ads landings drop the menu.** Real Geeks removes the top nav on the valuation landing so nothing competes with the address box. HomeFront already does this on `/consultation`, `/real-estate/fallbrook`, and `/real-estate/oceanside`.
8. **Exit popups, chat bubbles, and auto-texts are common and noisy.** HomeLight’s follow-up is an email plus several texts the same day. Sierra stores partial addresses. Real Geeks can gate a whole page behind a signup form.

## What we adopt

- **Sticky Text us / Call bar on screens under 768px**, after the first on-page Text/Call block has scrolled fully off the top. Hidden on desktop, hidden while a form field is focused, hidden while the menu is open, and padded so it does not cover a submit button. Text is the wider brand-blue button. Call is the secondary button. It uses the same SMS drafts, `sms:` / `tel:` links, and `trackContactAction` helper as the buttons already on the page, so the Google Ads labels stay `AW-18483340182/DcFGCNTeusodEJbHxe1E` (text) and `AW-18483340182/d9xZCNfeusodEJbHxe1E` (call). `?hf_test=1` still skips those labels. The Get the App bar is a normal-flow strip at the top and only renders when a store id is set or `?hf_appbar=preview` is present, so the two bars sit on opposite edges.
- **Clearer offers on home, sell, and buying.** Free home value report (a person reviews nearby sales and texts it; the page does not show a price). A custom home list texted to you (not a live feed). A PCS move plan on the military page: timing and areas, financing only through a preferred lender, mortgage services coming in 2027.
- **Two-step forms with “Step 1 of 2”.** Address or city first, then name, mobile, and optional email. The home buy/sell card, `/sell`, and `/buying` follow this. Contact details are the second step, which is the HomeLight / Realtor.com order, cut down to two steps because we do not have an automated value to justify eight condition questions.
- **A trust strip of facts already on the site**, next to those asks: retired Marine Gunnery Sergeant-led, licensed California general contractor, DRE #02044387, local North County team. The broker line stays in the footer.
- **City pages that are not ad landings close with a city-named ask** (Temecula, Bonsall, Vista, Murrieta, Escondido): text for a list of homes in that city, or request a free home value report. The SMS body stays one of the three existing drafts.

## What we skip, and why

- **Instant price, Zestimate-style number, or AVM range.** Zillow, HomeLight, Opendoor, Real Geeks, and Sierra all show or promise a number. HomeFront’s own pages say a local agent reviews sales and the site does not quote a result. Inventing a number would be a false offer.
- **Eight-to-sixteen-question condition quizzes, photo grading, and “partial lead” capture of an address before the person submits.** High friction, and saving an abandoned address is not something this site does.
- **Registration walls and an IDX home search.** No listing feed until the owner chooses one. Ylopo/BoldTrail and Real Geeks capture forms that hide the page behind a signup do not fit.
- **Sold counts, star ratings, review carousels, “X homes sold,” countdown timers.** The Bragg site uses them. We do not have those figures in the repo, so we do not display them.
- **Off-market list, downloadable relocation guide, cash offer.** There is no off-market inventory, no guide file, and no cash-offer product to point at.
- **Exit-intent and scroll popups, live chat, auto-texting.** They cover the form, add a third-party script, or send a message the visitor did not ask to send. The sticky bar is the scroll prompt we kept.
- **A second analytics or visitor-id tool.** Taps keep using the existing helper.
- **Visual changes to the Google Ads landings.** `/consultation` (every offer), `/real-estate/fallbrook`, and `/real-estate/oceanside` keep their current above-the-fold layout and the no-menu header. The sticky bar is the only new visual on those URLs. A city-specific closing block and a trust strip on those three pages are written down for Marketing and are not in this change.
- **Rewriting the consultation form into steps.** That form is on the ads page. Changing its fields or button would be a visual change and needs Marketing OK.

## Page order we used

On `/sell` and `/buying`: offer sentence, Text us / Call, trust strip, then the two-step form. Tap-to-text stays first because that is the lower-friction path on a phone. The form is there for someone who would rather type the address and wait for a text back.

On the home screen the hero and the buy/sell/qualify card stay where they are. The card now says which step you are on and what you get. Text us / Call and the trust strip sit directly under the card.
