import { labelActions } from './actions.mjs';
import { commercial, videos } from './commercial.mjs';
import { communityPage, communityRoute } from './community-tree.mjs';
import { discoveryFiles, readCommunityTree } from './discovery.mjs';
import { canonicalRoutes, historicalRoutes, legacyRoutes, primaryLinks, footerLinks, fileForRoute } from './site-contract.mjs';
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = join(projectRoot, "dist");

const publicFiles = [
  ...canonicalRoutes.map(fileForRoute),
  ...historicalRoutes.map(fileForRoute),
  ...legacyRoutes.map(([source]) => fileForRoute(source)),
  "404.html",
  "styles.css",
  "release-status.js",
  "site.js",
  "community-tree.js",
  "feedback.js",
  "favicon.ico",
  "favicon.svg",
  "observa-audit-mode-dogfood-demo-polished.pdf",
  "sample-assessment.pdf",
  "og-governance.png",
  "og-private-beta.png",
  "thumbnail.png",
  "workflow-proof-panel.png",
  "_redirects",
  "_headers",
  "robots.txt",
  "sitemap.xml"
];

const publicDirectories = ["assets"];

const routeByFile = Object.fromEntries([
  ...canonicalRoutes.map(route => [fileForRoute(route), route]),
  ...historicalRoutes.map(route => [fileForRoute(route), route]),
  ...legacyRoutes.map(([from, to]) => [fileForRoute(from), to])
]);

function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function matchContent(html, expression) {
  return html.match(expression)?.[1]?.trim() || "";
}

function withBreadcrumb(html, route) {
  const article = route?.startsWith('/engineering-journal/');
  const technical = ['/docs','/trust','/evidence','/releases','/engineering-journal','/modular-governance',
    '/observa/cli','/observa/pairing','/observa/troubleshooting','/observa/edge-basic','/observa/compatibility',
    '/observa/install','/observa/customer-tests','/observa/licensing','/observa/claude','/observa/n8n','/observa/openclaw'];
  const parent = article ? ['/engineering-journal','Engineering Journal'] :
    technical.includes(route) ? ['/developers','Engineering'] :
    ['/observa/edge','/observa/lite'].includes(route) ? ['/observa','Products'] : null;
  if (!parent) return html;
  const title = matchContent(html, /<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g,' ');
  const path = `<nav class="crumbs" aria-label="Breadcrumb"><div class="wrap"><a href="/">Home</a> /
    <a href="${parent[0]}">${parent[1]}</a> / <span aria-current="page">${title}</span></div></nav>`;
  return html.replace(/<main\b[^>]*>/, opening=>opening+path);
}

function renderPrimaryNav(html, fileName) {
  const navigation = primaryLinks.map(([href, label]) => {
    const current = fileForRoute(href) === fileName ? ' aria-current="page"' : '';
    return `<a href="${escapeAttribute(href)}"${current}>${escapeAttribute(label)}</a>`;
  }).join("");
  const footer = footerLinks.map(([href,label]) =>
    `<a href="${escapeAttribute(href)}">${escapeAttribute(label)}</a>`).join('');
  return html.replace(/(<nav class="launch-footer"[^>]*>)[\s\S]*?(<\/nav>)/,
    (_, opening, closing) => opening + footer + closing)
    .replace(/(<nav id="primary-nav"[^>]*>)[\s\S]*?(<\/nav>)/,
    (_, opening, closing) => opening + navigation + closing);
}

