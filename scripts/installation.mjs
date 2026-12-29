import {operations} from './community-tree.mjs';
import {firstTest} from './paths.mjs';
import {release, litePublication} from './offerings.mjs';

const {npm,connector,secondaryInstaller,openClawGitHub} = release;
const {n8n,claude,openclaw,lite} = npm;
const spec = pkg => pkg.name+'@'+(pkg.basicSetup ?? pkg.version);
export const block = input => input.split('\n').map(command=>'<pre><code>'+command.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</code></pre>').join('\n');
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
  <a href="https://clawhub.ai/mcphersonai/plugins/mcpherson-governance-openclaw">Connector ${connector.publishedVersion}</a> and <a href="https://github.com/McphersonAI/mcpherson-governance-openclaw/releases/tag/v${openClawGitHub.publishedVersion}">GitHub v${openClawGitHub.publishedVersion}</a>.</p>`;
  if(id==='lite') return '<p>'+litePublication+'</p>';
  if(['n8n','claude'].includes(id) && p.publishedVersion!==p.basicSetup) return `<p>Published on npm · ${link}. For new installations, use the <a href="/observa/install#${id}">Basic ${p.basicSetup} setup guide</a>. Keep existing installations on their current versions.</p>
  <p>Publication does not change purchase or pairing eligibility. <a href="/observa/install#${id}-invoice">Existing invoice profiles · ${p.version}</a> · <a href="/observa/install#rollback-and-recovery">Updates and recovery</a></p>`;
  return `<p>New Basic setup · ${link}. <a href="/observa/install#${id}">Install and test</a>. For an existing ${p.version} invoice profile, <a href="/observa/install#${id}-invoice">keep your current setup</a>.</p>`;
}

const install = (pkg,extra='')=>block('(umask 022 && npm install --ignore-scripts --save-exact '+spec(pkg)+extra+')');
const project='Apple silicon Mac · Node.js 24.18.0 · private Node project (mode 700, no extra sharing). Keep umask 077 for private files. The temporary install setting preserves package permissions.';
const invoice='set_record_reviewed';
export const step=(n,label,body)=>`<div class="guide-step"><h3><span>${n}</span> ${label}</h3>${body}</div>`;
const invoiceCopy='The sample checks an allowed and a refused invoice request in Shadow. No business action should run. Test the actual connected tool separately before enabling Guard.';
const complete=`<p class="guide-result"><strong>After the preview</strong> A decision shows the local policy ran. Only a request from your actual workflow confirms the connection. Shadow leaves the target unchanged. Check the exact tool, resource and refusal before explicitly enabling Guard. Confirm Guard on the connected tool before relying on enforcement.</p>`;
const task=(value,body)=>`<div data-task="${value}">${body}</div>`;
const targets = operations.map(o=>[o.operation,o.intent]);
export function choose(name,items=targets) {
  return `<label class="guide-choose" hidden>${name}<select><option value="">Choose a task</option>${items.map(([id,title])=>`<option value="${id}">${title}</option>`).join('')}</select></label>`;
}
function basicGuide(id,surface){
  const automation=id==='n8n';
  const pkg=automation?n8n:claude;
  const title=automation?'n8n':surface;
  const sdkName=id.split('-')[1];
  const intro=automation?'Run each command below in the same terminal. Use stock n8n 2.45.7, Python 3.9+ and regular single-main mode. Use the service owner account with n8n on PATH.':
    sdkName==='agent'?'Use a registered Agent SDK tool and allow the platform dependency.':'Your application must handle Messages API tool requests.';
  const setProfile=`./node_modules/.bin/observa-claude setup --name demo --surface ${sdkName} --sample`;
  const installPart=automation?`<p>Stop n8n. As service owner, set CUSTOM to the active custom-node directory and export OBSERVA_EDGE_HOME as an absolute private owner path in this terminal. Use a new private program prefix outside the governed workspace. Check that no additional access permissions are inherited.</p>
  ${block('umask 077\nmkdir -p "$HOME/.local"\nexport OBSERVA_PREFIX="$(mktemp -d "$HOME/.local/edge-program.XXXXXXXX")"\n(umask 022 && npm install --global --ignore-scripts --prefix "${OBSERVA_PREFIX:?Select the program prefix}" ' + spec(n8n)+')')}`:install(pkg,' '+sdk[sdkName]);
  const invoiceConfig=automation?`<p>Stop n8n. In the same terminal, check CUSTOM and the exported OBSERVA_EDGE_HOME before continuing. Keep these separate from the workspace the agent can edit.</p>
  ${block('"$OBSERVA_PREFIX/bin/observa-edge-n8n" verify\n"$OBSERVA_PREFIX/bin/observa-edge-n8n" install "${CUSTOM:?Select the active custom-node directory}"\n"$OBSERVA_PREFIX/bin/observa-edge-n8n" env')}
  <p>Add the printed OBSERVA_N8N_PROFILE setting to the service environment and restart n8n. Connect one Webhook v2 POST trigger to a terminal Observa Review Invoice node. Respond with the last node. Set Record to <code>{{ $json.body.record }}</code>. Save, publish and export the workflow as <code>review-workflow.json</code>.</p>
  <p>Use the bundled invoice schema. Set INVOICE_DB to the absolute path of your private SQLite sample and INVOICE_ID to a row starting at NEW, revision 0.</p>
  ${block('export PATH="$OBSERVA_PREFIX/bin:$PATH"\nobserva-edge-n8n discover ./review-workflow.json\nobserva-edge-n8n bind ./review-workflow.json "$INVOICE_DB" "$INVOICE_ID"\nobserva-edge-n8n shadow')}`:
    '<p>From the project, create a new, separate invoice sample.</p>'+block(setProfile);
  const toolConfig=automation?`<h4 id="n8n-tools">Preview a workflow action</h4>
  <p data-task="governed">For a file or fixed command, use one Observa Governed Operation node per operation. Stop the service before configuring its custom extension. Set OWNER_DIR to an existing private owner directory outside the workspace and SETUP to the matching setup file with workflow ID, node ID, operation and configuration.</p>
  <div data-task="governed">${block('"$OBSERVA_PREFIX/bin/observa-edge-n8n-operations" extension-path\n"$OBSERVA_PREFIX/bin/observa-edge-n8n-operations" configure "$OWNER_DIR" "$SETUP"')}</div>
  <p data-task="governed">Register the printed extension path and set the service profile for that operation, such as OBSERVA_N8N_OPERATION_FILE_READ_PROFILE for file.read.</p><p data-task="messages">Use the corresponding messaging node and its own profile. Choose an authorized test destination and a controlled transport. Leave sending disabled.</p><p>Restart in Shadow. Send one sample item through the enrolled webhook with retries and continue-on-failure off. Use the <a href="/getting-started#capabilities">selected action’s inputs</a>. If you lack a matching profile or setup file, <a href="/observa/support">get setup help</a>.</p><p data-task="files" id="n8n-files">Use one enrolled file operation and an owner-controlled workspace.</p>`:`<h4 id="${id}-tools">Preview a connected Claude tool</h4>
  <p>Use one private Basic profile for the selected operation and SDK. Start in Shadow.</p><p data-task="governed">For a file or fixed command, set OWNER_DIR to its private owner folder and SETUP to its matching setup file.</p>
  <div data-task="governed">${block('./node_modules/.bin/observa-claude-tools configure "$OWNER_DIR" "$SETUP"')}</div>
  <p>Submit the chosen tool request through the Agent SDK or your Messages handler. Use the <a href="/getting-started#capabilities">action guide</a> for the inputs. For messaging, use the matching channel integration and a test destination. If the tool is missing, <a href="/observa/support">ask for setup help</a> before proceeding. A live Claude call may send sample data to the provider and incur charges.</p>
  <p data-task="file.read" id="${id}-files">Working with files? Use the <a href="https://cdn.jsdelivr.net/npm/${spec(claude)}/README.md">file read walkthrough for this version</a> instead. The live model preview needs an API key and may incur provider charges. It sends the file name to Claude. Use fictional names and data, and keep receipts private. Stop before any paid configuration steps.</p>`;
  const examples=targets.map(([op,label])=>{
    const t=firstTest(surface,op,pkg.basicSetup);
    const text=op===invoice?
      block(automation?t.command:'./'+t.command.replace('"$NAME"','demo'))+'<p>'+invoiceCopy+'</p>':
      `<p>${t.walkthrough}</p><p>${t.expected}</p>`;
    return task(op,`<h4>${label}</h4>${text}`);
  }).join('');
  return `<section class="section install-path" data-guide="${id}" aria-labelledby="${id}"><div class="wrap">
    <h2 id="${id}">${title}</h2>
    <p>Edge Basic · Free · ${pkg.basicSetup} · Standalone only. Keep paid, active and paired installations pinned.</p>
    ${choose('What do you want to protect?')}
    <p data-empty-task>Select a task to see its configuration and verification steps. Use only sample data.</p>
    ${step(1,'Install',`<p>${project} ${intro}</p>${installPart}`)}
    ${step(2,'Configure',`<p>For Edge, choose one supported action per Basic profile. This version needs manual setup for connected tools. Keep provider credentials local and use test destinations only.</p>
      ${task(invoice,'<h4>Invoice sample</h4>'+invoiceConfig)}
      ${task('tools',toolConfig)}`)}
    <div id="verify-${id}">${step(3,'Verify',examples+complete)}</div>
    <p>${setupNote}</p><p>${recovery}</p></div></section>`;
}
export function edgeGuides(){
  return basicGuide('claude-messages','Claude Messages API')+
    basicGuide('claude-agent','Claude Agent SDK')+basicGuide('n8n','n8n');
}
