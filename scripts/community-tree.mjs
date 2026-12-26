import { guideResult, firstTest } from './paths.mjs';
import {status,scope,plans} from './offerings.mjs';
import originalStandard from './standard-coverage.json' with {type:'json'};
const standard = {...originalStandard, pricing:originalStandard.pricing.replace('{passStatus}',status)};
const openClawNotice = 'OpenClaw Edge 1.7.0 and 1.7.1 can fail the standalone test. Version 1.7.1 can also block membership and pairing commands. Pause new OpenClaw setup and pairing. Keep existing profiles, keys and receipts intact.';
const n8nNotice = 'Pause new pairing of n8n Edge 1.9.1 with Lite 0.6.2. A compatibility check can fail with LITE_APPLY_UNAVAILABLE. Use standalone tests and preserve existing profiles.';
const protection = {
  "status": "stable",
  "entrySelection": "business-operation",
  "pairing": {
    "selection": "exact-cohort",
    "requireOfficialDistribution": true,
    "requireMatchingSourceReader": true,
    "instructions": "Use Lite 0.6.2 for standalone Basic. Pause new pairing of n8n Edge 1.9.1 with Lite 0.6.2. A compatibility check can fail with LITE_APPLY_UNAVAILABLE. Use standalone tests and preserve existing profiles. For Claude Edge 0.7.0 invoice pairing, use the previously qualified Lite 0.6.1. OpenClaw setup and pairing are paused. The standalone test can fail on 1.7.0 and 1.7.1. Choose the exact Edge and Lite versions listed for your runtime. Use official packages and verify the source reader for your operation. A version number or a matching capability label alone cannot establish compatibility. Check compatibility at installation, pairing, package updates and trust changes. Offline installations cannot discover new revocations on their own. Stop affected operations when a restriction becomes known. Check every enrolled Lite member in both directions before resuming work. If a check fails, stop and preserve the existing installation and evidence. Keep production Standard installations pinned.",
    "productionStandardMigration": false,
    "checkEveryMember": true,
    "checkOn": ["installation", "pairing", "package-update", "trust-change"],
    "offlineRevocationDiscovery": false,
    "onFailure": "stop-and-preserve",
    "stable": {
      "n8n": "1.9.1",
      "claude": "0.7.0",
      "openclaw": "1.7.0",
      "lite": "0.6.2"
    },
    "previousStable": {"n8n":"1.8.0","claude":"0.6.0","openclaw":"1.6.0","lite":"0.5.0","connector":"0.12.0"},
    "earlierStable": {
      "n8n": "1.5.1",
      "claude": "0.3.1",
      "openclaw": "1.4.1",
      "lite": "0.4.1"
    },
    "historicalMessaging": {
      "n8n": "1.6.0-rc.5",
      "claude": "0.4.0-rc.3",
      "openclaw": "1.5.0-rc.3",
      "lite": "0.4.2-rc.3"
    }
  },
  "operations": [
    {
      "operation": "file.read",
      "intent": "Read a file",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "Enrolled file operation",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "Enrolled file operation",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "file.write",
      "intent": "Replace an existing file",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "Enrolled file operation",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "Enrolled file operation",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "file.edit",
      "intent": "Edit a file",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "Enrolled file operation",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "Enrolled file operation",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "file.patch_existing",
      "intent": "Patch an existing file",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "Enrolled file operation",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "Enrolled file operation",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "file.patch_new",
      "intent": "Create a new file with a patch",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "Enrolled file operation",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "Enrolled file operation",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "Enrolled file operation",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "exec",
      "intent": "Run the fixed command",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "fixed non-elevated printf",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "fixed non-elevated printf",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "fixed non-elevated printf",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "fixed non-elevated printf",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "slack",
      "intent": "Send a Slack channel message",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "controlled transport",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "controlled transport",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "controlled transport",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "controlled transport",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "telegram",
      "intent": "Send a Telegram chat message",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "controlled transport",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "controlled transport",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "controlled transport",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "controlled transport",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "whatsapp",
      "intent": "Send a WhatsApp message",
      "destinations": [
        {
          "surface": "OpenClaw",
          "scope": "controlled transport",
          "href": "/observa/openclaw"
        },
        {
          "surface": "n8n",
          "scope": "historical Meta API acceptance, delivery failed with error 131031",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "controlled transport",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "controlled transport",
          "href": "/observa/claude"
        }
      ]
    },
    {
      "operation": "set_record_reviewed",
      "intent": "Mark an invoice reviewed",
      "destinations": [
        {"surface":"OpenClaw","scope":"Basic invoice review with the optional enrolled adapter","href":"/observa/openclaw"},
        {
          "surface": "n8n",
          "scope": "Enrolled invoice review",
          "href": "/observa/n8n"
        },
        {
          "surface": "Claude Agent SDK",
          "scope": "Enrolled invoice review",
          "href": "/observa/claude"
        },
        {
          "surface": "Claude Messages API",
          "scope": "Enrolled invoice review",
          "href": "/observa/claude"
        }
      ]
    }
  ],
  "verification": {
    "href": "/observa/compatibility",
    "scope": "Use Lite for its existing independently verified sources."
  }
};

