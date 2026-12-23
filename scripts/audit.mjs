import {enabled} from './offerings.mjs';
import { parse } from 'node-html-parser';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, resolve, extname, relative } from 'node:path';
import vm from 'node:vm';
import { canonicalRoutes, historicalRoutes, legacyRoutes, primaryLinks, footerLinks, fileForRoute } from './site-contract.mjs';
const root = resolve('dist');
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
async function walk(path) {
  const results = [];
  for (const entry of await readdir(path, {withFileTypes:true})) {
    const file = join(path,entry.name);
    if (entry.isDirectory()) results.push(...await walk(file)); else results.push(file);
  }
  return results;
}
const files = await walk(root);
const htmlFiles = files.filter(f => f.endsWith('.html'));
const pages = new Map(await Promise.all(htmlFiles.map(async f => [relative(root,f), await readFile(f,'utf8')])));
const match = (html, regex) => html.match(regex)?.[1] || '';
const links = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [m[1],m[2].replace(/<[^>]+>/g,'').replaceAll('&amp;','&').trim()]);
const canonicalSet = new Set();
const titles = new Set();
for (const [file,html] of pages) {
  const prefix = `${file}: `;
  check(/<html lang="en">/.test(html), prefix+'document language');
  check(/name="viewport"/.test(html), prefix+'viewport');
  check((html.match(/<h1(?:\s|>)/g)||[]).length===1,prefix+'one H1 required');
  check(html.includes('class="skip-link"') && html.includes('id="main"'),prefix+'keyboard skip target');
  check(html.includes('data-nav-toggle') && html.includes('aria-controls="primary-nav"'),prefix+'mobile menu semantics');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  check(new Set(ids).size===ids.length,prefix+'duplicate IDs');
  check(!/<p>\s*(?:<pre|<div|<p|<ul|<h[1-6])/i.test(html),prefix+'invalid block inside paragraph');
  for (const attribute of ['aria-labelledby','aria-describedby']) for (const [,value] of html.matchAll(new RegExp(attribute+'="([^"]+)"','g'))) {
    for (const id of value.split(/\s+/)) check(ids.includes(id),prefix+`missing ${attribute} target ${id}`);
  }
  const nav=match(html,/<nav id="primary-nav"[\s\S]*?>([\s\S]*?)<\/nav>/);
  const footer=match(html,/<nav class="launch-footer"[\s\S]*?>([\s\S]*?)<\/nav>/);
  check(JSON.stringify(links(nav))===JSON.stringify(primaryLinks),prefix+'primary navigation contract');
  check(JSON.stringify(links(footer))===JSON.stringify(footerLinks),prefix+'footer contract');
  check(!links(nav).some(([href,label])=>href==='/proof'||label==='Proof'),prefix+'competing Proof navigation');
  const noindex=html.includes('content="noindex, follow"');
  const canonical=match(html,/<link rel="canonical" href="([^"]+)"/);
  const title=match(html,/<title>([^<]+)<\/title>/);
  check(Boolean(title),prefix+'title missing');
  check(/<meta name="description" content="[^"]+"/.test(html),prefix+'description missing');
  for(const key of ['og:title','og:description','og:url','og:image','og:image:alt']) check(html.includes(`property="${key}"`),prefix+key+' missing');
  check(html.includes('name="twitter:card"'),prefix+'social card');
  if(!noindex){
    check(!titles.has(title),prefix+'duplicate title'); titles.add(title);
    check(!canonicalSet.has(canonical),prefix+'duplicate canonical'); canonicalSet.add(canonical);
    check(canonical.startsWith('https://mcphersonai.com/')&&!canonical.endsWith('.html'),prefix+'invalid canonical');
  }
  for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|sms:|data:)/i.test(href)) continue;
    const url=new URL(href,'https://mcphersonai.com/'+file);
    const pathname=decodeURIComponent(url.pathname);
    const target=pathname==='/'?'index.html':pathname.slice(1);
    const candidate=[target,target+'.html',target+'/index.html'].find(x=>files.includes(join(root,x)));
    check(Boolean(candidate),prefix+'missing internal asset/link '+href);
    if(candidate&&url.hash&&candidate.endsWith('.html')){
      const targetHtml=pages.get(candidate);
      check(targetHtml.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),prefix+'missing fragment '+href);
    }
  }
  for(const [,id] of html.matchAll(/<label\b[^>]*for="([^"]+)"/g)) check(ids.includes(id),prefix+'missing input '+id);
  for(const [value] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) check(/rel="[^\"]*noopener/.test(value||''),prefix+'unsafe new-tab link');
}
for(const route of [...canonicalRoutes,...historicalRoutes]) {
  const html=pages.get(fileForRoute(route));
  check(Boolean(html),route+': missing page');
  check(html?.includes(`rel="canonical" href="https://mcphersonai.com${route}"`),route+': canonical mismatch');
  if(historicalRoutes.includes(route)) check(html?.includes('noindex, follow')&&/historical/i.test(html),route+': history label/indexing');
}
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
const locations=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
check(JSON.stringify([...locations].sort())===JSON.stringify([...canonicalSet].sort()),'sitemap differs from indexable canonicals');
check(new Set(locations).size===locations.length,'duplicate sitemap routes');
const redirects=await readFile(join(root,'_redirects'),'utf8');
const rules=redirects.split('\n').filter(x=>x.trim()&&!x.startsWith('#')).map(x=>x.trim().split(/\s+/));
check(new Set(rules.map(x=>x[0])).size===rules.length,'duplicate redirect source');
for(const [from,to,status] of rules){
  check(status==='301',`non-permanent compatibility redirect ${from}`);
  check(from!==to&&!rules.some(r=>r[0]===to),`redirect chain/cycle ${from}`);
}
for(const [from,to] of legacyRoutes) {
  for(const suffix of ['','/','.html']) check(rules.some(r=>r[0]===from+suffix&&r[1]===to),`missing compatibility redirect ${from+suffix}`);
  const stub=pages.get(fileForRoute(from));
  check(stub?.includes(`http-equiv="refresh" content="0; url=${to}"`),from+': missing static redirect fallback');
  check(stub?.includes(`href="${to}"`),from+': missing no-JS fallback');
}
const baselineText=await readFile(join(root,'assets/evidence/local-node-0.1.9/reference-baseline.txt'),'utf8');
check(createHash('sha256').update(baselineText).digest('hex')==='acfb9ddbf5d6adadac1ae0f54141c5d7da8107e3e9dc93543a1dea67da6a8008','published baseline text identity');
const documents=await Promise.all(files.filter(f=>['.html','.js','.json','.css','.txt','.md','.xml'].includes(extname(f)))
  .map(async f=>[relative(root,f),await readFile(f,'utf8')]));
