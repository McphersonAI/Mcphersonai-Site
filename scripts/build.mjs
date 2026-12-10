import { communityPage, communityRoute } from './community-tree.mjs';
import { discoveryFiles, readCommunityTree } from './discovery.mjs';
import { canonicalRoutes, historicalRoutes, legacyRoutes, primaryLinks, fileForRoute } from './site-contract.mjs';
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

function renderPrimaryNav(html, fileName) {
  const navigation = primaryLinks.map(([href, label]) => {
    const current = fileForRoute(href) === fileName ? ' aria-current="page"' : '';
    return `<a href="${escapeAttribute(href)}"${current}>${escapeAttribute(label)}</a>`;
  }).join("");
  return html.replace(/(<nav id="primary-nav"[^>]*>)[\s\S]*?(<\/nav>)/,
    (_, opening, closing) => opening + navigation + closing);
}

function enrichMetadata(html, fileName) {
  if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(html)) return html;

  const title = matchContent(html, /<title>([\s\S]*?)<\/title>/i).replace(/<[^>]+>/g, "");
  const description = matchContent(html, /<meta\s+name="description"\s+content="([^"]*)"/i);
  const route = routeByFile[fileName];
  const canonical = `https://mcphersonai.com${route}`;
  const tags = [];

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
    const source = await readFile(sourcePath, "utf8");
    const page = relativePath === fileForRoute(communityRoute) ? communityPage(source, tree) : source;
    await writeFile(destinationPath, enrichMetadata(renderPrimaryNav(page, relativePath), relativePath), "utf8");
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
