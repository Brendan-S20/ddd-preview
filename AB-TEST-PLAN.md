# Detroit Doo A/B tests: status and plan

## Status (2026-12-07, built by Helm)

- All three tests are built into the site.
- **Dec 7 2026 (Brendan, via SIC): GA4 is on in the launch build only.** It uses the existing GA4 property `G-CZJFZNVV76`, the one already on the live detroitdoodisposal.com. GTM `GTM-MFBP65FC` is not used.
  - Launch build (`launch-build`, `site/`): `MEASURE = true`, gtag.js on every real page, `allow_google_signals: false`, `allow_ad_personalization_signals: false`. No tag at all for Global Privacy Control, Do Not Track, `navigator.webdriver`, or known bot user agents.
  - Preview (`main`, noindex): `MEASURE = false`, no GA4 ID, no tag, nothing stored, nothing sent.
- The embedded HoundStack quote form does its own tracking (a POST to app.houndstack.com and a Cloudflare cookie); that is outside this site's code.
- Every visitor sees the control. Non-control arms ship inside `<template>` tags and never render unless asked for by a preview link below.
- Measurement starts only when the launch build goes live on detroitdoodisposal.com. The first two weeks are the measurement run in section 1, not a result.

### Preview links for every arm

Preview links render one arm for that page load only. They write nothing and fire nothing.

| Test | Arm | Link |
| --- | --- | --- |
| exp_hero | control | https://brendan-s20.github.io/ddd-preview/ |
| exp_hero | variant_b | https://brendan-s20.github.io/ddd-preview/?exp_hero=variant_b |
| exp_hero | variant_c | https://brendan-s20.github.io/ddd-preview/?exp_hero=variant_c |
| exp_quote | control | https://brendan-s20.github.io/ddd-preview/contact |
| exp_quote | variant_b (home starter) | https://brendan-s20.github.io/ddd-preview/contact?exp_quote=variant_b |
| exp_quote | variant_b (one-time preset) | https://brendan-s20.github.io/ddd-preview/one-time-dog-poop-cleanup?exp_quote=variant_b |
| exp_quote | variant_b (property starter) | https://brendan-s20.github.io/ddd-preview/commercial-services?exp_quote=variant_b |
| exp_quote | variant_b (city page) | https://brendan-s20.github.io/ddd-preview/pooper-scooper-taylor-mi?exp_quote=variant_b |
| exp_plan | control | https://brendan-s20.github.io/ddd-preview/residential-services |
| exp_plan | variant_b (plan table) | https://brendan-s20.github.io/ddd-preview/residential-services?exp_plan=variant_b |
| exp_plan + exp_quote | table feeding the starter | https://brendan-s20.github.io/ddd-preview/residential-services?exp_plan=variant_b&exp_quote=variant_b |

### Which test owns a page view

- Home: the visitor's `home_slot` (exp_hero or exp_plan, 50/50). Home has no plan block, so when `home_slot` is exp_plan, exp_hero owns the view. In practice every home view belongs to exp_hero.
- Residential pages: exp_plan.
- Every other page with the quote form: exp_quote.
- Assignment: one first-party cookie and localStorage key `ddd_exp` (v1, 90 days), written only on the launch build. A preview link with `?exp_*=` shows that arm and turns measurement off for that view. Known bots get control and are never counted.

### Checked

Chromium and WebKit, 390 and 1280 wide, on both branches: every arm renders, no sideways scroll, no form posts. The quote form was never submitted.

Dec 7 2026 tracking proof (`tools/ga_proof.mjs`, with every Google request blocked so nothing reached GA):

- Launch build, ordinary visitor: gtag loads, config `G-CZJFZNVV76` with signals off, one `experiment_impression` per view.
- Launch build with GPC, DNT or webdriver: no tag and no Google request.
- Launch build with a forced `?exp_quote=` view: config only, no experiment events.
- Preview: no tag and no Google request in any case.

---


Plan by Lens. Wired by Helm on 2026-12-07; see Status above. Measurement is on in the launch build only (Brendan, Dec 7 2026), with the existing ID `G-CZJFZNVV76`.

Written 2026-12-07 by Lens for Maya. Preview checked the same day: https://brendan-s20.github.io/ddd-preview/ (noindex). Three tests only: `exp_hero`, `exp_quote`, `exp_plan`.

