import {passFor, plans, runtimes} from './offerings.mjs';

// Reuse the exact graph and guide pins. A first test checks readiness only.
export function firstTest(surface) {
  if (surface === 'Standalone') return {
    command: 'observa-lite test "$LITE_HOME"',
    expected: 'Use the configured private Lite home and authorized sample. Inspect the signed read with observa-lite latest "$LITE_HOME". MATCH agrees, MISMATCH differs and UNKNOWN means evidence is insufficient.'
  };
  return {
    command: surface === 'n8n' ? 'observa-edge-n8n test' : 'node_modules/.bin/observa-claude test --name "$NAME"',
    expected: (surface === 'n8n' ? 'Use the configured service owner environment with the n8n launcher on PATH.' :
      'From the application directory, use your configured profile name for this SDK.') +
      ' Expect allowed and refused Shadow decisions with zero target dispatches. This isolated test does not run your live action.'
  };
}
export function customization(runtime, operation, version) {
  const path = runtimes.find(r=>r.runtime===runtime);
  if (path?.setup !== 'supported' || path.version !== version) return null;
  const standard = plans.some(p=>p.name==='Standard' && p.availability==='InStock');
  const invoice = operation === (path.product==='Edge' ? 'set_record_reviewed' : 'invoice-status/1');
  const permissions = path.product==='Edge' && ['file.read','file.edit','file.write','file.patch_existing','whatsapp'].includes(operation);
  const ongoing = standard && (invoice || permissions);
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
  node.test = firstTest(surface);
  const upgrade = customization(surface, operation, version);
  if (upgrade) node.upgrade = upgrade;
  node.links.push({label: 'Technical documentation',href:'/developers#reference'});
  if (upgrade) {
    node.links.push({label:'Check '+upgrade.plan+' terms',href:'/pricing#'+runtime.product.toLowerCase()});
    if (upgrade.plan==='Design Pass') node.links.push({label:'Prepare a Design Pass request',href:'/observa/install#pass-setup'});
  }
}
