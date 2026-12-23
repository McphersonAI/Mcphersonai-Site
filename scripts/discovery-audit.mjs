import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {parse} from 'node-html-parser';
import {canonicalRoutes, fileForRoute} from './site-contract.mjs';
import {guides} from './guides.mjs';
import {enabled} from './offerings.mjs';

const origin = 'https://mcphersonai.com';
const read = path => readFileSync('dist/'+path,'utf8');
const catalog = read('llms.txt');
const full = read('llms-full.txt');
const tree = JSON.parse(read('observa/community.json'));
assert.equal(tree.capabilities.length,47);
const passStatus = name => enabled(name) ? 'subject to Dashboard eligibility' : 'closed';
const pairs = tree.protection.pairing;
assert.deepEqual(pairs.routes.filter(r=>r.tier==='Basic').map(r=>[r.runtime,r.edge,r.lite,r.source]), [
  ['n8n','1.9.1','0.6.3','Invoice status'],
  ['Claude Agent SDK','0.7.0','0.6.3','Invoice status'],
  ['Claude Messages API','0.7.0','0.6.3','Invoice status']
]);
assert.equal(pairs.routes.find(r=>r.product==='openclaw').status,'paused');
assert.equal(pairs.stable.lite,'0.6.2');
assert.match(pairs.instructions,/1\.9\.1 pairing with Lite 0\.6\.2 paused because of LITE_APPLY_UNAVAILABLE/);
assert.equal(pairs.productionStandardMigration,false);
assert.deepEqual(tree.products.flatMap(p=>p.runtimes.map(r=>[r.runtime,r.version,r.standardVersion,r.designPass])),[
  ['n8n','1.9.1','1.8.0',passStatus('Edge')],
  ['Claude Agent SDK','0.7.0','0.6.0',passStatus('Edge')],
  ['Claude Messages API','0.7.0','0.6.0',passStatus('Edge')],
  ['OpenClaw','1.7.0','1.6.0','excluded'],
  ['Standalone','0.6.2','0.5.0',passStatus('Lite')]
]);
assert.ok(full.startsWith(catalog) && full.includes(read('observa/install.md')));
assert.match(read('robots.txt'),/^Sitemap: https:\/\/mcphersonai\.com\/sitemap\.xml$/m);
assert.equal(Object.keys(guides).length,7);

const actions = new Set();
for (const route of canonicalRoutes) {
  const html = read(fileForRoute(route));
  const page = parse(html);
  assert.equal(page.querySelectorAll('link[rel=canonical]').length,1,route);
  assert.equal(page.querySelector('meta[property="og:url"]').getAttribute('content'), origin+route,route);
  assert.ok(!page.querySelector('script[src^="http"]'),route);
  for (const a of page.querySelectorAll('[data-cta]')) actions.add(a.getAttribute('data-cta'));
  for (const a of page.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    const url = new URL(href,origin+route);
    if (url.origin===origin && !url.pathname.includes('.') && !url.pathname.startsWith('/assets/'))
      assert.ok(canonicalRoutes.includes(url.pathname) || ['/white-paper','/when-the-agent-acts'].includes(url.pathname),route+' → '+href);
  }
  const guide = guides[route.slice(1)];
  if (guide) {
    const section = page.querySelector('section[aria-labelledby=practice]');
    assert.equal(section.querySelectorAll('li').length,3);
    for (const ref of ['/observa/install','/observa/customer-tests#test-one-installation','/evidence','#plans'])
      assert.ok(section.innerHTML.includes(ref),route+' '+ref);
    assert.ok(catalog.includes(origin+route+'#practice') && full.includes(guide.problem),route);
  }
  const nodes = page.querySelectorAll('script[type="application/ld+json"]').flatMap(el=>{
    const obj=JSON.parse(el.innerHTML);
    return obj['@graph'] || [obj];
  });
  const films = nodes.filter(n=>n['@type']==='VideoObject');
  assert.equal(films.length,page.querySelectorAll('video[data-cta]').length,route);
  for (const film of films) {
    assert.equal(film.uploadDate,'2026-12-19');
    assert.ok(film.transcript && film.description && film.name && film.duration);
    for (const url of [film.thumbnailUrl,film.contentUrl]) {
      assert.equal(new URL(url).origin,origin);
      assert.ok(existsSync('dist'+new URL(url).pathname) && html.includes(new URL(url).pathname));
    }
    assert.ok(html.includes(new URL(film.contentUrl).pathname.replace('.mp4','.vtt')));
  }
  if (!['/observa/edge','/observa/lite'].includes(route)) continue;
  const [product,...extras] = nodes.filter(n=>[n['@type']].flat().includes('Product'));
  assert.ok(!extras.length && product['@type'].includes('SoftwareApplication'));
  assert.equal(product.url,origin+route);
  assert.ok(product.description && product.brand.name && product.publisher.name && product.operatingSystem);
  assert.ok(product.image.startsWith(origin+'/assets/') && existsSync('dist'+new URL(product.image).pathname));
  const name = route.endsWith('edge')?'Edge':'Lite';
  assert.equal(product.name,'Observa '+name);
  assert.deepEqual(product.offers.map(o=>o.price),enabled(name)?[0,9.99,14.99]:[0,14.99]);
  for (const offer of product.offers) {
    assert.equal(offer.availability,'https://schema.org/InStock');
    assert.equal(offer.priceCurrency,'USD');
    assert.ok(offer.description);
  }
  assert.equal(product.offers.at(-1).priceSpecification.billingDuration,'P1M');
  if (enabled(name)) assert.equal(page.querySelector('[data-cta="'+name.toLowerCase()+'-design-pass"]').getAttribute('href'),'/observa/install#pass-setup');
  assert.equal(page.querySelector('[data-cta="'+name.toLowerCase()+'-standard"]').getAttribute('href'),'https://app.mcphersonai.com/account/signin');
}
for (const id of ['product-selection','edge-selection','lite-selection','installation','getting-started','customer-tests','dashboard-sign-in','dashboard-subscriptions','documentation','demo-flagship','demo-permissions','install-n8n','install-claude','install-lite'])
  assert.ok(actions.has(id),id);
console.log('Discovery audit passed for canonical pages, seven guides, offers, media and passive actions.');
for (const [,link] of full.matchAll(/\]\((https:\/\/mcphersonai\.com\/[^)\s]+)\)/g)) {
  const {pathname,hash} = new URL(link);
  if (hash && canonicalRoutes.includes(pathname)) {
    assert.ok(read(fileForRoute(pathname)).includes('id="'+hash.slice(1)+'"'), link);
  }
}
for (const file of ['index.html','observa.html']) {
  assert.ok(!read(file).includes('"@type":"Product"'),file+' must link to individual product offers');
}
assert.match(read('observa/openclaw.html'),/name="description" content="New OpenClaw setup and pairing are paused/);
assert.doesNotMatch(read('observa/customer-tests.html'),/observa-lite (test pair|pair edge).* -- --profile/);
