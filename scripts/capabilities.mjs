const files = 'File and workspace permissions';
const command = 'Supported command restrictions';
const messages = 'Messaging permissions';
const business = 'Business workflows';

import {status,runtimes} from './offerings.mjs';
export function capabilities({ protection, nodes, standard }) {
  const rows = protection.operations.flatMap(({ operation, intent, destinations }) =>
    destinations.map(({surface, scope, href}) => ({
      need: operation.startsWith('file.') ? files : operation === 'exec' ? command :
        operation === 'set_record_reviewed' ? business : messages,
      runtime: surface, product: 'Edge', plan: 'Basic',
      availability: surface === 'OpenClaw' ? 'Paused' : 'Available',
      title: intent, operation, href,
      detail: scope + '. ' + protection.hosts[surface.startsWith('Claude') ? 'claude' : surface.toLowerCase()]
    })));
  for (const item of nodes['lite-source'].choices.filter(item => item.qualification)) {
    rows.push({need: business, runtime: 'Standalone', product: 'Lite', plan: 'Basic',
      availability: 'Available', title: item.label, detail: item.qualification, href: '#tree-' + item.next});
  }
  for (const item of standard.additionalControls) {
    rows.push({need: item.id === 'file.delete' ? files : item.id === 'program.run' ? command : business,
      runtime: item.surface, product: 'Edge', plan: 'Standard', availability: 'Eligible installations',
      title: item.label, operation: item.id, detail: item.description + ' ' + standard.setup, href: '/observa/edge#upcoming-controls'});
  }
  return rows.map(row => {
    const runtime = runtimes.find(r=>r.runtime===row.runtime);
    row.release = runtime;
    row.requiredVersion = row.plan==='Standard' ? runtime.standardVersion : runtime.version;
    row.customization = row.plan==='Standard' ? 'Requires Standard for this control.' :
      runtime.designPass==='excluded' ? 'Design Pass excluded.' :
      row.product==='Edge' && row.operation!=='set_record_reviewed' ? 'Basic preset. Edge Design Pass is limited to eligible invoice review policies.' :
      'Design Pass for eligible custom designs · '+runtime.designPass+'. Check supported operations before changing plans.';
    row.expected = row.availability==='Paused'?'Do not install or pair.':row.plan==='Standard'?'Review the supported preset and confirm the effective policy before enabling Guard.':row.product==='Lite'?
      'Look for a signed sample read. Insufficient fresh evidence gives UNKNOWN.':
      'The default Shadow fixture shows permission decisions with zero target dispatches.';
    if (row.availability === 'Paused') return row;
    const target = row.product === 'Lite' ? 'lite' : row.runtime === 'n8n' ? 'n8n' : 'claude';
    return { ...row, install: '/observa/install#' + (row.plan === 'Basic' ? target : 'standard-setup'),
      firstTest: '/observa/customer-tests#test-one-installation' };
  });
}

export function explorer(rows, escape) {
  const filters = {need:'Goal', runtime:'Runtime', product:'Product', plan:'Plan'};
  const selects = Object.entries(filters).map(([key,label]) =>
    `<label>${label}<select name="${key}"><option value="">All</option>${[...new Set(rows.map(row => row[key]))].map(value =>
      `<option>${escape(value)}</option>`).join('')}</select></label>`).join('');
  const cards = rows.map(row => `<details ${Object.keys(filters).map(key => `data-${key}="${escape(row[key])}"`).join(' ')}>
    <summary><strong>${escape(row.title)}</strong> · ${escape(row.runtime)} · ${row.product} ${row.plan} · ${row.availability}</summary>
    <p>${row.product} ${row.requiredVersion} ${row.plan} · ${escape(row.detail)}</p><p>${escape(row.expected)} ${escape(row.customization)} <a href="/observa#plans">Compare options</a></p><a href="${escape(row.href)}">${row.availability === 'Paused' ? 'Read the restriction' : 'Review requirements'}</a>
    ${row.install ? ` · <a href="${row.install}">${row.plan === 'Basic' ? 'Install Basic' : 'Standard requirements'}</a> · <a href="${row.firstTest}">First test</a>` : ''}</details>`).join('');
  return `<section id="capabilities" class="card"><h2>Explore supported workflows</h2>
    <p>Browse qualified examples. Messaging tests do not establish delivery. ${status} <a href="/observa#plans">Compare plans</a>.</p>
    <div class="filters" hidden>${selects}</div><p role="status"></p>
    <div class="matches">${cards}</div><p><a href="#tree-objective">Find your setup and first test</a></p></section>`;
}
