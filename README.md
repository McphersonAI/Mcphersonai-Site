# McPherson AI — mcphersonai.com

## Pairing discovery

The Community Tree lists the source type and verified Edge and Lite versions for each supported runtime. Choose the exact Edge and Lite versions listed for your runtime. Use official packages and verify the source reader for your operation. A version number or a matching capability label alone cannot establish compatibility. Check compatibility at installation, pairing, package updates and trust changes. Offline installations cannot discover new revocations on their own. Stop affected operations when a restriction becomes known. Check every enrolled Lite member in both directions before resuming work. If a check fails, stop and preserve the existing installation and evidence. Keep production Standard installations pinned.

## Stable protection release

Choose a bounded file operation, fixed non-elevated printf or an enrolled Slack, Telegram or WhatsApp tool on n8n, OpenClaw, Claude Agent SDK or Claude Messages API. Invoice review covers n8n and both Claude paths. OpenClaw invoice review is unavailable.

Use n8n Edge 1.7.0, Claude Edge 0.5.0 or OpenClaw Edge 1.5.0 with Lite 0.4.3. Connector 0.11.0 includes the exact OpenClaw Edge 1.5.0 installer. Use a fresh observation profile on OpenClaw 2026.10.9. Keep the dedicated Edge profile separate. The launcher reports its embedded build 1.5.0-rc.3. Confirm the installed package version with npm ls.

