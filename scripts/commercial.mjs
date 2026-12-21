import { guideLinks, lesson } from "./guides.mjs";
import { readFileSync } from 'node:fs';

import {status, anyOpen, offerCopy, totals, installationCopy} from './offerings.mjs';

const read = file => readFileSync(new URL('../assets/video/' + file, import.meta.url), 'utf8').trim();
const transcript = {
  flagship: read('flagship.txt'),
  permissions: read('permissions.vtt').split(/\n\n/).slice(1).map(cue => cue.split('\n').slice(1).join(' ')).join(' ')
};
const films = {
  flagship: ['Observa Flagship',1920,1080,'png','PT2M7S','Fictional n8n invoices, a separate read-only Odoo example unavailable as a retail integration, and a staging policy preview.'],
  permissions: ['What should it be allowed to do?',1080,1920,'jpg','PT23S','Edge Standard permissions in staging. No Design Pass purchase or production fulfillment.']
};
export const videos = Object.entries(films).map(([id,[name,width,height,ext,duration,description]]) => ({
  // Both website cuts first published with the R36 commercial release.
  '@type':'VideoObject',uploadDate:'2026-12-19','@id':'https://mcphersonai.com/assets/video/'+id+'.mp4#video',name,description,duration,width,height,transcript:transcript[id],
  thumbnailUrl:'https://mcphersonai.com/assets/video/'+id+'.'+ext,
  contentUrl:'https://mcphersonai.com/assets/video/'+id+'.mp4'
}));

function player(id) {
  const [name,w,h,ext] = films[id];
  const path = '/assets/video/' + id;
  return `<figure class="film ${id}">
    <video data-cta="demo-${id}" controls playsinline preload="none" width="${w}" height="${h}" poster="${path}.${ext}" aria-label="${name}" aria-describedby="${id}-context">
      <source src="${path}.mp4" type="video/mp4">
      <track kind="captions" src="${path}.vtt" srclang="en" label="English">
      <a href="${path}.mp4">Open ${name}</a>
    </video>
    <figcaption><a href="${path}.mp4">Open MP4</a> · <a href="${path}.vtt">English captions</a></figcaption>
    <details id="${id}-transcript"><summary>Read the transcript</summary>
      ${transcript[id].split(/\n\n/).map(p => '<p>'+p+'</p>').join('')}
    </details></figure>`;
}

export function commercial(html) {
  const product = html.includes('id="plans">Edge plans') ? 'Edge' : html.includes('id="plans">Lite plans') ? 'Lite' : null;
  return html.replace(/href="https:\/\/app\.mcphersonai\.com\/?"/g, 'href="https://app.mcphersonai.com/account/signin"')
    .replace("<!-- guides -->", guideLinks)
    .replace(/<!-- lesson (.*?) -->/, (_, route) => lesson(route))
    .replaceAll('<!-- pass status -->',status)
    .replace('<!-- pass terms -->',offerCopy(product))
    .replace('<!-- combined -->',totals)
    .replace('<!-- pass setup -->',installationCopy())
    .replace('class="card pass-plan"',anyOpen?'class="card pass-plan plan-standard"':'class="card pass-plan"')
    .replace('class="card standard-plan"',anyOpen?'class="card standard-plan"':'class="card standard-plan plan-standard"')
    .replace('<!-- flagship -->', `<section id="demo" class="section mist" aria-labelledby="completed"><div class="wrap">
      <p class="eyebrow">Observa Flagship · 2 min 7 sec</p><h2 id="completed">One invoice, two answers</h2>
      <div class="film-row"><div><p>May the workflow mark invoice 0195 reviewed? Edge previews the decision in Shadow and enforces it in Guard. The second request, for 0228, is refused.</p>
      <p>Did the record change? Lite checks the evidence independently. Permission alone cannot tell you the outcome.</p>
      <p id="flagship-context">Fictional n8n lab. Basic supports enrolled invoice review. The separate Odoo read is an example only, unavailable as a retail integration and unnecessary for Lite. The Standard policy preview uses staging.</p>
      <a href="/observa/customer-tests">Try a first test</a>
      <details><summary>What the evidence means</summary><p>AUTHORIZED != COMPLETED != VERIFIED. A matching result alone cannot establish causation.</p></details></div>
      ${player('flagship')}</div></div></section>`)
    .replace('<!-- permissions -->', `<div class="film-row portrait"><div><p class="eyebrow">Edge Standard · 23 sec · Silent</p>
      <h2 id="permissions-demo">What should it be allowed to do?</h2>
      <p>Let an assistant edit files in a chosen folder while keeping protected files out of reach. Select supported actions, review the effective permissions and approve the policy.</p>
      <p id="permissions-context">This staging recording shows Workflow Permissions Manager. Available controls vary by runtime. It shows no Design Pass transaction. You enable Guard separately on your installation.</p>
      <a href="/observa/compatibility">Check your runtime</a></div>${player('permissions')}</div>`);
}
