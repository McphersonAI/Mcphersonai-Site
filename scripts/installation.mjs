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
    <p>For files or other tools, <a href="/observa/install#claude-tools">set up the selected tool</a>. Only for invoice review, create and test this sample.</p>
    ${block('./node_modules/.bin/observa-claude setup --name demo --surface '+surface+' --sample\n./node_modules/.bin/observa-claude test --name demo')}</div>`;
}

export function edgeGuides() {
  return start('claude','Claude · choose one interface',
  'Preview what a connected tool would allow or refuse. Claude chat alone cannot run this integration.',project)+
  `<div class="path-links"><a href="/observa/install#claude-messages">Messages API</a><a href="/observa/install#claude-agent">Agent SDK</a></div>
  ${claudePath('messages','Messages API') }${claudePath('agent','Agent SDK')}
  <h3>Check the invoice result</h3><p>Expect an allowed and a refused invoice decision in Shadow, with zero target actions. This sample does not test file access. Before enabling Guard, preview the actual tool and target in your application.</p>
  <h3 id="claude-tools">Preview a connected Claude tool</h3>
  <p>Install the matching SDK above and skip the invoice commands. Use one private Basic profile for the selected operation and SDK. For a file tool, set OWNER_DIR to its private owner folder and SETUP to its matching setup file. Start in Shadow.</p>
  ${block('./node_modules/.bin/observa-claude-tools configure "$OWNER_DIR" "$SETUP"')}
  <p>Submit the chosen tool request through the Agent SDK or your Messages handler. Use the <a href="/getting-started#capabilities">action guide</a> for the inputs. For messaging, use the matching channel integration and a test destination. If the tool is missing, <a href="/observa/support">ask for setup help</a> before proceeding. A live Claude call may send sample data to the provider and incur charges.</p>
  <p id="claude-files">Working with files? Use the <a href="https://cdn.jsdelivr.net/npm/${spec(claude)}/README.md">file read walkthrough for this version</a> instead. The live model preview needs an API key and may incur provider charges. It sends the file name to Claude. Use fictional names and data, and keep receipts private. Stop before any paid configuration steps.</p>`+finish+
  start('n8n','n8n · protect a workflow',
  'Choose one action for a disposable webhook. Preview the decision before any business record changes.',
  project+' Use stock n8n 2.45.7 in regular single-main mode, Python 3.9 or later and the service owner account. Put n8n on PATH.')+
  `<h3>Install Edge Basic</h3>
  <p>Stop n8n. As service owner, set CUSTOM to the active custom-node directory and export OBSERVA_EDGE_HOME as an absolute private owner path in this terminal. Use a new private program prefix outside the governed workspace. Check that no additional access permissions are inherited.</p>
  ${block('umask 077\nmkdir -p "$HOME/.local"\nexport OBSERVA_PREFIX="$(mktemp -d "$HOME/.local/edge-program.XXXXXXXX")"\n(umask 022 && npm install --global --ignore-scripts --prefix "${OBSERVA_PREFIX:?Select the program prefix}" ' + spec(n8n)+')')}
  <h3 id="n8n-tools">Preview a workflow action</h3>
  <p>For a file or fixed command, use one Observa Governed Operation node per operation. Stop the service before configuring its custom extension. Set OWNER_DIR to an existing private owner directory outside the workspace and SETUP to the matching setup file with workflow ID, node ID, operation and configuration.</p>
  ${block('"$OBSERVA_PREFIX/bin/observa-edge-n8n-operations" extension-path\n"$OBSERVA_PREFIX/bin/observa-edge-n8n-operations" configure "$OWNER_DIR" "$SETUP"')}
  <p>Register the printed extension path and set the service profile for that operation, such as OBSERVA_N8N_OPERATION_FILE_READ_PROFILE for file.read. For messaging use the corresponding messaging node and its own profile. Restart in Shadow. Send one sample item through the enrolled webhook with retries and continue-on-failure off. Use the <a href="/getting-started#capabilities">selected action’s inputs</a>. If you lack a matching profile or setup file, <a href="/observa/support">get setup help</a>.</p>
  <h3>Invoice review only</h3>
  <p>Stop n8n. In the same terminal, check CUSTOM and the exported OBSERVA_EDGE_HOME before continuing. Keep these separate from the workspace the agent can edit.</p>
  ${block('"$OBSERVA_PREFIX/bin/observa-edge-n8n" verify\n"$OBSERVA_PREFIX/bin/observa-edge-n8n" install "${CUSTOM:?Select the active custom-node directory}"\n"$OBSERVA_PREFIX/bin/observa-edge-n8n" env')}
  <p>Add the printed OBSERVA_N8N_PROFILE setting to the service environment and restart n8n. Connect one Webhook v2 POST trigger to a terminal Observa Review Invoice node. Respond with the last node. Set Record to <code>{{ $json.body.record }}</code>. Save, publish and export the workflow as <code>review-workflow.json</code>.</p>
  <h3>Test with a sample</h3><p>Use the bundled invoice schema. Set INVOICE_DB to the absolute path of your private SQLite sample and INVOICE_ID to a row starting at NEW, revision 0.</p>
  ${block('export PATH="$OBSERVA_PREFIX/bin:$PATH"\nobserva-edge-n8n discover ./review-workflow.json\nobserva-edge-n8n bind ./review-workflow.json "$INVOICE_DB" "$INVOICE_ID"\nobserva-edge-n8n shadow\nobserva-edge-n8n test')}
  <p>Look for allowed and refused Shadow decisions and zero target actions. This isolated test checks the invoice example. Review the actual workflow and target before turning on Guard.</p>
  <p id="n8n-files"><a href="/observa/install#n8n-tools">Return to the file and tool setup</a></p>`+finish;
}
