import { demoName, demoRoute } from './demo-routes.mjs';

// Only construct a frame and taskbar item once a visitor actually uses a demo.
export function createDemoWindow(root: HTMLElement, slug: string) {
  const template = root.querySelector<HTMLTemplateElement>('#demo-window')!;
  const copy = template.content.cloneNode(true) as DocumentFragment;
  const frame = copy.querySelector<HTMLElement>('.demo-window')!;
  const task = copy.querySelector<HTMLButtonElement>('.demo-task')!;
  const name = demoName(slug)!;
  frame.id = 'window-' + slug;
  frame.dataset.demo = slug;
  frame.setAttribute('aria-label', name);
  frame.querySelector('b')!.textContent = name;
  frame.querySelector('.game-min')!.setAttribute('aria-label', 'Minimize ' + name);
  frame.querySelector('.game-close')!.setAttribute('aria-label', 'Close ' + name);
  task.dataset.task = slug;
  task.title = name;
  task.setAttribute('aria-label', name);
  task.setAttribute('aria-controls', frame.id);
  task.querySelector('span')!.textContent = name;
  // Short labels distinguish multiple minimized demos on touch screens.
  const initials = document.createElement('b');
  initials.textContent = slug === 'philosophy-atlas' ? 'Φ' : name.match(/[A-Z]/g)?.slice(0, 3).join('') || name.slice(0, 2);
  initials.setAttribute('aria-hidden', 'true');
  task.prepend(initials);

  const folder = frame.querySelector<HTMLElement>('.demo-overview')!;
  const article = root.querySelector<HTMLElement>('[data-project-key="' + slug + '"]');
  const row = document.getElementById('project-' + slug);
  if (article) {
    // Move the existing simulation, including its event handlers and current selection.
    const nav = root.querySelector<HTMLElement>('#group-selected .case-nav')?.cloneNode(true) as HTMLElement | undefined;
    if (nav) {
      nav.hidden = false;
      const picker = nav.querySelector('select')!;
      picker.removeAttribute('id');
      picker.value = article.id;
      picker.onchange = () => {
        root.querySelector<HTMLAnchorElement>('.directory a[href="#' + picker.value + '"]')?.click();
        picker.value = article.id;
      };
      folder.append(nav);
    }
    folder.append(article);
    frame.dataset.example = '';
  } else if (row?.querySelector('.archive-body')) {
    const info = row.querySelector<HTMLElement>('.archive-body')!.cloneNode(true) as HTMLElement;
    info.querySelectorAll('[id]').forEach(item => item.removeAttribute('id'));
    const heading = document.createElement('h2');
    heading.textContent = name;
    const launch = info.querySelector<HTMLAnchorElement>('[data-demo-launch]')!;
    launch.className = 'ws-btn primary';
    info.querySelector('.links')!.prepend(launch);
    folder.append(heading, info);
  }
  if (folder.childElementCount) {
    // The demo can be the first view, so label the other view explicitly.
    const actions = frame.querySelector<HTMLElement>('.demo-actions')!;
    const details = frame.querySelector<HTMLButtonElement>('.game-back')!;
    details.classList.remove('ws-bevel');
    details.textContent = article ? 'Quick example' : 'Project info';
    details.removeAttribute('aria-label');
    details.removeAttribute('title');
    actions.append(details);
    const fullCase = folder.querySelector<HTMLAnchorElement>('[data-project-case]');
    if (fullCase) {
      const link = document.createElement('a');
      link.href = fullCase.getAttribute('href')!;
      link.textContent = 'Full case';
      actions.append(link);
    }
  }
  root.querySelector('.ws-desktop')!.append(frame);
  root.querySelector('.ws-tasks')!.append(task);
  return frame;
}

// Catch authored Markdown links too, including lessons linked from field notes.
export function demoTarget(source: HTMLElement) {
  const launch = demoRoute(source.dataset.demoLink);
  if (launch) return launch;
  const example = source.dataset.example;
  if (example && demoName(example)) return { slug: example, url: 'folder' };
  return demoRoute(source.getAttribute('href'));
}

// A few published guides contain their own "open full screen" or new-tab links.
// Keep local navigation in that frame, and send other demos back to the desktop.
export function bindDemoLinks(frame: HTMLIFrameElement, launch: (slug: string, url: string) => void) {
  const doc = frame.contentDocument;
  if (!doc) return; // Remote photography site has its own origin.
  doc.addEventListener('click', event => {
    if (event.defaultPrevented) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || link.tagName !== 'A' || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    const route = demoRoute(url.origin === location.origin ? url.pathname + url.search + url.hash : url.href);
    if (route && (url.origin !== location.origin || !url.pathname.startsWith(new URL(frame.src).pathname))) {
      event.preventDefault();
      launch(route.slug, route.url);
    } else if (link.target && link.target !== '_self' && url.origin === location.origin) {
      link.target = '_self';
    }
  });
}
