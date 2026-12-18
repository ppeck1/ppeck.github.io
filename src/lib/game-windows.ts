import { bindDemoLinks, createDemoWindow, demoTarget } from './demo-windows';
import { demoName, demoRoute } from './demo-routes.mjs';
import { positionable } from './window-position';

type Media = HTMLIFrameElement | HTMLVideoElement | HTMLImageElement;
type PracticeMode = 'cozy' | 'living';

export function mountDesktopWindows(root: HTMLElement) {
  const chart = root.querySelector<HTMLElement>('#chart-window')!;
  const chartTask = root.querySelector<HTMLElement>('#ws-task')!;
  const games = new Map<string, ReturnType<typeof setup>>();
  let active: ReturnType<typeof setup> | undefined;

  function setup(frame: HTMLElement) {
    const demo = frame.dataset.demo;
    const slug = demo ?? frame.dataset.game!;
    let currentKey = 'folder';
    const get = <T extends HTMLElement = HTMLElement>(selector: string) => frame.querySelector<T>(selector)!;
    const task = root.querySelector<HTMLButtonElement>(`[data-task="${slug}"]`)!;
    const folder = get('.game-folder');
    const body = get('.game-body');
    const title = get('.game-title');
    const back = get('.game-back');
    const actions = frame.querySelector<HTMLElement>('.demo-actions');
    const loading = frame.querySelector<HTMLElement>('.demo-loading');
    const size = get('.game-max');
    const template = get<HTMLTemplateElement>('template');
    const files = Array.from(folder.querySelectorAll<HTMLButtonElement>('.game-files button[data-file][data-url]'));
    const loaded = new Map<string, Media>();
    let opener: HTMLElement | undefined;

    const isMax = () => frame.classList.contains('expanded');
    function expand(full: boolean) {
      frame.classList.toggle('expanded', full);
      size.title = full ? 'Restore window size' : 'Maximize window';
      size.setAttribute('aria-label', size.title);
    }
    const toggle = () => expand(!isMax());
    const center = positionable(frame, isMax, toggle);
    size.addEventListener('click', toggle);

    function signal(media: Media, visible: boolean) {
      if (media instanceof HTMLIFrameElement && new URL(media.src).origin === location.origin)
        media.contentWindow?.postMessage({ type: 'workstation:visibility', visible }, location.origin);
      if (media instanceof HTMLVideoElement && !visible) media.pause();
    }

    function load(url: string, key: string, practice?: PracticeMode) {
      const selector = key === 'trailer' ? 'video' : key === 'poster' ? 'img' : 'iframe';
      const media = template.content.querySelector(selector)!.cloneNode(true) as Media;
      if (media instanceof HTMLIFrameElement) {
        if (demo) {
          if (url.startsWith('https://')) {
            media.setAttribute('sandbox', 'allow-scripts allow-same-origin');
            media.referrerPolicy = 'no-referrer';
          } else {
            media.allow = 'clipboard-write';
          }
          media.title = demoName(demo) + ' demo';
          media.dataset.loading = '';
          media.addEventListener('load', () => {
            delete media.dataset.loading;
            if (loading && currentKey === key) loading.hidden = true;
            bindDemoLinks(media, (slug, url) => openDemo(slug, url));
          });
        } else media.title = frame.getAttribute('aria-label') + (key === 'wiki' ? ' wiki' : practice ? ' practice garden' : ' game');
        media.addEventListener('load', () => {
          if (frame.hidden || media.hidden) signal(media, false);
          else media.focus({ preventScroll: true });
        });
      }
      media.src = url + (practice ? '?demo=' + practice : '');
      loaded.set(key, media);
      body.append(media);
      return media;
    }

    function show(key = 'folder', practice?: PracticeMode) {
      const previous = currentKey;
      const isDemo = demo && key && key !== 'folder';
      const file = files.find(f => f.dataset.file === key);
      // Give each wiki exercise a temporary frame. Keep both the garden and
      // the reader's current article intact, including filters and scroll.
      if (previous === 'practice') {
        loaded.get('practice')?.remove();
        loaded.delete('practice');
      }
      if (practice) key = 'practice';
      else if (!file && !isDemo) key = 'folder';
      currentKey = key;
      frame.dataset.show = isDemo ? 'demo' : key;
      folder.hidden = key !== 'folder';
      back.hidden = !folder.hidden || !folder.childElementCount;
      if (actions) actions.hidden = back.hidden;
      if (loading) loading.hidden = true;
      if (!demo) {
        const destination = practice ? 'wiki' : 'folder';
        back.title = 'Back to ' + destination;
        back.setAttribute('aria-label', 'Back to ' + frame.getAttribute('aria-label') + ' ' + destination);
      }
      title.textContent = practice ? (practice === 'cozy' ? 'Cozy demo' : 'Living Garden demo') :
        key === 'play' ? 'Game' : file?.querySelector('strong')?.textContent ?? 'Game folder';
      if (demo) title.textContent = isDemo ? 'Demo' : frame.hasAttribute('data-example') ? 'Interactive example' : 'Project folder';
      for (const [id, media] of loaded) {
        if (id !== key && !media.hidden) signal(media, false);
        media.hidden = id !== key;
      }
      if (file || isDemo) {
        const media = loaded.get(key) ?? load(file?.dataset.url ?? key, key, practice);
        if (loading && demo && media.hasAttribute('data-loading')) {
          loading.textContent = 'Opening ' + demoName(demo) + '…';
          loading.hidden = false;
        }
        signal(media, true);
        if (media instanceof HTMLVideoElement) void media.play().catch(() => { /* Native controls remain available. */ });
        (media instanceof HTMLImageElement ? back : media).focus({ preventScroll: true });
      } else {
        const target = files.find(f => f.dataset.file === previous) ?? files[0] ?? folder;
        target.focus({ preventScroll: true });
      }
    }

    function minimize(focus = true) {
      for (const media of loaded.values()) if (!media.hidden) signal(media, false);
      frame.hidden = true;
      task.setAttribute('aria-expanded', 'false');
      root.classList.remove('game-active');
      active = undefined;
      if (focus) task.focus();
    }

    function open(source?: HTMLElement, key?: string) {
      if (active && active !== api) active.minimize(false);
      if (source) opener = source;
      const firstOpen = task.hidden;
      active = api;
      task.hidden = frame.hidden = false;
      task.setAttribute('aria-expanded', 'true');
      root.classList.add('game-active');
      if (firstOpen) center();
      const strip = task.parentElement!;
      const start = task.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      if (start < 0) strip.scrollLeft += start;
      else if (start + task.offsetWidth > strip.clientWidth) strip.scrollLeft += start + task.offsetWidth - strip.clientWidth;
      const all = folder.querySelector<HTMLAnchorElement>('.case-nav a');
      if (all) all.href = root.querySelector('[data-worklist]')?.getAttribute('data-mode') === 'list' ? '#group-archive' : '#projects';
      if (key || !frame.dataset.show) show(key);
      else {
        const current = loaded.get(currentKey);
        if (current) signal(current, true);
        (current instanceof HTMLIFrameElement ? current : current ? back : (files[0] ?? folder)).focus({ preventScroll: true });
      }
    }

    function close() {
      minimize(false);
      task.hidden = true;
      for (const media of loaded.values()) media.remove();
      loaded.clear();
      if (demo) {
        folder.querySelector<HTMLButtonElement>('[data-reset]')?.click();
        folder.scrollTop = 0;
      }
      currentKey = 'folder';
      delete frame.dataset.show;
      expand(false);
      frame.style.removeProperty('--ws-x');
      frame.style.removeProperty('--ws-y');
      if (opener?.getClientRects().length) opener.focus({ preventScroll: true });
      else chartTask.focus();
      if (demo && root.dataset.page === 'home' &&
          (location.hash === '#example-' + demo || location.hash === '#project-' + demo)) {
        // Undo only the history entry pushed by an in-chart demo link.
        // A direct visitor may have arrived from another site.
        if (history.state?.demoView && history.length > 1) history.back();
        else history.replaceState(null, '', '#' + root.dataset.view);
      }
    }

    const goBack = () => back.hidden ? minimize() : show(frame.dataset.show === 'practice' ? 'wiki' : 'folder');
    const api = { open, minimize, center, expand, show, goBack, loaded, frame, current: () => currentKey };
    task.addEventListener('click', () => frame.hidden ? open() : minimize());
    get('.game-min').addEventListener('click', () => minimize());
    get('.game-close').addEventListener('click', close);
    back.addEventListener('click', goBack);
    for (const file of files) file.addEventListener('click', () => show(file.dataset.file));
    return api;
  }

  for (const frame of root.querySelectorAll<HTMLElement>('[data-game]')) games.set(frame.dataset.game!, setup(frame));

  function openDemo(slug: string, url: string, source?: HTMLElement) {
    if (!games.has(slug)) games.set(slug, setup(createDemoWindow(root, slug)));
    const app = games.get(slug)!;
    // A launch inside the same window should not replace the restore target.
    app.open(source && !app.frame.contains(source) ? source : undefined, url);
    if (url !== 'folder') window.dispatchEvent(new CustomEvent('portfolio:demo', { detail: slug }));
  }

  root.addEventListener('click', event => {
    if (event.defaultPrevented || event.button) return;
    const source = (event.target as Element).closest<HTMLElement>('[data-open-game],a[href]');
    if (!source || source.hasAttribute('download')) return;
    const demo = demoTarget(source);
    if (demo) {
      if (source.dataset.example && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event.preventDefault();
      openDemo(demo.slug, demo.url, source);
      return;
    }
    const game = games.get(source.dataset.openGame!);
    if (!game) return;
    event.preventDefault();
    game.open(source, source.dataset.openFile ?? 'folder');
  });

  // The guide and the world keep separate frames so opening a recipe preserves progress.
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || !active?.frame.dataset.game || !event.source) return;
    const next = event.data?.type === 'workstation:wiki' ? 'wiki' :
      event.data?.type === 'workstation:play' ? 'play' : null;
    const current = active.loaded.get(active.frame.dataset.show!);
    if (!(current instanceof HTMLIFrameElement) || current.contentWindow !== event.source) return;
    if (next) active.show(next);
    const { game, show } = active.frame.dataset;
    const mode = event.data?.mode;
    if (game === 'tilth' && show === 'wiki' && event.data?.type === 'workstation:practice' &&
        (mode === 'cozy' || mode === 'living')) active.show('play', mode);
  });

  function toChart() {
    active?.minimize(false);
  }
  chart.addEventListener('pointerdown', toChart, true);
  chart.addEventListener('focusin', toChart);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) active?.frame.querySelector('video')?.pause();
  });
  return {
    toChart,
    visible: () => !!active,
    center() {
      active?.expand(false);
      active?.center();
    },
    escape() {
      if (!active) return;
      if (active.frame.dataset.show !== 'folder') active.goBack();
      else active.minimize();
    },
    currentDemo: () => active?.frame.dataset.demo ? { slug: active.frame.dataset.demo, key: active.current() } : undefined,
    fromHash(hash: string, savedKey?: string) {
      if (hash.startsWith('example-')) {
        const slug = document.getElementById(hash)?.closest<HTMLElement>('[data-project-key]')?.dataset.projectKey;
        if (!slug || !demoName(slug)) return;
        const source = root.querySelector<HTMLElement>('[data-panel]:not([hidden]) a[href="#example-' + slug + '"]');
        return openDemo(slug, 'folder', source ?? undefined);
      }
      if (!hash.startsWith('project-')) return;
      const target = document.getElementById(hash);
      const source = target?.matches('[data-project-key]') ? root.querySelector<HTMLElement>('.directory [data-example="' + hash.slice(8) + '"]')
        : target?.querySelector<HTMLElement>('a[data-demo-link]');
      const demo = source && demoTarget(source);
      if (demo) {
        const saved = demoRoute(savedKey);
        const url = savedKey === 'folder' ? 'folder' : saved?.slug === demo.slug ? saved.url : demo.url;
        const opener = root.querySelector<HTMLElement>('[data-panel]:not([hidden]) a[href="#project-' + demo.slug + '"]');
        return openDemo(demo.slug, url, opener ?? source!);
      }
      const shortcut = target?.closest<HTMLElement>('[data-open-game]');
      games.get(hash.slice(8))?.open(shortcut ?? undefined, 'folder');
    },
  };
}
