(function () {
  'use strict';
  document.documentElement.classList.add('js');
  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  // Preserve the old technical-access campaign without turning it into a sale.
  const query = new URLSearchParams(window.location.search);
  if (['/contact', '/contact.html'].includes(window.location.pathname)
      && query.get('utm_campaign') === 'governance-v6-shadow-beta') {
    const destination = new URL('/getting-started', window.location.origin);
    destination.search = window.location.search;
    destination.hash = 'access';
    window.location.replace(destination);
    return;
  }

  document.querySelectorAll('[data-nav-toggle]').forEach((button) => {
    const nav = document.getElementById(button.getAttribute('aria-controls'));
    if (!nav) return;
    const close = () => {
      nav.dataset.open = 'false';
      button.setAttribute('aria-expanded', 'false');
    };
    button.addEventListener('click', () => {
      const open = nav.dataset.open !== 'true';
      nav.dataset.open = String(open);
      button.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.dataset.open === 'true') {
        close();
        button.focus();
      }
    });
  });

})();

// Filter static links locally. All topics stay accessible without JavaScript.
(() => {
  const directory = document.querySelector('[data-directory]');
  if (!directory) return;
  const tools = directory.querySelector('[data-filter]');
  const search = tools.querySelector('input');
  const sections = [...directory.querySelectorAll('[data-topic]')];
  function filterTopics() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const section of sections) {
      const title = section.querySelector('h2').textContent.toLowerCase();
      let matches = 0;
      for (const item of section.querySelectorAll('li')) {
        const text = title + ' ' + item.textContent.toLowerCase();
        item.hidden = !words.every(word => text.includes(word));
        if (!item.hidden) matches++;
      }
      section.hidden = !matches;
      count += matches;
    }
    tools.querySelector('[role=status]').textContent = count ? count+' guides' : 'No results. Try a product or task.';
  }
  tools.hidden = false;
  search.addEventListener('input',filterTopics);
  directory.querySelector('nav').addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    search.value = '';
    filterTopics();
  });
  filterTopics();
})();
