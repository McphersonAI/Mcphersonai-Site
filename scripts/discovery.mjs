import { guides, lesson } from './guides.mjs';
import {litePublication,retention,plans,editions,dashboard,subscriptions,runtimes,totals,handoff,scope,status,setup} from "./offerings.mjs";
import { commercial, videos } from './commercial.mjs';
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
    const url = new URL(node.getAttribute('href'), node.closest('html')?.querySelector('link[rel=canonical]')?.getAttribute('href') || origin);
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
    // Never present retired package combinations as runnable setup in the generated guide.
    if (['older-examples','openclaw'].includes(section.getAttribute('aria-labelledby'))) {
      blocks.push('Historical only. See [archived instructions]('+origin+'/observa/install#'+section.getAttribute('aria-labelledby')+').');
      continue;
    }
    for (const node of section.querySelectorAll('h2, h3, h4, p, pre, table')) {
      switch (node.tagName) {
        case 'H4': blocks.push('#### ' + node.text); break;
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
  return parse(commercial(await readFile(join(root, name + '.html'), 'utf8')), { blockTextElements: { script: true, style: true } });
}

import { capabilities } from './capabilities.mjs';
export async function readCommunityTree(root) {
  const edges = ['openclaw', 'n8n', 'claude'];
  const guides = ['compatibility', 'install', 'lite', ...edges];
  const [matrix, install, lite, ...edgePages] = await Promise.all(guides.map(name => readPage(root, 'observa/' + name)));
  const tree = communityTree(matrix, install, lite, Object.fromEntries(edges.map((name, index) => [name, edgePages[index]])));
  const products = ['Edge','Lite'].map(name => ({
    name: 'Observa ' + name, verified: '2026-12-27', currency: 'USD',
    purpose: name === 'Edge' ? 'Local Shadow preview or Guard enforcement on enrolled paths' : 'Independent read from an authorized supported source',
    install: origin + '/observa/install' + (name === 'Lite' ? '#lite' : ''),
    firstTest: origin + '/observa/customer-tests#test-one-installation',
    expected: name === 'Edge' ? 'Select the operation in Getting Started for a Shadow walkthrough. The isolated CLI test covers invoice review only.' : 'Signed sample read. MATCH agrees, MISMATCH differs, UNKNOWN means insufficient fresh evidence. Causation remains unknown.',
    dashboard, subscriptions, runtimes:runtimes.filter(row=>row.product===name), editions:editions(name)
  }));
  return { ...tree, plans, products, totals, handoff, setup, videos, capabilities: capabilities(tree) };
}

export async function discoveryFiles(root, providedTree) {
  const pages = ['index', 'observa', 'observa/edge', 'observa/compatibility', 'observa/install', 'releases'];
  const [home, products, edge, compatibility, install, releases] = await Promise.all(
    pages.map(name => readPage(root, name))
  );
  const tree = providedTree ?? await readCommunityTree(root);
  const offers = tree.plans.map(plan => `**${plan.name} — ${plan.price ? '$' + plan.price + ' ' + plan.interval : 'Free'}**. ${plan.terms}`);
  const packageSpecs = install.querySelectorAll('main pre code')
    .flatMap(code => [...code.text.matchAll(/(?:^|\s)(@mcpherson-ai\/[\w-]+@[\w.+-]+)/g)].map(m => m[1]))
    .filter(spec => !spec.includes('-rc.'));
  for (const id of ['n8n-invoice','claude-invoice']) {
    const section = required(install, 'section[aria-labelledby="'+id+'"]');
    packageSpecs.push(required(section,'code').text);
  }
  if (new Set(packageSpecs).size !== 7 || offers.length !== 3) {
    throw new Error('Review the discovery catalog against the installation guide and plan cards.');
  }

  const topics = Object.entries(guides).map(([route, guide]) => {
    const section = parse(lesson(route));
    const link = '[' + guide.title + '](' + origin + '/' + route + '#practice)';
    const body = section.querySelectorAll('p,li').slice(1).map(inline).join('\n\n');
    return {link, body};
  });
  const catalog = [
    '# McPherson AI — Observa',
    '> ' + required(home, '.hero h1').text.trim() + ' ' + required(home, '.hero .lead').text,
    'Edge and Lite are local-first products. Adopt either independently or pair them locally where supported.',
    ...required(home, 'section[aria-labelledby="built-on"]').querySelectorAll('article').map(card =>
      '**' + required(card, 'h3').text + '.** ' + required(card, 'p').text
    ),
    ...required(products, 'section[aria-labelledby="questions"]').querySelectorAll('details').map(d =>
      '### '+required(d,'summary').text+'\n\n'+inline(required(d,'p'))),
    inline(required(products, '#n8n-coverage-summary')),
    '**' + required(edge, '#start-in-shadow').text + '.** ' + required(edge, '#start-in-shadow + p').text,
    litePublication, tree.protection.pairing.instructions,
    'Earlier enrollment commands are for historical reference only. Do not use them to start a purchase. References to private qualification or test-only enrollment in bundled guides describe pre-release testing. Existing production Standard profiles must stay pinned.',
    tree.standard.pricing, tree.standard.setup, tree.standard.filesystem, tree.standard.messaging, tree.standard.limits, ...tree.standard.additionalControls.map(c => c.surface + ' · ' + c.label + ' · ' + c.description),
    '### Practical guides',
    topics.map(t => '- ' + t.link).join('\n'),
    '[Full reference including setup, compatibility and examples](' + origin + '/llms-full.txt)',
    '### First tests',
    ...tree.products.map(p => p.name + ' · ' + p.purpose + '. [Install](' + p.install + ') · [Test](' + p.firstTest + ') · ' + p.expected),
    'Only enrolled paths are covered. Guard can restrict a supported request even after unwanted instructions. No universal prompt injection protection. Customers choose when to update compatible software.',
    ...videos.map(v => '[' + v.name + '](' + v.contentUrl + ') · ' + v.description + ' ' + v.transcript),
    '### Availability and plans',
    status, scope.Edge, scope.Lite, totals, handoff, setup, '[Sign in to Observa]('+dashboard+') · [Subscriptions for signed-in owners]('+subscriptions+')',
    inline(required(releases, 'section[aria-labelledby="standard-release"] [data-setup-hold]')),
    ...offers, retention.Edge, retention.Lite, retention.Standard,
    'Existing subscriptions keep their agreed terms. Keep paid installations on their approved versions.',
    '### Public npm references for Basic',
    Array.from(new Set(packageSpecs)).map(spec => (runtimes.some(r=>r.product==='Edge' && spec===r.package+'@'+r.passVersion) ? '- Existing invoice profiles only. ' : spec.includes('openclaw') ? '- Historical only. Setup and pairing paused. ' : spec.endsWith('lite@0.6.1') ? '- Claude Edge 0.7.0 invoice pairing only. ' : '- ') + '`' + spec + '`').join('\n'),
    "### Stable installation limits\n\nChoose a bounded file operation, fixed non-elevated printf or an enrolled Slack, Telegram or WhatsApp tool on n8n, Claude Agent SDK or Claude Messages API. These runtimes support enrolled invoice review under Basic. Keep production Standard installations on their current exact versions. Active production-signed migration remains unverified. OpenClaw setup and pairing are paused. Earlier instructions are historical only. Use the matching stable versions listed above. Do not select next for pairing. Controlled messaging does not prove delivery. Historical n8n Meta acceptance ended in delivery failure 131031.",
    '## Documentation',
    [
      ['WhatsApp runtime qualification', '/observa/compatibility#whatsapp-candidate'],
      ['Community Tree decision graph (JSON)', tree.formats.json],
      ['Community Tree guide (Markdown)', tree.formats.markdown],
      ['Getting Started with the Community Tree', tree.path],
      ['Installation commands and local tests (Markdown)', '/observa/install.md'],
      ['Compatibility matrix and pairing scope (Markdown)', '/observa/compatibility.md'],
      ['Developer Center', '/developers'],
      ['Use Cases', '/use-cases'],
      ['Pricing', '/pricing'],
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
      ['Building self-service governance through the Observa Wizard', '/engineering-journal/self-service-ai-governance-wizard'],
    ].map(([label, path]) => '- [' + label + '](' + origin + path + ')').join('\n'),
    '## Public GitHub resources',
    '- [McPherson AI on GitHub](https://github.com/McphersonAI)\n' +
      '- [Historical OpenClaw Governance Connector 0.13.0](https://github.com/McphersonAI/mcpherson-governance-openclaw/releases/tag/v0.13.0)',
      '- [Historical OpenClaw installer and ClawHub reference only — setup paused](https://mcphersonai.com/observa/install#clawhub)'
  ].join('\n\n') + '\n';

  return new Map([
    ['llms.txt', catalog],
    ['llms-full.txt', [catalog, ...topics.map(t=>'## '+t.link+'\n\n'+t.body),
      guideMarkdown(install), guideMarkdown(compatibility), communityMarkdown(tree)].join('\n\n')],
    [tree.formats.json.slice(1), JSON.stringify(tree, null, 2) + '\n'],
    [tree.formats.markdown.slice(1), communityMarkdown(tree)],
    ['observa/install.md', guideMarkdown(install)],
    ['observa/compatibility.md', guideMarkdown(compatibility)]
  ]);
}
