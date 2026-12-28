// Passive names for navigation only. No event listeners, identifiers or requests.
const actions = new Map(Object.entries({
  '/pricing':'pricing', '/developers':'developers', '/use-cases':'use-cases', '/observa/support':'support',
  '/observa':'product-selection', '/observa/edge':'edge-selection', '/observa/lite':'lite-selection',
  '/observa/install':'installation', '/observa/customer-tests':'customer-tests',
  '/getting-started':'getting-started', '/docs':'documentation',
  'https://app.mcphersonai.com/account/signin':'dashboard-sign-in',
  'https://app.mcphersonai.com/beta/plan':'dashboard-subscriptions',
  '#completed':'demo-flagship', '#permissions-demo':'demo-permissions'
}));

export function labelActions(html) {
  return html.replace(/<a\b([^>]*?)href="([^"]+)"([^>]*)>/g, (tag, _before, href) => {
    if (tag.includes('data-cta=')) return tag;
    const [destination, hash] = href.split('#');
    const path = destination.split('?')[0];
    const fragment = ['claude-agent','claude-messages'].includes(hash) ? 'claude' : hash;
    const pkg = path.match(/^https:\/\/(?:registry\.npmjs\.org|www\.npmjs\.com)\/(?:package\/)?@mcpherson-ai\/([\w-]+)/);
    const action = pkg ? 'package-' + pkg[1] :
      path === '/observa/install' && ['n8n','lite','claude','claude-lite'].includes(fragment)
      ? 'install-' + fragment : actions.get(href) || actions.get(path);
    return action ? tag.slice(0,-1) + ' data-cta="' + action + '">' : tag;
  });
}
