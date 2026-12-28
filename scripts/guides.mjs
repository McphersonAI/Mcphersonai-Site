import { enabled, scope } from './offerings.mjs';

export const guides = {
  'how-it-works': {
    title:'Secure an AI agent one permission at a time',
    problem:'A small agency wants an assistant to update a draft. Giving it access to the entire client folder would expose unrelated work.',
    steps:[
      'Write down one allowed change, such as editing sample.txt in a disposable workspace. Pick a second file that should stay untouched.',
      'Choose n8n or Claude and enroll only the supported tool, operation and target. Keep other writers out of this workspace. Start in Shadow, which previews the decision.',
      'Review both decisions before the owner enables Guard. If the assistant can use another tool to write directly, restrict that access separately.'
    ],
    lesson:'A preview leaves both files alone. Guard can enforce the configured rule only when a request passes through the enrolled tool.',
    more:['/trust#practice','What if the instruction itself is malicious?']
  },
  'observa/edge': {
    title:'How to control AI agent file permissions',
    problem:'An assistant needs to correct one line of a draft. A whole-file replacement could discard a colleague’s work. Permission to read a file is a different decision from permission to change it.',
    steps:[
      'Use an owner-controlled test folder with draft.txt and an unrelated notes.txt. Keep other writers out. Enroll an exact edit for the draft through a supported n8n or Claude tool.',
      'Compare an edit to the enrolled draft with a request for the other file. Check the target and operation in the preview. A rule for an exact edit should not grant a whole-file replacement.',
      'Leave Guard off if the target is ambiguous. Check the files separately after any later authorized test. A permission decision alone cannot show the saved contents.'
    ],
    lesson:'Expect the in-scope edit to qualify and the unrelated target to be refused. Native editors and independent writers remain outside this rule. For ongoing directory and extension choices, review Standard’s existing-file scope.',
    more:['/observa/edge#permissions-demo','Watch the staged permissions walkthrough']
  },
  'observa/lite': {
    title:'How to verify AI agent actions',
    product:'Lite',
    problem:'An assistant says it reviewed invoice 42. A successful tool call tells you the request ran. The next question is what the invoice system now shows.',
    steps:[
      'Use a fictional invoice in a disposable compatible SQLite database. Record the ID, expected revision and expected status REVIEWED before checking.',
      'Give Lite authorized read access to the same physical source and select the exact row with invoice-status/1. Keep the test separate from live billing.',
      'Read the signed observation. Compare the identity and freshness before relying on the status. A different invoice with the right status proves nothing about invoice 42.'
    ],
    lesson:'A fresh correlated REVIEWED agrees (MATCH). NEW differs (MISMATCH). Missing or insufficient evidence leaves the result UNKNOWN. A match alone cannot identify who changed the row.',
    more:['/observa/troubleshooting#practice','Investigate an unexpected result']
  },
  'observa/troubleshooting': {
    title:'The run succeeded. Why is the record unchanged?',
    product:'Lite',
    problem:'A workflow marks a fictional invoice as reviewed, then loses its response. Retrying immediately could repeat work that already succeeded.',
    steps:[
      'Save the run reference and expected row ID, revision and status. Keep the agent’s message, workflow status and downstream record separate.',
      'On a disposable supported source, compare a fresh read of the selected row with the expected REVIEWED state. Check whether a second writer or later revision could explain the difference.',
      'If the row still says NEW, investigate the original write. If the reader cannot authenticate or correlate the row, restore read access and check again before deciding whether to retry.'
    ],
    lesson:'A fresh disagreement is MISMATCH. An unavailable observation is inconclusive. Even a MATCH does not establish causation or rule out a duplicate side effect elsewhere.',
    more:['/engineering-journal/when-an-agent-acts-but-loses-its-response','Read the lost-response example']
  },
  'observa/n8n': {
    title:'Set up n8n AI agent guardrails',
    install:'#n8n',
    problem:'A webhook accepts a review request for one fictional invoice. A second item in the same run could change which row the operator thinks was approved.',
    steps:[
      'Use a disposable stock n8n 2.45.7 regular single-main instance on the qualified host. Use one POST webhook, one item and one terminal Observa Review Invoice node.',
      'As the service owner, follow the installation guide to discover and bind the exported workflow, node and test database to the selected invoice. Keep the profile in Shadow.',
      'With the stock launcher on PATH and OBSERVA_EDGE_HOME set to that owner’s state, run <code>observa-edge-n8n test</code>. Inspect the isolated fixture decisions before considering Guard.'
    ],
    lesson:'A passing preview checks both decisions without writing the invoice. Other nodes and direct database writes are separate paths. Pause new n8n pairing with Lite pending compatibility verification.',
    more:['/observa/n8n#a-governed-invoice-review','Inspect the invoice binding']
  },
  'observa/claude': {
    title:'Choose the right Claude access control',
    install:'#claude',
    problem:'A developer exposes a draft-editing tool to Claude. A rule in a Messages executor cannot cover a second tool registered through the Agent SDK.',
    steps:[
      'Identify who executes the action. For Agent SDK, register the supported MCP tool. For Messages API, route the returned tool request through the application-owned executor.',
      'Use the matching SDK command and a distinct named profile for each surface. Enroll one disposable target and keep the application in Shadow.',
      'Submit one exact edit to an enrolled copy and then a protected path. Confirm both Shadow decisions before authorizing Guard locally.'
    ],
    lesson:'A passing isolated test sends no target action. A native write or a different application executor is outside the tested boundary. Repeat the test separately for each enrolled surface.',
    more:['/observa/claude#an-application-owned-tool','Review the application tool boundary']
  },
  trust: {
    title:'What if an AI agent follows a malicious instruction?',
    problem:'A note in a sample document asks an assistant to overwrite a second file. The assistant might accept that instruction even though the owner approved only an edit to the draft.',
    steps:[
      'Keep both files fictional and disposable. List the draft as the only allowed target for the enrolled edit tool. Leave the other file outside the rule.',
      'Use the isolated Shadow fixture to compare a permitted and a refused request. You can test the permission decision without sending a malicious prompt or changing a file.',
      'Confirm the refusal applies to the selected operation and path. Check for separate native write access before enabling Guard. Keep backups and operating-system permissions in place.'
    ],
    lesson:'Guard can refuse the out-of-scope request on the covered path. A harmful edit inside granted permissions may still be allowed. This does not prevent every prompt injection.',
    more:['/engineering-journal/why-a-deny-decision-isnt-enough','Why a refusal alone is insufficient']
  }
};

