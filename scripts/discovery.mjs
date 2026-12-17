import { communityTree, communityMarkdown } from './community-tree.mjs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'node-html-parser';

const origin = 'https://mcphersonai.com';

function required(root, selector) {
  const node = root.querySelector(selector);
  if (!node) throw new Error('Missing discovery source: ' + selector);
  return node;
}

// The two guides use paragraphs, code blocks and a simple compatibility table.
function inline(node) {
  if (node.nodeType === 3) return node.text;
  if (node.tagName === 'CODE') return '`' + node.text + '`';
  const label = node.childNodes.map(inline).join('');
  if (node.tagName === 'A') {
    const url = new URL(node.getAttribute('href'), origin);
    return '[' + label + '](' + url.href + ')';
  }
  return label;
}

function tableMarkdown(table) {
  const rows = table.querySelectorAll('tr').map(row =>
    row.querySelectorAll('th, td').map(cell => inline(cell).trim().replaceAll('|', '\\|'))
  );
  const [header, ...body] = rows;
  return [header, header.map(() => '---'), ...body]
    .map(cells => '| ' + cells.join(' | ') + ' |').join('\n');
}

function guideMarkdown(page) {
  const main = required(page, 'main');
  const blocks = [
    '# ' + required(main, 'h1').text,
    inline(required(main, '.lead'))
  ];
  for (const section of main.querySelectorAll('section[aria-labelledby]')) {
    for (const node of section.querySelectorAll('h2, h3, p, pre, table')) {
      switch (node.tagName) {
        case 'H3': blocks.push('### ' + node.text); break;
        case 'H2': blocks.push('## ' + node.text); break;
        case 'PRE': blocks.push('```sh\n' + node.text + '\n```'); break;
        case 'TABLE': blocks.push(tableMarkdown(node)); break;
        case 'P': blocks.push(inline(node)); break;
      }
    }
  }
  return blocks.join('\n\n') + '\n';
}

async function readPage(root, name) {
  return parse(await readFile(join(root, name + '.html'), 'utf8'), { blockTextElements: { script: true, style: true } });
}

export async function readCommunityTree(root) {
  const edges = ['openclaw', 'n8n', 'claude'];
  const guides = ['compatibility', 'install', 'lite', ...edges];
  const [matrix, install, lite, ...edgePages] = await Promise.all(guides.map(name => readPage(root, 'observa/' + name)));
  return communityTree(matrix, install, lite, Object.fromEntries(edges.map((name, index) => [name, edgePages[index]])));
}

