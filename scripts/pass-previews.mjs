// Offline founder review only. Never called by the website build.
import { readFile, writeFile } from 'node:fs/promises';
import { passTerms, scope, status } from './offerings.mjs';
const css = await readFile('styles.css','utf8');
const options = ['Neither','Lite only','Edge only','Both'];
const states = options.map((label,i) => {
  const product = name => {
    const open = Boolean(i & (name === 'Lite' ? 1 : 2));
    return `<article class="card ${open?'plan-standard':''}">
    <h3>${name} Design Pass</h3><p class="plan-price">$9.99 once</p>
    <strong>${open?'Available for eligible installations in this scenario':'Purchases closed'}</strong>
    <p>${name==='Lite'?'One verification schema for a supported source on the eligible original installation.':'One policy for an eligible installation.'}</p><p>${scope[name]}</p></article>`;
  };
  return `<section class="section" id="state-${i}"><div class="wrap"><h2>${label}</h2>
    <p>${i?'Customize once. Keep using your approved design. No recurring subscription required.':'Start free. Keep the preset if it fits.'}</p>
    <div class="grid two">${product('Edge')}${product('Lite')}</div>
    <p>${passTerms}</p><p>${i===3?"Two separate eligible Pass purchases total $19.98 once.":"The two Passes would total $19.98 once if both were available."}</p><p>Basic stays free. For ongoing customization, Edge and Lite Standard are each $14.99 USD monthly per eligible installation.</p></div></section>`;
});
await writeFile('founder-review/pass-states.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Private Design Pass presentations</title><style>${css}
section{display:none} section:target,main:not(:has(section:target)) #state-0{display:block}
nav{display:flex;gap:2rem;flex-wrap:wrap}</style>
<main><div class="wrap"><p class="eyebrow">Private founder review · No checkout</p>
<h1>Design Pass scenarios</h1><p>${status} Select a presentation for review.</p>
<nav>${options.map((label,i)=>`<a href="#state-${i}">${label}</a>`).join('')}</nav></div>
${states.join('')}</main></html>`);
