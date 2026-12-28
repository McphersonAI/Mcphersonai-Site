import {readFileSync} from 'node:fs';

// Read only the website's checked-in release snapshot. There is no browser override.
const source = readFileSync(new URL('../release-status.js',import.meta.url),'utf8');
export const release = JSON.parse(source.split('window.OBSERVA_STABLE_RELEASE = Object.freeze(')[1].split(');')[0]);
import {projection,validate} from './release-sync.mjs';
const reviewed=projection(release,process.env.OBSERVA_PUBLIC_INPUT,process.env.OBSERVA_PUBLIC_DIGEST);
const {npm, designPassPurchases} = release;
export const interfaces=new Map([['n8n','n8n'],['Claude Agent SDK','claude-agent'],['Claude Messages API','claude-messages'],['OpenClaw','openclaw'],['Standalone','lite']]);
export const dashboard = 'https://app.mcphersonai.com/account/signin';
export const subscriptions = 'https://app.mcphersonai.com/beta/plan';
export const ownerLinks = '<a href="'+dashboard+'">Sign in to Observa</a> · Already signed in? <a href="'+subscriptions+'">Open Subscriptions</a>';
export const names = ['Edge','Lite'];
export const enabled = product => designPassPurchases[product.toLowerCase()] === true;
export const runtimes = [
  ['Edge','n8n','n8n','1.8.0','1.9.1'],
  ['Edge','Claude Agent SDK','claude','0.6.0','0.7.0'],
  ['Edge','Claude Messages API','claude','0.6.0','0.7.0'],
  ['Edge','OpenClaw','openclaw','1.6.0'],
  ['Lite','Standalone','lite','0.5.0','0.6.2']
].map(([product,runtime,id,standardVersion,passVersion])=>({
  product,runtime,package:npm[id].name,version:npm[id].version,standardVersion,
  publishedVersion:npm[id].publishedVersion, basicSetup:id==='lite'?npm.lite.version:npm[id].basicSetup,
  passVersion,
  setup:id==='openclaw'?'paused':'supported',
  designPass:id==='openclaw'?'excluded':enabled(product)?'subject to Dashboard eligibility':'closed',
  install:id==='openclaw'?null:'https://mcphersonai.com/observa/install#'+id
}));
for(const [surface,id] of interfaces){
 const item=reviewed.get(id);
 const baseline=runtimes.find(x=>x.runtime===surface);
 if(item)validate(item,baseline);
 if(!item&&[...reviewed.values()].some(r=>r.package===baseline.package))throw Error('Missing package interface');
}
for(const id of reviewed.keys())if(![...interfaces.values()].includes(id))throw Error('Unmapped interface');
// Publication is separate from the versions selected for setup, pairing and billing.
export const litePublication = npm.lite.publishedVersion && npm.lite.publishedVersion !== npm.lite.version
  ? `Lite ${npm.lite.publishedVersion} is published. This guide uses Lite ${npm.lite.version} for standalone Basic and Lite ${runtimes.find(r=>r.product==='Lite').passVersion} for an eligible Design Pass. Publication alone does not change pairing or paid eligibility. Keep existing installations on their verified versions.`
  : '';
// Paid pins are independent of the Basic package. A later Basic release never inherits a Pass.
export function passFor(runtime, operation, version) {
  const entry = runtimes.find(r => r.runtime === runtime);
  return Boolean(entry && entry.setup === 'supported' && enabled(entry.product) &&
    entry.passVersion && entry.passVersion === version &&
    operation === (entry.product === 'Edge' ? 'set_record_reviewed' : 'invoice-status/1'));
}
export const status = names.every(enabled) ? 'Both Design Passes are available for eligible installations.' :
  names.some(enabled) ? names.map(n=>n+' Design Pass '+(enabled(n)?'is open for eligible installations.':'purchases are closed.')).join(' ') :
  'Both Design Passes are closed to new purchases.';
