# The Angel House Cleaning — PRD

## Product
Conversion-optimized marketing + lead site for a Dallas / North Dallas cleaning company (Commercial + Residential, commercial-lead positioning). Brand: green `#66CC33`, navy `#191970`. HQ: 5465 Legacy Drive Suite 650, Plano, TX 75024. Inquiries → `theangelhc@gmail.com`.

## Pages
Home · Commercial · Residential · About · Client Feedback (`/feedback`) · Contact · Admin login (`/admin/login`, unlinked) · Admin Contacts (`/admin/contacts`, unlinked) · Admin Reviews (`/admin/reviews`, unlinked)

## Implemented
- **Public site**: 5 pages, Dallas / North Dallas positioning (no DFW/Fort Worth/Metroplex references anywhere), Woman-Owned / Minority-Owned / Insured badges, Capability Statement download.
- **Homepage H1**: *"Your Trusted Commercial & Residential Cleaning Partner Across Dallas & North Dallas"*.
- **Commercial page**: facility-level tone — *"Comprehensive Facility Services"* / *"Your Facility Deserves Professional Care"* / *"Consistent Service, In Writing"* / *"Zero Operational Disruption"* / *"customized cleaning plans"* / *"operations"*.
- **Contact form** (`POST /api/contact`): persisted to Mongo `contacts`; supports Commercial/Residential/Partner, businessName, squareFootage, propertyType (incl. Educational, Government/Municipal).
- **Review funnel**: `/feedback` picker → `/feedback?type=...` pre-tagged form with subtle `Residential Feedback` / `Commercial Feedback` label → rating routing (4-5★ + consent → Google review CTA; 1-3★ → follow-up tone); moderation-gated `/api/reviews/public` (PII stripped).
- **Admin system**: single-admin JWT (12h TTL, 5-attempt/IP lockout), Contacts dashboard with Generate Review Invite modal (Copy Link / Text / Email subject / Email body), Reviews moderation (Approve / Reject / Follow-up / Reopen, filter pills).
- **Footer CTA**: "Leave a Review" link → `/feedback`.
- **Contact page CTA**: "Share Your Experience" + per-type quick buttons → `/feedback?type=...`.
- **Email scaffolds**: contact + review notifications queued for `theangelhc@gmail.com` (disabled until `RESEND_API_KEY` added — flips on automatically).

## Credentials
`theangelhc@gmail.com` / `VaultRiver!CleanOps47` — see `/app/memory/test_credentials.md`.

## Integrations
- MongoDB — live.
- Resend — scaffolded, pending API key.

## Backlog (P0 → P2)
- **P0** — Paste `RESEND_API_KEY` in `/app/backend/.env` to activate notifications.
- **P1** — Replace `/capability-statement.txt` placeholder with final branded PDF at `/capability-statement.pdf`.
- **P1** — Set `REACT_APP_GOOGLE_REVIEW_URL` once Google Business Profile is verified (placeholder note auto-hides).
- **P2** — Dedicated `/government` landing page (NAICS/UEI/CAGE capture) for public-sector leads.
- **P2** — Admin CSV export of contacts or filtered reviews, follow-up-flag filter.
- **P2** — SEO: per-page meta, sitemap, analytics.

## QA Status (pre-publish)
- `iteration_2.json`: 26/26 backend pytest · 100% frontend flows · zero critical / minor / UI / integration issues.
- Database clean (zero real records at publish time).
- Testing suite at `/app/backend/tests/test_reviews_admin.py`.

## Key Files
- `/app/backend/server.py`, `/app/backend/auth.py`, `/app/backend/services/email_service.py`.
- `/app/frontend/src/pages/HomePage.jsx`, `CommercialPage.jsx`, `ResidentialPage.jsx`, `AboutPage.jsx`, `ContactPage.jsx`, `ReviewsPage.jsx`, `AdminLoginPage.jsx`, `AdminContactsPage.jsx`, `AdminReviewsPage.jsx`.
- `/app/frontend/src/data/mock.js` (nav links, serviceArea, testimonials).
- `/app/frontend/public/capability-statement.txt` (placeholder).
- `/app/memory/test_credentials.md` — current admin credentials.
- `/app/contracts.md` — API contract doc.

## 2026-12-07 — SEO / social metadata
- Added Impact-Site-Verification line (Chewy) at bottom of homepage.
- index.html: static title "The Angel House Cleaning | House & Office Cleaning in North Dallas", meta description, canonical, OG + Twitter tags.
- New public assets: /og-angel-house-1200x630.png (branded logo image), /favicon.ico, /angel-icon-192.png, /apple-touch-icon.png (logo icon crop).
- Deployed & verified on production: non-www 200; www 308-redirects to non-www; tags present in initial HTML.
- Open: homepage hero background stock photo shows a visible watermark (left edge) — replace with licensed/own photo.

## 2026-12-07 — Hero, per-page SEO, structured data, quote alerts
- Hero: AdobeStock watermarked image replaced by AI-generated crew photo /images/crew-hero.jpg (Latina crew, navy polos) — not a real crew photo; swap when the owners have one.
- Per-page meta: src/seo/pages.json (single source) + useSeo hook; post-build scripts/prerender-meta.js writes build/<route>/index.html so the first HTML has the right title and OG tags (verified live). Share images: og-commercial/residential/contact-1200x630.jpg, homepage og-angel-house-1200x630.png.
- JSON-LD HouseCleaning service-area business (no street address), areaServed 9 cities, offer catalog. robots.txt (Disallow /admin) + sitemap.xml (6 URLs).
- Contact page: isPartner derived from URL (fixes the partner form staying open); "Corporate Office — not a walk-in location"; footer shows city only.
- Quote form: required city; optional Call/Text/Email preference; reachability rules enforced in backend model_validator.
- Quote alerts: Emergent managed email (EMERGENT_EMAIL_KEY, EMAIL_FROM_NAME, QUOTE_ALERT_EMAIL=info@theangelhousecleaning.com). Sent in a background task with retries; emailSent flag. Partner inquiries and reviews send no alerts (review alerts paused).
- Live tests 2026-12-07: "TEST Residential Quote - please ignore" (Frisco, Text) and "TEST Commercial Quote - please ignore" (McKinney, no preference) both emailSent=True.
- Backlog: real crew photo; review alerts (paused); Google review URL; branded capability PDF; Search Console + GBP setup by the owners.

## 2026-12-08 — Content corrections
- Public email is now info@theangelhousecleaning.com (mock.js companyInfo). Quote alerts still go to info@ through QUOTE_ALERT_EMAIL.
- Capability statement section and links removed; the draft file moved to /app/memory/capability-statement-draft.txt, to restore when the branded PDF arrives.
- Removed the 4.5 rating badges (Home, Commercial, About) and the mock testimonials. /feedback form and approved-review display kept.
- Removed the "Primary Focus" badge. New intro line: "We offer commercial cleaning for offices and facilities, plus recurring, deep, and move-out cleaning for homes across North Dallas."
- Hero alt text: "Cleaning team in an office lobby".

## 2026-12-08 — Google reviews
- companyInfo.googleMapsUrl = https://www.google.com/maps?cid=16062763867330341320 (confirmed listing).
- Homepage: new "Read our reviews on Google" section/button (home-google-reviews-btn), placed before the final CTA.
- /feedback thank-you screen: optional "Leave a Google review" button shown after every submission, whatever the rating (no review gating). Follow-up call/contact buttons still appear for 1–3 stars.
- Verified live on mobile: both buttons open "The Angel House Cleaning - Google Maps". The live test review "TEST Please Reject" was rejected.
