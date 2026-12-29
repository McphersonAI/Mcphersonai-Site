import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parse} from 'node-html-parser';
import {canonicalRoutes, fileForRoute, primaryLinks} from './site-contract.mjs';
import {passFor, enabled, release} from './offerings.mjs';
import {customization,firstTest} from './paths.mjs';

const read = file => readFileSync('dist/'+file, 'utf8');
const page = route => parse(read(fileForRoute(route)));
const graph = JSON.parse(read('observa/community.json'));
const values = (root, selector) => root.querySelectorAll(selector).map(el=>el.text.trim());
for(const route of ['/observa/openclaw','/observa/install','/observa/compatibility','/releases']){
  const doc=page(route);
  const version=release.openClawGitHub.publishedVersion;
  assert.match(version,/^\d+\.\d+\.\d+$/);
  assert.equal(doc.querySelector('a[href="https://github.com/McphersonAI/mcpherson-governance-openclaw/releases/tag/v'+version+'"]')?.text,'GitHub v'+version);
  assert.equal(doc.querySelector('a[href="https://clawhub.ai/mcphersonai/plugins/mcpherson-governance-openclaw"]')?.text,'Connector '+release.connector.publishedVersion);
}
const installGuide=page('/observa/install');
const commands=values(installGuide,'.install-path pre').map(markup=>parse(markup).text);
for(const [id,version] of Object.entries({n8n:'1.11.0',claude:'0.9.0',openclaw:'1.10.2'})) {
  const pkg=release.npm[id];
  const spec=pkg.name+'@'+version;
  assert.equal(pkg.publishedVersion,version);
  assert.match(pkg.publishedIntegrity,/^sha512-/);
  assert.ok(page('/observa/'+id).text.includes(spec),spec);
  const setupSpec=pkg.name+'@'+pkg.basicSetup;
  if(id==='n8n'||id==='claude'){
    assert.equal(pkg.basicSetup,id==='n8n'?'1.10.0':'0.8.0');
    assert.ok(!commands.some(c=>c.includes(spec)));
    const product=page('/observa/'+id);
    assert.ok(product.text.includes('Basic '+pkg.basicSetup+' setup guide'));
    assert.ok(product.querySelector('a[href="https://registry.npmjs.org/'+pkg.name+'/'+version+'"]'));
    for(const surface of id==='claude'?['Claude Agent SDK','Claude Messages API']:['n8n']){
      assert.ok(!passFor(surface,'file.read',version) && !passFor(surface,'set_record_reviewed',version));
      assert.equal(firstTest(surface,'file.read',version),null);
    }
  }
  assert.equal(commands.filter(c=>c.includes('npm install') && c.includes('--ignore-scripts') && c.includes(setupSpec)).length,
    id==='claude'?2:id==='n8n'?1:0);
}
for (const surface of ['agent','messages']) {
  assert.ok(commands.includes('./node_modules/.bin/observa-claude setup --name demo --surface '+surface+' --sample'));
  assert.ok(commands.includes('./node_modules/.bin/observa-claude test --name demo'));
}
assert.doesNotMatch(commands.join('\n'),/--files|\bobserva-n8n\b/);
for (const [id,version,pass,standard] of [['n8n','1.10.0','1.9.1','1.8.0'],['claude','0.8.0','0.7.0','0.6.0']]) {
  const rows=graph.capabilities.filter(r=>r.runtime.toLowerCase().startsWith(id));
  assert.equal(rows.filter(r=>r.upgradeVersion).length,id==='claude'?2:1);
  for (const row of rows) {
    if(row.plan==='Basic')assert.equal(row.requiredVersion,version);
    if(row.plan==='Standard'){
      const target='standard-'+row.operation.replace('.', '-');
      assert.ok(graph.nodes[target]);
      assert.equal(row.firstTest,'/getting-started#tree-'+target);
    } else if(row.operation!=='set_record_reviewed')assert.equal(row.firstTest,'/observa/install?task='+row.operation+'#verify-'+(id==='n8n'?id:row.runtime==='Claude Agent SDK'?'claude-agent':'claude-messages'));
    if(!row.upgradeVersion)continue;
    assert.equal(row.upgradeVersion,pass);
    assert.equal(row.release.standardVersion,standard);
    assert.equal(row.existingProfile,'/observa/install#'+id+'-invoice');
    assert.ok(installGuide.querySelector('#'+id+'-invoice'));
    assert.equal(passFor(row.runtime,row.operation,version),false);
  }
}
assert.equal(graph.capabilities.length,47);
for(const row of graph.capabilities){
  if(row.availability==='Paused'){assert.ok(!row.test && !row.firstTest);continue;}
  const test=row.test;
  assert.equal(test.operation,row.operation || row.source);
  assert.equal(test.surface,row.runtime);
  assert.equal(test.version,row.requiredVersion);
  assert.ok(test.walkthrough && test.expected);
  assert.equal(firstTest(row.runtime,test.operation,'unsupported'),null);
  if(row.product==='Edge' && test.operation!=='set_record_reviewed'){
    assert.ok(!test.command);
    assert.doesNotMatch(test.walkthrough,/invoice/i.test(row.title)?/invoice sample/i:/invoice/i);
    assert.ok(!row.plans.includes('Design Pass'));
  }
  if (row.product==='Edge' && row.plan==='Basic'){
    const matching=Object.entries(graph.nodes).filter(([k,n])=>k.startsWith('route-') && n.title==='Edge Basic · '+row.title && n.test?.surface===row.runtime);
    assert.equal(matching.length,1,row.title);
    const [key,node]=matching[0];
    assert.deepEqual(node.test,test,key);
    assert.ok(node.links.some(l=>l.action==='install' && l.href===row.install),key);
    assert.ok(node.links.some(l=>l.action==='test' && l.href===row.firstTest),key);
  }
}
for(const [key,node] of Object.entries(graph.nodes)){
  if(!node.test)continue;
  const t=node.test;
  assert.ok(page('/getting-started').querySelector('#tree-'+key).text.includes(t.walkthrough));
  assert.ok(read('observa/community.md').includes(t.walkthrough));
  if(t.operation!=='set_record_reviewed')assert.doesNotMatch(JSON.stringify(t),/observa-claude test|observa-edge-n8n test/);
}
for(const [key,op] of [['file','file-sha256/1'],['invoice','invoice-status/1'],['inventory','inventory']]){
  const n=graph.nodes['verify-'+key];
  assert.equal(n.test.operation,op);
  assert.ok(n.links.some(l=>l.href==='/observa/install#lite-'+key));
}
for (const [id,target] of [['inventory','inventory'],['local','sources']])
  assert.ok(graph.nodes['lite-result-'+id].links.some(l=>l.action==='test' && l.href==='/observa/install#lite-'+target));