// Discovery describes verified public installations. It cannot grant membership.
const stable = protection.pairing.stable;
const pairedLite = product => product === 'n8n' ? stable.lite : '0.6.1';
protection.pairing.routes = [
  ['n8n', 'n8n', 'Invoice status'],
  ['Claude Agent SDK', 'claude', 'Invoice status'],
  ['Claude Messages API', 'claude', 'Invoice status'],
  ['OpenClaw', 'openclaw', 'File SHA-256']
].map(([runtime, product, source]) => ({
  runtime, product, source, ...(product === 'openclaw' ? {status:'paused', notice:openClawNotice} : product === 'n8n' ? {status:'paused', notice:n8nNotice} : {}), edge: stable[product], lite: pairedLite(product),
  ownerConfirmationRequired: true,
  guide: '/observa/compatibility#membership-and-selection'
}));
protection.hosts = {"n8n": "Use n8n Edge 1.9.1 with stock n8n 2.45.7, regular single-main execution and a single-item webhook on macOS ARM64 with Node 24.18.0.", "claude": "Use Claude Edge 0.7.0 on macOS ARM64 with Node 24.18.0. Register the Agent SDK 0.3.332 MCP tool with Claude Code 2.1.332 or use the Messages SDK 1.14.0 application executor. The eight new routes use local owner Guard and were tested with a loopback model. Invoice review and WhatsApp retain their separate scopes.", "openclaw": "New OpenClaw setup and pairing are paused. The earlier OpenClaw Edge 1.7.0 setup used a dedicated main-agent profile on stock OpenClaw 2026.11.6 and Node 24.22.1. This release was tested on Apple silicon macOS. The optional WhatsApp tool covers Apple silicon macOS only. Basic invoice review requires the optional local invoice adapter.", "lite": "Lite 0.6.2 works independently. When pairing, use an authenticated compatible Edge installation and check every member. Lite independently reads enrolled invoice and file sources. A command result or messaging receipt alone cannot establish a downstream outcome."};
protection.limits = "Only the enrolled execution paths are covered. Use an owner-controlled workspace without concurrent external writers. Slack and Telegram used controlled transport, as did Claude and OpenClaw WhatsApp. The historical n8n WhatsApp request reached Meta, then delivery failed with error 131031. Human acknowledgment and active production-signed Standard migration remain unverified.";
const origin = 'https://mcphersonai.com';
export const communityRoute = '/getting-started';
const communityFormats = {
  json: '/observa/community.json',
  markdown: '/observa/community.md'
};
const compatibility = '/observa/compatibility';
const tests = '/observa/customer-tests';
const feedback = '#feedback';
const link = (label, href, action) => ({ label, href: href.startsWith('#') ? communityRoute + href : href, ...(action && { action }) });
const choice = (id, label, next, description) => ({ id, label, description, next });
const question = (stage, title, description, choices, details, links, qualification) =>
  ({ stage, title, description, choices, details, links, qualification });
const outcome = (status, title, description, links, guidance, packages, requirements) =>
  ({ stage: status === 'recommended' ? steps[3] : status === 'explore' ? steps[0] : steps[2],
    status, title, description, links, guidance, packages, requirements });
const steps = ['Goal', 'Setup', 'Task', 'Start'];
const confirmSetup = 'My setup meets the requirements above.';
const capability = {
  openclaw: 'Preview selected file actions, a fixed command and simulated message sends before they run.',
  n8n: 'Check whether a covered invoice review can go ahead in a published n8n workflow.',
  'claude-messages': 'Check whether your app’s invoice tool can run in a supported Claude Messages conversation.',
  'claude-agent': 'Check whether your app’s invoice tool can run in a supported Claude Agent session.',
  lite: 'Read an authorized record or file and compare what you find with the expected result.'
};
const sourceBenefit = {
  inventory: 'Check the inspection status of a lot at a depot.',
  local: 'Check the contents of a selected file or the status of an invoice.'
};

function required(root, selector) {
  const node = root.querySelector(selector);
  if (!node) throw new Error('Missing Community Tree source: ' + selector);
  return node;
}

