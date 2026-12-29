import { guideLinks, lesson, useCaseSections } from "./guides.mjs";
import { planSection, overview } from './pricing.mjs';
import { readFileSync } from 'node:fs';

import {edgeGuides, distribution, choose} from './installation.mjs';
import {release, status, totals, installationCopy, litePublication} from './offerings.mjs';

const read = file => readFileSync(new URL('../assets/video/' + file, import.meta.url), 'utf8').trim();
const transcript = {
  flagship: read('flagship.txt'),
  permissions: read('permissions.vtt').split(/\n\n/).slice(1).map(cue => cue.split('\n').slice(1).join(' ')).join(' ')
};
const films = {
  flagship: ['Observa Flagship',1920,1080,'png','PT2M7S','Fictional n8n invoices, a separate read-only Odoo example unavailable as a retail integration, and a sample policy preview.'],
  permissions: ['What should it be allowed to do?',1080,1920,'jpg','PT23S','A demonstration of Edge Standard workflow permissions. Controls vary by integration.']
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
  return html.replace(/href="https:\/\/app\.mcphersonai\.com\/?"/g, 'href="https://app.mcphersonai.com/account/signin"')
    .replace(/\{\{published:(\w+)\}\}/g, (_,id)=>release.npm[id].publishedVersion)
    .replace('<!-- edge guides -->',edgeGuides)
    .replace('<!-- lite tasks -->',()=>choose('What do you want to verify?',[['file','File contents'],['invoice','Invoice status'],['inventory','Inventory flag']]))
    .replace(/\{\{setup:(n8n|claude)\}\}/g, (_,id)=>release.npm[id].basicSetup)
    .replaceAll('{{setup:lite}}',release.npm.lite.version)
    .replace(/<!-- distribution (\w+) -->/g, (_,id)=>distribution(id))
    .replace("<!-- guides -->", guideLinks)
    .replace("<!-- use cases -->", useCaseSections)
    .replace(/<!-- lesson (.*?) -->/, (_, route) => lesson(route))
    .replaceAll('<!-- pass status -->',status)
    .replaceAll('<!-- publication -->', litePublication ? '<p class="scope-note">'+litePublication+'</p>' : '')
    .replaceAll(/<!-- plans (Edge|Lite) -->/g, (_, product) => planSection(product))
    .replaceAll('<!-- overview -->',overview())
    .replace('<!-- combined -->',totals)
    .replace('<!-- pass setup -->',installationCopy())
    .replace('<!-- flagship -->', `<section id="demo" class="section mist" aria-labelledby="completed"><div class="wrap">
      <p class="eyebrow">Observa Flagship · 2 min 7 sec</p><h2 id="completed">One invoice, two answers</h2>
      <div class="film-row"><div><p>May the workflow mark invoice 0195 reviewed? Edge previews the decision in Shadow and enforces it in Guard. The second request, for 0228, is refused.</p>
      <p>Did the record change? Lite checks the evidence independently. Permission alone cannot tell you the outcome.</p>
      <p id="flagship-context">Fictional n8n example. The separate Odoo read is illustrative and unavailable as a retail integration. The policy preview is a demonstration.</p>
      <a href="/observa/customer-tests">Try a first test</a>
      <details><summary>What the evidence means</summary><p>AUTHORIZED != COMPLETED != VERIFIED. A matching result alone cannot establish causation.</p></details></div>
      ${player('flagship')}</div></div></section>`)
    .replace('<!-- permissions -->', `<div class="film-row portrait"><div><p class="eyebrow">Edge Standard · 23 sec · Silent</p>
      <h2 id="permissions-demo">What should it be allowed to do?</h2>
      <p>Let an assistant edit files in a chosen folder while keeping protected files out of reach. Select supported actions, review the effective permissions and approve the policy.</p>
      <p id="permissions-context">Preview your choices before saving. Controls vary by integration. Enable Guard separately on your computer.</p>
      <a href="/observa/compatibility">Check your runtime</a></div>${player('permissions')}</div>`);
}