for(const heading of ['Check a file','Check an invoice','Check inventory'])
  assert.ok(read('observa/install.md').includes('#### '+heading));
const live = ['Basic','Design Pass','Standard'];
const preview = ['Broker','Pro'];
const containingPlans = ['/','/observa','/observa/edge','/pricing'];

assert.deepEqual(primaryLinks.map(([,label])=>label),
  ['Home','Products','Pricing','Install','Guides','Engineering','Dashboard']);
assert.equal(primaryLinks[3][0],'/observa/install');
for (const route of canonicalRoutes) {
  const doc = page(route);
  for(const link of doc.querySelectorAll('a[href^="/observa/install?task="]')){
    assert.ok(link.getAttribute('data-cta'),route+' missing install label');
    const url=new URL(link.getAttribute('href'),'https://mcphersonai.com');
    const guide=installGuide.querySelector(url.hash)?.closest('[data-guide]');
    const task=url.searchParams.get('task');
    assert.ok(guide?.querySelector('option[value="'+task+'"]'),url.href);
    assert.ok(guide.querySelectorAll('.guide-step')[2].querySelector('[data-task="'+task+'"]'),url.href);
  }
  const future = doc.querySelectorAll('.coming-soon');
  assert.equal(future.length,containingPlans.includes(route)?2:0,route+' preview boundary');
  assert.ok(future.every(el=>el.text==='Coming Soon' && !el.closest('a,button,form')));
  assert.doesNotMatch(values(doc,'script[type="application/ld+json"]').join(' '),/\bBroker\b|\bPro\b|19\.99|29\.99/);
  if (route.startsWith('/observa/') && !['/observa/support','/observa/edge','/observa/lite'].includes(route))
    assert.ok(doc.querySelector('nav.crumbs a[href="/developers"]'),route+' developer breadcrumb');
}
for (const route of ['/','/observa']) {
  const doc=page(route);
  assert.ok(doc.querySelector('#guides'));
  assert.equal(doc.querySelector('[data-cta="design-pass"]')?.getAttribute('href'),'/observa/install#pass-setup');
  assert.deepEqual(values(doc,'.plan-options h3'),live);
  assert.match(doc.querySelector('.preview-line').text,/Edge only.*Broker \$19\.99 monthly Coming Soon.*Pro \$29\.99 monthly Coming Soon/);
}
for (const file of ['observa.html','pricing.html','llms.txt']) {
  for (const retained of ['72 verified hours','512 entries','seven days of ordinary local evidence']) {
    assert.ok(read(file).includes(retained),file+' must disclose '+retained);
  }
}
assert.ok(read('llms.txt').includes('OpenClaw notice.'));
assert.equal(read('llms.txt').split('Lite 0.6.3 is published.').length,2);
const home=read('index.html');
let last=-1;
for (const token of ['id="built-on"','class="product-choice"','id="demo"','id="guides"','id="today-runtimes"','id="pricing"','id="origin"','id="questions"','id="start"']) {
  const at=home.indexOf(token);
  assert.ok(at>last,token+' home order');
  last=at;
}
for (const [product, path] of [['Edge','/observa/edge'],['Lite','/observa/lite']]) {
  for (const url of ['/pricing',path]) {
    const section=page(url).querySelector('[data-plans="'+product+'"]');
    assert.deepEqual(values(section,'article h3'),product==='Edge'?[...live,...preview]:live);
    const prices=['Free','$9.99 once','$14.99 monthly'];
    assert.deepEqual(values(section,'.plan-price'),product==='Edge'?[...prices,'$19.99 monthly','$29.99 monthly']:prices);
    assert.match(section.text,/original installation/);
    assert.match(section.text,/Existing billing terms/);
    if (product==='Lite') {
      assert.doesNotMatch(section.text,/\bBroker\b|\bPro\b|Coming Soon/);
      continue;
    }
    assert.match(section.text,/limited to eligible invoice review policies/);
    const planned=section.querySelector('.planned');
    assert.equal(planned.querySelectorAll('a,button,form,input,[data-cta],[onclick],time').length,0);
    assert.doesNotMatch(planned.text,/waitlist|budget|frequency limits|checkout|\b20\d\d\b/i);
    assert.match(planned.querySelector('[data-preview=Broker]').text,/Basic Guard.*Design Pass.*No paid Standard.*Standard or Pro/);
    assert.match(planned.querySelector('[data-preview=Pro]').text,/Standard configuration and Broker.*conditional human approval.*schedules.*thresholds.*operation limits where supported/);
  }
}
assert.match(page('/pricing').text,/\$19\.98.*\$29\.98.*Each purchase is separate/);
for(const resource of ['observa/community.json','observa/community.md','llms.txt','llms-full.txt']) {
  assert.doesNotMatch(read(resource),/\bBroker\b|\bPro\b|\$19\.99|\$29\.99|Coming Soon/);
}
assert.deepEqual(graph.nodes.objective.choices.map(c=>c.id),['control','verify','both']);
assert.equal(graph.capabilities.length,47);
assert.ok(graph.capabilities.slice(-10).every(r=>r.runtime==='OpenClaw'&&r.availability==='Paused'&&!r.install&&r.plans.length===1));
const passes=graph.capabilities.filter(r=>r.plans.includes('Design Pass'));
const expected=[
  ['n8n','1.9.1','set_record_reviewed'],
  ['Claude Agent SDK','0.7.0','set_record_reviewed'],
  ['Claude Messages API','0.7.0','set_record_reviewed'],
  ['Standalone','0.6.2','invoice-status/1']
].filter(([surface])=>enabled(surface==='Standalone'?'Lite':'Edge'));
assert.deepEqual(passes.map(r=>[r.runtime,r.upgradeVersion,r.upgradeOperation]),expected);
assert.equal(page('/getting-started').querySelectorAll('[data-upgrade*="Design Pass"]').length,passes.length);
for (const [surface,version,operation] of expected) {
  assert.equal(passFor(surface,operation,version),true);
  assert.equal(passFor(surface,operation,'latest'),false);
  for (const unsupported of ['file.read','file-sha256/1','whatsapp','inventory','file.patch_new','unknown'])
    assert.equal(passFor(surface,unsupported,version),false);
}
assert.equal(passFor('Standalone','invoice-status/1','0.6.3'),false);
assert.equal(passFor('OpenClaw','set_record_reviewed','1.7.0'),false);
assert.equal(customization('OpenClaw','file.edit','1.7.0'),null);
assert.doesNotMatch(read('observa/install.md'),/npm install .*observa-lite@0\.6\.3/);
assert.equal(graph.nodes['paired-result-n8n'].status,'needs-input');
assert.equal(graph.nodes['verify-invoice'].upgrade?.plan,'Design Pass');
for (const task of ['file','inventory']) assert.equal(graph.nodes['verify-'+task].upgrade,undefined);
assert.equal(Object.keys(graph.nodes).filter(key=>key.startsWith('design-')).length,passes.length);
assert.ok(passes.every(row=>row.plans.includes('Standard')));
assert.equal(graph.capabilities.filter(row=>row.product==='Lite' && row.plans.includes('Standard')).length,1);
assert.ok(graph.nodes['paired-runtime'].choices.slice(0,2).every(c=>c.id.startsWith('claude')));
assert.match(graph.nodes['whatsapp-candidate'].description,/Pause new OpenClaw/);
for (const key of ['paired-n8n','paired-source-n8n','paired-result-n8n']) {
  assert.match(graph.nodes[key].description,/Pause new pairing/);
  assert.ok(graph.nodes[key].links.some(l=>l.href==='/observa/customer-tests#test-one-installation'));
}
assert.match(graph.nodes['standard-file-delete'].description,/Removal is permanent/);
const testGuide=page('/observa/customer-tests').text;
for (const [key,n] of Object.entries(graph.nodes)) {
  if (n.status==='recommended') assert.ok(n.test && n.test.expected,key+' missing first test');
  if (n.test?.command) assert.ok(testGuide.includes(n.test.command),key+' must reuse a documented test');
  if (key.startsWith('design-')) {
    assert.equal(n.upgrade.plan,'Design Pass');
    assert.ok(n.links.some(l=>l.href==='/observa/install#pass-setup'));
  }
  if (!key.startsWith('route-')) continue;
  if (n.title.includes('OpenClaw')) assert.ok(!n.packages && !n.links.some(l=>l.href.includes('install#')));
  else {
    assert.equal(n.status,'recommended');
    assert.ok(n.requirements.length && n.test && n.links.some(l=>l.action==='install'));
    assert.equal(n.upgrade,undefined,key+' fresh profiles must never inherit older paid offers');
  }
}
assert.ok(page('/docs').querySelector('details #docs-releases'));
assert.ok(page('/docs').querySelector('details #release-record'));
assert.ok(!page('/docs').querySelector('details #whatsapp-candidate'));
const center=page('/developers');
assert.deepEqual(values(center,'[data-topic] h2'),['Getting Started','Runtime Integrations','Configuration','Technical Reference',
  'Security and Trust','Engineering Journal','Releases and Maintenance','Historical Archive']);