Keep production Standard installations on their current exact versions. Active production-signed migration remains unverified. [Installation and rollback](https://mcphersonai.com/observa/install) · [Coverage](https://mcphersonai.com/observa/compatibility) · [Choose an operation](https://mcphersonai.com/getting-started)

Public static HTML website. No framework, CMS, database or application server is
required. Every committed file is public; keep credentials, private documents,
private infrastructure identifiers and unapproved customer material out of this
repository.

## Historical WhatsApp release candidate discovery

Getting Started offers the four governed WhatsApp runtime paths and a separate route for downstream delivery questions. The Community Tree JSON and Markdown, installation guide, compatibility matrix, and llms.txt use the same evidence limits. Check the public release record before installing a candidate.

## Local build and checks

Node.js 22 or newer is required (the browser audit uses Node's WebSocket client).
Run `npm ci` to install the locked build dependencies. `npm run build`
produces the explicit public file set in `dist/`.
`npm run preview` serves it at `http://127.0.0.1:4173` and mirrors the checked-in
redirects, security headers and custom 404. Restart preview after changing
`_redirects` or `_headers`, which it reads on startup.

The build also generates `/llms.txt`, `/observa/install.md` and
`/observa/compatibility.md` from the public HTML. Maintain package commands,
qualification scope, plan terms and release status on their source pages.

Getting Started presents the Community Tree. The build generates its HTML,
JSON and Markdown from the decision
rules in `scripts/community-tree.mjs`. It reads runtime scope from the compatibility
matrix and package pins from the install guide. Update those guides when
qualification changes, then run the static and browser audits. The demo and
private-feedback links use the stable `#n8n-demo` and `#feedback` sections in the
Community Tree. Update the approved content and graph resource links together.

The inline feedback form submits to the account-free Hosted /feedback route and
shows a receipt only after Hosted acknowledges the submission. Browser audits
use a local response fixture. Qualify the shared Dashboard queue and admin
notification on the Hosted staging lane before publishing the website change.

Run every release-candidate check:

```sh
npm ci
npm run build
npm run test
npm run audit
npm run audit:routes
npm run audit:assets
npm run audit:external
npm run audit:browser
```

The route and asset audits need the local preview. External links need network
access. The browser audit needs an isolated Chromium instance with remote
debugging on port 9223; `--debug-port` and `--base-url` can override the defaults.
Use a temporary browser profile, not a personal browsing session. Optional
`--screenshots /temporary/output/directory` saves review images outside the repo.
Screenshots and downloaded release archives are not website source files.

The static audit checks all pages for navigation, footer, metadata, links and
fragments, redirects, publication boundaries, release identities, paused program status,
headers and asset signatures. The browser audit adds four responsive widths,
contrast, keyboard controls, actual navigation, legacy routing, paused application status, no-JavaScript behavior and
reduced motion. Failed or unavailable checks remain unresolved.

## Current routes

| Route | Role |
| --- | --- |
| `/` | Observa introduction and product entry points |
| `/founding` | Paused Founding Pilot program and historic commitments |
| `/how-it-works` | Ownership, written criteria and deployment scope |
| `/observa` | Products and runtime paths |
| `/observa/edge-basic` | Historical Edge Basic beta modes, route coverage and platform scope |
| `/modular-governance` | Independent modules, optional Local Governance Loop and bounded membership |
| `/observa/edge`, `/observa/lite` | Product family and standalone verifier |
| `/observa/openclaw`, `/observa/n8n`, `/observa/claude` | Versioned runtime scope |
| `/observa/install`, `/observa/customer-tests` | Installation and customer tests |
| `/observa/compatibility`, `/observa/licensing` | Qualified configurations and stable distribution terms |
| `/demos` | Synthetic walkthrough and version-scoped observer materials |
| `/releases` | Stable package status, historical beta and observer records |
| `/engineering-journal` | Engineering Journal landing page |
| `/evidence` | Release identities, benchmark standard and canonical limitations |
| `/trust` | Factual data, authority, credential and operator-control boundaries |
| `/about` | Founder and workflow-first company story |
| `/getting-started` | Community Tree, installation and testing links, and setup references |
| `/docs` | Technical documentation index |
| `/observa/cli` | Package-specific command reference |
| `/observa/pairing` | Access and pairing lifecycle |
| `/observa/troubleshooting` | Evidence and configuration troubleshooting |
| `/observa/support` | Support and security-report routing |
| `/contact` | Other inquiries and escalation |
| `/privacy` | Website, local-software and Hosted information handling |
| `/terms` | Founding Beta responsibilities, software licenses and service scope |
| `/qsr-systems` | QSR origin, outside primary navigation |

The build renders primary navigation from `scripts/site-contract.mjs`. Products,
Getting Started, Documentation, Engineering Journal and Dashboard
are available across the site. About and Contact are in the shared footer.
Workflow qualification and the Founding Pilot retain their existing routes.

## Coordinated release staging

The stable product pages identify the current npm packages, qualified hosts,
surfaces, sources and customer tests. The installation guide and generated
agent documents use the same pins. Dated release records preserve the package
identities, enrollment and licensing terms of their editions.

### Weekly Engineering Journal articles

Keep editorial source, queued topics, clearance records and working drafts outside
the deployable tree. For a private founder-review candidate, copy the previous
article page and replace its article element with
`scripts/templates/journal-article.html`. Fill in the headline, ISO and display
dates, and public article body. Update title, description, canonical and social
metadata. Add a dated card to `engineering-journal.html` and the route to the
site contract, journal audit allowlist, sitemap and trailing-slash redirects.
Run the production build and audits. Release a candidate only after approval of
its public copy and the coordinated website deployment.

## Historical routes and compatibility

| Old route | Disposition / current destination |
| --- | --- |
| `/`, `/observa`, `/contact` | Retained and updated |
| `/observa/cli`, `/observa/pairing`, `/observa/troubleshooting`, `/observa/support` | Retained and updated as technical utilities |
| `/qsr-systems` | Retained and updated; removed from primary navigation |
| `/white-paper`, `/when-the-agent-acts` | Historical direct-link pages; noindex |
| `/observa-audit-mode-schema-v0.1` | Historical direct-link schema; noindex |
| `/proof`, `/resources`, `/regulated-crm-proof` | Redirected to `/evidence` |
| `/governance` | Redirected to `/observa` |
| `/private-beta`, `/observa/getting-started`, `/observa/community` | Redirected to `/getting-started` |
| `/services`, `/what-we-build` | Redirected to `/how-it-works` |
| `/pilot` | Redirected to `/founding` |
| `/walkthrough` | Redirected to `/qsr-systems` |
| `/observa/safety` | Redirected to `/trust` |
| `/when-agent-acts` | Redirected to `/when-the-agent-acts` |
| `/404` | Retained custom error page; noindex |

All superseded HTML files remain as static fallback stubs. Their clean, trailing
slash and `.html` URLs redirect directly to the current destination. Prior
fragment IDs remain on the corresponding current pages. Query strings survive
host redirects. The old technical-access campaign on `/contact` goes to
`/getting-started#access`, preserving its query string.

The two legacy video URLs under `assets/video/` redirect to `/observa`; their
poster URLs redirect to the retained governance social image. The retired media
is excluded from the repository and build because it does not meet the current
publication boundary. Original historical PDFs and the legacy social image
remain available. The legacy `/thumbnail.jpg` URL redirects to `/thumbnail.png`,
matching the original image’s actual PNG encoding. No historical HTML address
was deleted.

## Public evidence maintenance

`release-status.js` records public release identities. Update the source HTML and
its static fallbacks together after checking the actual public release and
archive. Never derive a current release claim from old website copy. A package
hash identifies bytes; it does not establish independent audit or safety.

`/evidence#limitations` is the single limitations source. Benchmark families
appear only with an actual publishable result conforming to the standard on that
page. Do not publish candidate measurements or identities before approval and publication. The planned roadmap is explicitly separate from current functionality.

## Deployment boundary

Hosting is managed outside the repository. The production branch assumption is
`main`: a push there may trigger an externally managed deployment. Any push,
merge or deployment requires Blake's explicit approval. Local builds, previews
and commits do not authorize publication. No hosting or DNS management commands
are part of this workflow.


## Held protection expansion

Private qualification only. OpenClaw invoice review and the five Claude Messages Standard controls are unavailable for installation. Keep existing Standard installations pinned. The Community Tree separates held operations from stable recommendations. Reconcile registry identities before changing the stable matrix.
