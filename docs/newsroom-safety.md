# Surkhet Times — phase 1 safety release (draft)
No production changes in this branch. No scripts, live credentials, paid provider calls or CMS writes were used during verification.

## Release behavior
- RSS cron removed and endpoint returns 503 without reading RSS or writing/deleting articles.
- Sanity-to-Telegram automatic broadcast paused, regardless of signature.
- Draft generation requires a nonempty exact bearer secret, explicit NEWSROOM_DRAFT_SUBMISSION_ENABLED=true, write token and HTTPS source URLs, plus bounded input and category validation. Leave disabled. Uses private Sanity draft IDs; no publication. Existing API needs source URLs before use. Authentication alone does not authorize spend.
- Public homepage, direct article, category, sitemap and news sitemap exclude draft/version IDs and pending AI content. AI-origin articles need approved status, source URL, reviewing editor and timestamp. Legacy published articles remain visible, but require manual retrospective review.
- Newsletter subscriber and campaign admin pages disabled pending real authentication. Signup, verification, tracking and archive paused; no subscriber or campaign records changed. Archive HTML rendering was unsafe to leave enabled; verify existing consent/unsubscribe process before restarting.
- Removed fixed temperature, misleading ad reach claim, dead audio header link and homepage placeholder utility links. Public story copy and image records were not changed.
- Never run legacy scripts/publish*, scripts/delete-all-articles.js, scripts/cleanup-seed-data.ts, scripts/telegram-push.js, test-bot.js without specific approval and review. Their presence is not an active scheduler.

## Before production
1. Snapshot Sanity content and review current Vercel deployment/domain mapping; ensure no separate scheduler calls the old endpoint.
2. Verify preview protection, public routes, old article behavior, unauthorized admin/agent, paused endpoints, sitemap XML, mobile layout; never test the old mutating production endpoint.
3. Restrict Studio access, audit roles and tokens; grant only authorized editors publish privileges. Review legacy article evidence and inaccurate images.
4. Keep external APIs and automated distribution disabled. Set budget separately before enabling.
5. Founder approves the release, then monitor 503s, public navigation, and database errors. Roll back only to a separately safe release (old version has known unsafe endpoints).

## Test
npm ci --no-audit --no-fund
npx prisma generate
npx tsc --noEmit
node --test tests/editorial-safety.test.mjs

These tests are local unit/source contract checks; they do not certify live deployment.
