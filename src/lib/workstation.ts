import { paintLandscape } from './landscape';

function setupWorkstation() {
  const root = document.querySelector<HTMLElement>('#workstation')!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const frame = get('.ws-window');
  const desktop = get('.ws-desktop');
  const titleBar = get('.ws-bar');
  const scroller = get('.ws-scroll');
  const launcher = get('#ws-launcher');
  const start = get('#ws-start');
  const restore = get('.ws-restore');
  const maximize = get('#ws-max');
  const task = get('#ws-task');
  const theme = get('#ws-theme');
  const footer = get('#ws-context');
  const clock = get('#ws-clock');
  const home = root.dataset.page === 'home';
  const views = new Map([
    ['summary', 'Chart preview'],
    ['history', 'Work history'],
    ['projects', 'Project worklist'],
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
    paintLandscape(get<HTMLCanvasElement>('.ws-landscape'), dark);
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
    const items = Array.from(launcher.querySelectorAll<HTMLElement>('button,a'));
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
    (window as Window & { restartIntro?: () => void }).restartIntro?.();
  });

  function minimize(hidden: boolean) {
    root.classList.toggle('is-min', hidden);
    frame.hidden = hidden;
    restore.hidden = !hidden;
    task.setAttribute('aria-expanded', String(!hidden));
    task.title = hidden ? 'Restore chart' : 'Minimize chart';
    if (hidden) restore.focus();
    else scroller.focus({ preventScroll: true });
  }
  get('#ws-min').addEventListener('click', () => minimize(true));
  task.addEventListener('click', () => minimize(!frame.hidden));
  restore.addEventListener('click', () => minimize(false));

  // Keep the entire window on the desktop when dragging or changing its contents.
  let x = 0,
    y = 0;
  function positionWindow(left: number, top: number) {
    const margin = (desktop.clientWidth - frame.offsetWidth) / 2;
    const vertical = (desktop.clientHeight - frame.offsetHeight) / 2;
    const offset = parseFloat(getComputedStyle(frame).marginLeft) / 2;
    x = Math.min(margin - offset - 3, Math.max(-margin - offset + 3, left));
    y = Math.min(vertical - 3, Math.max(-vertical + 3, top));
    frame.style.setProperty('--ws-x', x + 'px');
    frame.style.setProperty('--ws-y', y + 'px');
  }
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
  titleBar.addEventListener('dblclick', (e) => {
    if (!(e.target as Element).closest('button')) toggleSize();
  });
  get('#ws-center').addEventListener('click', () => {
    expand(false);
    minimize(false);
    positionWindow(0, 0);
  });
  try {
    expand(sessionStorage.getItem('ws-maximized') === 'yes');
  } catch {
    expand(false);
  }
  const draggable = matchMedia('(min-width:881px) and (min-height:521px) and (pointer:fine)');
  titleBar.addEventListener('pointerdown', (event) => {
    if (
      event.button ||
      !draggable.matches ||
      root.classList.contains('is-max') ||
      (event.target as Element).closest('button')
    )
      return;
    titleBar.setPointerCapture(event.pointerId);
    const dx = event.clientX - x,
      dy = event.clientY - y;
    const move = (e: PointerEvent) => positionWindow(e.clientX - dx, e.clientY - dy);
    titleBar.addEventListener('pointermove', move);
    titleBar.addEventListener('lostpointercapture', () => titleBar.removeEventListener('pointermove', move), {
      once: true,
    });
  });
  new ResizeObserver(() => {
    if (frame.hidden || root.classList.contains('is-max')) return;
    if (draggable.matches) positionWindow(x, y);
    else positionWindow(0, 0);
  }).observe(frame);
  new ResizeObserver(() => {
    syncTheme();
    if (draggable.matches && !frame.hidden && !root.classList.contains('is-max')) positionWindow(x, y);
  }).observe(desktop);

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
    const { index, total } = (event as CustomEvent).detail;
    worklist = index ? 'Example ' + index + ' of ' + total : total + ' projects';
    status();
  });

  function navigate(focus = false) {
    if (frame.hidden) minimize(false);
    if (!home) return;
    const hash = location.hash.slice(1);
    if (hash === 'chart-content' && focus) {
      scroller.focus();
      return;
    }
    const view =
      hash === 'diagnosis' || /^(project|group)-/.test(hash)
        ? 'projects'
        : hash === 'meds' || hash === 'labs'
          ? 'history'
          : views.has(hash)
            ? hash
            : 'summary';
    const changed = root.dataset.view !== view;
    root.dataset.view = view;
    get('#ws-title').textContent = views.get(view)!;
    for (const panel of panels) panel.hidden = panel.id !== view;
    for (const tab of tabs) {
      if (tab.dataset.tab === view) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    scroller.scrollTop = 0;
    status();
    window.dispatchEvent(new CustomEvent('chart:navigate', { detail: { view, hash } }));
    if (focus && (changed || !document.activeElement?.getClientRects().length))
      scroller.focus({ preventScroll: true });
  }

  // Native links still work as section jumps when scripts are disabled.
  root.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a');
    if (!link || link.target || link.hasAttribute('download')) return;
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
      const example = link.closest('article[data-project-key]');
      history.replaceState(
        {
          ...history.state,
          chartReturn: {
            top: scroller.scrollTop,
            link: link.getAttribute('href'),
            query: query?.value,
            open: !!row?.open,
            example: example?.id,
            step: example?.querySelector<HTMLElement>('[data-step]:not([hidden])')?.dataset.step,
            scale: example?.querySelector<HTMLElement>('[data-scale][aria-pressed=true]')?.dataset.scale,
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
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    navigate(true);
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
    } else if (frame.hidden) minimize(false);
    else if (root.classList.contains('is-max')) expand(false);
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
    if (saved.example) {
      document
        .getElementById(saved.example)
        ?.dispatchEvent(
          new CustomEvent('example:restore', { detail: { step: saved.step, scale: saved.scale } }),
        );
    }
    scroller.scrollTop = saved.top;
    link?.focus({ preventScroll: true });
    const { chartReturn, ...rest } = history.state;
    history.replaceState(rest, '');
  }

  document.documentElement.classList.add('ws-ready');
  navigate();
  if (home) {
    window.addEventListener('hashchange', () => navigate(true));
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