## 1. Nothing here is a measurement

GA4 has never been on this preview. There is no measured baseline, no measured traffic, and no measured form-submit rate.

Every rate and every traffic number below is an assumption or a guess. They are labeled as such. They are not Detroit Doo results.

The first two weeks after Brendan turns GA4 on are a measurement run. They replace these guesses with observed control rate and observed weekly volume. Those two weeks are not a test result. Do not call a winner from them.

What cannot be concluded now:

- Which variant is better. No variant has been shown to anyone under measurement.
- Whether 2% or 5% is closer to the real form-submit rate.
- Whether a low week or a high week is the real volume.
- Anything about SEO rank. The preview is noindex. A changed H1 on a noindex host is not a ranking result.
- Anything about bots or github.io preview traffic. That traffic is not a decision sample.

Defaults chosen for this plan, because no baseline exists: minimum detectable effect of +2 percentage points absolute; assumed baselines 2% and 5%; low week 100 sessions and high week 500 sessions; Bonferroni alpha on the three-arm test; on the home page a visitor is in only one of `exp_hero` or `exp_plan`.

## 2. Decision setup (all three tests)

| Item | Rule |
| --- | --- |
| Primary metric | `form_submit` ÷ `experiment_impression`, for visitors who saw that experiment and variant |
| What a win means | That variant's primary rate is higher than control at the planned n, and the guardrail is intact |
| Guardrail | `call_click` ÷ `experiment_impression` on the same experiment and variant |
| Guardrail decision | No-ship if the variant's call-click rate is down by a relative 20% or more versus control, even when the primary rate is up. 20% is a decision rule. It is not a second powered test. |
| Diagnostics (not a ship call) | `cta_click`, `form_start`, and on `exp_quote` variant_b only `quote_start` and `quote_step` |
| Click rate | Not the primary. A higher CTA click rate with a flat form-submit rate is not a win. |
| Window | Until every arm has its planned n impressed page views. No earlier winner. |
| Unit in the ratio | Event counts in free GA4. One `experiment_impression` is one page view. Free GA4 explorations do not give a clean unique-visitor denominator without BigQuery, which this plan does not use. The ratio is submits per impressed page view. |

The two-proportion formula treats impressions as independent. The same browser can reload and add another impression. That makes a close call slightly anti-conservative. Do not ship a variant on a small margin.

`form_submit` is counted only when a thank-you page view arrives from `contact.html`. It is not the same thing as a row in the Detroit Doo lead list. Do not create a lead to check the event.

## 3. Sample-size method

Two-sided test, 80% power. Normal two-proportion formula, equal n per arm, rounded up to a whole impressed page view:

```
n = (z_{1-α/2} + z_{0.80})^2 × [p(1-p) + p'(1-p')] / (p' - p)^2
```

Inputs used:

- `z` for two-sided alpha 0.05 = 1.9600
- `z` for 80% power = 0.8416
- `(1.9600 + 0.8416)^2` = 7.84896
- Baseline `p`: assumption, not a measurement. Two rows: 0.02 and 0.05.
- `p'` = `p` + 0.02
- Minimum detectable effect: **+2 percentage points absolute** (2% → 4%, or 5% → 7%)

Why this effect is the smallest change worth shipping: on a local Wayne County service site, fewer than two extra quote submits per 100 impressed page views does not change the weekly quote pile enough to staff a route differently or to keep a second layout. A +1 point effect would also need about four times the sample, which this traffic cannot finish in a season. The +2 point floor is a judgment, not a measured lift.

| Assumption (not a measurement) | Control rate | Variant rate under the MDE | Alpha | n per arm |
| --- | --- | --- | --- | --- |
| 2% baseline, two arms | 0.02 | 0.04 | 0.05 | **1,139** |
| 5% baseline, two arms | 0.05 | 0.07 | 0.05 | **2,210** |
| 2% baseline, `exp_hero` (alpha adjusted) | 0.02 | 0.04 | 0.025 | **1,379** |
| 5% baseline, `exp_hero` (alpha adjusted) | 0.05 | 0.07 | 0.025 | **2,676** |