export function lesson(route) {
  const {title,problem,steps,lesson:result,more,product='Edge',install=''} = guides[route];
  const lite = product === 'Lite';
  const target = lite ? '#lite' : install;
  const slug = product.toLowerCase();
  return `<section class="section" aria-labelledby="practice"><div class="wrap read-col">
    <p class="eyebrow">Try Observa ${product} Basic</p><h2 id="practice">${title}</h2>
    <p>${problem}</p>
    <p><a href="/observa/compatibility">Check the host requirements</a>, then
    <a href="/observa/install${target}">install ${product} Basic free${target ? '' : ' for n8n or Claude'}</a>.</p>
    <ol>${steps.map(step=>'<li>'+step+'</li>').join('')}</ol>
    <p>${result}</p>
    <p>${lite ? '<a href="/observa/install#lite-invoice">Check the invoice row</a> using the independently expected revision and REVIEWED status. Replace the NEW sample values. A successful read can still report a mismatch.' :
      install==='#n8n' ? '<a href="/observa/customer-tests#test-one-installation">Test the invoice setup</a>. Expect allowed and refused Shadow decisions with zero target dispatches.' :
      'Preview the file request in Shadow with <a href="/observa/install?task=file.edit#claude-agent">Claude Agent SDK</a>, <a href="/observa/install?task=file.edit#claude-messages">Claude Messages API</a>'+(install==='#claude'?'':' or <a href="/observa/install?task=file.edit#n8n">n8n</a>')+'. Compare an allowed file and a protected path without changing either.'}</p>
    <p><a href="${more[0]}">${more[1]}</a> · <a href="/evidence">Test evidence and limits</a></p>
    <details><summary>When would I pay for customization?</summary>
    <p>Basic stays free. ${enabled(product) ? `<a data-cta="${slug}-compare-pass" href="/observa/${slug}#plans">${product} Design Pass</a> costs $9.99 USD once for one approved design you can reuse on that eligible installation. ${scope[product]}` : ''}
    For ongoing supported revisions, compare <a data-cta="${slug}-compare-standard" href="/observa/${slug}#plans">${product} Standard</a> at $14.99 USD monthly per eligible installation.</p></details>
  </div></section>`;
}

