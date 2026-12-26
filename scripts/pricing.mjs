import {dashboard, editions, enabled, handoff, ownerLinks, passTerms, plans, retention, runtimes, scope} from './offerings.mjs';

// Editorial previews are deliberately outside the purchase, schema and install catalogs.
const previews = [
  {
    name: 'Broker', price: 19.99,
    benefit: 'Keep credentials separate from agents',
    detail: 'Planned as an independent subscription for eligible Basic Guard installations. It would isolate provider credentials, control execution of supported actions and let you identify and revoke individual agents. The plan would include one Design Pass customization. Brokered execution would require an active subscription.',
    limit: 'No paid Standard subscription required. Ongoing policy editing would require Standard or Pro.'
  },
  {
    name: 'Pro', price: 29.99,
    benefit: 'Combine policy editing and brokered execution',
    detail: 'Planned to include Standard configuration and Broker functionality, with granular workflow permissions, conditional human approval and individual agent controls. Ongoing editing would support advanced policy management.',
    limit: 'For workflows that need ongoing changes and closer control over who can act.'
  }
];
const previewLabel = '<span class="coming-soon">Coming Soon</span>';
const pitch = {
  Basic: ['Start with a preset', 'Preview a file edit or check an invoice locally. No Observa account required.'],
  'Design Pass': ['One approved design', 'Keep and reuse one eligible design on its original installation. No subscription.'],
  Standard: ['Change rules regularly', 'Revise supported permissions or verification rules while subscribed.']
};
const examples = {
  Edge: [
    'Test a request to edit one enrolled draft. The owner can turn on Guard after reviewing the preview.',
    'Approve one policy for a supported invoice review. File and messaging policies are outside the current Pass.',
    'Change which existing files a tool may edit, or adjust allowed individual WhatsApp destinations on a separate supported profile.'
  ],
  Lite: [
    'Check a file hash, a supported inventory flag or an invoice status using a bundled check. Edge is optional.',
    'Map the ID, revision and status of a supported invoice source once. Reuse your approved verification schema.',
    'Update your supported invoice mapping as field names or verification needs change. Check the new schema before approving it.'
  ]
};
const price = plan => plan.price ? '$' + plan.price.toFixed(2) + (plan.interval === 'once' ? ' once' : ' monthly') : 'Free';
const heading = plan => `<h3>${plan.name}</h3><p class="plan-price">${price(plan)}</p>`;

export function overview() {
  return `<p>Available now for Edge and Lite. Prices are in USD per eligible product installation.</p>
    <div class="grid three plan-options">${plans.map(plan => `<article>${heading(plan)}<strong>${pitch[plan.name][0]}</strong>
      <p>${pitch[plan.name][1]}</p>${action(null,plan)}</article>`).join('')}</div>
    <p class="scope-note">Edge Design Pass covers eligible invoice review policies only. Lite uses a separate verification design. New OpenClaw setup is paused.</p>
    <p class="pass-start"><a href="/pricing">Compare plans and installation requirements</a></p>
    <p class="preview-line">Planned for Edge only · ${previews.map(p=>p.name+' '+price(p)+' '+previewLabel).join(' · ')}</p>
    <details><summary>How long is local evidence kept?</summary><p>${retention.Edge} ${retention.Lite} ${retention.Standard}</p></details>
    <details><summary>Already have a paid installation?</summary><p>Keep your existing versions, profile and keys. Existing subscriptions keep their agreed terms. ${ownerLinks}</p></details>`;
}

function action(product, plan) {
  if (plan.sales === 'closed' || plan.availability === 'OutOfStock') return '<strong>Closed to new purchases</strong>';
  const prefix = product ? product.toLowerCase()+'-' : '';
  const label = product ? ' for '+product : '';
  if (plan.name === 'Basic') {
    const goal = product === 'Edge' ? '#tree-edge-runtime' : product === 'Lite' ? '#tree-verify-runtime' : '';
    return `<a class="btn" href="/getting-started${goal}" aria-label="Start free${label}">Start free</a>`;
  }
  if (plan.name === 'Design Pass') return `<a class="btn primary" data-cta="${prefix}design-pass" href="/observa/install#pass-setup" aria-label="Customize once${label}">Customize once</a>`;
  return `<a class="btn" data-cta="${prefix}standard" href="${dashboard}" aria-label="Subscribe to Standard${label}">Subscribe to Standard</a>`;
}
function previewRows() {
  return `<div class="planned" id="planned-edge"><h3>Planned Edge subscriptions</h3>
    <p>These prices and features are planned. Neither subscription is available to buy.</p>
    ${previews.map(p=>`<article data-preview="${p.name}"><div>${previewLabel}${heading(p)}</div>
      <div><strong>${p.benefit}</strong><p>${p.detail}</p><p>${p.limit}</p></div></article>`).join('')}
  </div>`;
}

export function planSection(product) {
  const edge = product === 'Edge';
  const pins = [...new Set(runtimes.filter(r=>r.product===product && r.setup==='supported').map(r=>
    (r.runtime.startsWith('Claude') ? 'Claude' : edge ? 'n8n' : 'Lite')+' '+r.standardVersion))];
  return `<div data-plans="${product}">
    <p>Available now · USD per eligible ${product} installation. ${edge ? 'New OpenClaw setup and pairing are paused. Keep existing paid profiles pinned.' : 'Use Lite independently. An Edge purchase is separate.'}</p>
    <div class="grid three plan-options">${editions(product).map((plan,i)=>`<article data-plan="${plan.name}">
      ${heading(plan)}<strong>${pitch[plan.name][0]}</strong><p>${examples[product][i]}</p>
      ${i===0 ? '<p>No account required. '+retention[product]+'</p>' : i===2 ? '<p>'+retention.Standard+'</p>' : ''}
      ${i===1 ? '<p>Reuse your design on this installation without a subscription. For changes, buy another eligible Pass or upgrade to Standard.</p>' : ''}
      ${action(product,plan)}
    </article>`).join('')}</div>
    <p class="scope-note">${enabled(product) ? scope[product] : product+' Design Pass purchases are closed.'}</p>
    <p>Sign in as the owner and choose Account → Subscriptions. Confirm the installation and monthly price. Existing Standard versions · ${pins.join(' or ')}${edge ? ' or OpenClaw '+runtimes.find(r=>r.runtime==='OpenClaw').standardVersion+' (existing profiles only)' : ''}. A Basic installation does not establish paid eligibility. <a href="/observa/install#standard-setup">Standard requirements</a></p>
    ${edge ? previewRows() : ''}
    <details class="owner-terms"><summary>Approval, changes and restoration</summary><p>${passTerms}</p>
      <p>Keep your current Standard version. Active production migration is unverified. Existing billing terms and purchased rights are preserved.</p>
      ${enabled(product) ? '<p>'+handoff+'</p>' : ''}<p>${ownerLinks}</p></details>
  </div>`;
}