Check: at 2% and alpha 0.05, variance = 0.02×0.98 + 0.04×0.96 = 0.058, so n = 7.84896 × 0.058 / 0.0004 = 1,138.10, which rounds up to 1,139. At 5%, variance = 0.1126, n = 2,209.48, which rounds up to 2,210.

The normal approximation is rough at a 2% rate. It is still the planned n, because there is no baseline to fit a better model. Do not quote these n values as if they were exact.

The 5% row needs more visitors than the 2% row. The same absolute +2 points is a smaller relative change when the baseline is higher, and the variance is higher. A higher assumed baseline does not make the test finish sooner.

## 4. Traffic guesses and the measurement run

Guesses for a local Wayne County service site. Not measurements.

| Guess | Site sessions in the week |
| --- | --- |
| Low week | 100 |
| High week | 500 |

Page-view guesses per session, also not measurements:

| Page | Page views per session |
| --- | --- |
| Home (`/`) | 0.50 |
| Contact (`/contact`) | 0.10 |
| Residential (`/residential-services`) | 0.10 |
| Weekly (`/weekly-dog-poop-pickup`) | 0.05 |
| Pricing (`/pricing`) | 0.10 |

Home is split 50/50 between `exp_hero` and `exp_plan` before either arm is applied (section 6). So hero impressions are 25% of sessions, and plan impressions are 50% of sessions (the home plan half, plus residential, weekly, and pricing).

| Test | Low-week impressions (all arms) | High-week impressions (all arms) |
| --- | --- | --- |
| `exp_hero` | 25 | 125 |
| `exp_quote` | 10 | 50 |
| `exp_plan` | 50 | 250 |

We will not know which row is real until GA4 has been on for two weeks. Those two weeks are a measurement run, not a test result. After them, keep the +2 point MDE and the same formula, swap in the observed control rate and the observed weekly impressions, and recompute n. If two weeks produce only a handful of submits, the rate is still unknown. Keep the assumption and say so.

Run time in the test sections is `ceil(n per arm / impressions per arm per week)` using the table above. Weeks are calendar time only if the weekly impression guess holds every week. They are not a promise.

## 5. Assignment

Client-side. Sticky for 90 days.

Key name, in both stores: `ddd_exp`.

- First-party cookie `ddd_exp`: `Path=/`, `SameSite=Lax`, `Max-Age=7776000` (90 days), `Secure` on https. No `Domain` attribute.
- `localStorage` key `ddd_exp`, same JSON value.

If the two disagree, the cookie wins and localStorage is overwritten. If only one exists, copy it to the other. If neither exists, assign once and write both. Do not re-roll inside the 90 days.

```json
{
  "v": 1,
  "home_slot": "exp_hero",
  "exp_hero": "control",
  "exp_quote": "control",
  "exp_plan": "control",
  "ts": "2026-12-07"
}
```

Splits, applied at assignment, not when the page happens to load:

- `home_slot`: 50/50 `exp_hero` or `exp_plan`
- `exp_hero`: even three-way split, control / variant_b / variant_c
- `exp_quote`: 50/50
- `exp_plan`: 50/50

While the switch is off: render control everywhere, write no key, fire no events, make no network call.

Bots (`navigator.webdriver`, or a known bot user agent): render control, write no key, fire no events. Bot traffic is not a decision.

The noindex preview host `brendan-s20.github.io` is not a decision sample. Decision reads, once GA4 is on for real, filter to the production host. Preview traffic never crowns a winner.

## 6. One treatment per view

A visitor is not in two overlapping tests on the same view.

Rule:

- On `/` only, `home_slot` picks the one experiment that may change the page and that may fire `experiment_impression`.
- If `home_slot` is `exp_hero`: render the hero arm, leave the frequency block on its control markup, do not fire `exp_plan`.
- If `home_slot` is `exp_plan`: render the plan arm, leave the H1 and the hero CTA on control, do not fire `exp_hero`.
- On `/residential-services`, `/weekly-dog-poop-pickup`, and `/pricing`: only `exp_plan` runs. The stored `exp_plan` arm is the one assigned on day one, so home and pricing do not re-randomize the same person.
- On `/contact`: only `exp_quote` runs.
- `exp_quote` does not share a view with the other two tests.