export async function discoveryFiles(root, providedTree) {
  const pages = ['index', 'observa', 'observa/edge', 'observa/compatibility', 'observa/install', 'releases'];
  const [home, products, edge, compatibility, install, releases] = await Promise.all(
    pages.map(name => readPage(root, name))
  );
  const tree = providedTree ?? await readCommunityTree(root);
  const plans = required(products, 'section[aria-labelledby="plans"]');
  const offers = plans.querySelectorAll('article').map(card => {
    const [price, ...features] = card.querySelectorAll('p').map(node => node.text.trim());
    return '**' + required(card, 'h3').text + ' — ' + price + '**. ' + features.join(' ');
  });
  const packageSpecs = install.querySelectorAll('main pre code')
    .flatMap(code => [...code.text.matchAll(/(?:^|\s)(@mcpherson-ai\/[\w-]+@[\w.+-]+)/g)].map(m => m[1]))
    .filter(spec => !spec.includes('-rc.'));
  if (new Set(packageSpecs).size !== 4 || offers.length !== 3) {
    throw new Error('Review the discovery catalog against the installation guide and plan cards.');
  }

  const catalog = [
    '# McPherson AI — Observa',
    '> ' + required(home, '.hero h1').text.trim() + '. ' + required(home, '.hero .lead').text,
    'Edge and Lite are local-first products. Adopt either independently or pair them locally where supported.',
    ...required(home, 'section[aria-labelledby="built-on"]').querySelectorAll('article').map(card =>
      '**' + required(card, 'h3').text + '.** ' + required(card, 'p').text
    ),
    inline(required(products, '#n8n-coverage-summary')),
    '**' + required(edge, '#start-in-shadow').text + '.** ' + required(edge, 'section[aria-labelledby="start-in-shadow"] p').text,
    required(compatibility, 'section[aria-labelledby="membership-and-selection"] p').text,
    tree.protection.pairing.instructions,
    'Earlier enrollment commands are for historical reference only. Do not use them to start a purchase. References to private qualification or test-only enrollment in bundled guides describe pre-release testing. Existing production Standard profiles must stay pinned.',
    tree.standard.pricing, tree.standard.setup, tree.standard.filesystem, tree.standard.messaging, tree.standard.limits, ...tree.standard.additionalControls.map(c => c.surface + ' · ' + c.label + ' · ' + c.description),
    '### Availability and plans',
    inline(required(releases, 'section[aria-labelledby="standard-release"] p')),
    ...offers,
    required(plans, '.grid + p').text,
    '### Public npm installations',
    Array.from(new Set(packageSpecs)).map(spec => '- `' + spec + '`').join('\n'),
    "### Stable installation limits\n\nChoose a bounded file operation, fixed non-elevated printf or an enrolled Slack, Telegram or WhatsApp tool on n8n, OpenClaw, Claude Agent SDK or Claude Messages API. All four support enrolled invoice review under Basic. Keep production Standard installations on their current exact versions. Active production-signed migration remains unverified. Connector 0.13.0 includes the exact OpenClaw Edge 1.7.0 installer. Download it from GitHub if ClawHub still shows an earlier version. Use a fresh observation profile on OpenClaw 2026.10.9. Keep the dedicated Edge profile separate. The secondary Edge Basic installer 1.7.0 exports the same archive. Confirm the package with npm ls because the launcher displays 1.6.0. Use the matching stable versions listed above. Do not select next for pairing. Controlled messaging does not prove delivery. Historical n8n Meta acceptance ended in delivery failure 131031.",
    '## Documentation',
    [
      ['WhatsApp runtime qualification', '/observa/compatibility#whatsapp-candidate'],
      ['Community Tree decision graph (JSON)', tree.formats.json],
      ['Community Tree guide (Markdown)', tree.formats.markdown],
      ['Getting Started with the Community Tree', tree.path],
      ['Installation commands and local tests (Markdown)', '/observa/install.md'],
      ['Compatibility matrix and pairing scope (Markdown)', '/observa/compatibility.md'],
      ['Product documentation', '/docs'],
      ['Observa terms', '/observa#observa-terms'],
      ['Dashboard and Wizard setup', '/getting-started#dashboard-wizard'],
      ['Failure behavior and data handling', '/trust#failure'],
      ['Current Edge Basic qualification', '/evidence#edge-basic-evidence'],
      ['Observa Edge', '/observa/edge'],
      ['Observa Lite', '/observa/lite'],
      ['Testing standalone and paired installations', '/observa/customer-tests'],
      ['Release status and package history', '/releases'],
      ['Engineering Journal', '/engineering-journal'],
    ].map(([label, path]) => '- [' + label + '](' + origin + path + ')').join('\n'),
    '## Public GitHub resources',
    '- [McPherson AI on GitHub](https://github.com/McphersonAI)\n' +
      '- [Stable OpenClaw Governance Connector 0.13.0](https://github.com/McphersonAI/mcpherson-governance-openclaw/releases/tag/v0.13.0)',
      '- [Edge Basic installer 1.7.0 and ClawHub instructions](https://mcphersonai.com/observa/install#clawhub)'
  ].join('\n\n') + '\n';

  return new Map([
    ['llms.txt', catalog],
    [tree.formats.json.slice(1), JSON.stringify(tree, null, 2) + '\n'],
    [tree.formats.markdown.slice(1), communityMarkdown(tree)],
    ['observa/install.md', guideMarkdown(install)],
    ['observa/compatibility.md', guideMarkdown(compatibility)]
  ]);
}
