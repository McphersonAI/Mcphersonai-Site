# McPherson AI — mcphersonai.com

## Website installation guidance

Use Lite 0.6.2 for standalone Basic. Pause new pairing of n8n Edge 1.9.1 with Lite 0.6.2. Lite 0.6.3 is published. Publication alone does not qualify a setup for pairing or purchase. For Claude Edge 0.7.0 invoice pairing, use the previously qualified Lite 0.6.1. OpenClaw setup and pairing remain paused. The [Governance Connector 0.13.0 and secondary installer 1.7.0](https://mcphersonai.com/observa/install#clawhub) contain the same OpenClaw Edge 1.7.0 archive as npm. Confirm the package version with npm ls. The OpenClaw Edge launcher displays 1.6.0. See release-status.js for checksums. Keep production Standard profiles on their existing packages.

## Historical Standard release for the versions listed below

Edge Standard and Lite Standard each cost $14.99 per month per product installation. One installation of each costs $29.98 per month together. Edge Standard and Lite Standard are available separately for eligible installations. Both Design Passes are available for eligible installations at $9.99 once each. OpenClaw is excluded. Existing subscriptions keep their agreed terms. Basic includes predefined guardrails. Ordinary qualified local operations are unmetered. Keep existing production Standard installations pinned.

On n8n, Claude Messages, Claude Agent SDK and OpenClaw, choose read, replace, exact edit or existing-file patch within the enrolled workspace. Select up to eight directories with optional recursion, up to twelve extensions per directory and eight protected exceptions. Exceptions win. New directory enrollments cover existing private UTF-8 text up to 256 KiB both before and after a change. Files added later must meet the same checks. OpenClaw whole-file replacement accepts up to 4 KiB of replacement text. Legacy limits still apply to older profiles. No binary, NUL, symlink, hard link, file creation or machine-wide coverage.

Use a separate WhatsApp profile to allow selected individual text destinations from one to eight local aliases or block the action. No groups. A transport response does not prove delivery. Slack and Telegram retain their Basic boundaries.

Use one enrolled terminal action per n8n profile. OpenClaw directory profiles require an unpaired installation. OpenClaw invoice review is Basic only. Claude and n8n retain separate invoice profiles. Lite verifies supported sources independently. Pairing requires an approved invoice-status or exact-file reader. Directory evidence is outside OpenClaw pairing.

Existing subscribers can sign in to the Dashboard and open Account → Subscriptions. Check the organization, workspace and installation. Preserve the original profile and keys. Choose a policy for Edge or a verification schema for Lite. Review permissions and approve the signed revision for that installation. Wait for local acknowledgment and check the authenticated status. Edge starts in Shadow. Only the local owner can activate Guard.

- @mcpherson-ai/observa-edge-n8n@1.8.0 · 6064aaf9685751924f1a4f5c8b9808905f5f0488fd99f2496917f917ecdad5e8
- @mcpherson-ai/observa-edge-basic-claude@0.6.0 · 4ae27d92c5bcdbd8b26646e3c50b76bba740817e3b2dcd1562cfdb934e8deffd
- @mcpherson-ai/observa-edge-basic-openclaw@1.6.0 · 3de1c4f66e598d2565629ac262e21353ef8ee48bbc7eb6b630b8f42244515e09
- @mcpherson-ai/observa-lite@0.5.0 · d6dec2df2eab26bf322f67e48a7e643eb3888bc34b07cfb1727188485b7368dc
- Governance Connector 0.12.0 · 89b25d28e45c738913c0a41ac52291b0f7d04dafda3c018d186a1ae33fe1ec16


## Pairing discovery

The Community Tree lists the source type and verified Edge and Lite versions for each supported runtime. Choose the exact Edge and Lite versions listed for your runtime. Use official packages and verify the source reader for your operation. A version number or a matching capability label alone cannot establish compatibility. Check compatibility at installation, pairing, package updates and trust changes. Offline installations cannot discover new revocations on their own. Stop affected operations when a restriction becomes known. Check every enrolled Lite member in both directions before resuming work. If a check fails, stop and preserve the existing installation and evidence. Keep production Standard installations pinned.

## Previous stable protection release · December 11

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

Getting Started opens with a goal, setup and task. The recommendation includes the local test and expected result. Explore all workflows keeps the full Community Tree at `#capabilities`. The build generates its HTML,
JSON and Markdown from the decision
rules in `scripts/community-tree.mjs`, `scripts/capabilities.mjs` and `scripts/paths.mjs`. It reads runtime scope from the compatibility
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
| `/use-cases` | Practical examples, limits and links to existing guides |
| `/pricing` | Edge and Lite per-installation prices and purchasing requirements |
| `/developers` | Filterable Developer Center, references and historical archive |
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

The build renders Home, Products, Pricing, Install, Guides, Engineering and
Dashboard from `scripts/site-contract.mjs`. Guides uses the existing use cases
route. Engineering uses /developers. The shared footer includes support.
Workflow qualification and the Founding Pilot retain their existing routes.

The build renders plan comparisons from `scripts/pricing.mjs`. Keep sales flags in
`release-status.js` and eligibility by product, operation and version in
`scripts/offerings.mjs`. The UI checks those rules before showing a Pass.
The owner Dashboard decides final eligibility. Coming Soon entries are
informational and appear only for Edge. Keep them outside the sales catalog,
the workflow filters and structured product offers until release approval.
`npm test` includes `scripts/customer-audit.mjs` for these boundaries.

## Coordinated release staging

Before a release, reconcile the reviewed availability record with the public
package, version, integrity, README, marketplace listings and owner Dashboard.
Use the existing website snapshot in `release-status.js` for public fields only.
Keep `publishedVersion` and `publishedIntegrity` separate from the reference
`version` and explicit `basicSetup`. Download availability alone never enables
setup, pairing or a paid offer. Keep installed profiles on their approved pins.

For a build with the reviewed public projection, supply both
`OBSERVA_PUBLIC_INPUT` (file outside the site) and `OBSERVA_PUBLIC_DIGEST`
(independent SHA-256) to `npm run audit`. This check currently accepts held
interfaces only. Compare the output with the ordinary build. Missing evidence
must never change the approved baseline. A private preview can use
`previewSelection` with a separately pinned review file and an exact package,
version, runtime, operation and test kind. Keep these files out of the site.
Readiness checks cannot replace action demonstrations. Before enabling a
forward guide, require matching published and setup versions, prerequisites,
the reviewed install, setup and test sequence and its operation-specific
procedure and expected result. Confirm host connection and mode separately.

Use `scripts/installation.mjs` to render commands from the supported package
and SDK selection. Check the actual shipped CLI syntax, host, first result
and recovery steps before replacing an example. Reconcile `passVersion` and
`standardVersion` independently for each operation in `scripts/offerings.mjs`.
If evidence is incomplete, keep the existing restrictions. Review the generated
HTML, Markdown, workflow catalog, pricing and handoffs together before release.
Dated release records retain the original terms and version history.

Match each workflow to its installed interface, operation and version in
`scripts/paths.mjs`. Use the same result for guided setup and the catalog.
Keep a manual walkthrough when the installed CLI has no matching test. Verify
the command and the operation separately against the published package. Check
the source headings in generated Markdown, the matching result in community
JSON and filtered plan links. A plan-level release record alone cannot enable
an operation, change existing customer service or establish pairing.

### Weekly Engineering Journal articles

At each website release, compare the existing editorial queue and recent weekly
drafts with the live Journal and the source index. Match titles, slugs and
publication dates. Record each disposition in the release handoff. Include
only approved public editions, after verifying current product scope, author,
disclosure boundaries and links. A pending article stays private and does
not delay a separately qualified website release.

Keep editorial source, queued topics, clearance records and working drafts outside
the deployable tree. For a private founder-review candidate, copy the previous
article page and replace its article element with
`scripts/templates/journal-article.html`. Fill in the headline, ISO and display
publication dates, and public article body. Keep the edition date separate
from publication. Preserve prior bylines, dates and URLs. Update title,
description, canonical, social metadata and article structured data. Add
the dated entry and appropriate subjects to `engineering-journal.html`,
link related reading, and update the Developer Center, discovery resources,
site contract, journal audit allowlist, sitemap and trailing-slash redirects.
Check the mobile layout and verify the article and index after deployment.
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
