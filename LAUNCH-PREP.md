# Launch prep: detroitdoodisposal.com → launch build

Internal file. Not published (only `site/` is). Prepared Dec 2 2026 by Helm. **Nothing here has been launched, merged, sent or changed on the live domain.**

- Launch build checked: branch `launch-build` at **7095939f**; Rigel's first check covers that commit.
- Dec 2 2026, 2:16 PM update (Brendan via SIC): Devin approved Privacy and Terms, and the phone number is confirmed. Pixel removed the four warnings in **8a9e4d5a** (`site/privacy.html`, `site/terms.html` and their sitemap lastmod only; no other wording changed). Rigel's re-check of the new head is recorded in section 3.
- Live baseline read on Dec 2 2026 at about 2:10 PM ET: the `sitemap.xml` and pages on www.detroitdoodisposal.com, the authoritative DNS (IONOS) and WHOIS.

## Dec 7 2026 update (Brendan, via SIC)

### Tracking: GA4 on in the launch build only
- **Where:** the `<head>` of every real page in `launch-build/site/` (not the redirect stubs). The generator is `scripts/conv.py` (`ga_tag()`, `DDD_MEASURE = INDEXABLE`), and the switch is `MEASURE` in `site/app.js`.
- **ID:** `G-CZJFZNVV76`, the GA4 property already on the live detroitdoodisposal.com, so his history continues. GTM `GTM-MFBP65FC` and Microsoft Clarity are not added back.
- **Behavior:**
  - Google signals and ad personalization are off.
  - No tag for Global Privacy Control, Do Not Track, automated browsers or known bots.
  - Events are the A/B plan's `experiment_impression`, `cta_click`, `call_click`, `form_start` and `form_submit`.
- **Preview (`main`):** no tag and no ID; nothing is measured on the noindex preview.
- **Proof:** see AB-TEST-PLAN.md, "Checked", Dec 7.
- **Needs Brendan's OK:** the launch-build `/privacy` now says the site uses Google Analytics. It covers the `ddd_exp` cookie and browser storage for 90 days, signals and ads off, GPC/DNT honored, and links to Google's opt-out. That is new wording on top of the page Devin approved Dec 2. The preview keeps the approved "no analytics" text.

### Insurance and guarantee: approved as written
- The FAQ answer reads "Yes. Detroit Doo Disposal is insured for residential and commercial work."
- The Terms section 5 satisfaction guarantee stands as written.
- Both are recorded in the claims sources. The "needs facts" markers are gone.

