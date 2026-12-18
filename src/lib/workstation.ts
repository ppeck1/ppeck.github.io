import { positionable } from './window-position';
import { mountDesktopWindows } from './game-windows';
import { mountWallpapers } from './wallpapers';
import { mountStartup } from './startup';
import { restoreDemos, snapshotDemos } from '../components/worklist/demo';

function setupWorkstation() {
  const root = document.querySelector<HTMLElement>('#workstation')!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const frame = get('.ws-window');
  const desktop = get('.ws-desktop');
  const windows = mountDesktopWindows(root);
  const scroller = get('.ws-scroll');
  const launcher = get('#ws-launcher');
  const start = get('#ws-start');
  const shortcut = get('.ws-icons a');
  const startup = mountStartup(shortcut);
  const backgrounds = mountWallpapers(root);
  const maximize = get('#ws-max');
  const task = get('#ws-task');
  const theme = get('#ws-theme');
  const footer = get('#ws-context');
  const clock = get('#ws-clock');
  const home = root.dataset.page === 'home';
  const views = new Map([
    ['summary', 'Chart preview'],
    ['history', 'Work history'],
    ['projects', 'Projects'],
    ['notes', 'Field notes'],
    ['documents', 'Résumé preview'],
    ['contact', 'Contact'],
  ]);
  const tabs = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-tab]'));
  const panels = Array.from(scroller.querySelectorAll<HTMLElement>('[data-panel]'));
  const dateTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
  });
  const updateClock = () => (clock.textContent = dateTime.format(new Date()) + ' ET');
  updateClock();
  setInterval(updateClock, 15000);

  function syncTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    theme.title = dark ? 'Use light theme' : 'Use dark theme';
    theme.setAttribute('aria-label', theme.title);
    backgrounds.paint(dark);
  }
  theme.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('emr-theme', next);
    } catch {}
    syncTheme();
  });

  function showMenu(show: boolean) {
    launcher.hidden = !show;
    start.setAttribute('aria-expanded', String(show));
  }
  start.addEventListener('click', () => showMenu(launcher.hidden));
  start.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      showMenu(true);
      launcher.querySelector<HTMLElement>('a')?.focus();
    }
  });
  launcher.addEventListener('keydown', (event) => {
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const items = Array.from(launcher.querySelectorAll<HTMLElement>('button,a'))
      .filter(item => item.getClientRects().length);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? items.length - 1
          : (i + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
    event.preventDefault();
    items[next].focus();
  });
  function outsideMenu(e: Event) {
    if (e.target instanceof Node && !launcher.contains(e.target) && !start.contains(e.target))
      showMenu(false);
  }
  document.addEventListener('pointerdown', outsideMenu);
  document.addEventListener('focusin', outsideMenu);
  launcher.addEventListener('click', () => showMenu(false));
  get('#dock-restart').addEventListener('click', () => {
    showMenu(false);
    if (home && location.hash && location.hash !== '#desktop') {
      location.hash = 'startup';
      return;
    }
    windows.toChart();
    minimize(true, false);
    startup.open();
  });

  function minimize(hidden: boolean, focus = true) {
    root.classList.toggle('is-min', hidden);
    frame.hidden = hidden;
    task.setAttribute('aria-expanded', String(!hidden));
    task.title = hidden ? 'Restore chart' : 'Minimize chart';
    if (focus) (hidden ? task : scroller).focus({ preventScroll: true });
  }
  get('#ws-min').addEventListener('click', () => minimize(true));
  task.addEventListener('click', () => {
    if (home && frame.hidden && (!location.hash || location.hash === '#desktop')) {
      shortcut.click();
      return;
    }
    const hide = !windows.visible() && !frame.hidden;
    windows.toChart();
    minimize(hide);
  });

  function expand(full: boolean) {
    root.classList.toggle('is-max', full);
    maximize.title = full ? 'Restore window size' : 'Maximize window';
    maximize.setAttribute('aria-label', maximize.title);
    try {
      sessionStorage.setItem('ws-maximized', full ? 'yes' : 'no');
    } catch {}
  }
  const toggleSize = () => expand(!root.classList.contains('is-max'));
  maximize.addEventListener('click', toggleSize);
  const centerChart = positionable(frame, () => root.classList.contains('is-max'), toggleSize);
  get('#ws-center').addEventListener('click', () => {
    if (windows.visible()) return windows.center();
    if (frame.hidden) return;
    expand(false);
    minimize(false);
    centerChart();
  });
  try {
    expand(sessionStorage.getItem('ws-maximized') === 'yes');
  } catch {
    expand(false);
  }
  new ResizeObserver(syncTheme).observe(desktop);

  let resumePage = 1,
    worklist = 'Selected work';
  function status() {
    if (home)
      footer.textContent =
        root.dataset.view === 'projects'
          ? worklist
          : root.dataset.view === 'documents'
            ? 'Page ' + resumePage + ' of 2'
            : 'Professional record';
  }
  window.addEventListener('resume:page', (event) => {
    resumePage = (event as CustomEvent).detail.page;
    status();
  });
  window.addEventListener('chart:project', (event) => {
    worklist = (event as CustomEvent).detail.status;
    status();
  });

  function navigate(initial = false) {
    windows.toChart();
    if (!home) return;
    const focus = !initial;
    // Keep previously shared clinical exercise links pointing at the same
    // full apps as the chart and the Projects directory.
    const hash = location.hash.slice(1).replace(/^example-(smartphrase-builder|preflight-review)$/, 'project-$1');
    if (hash && location.hash !== '#' + hash) history.replaceState(history.state, '', '#' + hash);
    const landing = !hash || hash === 'desktop' || hash === 'startup';
    const opening = !landing && frame.hidden;
    minimize(landing, false);
    startup.enter(hash, initial);
    if (hash === 'chart-content' && focus) {
      scroller.focus();
      return;
    }
    // In-chart launches keep the current tab behind the app. Shared project
    // links without an opener start over the Projects directory.
    const opener = /^(project|example)-/.test(hash) ? history.state?.demoView : undefined;
    const view =
      views.has(opener)
        ? opener
        : hash === 'diagnosis' || /^(project|group)-/.test(hash)
          ? 'projects'
          : hash === 'meds' || hash === 'labs'
            ? 'history'
            : views.has(hash) ? hash : 'summary';
    const changed = root.dataset.view !== view;
    root.dataset.view = view;
    get('#ws-title').textContent = views.get(view)!;
    for (const panel of panels) panel.hidden = panel.id !== view;
    for (const tab of tabs) {
      if (tab.dataset.tab === view) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    if (!opener || changed) scroller.scrollTop = 0;
    status();
    window.dispatchEvent(new CustomEvent('chart:navigate', { detail: { view, hash } }));
    if (landing) {
      if (focus && hash !== 'startup') shortcut.focus({ preventScroll: true });
      return;
    }
    if (focus && (opening || changed || !document.activeElement?.getClientRects().length))
      scroller.focus({ preventScroll: true });
    if (history.state?.chartReturn) return;
    // Let the workstation finish mounting before a deep link creates its iframe.
    if (initial && hash.startsWith('project-')) {
      requestAnimationFrame(() => {
        if (location.hash === '#' + hash) windows.fromHash(hash);
      });
    } else windows.fromHash(hash);
  }

  // Native links still work as section jumps when scripts are disabled.
  root.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a');
    if (!link || link.hasAttribute('data-open-game') || link.target || link.hasAttribute('download')) return;
    if (link.classList.contains('ws-skip')) {
      e.preventDefault();
      if (frame.hidden) minimize(false);
      scroller.focus();
      return;
    }
    if (!home || link.origin !== location.origin) return;
    if (link.pathname !== '/') {
      // Returning from an article should reopen a filtered list at the same row.
      const query = scroller.querySelector<HTMLInputElement>('[data-panel]:not([hidden]) input[type=search]');
      const row = link.closest('details');
      history.replaceState(
        {
          ...history.state,
          chartReturn: {
            top: scroller.scrollTop,
            link: link.getAttribute('href'),
            game: link.closest<HTMLElement>('[data-game]')?.dataset.game,
            demo: windows.currentDemo(),
            query: query?.value,
            open: !!row?.open,
            demos: snapshotDemos(),
          },
        },
        '',
      );
      try {
        sessionStorage.setItem('ws-last-article', link.pathname.replace(/\/$/, ''));
      } catch {}
      return;
    }
    if (!link.hash) return;
    e.preventDefault();
    if (link.hash !== location.hash) {
      const state = /^#(example|project)-/.test(link.hash) ? { demoView: root.dataset.view } : null;
      history.pushState(state, '', link.hash);
    }
    navigate();
  });

  get('.ws-tabs').addEventListener('keydown', (event) => {
    const i = tabs.indexOf(event.target as HTMLAnchorElement);
    if (i < 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const k =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? tabs.length - 1
          : (i + (event.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length;
    // The summary hides the tab strip, so leave activation to Enter.
    tabs[k].focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (!launcher.hidden) {
      showMenu(false);
      start.focus();
    } else if (windows.visible()) windows.escape();
    else if (!frame.hidden && root.classList.contains('is-max')) expand(false);
  });

  function restoreList() {
    const saved = history.state?.chartReturn;
    if (!home || !saved) return;
    const panel = get('[data-panel]:not([hidden])');
    const input = panel.querySelector<HTMLInputElement>('input[type=search]');
    if (input && saved.query) {
      input.value = saved.query;
      input.dispatchEvent(new Event('input'));
    }
    const link = Array.from(panel.querySelectorAll('a')).find((a) => a.getAttribute('href') === saved.link);
    const row = link?.closest('details');
    if (row && saved.open) row.open = true;
    restoreDemos(saved.demos);
    scroller.scrollTop = saved.top;
    // Project notes can be opened from a game over any chart section.
    // Restore its folder instead of moving focus to the matching directory row.
    if (saved.game) windows.fromHash('project-' + saved.game);
    else if (saved.demo) {
      const quick = saved.demo.key === 'folder' && location.hash === '#example-' + saved.demo.slug;
      windows.fromHash((quick ? 'example-' : 'project-') + saved.demo.slug, saved.demo.key);
    }
    else link?.focus({ preventScroll: true });
    const { chartReturn, ...rest } = history.state;
    history.replaceState(rest, '');
  }

  document.documentElement.classList.add('ws-ready');
  navigate(true);
  if (home) {
    window.addEventListener('hashchange', () => navigate());
    window.addEventListener('pageshow', () => requestAnimationFrame(restoreList));
  } else {
    const back = root.querySelector<HTMLAnchorElement>('.back-link');
    back?.addEventListener('click', (event) => {
      if (
        !document.referrer ||
        event.button ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const from = new URL(document.referrer);
      if (from.origin !== location.origin || from.pathname !== '/' || history.length < 2) return;
      try {
        if (sessionStorage.getItem('ws-last-article') !== location.pathname.replace(/\/$/, '')) return;
      } catch {
        return;
      }
      event.preventDefault();
      history.back();
    });
  }
}
setupWorkstation();
