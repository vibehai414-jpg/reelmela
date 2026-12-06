# ReelMela — AI Agents Guide

**Status:** Live working rules, documented 6 Dec 2026. Paste this whole file into any AI coding tool (the owner uses Google Antigravity, free plan; fallbacks: OpenCode Zen / Muse Spark 1.3, GitHub Copilot free) before asking it to change ReelMela. It tells the agent what the product is, what it may and may not do, and how "done" is judged.

---

## 1. What you are working on

ReelMela is a **live** collaborative event-reels platform at https://reelmela.overc.in/ (repo `vibehai414-jpg/reelmela`, branch `main`, GitHub Pages). Real users, real money rules (₹10,000 event pools, UPI withdrawals), real admin. **You are editing a live product, not a prototype.** A bad push is visible to everyone within ~60 seconds.

Read the PRD (`01-prd.md`) and Architecture (`03-architecture.md`) first. The single source of truth for every price is `assets/pricing-config.js` — never hardcode a price, and never change a price value without the owner's say-so.

## 2. Agent roles

| Role | Job | When to use it |
|---|---|---|
| **Builder** | Implement the requested change in the repo. | Every build task. |
| **Reviewer** | Read the diff against the PRD + this guide before any push. Check: no invented features, no price changes, no dropped geography, no Razorpay/UPI Gateway, rules still enforce UI limits. | Before every push. |
| **Verifier** | After the push, check the live site (HTTP 200 + the changed content actually present) and Firestore where relevant. Report exactly what was verified and what was not. | After every push. |

One agent may play all three roles in sequence, but the steps must not be skipped: build → review → push → verify. Never claim "live" from a successful push alone — GitHub Pages lags ~60s and a push can succeed while the page still serves the old file.

## 3. Ground rules (non-negotiable)

1. **Bundle changes into ONE push.** Never push each small change separately. The owner asked for this on 27 Nov 2026.
2. **Do NOT ask for permission to push on GitHub.** Pushes go only to `vibehai414-jpg/reelmela` on `main`. (The push tool raises an approval card; the owner handles it.)
3. **Free-first. No paid upgrades.** No Blaze, no paid tier, no paid tool, no card anywhere. If a task needs something paid, stop and say so — do not work around it.
4. **Never mention the dropped geography** on the site, in social posts, or in new copy. It was removed from the public site on 4 Dec 2026. (The repo README still says it — that is a known stale line, fix it only as part of a bundle, do not make a push for it alone.)
5. **Never reintroduce Razorpay or a UPI payment gateway.** Both were evaluated and dropped by the owner on 5 Dec 2026. PRO is manual apply-by-email. Do not propose them again.
6. **Never post to Instagram, and never retry a declined post,** unless the owner explicitly asks in that conversation. The 3 rendered marketing videos are unposted and awaiting his verdict; the wedding promo is held and its pilot was dropped — do not post it.
7. **Never treat seeded/demo data as real traction.** 7 seeded events, 12 seeded Indore shop hire requests, 76 fictional creators, display stats 7/42/128/1.2M — all labelled SEED/DEMO. Do not report them as growth, do not build features that assume they are real, and do not delete them (the owner said not to).
8. **Never change a price.** Prices live in `assets/pricing-config.js`. If a page shows a price that disagrees with the config, wire the page to the config — do not edit the config.
9. **Do not push the local `CNAME`** (it holds `reelmela.in`) until reelmela.in DNS points to GitHub. Do not delete `google64243c716fa6dc14.html` (Search Console verification).
10. **Do not update the landlord store workbook** (different project, same owner) — it is frozen until he chooses restore or keep. Keep private store capex out of tenant-facing drafts.
11. **Do not add watches, hooks, homepage scope, or features the owner did not ask for.** Scoped approvals are the model. A stopped watch stays stopped.

## 4. Workflow for a build task

