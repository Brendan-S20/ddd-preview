# Launch blockers (launch-build branch)

This branch is the launch build (DDD_SITE=https://www.detroitdoodisposal.com, DDD_INDEXABLE=1).
It is not merged into main and is not served. GitHub Pages still serves main (preview, noindex).

## Pending Devin: launch blockers

The claims gate lets exactly these four marked sentences through, via the named list
`PENDING_DEVIN_LAUNCH_BLOCKERS` in the generator (scripts/pages_extra.py). Any other marked claim fails the build.

| Row | Page | Sentence left in place |
|-----|------|------------------------|
| 204 | /privacy | Draft for Devin's approval. This page has not been reviewed by Detroit Doo Disposal yet. |
| 205 | /privacy | This page has not been reviewed by Detroit Doo Disposal yet. |
| 218 | /terms | Before launch: confirm them with Devin, and add the Privacy Policy that section 10 mentions (the current site links one, but there is no page behind it). |
| 220 | /terms | They have not been reviewed for this preview. Before launch: confirm them with Devin, and add the Privacy Policy that section 10 mentions (the current site links one, but there is no page behind it). |

To clear one: Devin approves the page text, the warning comes out of the copy, its entry comes out of the list, and you rebuild.

## Stays with Brendan

- Domain, DNS and the Webflow move for www.detroitdoodisposal.com. Nothing in this branch touches the live domain or Webflow.