### No street address: service-area business
- **Schema:** `LocalBusiness` with no `address`, phone +1-734-301-7232, and `areaServed` listing Wayne County plus 24 cities. The 7 "call to confirm" towns are unchanged.
- **Footer:** all 24 city pages are linked.
- **Google Business Profile checklist for Brendan** (nothing done; it is Devin's profile):
  1. Business location: **off / "No, I deliver goods and services to my customers"**. The address stays hidden.
  2. Service areas (Google allows 20): Wayne County, plus Allen Park, Belleville, Brownstown Township, Dearborn, Dearborn Heights, Detroit, Flat Rock, Gibraltar, Grosse Ile, Lincoln Park, Riverview, Rockwood, Romulus, Southgate, Taylor, Trenton, Westland, Woodhaven and Wyandotte. Ecorse, Melvindale, Inkster, Huron Township and Plymouth are covered by "Wayne County".
  3. Primary category: "Pet waste removal service". Confirm the exact label in Google's picker.
  4. Phone: (734) 301-7232, the same as the site and schema.
  5. Website: `https://www.detroitdoodisposal.com/`. Add `?utm_source=google&utm_medium=organic&utm_campaign=gbp` only at cutover, so GA4 separates Business Profile clicks.
  6. Hours and services: match the site. Add no claim the site doesn't make.

### Booking and payment on the site
- **How it works:** the quote form on the site is HoundStack's own public form (`app.houndstack.com/signup/detroit-doo-disposal?embed=1`).
  - HoundStack turns that same form into "start service + pay by card" on its own when `instantStart` is true.
  - The card is taken by a Stripe PaymentIntent on Detroit Doo's Stripe Connect account (card only).
  - No site code change is needed. The embed switches by itself.
- **Today:** `instantStart` is false, so the form takes quote requests only.
- **What turning it on needs** (Detroit Doo's HoundStack account and Devin's Stripe; none of it done):
  1. "Accept signups online" turned on for Detroit Doo (`public_signup_enabled`).
  2. An active HoundStack plan that allows adding clients; the trial ended Nov 23.
  3. Devin's Stripe Connect account finished, with charges enabled.
  4. Priced services and zones checked, since the price shown becomes the price charged.
- **Test-mode proof: not done.** HoundStack has no Stripe test-mode environment today, and its end-to-end tests fake the connected account. A real test-mode run needs Stripe test keys and a test business on a local or staging HoundStack. No payment of any kind was run, and the real quote form was not submitted.


## 0. Correction to the brief: DNS is at IONOS, not Cloudflare

| Record (IONOS, TTL) | Value today | Role |
|---|---|---|
| NS | ns1022.ui-dns.com, ns1055.ui-dns.biz, ns1098.ui-dns.org, ns1100.ui-dns.de | IONOS DNS |
| `detroitdoodisposal.com` A (300) | 198.202.211.1 | Webflow apex; 301s to www |
| `www` CNAME (300) | cdn.webflow.com | Webflow site |
| MX (3600) | 10 mx00.ionos.com, 10 mx01.ionos.com | **Devin's email. Do not touch** |
| TXT (3600) | `v=spf1 include:_spf-us.ionos.com ~all` | **Email SPF. Do not touch** |
| TXT (3600) | `google-site-verification=i_xSm2a…` | **Search Console. Do not touch** |

The registrar is IONOS SE (created May 2 2025, expires May 2 2027). The `server: cloudflare` / `cf-ray` headers come from Webflow's own CDN. Nobody on our side has a Cloudflare zone for this domain. Changing DNS needs whoever holds the IONOS login, presumably Devin (see section 4).

## 1. Redirect map

The live sitemap lists 25 URLs, and `/index.html` also answers 200. The links inside the live pages add nothing new. `/privacy`, `/blog`, `/pricing` and similar paths 404 on the live site today. The footer's "Privacy Policy" link is `href="#"`.

The launch build keeps every live slug that has content, so 20 URLs stay at the same address and return 200. Five become 301s. Nothing 404s. The coverage was checked by script against `site/` at 7095939f.

| Live URL | New | Status |
|---|---|---|
| `/` | `/` | 200 |
| `/residential-services` | same | 200 |
| `/commercial-services` | same | 200 |
| `/about-us` | same | 200 |
| `/faq` | same | 200 |
| `/contact` | same (quote form) | 200 |
| `/service-areas` | same | 200 |
| `/terms` | same (live terms; Devin's approval pending) | 200 |
| `/thank-you` | same (noindex, call-only) | 200 |
| `/pooper-scooper-southgate-mi` | same | 200 |
| `/pooper-scooper-taylor-mi` | same | 200 |
| `/pooper-scooper-allen-park-mi` | same | 200 |
| `/pooper-scooper-wyandotte-mi` | same | 200 |
| `/pooper-scooper-trenton-mi` | same | 200 |
| `/pooper-scooper-lincoln-park-mi` | same | 200 |
| `/pooper-scooper-riverview-mi` | same | 200 |
| `/pooper-scooper-woodhaven-mi` | same | 200 |
| `/pooper-scooper-brownstown-mi` | same | 200 |
| `/pooper-scooper-gibraltar-mi` | same | 200 |
| `/pooper-scooper-belleville-michigan` | same | 200 |
| `/pooper-scooper-dearborn-heights-mi` | same | 200 |
| `/products` ("coming soon") | `/` | **301** |
| `/residential-commercial-form` | `/contact` | **301** |
| `/commercial-inquiry` | `/contact#property` | **301** |
| `/start` | `/contact` | **301** |
| `/index.html` | `/` | **301** |

These are new indexable pages that don't exist on the live site: `/in-the-news`, `/blog`, the 3 posts under `/blog/`, `/pricing`, `/privacy`, `/downriver`, `/western-wayne-county`, 4 service pages and 12 more city pages (`/pooper-scooper-dearborn-mi`, `-detroit-mi`, `-westland-mi`, …). They are all in `site/sitemap.xml`.

The 22 preview-only names (`/about`, `/areas`, `/book`, `/commercial`, `/residential`, `/mentions`, `/blog-*`, and short city slugs like `/pooper-scooper-taylor`) also get 301s, so the meta-refresh stubs in `site/` are never served.

**Where the 301s live:** in `vercel.json` at the root of this branch (30 rules). It isn't served, because the output directory is `site/`. Vercel applies these redirects before it serves files, so `/products` gets a real 301 even though `site/products.html` exists. `cleanUrls` serves `about-us.html` at `/about-us`. Both it and `trailingSlash: false` answer the `.html` and trailing-slash variants with a **308**, which is permanent and treated like a 301 by Google. That matches what the live site does with `/about-us/` today.

## 2. Hosting plan

**Host: Vercel, on the same account that already serves www.houndstack.com and mypets.services** (both confirmed `server: Vercel` today). Here's why:
- It gives real 301s from a file in the repo (`vercel.json`), plus clean URLs.
- DNS can stay at IONOS. Only the apex A record and the `www` CNAME change, so email (MX/SPF) and Search Console verification are untouched.
- The team already uses this host, so there's no new account and no new bill. Cloudflare Pages was not chosen: the apex would need the nameservers moved to Cloudflare, which means re-creating Devin's email records.

### Steps for Brendan, in order (none done yet)

**A. Before go day (nothing public changes)**
1. Privacy/Terms warnings are cleared (8a9e4d5a). Settle the remaining items in section 4, and get a Rigel PASS on whatever head goes live.
2. In Vercel, create a project from `Brendan-S20/ddd-preview`:
   - production branch `launch-build`
   - framework "Other", no build command, output directory `site`
   - `vercel.json` is picked up from the repo root.
3. Open the production `*.vercel.app` URL. Check that `/products` returns 301, `/about-us` returns 200, and the quote form loads.
   - Vercel's `*.vercel.app` URLs carry noindex and the pages' canonicals point to the real domain, so this test copy won't compete in search.
4. Under Project → Domains, add `www.detroitdoodisposal.com` (primary). Then add `detroitdoodisposal.com` set to **redirect 301 → www**. Vercel will show the exact DNS values it wants; use those if they differ from step 7.
5. Save screenshots of the current IONOS DNS panel: the rollback values are in section 0.
6. Leave the Webflow site **published and untouched**. It is the rollback.

**B. Go (about 15 minutes; TTL is already 300 s)**

7. In IONOS DNS, change exactly two records:
   - `detroitdoodisposal.com` A: `198.202.211.1` → `76.76.21.21` (or the value Vercel shows)
   - `www` CNAME: `cdn.webflow.com` → `cname.vercel-dns.com` (or the value Vercel shows)
   - Change nothing else (MX, SPF TXT and google-site-verification TXT stay).
8. Wait until Vercel shows both domains "Valid Configuration" and the certificate issued (usually a few minutes; expect brief HTTPS errors until then).
9. Verify:
   - `curl -I https://www.detroitdoodisposal.com/` shows `server: Vercel`
   - `/products`, `/start`, `/commercial-inquiry` and `/residential-commercial-form` return 301
   - `http://` and the apex return 301 to `https://www`
   - each of the 21 live 200 URLs in section 1 answers 200
   - `robots.txt` shows `Allow: /`
   - send one test email to Devin's address to confirm mail still arrives: **only with Devin's OK**, otherwise skip
10. In Google Search Console (the property verified by the TXT record, whoever owns it), submit `https://www.detroitdoodisposal.com/sitemap.xml`.

**C. Rollback (any time, about 5 to 10 minutes)**

11. In IONOS, put back `detroitdoodisposal.com` A `198.202.211.1` and `www` CNAME `cdn.webflow.com`. Webflow serves again as soon as the change propagates (TTL 300 s).
12. In Vercel, remove the two domains from the project.

**D. After go**

13. Keep the Webflow site published for 14 days as the rollback. After that, Devin decides whether to cancel the Webflow plan; it's his account and his bill.

## 3. Pre-launch check of launch-build 7095939f (Rigel)

**Rigel PASS on all six items, no blockers**: https://github.com/Brendan-S20/ddd-preview/issues/1#issuecomment-7355532886 (Dec 2 2026, 2:02 PM ET). Scope: `site/` at 7095939f.

| # | Item | Result |
|---|---|---|
| 1 | Indexing on | PASS. 46 indexable pages carry `index,follow`. noindex appears only on the 26 stubs, `/404` and `/thank-you`. No preview banner or host strings. `robots.txt` is Allow all plus the sitemap. |
| 2 | Canonicals | PASS. Each page has exactly one canonical, on `https://www.detroitdoodisposal.com/<own clean path>`, and `og:url` matches it. |
| 3 | Sitemap | PASS. Valid XML with 45 URLs, all on-host. It lists no stubs, no `/thank-you` and no 404s. |
| 4 | Quote form | PASS. `/contact` and `/pooper-scooper-taylor-mi` embed `app.houndstack.com/signup/detroit-doo-disposal?embed=1`, which renders as "Detroit Doo Disposal". The form was not submitted or typed into. |
| 5 | Phone links | PASS. Every `tel:` is `+17343017232` and shows as (734) 301-7232. The sticky Call bar works at 390 px; on /contact it hides while the form is on screen, by design. |
| 6 | Redirects | PASS. All 26 live URLs are covered (21 pages, 5 301s). Every destination is an indexable page. Every stub has a rule. |

Rigel's minor notes and what was done about them:
- `blog/index.html` is a byte-identical copy of `blog.html` (canonical `/blog`). After Rigel's check, Helm added two 301s to `vercel.json`: `/blog/index.html` and `/blog/index` go to `/blog`. There are now 30 rules; `site/` is unchanged.
- The `/404` rule will probably never fire. It is harmless and kept.
- The phone link inside the HoundStack form reads `tel:17343017232` (no `+`). It comes from Detroit Doo's HoundStack settings, which were left alone.

Not verified yet:
- The redirects were checked by reading `vercel.json`. Nothing was deployed, so they get re-checked in step 9.
- Only 4 pages were viewed in a browser; the rest were checked by script.
- Not tested: a quote submission and its delivery to the lead inbox, a real call, and the DNS cutover.

### Re-check after the Privacy/Terms change (head after 8a9e4d5a)

**Rigel PASS, no blockers**: https://github.com/Brendan-S20/ddd-preview/issues/1#issuecomment-7356214400 (Dec 2 2026). Head checked: e0c38e44 (`site/` equals 8a9e4d5a).
- Phone: all 337 `tel:` links are `+17343017232`, every visible number is (734) 301-7232, and the JSON-LD telephone is `+1-734-301-7232`, on both main and launch-build (header, footer, sticky bar, /thank-you, /privacy, /terms, blog, city pages, 404). A 10-digit search found no other number; the only matches were SVG coordinates and a directory listing ID on /in-the-news.
- Privacy/Terms: each diff is just the warning removal; no "Devin's approval" or "not been reviewed" text is left.
- Launch build: indexing on (46 pages), sitemap 45 valid URLs, canonicals match, the 30 redirects cover every legacy page. The quote form was not re-rendered (its files are unchanged).
- Not verified: quote form submit, real devices, Vercel redirects at runtime, the HoundStack form's own phone link (`tel:17343017232`, served by the app).

## 4. What still needs Devin (Brendan decides whether and how to raise it)

Cleared Dec 2 2026 (Brendan, via SIC): **Privacy and Terms approved by Devin** (warnings removed in 8a9e4d5a, `PENDING_DEVIN_LAUNCH_BLOCKERS` now empty), and **the phone number confirmed**: (734) 301-7232, `tel:+17343017232`, the number on the live site.

Still open:
1. **Form email.** The HoundStack quote form shows devin@detroitdoodisposal.com (from his HoundStack settings). Confirm it, or leave it as is.
2. **DNS access.** The domain and DNS are in an IONOS account, presumably Devin's. Either Devin makes the two record changes in step 7, or he gives Brendan access.
3. **Where quote requests go.** Today the Webflow forms send leads to Devin through Webflow. After launch, every quote goes into his HoundStack account (the detroit-doo-disposal signup, leads only; public signup is off). Devin needs to know to watch HoundStack for them.
4. **Things the live site has that the launch build drops:**
   - Google Tag Manager `GTM-MFBP65FC` and Microsoft Clarity. GA4 `G-CZJFZNVV76` is kept: it is in the launch build as of Dec 7.
   - The Jobber client-hub login link, which existing customers may use.

   Keep, add back or drop is Devin's call.
5. **Go date and Webflow.** Devin agrees to the move, the go date, and keeping Webflow published 14 days for rollback.

Not a Devin item, but open before launch: **the drawings.** Brendan wants the cartoon dogs redone. Three style samples are on the preview at `/art-samples` (noindex); once Brendan picks one, the 14 drawings get redrawn on main and launch-build, and Rigel checks the new head.

## Not done in this job

- No DNS change.
- No edit to detroitdoodisposal.com or Webflow.
- No Vercel project.
- No merge of launch-build.
- No form submission.
- No contact with Devin or Detroit Doo.
- No change to Detroit Doo in HoundStack.
- Texting untouched.
- The preview (main) stays noindex.