A person may be in `exp_hero` on home and later in `exp_plan` on pricing. That is allowed. The same view never shows both treatments. Each test's rate uses only the impressions and the submit events that carry that test's name (section 8).

`exp_hero` must not change the title tag, meta description, canonical, or robots. Echo's H1 copy is the only hero change. This plan does not add an SEO experiment.

## 7. exp_hero

Home page only (`/`). Three arms.

| Arm | What the visitor sees |
| --- | --- |
| control | Current H1: "Pooper Scooper Service in Downriver & Wayne County, MI". Current hero CTA: "Get my free quote". Confirmed on the preview 2026-12-07. |
| variant_b | Echo's H1 and hero CTA. Lens does not write this copy. |
| variant_c | Echo's second H1 and hero CTA. Lens does not write this copy. |

If Echo's line for an arm is missing, that arm does not launch: render control and do not fire a variant impression for it.

**Hypothesis.** On the home page, Echo's H1 and hero CTA raise the form-submit rate per visitor above the current H1 and "Get my free quote".

**Primary metric.** `form_submit` ÷ `experiment_impression` for `experiment=exp_hero`, per variant. Not click rate.

**Guardrail.** `call_click` ÷ `experiment_impression` for `exp_hero`. No-ship if a variant is down by a relative 20% or more versus control, even when the primary is up. The 20% rule is not powered.

**Alpha.** Compare variant_b with control, and variant_c with control. Do not make variant_b versus variant_c a third primary test. Two comparisons at 0.05 would put the family-wise false-winner rate near 10% if the tests were independent. This plan adjusts with Bonferroni: each comparison uses two-sided alpha 0.025. Power stays 80% for each comparison against control. If both variants beat control, ship the higher point estimate and say that pick is not its own powered test.

**Sample size per arm** (whole impressed page views):

| Assumed baseline | Planned n per arm | All three arms |
| --- | --- | --- |
| 2% (assumption) | 1,379 | 4,137 |
| 5% (assumption) | 2,676 | 8,028 |

**Run time** (guesses):

| Assumed baseline | Low week (100 sessions, 25 hero impressions, 8.33 per arm) | High week (500 sessions, 125 hero impressions, 41.67 per arm) |
| --- | --- | --- |
| 2% | 166 weeks | 34 weeks |
| 5% | 322 weeks | 65 weeks |

At the low guess this test does not finish in a season. That is a reason to read the two-week measurement run before promising a date. It is not a reason to call a winner early.

**Stop rules.** No winner before each arm has its planned n. Stop early only if the guardrail is broken after at least half the planned n in every arm (690 of 1,379, or 1,338 of 2,676, once the baseline row is locked), or if the form starts erroring. A guardrail stop ships control. It is not a win for either variant. Peeking is allowed for bugs only (wrong arm rendered, missing events, duplicate impressions, broken form). A bug peek is not a result.

## 8. exp_quote

Contact page only (`/contact`). Two arms. Alpha 0.05, no Bonferroni adjustment (one comparison).

| Arm | What the visitor sees |
| --- | --- |
| control | The current page: the HoundStack iframe only (`https://app.houndstack.com/signup/detroit-doo-disposal?embed=1`). |
| variant_b | A four-field starter, then the same iframe. Fields, in order: dogs, frequency, yard size, ZIP. No prices. No discounts. The starter does not submit a lead. The iframe is still the only submit. |

**Hypothesis.** On the contact page, a four-field quote starter before the same iframe raises the form-submit rate per visitor above the iframe alone.

**Primary metric.** `form_submit` ÷ `experiment_impression` for `experiment=exp_quote`.

**Guardrail.** `call_click` rate per impressed page view. No-ship on a relative drop of 20% or more, even if the primary is up. Not a second powered test.

**Sample size per arm:**

| Assumed baseline | Planned n per arm | Both arms |
| --- | --- | --- |
| 2% (assumption) | 1,139 | 2,278 |
| 5% (assumption) | 2,210 | 4,420 |

**Run time** (guesses):

| Assumed baseline | Low week (10 contact impressions, 5 per arm) | High week (50 contact impressions, 25 per arm) |
| --- | --- | --- |
| 2% | 228 weeks | 46 weeks |
| 5% | 442 weeks | 89 weeks |

