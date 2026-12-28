// The launch contract is intentionally explicit: audits fail on unintended route or funnel changes.
export const canonicalRoutes = [
  '/', '/use-cases', '/pricing', '/developers', '/founding', '/how-it-works', '/observa', '/evidence', '/trust', '/about',
  '/getting-started', '/docs', '/contact', '/privacy', '/terms', '/observa/cli',
  '/observa/pairing', '/observa/troubleshooting', '/observa/support', '/qsr-systems',
  '/observa/edge-basic', '/demos', '/releases', '/engineering-journal',
  '/engineering-journal/self-service-ai-governance-wizard',
  '/engineering-journal/guardrails-vs-downstream-verification',
  '/engineering-journal/why-ai-agent-governance-should-not-be-metered',
  '/engineering-journal/when-an-agent-acts-but-loses-its-response',
  '/engineering-journal/building-modular-ai-governance',
  '/engineering-journal/why-a-deny-decision-isnt-enough', '/modular-governance',
  '/observa/edge', '/observa/openclaw', '/observa/n8n', '/observa/claude', '/observa/lite',
  '/observa/compatibility', '/observa/install', '/observa/customer-tests', '/observa/licensing'
];
export const historicalRoutes = ['/white-paper', '/when-the-agent-acts', '/observa-audit-mode-schema-v0.1'];
export const legacyRoutes = [
  ['/proof', '/evidence'], ['/resources', '/evidence'], ['/governance', '/observa'],
  ['/private-beta', '/getting-started'], ['/services', '/how-it-works'],
  ['/what-we-build', '/how-it-works'], ['/pilot', '/founding'], ['/walkthrough', '/qsr-systems'],
  ['/regulated-crm-proof', '/evidence'], ['/when-agent-acts', '/when-the-agent-acts'],
  ['/observa/getting-started', '/getting-started'], ['/observa/community', '/getting-started'],
  ['/observa/safety', '/trust']
];
export const primaryLinks = [
  ['/', 'Home'], ['/observa', 'Products'], ['/pricing', 'Pricing'],
  ['/observa/install', 'Install'], ['/use-cases', 'Guides'], ['/developers', 'Engineering'],
  ['https://app.mcphersonai.com/account/signin', 'Dashboard']
];
export const footerLinks = [
  ...primaryLinks, ['/getting-started', 'Start free'], ['/observa/support', 'Support'], ['/docs', 'Documentation'], ['/engineering-journal', 'Engineering Journal'],
  ['/modular-governance', 'Modular Governance'], ['/releases', 'Releases'],
  ['/evidence', 'Evidence'], ['/trust', 'Trust'], ['/about', 'About'], ['/contact', 'Contact'],
  ['/privacy', 'Privacy'], ['/terms', 'Terms']
];
export const retiredMedia = [
  ['/assets/video/observa-product-demo.mp4', '/observa'],
  ['/assets/video/observa-private-beta-demo.mp4', '/observa'],
  ['/assets/video/observa-product-demo-poster.jpg', '/og-governance.png'],
  ['/assets/video/observa-private-beta-demo-poster.jpg', '/og-governance.png'],
  ['/thumbnail.jpg', '/thumbnail.png']
];
export const fileForRoute = (route) => route === '/' ? 'index.html' : `${route.slice(1)}.html`;
