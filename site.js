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

// The original article links and publication order are available without scripts.
(() => {
  const subjects = document.querySelector('[data-subjects]');
  if (!subjects) return;
  const select = subjects.querySelector('select');
  const stories = document.querySelectorAll('.journal-entries article');
  function filterArticles() {
    let count = 0;
    for (const story of stories) {
      story.hidden = Boolean(select.value) && !story.dataset.subject.split(' ').includes(select.value);
      if (!story.hidden) count++;
    }
    subjects.querySelector('[role=status]').textContent = count === 1 ? '1 article' : count + ' articles';
  }
  subjects.hidden = false;
  select.addEventListener('change', filterArticles);
  filterArticles();
})();

// All guide content is static. Links still work without script or storage.
const picker = document.querySelector('.setup-picker');
if (picker) {
  const guides = [...document.querySelectorAll('[data-guide]')];
  function showTask(guide,value) {
    const select=guide.querySelector('.guide-choose select');
    if(!select)return;
    select.parentElement.hidden=false;
    select.value=[...select.options].some(o=>o.value===value)?value:'';
    const current=select.value;
    const hint=guide.querySelector('[data-empty-task]');
    if(hint)hint.hidden=Boolean(current);
    for(const panel of guide.querySelectorAll('[data-task]')){
      const task=panel.dataset.task;
      const file=current.startsWith('file.');
      panel.hidden=!(task===current || (task==='tools' && current && current!=='set_record_reviewed') ||
        (task==='messages' && ['slack','telegram','whatsapp'].includes(current)) ||
        (task==='files' && file) || (task==='governed' && (file || current==='exec')));
    }
    guide.querySelectorAll('.guide-step').forEach((s,i)=>{
      if(i>0)s.hidden=!current && !(i===1 && location.hash==='#lite-sources');
    });
  }
  function route() {
    const id=location.hash.slice(1);
    const target=document.getElementById(id);
    const legacy=['claude','claude-tools','claude-files'].includes(id);
    const guide=target?.closest('[data-guide]') || (legacy || !id ? guides[0] : guides.find(g=>!g.hidden)) || guides[0];
    guides.forEach(g=>{g.hidden=g!==guide;});
    for(const link of picker.querySelectorAll('a')){
      if(link.hash==='#'+guide.dataset.guide)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    const task=target?.closest('[data-task]')?.dataset.task;
    const chosen=new URLSearchParams(location.search).get('task') ||
      (id==='lite-sources'?guide.querySelector('select')?.value:null);
    const value=task==='files'||id==='claude-files'?'file.read':task==='tools'?chosen:task||chosen;
    showTask(guide,value);
    if (legacy && id!=='claude') {
      for(const anchor of picker.querySelectorAll('a[href*="#claude-"]')) {
        const next=new URL(anchor.href);
        if(id==='claude-files')next.searchParams.set('task','file.read');
        anchor.href=next.pathname+next.search+next.hash;
      }
    }
    if(target && (legacy || target.closest('[data-guide]'))){
      const focus=legacy?document.getElementById('protection'):
        !target.getClientRects().length ? guide.querySelector('h2'):target;
      focus.tabIndex=-1;
      focus.focus({preventScroll:true});
      focus.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  for(const guide of guides){
    guide.querySelector('.guide-choose select')?.addEventListener('change',e=>{
      showTask(guide,e.target.value);
      const url=new URL(location.href);
      url.hash=guide.dataset.guide;
      if(e.target.value)url.searchParams.set('task',e.target.value);
      else url.searchParams.delete('task');
      history.replaceState(null,'',url);
    });
  }
  window.addEventListener('hashchange',route);
  route();
}


// Copy only the selected public example. Never run a command or read the clipboard.
if (navigator.clipboard && window.isSecureContext) {
  for (const pre of document.querySelectorAll('.install-path pre, section[aria-labelledby="lite"] pre')) {
    if (pre.closest('details')) continue;
    const box = document.createElement('div');
    box.className = 'command-block';
    const header = document.createElement('div');
    header.className = 'copy-row';
    const status = document.createElement('span');
    status.setAttribute('role','status');
    status.textContent = 'Terminal';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy';
    const group = pre.closest('[data-guide]') || pre.closest('section');
    const context = group.querySelector('h2,h3').textContent;
    const groupStep=pre.closest('.guide-step');
    const label=groupStep?.querySelector('h3')?.textContent || 'Terminal';
    const task=pre.closest('[data-task]')?.dataset.task || '';
    const number=[...(pre.closest('[data-task]')||groupStep||group).querySelectorAll('pre')].indexOf(pre)+1;
    button.setAttribute('aria-label', ['Copy',context,label,task,number].join(' '));
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        status.textContent = 'Copied';
      } catch {
        status.textContent = 'Select the text to copy';
      }
    });
    header.append(status,button);
    pre.before(box);
    box.append(header,pre);
  }
}
