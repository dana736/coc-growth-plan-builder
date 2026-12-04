# Cash Out Growth Plan & Prospectus Builder
Standalone tool. Do not overwrite the KPI Builder repository.

1. Unzip and commit all root files to a new private GitHub repository. Import it in Netlify (publish `public`, functions `netlify/functions`, Node 20+).
2. Set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in Netlify environment variables; configure Cloudflare for the actual Netlify hostname. Optional `OPENAI_API_KEY` and `OPENAI_MODEL` (default gpt-4.1-mini). Deploy and verify direct URL first.
3. Replace the placeholder in `kajabi-embed.html` with your published hostname; paste into the paid lesson. Increase iframe height if needed; direct-link fallback is included.

## What it does
Editable DOCX with investment thesis, owner-provided assets, growth scenarios, sequential revenue bridge, three-phase plan, capital requirements, purchase-price math and diligence. Growth rates are explicit illustrative assumptions, not market data. Missing funnel data uses reported revenue; complete funnel inputs cap eligible sales at reported revenue. Margin applies to incremental revenue only; extra fixed costs are subtracted. Year-one lift is ramp-adjusted. All numbers are static Word text; rerun the builder to recalculate. No comparable transaction claims are invented. Optional AI supplies hypotheses only; deterministic fallback works without a key. Use the same earnings basis throughout and verify all values before sharing.

## Security
Server verifies Turnstile, bounds payload and validates inputs. Netlify Blobs stores hashed IP and daily global counters, not generated documents. Counters are best effort, not atomic. Kajabi does not authenticate the public endpoint. Optional AI receives business descriptions; avoid personal or confidential identifiers. No OAuth, Google API or extra member login. Generated documents download directly.

## Test
`npm install` then `npm test`. Sample: Acme Services, services/local, $1M revenue, $200k SDE, $900k price, 40% incremental margin, $20k fixed cost, 3x multiple. Base case: $1,322,950 annualized revenue and $309,180 SDE. Test the actual deployed Turnstile, Blobs and download in direct and embedded contexts. Confirm Word layout and adjust document assumptions before buyer distribution.