Contact is a thin page under both guesses. The measurement run has to show a real contact volume before anyone schedules this test as a short project. Do not call it early to make the calendar work.

**Stop rules.** Same as `exp_hero`. Half of planned n is 570 (2% row) or 1,105 (5% row). Form erroring includes: the iframe blank or failing to load, the starter script throwing, the starter covering the iframe so it cannot be focused, or thank-you not reached from contact. Stop and ship the control markup.

`quote_start` and `quote_step` describe variant_b only. They have no control counterpart. They are a funnel diagnostic, not a comparison and not a ship metric.

## 9. exp_plan

Pages that present residential frequency:

- `/` (only when `home_slot` is `exp_plan`)
- `/residential-services`
- `/weekly-dog-poop-pickup`
- `/pricing`

Two arms. Alpha 0.05. One comparison.

Both arms list the same five frequencies, in this order, with no prices and no new claims: twice a week, weekly, every other week, monthly, one time. Copy in the table comes from sentences already on these pages. The weekly page today leads with four recurring lines and links one-time; both arms still show all five, using the one-time sentence already on that page, so the table does not add an option the control lacks.

| Arm | What the visitor sees |
| --- | --- |
| control | The current frequency block. On residential that is the five schedule cards ("Pick a schedule: twice a week to one-time"). On home, weekly, and pricing it is the current list of those frequencies. |
| variant_b | The same five frequencies in one comparison table (frequency, how often the visit happens, who it fits). No prices. |

**Hypothesis.** On the residential-frequency pages, a comparison table of the same five frequencies raises the form-submit rate per visitor above the current frequency cards.

**Primary metric.** `form_submit` ÷ `experiment_impression` for `experiment=exp_plan`.

**Guardrail.** `call_click` rate per impressed page view. Relative drop of 20% or more is a no-ship, even when the primary is up. Not powered.

**How this stays unconfounded with `exp_hero`.** Section 6. On the home view the visitor is in exactly one of the two tests. The other test stays on control markup and does not fire an impression. Off home, `exp_hero` does not run. Stored arms are not re-rolled per page.

**Sample size per arm:** 1,139 at the 2% assumption, 2,210 at the 5% assumption. Same formula and same +2 point effect as `exp_quote`.

**Run time** (guesses):

| Assumed baseline | Low week (50 plan impressions, 25 per arm) | High week (250 plan impressions, 125 per arm) |
| --- | --- | --- |
| 2% | 46 weeks | 10 weeks |
| 5% | 89 weeks | 18 weeks |

This is the only test that can finish inside a few months, and only at the high-week guess. The low-week guess still takes about a year at 2% and longer at 5%. Do not treat the 10-week cell as the plan until the measurement run shows the high week is real.

**Stop rules.** Same as the others. Half n is 570 or 1,105. A broken frequency module (missing frequency, a price appearing, a sixth option) is a form-path bug: stop and ship control.

## 10. Stop rules (shared)

1. No winner call before every arm has the planned n for the baseline row locked after the measurement run.
2. Stop early only if the guardrail is broken after at least half the planned n in every arm, or if the form starts erroring.
3. An early guardrail stop means ship control. It does not crown a variant.
4. Peeking is allowed for bugs only. A bug peek is not a result.
5. Do not stop early because the primary metric is ahead.
6. Do not read the noindex preview, bot traffic, or the two-week measurement run as a result.

## 11. Event spec

GA4 recommended events plus the custom events below. These names only. Fire nothing on the preview: no `gtag`, no measurement ID, no request to `google-analytics.com`, `analytics.google.com`, or any collect host, on `main`. Fire them only on `launch-build`.

Every event fired on a test view includes `experiment` and `variant` for the single experiment that owns that view. That is what makes the free-form exploration able to split event-scoped dimensions.

