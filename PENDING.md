# tgo-superme-webinar · PENDING

French paid live workshop for SuperMe (MyEntourage Sàrl, Lausanne): "Atelier parental de 2 heures en direct",
screen-time conflicts, parents of children aged 6 to 11, speaker Nathalie Lamarque, 19 janvier 2027, 9 €.

- Copy + structure: `_intake/SuperMe_Webinar_French_Dark_Alternating_Final.html`, built verbatim
  (`app/_landing/content.ts`, all 120 text nodes checked against the source). Section order kept: hero, curriculum,
  "Ces situations", bonuses, mentor, FAQ.
- Theme: superme-product (navy #053279, cyan #00a8e8, DM Sans + Manrope), tokens copied into `app/globals.css`.
- Flow: `/` → `/checkout` (Razorpay, EUR) → `/thank-you?p=<payment_id>`. Every source CTA that opened the
  "Inscription" preview dialog now goes to `/checkout`.
- Single source for price, date, time and links: `app/_landing/offer.ts`.
- Checkout and thank-you strings were written by LAUNCH (the HTML has none): `app/checkout/ui.ts`.
- Not run: no install, build, dev server or typecheck. Run `npm install` then `npm run type-check`.

## Open, blocks money or the event

1. **Payment processor.** Built on Razorpay (house standard) in EUR. Razorpay onboards Indian businesses, and
   MyEntourage Sàrl is Swiss. Confirm whose Razorpay account takes this money and that international cards + EUR
   are enabled on it. If SuperMe needs Stripe instead, only `app/api/razorpay/*` and `startPayment` in
   `app/checkout/page.tsx` change.
2. **Start time.** Not in the source ("L'heure exacte de début ... reste à confirmer"). `START_TIME` in `offer.ts`
   is empty, so the thank-you shows a TODO and Pabbly sends a blank `start_time`.
3. **WhatsApp group invite link** (`NEXT_PUBLIC_WHATSAPP_INVITE`). It is bonus 2 and the thank-you's one next step.
4. **How the Zoom link reaches buyers.** The thank-you says it is shared in the WhatsApp group (house model).
   Confirm, or tell me the channel (email via Pabbly) and the line changes in `app/checkout/ui.ts`.
5. **Launch-price countdown.** Built exactly as the HTML: a 20-minute timer per visitor, stored in the browser;
   at zero every CTA and the checkout pay button lock ("Offre de lancement terminée"). It resets for a new
   browser and is not enforced on the server. No post-launch price is defined, so an expired visitor cannot buy
   at all. French/EU consumer law treats a countdown that does not reflect a real deadline as misleading.
   Decide: keep, tie it to a real date, or remove.
6. **Refund terms for this workshop.** Footer links go to mysuperme.com/privacy, /terms, /refund (as on
   superme-product). Confirm those cover a 9 € live workshop. No guarantee is stated anywhere, by design.
7. **Disclaimer.** SuperMe supplied none for this offer. The footer carries the house-standard disclaimer
   translated to French (`components/SiteFooter.tsx`). Needs a native/legal read.
8. **Domain.** `NEXT_PUBLIC_SITE_URL` has no fallback. Check the host with
   `curl -sS -o /dev/null -D - https://<domain> | grep -iE '^HTTP/|^location:'` and set the one that returns 200.
   Pixel classification binds at the root domain: if this runs on mysuperme.com, every SuperMe funnel shares it.

## Open, copy

- `app/checkout/ui.ts` (checkout labels, errors, thank-you text) needs a native French pass.
- The source's preview note ("Aperçu uniquement : la date, le tarif, l'intervenante et le contenu de l'atelier
  restent à confirmer avant publication.") was not rendered. Date, price, speaker and curriculum are therefore
  live as written: confirm them.
- Occupation question on checkout ("En activité professionnelle" / "Parent au foyer") drives `QualifiedLead`
  for working parents. Confirm that is the segment SuperMe wants optimised.
- The Razorpay payment sheet itself is in English.

## Setup (not code)

- Fill `.env.local` from `.env.example`. `NEXT_PUBLIC_PRICE_EUR` replaces the house `NEXT_PUBLIC_PRICE_RUPEES`
  (falls back to 9 if blank).
- `RAZORPAY_WEBHOOK_SECRET` comes from Settings > Webhooks, not API Keys. Register
  `<site>/api/razorpay/webhook`, event `payment.captured`. The webhook ignores any payment without
  `notes.kind = superme_webinar_ecrans`.
- Remove `META_CAPI_TEST_EVENT_CODE` before launch.
- GA4 and Clarity ids go in env; `components/Analytics.tsx` is already mounted.
- Pabbly: POST a sample payload with `is_test: true`, map every column, then one with `is_test: false`.
- One live low-value payment, closing the tab before the redirect, proves webhook, CAPI, GA4 MP and Pabbly.
- Bump `ASSET_V` in `app/_landing/asset-version.ts` whenever an image is replaced in place.
