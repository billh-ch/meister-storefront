# Legal pages: Shipping, Returns, Terms, Privacy

The customer legal pages are `/shipping`, `/returns`, `/terms` and `/privacy`, plus their Greek versions under `/el/`. All their text lives in **one file**: `lib/legal/pages.ts`.

Each sentence is written as an `[English, Greek]` pair, side by side. The Greek dictionary (`lib/i18n/dictionaries/legal.ts`) is generated from the same pairs. As a result:

- you change a policy in one place, in both languages;
- `tests/legal-pages.test.mjs` fails if a Greek sentence is missing or the same as the English.

When you change a policy, also update `LEGAL_LAST_UPDATED` in the same file.

The pages are written from the research summarised below. **They have not been reviewed by a lawyer.** Have a Greek consumer/GDPR lawyer read them before relying on them.

## Where the legal information appears

| What | Where |
|---|---|
| Seller identity: MEISTER DIVING Ε.Ε., ΑΦΜ, ΓΕΜΗ, ΔΟΥ, address | `LEGAL_ENTITY` in `lib/business-contact.ts`. It appears in the footer, on Terms and Privacy, and in the footer of every email. `BUSINESS_LEGAL_NAME` / `BUSINESS_VAT_NUMBER` env vars still override it in emails. |
| 14-day withdrawal right and the model withdrawal form | `/returns`. The form has the anchor `#withdrawal-form`. |
| Withdrawal information on a durable medium | The order confirmation email: a "Returns and your rights" section with a link to the form and the Terms (`returnsInfo` in `lib/email/templates/customer.ts`). |
| Short returns/shipping text | Product page accordion (`shippingReturnsCopy` in `lib/mock-data.ts`) and homepage FAQ (`homepageFaqs`). Both link to the full pages. |
| Acceptance of the Terms | A line under the "Continue to payment" button (`components/checkout/checkout-form.tsx`). The binding "Pay" button is on Stripe Checkout. |
| Footer map | `components/footer-map.tsx`. Google Maps loads **only after a click**, because the embed sends the visitor's IP address to Google and may set cookies. |

## Things the shop must keep true (the pages promise them)

1. **Shipping prices must match WooCommerce.** The page publishes:
   - courier Greece: €3 up to 4 kg, +€1.50 per extra kg;
   - courier Cyprus: €15 up to 2 kg, +€5.50 per extra kg;
   - BOX NOW by locker size: €3/€4/€8 mainland, €4/€5/€9 islands, Cyprus from €7.

   Checkout charges whatever the WooCommerce shipping zones return. Remember:
   - WooCommerce rates are **net of VAT**: €3 gross is entered as €2.42 (`docs/guides/delivery-prices.md`);
   - every product needs a **correct weight**;
   - if a publicly shown price differs from what checkout charges, that is a misleading commercial practice.

   If prices change, update the page and WooCommerce together.
2. **Dispatch within 1 working day**, and delivery within **30 days** at most (CRD art. 18).
3. **Sale prices:** the struck-through "before" price must be the lowest price of the previous 30 days (Directive 98/6/EC art. 6a). WooCommerce keeps no price history, so this is an operating rule. Only put an item on sale if its regular price has really been charged for the last 30 days.
4. **Refunds** go out within 14 days of the withdrawal notice. They include the original standard delivery charge. You may hold the refund until the goods come back or the customer proves they sent them.
5. **Custom and made-to-measure items:** confirm with the customer before making them. Standard-size items ordered in for a customer are *not* custom and can be returned.
6. **Data requests** are answered free of charge within 1 month.

## Open items

- **Retention period:** the privacy policy says "as long as Greek tax and accounting law requires". Ask the accountant whether that is 5 years (Law 4308/2014) or 10 years (Law 5104/2024), then write the number in the policy.
- **Cyprus VAT:** ask the accountant whether Greek VAT is charged or OSS registration is needed.
- **US providers:** check each one (Vercel, Resend, Upstash, Stripe) on the [Data Privacy Framework list](https://www.dataprivacyframework.gov/list). Accept each provider's data processing agreement (DPA).
- **Cookie banner:** not built, because the site currently sets no analytics or advertising cookies, so none is required. Build it **before** adding Google Analytics/Ads or the Meta Pixel:
  - Accept all, Reject all and Customize, equal in size, colour and number of clicks, all on the first layer;
  - nothing loads before consent;
  - Google Consent Mode v2 in *basic* mode;
  - a "Cookie settings" link in the footer;
  - list the new cookies in the privacy cookie table.
- **Email address:** the site uses info@dive-meister.com everywhere. The old FAQ used info@meister.gr; confirm which address is monitored.

## Research summary and sources (December 2026)

- **Cookies.** Accept and reject must take the same number of clicks on the same level. Equal button design is recommended. No pre-ticked boxes and no cookie walls. Sources:
  - HDPA Recommendation 1/2020 ([PDF](https://www.dpa.gr/sites/default/files/2020-12/Sistaseis_1_2020.pdf));
  - the 2022 enforcement action ([press release](https://www.dpa.gr/en/enimerwtiko/press-releases/action-hellenic-dpa-informational-websites-cookies)).
- **Withdrawal.** Consumer Rights Directive [2011/83/EU](https://eur-lex.europa.eu/eli/dir/2011/83/oj), articles 9–16. In Greece: Law 2251/1994 articles 3ε–3ιβ ([lawspot](https://www.lawspot.gr/nomothesia/n-2251-1994/arthro-3e-nomos-2251-1994-dikaioma-ypanahorisis/)). The model form is in Annex Part B. If the customer is not informed, the period extends by 12 months (art. 10).
- **Legal guarantee.** Civil Code art. 534 ff., as amended by Law 4967/2022 (transposing [Directive 2019/771](https://eur-lex.europa.eu/eli/dir/2019/771/oj)): 2 years, and a 1-year presumption that a defect existed at delivery.
- **Disputes.** The EU ODR platform closed in 2025 ([Regulation 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj)), so no ODR link. ΚΥΑ 70330/2015 requires informing consumers about out-of-court resolution: the Consumer Ombudsman, and ECC Greece for cross-border cases.
- **Seller identification.** [E-commerce Directive art. 5](https://eur-lex.europa.eu/eli/dir/2000/31/oj); GEMI number on websites under Law 4919/2022 art. 22 §3 (secondary source).
- **Payment surcharges.** PSD2 [art. 62(4)](https://eur-lex.europa.eu/eli/dir/2015/2366/oj) bans card and SEPA transfer surcharges. The old site's "+€4 bank transfer" fee was unlawful.
- **Privacy.** [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) art. 12–13. The EU–US Data Privacy Framework was upheld by the General Court (T-553/23, 3 Sep 2025); an appeal (C-703/25 P) is pending.
- **Accessibility.** [Directive 2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj) exempts service microenterprises (fewer than 10 staff, €2M or less), which covers Meister.
