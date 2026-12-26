(() => {
  const panels = document.querySelector('.community-panels');
  if (!panels) return;
  let transition;
  let activePanel;
  let activeBack;
  let returning;

  // Keep native fragment navigation and record only the previous panel for this entry.
  function syncBack() {
    if (activeBack) {
      activeBack.href = activeBack.dataset.fallback;
      activeBack.textContent = activeBack.dataset.fallback === '#tree-objective' ? 'Back to goals' : 'Back';
    }
    const previous = history.state?.communityPrevious;
    const target = panels.querySelector('.tree-panel:target');
    if (activePanel && activePanel !== target) {
      const confirmation = activePanel.querySelector('.tree-confirm');
      if (confirmation) {
        confirmation.open = false;
        confirmation.querySelector('input').checked = false;
      }
    }
    activePanel = target;
    activeBack = target?.querySelector('[data-tree-back]');
    if (activeBack && previous?.to === location.hash && document.getElementById(previous.from.slice(1))) {
      activeBack.href = previous.from;
      activeBack.textContent = 'Back';
    }
  }

  panels.addEventListener('click', event => {
    const anchor = event.target.closest('a');
    if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    if (anchor.matches('.tree-choice')) {
      transition = { from: '#' + anchor.closest('.tree-panel').id, to: anchor.hash };
    } else if (anchor === activeBack && history.state?.communityPrevious?.to === location.hash) {
      event.preventDefault();
      returning = activeBack.hash;
      history.back();
    }
  });

  addEventListener('hashchange', () => {
    if (transition?.to === location.hash) {
      history.replaceState({ ...history.state, communityPrevious: transition }, '');
    }
    transition = undefined;
    syncBack();
    if (returning) {
      document.getElementById(returning.slice(1))?.focus({ preventScroll: true });
      returning = undefined;
    }
  });
  syncBack();
})();

const explorer = document.querySelector('#capabilities');
if (explorer) {
  const filters = explorer.querySelector('.filters');
  const selects = [...filters.querySelectorAll('select')];
  const rows = [...explorer.querySelectorAll('details')];
  function updateResults() {
    let count = 0;
    for (const row of rows) {
      row.hidden = selects.some(({name, value}) => value && row.dataset[name] !== value &&
        !(name === 'plan' && row.dataset.upgrade.split('|').includes(value)));
      const invoiceOnly = row.querySelector('[data-invoice]') && ['Design Pass','Standard'].includes(filters.querySelector('[name="plan"]').value);
      row.querySelectorAll('[data-invoice]').forEach(el => { el.hidden = !invoiceOnly; });
      row.querySelectorAll('[data-preset]').forEach(el => { el.hidden = Boolean(invoiceOnly); });
      if (!row.hidden) count++;
    }
    explorer.querySelector('[role=status]').textContent = count ?
      count + ' matches' : 'No matching examples. Try a broader selection.';
  }
  filters.hidden = false;
  filters.addEventListener('change', updateResults);
  updateResults();
}