const publicText=documents.map(([,body])=>body).join('\n');
// Limit the Basic exception to known selector and guide renderings. Extra occurrences fail the audit.
const pairCounts=new Map([['llms.txt',3],['llms-full.txt',28],['observa.html',1],
  ['observa/install.html',4],['observa/install.md',4],['observa/n8n.html',2],['observa/customer-tests.html',1],
  ['observa/pairing.html',1],['observa/compatibility.html',1],['observa/compatibility.md',1],['getting-started.html',12],
  ['observa/community.md',19],['observa/community.json',19]]);
const versionText=documents.map(([path,body])=>{
  if(!pairCounts.has(path)) return body;
  let count=0;
  const rest=body.replace(/(For (?:new )?Basic invoice pairing use Lite |Optional Basic pairing with Lite |@mcpherson-ai\/observa-lite@|(?:n8n · 1\.9\.1|Claude (?:Agent SDK|Messages API) · 0\.7\.0) with |"lite": ")0\.6\.3\b/g,(_,prefix)=>{
    count++;
    return prefix+'BASIC_PAIR';
  });
  check(count===pairCounts.get(path),'Basic pairing version count in '+path);
  return rest;
}).join('\n');
for (const [label,pattern] of [
 ['private local path',/\/Users\//],
 ['private Drive URL',/(?:docs|drive)\.google\.com/i], ['private key',/BEGIN [A-Z ]*PRIVATE KEY/],
 ['cloud token',/\b(?:AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,})\b/],
 ['private IPv4',/\b(?:10\.(?:\d{1,3}\.){2}\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/],
 ['stale current version',/\bv?0\.6\.(?!0\b)\d+\b|\bv?0\.7\.[23]\b|\b0\.1\.[678]\b/],
 ['obsolete licensing warning',/no declared software license/i],
 ['future placeholder',/coming soon|public roadmap/i],['legacy beta CTA',/Request Private Beta Access|Install the Free Plugin/],
 ['unearned universal claim',/universally safe|universally verified|zero latency|zero technical impact|independently audited|production-ready/]
]) {
  // A negated zero-impact statement is required; only positive claims are banned.
  if(label==='unearned universal claim'){
    check(!/universally safe|universally verified|independently audited|production-ready/.test(publicText),label);
  }else { const scoped=label==='stale current version'?versionText.replace(/(Lite |observa-lite[@/]|Observa Basic · |"(?:lite|requiredVersion|softwareVersion|version)": ?"|(?:1\.9\.[01]|0\.7\.0|1\.7\.[01]) with )0\.6\.[12]\b/g,'$1LITE_MAINTENANCE').replace(baselineText,'EXACT_PUBLISHED_REFERENCE_WITH_LABELLED_HISTORY').replace(/<section class="section mist" aria-labelledby="historical-v018">[\s\S]*?<\/section>/g,'HISTORICAL_VERSION_CONTEXT'):publicText; check(!pattern.test(scoped),label+' in public output'); }
}
check(!/(?:Lite |observa-lite[@/])0\.6\.0\b/.test(publicText) && !/(?:Claude Edge |observa-edge-basic-claude[@/])0\.6\.1\b/.test(publicText),'Lite Basic and Claude Standard version separation');
check(!/\.ts\.net|:944[36]\b/i.test(publicText),'private endpoint in public output');
for(const forbidden of ['.git','project-docs','node_modules','scripts','.env','package.json']) check(!files.some(f=>relative(root,f).split('/').includes(forbidden)),'internal file in dist: '+forbidden);
const home=pages.get('index.html'), evidence=pages.get('evidence.html'), founding=pages.get('founding.html'), getting=pages.get('getting-started.html');
for(const text of ['Modular AI Governance','Observa Edge','Observa Lite','AUTHORIZED != COMPLETED != VERIFIED']) check(home.includes(text),'home copy boundary: '+text);
check(!/\bp(?:50|95|99)\b|\d+\s*ms\b/.test(home),'benchmark metrics on homepage');
for(const id of ['methodology','releases','identities','limitations']) check(evidence.includes('id="'+id+'"'),'Evidence missing '+id);
for(const text of ['Standard v0.1','SELF-RUN','CONTROLLED SYNTHETIC','FIXTURE CONFORMANCE','PASS, HOLD or FAIL','timer','excluded','non','SHA-256']) check(evidence.includes(text),'Evidence methodology missing '+text);
check(!/id="(?:runtime-overhead|durability|data-boundary|governance-correctness|verification-conformance|non-interference|scale-load)"/.test(evidence),'empty result family on Evidence');
// The standalone observer record and beta release retain their historical scope.
const historicalRecord = pages.get('releases.html');
check(historicalRecord.includes('0.7.4') && historicalRecord.includes('0.1.9'), 'historical release identities');
for (const posture of ['OBSERVER PACKAGES: SHADOW ONLY', 'AUTHORITY NONE', 'ENFORCEMENT OFF']) {
  check(getting.includes(posture), 'legacy observer guidance: ' + posture);
}
const beta = pages.get('observa/edge-basic.html');
check(beta.includes('Guard enrollment was restricted') && beta.includes('without beta enrollment'), 'archived beta and current Guard enrollment must be distinguished');

const stablePackages = [
  ['openclaw', '@mcpherson-ai/observa-edge-basic-openclaw', '1.7.0'],
  ['n8n', '@mcpherson-ai/observa-edge-n8n', '1.9.1'],
  ['claude', '@mcpherson-ai/observa-edge-basic-claude', '0.7.0'],
  ['lite', '@mcpherson-ai/observa-lite', '0.6.2']
];
const installGuide = pages.get('observa/install.html') || '';
const currentRelease = match(pages.get('releases.html'), /(<section[^>]*aria-labelledby="standard-release">[\s\S]*?<\/section>)/);
const agentCatalog = await readFile(join(root, 'llms.txt'), 'utf8');
const installMarkdown = await readFile(join(root, 'observa/install.md'), 'utf8');

const graph = JSON.parse(await readFile(join(root, 'observa/community.json'), 'utf8'));
for (const product of ['Edge', 'Lite']) {
  const offers = [...pages.get('observa/'+product.toLowerCase()+'.html').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(m=>JSON.parse(m[1])['@graph'] || [])
    .find(item => item.name === 'Observa ' + product).offers;
  const passes=offers.filter(item=>item.name.endsWith('Design Pass'));
  check(passes.length===Number(enabled(product)) && passes.every(o=>o.price===9.99 && o.url==='https://app.mcphersonai.com/account/signin'), product+' Pass status');
  for (const [name, price, status] of [['Basic', 0, 'InStock'], ['Standard', 14.99, 'InStock']]) {
    check(offers.some(item => item.name === product + ' ' + name && item.price === price &&
      item.priceCurrency === 'USD' && item.availability === 'https://schema.org/' + status), product + ' ' + name + ' retail status');
  }
}
const signIn = 'https://app.mcphersonai.com/account/signin';
const subscriptions = 'https://app.mcphersonai.com/beta/plan';
for (const [path,body] of pages) {
  for (const [,href] of body.matchAll(/href="(https:\/\/app\.mcphersonai\.com[^"]*)"/g)) {
    check([signIn, subscriptions, 'https://app.mcphersonai.com/feedback'].includes(href), path+' unexpected customer path');
  }
}
for (const product of graph.products) {
  check(product.dashboard===signIn && product.subscriptions===subscriptions, product.name+' Dashboard destinations');
  for (const runtime of product.runtimes) {
    const expected = runtime.runtime==='OpenClaw'?'excluded':enabled(runtime.product)?'subject to Dashboard eligibility':'closed';
    check(runtime.designPass===expected, runtime.runtime+' availability');
  }
}
if (enabled('Edge') && enabled('Lite')) {
  check(!/Design Pass(?:es)? (?:sales |purchases )?(?:are |remain )?(?:closed|unavailable|coming soon)|when both are available|when sales open/i.test(publicText), 'Obsolete Pass hold');
  for (const [name,body] of Object.entries({home,agentCatalog,installMarkdown,community:pages.get('getting-started.html')})) {
    check(body.includes(signIn) && body.includes(subscriptions) && body.includes('$9.99'), name+' owner journey');
  }
}
check(graph.capabilities.every(row => row.runtime !== 'OpenClaw' || row.availability === 'Paused'),
  'OpenClaw capability availability');
check(agentCatalog.includes('Design Pass — $9.99 once') && !agentCatalog.includes('Use a fresh observation profile'),
  'catalog includes one-time pass price and respects setup pause');

const communityGuide = await readFile(join(root, 'observa/community.md'), 'utf8');
const communityPage = parse(getting || '');
check(graph.schemaVersion === 1 && graph.start === 'objective' && graph.steps.length === 4, 'Community Tree schema and initial question');
check(graph.path === '/getting-started' &&
  graph.formats.json === '/observa/community.json' && graph.formats.markdown === '/observa/community.md',
  'Getting Started canonical route and stable agent formats');
const alternate = type => communityPage.querySelector(`link[rel="alternate"][type="${type}"]`)?.getAttribute('href');
check(alternate('application/json') === graph.formats.json && alternate('text/markdown') === graph.formats.markdown,
  'Getting Started HTML advertises the same agent formats as the graph');
check(graph.resources.feedback.href === graph.path + '#feedback' && graph.resources.demo.href === graph.path + '#n8n-demo',
  'Getting Started community destinations also use the canonical route');
const feedback = communityPage.querySelector('[data-feedback-form]');
check(Boolean(feedback) &&
  communityPage.querySelector('[data-feedback-endpoint]')?.getAttribute('href') === graph.resources.feedback.channel.href &&
  graph.resources.feedback.channel.href === 'https://app.mcphersonai.com/feedback',
  'The website feedback form and discovery point to the shared intake');
check(JSON.stringify(feedback?.querySelectorAll('input[name="kind"]').map(input => input.getAttribute('value'))) ===
  JSON.stringify(['Product suggestion', 'Feature request', 'Bug report', 'Integration request']),
  'Website feedback uses the Dashboard categories');
check(JSON.stringify(feedback?.querySelectorAll('select[name="product"] option').map(option => option.getAttribute('value'))) ===
  JSON.stringify(['', 'edge', 'lite']), 'Website feedback uses the Dashboard product values');
check(Boolean(feedback?.querySelector('textarea[required][maxlength="2000"][aria-describedby="feedback-privacy"]')) &&
  Boolean(feedback?.querySelector('button[type="submit"][disabled]')) &&
  Boolean(communityPage.querySelector('a[href="/trust#security-contact"]')),
  'Website feedback requires bounded input, explicit sending and a separate security route');

check(Boolean(communityPage.querySelector('#primary-nav a[aria-current="page"][href="/getting-started"]')) &&
  communityPage.querySelector('h1')?.text === 'Observa Community Tree',
  'Getting Started current navigation and Community Tree branding');
check(agentCatalog.includes('[Getting Started with the Community Tree](https://mcphersonai.com/getting-started)') &&
  communityGuide.includes('[Getting Started](https://mcphersonai.com/getting-started)'),
  'Agent guide and catalog link to the canonical onboarding page');
check(![...pages.values()].some(html => /href="\/observa\/community(?:[?#/]|")/.test(html)),
  'Site links to the canonical human guide rather than its redirect');
for (const id of ['stable-guides', 'find-your-setup', 'upgrade', 'dashboard-wizard', 'edge-basic',
  'before-starting', 'local-node', 'openclaw', 'access', 'pair', 'n8n-observation', 'first-evidence',
  'technical-next', 'feedback', 'n8n-demo']) {
  check(Boolean(communityPage.querySelector('#' + id)), 'Getting Started bookmark: ' + id);
}
check(agentCatalog.includes('https://mcphersonai.com/observa/community.json') &&
  agentCatalog.includes('https://mcphersonai.com/observa/community.md'), 'Community Tree catalog discovery');
const visited = new Set();
function visitTree(id, ancestors = []) {
  const node = graph.nodes[id];
  if (!node || ancestors.includes(id)) {
    check(false, 'Community Tree missing node or cycle: ' + id);
    return;
  }
  if (visited.has(id)) return;
  visited.add(id);
  const panel = communityPage.querySelector('#tree-' + id);
  check(panel?.querySelector('h2')?.text === node.title && communityGuide.includes('## ' + node.title + ' — `' + id + '`'),
    'Community Tree node missing from HTML or Markdown: ' + id);
  check(panel?.querySelector('.tree-progress li[aria-current="step"]')?.text.endsWith(node.stage) &&
    communityGuide.includes('Step: ' + node.stage), 'Community Tree progress parity: ' + id);
  check(id === graph.start || Boolean(panel?.querySelector('a[data-tree-back]')), 'Community Tree back navigation: ' + id);
  if (node.qualification) {
    check(panel?.querySelector('.tree-qualification')?.text === node.qualification && communityGuide.includes(node.qualification),
      'Community Tree visible qualification parity: ' + id);
  }
  if (node.details) {
    const details = panel?.querySelectorAll('details.tree-technical > ul.tree-checklist li').map(item => item.text);
    check(JSON.stringify(details) === JSON.stringify(node.details), 'Community Tree technical detail parity: ' + id);
  }
  const actual = panel?.querySelectorAll('.tree-choices a').map(a => [a.querySelector('strong')?.text, a.getAttribute('href')]);
  check(JSON.stringify(actual) === JSON.stringify((node.choices || []).map(choice => [choice.label, '#tree-' + choice.next])),
    'Community Tree HTML choice parity: ' + id);
  for (const choice of node.choices || []) {
    check(communityGuide.includes('/getting-started#tree-' + choice.next + ') → `' + choice.next + '`'),
      'Community Tree choice missing from Markdown: ' + choice.next);
    visitTree(choice.next, [...ancestors, id]);
  }
  const steps = panel?.querySelectorAll('.tree-links a').map(a => [a.text, a.getAttribute('href')]);
  check(JSON.stringify(steps) === JSON.stringify((node.links || []).map(link => [link.label, link.href])),
    'Community Tree HTML link parity: ' + id);
  check(Boolean(node.packages?.length) === (node.status === 'recommended'), 'Community Tree recommendation package scope: ' + id);
  if (node.status === 'recommended') {
    const statedRequirements = panel?.querySelectorAll('.tree-confirm > .tree-checklist li').map(item => item.text);
    const allRequirements = node.requirements;
    check(JSON.stringify(statedRequirements) === JSON.stringify(allRequirements) &&
      allRequirements.every(requirement => communityGuide.includes(requirement)), 'Community Tree terminal requirements parity: ' + id);
    check(Boolean(panel?.querySelector('details.tree-confirm:not([open]) .tree-attest input:not([checked])')) &&
      Boolean(panel?.querySelector('.tree-attest + .tree-ready .tree-actions a.btn.primary')) &&
      node.links.some(link => link.action === 'test'), 'Community Tree install and test actions require confirmation: ' + id);
  } else {
    check(!node.links?.some(link => link.action), 'Community Tree non-recommendation has no install or test action: ' + id);
  }

}
visitTree(graph.start);
check(visited.size === Object.keys(graph.nodes).length, 'Community Tree unreachable nodes');

for (const id of ['edge-result-openclaw','paired-result-openclaw']) {
  const n=graph.nodes[id];
  check(n.status==='needs-input' && !n.packages?.length && n.description.includes('Pause new OpenClaw setup and pairing.') && n.links.every(l=>l.href==='/observa/customer-tests#openclaw-notice'), 'OpenClaw incident '+id);
}
const coverage = graph.protection;
check(coverage.status === 'stable' && coverage.operations.length === 10, 'Stable operation catalog');
let qualified = 0;
for (const [index, operation] of coverage.operations.entries()) {
  const path = graph.nodes[graph.start].choices.find(c => c.label === operation.intent);
  const options = graph.nodes[path.next].choices;
  const expected = ['n8n', 'Claude Agent SDK', 'Claude Messages API'];
  expected.push('OpenClaw');
  check(JSON.stringify(options.map(c => c.label).sort()) === JSON.stringify(expected.sort()), operation.intent + ' qualified destinations');
  for (const option of options) {
    const target = graph.nodes[option.next];
    const id = option.label.startsWith('Claude') ? 'claude' : option.label.toLowerCase();
    const [, name, version] = stablePackages.find(([slug]) => slug === id);
    check(target.description.includes(name + '@' + version) && target.description.includes(
      id === 'openclaw' ? 'Pause new OpenClaw setup and pairing.' : operation.operation === 'set_record_reviewed'
        ? 'Optional Basic pairing with Lite 0.6.3' : 'No paired Lite reader for this action.') &&
      target.description.includes('production Standard installations pinned') && target.links.some(l => l.href === '/observa/' + id + '#protection'),
      operation.intent + ' install boundary for ' + option.label);
    qualified++;
  }
}
check(qualified === 40, '40 verified routes across four surfaces');
for (const [slug, name, version] of stablePackages) {
  check(coverage.pairing.stable[slug] === version, 'Community release identity ' + slug);
  for (const match of installMarkdown.matchAll(/npm install [^\n]+/g)) {
    if (!match[0].includes(name)) continue;
    let expected = version;
    if (slug === 'lite') {
      const before = installMarkdown.slice(0,match.index).trim();
      if (match[0].includes('openclaw@1.7.0')) expected = '0.6.1';
      else if (before.endsWith('Use the same enrolled SQLite database and invoice row. Keep paid installations pinned.\n\n```sh') ||
               before.endsWith('Only for an existing Basic invoice pair, run the following in that same prefix.\n\n```sh')) expected = '0.6.3';
    }
    check(match[0].split(/\s+/).includes(name + '@' + expected), 'install version ' + name);
  }
}

check(graph.standard?.status === 'stable' && graph.standard.additionalControls.length === 5 && graph.standard.additionalControls.every(item=>item.surface==='Claude Messages API') && graph.standard.messaging.includes('WhatsApp') && graph.standard.filesystem.includes('256 KiB'), 'Standard scoped permissions and runtime restrictions');
for (const item of graph.standard.additionalControls) {
  const choice = graph.nodes[graph.start].choices.find(c => c.label === item.label);
  check(graph.nodes[choice?.next]?.description.includes('Only the enrolled Claude Messages API'), 'Standard selection ' + item.label);
}
for (const cmd of ['observa-edge-n8n-operations upgrade', 'observa-claude-tools workflow upgrade', 'observa-edge upgrade --profile', 'observa-lite upgrade', 'observa-n8n-whatsapp configure']) {
  check(installMarkdown.includes(cmd), 'Standard install guide missing ' + cmd);
}
for (const runtime of ['n8n','claude-agent','claude-messages']) {
  const paired = graph.nodes['paired-result-' + runtime];
  const lite = '@mcpherson-ai/observa-lite@0.6.3';
  const edge = '@mcpherson-ai/observa-edge-' + (runtime === 'n8n' ? 'n8n@1.9.1' : 'basic-claude@0.7.0');
  check(paired.status === 'recommended' && JSON.stringify(paired.packages) === JSON.stringify([edge,lite]) &&
    graph.nodes['paired-source-' + runtime].details.includes(lite) && paired.requirements.includes(lite) &&
    paired.guidance.some(step => step.includes('npm install') && step.endsWith(lite)) &&
    paired.links.some(link => link.href === '/observa/install#basic-invoice'),
    'Runtime-specific Lite package and install link for ' + runtime);
}
const pairGuide = coverage.pairing;
check(pairGuide.requireOfficialDistribution && pairGuide.requireMatchingSourceReader &&
  pairGuide.instructions.includes('Use official packages'), 'Verify distribution and source reader');
check(pairGuide.checkOn.join(',') === 'installation,pairing,package-update,trust-change' &&
  pairGuide.offlineRevocationDiscovery === false && pairGuide.instructions.includes('Offline installations cannot discover'),
  'Offline revocation limits and verification events');
check(pairGuide.checkEveryMember === true && pairGuide.onFailure === 'stop-and-preserve' &&
  pairGuide.instructions.includes('Check every enrolled Lite member'), 'Require reciprocal checks for every member');
check(pairGuide.selection === 'exact-cohort' && pairGuide.productionStandardMigration === false, 'Pairing restrictions');
check(pairGuide.routes.length === 4 && new Set(pairGuide.routes.map(r => r.runtime)).size === 4, 'Pairing runtime coverage');
for (const route of pairGuide.routes) {
  check(route.edge === pairGuide.stable[route.product] && route.lite === (route.product === 'openclaw' ? '0.6.1' : '0.6.3') &&
    route.ownerConfirmationRequired && route.source === (route.product === 'openclaw' ? 'File SHA-256' : 'Invoice status'),
    'Pair selection for ' + route.runtime);
}

// The named lab source belongs only in the qualified film and its transcript.
for (const [path,body] of pages) {
  const rest = body.replace(/<script type="application\/ld\+json">.*?<\/script>/gs,'')
    .replace(/<section id="demo".*?<\/section>/s, film => {
      check(film.includes('unavailable as a retail integration') && film.includes('separate Odoo'), 'Lab scope ' + path);
      return '';
    });
  check(!/odoo/i.test(rest), 'Unqualified Lite source on ' + path);
}
const {videos, ...decisions} = graph;
check(!/odoo/i.test(JSON.stringify(decisions)), 'Unqualified Lite source in the decision graph');
check(videos.length === 2 && videos[0].description.includes('unavailable as a retail integration'), 'Film scope');
check(graph.capabilities.length === 47, 'Preserve qualified examples');
for (const product of graph.products) {
  check(product.editions.find(plan => plan.name === 'Design Pass').sales === (enabled(product.name.split(' ')[1])?'open':'closed'), 'Pass status for '+product.name);
}

check(Object.keys(graph.nodes).filter(k=>k.startsWith('lite-result-')).sort().join(',')===
  'lite-result-inventory,lite-result-local', 'Expected inventory and local verification options');
const graphCases = [
  [['explore'], 'explore'],
  [['control'], 'edge-runtime'],
  [['verify'], 'lite-source'],
  [['verify', 'inventory'], 'lite-host-inventory'],
  [['verify', 'inventory', 'match', 'ready'], 'lite-result-inventory'],
  [['verify', 'local', 'match', 'ready'], 'lite-result-local'],
  [['verify', 'local', 'outside-scope'], 'outside-scope'],
  [['verify', 'local', 'match', 'unavailable'], 'source-unavailable'],
  [['verify', 'unknown'], 'unknown-source'],
  [['verify', 'outside-scope'], 'outside-source'],
  [['control', 'openclaw', 'live-messaging'], 'outside-live-messaging'],
  [['both', 'openclaw', 'live-messaging'], 'outside-live-messaging'],
  [['control', 'other'], 'outside-scope'],
  [['both', 'unknown'], 'unknown-configuration']
];
for (const runtime of ['openclaw', 'n8n', 'claude-messages', 'claude-agent']) {
  graphCases.push(
    [['control', runtime, 'match'], 'edge-result-' + runtime],
    [['control', runtime, 'outside-scope'], 'outside-scope'],
    [['control', runtime, 'unknown'], 'unknown-configuration'],
    [['both', runtime, 'match', 'ready'], 'paired-result-' + runtime],
    [['both', runtime, 'match', 'unknown'], 'unknown-source'],
    [['both', runtime, 'match', 'different-host'], 'outside-scope'],
    [['both', runtime, 'match', 'outside-scope'], 'outside-source'],
    [['both', runtime, 'match', 'unavailable'], 'source-unavailable']
  );
}
for (const [answers, expected] of graphCases) {
  const end = answers.reduce((id, answer) => graph.nodes[id]?.choices?.find(choice => choice.id === answer)?.next, graph.start);
  check(end === expected, 'Community Tree decision outcome: ' + answers.join(' / '));
}

for (const [slug, packageName, version] of stablePackages) {
  const page = pages.get(`observa/${slug}.html`) || '';
  const visible = page.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  check(visible.includes(packageName) && visible.includes(version), slug + ': approved package and version');
  const specifier = packageName + '@' + version;
  check(installGuide.includes(specifier) && installMarkdown.includes(specifier) && agentCatalog.includes(specifier),
    slug + ': pinned installation and discovery specifier');
  check(currentRelease.includes('https://registry.npmjs.org/' + packageName + '/' + version) && currentRelease.includes(specifier),
    slug + ': current release metadata link');
  const structured = [...page.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  const nodes = structured.flatMap(([, json]) => {
    try {
      const value = JSON.parse(json);
      return value['@graph'] || [value].flat();
    } catch {
      errors.push(slug + ': invalid JSON-LD');
      return [];
    }
  });
  check(nodes.some(node => [node['@type']].flat().some(type => ['SoftwareApplication','Product'].includes(type)) &&
    node.name && node.identifier === packageName && node.url === 'https://mcphersonai.com/observa/' + slug &&
    (node.softwareVersion || node.version) === version), slug + ': structured product identity');
}
const edgeRecord = match(pages.get('releases.html'), /(<section[^>]*aria-labelledby="edge-basic-release">[\s\S]*?<\/section>)/);
check(edgeRecord.includes('openclaw plugins install clawhub:@mcphersonai/mcpherson-governance-openclaw@0.9.0-basic.beta.1') &&
      edgeRecord.includes('Qualified platforms.') && edgeRecord.includes('d3b721ad276760f4c17003f0219433ff574eff8a051d1bed840ec73a4d78504d'),
      'Edge Basic release record must pin the customer version, platform scope and inner kit digest');
check(!/SHADOW ONLY|AUTHORITY NONE|ENFORCEMENT OFF/.test([...pages.values()].map(html=>match(html,/(<footer[\s\S]*?<\/footer>)/)).join('')), 'observer posture escaped into site-wide footer');
// Only these articles may enter the website candidate. Publication requires founder clearance.
const candidateJournalArticles = new Set([
  '/engineering-journal/why-a-deny-decision-isnt-enough',
  '/engineering-journal/guardrails-vs-downstream-verification',
  '/engineering-journal/why-ai-agent-governance-should-not-be-metered',
  '/engineering-journal/when-an-agent-acts-but-loses-its-response',
  '/engineering-journal/building-modular-ai-governance'
]);
for (const route of canonicalRoutes.filter(route => route.startsWith('/engineering-journal/'))) {
  check(candidateJournalArticles.has(route), 'unexpected journal canonical: ' + route);
}
for (const file of pages.keys()) {
  if (file.startsWith('engineering-journal/')) check([...candidateJournalArticles].some(route => fileForRoute(route) === file), 'unexpected journal article in public build: ' + file);
}
for (const route of candidateJournalArticles) {
  check(canonicalRoutes.includes(route) && locations.includes('https://mcphersonai.com' + route) && pages.has(fileForRoute(route)) && links(pages.get('engineering-journal.html')).some(([href]) => href === route), 'candidate journal article not fully linked: ' + route);
}
for(const text of ['qualification has no fee','paid subscription','per live client deployment','criteria','choose']) check(founding.toLowerCase().includes(text.toLowerCase()),'commercial condition missing: '+text);
check(founding.includes('New Founding Pilot applications are temporarily paused while current candidates are reviewed.'), 'Founding pause missing');
check(!/data-founding-application|Apply as a Founding Pilot|accepting a small number|start with the Founding Pilot Program/i.test(publicText), 'active founding invitation');
check(evidence.includes('released and consumer-verified') && evidence.includes('reference-baseline-019') && evidence.includes('98.195') && evidence.includes('not a formal quiet-qualified benchmark') && evidence.includes('13/36') && evidence.includes('72,000'), 'released identity, representative baseline and retained historical limitations');
check(getting.includes('--value-stdin') && !getting.includes('REPLACE_WITH_A_LOCAL_SECRET_24_PLUS_CHARACTERS') && getting.includes('2.45.7') && getting.includes('26.12.1') && getting.includes('26.13.0'), 'supported runtime and stdin-only secret contract');
check(!/Policy Grid|Kill Grid|What[’']s Next/.test(evidence), 'removed roadmap on Resources');
check(!primaryLinks.some(([href]) => href === '/engineering-journal'), 'Journal belongs under Resources');
check(parse(evidence).querySelector('main nav[aria-label="Engineering resources"] a[href="/engineering-journal"]')?.text.trim() === 'Engineering Journal', 'Resources link to Engineering Journal');
for(const command of ['observa pair --base-url','observa pair --api-url','observa request-access --api-url','observa request-status','observa inspect-workflow --file ./workflow.json','observa hosted-health','observa n8n-setup','observa diagnose','observa-local-node@0.1.9']) check(getting.includes(command),'Getting Started command missing '+command);
check(!/pair --base-url[^\n<]*(?:--replace-existing|--api-url)/.test(getting),'mixed pairing flags');
const releaseSource=await readFile(join(root,'release-status.js'),'utf8');
const sandbox={window:{}}; vm.runInNewContext(releaseSource,sandbox); const release=sandbox.window.MCPHERSON_RELEASE_STATUS;
check(release.openClawVersion==='0.7.4'&&release.localNodeVersion==='0.1.9','release versions');
for(const key of ['openClawSha256','localNodeSha256','openClawCommit']) check(evidence.includes(release[key]),'Evidence differs from release identity '+key);

const shipped = sandbox.window.OBSERVA_STABLE_RELEASE;
check(shipped.newStandardPurchases === true && shipped.designPassPurchases.edge === enabled('Edge') &&
  shipped.designPassPurchases.lite === enabled('Lite'), 'Standard live and Design Pass flags match');
for (const [slug,name,version] of stablePackages) {
  const item = shipped.npm[slug];
  check(item.name === name && item.version === version && /^[a-f0-9]{64}$/.test(item.sha256) &&
    publicText.includes(item.sha256) && shipped.channel === 'latest', 'Stable public identity ' + slug);
}
check(shipped.secondaryInstaller.version === '1.7.0' && shipped.secondaryInstaller.sha256 === '5ca70ad7fcd87de3bd2e8da5a7093a2503ebaddd1e3c858b714fb50fdf97e9b5' && shipped.secondaryInstaller.embeddedEdgeSha256 === shipped.npm.openclaw.sha256 && publicText.includes(shipped.secondaryInstaller.sha256), 'Secondary installer parity');
check(shipped.connector.version === '0.13.0' && shipped.connector.embeddedEdgeSha256 === '8d91734ee064af242f73c57f716d770fbc0a48f53e08be17648fa515c83c1f17' &&
  shipped.connector.sha256 === '6ea6bf68533d8e947137b4156d6b6203f1b1ee5b5f1414431e9078657efe9b7c' && shipped.npm.openclaw.sha256 === '8d91734ee064af242f73c57f716d770fbc0a48f53e08be17648fa515c83c1f17' &&
  shipped.productionStandardMigration === false, 'Connector and migration contract');

// Recompute public result tables from the exact package-shipped CSV.
const csv=await readFile(join(root,'assets/evidence/local-node-0.1.9/reference-baseline.csv'),'utf8');
check(createHash('sha256').update(csv).digest('hex')==='6df5e79db6081503937ddae6059d7b234a8757888eccf7eebaf402f245c12c87','published baseline CSV identity');
const [header,...lines]=csv.trim().split('\n').map(x=>x.split(','));
const arms=lines.map(v=>Object.fromEntries(header.map((k,i)=>[k,v[i]])));
check(arms.length===1200 && arms.every(a=>a.status==='success'),'baseline successful arm denominator');
for(const condition of ['healthy','slow','unavailable']){
 const rows=arms.filter(a=>a.condition===condition),on=rows.filter(a=>a.arm==='on'),off=rows.filter(a=>a.arm==='off');
 check(on.length===200&&off.length===200&&new Set(rows.map(a=>a.execution_id)).size===400,'baseline condition identity '+condition);
 for(const [metric,values] of [['control_total',off.map(a=>+a.total_ms)],['observa_total',on.map(a=>+a.total_ms)],['paired_added',on.map(a=>+a.signed_paired_added_ms)],['total_pre_return',on.map(a=>+a.pre_return_ms)]]){
  values.sort((a,b)=>a-b);const row=evidence.match(new RegExp('<tr data-condition="'+condition+'" data-metric="'+metric+'">([\\s\\S]*?)</tr>'))?.[1]||'';
  for(const [q,p] of [['p50',.5],['p95',.95],['p99',.99]])check(row.includes('data-quantile="'+q+'">'+values[Math.ceil(p*values.length)-1].toFixed(3)+'</td>'),'public baseline quantile '+condition+'/'+metric+'/'+q);
 }
}
check(!/observa update --manifest|observa rollback/.test(getting+pages.get('observa/cli.html')),'unsupported upgrade examples');

const site=await readFile(join(root,'site.js'),'utf8');
check(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie/.test(site),'unapproved form network/storage behavior');
check(!site.includes('data-founding-application'), 'paused application behavior remains');
const css=await readFile(join(root,'styles.css'),'utf8');
for(const text of [':focus-visible','prefers-reduced-motion','@media (max-width: 760px)']) check(css.includes(text),'accessibility CSS missing '+text);
const headers=await readFile(join(root,'_headers'),'utf8');
for(const text of ["default-src 'self'","script-src 'self'","form-action 'self'","frame-ancestors 'none'",'X-Content-Type-Options: nosniff','X-Frame-Options: DENY','Referrer-Policy: strict-origin-when-cross-origin','Permissions-Policy:']) check(headers.includes(text),'header missing '+text);
const policies = headers.match(/^\s*Content-Security-Policy:.*$/gmi) || [];
check(policies.length === 1 && policies[0].trim() === "Content-Security-Policy: default-src 'self'; base-uri 'self'; connect-src 'self' https://app.mcphersonai.com/feedback; font-src 'self'; form-action 'self'; frame-ancestors 'none'; img-src 'self' data:; media-src 'self'; object-src 'none'; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js/; style-src 'self' 'unsafe-inline'", 'unexpected hosting policy or beacon permissions');
check(!/script-src[^;\n]*unsafe-inline/.test(headers),'unsafe script policy');
check((await readFile(join(root,'robots.txt'),'utf8')).includes('Sitemap: https://mcphersonai.com/sitemap.xml'),'robots sitemap');
check(pages.get('404.html').includes('<h1>Page not found.</h1>')&&pages.get('404.html').includes('noindex, follow'),'custom 404');
for(const f of files.filter(f=>/\.(pdf|png|jpg|ico)$/.test(f))) {
  const bytes=await readFile(f); check(bytes.length>50,'empty asset '+relative(root,f));
  if(f.endsWith('.pdf')) check(bytes.subarray(0,5).toString()==='%PDF-','invalid PDF '+relative(root,f));
  if(f.endsWith('.png')) check(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a','invalid PNG '+relative(root,f));
}
if(errors.length){ console.error(`Static audit failed (${errors.length}):\n`+errors.map(x=>'- '+x).join('\n')); process.exit(1); }
console.log(`Static audit passed: ${htmlFiles.length} pages; navigation, footer, metadata, links/fragments, redirects, claim boundaries, release identities, application privacy, headers and assets.`);
