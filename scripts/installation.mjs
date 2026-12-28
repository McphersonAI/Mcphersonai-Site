import {release, litePublication} from './offerings.mjs';

const {npm,connector,secondaryInstaller} = release;
const {n8n,claude,openclaw,lite} = npm;
const spec = pkg => pkg.name+'@'+(pkg.basicSetup ?? pkg.version);
const block = command => '<pre><code>'+command.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</code></pre>';
const sdk = {
  messages: '@anthropic-ai/sdk@1.14.0',
  agent: '@anthropic-ai/claude-agent-sdk@0.3.332 zod@4.6.7'
};
const recovery = '<a href="/observa/install#rollback-and-recovery">Updates and recovery</a> · <a href="/observa/support">Get help</a>';
const pausing = 'New OpenClaw setup, purchases and pairing are paused. Keep existing installations on their current versions. After an accidental update, stop the workflow, preserve local state and contact support. Reinstalling alone may not restore a pair.';
const setupNote = `Keep existing paid, paired and active profiles on their original versions. These versions are for standalone Basic only. No new paid setup or Lite pairing. <a href="/observa/install#pass-setup">Design Pass for existing eligible invoice profiles</a>.`;

export function distribution(id) {
  const p=npm[id];
  const link = `<a href="https://registry.npmjs.org/${p.name}/${p.publishedVersion}">${p.name}@${p.publishedVersion}</a>`;
  if(id==='openclaw') return `<p>${pausing} <a href="/observa/customer-tests#openclaw-notice">Earlier versions and errors</a> · <a href="/observa/support">Support</a></p>
  <p>Historical installation only · <code>@mcpherson-ai/observa-edge-basic-openclaw@1.7.0</code> and Connector 0.13.0. Do not run earlier setup commands.</p>
  <p>Published for reference · ${link}, <a href="https://clawhub.ai/mcphersonai/plugins/observa-edge-basic-openclaw">installer ${secondaryInstaller.publishedVersion}</a>,
  <a href="https://clawhub.ai/mcphersonai/plugins/mcpherson-governance-openclaw">Connector ${connector.publishedVersion}</a> and <a href="https://github.com/McphersonAI/mcpherson-governance-openclaw/releases/tag/v${connector.publishedVersion}">GitHub v${connector.publishedVersion}</a>.</p>`;
  if(id==='lite') return '<p>'+litePublication+'</p>';
  return `<p>New Basic setup · ${link}. <a href="/observa/install#${id}">Install and test</a>. For an existing ${p.version} invoice profile, <a href="/observa/install#${id}-invoice">keep your current setup</a>.</p>`;
}

const install = (pkg,extra='')=>block('(umask 022 && npm install --ignore-scripts --save-exact '+spec(pkg)+extra+')');
function start(id,title,description,requirements) {
  return `<section class="section install-path" aria-labelledby="${id}"><div class="wrap">
    <h2 id="${id}">${title}</h2><p>${description}</p><h3>What you need</h3><p>${requirements}</p>`;
}
const finish = `<p>${setupNote}</p><p>${recovery}</p></div></section>`;
const project='Use a new, private Node.js project that you own on an Apple silicon Mac with Node.js 24.18.0. Use folder mode 700 with no extra sharing permissions. The temporary install setting preserves package permissions. Keep umask 077 for private files.';
function claudePath(surface,name) {
  return `<div class="sdk-path"><h3 id="claude-${surface}">${name}</h3>
    <p>Use a private project for one interface. <a href="/observa/install#claude">Check Claude requirements first</a>.</p>
    <p>${surface==='agent'?'Use this when an agent calls a registered tool. Allow the SDK’s platform dependency.':'Use this when your application handles tool requests.'}</p>
    ${install(claude,' '+sdk[surface])}
    <p>From this project, create a separate invoice sample and test it.</p>
    ${block('./node_modules/.bin/observa-claude setup --name demo --surface '+surface+' --sample\n./node_modules/.bin/observa-claude test --name demo')}</div>`;
}

export function edgeGuides() {
  return start('claude','Claude · choose one interface',
  'Preview what a connected tool would allow or refuse. Claude chat alone cannot run this integration.',project)+
  `<div class="path-links"><a href="/observa/install#claude-messages">Messages API</a><a href="/observa/install#claude-agent">Agent SDK</a></div>
  ${claudePath('messages','Messages API') }${claudePath('agent','Agent SDK')}
  <h3>Check the result</h3><p>Expect an allowed and a refused invoice decision in Shadow, with zero target actions. This sample does not test file access. Before enabling Guard, preview the actual tool and target in your application.</p>
  <p id="claude-files">Working with files? Use the <a href="https://cdn.jsdelivr.net/npm/${spec(claude)}/README.md">file read walkthrough for this version</a> instead. The live model preview needs an API key and may incur provider charges. It sends the file name to Claude. Use fictional names and data, and keep receipts private. Stop before any paid configuration steps.</p>`+finish+
  start('n8n','n8n · protect a workflow',
  'Start with a disposable webhook and a sample invoice. Preview the decision before any business record changes.',
  project+' Use stock n8n 2.45.7 in regular single-main mode, Python 3.9 or later and the service owner account. Put n8n on PATH.')+
  `<h3>Install Edge Basic</h3>${install(n8n)}
  <h3>Connect the invoice tool</h3>
  <p>Stop n8n. In the same terminal, set CUSTOM to its active custom-node directory and OBSERVA_EDGE_HOME to the absolute path of your private owner folder. Keep these separate from the workspace the agent can edit.</p>
  ${block('export PATH="$PWD/node_modules/.bin:$PATH"\nobserva-edge-n8n verify\nobserva-edge-n8n install "$CUSTOM"\nobserva-edge-n8n env')}
  <p>Add the printed OBSERVA_N8N_PROFILE setting to the service environment and restart n8n. Connect one Webhook v2 POST trigger to a terminal Observa Review Invoice node. Respond with the last node. Set Record to <code>{{ $json.body.record }}</code>. Save, publish and export the workflow as <code>review-workflow.json</code>.</p>
  <h3>Test with a sample</h3><p>Use the bundled invoice schema. Set INVOICE_DB to the absolute path of your private SQLite sample and INVOICE_ID to a row starting at NEW, revision 0.</p>
  ${block('observa-edge-n8n discover ./review-workflow.json\nobserva-edge-n8n bind ./review-workflow.json "$INVOICE_DB" "$INVOICE_ID"\nobserva-edge-n8n shadow\nobserva-edge-n8n test')}
  <p>Look for allowed and refused Shadow decisions and zero target actions. This isolated test checks the invoice example. Review the actual workflow and target before turning on Guard.</p>
  <details id="n8n-files"><summary>Testing a file operation instead</summary><p>Use the separate Observa Governed Operation node and its own profile. From the project, find the extension directory.</p>
  ${block('./node_modules/.bin/observa-edge-n8n-operations extension-path')}
  <p>Configure the custom extension and its file read profile before restarting n8n. For a read, preview a single-item webhook with a relative path and unique request ID. Disable retries and continue-on-failure. Check the actual Shadow decision. An invoice test cannot confirm file protection. See <a href="/observa/n8n">n8n requirements</a>.</p></details>`+finish;
}
