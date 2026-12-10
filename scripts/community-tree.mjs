const origin = 'https://mcphersonai.com';
export const communityRoute = '/observa/community';
const compatibility = '/observa/compatibility';
const tests = '/observa/customer-tests';
const feedback = '#feedback';
const link = (label, href) => ({ label, href: href.startsWith('#') ? communityRoute + href : href });
const choice = (id, label, next, description) => ({ id, label, description, next });
const question = (stage, title, description, choices, details, links) =>
  ({ stage, title, description, choices, details, links });
const outcome = (status, title, description, links, guidance, packages, requirements) =>
  ({ stage: 'Next steps', status, title, description, links, guidance, packages, requirements });
const confirmSetup = 'I’ve checked the requirements. Show install and test steps.';
const matchSource = 'Match one of these source configurations.';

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
    ['claude-messages', 'Claude Messages SDK', 'claude'],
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
    return [id, { label, host, boundary, product, installLink, packageSpec, actions, binding }];
  }));
  const matrixLink = link('Check the compatibility matrix', compatibility + '#qualified-installations');
  const limits = link('Read the evidence limits', '/evidence#limitations');
  const giveFeedback = link('Share a compatibility gap', feedback);
  const standalone = link('Run the standalone test', tests + '#test-one-installation');
  const start = 'objective';
  const authority = 'This guide checks fit from your answers. Setup, source access, pairing and any move from Shadow to Guard require the appropriate local owner authorization.';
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
  const runtimeChoice = (nextPrefix) => [
    ...modules.slice(0, -1).map(([id, label]) => choice(id, label, nextPrefix + id)),
    choice('other', 'Another runtime', 'outside-scope'),
    choice('unknown', 'I’m still choosing', 'unknown-configuration')
  ];
  const setupRequirements = profile => [profile.packageSpec, profile.host, profile.boundary, ...profile.actions];
  const pairedRequirements = profile => [
    'Use a separate Lite home on a qualified host with the coordinated Lite package.',
    profiles.lite.packageSpec, profiles.lite.host,
    'Confirm authorized read access to the same physical source and the exact record or file for this action.',
    profile.binding
  ];
  const liteSourceChoices = ['inventory', 'odoo', 'local'].map(id => {
    const item = required(lite, `li[data-community-source="${id}"]`);
    const name = required(item, 'strong').text;
    return choice(id, name.replace(/\.$/, ''), 'lite-source-ready', item.text.slice(name.length).trim());
  });
  const liteAuthorization = 'Confirm owner-authorized read access to the exact sample record or physical file you want to check.';
  const fitQuestion = (profile, next) => question(
    'Compatibility', `Does your setup match ${profile.label}’s qualified configuration?`,
    'Check your host, versions and the specific action or source you plan to use.',
    [choice('match', 'Everything matches', next), ...matchOptions],
    setupRequirements(profile),
    [link('Check the product guide', profile.product), matrixLink]
  );
  const nodes = {
    [start]: question('Objective', 'What do you want to govern?', undefined, [
      choice('control', 'Control an agent action', 'edge-runtime', 'Use Edge to evaluate a covered request before it runs.'),
      choice('verify', 'Verify a business outcome', 'lite-host', 'Use Lite to check what an authorized source actually shows.'),
      choice('both', 'Control an action and verify its outcome', 'paired-runtime', 'Use Edge and Lite together when the action and source can pair.'),
      choice('explore', 'Explore my options', 'explore', 'Compare your options before choosing a setup.')
    ]),
    'edge-runtime': question('Compatibility', 'Where does the action run?', 'Select the runtime that runs the action you want to govern.', runtimeChoice('edge-')),
    'paired-runtime': question('Compatibility', 'Where does the action run?', 'Select the runtime that runs the action you want to govern and verify.', runtimeChoice('paired-')),
    'lite-host': fitQuestion(profiles.lite, 'lite-source'),
    'lite-source': question('Compatibility', 'What source holds the outcome?', 'Select a source covered by the Lite product guide.', [
      ...liteSourceChoices,
      ...sourceOptions
    ], undefined, [link('Read the supported source guide', '/observa/lite#choose-a-supported-source')]),
    'lite-source-ready': question('Compatibility', 'Can Lite read the selected source?', liteAuthorization, [
      choice('ready', 'I have authorized read access', 'lite-result'), ...sourceReadyOptions
    ]),
    'lite-result': {
      ...outcome('recommended', 'Observa Lite',
        'Use Lite to make a fresh read and compare it with the expected state. A matching observation leaves causation unknown.',
        [link('Install Lite', profiles.lite.installLink), standalone, link('Choose and configure your source', '/observa/lite#choose-a-supported-source'), limits],
        ['Install and configure Lite in an owner-controlled local home.', 'Run the standalone test and inspect the signed observation.'],
        [profiles.lite.packageSpec],
        [...setupRequirements(profiles.lite), liteAuthorization]),
      eligibleSources: liteSourceChoices.map(({ label, description }) => label + '. ' + description)
    },
    explore: outcome('explore', 'Explore Observa',
      'Start with one covered action or one outcome you can check independently.',
      [link('Compare Edge and Lite', '/observa'), matrixLink, link('Review plans and pricing', '/observa#plans'), limits]),
    'outside-scope': outcome('outside-scope', 'This configuration is outside the qualified matrix',
      'Use the matrix and runtime guides to find a qualified host, version, surface and action or source.',
      [matrixLink, giveFeedback]),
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
  for (const [id, profile] of Object.entries(profiles).filter(([id]) => id !== 'lite')) {
    nodes['edge-' + id] = fitQuestion(profile, 'edge-result-' + id);
    nodes['edge-result-' + id] = outcome('recommended', `Observa Edge for ${profile.label}`,
      'Start in Shadow and inspect the covered request with zero target dispatches. Guard on the qualified route requires explicit local owner consent.',
      [link('Install Edge', profile.installLink), standalone, link('Review runtime coverage', profile.product), limits],
      ['Install Edge for your runtime.', 'Run the standalone test on a synthetic or staging target and inspect the result.'],
      [profile.packageSpec], setupRequirements(profile));
    nodes['paired-' + id] = fitQuestion(profile, 'paired-source-' + id);
    nodes['paired-source-' + id] = question('Compatibility', 'Can Lite read the paired source?',
      'Confirm the Lite host requirements and the exact owner-authorized source for this action.',
      [
        choice('ready', 'The Lite host and source match, and I have authorized access', 'paired-result-' + id),
        ...sourceReadyOptions, sourceOptions[0],
        choice('different-host', 'My Lite host or version differs', 'outside-scope')
      ],
      pairedRequirements(profile),
      [link('Review pairing scope', compatibility + '#membership-and-selection'), link('Review runtime coverage', profile.product)]
    );
    nodes['paired-result-' + id] = outcome('recommended', `Edge for ${profile.label} and Lite`,
      'Start both modules independently. Pair a separate Lite home to the same physical source as the covered Edge action. Edge and Lite supply distinct evidence, and causal attribution remains unknown.',
      [
        link('Install Edge', profile.installLink), link('Install Lite', profiles.lite.installLink), standalone,
        link('Enroll the matching source', tests + '#enroll-a-source-for-optional-pairing'),
        link('Run the reciprocal pairing checks', tests + '#reciprocal'), limits
      ],
      [
        'Use the coordinated package versions for both modules and start Edge in Shadow.',
        'Run standalone tests, confirm the identities and binding locally, then pair and test in both directions. The readiness check dispatches zero business actions.'
      ],
      [profile.packageSpec, profiles.lite.packageSpec],
      [...setupRequirements(profile), ...pairedRequirements(profile)]);
  }
  return {
    schemaVersion: 1,
    path: communityRoute,
    instructions: 'Begin at start. At a question, select a choice only when the answer is known and follow next. Ask for missing information or use an explicit unknown choice. A recommendation requires a terminal node with status recommended and all of its requirements met. When eligibleSources is present, one source must match. Resolve href values against the site origin.',
    authority,
    start,
    nodes,
    resources: {
      docs: link('Product documentation', '/docs#stable-guides'),
      announcements: link('Release announcements', '/releases#standard-release'),
      journal: link('Engineering Journal', '/engineering-journal'),
      plans: link('Plans and pricing', '/observa#plans'),
      customization: link('Eligible customization', '/getting-started#dashboard-wizard'),
      feedback: link('Private product feedback', feedback),
      demo: { status: 'planned', ...link('n8n demonstration', '#n8n-demo'), guide: link('n8n runtime guide', '/observa/n8n') }
    }
  };
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const panelId = id => 'tree-' + id;
const renderLink = ({ label, href }) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;

export function communityHtml(tree) {
  return Object.entries(tree.nodes).map(([id, node]) => {
    const list = (items, tag) => items?.length
      ? `<${tag} class="tree-checklist">${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</${tag}>`
      : '';
    const options = node.choices?.map(({ next, label, description }) =>
      `<li><a class="tree-choice" href="#${panelId(next)}"><strong>${escapeHtml(label)}</strong>${description ? `<span>${escapeHtml(description)}</span>` : ''}</a></li>`
    ).join('');
    const actions = node.links ? `<ul class="tree-links">${node.links.map(action => `<li>${renderLink(action)}</li>`).join('')}</ul>` : '';
    const description = node.description ? `<p class="tree-description">${escapeHtml(node.description)}</p>` : '';
    const eligibleSources = node.eligibleSources
      ? `<p class="tree-condition">${matchSource}</p>${list(node.eligibleSources, 'ul')}`
      : '';
    const nextSteps = node.requirements
      ? `<p class="tree-condition">Recommended when your setup meets these requirements.</p>
         ${list(node.requirements, 'ul')}
         ${eligibleSources}
         <details class="tree-confirm"><summary>${escapeHtml(confirmSetup)}</summary>${description}${list(node.guidance, 'ol')}${actions}</details>`
      : actions;
    return `<section class="tree-panel${id === tree.start ? ' tree-start' : ''}" id="${panelId(id)}" tabindex="-1" aria-labelledby="${panelId(id)}-title">
  <p class="tree-stage">${escapeHtml(node.stage)}</p>
  <h2 id="${panelId(id)}-title">${escapeHtml(node.title)}</h2>
  ${node.requirements ? '' : description}
  ${list(node.details, 'ul')}
  ${options ? `<ul class="tree-choices">${options}</ul>` : ''}
  ${nextSteps}
  ${id === tree.start ? '' : '<a class="tree-reset" href="#tree-objective">Change your objective</a>'}
</section>`;
  }).join('\n');
}

export function communityMarkdown(tree) {
  const path = origin + tree.path;
  const markdownLink = ({ label, href }) => `[${label}](${new URL(href, path).href})`;
  const blocks = [
    '# Observa Community Tree',
    `Decision schema version ${tree.schemaVersion}. [JSON decision tree](${path}.json) · [Interactive guide](${path})`,
    tree.instructions,
    tree.authority,
    `Start at [${tree.nodes[tree.start].title}](${path}#${panelId(tree.start)}).`
  ];
  for (const [id, node] of Object.entries(tree.nodes)) {
    blocks.push(`## ${node.title} — \`${id}\``);
    if (node.status) blocks.push(`Status: \`${node.status}\``);
    if (node.description) blocks.push(node.description);
    if (node.details) blocks.push(node.details.map(item => '- ' + item).join('\n'));
    if (node.choices) {
      blocks.push(node.choices.map(({ next, label, description }) =>
        `- ${markdownLink({ label, href: '#' + panelId(next) })} → \`${next}\`${description ? '. ' + description : ''}`
      ).join('\n'));
    }
    if (node.requirements) {
      blocks.push('Recommended when your setup meets these requirements.', node.requirements.map(item => '- ' + item).join('\n'));
    }
    if (node.eligibleSources) blocks.push(matchSource, node.eligibleSources.map(item => '- ' + item).join('\n'));
    if (node.packages) blocks.push(node.packages.map(spec => '- \`' + spec + '\`').join('\n'));
    if (node.guidance) blocks.push(node.guidance.map((item, index) => `${index + 1}. ${item}`).join('\n'));
    if (node.links) blocks.push(node.links.map(item => '- ' + markdownLink(item)).join('\n'));
  }
  const { demo, ...resources } = tree.resources;
  blocks.push('## Resources', Object.values(resources).map(item => '- ' + markdownLink(item)).join('\n'),
    `- ${markdownLink(demo)} (planned). ${markdownLink(demo.guide)}`);
  return blocks.join('\n\n') + '\n';
}

export function communityPage(template, tree) {
  return template.replace('<!-- community-tree -->', communityHtml(tree))
    .replace('<!-- community-authority -->', escapeHtml(tree.authority))
    .replaceAll(/<!-- community-link:(\w+) -->/g, (_, name) => renderLink(tree.resources[name]));
}
