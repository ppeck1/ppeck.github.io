export function mountWorklist(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const directory = get('#project-directory');
  const selected = get('#group-selected');
  const search = get<HTMLInputElement>('input[type=search]');
  const clear = get<HTMLButtonElement>('.directory-tools button');
  const groups = directory.querySelectorAll<HTMLElement>('.group,.subjects,#group-archive');
  const views = directory.querySelectorAll<HTMLAnchorElement>('.directory-tools a');
  const scroller = root.closest<HTMLElement>('.ws-scroll')!;
  const report = (status: string) => window.dispatchEvent(new CustomEvent('chart:project', { detail: { status } }));
  const normalize = (text: string) =>
    text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').replace(/[-–]/g, ' ');
  const index = Array.from(directory.querySelectorAll<HTMLElement>('[data-keywords]'), row => ({
    row, featured: !!row.querySelector('[data-featured]'),
    text: normalize([row.dataset.keywords, row.querySelector('.item span')?.textContent ?? row.textContent,
      row.closest('.group')?.querySelector('h3')?.textContent].join(' ')),
  }));
  let allProjects = false;
  function filter() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    const full = terms.length > 0 || allProjects;
    root.dataset.mode = full ? 'list' : 'folders';
    for (const view of views) {
      if (view.hash === (full ? '#group-archive' : '#projects')) view.setAttribute('aria-current', 'page');
      else view.removeAttribute('aria-current');
    }
    let matches = 0;
    for (const { row, text, featured } of index) {
      row.hidden = (!full && !featured) || !terms.every(term => text.includes(term));
      if (!row.hidden) matches++;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-keywords]:not([hidden])');
    const result = matches + (terms.length ? (matches === 1 ? ' result' : ' results') : full ? ' projects' : ' selected');
    get('[data-match-count]').textContent = result;
    get('[data-no-matches]').hidden = matches > 0;
    clear.hidden = !search.value;
    report(result);
  }
  const audience = new URLSearchParams(location.search).get('audience');
  let initial = true;
  function display(hash: string) {
    const target = document.getElementById(hash);
    // Honor old audience bookmarks only on entry. All projects must always get back to the directory.
    const category = hash.startsWith('group-') ? hash.slice(6) : initial && hash === 'projects' ? audience : null;
    initial = false;
    const group = Array.from(directory.querySelectorAll<HTMLElement>('[data-category]'))
      .find(item => item.dataset.category === category);
    scroller.scrollTop = 0;
    if (group && group.dataset.category !== 'operations') {
      const link = group.querySelector<HTMLAnchorElement>('a[data-example]');
      if (link) requestAnimationFrame(() => link.click());
    }
    const item = target?.closest('[data-keywords]');
    allProjects = !!target?.closest('#group-archive') ||
      (hash.startsWith('project-') && !!item && !item.querySelector('[data-featured]'));
    search.value = '';
    filter();
    if (target && directory.contains(target) && hash !== 'group-archive') {
      if (target.querySelector('[data-demo-link]') || target.closest('[data-open-game]')) return;
      const row = target.closest('details');
      if (row) row.open = true;
      const focus = target.matches('a') ? target : row?.querySelector('summary') ?? target.querySelector<HTMLElement>('summary,h3');
      requestAnimationFrame(() => {
        if (directory.hidden || !focus) return;
        scroller.scrollTop += focus.getBoundingClientRect().top - get('.directory-tools').getBoundingClientRect().bottom - 10;
        focus.focus({ preventScroll: true });
      });
    }
  }
  search.addEventListener('input', () => {
    scroller.scrollTop = 0;
    filter();
  });
  clear.addEventListener('click', () => {
    search.value = '';
    filter();
    search.focus();
  });
  window.addEventListener('chart:navigate', (event) => {
    const { view, hash } = (event as CustomEvent<{ view: string; hash: string }>).detail;
    if (view === 'projects') display(hash);
  });
  root.dataset.ready = '';
  get('.directory-tools').hidden = false;
  selected.hidden = true;
  const hash = location.hash.slice(1);
  if (document.documentElement.classList.contains('ws-ready') &&
      (['projects','diagnosis'].includes(hash) || /^(project|group)-/.test(hash))) display(hash);
}