assert.equal(center.querySelectorAll('[data-topic]').length,8);
assert.ok(center.querySelector('[data-topic]:last-child a[href="/observa/edge-basic"]'));
assert.match(center.querySelector('[data-topic]:last-child').text,/Historical only/);
assert.ok(page('/observa/cli').querySelector('details#archive #identify-package'));
assert.ok(page('/observa/install').querySelector('details #openclaw'));
assert.equal(page('/use-cases').querySelectorAll('.case-list article').length,9);
console.log('Customer audit passed: navigation, plan order, inactive Edge previews, four invoice Pass paths, paused gates, tests, archive and guide discovery.');

const articleUrl = '/engineering-journal/self-service-ai-governance-wizard';
const journal = page('/engineering-journal');
const articles = journal.querySelectorAll('.journal-entries article');
const articleLinks = articles.map(a=>a.querySelector('h3 a').getAttribute('href'));
const routes = canonicalRoutes.filter(path=>path.startsWith('/engineering-journal/'));
assert.deepEqual([...articleLinks].sort(), [...routes].sort());
const subjects = journal.querySelectorAll('#subject option').map(o=>o.getAttribute('value')).filter(Boolean);
for (const subject of subjects) assert.ok(articles.some(a=>a.getAttribute('data-subject').split(' ').includes(subject)));
let previousDate = '9999-12-31';
for (const [i, route] of articleLinks.entries()) {
  const entry = page(route);
  const date = articles[i].querySelector('time').getAttribute('datetime');
  assert.equal(date,entry.querySelector('article time').getAttribute('datetime'),route);
  assert.ok(previousDate >= date,route+' date order');
  previousDate=date;
  assert.ok(center.querySelector('[aria-labelledby=journal] a[href="'+route+'"]'),route);
}
const wizard = page(articleUrl);
const post=JSON.parse(wizard.querySelector('script[type="application/ld+json"]').innerHTML);
assert.equal(post['@type'],'BlogPosting');
assert.equal(post.url,wizard.querySelector('link[rel=canonical]').getAttribute('href'));
assert.equal(post.headline,wizard.querySelector('h1').text);
assert.equal(post.author.name,wizard.querySelector('[rel=author]').text);
assert.equal(post.datePublished,wizard.querySelector('article time').getAttribute('datetime'));
assert.ok(read('llms.txt').includes(post.url));
for (const path of containingPlans.concat('/observa/lite')) {
  const groups=page(path).querySelectorAll('.plan-options');
  assert.equal(groups.length,path==='/pricing'?2:1);
  for (const group of groups) {
    assert.deepEqual(values(group,'a'),['Start free','Customize once','Subscribe to Standard']);
    const [free,pass,monthly]=group.querySelectorAll('a').map(a=>a.getAttribute('href'));
    assert.match(free,/^\/getting-started(#tree-(edge|verify)-runtime)?$/);
    assert.equal(pass,'/observa/install#pass-setup');
    assert.equal(monthly,'https://app.mcphersonai.com/account/signin');
  }
}
console.log('Journal and purchase handoffs passed for all active pricing panels.');