| Event | When it fires | Params |
| --- | --- | --- |
| `experiment_impression` | Once per page view, for the one experiment that owns that view | `experiment` = `exp_hero`, `exp_quote`, or `exp_plan`. `variant` = `control`, `variant_b`, or `variant_c` (`variant_c` is `exp_hero` only). |
| `cta_click` | A quote CTA is clicked | `location` = `hero`, `sticky`, `inline`, `footer`, or `nav`. `label` = the visible words. Plus `experiment` and `variant` when the view is in a test. |
| `quote_start` | `exp_quote` variant_b is showing and the visitor focuses the first field (dogs). Once per page view. | `experiment=exp_quote`, `variant=variant_b` |
| `quote_step` | That starter field is completed (non-empty on blur; a chosen value for a choice control) | `step` = `dogs`, `frequency`, `yard`, or `zip`. Plus experiment and variant. |
| `form_start` | The visitor focuses the HoundStack iframe (focus or click on the iframe element) | `experiment` and `variant` of the owning view, when it has one. |
| `form_submit` | A `thank-you.html` page view whose referrer is same-origin `contact.html` (path ends with `/contact` or `/contact.html`) | See the attribution rule below. |
| `call_click` | Every `tel:+17343017232` link | `location` = `hero`, `sticky`, `inline`, `footer`, or `nav`. Plus experiment and variant when the view is in a test. |

`form_start` is the best available signal that someone reached the iframe. It is imperfect. The iframe is cross-origin (`app.houndstack.com`), so the parent page cannot see submits, field completion, or errors inside it. `form_start` fires for people who focus the iframe and leave. It misses a submit that never produces a detectable focus. It is a diagnostic, not the primary metric.

`form_submit` attribution. Thank-you is not an experiment page, and an event-scoped dimension only splits events that carry the parameter. On a qualifying thank-you page view, fire one `form_submit` per experiment this browser has actually been impressed with under the current `ddd_exp` assignment, each with that experiment's `experiment` and `variant`. At most one `form_submit` per experiment per thank-you page view. The exploration always filters to one experiment, so each test's numerator is its own event. The unfiltered `form_submit` count is not the lead count while tests are running, because one thank-you can emit more than one event. Direct visits, refreshes, and referrers other than contact do not fire `form_submit`.

Do not submit the real quote form to test this. Do not create a Detroit Doo lead.

QA path: a local copy of the launch build, with Google requests blocked or in GA4 DebugView. Never on the published preview.

1. Open local `contact.html`. Do not click inside the HoundStack iframe. Do not press its submit control.
2. Follow a same-origin link to `thank-you.html`, or assign `location` to `thank-you.html` from the contact page so `document.referrer` is contact. That navigation does not POST to HoundStack.
3. Confirm one `form_submit` per impressed experiment, and none on a second load of thank-you with a non-contact referrer.
4. On the published preview, with the switch off, confirm the network log shows no Google Analytics collect request on `main` and on `launch-build`.

There is no public "skip the form" link on the preview. Do not add one.

## 12. How to read this in free GA4

No BigQuery. No paid explorations. No paid analytics tool.

Register these custom dimensions, event scope, on the parameter of the same name:

- `experiment`
- `variant`
- `location`
- `label`
- `step`

Read each test in a free-form exploration:

1. Dimensions: `experiment`, `variant`.
2. Metrics: event count of `form_submit`, and event count of `experiment_impression`.
3. Filter: `experiment` equals one of `exp_hero`, `exp_quote`, or `exp_plan`. One exploration per test.
4. Rate for a variant = that row's `form_submit` event count ÷ that row's `experiment_impression` event count.
5. Build the same exploration with `call_click` in place of `form_submit` for the guardrail. Compare each variant with control. A relative drop of 20% or more is a no-ship.

Free GA4 explorations sample once the query is above the product's sampling threshold. The exploration shows a sampling badge and a percentage when that happens. Check the badge before any ship call. A sampled result is not a ship call. Shorten the date range or wait until the badge is clear. Then apply the stop rules.

Filter the decision exploration to the production hostname. Exclude `brendan-s20.github.io`. Exclude known bots if the property has that filter. The preview's noindex banner traffic is not a result.

GA4 stays off on the preview (`main`): no measurement ID and no network calls. It is on only in `launch-build`.

## 13. Needs yes

1. ~~**Brendan turns GA4 on.**~~ Done Dec 7 2026: on in the launch build only, existing ID `G-CZJFZNVV76`.
2. **Replace the traffic guesses if a better number exists.** Low week 100 sessions, high week 500 sessions, and the page-view rates in section 4. They are guesses. The two-week measurement run is what retires them.

No offer and no price items. Those sit in the conversion spec.
