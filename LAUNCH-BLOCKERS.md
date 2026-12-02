# Launch blockers (launch-build branch)

**Only `site/` gets published.** Everything else in this branch (this file, CREDITS.md) is internal and must never be deployed.
The build refuses to finish if any .md file or script ends up inside `site/`.

This branch is the launch build (DDD_SITE=https://www.detroitdoodisposal.com, DDD_INDEXABLE=1, DDD_OUT=site).
It is not merged into main and is not served. GitHub Pages still serves main (preview, noindex).

## Pending Devin: launch blockers (cleared)

Cleared on Devin's approval (Dec 2 2026; Brendan holds the approval). The four rows below were the marked sentences
the claims gate let through. Their warnings are out of the /privacy and /terms copy, and
`PENDING_DEVIN_LAUNCH_BLOCKERS` in the generator (scripts/pages_extra.py) is now empty, so any marked claim fails the build again.

| Row | Page | Sentence (removed) |
|-----|------|--------------------|
| 204 | /privacy | Draft for Devin's approval. This page has not been reviewed by Detroit Doo Disposal yet. |
| 205 | /privacy | This page has not been reviewed by Detroit Doo Disposal yet. |
| 218 | /terms | Before launch: confirm them with Devin, and add the Privacy Policy that section 10 mentions (the current site links one, but there is no page behind it). |
| 220 | /terms | They have not been reviewed for this preview. Before launch: confirm them with Devin, and add the Privacy Policy that section 10 mentions (the current site links one, but there is no page behind it). |

The /privacy warning box also held "It describes only what this website does."; it was removed with the box.

## Stays with Brendan

- Domain, DNS and the Webflow move for www.detroitdoodisposal.com. Nothing in this branch touches the live domain or Webflow.
