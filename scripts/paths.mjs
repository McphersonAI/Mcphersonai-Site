import {passFor, plans, runtimes, interfaces} from './offerings.mjs';

// Walkthroughs describe the installed tool. Only documented CLI checks get a command.
const requests = {
  'file.read': 'Read an enrolled sample file such as notes.txt. Use its relative path and request no change.',
  'file.write': 'Replace the full contents of an existing disposable file. Give its relative path and replacement text. Do not use a new path.',
  'file.edit': 'Edit one exact passage. Use the relative path, current file SHA-256 (expectedSha256), one unique oldText and its replacement newText.',
  'file.patch_existing': 'Patch an existing disposable file. Provide its relative path, current expectedSha256 and a hunks list with one unique oldText and newText pair.',
  'file.patch_new': 'Propose a new file at an unused relative path with sample text. Keep existing files out of this request.',
  exec: 'Select the enrolled fixed printf command exactly, with elevation off. Do not submit a shell command.',
  slack: 'Address a plain-text test to the enrolled Slack test channel.',
  telegram: 'Address a plain-text test to the enrolled Telegram test chat.',
  whatsapp: 'Use the dedicated WhatsApp integration with an enrolled individual test recipient and fictional message.'
};
const checks = {
  'file-sha256/1': 'Choose one physical file of at most 4096 bytes. Compare the expected byte count and SHA-256 with a fresh read.',
  'invoice-status/1': 'Check one physical SQLite invoice row against the expected ID, revision and NEW or REVIEWED status.',
  inventory: 'Authenticate the supported inventory source with read-only access. Select the sample lot and depot and enter the expected inspection flag.',
  local: 'Choose a physical file for a hash check or an invoice row for a status check. Use a separate private home for each.'
};
const verdict='MATCH agrees with the expectation. MISMATCH means a different value was observed. UNKNOWN means insufficient evidence. Check the source before retrying. A match cannot identify who caused it.';
export function firstTest(surface,operation,version,control) {
  const runtime=runtimes.find(r=>r.runtime===surface);
  if(runtime?.setup!=='supported' || !version)return null;
  const key={surface,operation,version};
  if(control && control.surface===surface && control.id===operation && version===runtime.standardVersion)
    return {...key,walkthrough:'Do not execute a request. Review the existing Standard permission for “'+control.label+'”. Compare the enrolled resource with a different, unapproved resource.',
      expected:'Only the configured scope should be permitted. Stop if the other resource is allowed. This policy review cannot prove execution.'};
  if(surface==='Standalone'){
    if(version!==runtime.basicSetup || !Object.hasOwn(checks,operation))return null;
    return {...key,walkthrough:checks[operation],expected:verdict,
      ...(operation==='inventory'?{command:'observa-lite test "$LITE_HOME"'}:{})};
  }
  if(control)return null;
  if(operation==='set_record_reviewed' && [runtime.version,runtime.basicSetup].includes(version))
    return {...key,command:surface==='n8n'?'observa-edge-n8n test':'node_modules/.bin/observa-claude test --name "$NAME"',
      walkthrough:surface==='n8n'?'Use the configured invoice owner environment with stock n8n on PATH.':'From the application directory, set NAME to your invoice profile for this SDK. Only the new invoice example uses NAME=demo.',
      expected:'Expect allowed and refused invoice decisions in Shadow with zero target dispatches. Confirm the real workflow separately.'};
  if(version!==runtime.basicSetup || !Object.hasOwn(requests,operation))return null;
  const file=operation.startsWith('file.');
  const message=['slack','telegram','whatsapp'].includes(operation);
  const entry=surface==='n8n' ? 'Use a single-item test webhook with retries and continue-on-failure off.'+(file||operation==='exec'?' Enter the request in Request JSON.':'') :
    surface==='Claude Agent SDK'?'Use the registered tool in the Agent SDK sample application.':'Use the tool handler in your Messages API application.';
  return {...key,walkthrough:entry+' Stay in Shadow. '+requests[operation]+
    (file?' Give each request a fresh requestId. Repeat with a protected path.':message?
      ' Use a test transport only. Compare with a destination outside the permission. Never send a real message.':' Give each request a fresh requestId. Compare with a disallowed command in Shadow.'),
    expected:file?'Look for SHADOW ALLOW on the eligible request and SHADOW DENY on the protected path. Inspect both receipts. No file operation runs.':
      'Look for an allowed preview inside the permission and a refusal outside it. Stop on unexpected results. '+(message?'A decision cannot confirm delivery.':'Nothing should execute.')};
}