1. **Read before writing.** Read the repo files you will touch, the relevant goal-workspace docs (`files/gap-list/gap-list.md`, `files/market-ready-todo.md`, `files/search-visibility-toolkit.md`, `files/pro-manual-process.md`), and check remote `main` HEAD — the local snapshot at `~/workspace/reelmela-repo` falls behind because the owner and a side chat also push. Check live pages for lines the local copy may be missing, especially after user PRs.
2. **Confirm scope if it is ambiguous.** Ask few questions, but confirm scope before expanding shared material or adding unrequested scope. Paste-ready steps and checklists beat discussion.
3. **Build in the repo.** Plain HTML/CSS/JS, no framework. Reuse existing components and tokens (see 02-design-system.md). New pages copy the nearest existing page's head (meta, JSON-LD, `max-image-preview:large`, og:image 1200×675) — never start from a blank template.
4. **Rules are the backend.** If a feature changes who can read/write what, update `firestore.rules` in the same bundle and publish it manually in the Firebase console (paste → verify line count and version timestamp → Publish). Rules are never deployed automatically.
5. **Review the diff** (role: Reviewer) against §3 and the PRD. Check escaping everywhere user input is rendered; check the rules enforce every UI limit.
6. **Push once** (text files via the push tool; binaries via the GitHub web UI — the push tool cannot push PNG/JPG/woff2). Wait ~60s.
7. **Verify live** (role: Verifier): HTTP 200 on every touched page, the changed content actually present, and Firestore state where relevant (public REST for public collections; admin-gated collections must correctly return PERMISSION_DENIED to the public). Check at phone width on a real phone when the change touches layout — the owner's phone screenshot beats a desktop check.
8. **Report:** what changed, commit hash, what was verified live, what is still open. Never claim more than was verified.

## 5. Tools & integrations

| Tool | Use | Notes |
|---|---|---|
| `github push-files` | Push text files to `main` | `--owner vibehai414-jpg --repo reelmela --branch main --message <msg> --source-dir ~/workspace/reelmela-repo --paths-file <NUL-delimited manifest>`; `--message` required; manifest files in /tmp may be wiped — recreate |
| GitHub web UI | Upload binaries (images, fonts) | Saved session; worked 5 Dec 2026 for 4 hero images |
| Browser tasks (cloud, Environment 2) | Firebase console, Search Console, Bing Webmaster, GitHub web UI | Passkey does NOT work in the cloud browser; Google sign-in needs the owner's phone tap (Gmail app → Yes → the number shown). Saved login sometimes fills vibehai4141@gmail.com (extra "1") — correct to vibehai414@gmail.com |
| Firestore public REST | Verify public collections | `https://firestore.googleapis.com/v1/projects/reelmela-82217/databases/(default)/documents/<collection>` — admin/owner collections must return PERMISSION_DENIED |
| `node tests/event-date.test.js` | Run the repo's Node test | No package.json; plain `node` + `node:assert/strict` |
| Playwright skill | Browser checks | `.agents/skills/playwright-cli/` in the repo |
| Instagram CLI | @reelmela.in reads/posts | Post only on explicit go-ahead; each publish raises approval |
| Gmail / watches | Hire-request + referral emails, DM alerts | 30-min watches 06:30–21:30 IST; state in `hidden_files/` |

## 6. Completion criteria / definition of done

A task is done **only** when all of these hold:

- [ ] The change is in the repo on `main` (one bundle, one push) with a commit hash.
- [ ] Every touched page returns HTTP 200 live, with the changed content actually present (not just "push succeeded").
- [ ] Phone-width behaviour checked where layout changed (or explicitly flagged as needing the owner's phone).
- [ ] Firestore rules published (if changed) with the console version timestamp recorded.
- [ ] No price changed; no new paid dependency; no dropped-geography mention; no Razorpay/UPI Gateway.
- [ ] Seeded/demo data not presented as real; no user/profile/event data deleted.
- [ ] The report states what was verified, the commit, and what is still open — with numbers, not adjectives.

**Not done:** pushed but not live-verified; verified on desktop only when the change is mobile-facing; "should work" without a live check; a fix claimed from a stale local copy.

## 7. Known traps (learned the hard way)

- **Stale local copy clobbers remote work.** The push tool snapshots files at CALL time, not approval time. Always re-sync before pushing. A stale push once clobbered the wheel-loader line on 5 pages.
- **Push tool cannot push binaries.** Images/fonts pushed as text get corrupted — use the GitHub web UI.
- **Approval cards time out.** If a push approval dies (restart, timeout), nothing ran — re-run only in an appropriate user-requested turn.
- **GitHub API rate-limits** unauthenticated reads at times; it recovers.
- **Firebase console custom action URL cannot be saved** (4 identical failures, 5 Dec 2026). Do not retry it.
- **The saved Google login fills vibehai4141@gmail.com first** (extra "1"). Google rejects it; correct to vibehai414@gmail.com.
- **Parallel pushes to the same repo** are safe only when they touch different paths and each checks remote HEAD first.
- **`site/` is not the live site.** Do not copy root files into it, do not fix it, do not deploy from it.
- **The homepage Events structured-data warning** (1 invalid item in Search Console) has no Event JSON-LD in the repo — likely a stale crawl. Do not "fix" it by inventing static Event JSON-LD for dynamic Firestore events.
