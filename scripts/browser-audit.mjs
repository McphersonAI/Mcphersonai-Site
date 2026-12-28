import { mkdir, writeFile } from 'node:fs/promises';
import { canonicalRoutes, historicalRoutes, legacyRoutes, primaryLinks, footerLinks } from './site-contract.mjs';
const args=Object.fromEntries(process.argv.slice(2).flatMap((v,i,a)=>v.startsWith('--')?[[v.slice(2),a[i+1]]]:[]));
const base=args['base-url']||'http://127.0.0.1:4173';
const debug='http://127.0.0.1:'+(args['debug-port']||9223);
const screenshots=args.screenshots;
if(screenshots) await mkdir(screenshots,{recursive:true});
const routes=[...canonicalRoutes,...historicalRoutes,'/this-route-does-not-exist'];
const widths=[320,390,768,1440];
const errors=[];
let inspections=0, navigationClicks=0;
const target=await (await fetch(debug+'/json/new?about:blank',{method:'PUT'})).json();
const socket=new WebSocket(target.webSocketDebuggerUrl);
await new Promise((ok,no)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',no,{once:true});});
let nextId=1, activeRoute='', requestCount=0;
const pending=new Map();
socket.addEventListener('message',event=>{
 const m=JSON.parse(event.data);
 if(m.id){const p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.no(new Error(m.error.message)):p.ok(m.result);}return;}
 if(m.method==='Runtime.exceptionThrown') errors.push(`${activeRoute}: JS exception ${m.params.exceptionDetails.text}`);
 if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error') errors.push(`${activeRoute}: console error`);
 if(m.method==='Network.requestWillBeSent') requestCount++;
 if(m.method==='Network.loadingFailed'&&m.params.errorText!=='net::ERR_ABORTED') errors.push(`${activeRoute}: resource load ${m.params.errorText}`);
 if(m.method==='Network.responseReceived'&&m.params.response.status>=400&&!m.params.response.url.endsWith('/this-route-does-not-exist')) errors.push(`${activeRoute}: HTTP ${m.params.response.status} ${m.params.response.url}`);
});
function send(method,params={}){return new Promise((ok,no)=>{const id=nextId++;const timer=setTimeout(()=>{pending.delete(id);no(new Error('CDP timeout: '+method));},20000);pending.set(id,{ok,no,timer});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(activeRoute+' '+(r.exceptionDetails.exception?.description || r.exceptionDetails.text));return r.result.value;}
const pause=ms=>new Promise(ok=>setTimeout(ok,ms));
async function ready(path){
 for(let i=0;i<80;i++){
  try{if(await evaluate(`document.readyState==='complete' && location.pathname===${JSON.stringify(path)}`)) {await evaluate('document.fonts.ready');await pause(35);return;}}catch{}
  await pause(50);
 }
 throw new Error('Navigation did not settle: '+path);
}
async function navigate(route){activeRoute=route;await send('Page.navigate',{url:base+route});await ready(new URL(base+route).pathname);}
const check=(yes,message)=>{if(!yes)errors.push(activeRoute+': '+message);};
await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
try{
 for(const width of widths){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
  for(const route of routes){
   await navigate(route); inspections++;
   const state=await evaluate(`(()=>{
     const links=selector=>[...document.querySelectorAll(selector+' a')].map(a=>[a.getAttribute('href'),a.textContent.trim()]);
     const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
     return {overflow:document.documentElement.scrollWidth>innerWidth+1,h1:document.querySelectorAll('h1').length,
       primary:links('#primary-nav'),footer:links('.launch-footer'),
       emptyLinks:[...document.querySelectorAll('a')].filter(a=>!a.textContent.trim()&&!a.getAttribute('aria-label')&&!a.querySelector('img[alt]')).length,
       brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length,
       controls:[...document.querySelectorAll('input,select,textarea')].filter(e=>visible(e)&&!e.labels?.length&&!e.getAttribute('aria-label')).length,
       menu:document.querySelector('[data-nav-toggle]')&&getComputedStyle(document.querySelector('[data-nav-toggle]')).display!=='none',
       navVisible:visible(document.querySelector('#primary-nav')),
       badCtas:[...document.querySelectorAll('.btn,.nav-cta')].filter(e=>visible(e)&&e.getBoundingClientRect().width>innerWidth).length,
       horizontal:[...document.querySelectorAll('pre,.card,figure,fieldset')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length,
       focusStyle:getComputedStyle(document.querySelector('.skip-link')).outlineStyle
     };
   })()`);
   check(!state.overflow,`${width}px horizontal overflow`);
   check(state.h1===1,`${width}px H1 count`);
   check(JSON.stringify(state.primary)===JSON.stringify(primaryLinks),'rendered primary navigation');
   check(JSON.stringify(state.footer)===JSON.stringify(footerLinks),'rendered footer');
   check(!state.emptyLinks&&!state.brokenImages&&!state.controls&&!state.badCtas&&!state.horizontal,`${width}px labels/images/CTA layout ${JSON.stringify(state)}`);
   const contrast = await evaluate(`(()=>{
     const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
     const cache=new Map();
     function rgba(value){
       if(!cache.has(value)){
         ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);
         cache.set(value,[...ctx.getImageData(0,0,1,1).data]);
       }
       return cache.get(value);
     }
     function over(color,background){
       const alpha=color[3]/255;
       return background.map((value,i)=>alpha*color[i]+(1-alpha)*value);
     }
     const luminance=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
     const failures=[];
     for(const el of document.querySelectorAll('p,h1,h2,h3,a,label,legend,figcaption,dt,dd,button,li')){
       if(!el.getClientRects().length||!el.textContent.trim()||getComputedStyle(el).visibility==='hidden')continue;
       const style=getComputedStyle(el), layers=[];
       for(let node=el;node;node=node.parentElement){
         const color=rgba(getComputedStyle(node).backgroundColor);
         if(color[3])layers.push(color);
         if(color[3]===255)break;
       }
       const bg=layers.reverse().reduce((base,color)=>over(color,base),[255,255,255]);
       const fg=over(rgba(style.color),bg),f=luminance(fg),b=luminance(bg),ratio=(Math.max(f,b)+.05)/(Math.min(f,b)+.05);
       const large=parseFloat(style.fontSize)>=24||(parseFloat(style.fontSize)>=18.66&&parseInt(style.fontWeight)>=700);
       if(ratio<(large?3:4.5)-.02)failures.push(el.tagName+': '+el.textContent.trim().slice(0,45)+' '+ratio.toFixed(2));
     }
     return failures;
   })()`);
   check(!contrast.length,`${width}px contrast: ${contrast.join('; ')}`);
   if(state.menu){
    check(!state.navVisible,'mobile navigation initially hidden');
    await evaluate(`document.querySelector('[data-nav-toggle]').focus()`);
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    check(await evaluate(`document.querySelector('[data-nav-toggle]').getAttribute('aria-expanded')==='true'&&document.querySelector('#primary-nav').getClientRects().length>0`),'keyboard menu open');
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    check(await evaluate(`document.querySelector('[data-nav-toggle]').getAttribute('aria-expanded')==='false'&&document.activeElement.matches('[data-nav-toggle]')`),'Escape closes menu and restores focus');
   }
   // Actual tab/Enter operation verifies that the skip link transfers focus.
   await evaluate(`document.activeElement.blur(); window.scrollTo(0,0); document.querySelector('.skip-link').focus()`);
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
   check(await evaluate(`document.activeElement.id==='main'`),'skip link focus transfer');
   if(screenshots&&[390,1440].includes(width)&&(!args.commercial||['/','/observa','/observa/edge','/observa/lite','/getting-started','/pricing','/developers','/use-cases','/observa/support','/engineering-journal','/engineering-journal/self-service-ai-governance-wizard'].includes(route))){
    await evaluate('document.activeElement.blur(); window.scrollTo(0,0)');
    await pause(await evaluate('document.querySelector("video") !== null') ? 1800 : 50);
    const metrics=await send('Page.getLayoutMetrics');
    const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(metrics.cssContentSize.height),scale:1}});
    await writeFile(`${screenshots}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${width}.png`,Buffer.from(image.data,'base64'));
   }
  }
  console.log(`Browser layout/keyboard checks: ${width}px, ${routes.length} pages.`);
 }
 // Follow each header link from the homepage, every primary section and the Edge Basic page.
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 const localPrimaryLinks = primaryLinks.filter(([href]) => href.startsWith('/'));
 const entryRoutes=['/',...localPrimaryLinks.map(([route])=>route),'/observa/edge-basic'];
 for(const route of entryRoutes){
  for(const [destination] of localPrimaryLinks){
   await navigate(route);
   await evaluate(`document.querySelector('#primary-nav a[href="${destination}"]').click()`);
   await ready(destination);navigationClicks++;
  }
 }
 // Follow the release entry points using their visible page links.
 for(const [origin,destination] of [
  ['/observa','/getting-started'],
  ['/observa','/observa/edge'],
  ['/observa','/observa/lite'],
  ['/observa/edge','/observa/openclaw'],
  ['/observa/edge','/observa/n8n'],
  ['/observa/edge','/observa/claude'],
  ['/evidence','/engineering-journal'],
  ['/docs','/observa/install'],
  ['/docs','/observa/customer-tests']
 ]){
  await navigate(origin);
  const followed=await evaluate(`(()=>{const link=document.querySelector('main a[href="${destination}"]');if(!link)return false;link.click();return true;})()`);
  check(followed,'missing release journey link to '+destination);
  if(followed){await ready(destination);navigationClicks++;}
 }
 // Test native controls and real same-origin assets without preloading either movie.
 for (const width of [390,768,1440]) {
   await send('Emulation.setDeviceMetricsOverride',{width,height:880,deviceScaleFactor:1,mobile:width===390});
   await navigate('/');
   for (const id of ['flagship','permissions']) {
     const result = await evaluate(`(async () => {
       const v = document.querySelector('.${id} video');
       const disclosure = v.closest('details');
       if (disclosure && !disclosure.open) disclosure.querySelector('summary').click();
       const lazy = v.readyState === 0 && v.paused && !v.autoplay && v.preload === 'none';
       v.focus();
       const keyboard = document.activeElement === v && v.controls && v.playsInline;
       v.muted = true;
       v.textTracks[0].mode = 'showing';
       await v.play();
       await new Promise(resolve => setTimeout(resolve, 550));
       v.pause();
       const played = v.currentTime > 0;
       const size = Math.abs(v.clientWidth / v.clientHeight - v.videoWidth / v.videoHeight) < .02;
       v.currentTime = v.duration - 1;
       await new Promise(resolve => setTimeout(resolve, 400));
       return {lazy,keyboard,played,size,seek:v.currentTime > v.duration-2 && !v.seeking,
         captions:v.textTracks[0].cues?.length,transcript:!!v.closest('figure').querySelector('details p')};
     })()`);
     check(Object.values(result).every(Boolean) && result.captions === (id==='flagship'?48:6),
       id+' '+width+' playback '+JSON.stringify(result));
   }
 }
 // Old routes preserve query strings and lead to the intended final page.
 for(const [from,to] of legacyRoutes){
  activeRoute=from;
  await send('Page.navigate',{url:base+from+'?ref=browser-audit'});await ready(to);
  check(await evaluate(`location.search==='?ref=browser-audit'`),'legacy query lost');
 }
 activeRoute='legacy contact campaign';
 await send('Page.navigate',{url:base+'/contact?utm_campaign=governance-v6-shadow-beta&ref=compat#governance-setup'});await ready('/getting-started');
 check(await evaluate(`location.hash==='#access'&&location.search.includes('ref=compat')&&document.querySelector('#access').checkVisibility()`),'legacy campaign technical destination');
 // Paused program has no active application form, with a contact path.
 await navigate('/founding');
 check(await evaluate(`!document.querySelector('[data-founding-application]') && document.body.textContent.includes('New Founding Pilot applications are temporarily paused while current candidates are reviewed.') && !!document.querySelector('main a[href="/contact"]')`),'paused application and contact path');
 // No-JS is a working read-only website; the form never transmits by fallback.
 await send('Emulation.setScriptExecutionDisabled',{value:true});
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 for(const route of [...entryRoutes,'/founding']){
  await navigate(route);
  check(await evaluate(`document.querySelector('#primary-nav').getClientRects().length>0&&!document.querySelector('[data-nav-toggle]').checkVisibility()&&document.documentElement.scrollWidth<=innerWidth+1`),'no-JS navigation/layout');
  if(route==='/founding')check(await evaluate(`!document.querySelector('[data-founding-application]')`),'no-JS application remains paused');
 }

 // Old human URLs retain campaign queries and land on the same visible bookmarks.
 for (const [alias, fragment] of [
  ['/observa/community', 'feedback'],
  ['/observa/community/', 'n8n-demo'],
  ['/observa/community.html', 'tree-paired-result-n8n']
 ]) {
  activeRoute = alias;
  await send('Page.navigate',{url:base+alias+'?ref=old-tree#'+fragment});
  await ready('/getting-started');
  check(await evaluate(`location.hash==='#${fragment}' && location.search==='?ref=old-tree'
    && document.getElementById('${fragment}').checkVisibility()`), 'old Community Tree query and fragment on canonical page');
 }
 for (const id of ['upgrade', 'dashboard-wizard', 'edge-basic', 'access', 'n8n-observation']) {
  await navigate('/getting-started#' + id);
  check(await evaluate(`location.hash==='#${id}' && document.getElementById('${id}').closest('details').open
    && document.getElementById('${id}').checkVisibility()`), 'saved setup reference opens with scripts disabled: '+id);
 }

 // Fragment choices must disclose one panel and transfer focus with scripts disabled.
 await navigate('/getting-started');
 const treeSteps = [
  ['objective', 'paired-runtime'], ['paired-runtime', 'paired-n8n'],
  ['paired-n8n', 'paired-source-n8n'], ['paired-source-n8n', 'paired-result-n8n']
 ];
 for (const [from, to] of treeSteps) {
  const selector = `#tree-${from} a[href="#tree-${to}"]`;
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  check(await evaluate(`location.hash==='#tree-${to}' && document.activeElement.id==='tree-${to}'
    && [...document.querySelectorAll('.tree-panel')].filter(panel=>panel.getClientRects().length).length===1
    && document.documentElement.scrollWidth<=innerWidth+1`), 'no-JS keyboard choice: '+to);
 }
 const enter = async () => {
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 };
 await evaluate(`document.querySelector('#tree-paired-result-n8n [data-tree-back]').focus()`);
 await enter();
 check(await evaluate(`location.hash==='#tree-paired-source-n8n' && document.activeElement.id==='tree-paired-source-n8n'`),
   'no-JS Back returns to the prior step');
 for (const [id, install] of [
  ['paired-result-claude-agent', '/observa/install#claude-invoice'], ['lite-result-inventory', '/observa/install?task=inventory#lite'],
  ['edge-result-n8n', '/observa/install#n8n-invoice']
 ]) {
  await navigate('/getting-started#tree-' + id);
  const panel = '#tree-' + id;
  const installSelector = `${panel} a[href="${install}"]`;
  check(await evaluate(`document.querySelector('${panel} .tree-confirm > summary').checkVisibility()
    && !document.querySelector('${panel} .tree-checklist').checkVisibility()
    && !document.querySelector('${installSelector}').checkVisibility()`), 'direct result discloses neither technical details nor install actions: '+id);
  await evaluate(`document.querySelector('${panel} .tree-confirm > summary').focus()`);
  await enter();
  check(await evaluate(`document.querySelector('${panel} .tree-checklist').checkVisibility()
    && !document.querySelector('${installSelector}').checkVisibility()`), 'reading compatibility does not confirm it: '+id);
  await evaluate(`document.querySelector('${panel} .tree-attest input').focus()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
  check(await evaluate(`document.querySelector('${installSelector}').checkVisibility()
    && document.querySelector('${panel} .tree-action a[href="${id==='lite-result-inventory'?'/observa/install#lite-inventory':'/observa/customer-tests#test-one-installation'}"]').checkVisibility()
    && document.documentElement.scrollWidth<=innerWidth+1`), 'keyboard confirmation reveals primary install and test actions: '+id);
  if (id === 'paired-result-claude-agent') {
   check(await evaluate(`document.querySelector('${panel} a[href="/observa/customer-tests#reciprocal"]').checkVisibility()`), 'paired path exposes reciprocal tests');
  }
 }
 check(await evaluate(`document.querySelector('[data-feedback-form] button').disabled
   && document.querySelector('[data-feedback-endpoint]').checkVisibility()
   && !document.querySelector('.community-tree video, .community-tree iframe')`),
   'no-JS feedback links to the hosted form and does not submit from the website');

 await navigate('/getting-started#tree-lite-result-inventory');
 for (const [from, selector, to] of [
  ['lite-result-inventory', '[data-tree-back]', 'lite-source-ready-inventory'],
  ['lite-source-ready-inventory', '[data-tree-back]', 'lite-host-inventory'],
  ['lite-host-inventory', '[data-tree-back]', 'lite-source'],
  ['lite-source', 'a[href="#tree-lite-host-local"]', 'lite-host-local'],
  ['lite-host-local', 'a[href="#tree-lite-source-ready-local"]', 'lite-source-ready-local'],
  ['lite-source-ready-local', 'a[href="#tree-lite-result-local"]', 'lite-result-local']
 ]) {
  await evaluate(`document.querySelector(${JSON.stringify('#tree-' + from + ' ' + selector)}).focus()`);
  await enter();
  check(await evaluate(`location.hash==='#tree-${to}'`), 'no-JS Lite source change: '+to);
 }
 check(await evaluate(`!document.querySelector('#tree-lite-result-local .tree-attest input').checked
   && !document.querySelector('#tree-lite-result-local a[href="/observa/install#lite"]').checkVisibility()`),
   'confirmation for Inventory does not carry over to Local file or invoice');
 await send('Emulation.setScriptExecutionDisabled',{value:false});
 await navigate('/getting-started');
 check(await evaluate(`(() => {
   const filter = (name, value) => {
     const field = document.querySelector('#capabilities select[name="' + name + '"]');
     field.value = value;
     field.dispatchEvent(new Event('change', {bubbles:true}));
   };
   const results = () => [...document.querySelectorAll('#capabilities details:not([hidden])')];
   const names = [...document.querySelectorAll('#capabilities select')].map(field => field.name);
   if (names.join(',') !== 'need,runtime,product,plan' || results().length !== 47) return false;
   filter('runtime','OpenClaw');
   if (results().length !== 10 || !results().every(row => row.querySelector('summary').textContent.includes('Paused'))) return false;
   filter('product','Edge');
   filter('plan','Basic');
   filter('need','Supported command restrictions');
   const matches = results();
   return matches.length === 1 && matches[0].dataset.runtime === 'OpenClaw';
 })()`), 'Explorer filters preserve the OpenClaw pause');
 await navigate('/getting-started');
 for (const [from, to] of [
  ['objective', 'edge-runtime'], ['edge-runtime', 'edge-openclaw'], ['edge-openclaw', 'outside-live-messaging']
 ]) {
  await evaluate(`document.querySelector('#tree-${from} a[href="#tree-${to}"]').click()`);
  await pause(60);
 }
 check(await evaluate(`document.querySelector('#tree-outside-live-messaging [data-tree-back]').hash==='#tree-edge-openclaw'
    && !document.querySelector('#tree-outside-live-messaging .tree-actions')`), 'live messaging exits without an install recommendation');
 await evaluate(`document.querySelector('#tree-outside-live-messaging [data-tree-back]').focus()`);
 await enter();
 await pause(100);
 check(await evaluate(`location.hash==='#tree-edge-openclaw' && document.activeElement.id==='tree-edge-openclaw'`),
   'Back returns to the chosen runtime from a shared outcome');
 for(const id of ['edge-result-openclaw','paired-result-openclaw']){
  await navigate('/getting-started#tree-'+id);
  check(await evaluate("document.querySelector('#tree-"+id+" a[href*=openclaw-notice]').checkVisibility() && !document.querySelector('#tree-"+id+" .tree-confirm')"),'OpenClaw notice '+id);
 }
 await navigate('/getting-started#tree-edge-result-n8n');
 await evaluate(`document.querySelector('#tree-edge-result-n8n summary').click();
   document.querySelector('#tree-edge-result-n8n input').click()`);
 await evaluate(`document.querySelector('#tree-edge-result-n8n [data-tree-back]').click()`);
 await pause(60);
 await evaluate(`document.querySelector('#tree-edge-n8n a[href="#tree-edge-result-n8n"]').click()`);
 await pause(60);
 check(await evaluate(`location.hash==='#tree-edge-result-n8n'
   && !document.querySelector('#tree-edge-result-n8n input').checked`),
   'return to a prior setup requires a new confirmation with JavaScript');
 // Follow the actual gated links into the existing install and test documents.
 for (const [href, path, fragment] of [
  ['/observa/install#claude-invoice', '/observa/install', '#claude-invoice'],
  ['/observa/customer-tests#reciprocal', '/observa/customer-tests', '#reciprocal']
 ]) {
  await navigate('/getting-started#tree-paired-result-claude-agent');
  await evaluate(`(() => {
   const disclosure = document.querySelector('#tree-paired-result-claude-agent .tree-confirm');
   const confirmation = disclosure.querySelector('input');
   if (!disclosure.open) disclosure.querySelector('summary').click();
   if (!confirmation.checked) confirmation.click();
  })()`);
  const available = await evaluate(`(() => {
    const action = document.querySelector('#tree-paired-result-claude-agent a[href="${href}"]');
    if (!action.checkVisibility()) return false;
    action.click();
    return true;
  })()`);
  check(available, 'paired outcome reveals ' + href);
  if (available) {
   await ready(path);
   check(await evaluate(`location.hash===${JSON.stringify(fragment)} && document.querySelector('${fragment}').checkVisibility()`),
     'paired outcome reaches unchanged documentation: '+href);
  }
 }
 // Follow goal-first routes, gates and the local documentation filter.
 for (const width of [390,768,1440]) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
  await navigate('/engineering-journal');
  check(await evaluate(`(()=>{
    const select=document.querySelector('#subject');
    const visible=()=>[...document.querySelectorAll('.journal-entries article')].filter(a=>a.checkVisibility());
    const total=visible().length;
    if (!select.checkVisibility() || !total) return false;
    for (const option of select.options) {
      select.value=option.value;
      select.dispatchEvent(new Event('change'));
      if (!visible().length || document.documentElement.scrollWidth>innerWidth+1 ||
          (option.value && !visible().every(a=>a.dataset.subject.split(' ').includes(option.value)))) return false;
    }
    select.value='self-service';
    select.dispatchEvent(new Event('change'));
    const link=document.querySelector('a[href="/engineering-journal/self-service-ai-governance-wizard"]');
    if(!link?.checkVisibility())return false;
    link.focus();
    return document.activeElement===link;
  })()`),width+'px Journal subject filters');
  await enter();
  await ready('/engineering-journal/self-service-ai-governance-wizard');
  check(await evaluate(`document.querySelector('article [rel=author]').checkVisibility() &&
    document.querySelector('article a[href="/pricing"]').checkVisibility() &&
    document.querySelector('article a[href="/getting-started"]').checkVisibility()`), width+'px article byline and public next steps');
  navigationClicks++;
  await navigate('/developers');
  check(await evaluate(`(()=>{
    const field=document.querySelector('#topic');
    const search=value=>{field.value=value;field.dispatchEvent(new Event('input'));};
    search('claude');
    const entries=[...document.querySelectorAll('[data-topic] li')].filter(n=>n.checkVisibility());
    if(entries.length!==4 || entries.some(li=>!li.textContent.includes('Claude') || li.querySelectorAll('a').length!==1))return false;
    if(!['/observa/install#claude-agent','/observa/install#claude-messages','/observa/claude#protection','/observa/claude#practice'].every(href=>entries.some(li=>li.querySelector('a').getAttribute('href')===href)))return false;
    search('unknown-guide-example');
    if(!document.querySelector('[data-filter] [role=status]').textContent.startsWith('No results'))return false;
    document.querySelector('.directory-tools a[href="#archive"]').click();
    return !field.value && document.querySelector('#archive').checkVisibility()
      && document.documentElement.scrollWidth<=innerWidth+1;
  })()`),width+'px local Developer Center filter, reset and archive');
  await navigate('/pricing');
  check(await evaluate(`(()=>{
    const block=document.querySelector('[data-plans="Edge"]');
    const table=document.querySelector('.plan-comparison');
    return (innerWidth<760 || table.scrollWidth<=table.clientWidth+1) &&
      block.querySelectorAll('[data-preview]').length===2 &&
      !document.querySelector('[data-plans="Lite"] [data-preview], [data-preview] a, [data-preview] button') &&
      [...block.querySelectorAll('article')].every(a=>a.checkVisibility() && a.getBoundingClientRect().right<=innerWidth+1) &&
      block.querySelector('[data-cta="edge-standard"]').href==='https://app.mcphersonai.com/account/signin';
  })()`),width+'px Edge planned rows, Lite exclusion and owner destination');
  await navigate('/getting-started');
  check(await evaluate(`(()=>{
    const choose=(name,value)=>{
      const field=document.querySelector('#capabilities [name="'+name+'"]');
      field.value=value;
      field.dispatchEvent(new Event('change',{bubbles:true}));
      return [...document.querySelectorAll('#capabilities .matches details:not([hidden])')];
    };
    const pass=choose('plan','Design Pass');
    if(pass.length!==4 || !pass.every(r=>/invoice/i.test(r.innerText))) return false;
    const lite=choose('product','Lite');
    if(lite.length!==1 || lite[0].innerText.includes('file or invoice'))return false;
    lite[0].open=true;
    if(!lite[0].querySelector('a[href="/observa/install#lite-invoice"]')?.checkVisibility() ||
        lite[0].querySelector('a[href="/observa/install#lite-sources"]')?.checkVisibility())return false;
    lite[0].open=false;
    choose('product','Edge');
    if(choose('runtime','OpenClaw').length) return false;
    choose('runtime','n8n');
    if(choose('need','File and workspace permissions').length) return false;
    if(choose('plan','Standard').length!==0)return false;
    if(choose('need','Business workflows').length!==1)return false;
    choose('runtime','');
    const liteStandard=choose('product','Lite');
    return liteStandard.length===1 && liteStandard[0].innerText.includes('Invoice field mapping')
       && !liteStandard[0].innerText.includes('file or invoice');
  })()`),width+'px Design Pass and Standard operation filters');
  for(const path of [
    ['edge-runtime','edge-n8n','design-n8n'],
    ['edge-runtime','edge-claude-agent','route-2-2'],
    ['edge-runtime','edge-claude-messages','route-9-3'],
    ['verify-runtime','verify-task','verify-file'],
    ['verify-runtime','verify-task','design-lite']
  ]){
    await navigate('/getting-started#tree-objective');
    let from='objective';
    for(const to of path){
      const clicked=await evaluate(`(()=>{
        const a=document.querySelector('#tree-${from} a[href="#tree-${to}"]');
        if(!a?.checkVisibility())return false;
        a.focus();return true;
      })()`);
      check(clicked,width+'px visible guide step '+from+' to '+to);
      if(!clicked)break;
      await enter();
      await pause(65);
      check(await evaluate(`document.activeElement.id==='tree-${to}' &&
        document.documentElement.scrollWidth<=innerWidth+1`),width+'px guide focus and width '+to);
      from=to;
    }
    check(await evaluate(`(()=>{
      const result=document.querySelector('.tree-panel:target');
      const disclosure=result?.querySelector('.tree-confirm');
      if(!disclosure || !result.querySelector('.test-note') || disclosure.open)return false;
      disclosure.querySelector('summary').click();
      const action=disclosure.querySelector('.tree-action a');
      if(action.checkVisibility())return false;
      disclosure.querySelector('input').click();
      return action.checkVisibility() && action.pathname==='/observa/install' &&
        document.documentElement.scrollWidth<=innerWidth+1;
    })()`),width+'px install gate '+from);
  }
 }

 await navigate('/observa/install');
 check(await evaluate(`(async()=>{
   const blocks=[...document.querySelectorAll('.command-block')];
   const labels=blocks.map(el=>el.querySelector('button').getAttribute('aria-label'));
   if(blocks.length<7 || new Set(labels).size!==blocks.length || labels.some(label=>!label))return false;
   let copied;
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{copied=value}}, configurable:true});
   for(const el of blocks) {
     copied=null;
     el.querySelector('button').click();
     await Promise.resolve();
     if(copied!==el.querySelector('pre').textContent || el.querySelector('[role=status]').textContent!=='Copied')return false;
   }
   return true;
 })()`),'distinct copy controls reproduce visible install steps without executing them');

 // Test browser behavior against a disposable response fixture. Never post to the live queue.
 await navigate('/getting-started#feedback');
 const receipt = '981659bb-5397-4aa6-8e1e-55ec2d3db956';
 await evaluate(`(() => {
   const form = document.querySelector('[data-feedback-form]');
   form.elements.kind.value = 'Bug report';
   form.elements.product.value = 'lite';
   form.elements.message.value = 'Synthetic website feedback for browser qualification';
   window.feedbackCalls = [];
   window.fetch = async (url, options) => {
     window.feedbackCalls.push({url, body: String(options.body), credentials: options.credentials, redirect: options.redirect});
     const first = window.feedbackCalls.length === 1;
     return new Response(JSON.stringify(first ? {error: 'unavailable'} : {received: true, reference: '${receipt}'}),
       {status: first ? 503 : 201, headers: {'content-type': 'application/json'}});
   };
   form.requestSubmit();
   form.requestSubmit();
 })()`);
 check(await evaluate(`window.feedbackCalls.length===1
   && document.querySelector('[data-feedback-form] textarea').value.startsWith('Synthetic')
   && document.querySelector('[data-feedback-status]').dataset.state==='error'`), 'feedback retains draft on failure and blocks a second in-flight submission');
 await evaluate(`document.querySelector('[data-feedback-form]').requestSubmit()`);
 check(await evaluate(`(() => {
   const [first, retry] = window.feedbackCalls;
   const fields = new URLSearchParams(retry.body);
   return first.body===retry.body && retry.url==='https://app.mcphersonai.com/feedback'
     && retry.credentials==='omit' && retry.redirect==='error'
     && fields.get('kind')==='Bug report' && fields.get('product')==='lite'
     && fields.get('website')==='' && /^[0-9a-f-]{36}$/i.test(fields.get('submission_id'))
     && document.querySelector('[data-feedback-form] textarea').value===''
     && document.querySelector('[data-feedback-status]').textContent.includes('${receipt}')
     && document.querySelector('[data-feedback-status]').dataset.state==='success';
 })()`), 'feedback retry keeps its submission ID and acknowledges only a valid receipt');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await navigate('/');
 check(await evaluate(`getComputedStyle(document.documentElement).scrollBehavior==='auto'`),'reduced motion');
} finally {socket.close();await fetch(debug+'/json/close/'+target.id);}
if(errors.length){console.error(`Browser audit failed (${errors.length}):\n`+errors.map(x=>'- '+x).join('\n'));process.exit(1);}
console.log(`Browser audit passed: ${inspections} page/viewport inspections, ${navigationClicks} navigation clicks, ${legacyRoutes.length} legacy redirects, campaign routing, paused application and contact path, no-JS and reduced motion.`);
