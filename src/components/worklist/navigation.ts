import { mountProjectAudience } from '../../lib/project-audience.mjs';

export function mountWorklist(root: HTMLElement) {
  const picker = root.querySelector<HTMLSelectElement>('#casePick')!;
  const options = new Map(Array.from(picker.options, (option) => [option.value, option]));
  const selected = root.querySelector<HTMLElement>('#group-selected')!;
  const entries = selected.querySelectorAll<HTMLElement>('article');
  const archive = root.querySelector<HTMLElement>('#group-archive')!;
  const search = archive.querySelector<HTMLInputElement>('input')!;
  const clear = archive.querySelector<HTMLButtonElement>('.archive-filter button')!;
  const rows = archive.querySelectorAll<HTMLDetailsElement>('details');
  const groups = archive.querySelectorAll<HTMLElement>('.archive-group');
  const count = archive.querySelector<HTMLElement>('[data-match-count]')!;
  const empty = archive.querySelector<HTMLElement>('[data-no-matches]')!;
  const scroller = root.closest<HTMLElement>('.ws-scroll');
  const links = () => Array.from(root.querySelectorAll<HTMLAnchorElement>('#worklist-links a'));

  const normalize = (text: string) =>
    text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').replace(/[-–]/g, ' ');
  const indexed = Array.from(rows, (row) => ({
    row,
    text: normalize(
      [row.querySelector('summary')?.textContent, row.querySelector('p')?.textContent, row.dataset.tags].join(
        ' ',
      ),
    ),
  }));

  function filter() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const { row, text } of indexed) {
      row.hidden = !terms.every((term) => text.includes(term));
      if (!row.hidden) matches++;
    }
    for (const group of groups) group.hidden = !group.querySelector('details:not([hidden])');
    count.textContent = matches + (matches === 1 ? ' project' : ' projects');
    empty.hidden = matches > 0;
    clear.hidden = !search.value;
  }

  function display(hash: string) {
    const items = links();
    const target = document.getElementById(hash);
    const inArchive = archive.contains(target) || !items.length;
    const active = inArchive ? null : (items.find((link) => link.hash === '#' + hash) ?? items[0]);
    selected.hidden = inArchive;
    archive.hidden = !inArchive;
    const id = active ? active.hash.slice(1) : archive.id;
    for (const entry of entries) entry.hidden = entry.id !== id;
    for (const link of root.querySelectorAll<HTMLAnchorElement>('nav a')) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    // The same audience ordering drives both the desktop list and the compact picker.
    const ordered = [...items.map((link) => link.hash.slice(1)), archive.id];
    if (ordered.some((value, i) => picker.options[i]?.value !== value)) {
      for (const value of ordered) picker.append(options.get(value)!);
    }
    picker.value = id;
    if (scroller) scroller.scrollTop = 0;
    if (inArchive && target && target !== archive) {
      search.value = '';
      filter();
      if (target instanceof HTMLDetailsElement) target.open = true;
      requestAnimationFrame(() => {
        if (!scroller || archive.hidden) return;
        const distance = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        scroller.scrollTop += distance - 12;
        target.querySelector<HTMLElement>('summary, h3')?.focus({ preventScroll: true });
      });
    }
    const detail = {
      index: active ? items.indexOf(active) + 1 : 0,
      total: active ? items.length : rows.length,
      title: active?.textContent ?? 'Project archive',
    };
    window.dispatchEvent(new CustomEvent('chart:project', { detail }));
  }

  mountProjectAudience(root);
  search.addEventListener('input', filter);
  clear.addEventListener('click', () => {
    search.value = '';
    filter();
    search.focus();
  });
  picker.addEventListener('change', () => {
    const link = root.querySelector<HTMLAnchorElement>(`nav a[href="#${picker.value}"]`);
    link?.click();
  });
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-project-audience]')) {
    button.addEventListener('click', () => {
      // mountProjectAudience has updated the query string and ordered the list.
      // Return to its new first entry without leaving a stale case fragment.
      const url = new URL(location.href);
      url.hash = 'projects';
      history.replaceState(history.state, '', url);
      display('projects');
    });
  }
  window.addEventListener('chart:navigate', (event) => {
    const { view, hash } = (event as CustomEvent<{ view: string; hash: string }>).detail;
    if (view === 'projects') display(hash);
  });
  root.dataset.ready = '';
  root.querySelector<HTMLElement>('.ordering')!.hidden = false;
  picker.hidden = false;
  root.querySelector<HTMLElement>('.archive-filter')!.hidden = false;
  const initialize = () => {
    const hash = location.hash.slice(1);
    if (root.closest('[data-panel]')?.hasAttribute('hidden')) return;
    if (['projects', 'diagnosis'].includes(hash) || hash.startsWith('project-') || hash.startsWith('group-'))
      display(hash);
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
}