// Selection rules live here. Compatibility and install pins come from the product guides.
export function communityTree(matrix, install, lite, edges) {
  const modules = [
    ['openclaw', 'OpenClaw', 'openclaw'],
    ['n8n', 'n8n', 'n8n'],
    ['claude-messages', 'Claude Messages API', 'claude'],
    ['claude-agent', 'Claude Agent SDK', 'claude'],
    ['lite', 'Observa Lite', 'lite']
  ];
  const profiles = Object.fromEntries(modules.map(([id, label, guide]) => {
    const row = required(matrix, `tr[data-community-runtime="${id}"]`);
    const [, host, boundary] = row.querySelectorAll('td').map(cell => cell.text.trim());
    const product = required(row, 'a').getAttribute('href');
    const installLink = '/observa/install#' + guide;
    const command = required(install, `section[aria-labelledby="${guide}"] pre code`).text;
    const packageSpec = command.match(/@mcpherson-ai\/[\w-]+@[\w.+-]+/)?.[0];
    if (!host || !boundary || !packageSpec || !row.text.includes(packageSpec.split('@').at(-1))) {
      throw new Error('Incomplete Community Tree profile: ' + id);
    }
    const actions = edges[guide]?.querySelectorAll('[data-community-action]').map(node => node.text.trim()) ?? [];
    const binding = edges[guide] && required(edges[guide], '[data-community-binding]').text.trim();
    if (id !== 'lite' && (!actions.length || !binding)) throw new Error('Missing action or binding: ' + id);
    const messaging = id === 'openclaw' && required(edges[guide], '[data-community-messaging]').text.trim();
    return [id, { id, label, host, boundary, product, installLink, packageSpec, actions, binding, messaging }];
  }));
  const matrixLink = link('Check the compatibility matrix', compatibility + '#qualified-installations');
  const limits = link('Read the evidence limits', '/evidence#limitations');
  const giveFeedback = link('Share a compatibility gap', feedback);
  const standalone = link('Run your first test', tests + '#test-one-installation', 'test');
  const start = 'objective';
  const adoption = 'Observa Basic is free, runs locally and needs no account.';
  const authority = 'Use a sample workflow for your first test. The installation owner authorizes setup, source access, pairing and any move from Shadow to Guard.';
  const matchOptions = [
    choice('outside-scope', 'Something differs', 'outside-scope'),
    choice('unknown', 'I still need to check', 'unknown-configuration')
  ];
  const sourceOptions = [
    choice('outside-scope', 'My source is different', 'outside-source'),
    choice('unknown', 'I don’t know my source yet', 'unknown-source')
  ];
  const sourceReadyOptions = [
    choice('unknown', 'I still need to confirm access', 'unknown-source'),
    choice('unavailable', 'I don’t have authorized read access', 'source-unavailable')
  ];
  const priority = (id, prefix) => id==='openclaw' ? 2 : id==='n8n' && prefix==='paired-' ? 1 : 0;
  const runtimeChoice = (nextPrefix) => [
    ...modules.slice(0,-1).sort(([a],[b])=>priority(a,nextPrefix)-priority(b,nextPrefix))
      .map(([id,label]) => choice(id, label, nextPrefix + id,
        id === 'openclaw' ? 'Paused · no new setup or pairing' :
        id === 'n8n' ? (nextPrefix==='paired-' ? 'Use separate tests · listed pairing paused' : 'One item in a webhook workflow') :
        id === 'claude-messages' ? 'Your app executes the tool request' : 'A tool registered in your Agent SDK session')),
    ...(nextPrefix==='edge-' ? [choice('catalog','Browse by operation','operations')] : []),
    choice('other', 'Another runtime', 'outside-scope'),
    choice('unknown', 'I’m still choosing', 'unknown-configuration')
  ];
  const setupRequirements = profile => [profile.packageSpec, profile.host, profile.boundary, ...profile.actions];
  const pairedSpec = profile => '@mcpherson-ai/observa-lite@' + pairedLite(profile.id);
  const pairedRequirements = profile => [
    'Use a separate Lite home on a qualified host with the listed Lite package.',
    pairedSpec(profile), profiles.lite.host,
    'Confirm authorized read access to the same physical source and the exact record or file for this action.',
    profile.binding
  ];
  const liteSourceChoices = ['inventory', 'local'].map(id => {
    const item = required(lite, `li[data-community-source="${id}"]`);
    const name = required(item, 'strong').text;
    return {
      ...choice(id, name.replace(/\.$/, ''), 'lite-host-' + id, sourceBenefit[id]),
      qualification: item.text.slice(name.length).trim()
    };
  });
  const liteAuthorization = 'Confirm owner-authorized read access to the exact sample record or physical file you want to check.';
  const fitQuestion = (profile, next, paired = false) => question(
    steps[2], `Does ${profile.label} fit your workflow?`,
    profile.id === 'openclaw'
      ? openClawNotice
      : capability[profile.id],
    [
      choice('match', profile.id==='openclaw' ? 'Review the setup pause' :
        paired ? 'Check an invoice review' : profile.id==='lite' ? 'This fits my setup' : 'Test an existing invoice setup', next),
      ...(profile.id === 'lite' ? [] : [choice('whatsapp', 'Govern an individual WhatsApp text', paired ? 'whatsapp-delivery' : 'whatsapp-candidate')]),
      ...(profile.messaging ? [choice('live-messaging', 'I need live Slack or Telegram delivery', 'outside-live-messaging')] : []),
      ...matchOptions
    ],
    setupRequirements(profile).filter(requirement => requirement !== profile.messaging),
    [link('Read the product guide', profile.product), matrixLink],
    profile.messaging || undefined
  );
  const nodes = {
    [start]: question(steps[0], 'What do you want to accomplish?', adoption, [
      choice('control','Control what my AI can do','edge-runtime','Edge · Preview or restrict a tool before it acts.'),
      choice('verify','Verify what my AI actually did','verify-runtime','Lite · Check a record or file independently.'),
      choice('both','Explore both products','paired-runtime','Check permission and the outcome. Pair only when supported.')
    ]),
    operations: question(steps[1], 'Browse by operation', 'Select a task to check the supported runtimes.', [
      ...protection.operations.map((op, i) => choice('protect-' + i, op.intent, 'protect-' + i, 'Edge Basic')),
      ...standard.additionalControls.map(c => choice('standard-'+c.id.replace('.', '-'), c.label, 'standard-'+c.id.replace('.', '-'), 'Standard · Claude Messages API')),
      choice('explore', 'Compare my options', 'explore')
    ]),
    'verify-runtime': question(steps[1], 'What are you using?', 'Lite can read a supported source without Edge. You need owner-authorized read access.', [
      choice('standalone','Standalone Lite','verify-task','Check a source directly on a supported computer.'),
      choice('setup','Check my Lite setup first','lite-source','Review supported sources and host requirements.'),
      choice('other','My tool does not provide a supported source','outside-source'),
      choice('unknown','I’m unsure about access','unknown-source')
    ]),
    'verify-task': question(steps[2], 'What do you want to verify?', 'Use a disposable sample and choose one expected value.', [
      choice('invoice','An invoice status','verify-invoice','Check a row in a compatible SQLite database.'),
      choice('file','A saved file','verify-file','Compare a physical file with its expected hash.'),
      choice('inventory','An inventory inspection flag','verify-inventory','Check one lot and depot on a supported inventory source.'),
      ...sourceOptions, sourceReadyOptions[1]
    ]),
    'edge-runtime': question(steps[1], 'What are you using?', 'Choose the platform that runs the action you want to control.', runtimeChoice('edge-')),
    'paired-runtime': question(steps[1], 'What are you using?', 'For paired checks, start with a compatible Claude invoice tool. Edge and Lite also work independently.', runtimeChoice('paired-')),
    'lite-source': question(steps[1], 'Where can you check the result?', 'Choose the record or file that shows whether the work happened.', [
      ...liteSourceChoices,
      ...sourceOptions
    ], liteSourceChoices.map(({ label, qualification }) => label + '. ' + qualification),
    [link('Read the supported source guide', '/observa/lite#choose-a-supported-source')]),
    explore: outcome('explore', 'Explore Observa',
      'Start with one covered action or one outcome you can check independently.',
      [link('Compare Edge and Lite', '/observa'), matrixLink, link('Review plans and pricing', '/pricing'), limits]),
    'outside-scope': outcome('outside-scope', 'This setup is outside current coverage',
      'Check the supported setups for your platform or share the coverage you need.',
      [matrixLink, giveFeedback]),
    'whatsapp-candidate': outcome('needs-input', 'OpenClaw messaging · setup paused',
      openClawNotice + ' Earlier WhatsApp coverage used one bound recipient with Basic. A separate Standard profile could restrict named destinations. Delivery remains unverified.',
      [link('Read the OpenClaw notice', tests + '#openclaw-notice'), link('Review the WhatsApp matrix', compatibility + '#whatsapp-candidate'), link('Check release status', '/releases#standard-release')]),
    'whatsapp-delivery': outcome('outside-scope', 'Check WhatsApp delivery evidence separately',
      'Lite has no qualified WhatsApp status reader. A signed API acceptance alone cannot establish delivery. Meta reported a subsequent account-restriction failure in the n8n test.',
      [link('Read the qualification limits', compatibility + '#whatsapp-candidate')]),
    'outside-live-messaging': outcome('outside-scope', 'Live messaging is outside current coverage',
      profiles.openclaw.messaging,
      [link('Review OpenClaw messaging coverage', profiles.openclaw.product + '#eight-routes-under-local-control'), giveFeedback]),
    'unknown-configuration': outcome('needs-input', 'Confirm the exact configuration',
      'Identify the runtime, host, installed versions and specific action or source, then return to the guide.',
      [matrixLink, giveFeedback]),
    'outside-source': outcome('outside-scope', 'This source is outside the selected path',
      'Review the supported source and action bindings. If you only need outcome verification, start again and check the standalone Lite sources.',
      [link('See the supported Lite sources', '/observa/lite#choose-a-supported-source'), matrixLink, giveFeedback]),
    'unknown-source': outcome('needs-input', 'Identify the source and confirm access',
      'Find the exact source and record or file, confirm the qualified binding, and obtain owner-authorized read access before continuing.',
      [link('Review supported source requirements', '/observa/lite#choose-a-supported-source'), matrixLink, giveFeedback]),
    'source-unavailable': outcome('needs-authorization', 'Obtain source read authorization',
      'Ask the source owner to authorize a scoped local read or choose a different qualified test source.',
      [link('Review supported source requirements', '/observa/lite#choose-a-supported-source'), matrixLink])
  };
  for (const { id, label, qualification } of liteSourceChoices) {
    const result = 'lite-result-' + id;
    nodes['lite-host-' + id] = fitQuestion(profiles.lite, 'lite-source-ready-' + id);
    nodes['lite-source-ready-' + id] = question(steps[2], 'Can Lite read this source?',
      liteAuthorization,
      [choice('ready', 'I have authorized read access', result), ...sourceReadyOptions],
      [label + '. ' + qualification]);
    nodes[result] = outcome('recommended', 'Start with Lite Basic',
      sourceBenefit[id] + ' Use Lite to compare a fresh read with the outcome you expected.',
      [link('Install Lite', profiles.lite.installLink, 'install'), standalone,
        link('Choose and configure your source', '/observa/lite#choose-a-supported-source'), limits],
      ['Install and configure Lite in an owner-controlled local home.',
        'Run the standalone test and inspect the signed observation. A match describes the state of the source at the time of the read. Causation remains unknown.'],
      [profiles.lite.packageSpec],
      [...setupRequirements(profiles.lite), label + '. ' + qualification, liteAuthorization]);
  }
  for (const [id, profile] of Object.entries(profiles).filter(([id]) => id !== 'lite')) {
    nodes['edge-' + id] = fitQuestion(profile, 'edge-result-' + id);
    nodes['edge-result-' + id] = outcome('recommended', `Start with Edge Basic for ${profile.label}`,
      'Preview how Edge would handle a covered action before it runs.',
      [link('Install Edge', profile.installLink, 'install'), standalone, link('Review runtime coverage', profile.product), limits],
      ['Start in Shadow and inspect the covered request with zero target dispatches. Guard requires explicit local owner consent.',
        'Run the standalone test on a synthetic or staging target and inspect the result.'],
      [profile.packageSpec], setupRequirements(profile));
    nodes['paired-' + id] = fitQuestion(profile, 'paired-source-' + id, true);
    nodes['paired-source-' + id] = question(steps[2], 'Can Lite read the result of this action?',
      id === 'openclaw'
        ? openClawNotice
        : 'Lite needs authorized read access to the same invoice row the action targets.',
      [
        choice('ready', 'The Lite host and source match, and I have authorized access', 'paired-result-' + id),
        ...sourceReadyOptions, sourceOptions[0],
        choice('different-host', 'My Lite host or version differs', 'outside-scope')
      ],
      pairedRequirements(profile),
      [link('Review pairing scope', compatibility + '#membership-and-selection'), link('Review runtime coverage', profile.product)]
    );
    nodes['paired-result-' + id] = outcome('recommended', `Edge Basic for ${profile.label} and Lite Basic`,
      'Preview the covered action with Edge, then use Lite to independently check the result in the linked source.',
      [
        link('Install Edge', profile.installLink, 'install'), link('Install Lite', id.startsWith('claude') ? '/observa/install#claude-lite' : profiles.lite.installLink, 'install'), standalone,
        link('Enroll the matching source', tests + '#enroll-a-source-for-optional-pairing'),
        link('Run the reciprocal pairing checks', tests + '#reciprocal'), limits
      ],
      [
        'Use the listed package versions for both modules and start Edge in Shadow.',
        'Run standalone tests, confirm the identities and binding locally, then pair and test in both directions. The readiness check dispatches zero business actions.',
        'Edge records the action and Lite records the observed result. Causal attribution remains unknown.'
      ],
      [profile.packageSpec, pairedSpec(profile)],
      [...setupRequirements(profile), ...pairedRequirements(profile)]);
  }
  nodes['paired-result-n8n'] = outcome('needs-input', 'Check n8n and Lite separately', n8nNotice,
    [link('Check compatibility', compatibility + '#membership-and-selection')]);
  for (const id of ['edge-result-openclaw', 'paired-result-openclaw']) {
    nodes[id] = outcome('needs-input', 'OpenClaw setup is paused', openClawNotice,
      [link('Read the OpenClaw notice', tests + '#openclaw-notice')]);
  }
  for (const control of standard.additionalControls) {
    const id = 'standard-' + control.id.replace('.', '-');
    nodes['edge-claude-messages'].choices.splice(-2,0,choice(id,control.label,id,'Standard · eligible profiles only'));
    nodes[id] = outcome('needs-input', control.label + ' · Standard',
      control.description + ' Only the enrolled Claude Messages API executor supports this control. Keep existing Standard profiles pinned to @mcpherson-ai/observa-edge-basic-claude@0.6.0. Check the eligible installation in the Dashboard before subscribing. Preview the effective permission before enabling Guard.',
      [link('Compare Edge plans','/pricing#edge'), link('Check Standard setup', '/observa/install#standard-setup'), link('Review local permissions', '/observa/edge#upcoming-controls'), link('Check the test profile',tests+'#test-one-installation')]);
    nodes[id].description += ' The Dashboard receives display labels. Leave out credentials and personal information.';
    if (control.id==='file.delete') nodes[id].description += ' Use a disposable file for the test. Removal is permanent.';
    nodes[id].stage = steps[3];
    nodes[id].test = firstTest(control.surface);
    nodes[id].description += ' Standard costs $'+plans.find(p=>p.name==='Standard').price+' monthly per eligible installation. Use a disposable configured profile with Node 24.18.0 and Messages SDK 1.14.0 on macOS ARM64.';
  }
  // Offer a one-time change only on the verified invoice paths. Keep the
  // confirmation and local test for a fresh Basic installation intact.
  function offerDesign(task, basic, id) {
    if (basic.upgrade?.plan!=='Design Pass') return;
    const key = 'design-'+id;
    const node = structuredClone(basic);
    node.title = (id==='lite' ? 'Lite' : 'Edge') + ' Design Pass';
    node.description = 'Start with Basic and run the local test. If the preset needs one change, check this installation in the Dashboard. ' + basic.description;
    nodes[key] = node;
    task.choices.splice(-2,0,choice(key,basic.upgrade.title,key,'Design Pass · one-time change'));
  }
  // The simplified paths share the original confirmation and source requirements.
  for (const [task, source, purpose, operation] of [
    ['file','local','Check a physical file against its expected hash.', 'file-sha256/1'],
    ['invoice','local','Compare the expected invoice status with a fresh read of the same row and revision.', 'invoice-status/1'],
    ['inventory','inventory','Check one lot and depot on the supported inventory collection.', 'inventory']
  ]) {
    const node = structuredClone(nodes['lite-result-'+source]);
    node.description = purpose;
    node.requirements = [profiles.lite.packageSpec, profiles.lite.host, liteAuthorization, purpose,
      source==='local' ? operation + (task==='invoice' ? ' · one row of a compatible physical SQLite database' : ' · one physical file') : liteSourceChoices.find(c=>c.id===source).qualification];
    guideResult(node,'Standalone',operation,profiles.lite.packageSpec.split('@').at(-1));
    nodes['verify-'+task] = node;
    if (task==='invoice') offerDesign(nodes['verify-task'],node,'lite');
  }
  for (const source of ['local','inventory']) {
    guideResult(nodes['lite-result-'+source],'Standalone',source,profiles.lite.packageSpec.split('@').at(-1));
  }
  for (const id of ['n8n','claude-agent','claude-messages']) {
    const profile = profiles[id];
    const edge = nodes['edge-'+id];
    edge.title = 'What do you want to protect?';
    edge.description = profile.label + ' · Choose one action. Only enrolled tools are covered.';
    edge.details = undefined;
    edge.links = [link('Read the product guide',profile.product),matrixLink];
    edge.choices = edge.choices.filter(c=>c.id!=='whatsapp');
    guideResult(nodes['edge-result-'+id],profile.label,'set_record_reviewed',profile.packageSpec.split('@').at(-1));
    offerDesign(edge,nodes['edge-result-'+id],id);
    const paired = nodes['paired-'+id];
    paired.title = 'What do you want to check with both products?';
    paired.description = id==='n8n' ? n8nNotice : 'Only the supported invoice reader qualifies here. Use separate tests for other actions.';
    if (id==='n8n') {
      const source = nodes['paired-source-n8n'];
      const hold = nodes['paired-result-n8n'];
      paired.choices[0].label = 'Review the invoice pairing hold';
      source.title = 'New n8n pairing with this Lite version is paused';
      source.description = n8nNotice;
      source.details = undefined;
      source.choices[0].label = 'Review the hold and separate test options';
      for (const n of [paired,source,hold]) n.links.unshift(link('Test each installation separately',tests+'#test-one-installation'));
    }
    paired.choices.push(choice('other-task','A different action','outside-source'));
    const result = nodes['paired-result-'+id];
    if (result.status==='recommended') {
      result.test = firstTest(profile.label);
      result.links.push(link('Read the pairing guide','/observa/pairing'));
      result.description += ' Run the isolated tests separately before confirming membership. A passing reciprocal check produces no business action. Pairing does not establish paid eligibility.';
    }
  }
  for (const [i, op] of protection.operations.entries()) {
    nodes['protect-' + i] = question(steps[1], op.intent, 'Choose the exact execution path. Review its host and enrollment requirements before installing.',
      op.destinations.filter(d => d.scope !== 'unavailable').map((d, j) => {
        const id = 'route-' + i + '-' + j;
        const key = d.href.split('/').pop();
        const invoice = op.operation === 'set_record_reviewed';
        const profile = profiles[{'n8n':'n8n','OpenClaw':'openclaw','Claude Agent SDK':'claude-agent','Claude Messages API':'claude-messages'}[d.surface]];
        const route = invoice ? 'Use the bound invoice tool. ' + profile.host
          : key === 'claude'
            ? 'Use macOS ARM64 and Node 24.18.0 with ' + (d.surface === 'Claude Agent SDK'
              ? 'the registered MCP tool, Agent SDK 0.3.332 and Claude Code 2.1.332.'
              : 'the application tool executor and Messages SDK 1.14.0.')
            : protection.hosts[key];
        const evidence = op.operation.startsWith('file.') ? 'Use an owner-controlled workspace without concurrent external writers.'
          : invoice ? (key === 'openclaw' ? 'Basic only. No Lite invoice reader on this path.' : 'Lite can check the selected invoice row with authorized access.')
          : op.operation === 'exec' ? 'Only the enrolled non-elevated printf invocation is covered.'
          : 'Provider responses do not establish delivery or human acknowledgment.';
        if (key === 'openclaw') {
          nodes[id] = outcome('needs-input','OpenClaw · setup paused',
            [openClawNotice,profile.packageSpec+'.','Keep production Standard installations pinned.'].join(' '),
            [link('Read the restriction', tests + '#openclaw-notice'),link('Runtime history', d.href+'#protection')]);
        } else {
          const task = nodes['edge-'+profile.id];
          task.choices.splice(i,0,choice(id,op.intent,id,invoice?'Bound invoice tool':undefined));
          const pairing = invoice ? key==='n8n' ? n8nNotice :
            'Optional pairing with Lite ' + pairedLite(key) + ' covers only the enrolled invoice-status reader.'
            : 'No paired Lite reader for this action.';
          const requirements = invoice ? setupRequirements(profile) : [profile.packageSpec,route,d.scope,evidence];
          nodes[id] = outcome('recommended', 'Edge Basic · '+op.intent,
            [d.surface+' · '+profile.packageSpec+'.', evidence,
              op.operation==='whatsapp' && key==='n8n' ? 'The earlier n8n WhatsApp delivery failed after acceptance.' : '',
              pairing, 'Keep production Standard installations pinned.'].filter(Boolean).join(' '),
            [link('Install Edge',profile.installLink,'install'),standalone,
              link('Check the runtime', d.href + '#protection'), matrixLink],
            ['Use a disposable sample. Check both Shadow decisions before the owner enables Guard.',
              'Review the actual tool and target separately. An allowed decision cannot prove completion.'],
            [profile.packageSpec],requirements);
          guideResult(nodes[id],d.surface,op.operation,profile.packageSpec.split('@').at(-1));
        }
        return choice(id, d.surface, id, key==='openclaw'?'Paused · no setup or pairing':d.scope);
      }).sort((a,b)=>Number(a.label==='OpenClaw')-Number(b.label==='OpenClaw')), [], [], undefined);
  }
  return {
    protection,
    standard,
    schemaVersion: 1,
    path: communityRoute,
    formats: communityFormats,
    instructions: 'Begin at start. At a question, select a choice only when the answer is known and follow next. Ask for missing information or use an explicit unknown choice. A recommendation requires a terminal node with status recommended and all of its requirements met. Resolve href values against the site origin.',
    authority,
    steps,
    start,
    nodes,
    resources: {
      docs: link('Product documentation', '/docs#stable-guides'),
      announcements: link('Release announcements', '/releases#standard-release'),
      journal: link('Engineering Journal', '/engineering-journal'),
      plans: link('Plans and pricing', '/pricing'),
      customization: link('Eligible customization', '/getting-started#dashboard-wizard'),
      feedback: { ...link('Private product feedback', feedback), channel: link('Open the standalone feedback form', 'https://app.mcphersonai.com/feedback') },
      demo: { status: 'available', ...link('n8n demonstration', '#n8n-demo'), guide: link('Read the n8n runtime guide', '/observa/n8n') }
    }
  };
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const panelId = id => 'tree-' + id;
function renderLink({ label, href, action }, attributes = '') {
  const style = action ? ` class="btn${action === 'install' ? ' primary' : ''}"` : '';
  return `<a${style}${attributes} href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
}

function checklist(items, tag = 'ul') {
  return `<${tag} class="tree-checklist">${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</${tag}>`;
}

function progress(steps, current) {
  return `<ol class="tree-progress" aria-label="Onboarding progress">${steps.map((step, index) =>
    `<li${step === current ? ' aria-current="step"' : ''}><span aria-hidden="true">${index + 1}</span>${escapeHtml(step)}</li>`
  ).join('')}</ol>`;
}

export function communityHtml(tree) {
  const predecessors = Object.fromEntries(Object.keys(tree.nodes).map(id => [id, new Set()]));
  for (const [id, node] of Object.entries(tree.nodes)) {
    for (const option of node.choices || []) predecessors[option.next].add(id);
  }

  return Object.entries(tree.nodes).map(([id, node]) => {
    const [previous] = predecessors[id];
    const backId = predecessors[id].size === 1 ? previous :
      [...predecessors[id]].find(key=>key.startsWith('edge-') && key!=='edge-runtime') || tree.start;
    const back = id === tree.start ? '' :
      `<a class="tree-back" href="#${panelId(backId)}" data-tree-back data-fallback="#${panelId(backId)}">${backId === tree.start ? 'Back to goals' : 'Back'}</a>`;
    const options = node.choices?.map(({ next, label, description }) =>
      `<li><a class="tree-choice" href="#${panelId(next)}"><strong>${escapeHtml(label)}</strong>${description ? `<span>${escapeHtml(description)}</span>` : ''}</a></li>`
    ).join('');
    const actions = node.links ? `<ul class="tree-links${node.requirements ? ' tree-actions' : ''}">${node.links.map(action =>
      `<li${action.action ? ' class="tree-action"' : ''}>${renderLink(action)}</li>`
    ).join('')}</ul>` : '';
    const description = node.description ? `<p class="tree-description">${escapeHtml(node.description)}</p>` : '';
    const technical = node.details
      ? `<details class="tree-technical"><summary>Review compatibility details</summary>${checklist(node.details)}</details>` : '';
    const nextSteps = node.requirements
      ? `<details class="tree-confirm"><summary>Check compatibility to see install steps</summary>
         ${checklist(node.requirements)}
         <label class="tree-attest"><input type="checkbox" autocomplete="off"> ${escapeHtml(confirmSetup)}</label>
         <div class="tree-ready">
           ${actions}
           <details class="tree-technical"><summary>First-test guidance</summary>${checklist(node.guidance, 'ol')}</details>
         </div>
       </details>`
      : actions;
    return `<section class="tree-panel${id === tree.start ? ' tree-start' : ''}" id="${panelId(id)}" tabindex="-1" aria-labelledby="${panelId(id)}-title">
  ${progress(tree.steps, node.stage)}
  ${back}
  <h2 id="${panelId(id)}-title">${escapeHtml(node.title)}</h2>
  ${description}
  ${node.qualification ? `<p class="tree-qualification">${escapeHtml(node.qualification)}</p>` : ''}
  ${technical}
  ${options ? `<ul class="tree-choices">${options}</ul>` : ''}
  ${id===tree.start ? '<p class="all-workflows"><a href="#capabilities">Explore all workflows</a> · <a href="/pricing">Compare plans</a></p>' : ''}
  ${nextSteps}
  ${node.test ? `<p class="test-note"><strong>First test after setup</strong> <code>${escapeHtml(node.test.command)}</code></p><p>${escapeHtml(node.test.expected)}</p>` : ''}
  ${node.upgrade ? `<p class="scope-note">${escapeHtml(node.upgrade.text)}</p>` : ''}
</section>`;
  }).join('\n');
}

export function communityMarkdown(tree) {
  const path = origin + tree.path;
  const markdownLink = ({ label, href }) => `[${label}](${new URL(href, path).href})`;
  const blocks = [
    '# Observa Community Tree',
    `Decision schema version ${tree.schemaVersion}. [JSON decision tree](${origin + tree.formats.json}) · [Getting Started](${path})`,
    tree.instructions,
    tree.protection.pairing.instructions,
    '### Plans',
    tree.totals, scope.Edge, scope.Lite, tree.handoff, tree.setup, '[Sign in to Observa]('+tree.products[0].dashboard+') · [Subscriptions for signed-in owners]('+tree.products[0].subscriptions+')',
    ...tree.plans.map(plan => plan.name + ' · USD ' + plan.price + ' · ' + plan.terms),
    '### Qualified examples',
    ...tree.capabilities.map(row => [row.title, row.runtime, row.product + " " + row.requiredVersion, row.plan, row.availability, row.detail, row.expected, row.customization, row.install || row.href, row.firstTest].join(' · ')),
    '### Standard · Workflow Permissions Manager', standard.pricing, standard.setup, standard.filesystem, standard.messaging, standard.limits,
    'OpenClaw · Basic invoice review. Keep existing Standard installations pinned.',
    ...tree.standard.additionalControls.map(c=>'Claude Messages API · Standard · '+c.label+' — '+c.description),
    ...tree.protection.pairing.routes.map(r => r.runtime + (r.status === "paused" ? " · Paused" : "") + " · " + r.edge + " with " + r.lite + " · " + r.source),
    'Steps: ' + tree.steps.join(' → '),
    tree.authority,
    `Start at [${tree.nodes[tree.start].title}](${path}#${panelId(tree.start)}).`
  ];
  for (const [id, node] of Object.entries(tree.nodes)) {
    blocks.push(`## ${node.title} — \`${id}\``);
    if (node.status) blocks.push(`Status: \`${node.status}\``);
    blocks.push('Step: ' + node.stage);
    if (node.description) blocks.push(node.description);
    if (node.qualification) blocks.push(node.qualification);
    if (node.details) blocks.push(node.details.map(item => '- ' + item).join('\n'));
    if (node.choices) {
      blocks.push(node.choices.map(({ next, label, description }) =>
        `- ${markdownLink({ label, href: '#' + panelId(next) })} → \`${next}\`${description ? '. ' + description : ''}`
      ).join('\n'));
    }
    if (node.test) blocks.push('First test after setup: `'+node.test.command+'` · '+node.test.expected);
    if (node.upgrade) blocks.push(node.upgrade.text);
    if (node.requirements) {
      blocks.push('Confirm that your setup meets these requirements before opening the install and test steps.', node.requirements.map(item => '- ' + item).join('\n'));
    }
    if (node.packages) blocks.push(node.packages.map(spec => '- \`' + spec + '\`').join('\n'));
    if (node.guidance) blocks.push(node.guidance.map((item, index) => `${index + 1}. ${item}`).join('\n'));
    if (node.links) blocks.push(node.links.map(item => '- ' + markdownLink(item)).join('\n'));
  }
  const { demo, ...resources } = tree.resources;
  blocks.push('## Resources', Object.values(resources).map(item => '- ' + markdownLink(item)).join('\n'),
    `- ${markdownLink(resources.feedback.channel)}`,
    `- ${markdownLink(demo)} (${demo.status}). ${markdownLink(demo.guide)}`);
  return blocks.join('\n\n') + '\n';
}

import { explorer } from './capabilities.mjs';
export function communityPage(template, tree) {
  return template.replace("<!-- explorer -->", explorer(tree.capabilities, escapeHtml)).replace('<!-- community-tree -->', communityHtml(tree))
    .replace('<!-- community-authority -->', escapeHtml(tree.authority))
    .replace('<!-- community-feedback-action -->', renderLink(tree.resources.feedback.channel, ' data-feedback-endpoint'))
    .replace('<!-- community-demo-action -->', renderLink(tree.resources.demo.guide))
    .replaceAll(/<!-- community-link:(\w+) -->/g, (_, name) => renderLink(tree.resources[name]));
}
