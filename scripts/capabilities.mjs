const files = 'File and workspace permissions';
const command = 'Supported command restrictions';
const messages = 'Messaging permissions';
const business = 'Business workflows';

import {customization, firstTest, testTarget, actionGuide, liteGuide} from './paths.mjs';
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
      availability: 'Available', source: item.id, title: item.label, detail: item.qualification, href: '#tree-' + item.next});
  }
  for (const item of standard.additionalControls) {
    rows.push({need: item.id === 'file.delete' ? files : item.id === 'program.run' ? command : business,
      runtime: item.surface, product: 'Edge', plan: 'Standard', availability: 'Eligible installations',
      title: item.label, operation: item.id, detail: 'Supported permission · '+item.description + ' ' + standard.setup, href: '/observa/edge#upcoming-controls'});
  }
  return rows.map(row => {
    const runtime = runtimes.find(r=>r.runtime===row.runtime);
    row.release = runtime;
    const priorInvoice = row.operation==='set_record_reviewed' && runtime.passVersion;
    row.requiredVersion = row.plan==='Standard' ? runtime.standardVersion : runtime.basicSetup || runtime.version;
    row.detail = row.detail.replace(runtime.version,row.requiredVersion);
    if (priorInvoice) {
      row.existingProfile = '/observa/install#'+(row.runtime==='n8n'?'n8n':'claude')+'-invoice';
      row.detail += ' Design Pass only for eligible existing '+priorInvoice+' invoice profiles. Keep existing Standard on '+runtime.standardVersion+'.';
    }
    const operation = row.source==='local' ? 'invoice-status/1' : row.operation;
    const option = row.plan==='Basic' ? customization(row.runtime,operation,priorInvoice || row.requiredVersion) : null;
    row.plans = [row.plan];
    if (option) {
      row.plans.push(...option.options);
      row.upgradeOperation = operation;
      row.upgradeVersion = priorInvoice || row.requiredVersion;
    }
    row.customization = option?.text || (row.plan==='Standard' ? 'Requires Standard for this control.' :
      row.availability==='Paused' ? 'Design Pass excluded.' : 'Basic preset. Check the scope of any customization separately.');
    if (row.availability==='Paused') return {...row,expected:'Do not install or pair.'};
    const selected = row.operation || row.source;
    const control = row.plan==='Standard' ? standard.additionalControls.find(c=>c.id===selected) : undefined;
    const test=firstTest(row.runtime,selected,row.requiredVersion,control);
    if(!test) throw new Error('Missing workflow test for '+row.title);
    const target = row.product==='Lite'?'lite':row.runtime==='n8n'?'n8n':row.runtime==='Claude Agent SDK'?'claude-agent':'claude-messages';
    return {...row,test,expected:test.walkthrough+' '+test.expected,
      install:control?'/observa/install#standard-setup':row.product==='Lite'?liteGuide(selected):actionGuide(runtime,selected),
      firstTest:control?'/getting-started#tree-standard-'+selected.replace('.', '-'):row.product==='Edge'&&selected!=='set_record_reviewed'?actionGuide(runtime,selected,true):testTarget(test)};
  }).sort((a,b)=>Number(a.availability==='Paused')-Number(b.availability==='Paused'));
}

export function explorer(rows, escape) {
  const filters = {need:'Goal', runtime:'Runtime', product:'Product', plan:'Plan'};
  const selects = Object.entries(filters).map(([key,label]) => {
    const options = key === 'plan' ? ['Basic','Design Pass','Standard'].filter(p=>rows.some(row=>row.plans.includes(p)))
      : [...new Set(rows.map(row=>row[key]))];
    return `<label>${label}<select name="${key}"><option value="">All</option>${options.map(value =>
      `<option>${escape(value)}</option>`).join('')}</select></label>`;
  }).join('');
  const cards = rows.map(row => {
    const pass = row.plans.includes('Design Pass');
    const upgrades = row.plans.slice(1);
    const liteInvoice = upgrades.length && row.product==='Lite';
    const invoiceTest = liteInvoice && firstTest(row.runtime,row.upgradeOperation,row.upgradeVersion);
    const change = upgrades.join(' or ');
    return `<details ${Object.keys(filters).map(key => `data-${key}="${escape(row[key])}"`).join(' ')} data-upgrade="${upgrades.join('|')}">
    <summary><strong>${liteInvoice ? '<span data-preset>Local file or invoice</span><span data-invoice hidden>Invoice field mapping</span>' : escape(row.title)}</strong> · ${escape(row.runtime)} · ${row.product} ${row.plan} · ${row.availability}
    ${change ? `<span class="optional">Optional ${change}${liteInvoice ? ' for invoices only' : ''}</span>` : ''}</summary>
    <p>${row.product} ${row.requiredVersion} ${row.plan} · <span data-preset>${escape(row.detail)}</span>${liteInvoice ? '<span data-invoice hidden>Use the eligible invoice source only. File hashes are outside this customization.</span>' : ''}</p>
    <p><span data-preset>${escape(row.expected)}</span>${invoiceTest ? '<span data-invoice hidden>'+escape(invoiceTest.walkthrough+' '+invoiceTest.expected)+'</span>' : ''} ${escape(row.customization)}</p><a href="${escape(row.href)}">${row.availability === 'Paused' ? 'Read the restriction' : 'Review requirements'}</a>
    ${row.install ? ` · <a href="${row.install}">${row.plan === 'Basic' ? 'Install Basic' : 'Standard requirements'}</a> · <a data-preset href="${row.firstTest}">${row.plan==='Standard' ? 'Review this control' : row.firstTest.endsWith('-tools') ? 'Tool setup' : 'First test'}</a>` : ''}
    ${liteInvoice ? '<span data-invoice hidden><a href="'+testTarget(invoiceTest)+'">Test an invoice</a> · <a href="#tree-verify-invoice">Check invoice setup</a></span>' : ''}
    ${row.existingProfile ? ' · <a href="'+row.existingProfile+'">Existing invoice setup</a>' : ''}
    ${pass ? ' · <a href="/observa/install#pass-setup">Design Pass requirements</a>' : ''}
    ${upgrades.includes('Standard') ? ' · <a href="/observa/install#standard-setup">Standard requirements</a>' : ''}
    ${change ? ` · <a href="/pricing#${row.product.toLowerCase()}">Compare ${row.product} options</a>` : ''}</details>`;
  }).join('');
  return `<section id="capabilities" class="card"><h2>Explore all workflows</h2>
    <p>Browse ${rows.length} examples in the Community Tree. Plan filters include eligible customization options. Messaging tests do not establish delivery. ${status} <a href="/pricing">Compare plans</a>.</p>
    <div class="filters" hidden>${selects}</div><p role="status"></p>
    <div class="matches">${cards}</div><p><a href="#tree-objective">Find your setup and first test</a></p></section>`;
}