export const anyOpen = names.some(enabled);
const passPin = runtime => runtimes.find(r=>r.runtime===runtime).passVersion;
export const scope = {
  Edge:`Edge supports Design Pass on n8n ${passPin('n8n')}, Claude Agent SDK ${passPin('Claude Agent SDK')} and Claude Messages API ${passPin('Claude Messages API')} only. OpenClaw is excluded. The current Edge Pass is limited to eligible invoice review policies. This Pass does not unlock every Standard policy.`,
  Lite:`Lite Design Pass requires Lite ${passPin('Standalone')}. Check the supported invoice source and field mappings in the Wizard before approving a design.`
};
export const passTerms = 'Customize your protection once. Keep using it indefinitely. Preview and test your design before approval. One credit saves the complete design, including all supported settings you can combine. No subscription required. Your approved Edge policy or Lite verification schema stays with that original installation. A replacement needs another applicable Pass or eligible Standard subscription. Where offered in the Dashboard, identical restoration is free on the compatible original installation. Keep its profile and keys. Rights do not transfer to another installation.';
export const totals = 'Both Basic products are free. One eligible installation of each product costs $19.98 once for two Design Passes'+(names.every(enabled)?'':' when both are available')+' or $29.98 monthly for two Standards. Choose independently and mix plans. Each purchase is separate.';
export const handoff = 'Sign in as the owner and open Subscriptions. Choose the matching product. If there is no request, start the installed assistant on the computer you want to customize. Match the workspace and request, choose Design Pass and select your installation. Confirm $9.99 once before continuing. The Dashboard determines eligibility.';
export const requests = {
  Lite:'On your initialized Lite installation, use observa-lite design-pass. The separate observa-lite upgrade command is for Standard.',
  Edge:'On your existing n8n invoice profile use observa-edge-n8n upgrade. For Claude, run ./node_modules/.bin/observa-claude upgrade --name NAME from the installed project. Replace NAME with your configured Agent or Messages profile.'
};
export const setup = names.filter(enabled).map(n=>requests[n]).join(' ');
export const retention = {
  Edge: 'Edge Basic ordinary evidence becomes eligible for cleanup after 72 verified hours. Unresolved records can remain longer.',
  Lite: 'Lite Basic keeps up to one day of evidence, capped at 512 entries.',
  Standard: 'Standard includes seven days of ordinary local evidence on the listed Standard versions.'
};
export const plans = [
  {name:'Basic',price:0,availability:'InStock',interval:'free',terms:'Included presets for local use'},
  {name:'Design Pass',price:9.99,availability:names.every(enabled)?'InStock':anyOpen?'LimitedAvailability':'OutOfStock',interval:'once',terms:passTerms+' '+status},
  {name:'Standard',price:Number(release.monthlyPerProductInstallation),availability:release.newStandardPurchases ? 'InStock' : 'OutOfStock',interval:'monthly',terms:'Monthly per eligible product installation for ongoing supported customization'}
];
export function editions(product){
  return plans.map(plan=>{
    const pass=plan.name==='Design Pass';
    const available=pass ? enabled(product) : plan.availability === 'InStock';
    return {...plan,unit:'eligible product installation',currency:'USD',
      availability:available?'InStock':'OutOfStock',
      sales:!plan.price?'free':available?'open':'closed',
      terms:pass?'$9.99 once. '+passTerms+' '+scope[product]+' '+(available?'Dashboard eligibility required.':'Purchases closed.'):plan.terms,
      ...(available && plan.price ? {dashboard,subscriptions}: {}),
      ...(pass && available ? {start:requests[product]} : {})};
  });
}
export function installationCopy() {
  const instructions = names.filter(enabled).map(n => '<p>'+requests[n]+'</p>').join('');
  return '<h2 id="pass-setup">Design Pass · $9.99 once per eligible installation</h2><p>'+status+' '+scope.Edge+' '+scope.Lite+'</p><p>'+passTerms+'</p>'+
    (anyOpen ? instructions+'<p>Keep the terminal open. '+handoff+' If the request or price differs, stop. Preview the selected controls before approval. One save covers the complete eligible design, with no charge per operation. Confirm installation before relying on it. If interrupted, check the same installation and order before retrying. Standard allows continued changes while subscribed.</p><p>'+ownerLinks+'</p>' : '');
}