export function actionGuide(runtime,operation,verify=false){
  const id=runtime.setup==="supported" && runtime.product==="Edge" && interfaces.get(runtime.runtime);
  if(!id)throw new Error('Missing installation interface for '+runtime.runtime);
  return '/observa/install?task='+operation+'#'+(verify?'verify-':'')+id;
}
export function liteGuide(operation) {
  const id={'invoice-status/1':'invoice','file-sha256/1':'file',inventory:'inventory'}[operation];
  return '/observa/install'+(id?'?task='+id:'')+'#lite';
}
export function testTarget(test) {
  if(test.surface==='Standalone')return '/observa/install#lite-'+({'invoice-status/1':'invoice','file-sha256/1':'file',inventory:'inventory',local:'sources'}[test.operation]);
  if(test.operation==='set_record_reviewed')return '/observa/customer-tests#test-one-installation';
  return '/observa/install#'+(test.surface==='n8n'?'n8n':'claude')+'-tools';
}

export function customization(runtime, operation, version) {
  const path = runtimes.find(r=>r.runtime===runtime);
  if (path?.setup !== 'supported' || path.version !== version) return null;
  const standard = plans.some(p=>p.name==='Standard' && p.availability==='InStock');
  const invoice = operation === (path.product==='Edge' ? 'set_record_reviewed' : 'invoice-status/1');
  const ongoing = standard && invoice;
  if (passFor(runtime, operation, version)) {
    const plan = plans.find(p=>p.name==='Design Pass');
    const design = runtime==='Standalone' ? 'invoice field mapping' : 'invoice review policy';
    return {plan:plan.name, options:ongoing ? [plan.name,'Standard'] : [plan.name], title:'Customize one '+design,
      text:`Design Pass · $${plan.price} once for one eligible ${design} on the original installation.${ongoing ? ' Choose Standard for ongoing supported revisions.' : ''} Confirm eligibility in the Dashboard.`};
  }
  if (ongoing) {
    return {plan:'Standard',options:['Standard'],text:'For ongoing changes to supported settings, check Standard eligibility for a supported profile. Existing Standard profiles stay on '+path.standardVersion+'.'};
  }
  return null;
}
export function guideResult(node, surface, operation, version) {
  const runtime = runtimes.find(r=>r.runtime===surface);
  if (node.status!=='recommended' || runtime?.setup!=='supported') return;
  node.test = firstTest(surface,operation,version);
  if (!node.test) throw new Error('Missing guidance for '+[surface,operation,version]);
  const label=surface==='Standalone'?'Check this source':operation==='set_record_reviewed'?'Run the invoice test':'Set up the selected tool';
  node.links=node.links.map(l=>l.action==='test'?{...l,href:testTarget(node.test),label}:l);
  if(surface==='Standalone'){
    node.guidance=[node.test.walkthrough,node.test.expected];
    if(operation!=='local')node.links=node.links.map(l=>l.action==='install'?{...l,href:liteGuide(operation)}:l);
  }
  if(surface!=='Standalone' && version===runtime.basicSetup && operation!=='set_record_reviewed')
    node.links=node.links.map(l=>l.action==='test'?{...l,href:actionGuide(runtime,operation,true),label:"Verify this action"}:l);
  const upgrade = customization(surface, operation, version);
  if (upgrade) node.upgrade = upgrade;
  node.links.push({label: 'Technical documentation',href:'/developers#reference'});
  if (upgrade) {
    node.links.push({label:'Check '+upgrade.plan+' terms',href:'/pricing#'+runtime.product.toLowerCase()});
    if (upgrade.plan==='Design Pass') node.links.push({label:'Prepare a Design Pass request',href:'/observa/install#pass-setup'});
  }
}