function enrichMetadata(html, fileName) {
  if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(html)) return html;

  const title = matchContent(html, /<title>([\s\S]*?)<\/title>/i).replace(/<[^>]+>/g, "");
  const description = matchContent(html, /<meta\s+name="description"\s+content="([^"]*)"/i);
  const route = routeByFile[fileName];
  const canonical = `https://mcphersonai.com${route}`;
  const tags = [];
  if (['/', '/observa', '/observa/edge', '/observa/lite'].includes(route)) {
    const products = ['Edge', 'Lite'].filter(name => !route.startsWith('/observa/') || route.endsWith(name.toLowerCase()));
    const origin = 'https://mcphersonai.com';
    const detail = products.length === 1;
    const publisher = {'@type':'Organization', name:'McPherson AI LLC', url:origin + '/'};
    const entries = products.map(name => ({
      '@id': origin + '/observa/' + name.toLowerCase() + '#software',
      description: name === 'Edge'
        ? 'Control supported AI agent actions with local permissions on enrolled workflow paths.'
        : 'Independently compare a supported file or record with the expected result using an authorized source.',
      brand: {'@type':'Brand', name:'McPherson AI'},
      image: origin + (name === 'Edge' ? '/assets/video/permissions.jpg' : '/assets/video/flagship.png'),
      '@type': 'Product', name: 'Observa ' + name,
      url: 'https://mcphersonai.com/observa/' + name.toLowerCase(),
      ...(detail ? {offers: tree.products.find(p=>p.name==='Observa '+name).editions.filter(plan => plan.availability === "InStock").map(plan => ({
        '@type': 'Offer', name: name + ' ' + plan.name, description: plan.terms,
        url: plan.dashboard || 'https://mcphersonai.com/observa/install', priceCurrency: 'USD', price: plan.price, availability: 'https://schema.org/' + plan.availability,
        ...(plan.name === 'Standard' ? {priceSpecification: {'@type': 'UnitPriceSpecification',
          priceCurrency: 'USD', price: plan.price, billingDuration: 'P1M'}} : {})
      }))} : {})
    }));
    // Only a single-product page represents a purchasable selection.
    const graph = detail ? entries : [{
      '@type':'ItemList', itemListElement: entries.map((item, i) =>
        ({'@type':'ListItem', position:i+1, name:item.name, url:item.url,
          description:item.description, image:item.image, item:{'@id':item['@id']}}))
    }];
    if (detail) {
      const product = entries[0];
      const lite = product.name === 'Observa Lite';
      // Keep the package metadata and commercial terms on one entity.
      if (lite) html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
        (_, json) => {
          Object.assign(product, {...JSON.parse(json), ...product});
          return '';
        });
      Object.assign(product, {'@type':['Product','SoftwareApplication'], publisher,
        applicationCategory:lite ? 'DeveloperApplication' : 'SecurityApplication',
        operatingSystem:product.operatingSystem || 'macOS ARM64 (see runtime-specific compatibility)'});
    }
    graph.push(...videos.filter(video => html.includes(new URL(video.contentUrl).pathname)));
    tags.push('<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org','@graph':graph}) + '</script>');
  }

  if (!/<link\s+rel=["']canonical["']/i.test(html)) {
    tags.push(`<link rel="canonical" href="${canonical}">`);
  }
  if (!/<meta\s+property=["']og:type["']/i.test(html)) {
    tags.push('<meta property="og:type" content="website">');
  }
  if (!/<meta\s+property=["']og:site_name["']/i.test(html)) {
    tags.push('<meta property="og:site_name" content="McPherson AI">');
  }
  if (!/<meta\s+property=["']og:title["']/i.test(html)) {
    tags.push(`<meta property="og:title" content="${escapeAttribute(title)}">`);
  }
  if (!/<meta\s+property=["']og:description["']/i.test(html)) {
    tags.push(`<meta property="og:description" content="${escapeAttribute(description)}">`);
  }
  if (!/<meta\s+property=["']og:url["']/i.test(html)) {
    tags.push(`<meta property="og:url" content="${canonical}">`);
  }
  if (!/<meta\s+property=["']og:image["']/i.test(html)) {
    tags.push('<meta property="og:image" content="https://mcphersonai.com/og-governance.png">');
    tags.push('<meta property="og:image:alt" content="McPherson AI Modular Governance">');
  }
  if (!/<meta\s+name=["']twitter:card["']/i.test(html)) {
    tags.push('<meta name="twitter:card" content="summary_large_image">');
    tags.push(`<meta name="twitter:title" content="${escapeAttribute(title)}">`);
    tags.push(`<meta name="twitter:description" content="${escapeAttribute(description)}">`);
    tags.push('<meta name="twitter:image" content="https://mcphersonai.com/og-governance.png">');
  }

  if (tags.length === 0) return html;
  return html.replace("</head>", `${tags.join("\n")}\n</head>`);
}

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });

const tree = await readCommunityTree(projectRoot);

for (const relativePath of publicFiles) {
  const sourcePath = join(projectRoot, relativePath);
  const destinationPath = join(outputRoot, relativePath);
  await mkdir(dirname(destinationPath), { recursive: true });

  if (relativePath.endsWith(".html")) {
    const source = commercial(await readFile(sourcePath, "utf8"));
    const page = relativePath === fileForRoute(communityRoute) ? communityPage(source, tree) : source;
    await writeFile(destinationPath, enrichMetadata(labelActions(renderPrimaryNav(withBreadcrumb(page, routeByFile[relativePath]), relativePath)), relativePath), "utf8");
  } else {
    await cp(sourcePath, destinationPath);
  }
}

for (const relativePath of publicDirectories) {
  await cp(join(projectRoot, relativePath), join(outputRoot, relativePath), { recursive: true });
}

const discovery = await discoveryFiles(outputRoot, tree);
for (const [name, markdown] of discovery) {
  await writeFile(join(outputRoot, name), markdown);
}

console.log(`Built ${publicFiles.length} files, ${discovery.size} generated discovery documents and ${publicDirectories.length} asset directory into dist/.`);