export const guideLinks = `<section class="section" aria-labelledby="guides"><div class="wrap">
  <h2 id="guides">What do you want to protect or verify?</h2>
  <p><a href="/use-cases">Explore all use cases</a></p>
  <div class="grid two">${['Edge','Lite'].map(product=>`<div><h3>${product === 'Edge' ? 'Control an action' : 'Check the result'}</h3><ul>
  ${Object.entries(guides).filter(([,g])=>(g.product||'Edge')===product).map(([route,g])=>`<li><a href="/${route}#practice">${g.title}</a></li>`).join('')}</ul></div>`).join('')}</div>
</div></section>`;

// Keep each search guide at its original #practice URL.
const useCases = [
  ['how-it-works', 'Restrict an assistant working for a client',
    'Enroll one editing tool and one draft. Preview a second target to check the refusal. Keep unrelated client files and other writers outside the test workspace.'],
  ['observa/edge', 'Protect files from unwanted edits',
    'Compare an exact edit with an unrelated file request in Shadow. Edge checks the configured path. Other editors can still write directly.'],
  ['observa/n8n', 'Secure an n8n workflow',
    'Bind a single-item webhook to one fictional invoice. Preview both decisions without changing the record. A second workflow needs its own checks.'],
  ['observa/claude', 'Configure Claude permissions',
    'Test the tool your application actually calls. A Messages API rule cannot cover a separate Agent SDK tool or the chat interface.'],
  ['trust', 'Limit damage from an unwanted instruction',
    'Try an out-of-scope request against a disposable folder. Guard can refuse it on the enrolled path. It cannot prevent every prompt injection.'],
  ['observa/lite', 'Verify an invoice update',
    'Read the selected SQLite row and compare its status and revision. Agreement establishes the observed state. It cannot identify the writer.'],
  ['observa/troubleshooting', 'Investigate a successful run with a missing result',
    'Keep the original reference and check the record before retrying. Missing or stale evidence is inconclusive.']
];

export const useCaseSections = ['Edge','Lite'].map(product => {
  const edge = product === 'Edge';
  const id = edge ? 'control' : 'verify';
  const entries = useCases.filter(([route])=>(guides[route].product||'Edge')===product).map(([route,title,example]) =>
    `<article><h3>${title}</h3><p>${guides[route].problem}</p><p>${example}</p>
    <a href="/${route}#practice">Try the ${product} example<span class="visually-hidden"> · ${title}</span></a></article>`);
  if (edge) entries.push(`<article><h3>Limit messaging destinations</h3>
    <p>A workflow should send a WhatsApp text to one person. Preview the bound recipient in Basic before allowing a send.</p>
    <p>A provider response cannot prove delivery. An earlier n8n test failed after acceptance. Group messaging is outside this scope.</p>
    <a href="/observa/compatibility#whatsapp-candidate">Check WhatsApp requirements</a></article>`);
  else entries.push(`<article><h3>Verify an AI file change independently</h3>
    <p>A tool says it saved a file. Use a disposable file, record the expected hash and authorize a fresh Lite read of that exact file.</p>
    <p>A matching hash shows agreement at read time. A missing observation leaves the result unknown.</p>
    <a href="/observa/lite#choose-a-supported-source">Choose a file source</a></article>`);
  return `<section class="section use-group" aria-labelledby="${id}"><div class="wrap">
    <p class="eyebrow">Observa ${product}</p><h2 id="${id}">${edge?'Control access and changes':'Check the outcome'}</h2>
    <p><a href="/getting-started#tree-${edge?'edge-runtime':'verify-task'}">Start ${product} Basic free</a> · <a href="/developers#integrations">Technical requirements</a></p>
    <div class="case-list">${entries.join('\n')}</div></div></section>`;
}).join('\n');
