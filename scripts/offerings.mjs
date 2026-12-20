import {readFileSync} from 'node:fs';

// Read only the website's checked-in release snapshot. There is no browser override.
const source = readFileSync(new URL('../release-status.js',import.meta.url),'utf8');
const release = JSON.parse(source.split('window.OBSERVA_STABLE_RELEASE = Object.freeze(')[1].split(');')[0]);
const {npm, designPassPurchases} = release;
export const dashboard = 'https://app.mcphersonai.com/';
export const names = ['Edge','Lite'];
export const enabled = product => designPassPurchases[product.toLowerCase()] === true;
export const runtimes = [
  ['Edge','n8n','n8n','1.8.0'],
  ['Edge','Claude Agent SDK','claude','0.6.0'],
  ['Edge','Claude Messages API','claude','0.6.0'],
  ['Edge','OpenClaw','openclaw','1.6.0'],
  ['Lite','Standalone','lite','0.5.0']
].map(([product,runtime,id,standardVersion])=>({
  product,runtime,package:npm[id].name,version:npm[id].version,standardVersion,
  setup:id==='openclaw'?'paused':'supported',
  designPass:id==='openclaw'?'excluded':enabled(product)?'subject to Dashboard eligibility':'closed',
  install:id==='openclaw'?null:'https://mcphersonai.com/observa/install#'+id
}));
export const status = names.every(enabled) ? 'Both Design Passes are available for eligible installations.' :
  names.some(enabled) ? names.map(n=>n+' Design Pass '+(enabled(n)?'is open for eligible installations.':'purchases are closed.')).join(' ') :
  'Both Design Passes are closed to new purchases.';
export const anyOpen = names.some(enabled);
export const scope = {
  Edge:'Edge supports Design Pass on n8n 1.9.1, Claude Agent SDK 0.7.0 and Claude Messages API 0.7.0 only. OpenClaw is excluded.',
  Lite:'Lite Design Pass requires Lite 0.6.2.'
};
export const passTerms = 'Reuse one approved Edge policy or Lite verification schema on the original eligible installation without a recurring subscription. A replacement needs another applicable Pass or eligible Standard subscription. Restoration and compatibility requirements apply.';
export const totals = 'Both Basic products are free. One eligible installation of each product costs $19.98 once for two Design Passes'+(names.every(enabled)?'':' when both are available')+' or $29.98 monthly for two Standards. Choose independently and mix plans. Each purchase is separate.';
export const handoff = 'For an available Design Pass, start with the installed assistant on the machine you want to customize. Sign in as its owner, open Account → Subscriptions, match the product and installation request and check the price before confirming. The Dashboard determines eligibility.';
export const requests = {
  Lite:'On your initialized Lite installation, use observa-lite design-pass. The separate observa-lite upgrade command is for Standard.',
  Edge:'On n8n use observa-edge-n8n upgrade. For Claude, run ./node_modules/.bin/observa-claude upgrade --name NAME from the installed project. Replace NAME with your configured Agent or Messages profile.'
};
export const setup = names.filter(enabled).map(n=>requests[n]).join(' ');
export const plans = [
  {name:'Basic',price:0,availability:'InStock',interval:'free',terms:'Included presets for local use'},
  {name:'Design Pass',price:9.99,availability:names.every(enabled)?'InStock':anyOpen?'LimitedAvailability':'OutOfStock',interval:'once',terms:passTerms+' '+status},
  {name:'Standard',price:14.99,availability:'InStock',interval:'monthly',terms:'Monthly per eligible product installation for ongoing supported customization'}
];
export function editions(product){
  return plans.map(plan=>{
    const pass=plan.name==='Design Pass';
    const available=!pass||enabled(product);
    return {...plan,unit:'eligible product installation',currency:'USD',
      availability:available?'InStock':'OutOfStock',
      sales:!plan.price?'free':available?'open':'closed',
      terms:pass?'$9.99 once. '+passTerms+' '+scope[product]+' '+(available?'Dashboard eligibility required.':'Purchases closed.'):plan.terms,
      ...(available && plan.price ? {dashboard}: {}),
      ...(pass && available ? {start:requests[product]} : {})};
  });
}
export function offerCopy(product) {
  const selected=product?[product]:names;
  const open=selected.filter(enabled);
  const label=product?product+' Design Pass · $9.99 once. ':'';
  const sales=product?(enabled(product)?'Available for eligible installations.':'Purchases are closed.'):status;
  const action=open.length ? '<p><a href="/observa/install#pass-setup">Start on your installation</a></p><p><a href="'+dashboard+'">Check '+open.join(' and ')+' eligibility in the Dashboard</a></p>':'';
  const detail = selected.map(n=>scope[n]).join(' ');
  return '<strong>'+label+'Customize once.</strong> '+sales+' '+passTerms+
    '</p><details><summary>Eligible installations and next steps</summary><p>'+detail+
    (open.length?'</p><p>'+handoff:'')+'</p></details>'+action;
}

export function installationCopy() {
  const instructions = names.filter(enabled).map(n => '<p>'+requests[n]+'</p>').join('');
  return '<h2 id="pass-setup">Design Pass · $9.99 once per eligible installation</h2><p>'+status+' '+scope.Edge+' '+scope.Lite+'</p><p>'+passTerms+'</p>'+
    (anyOpen ? instructions+'<p>Keep the terminal open. '+handoff+' Choose Design Pass for the one-time price. If the request or price differs, stop and check your installation. <a href="'+dashboard+'">Customer Dashboard</a></p>' : '');
}
