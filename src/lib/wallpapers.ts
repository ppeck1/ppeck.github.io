import { paintHospital } from './hospital';
import { paintPathways } from './pathways';
import { paintLandscape } from './landscape';

const designs = new Map([
  ['hospital', paintHospital],
  ['pathways', paintPathways],
  ['lake', paintLandscape],
]);
const preference = 'emyr-wallpaper';

export function mountWallpapers(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('.ws-landscape')!;
  const toggle = root.querySelector<HTMLButtonElement>('#ws-wallpaper')!;
  const panel = root.querySelector<HTMLElement>('#ws-backgrounds')!;
  const options = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-wallpaper]'));
  let choice = 'hospital';
  let night = document.documentElement.dataset.theme === 'dark';
  try {
    const saved = localStorage.getItem(preference);
    if (saved && designs.has(saved)) choice = saved;
  } catch {}

  function paint(dark: boolean) {
    night = dark;
    designs.get(choice)!(canvas, night);
    if (!panel.hidden) renderChoices();
  }

  function renderChoices() {
    for (const option of options) {
      const id = option.dataset.wallpaper!;
      option.setAttribute('aria-pressed', String(choice === id));
      designs.get(id)!(option.querySelector('canvas')!, night);
    }
  }

  function show(visible: boolean, focus = true) {
    panel.hidden = !visible;
    toggle.setAttribute('aria-expanded', String(visible));
    if (visible) {
      renderChoices();
      panel.querySelector<HTMLElement>('[aria-pressed=true]')?.focus();
    } else if (focus) toggle.focus();
  }

  toggle.addEventListener('click', () => show(panel.hidden));
  panel.querySelector('header button')!.addEventListener('click', () => show(false));
  for (const option of options) {
    option.addEventListener('click', () => {
      choice = option.dataset.wallpaper!;
      try { localStorage.setItem(preference, choice); } catch {}
      paint(night);
    });
  }

  function outside(event: Event) {
    if (!panel.hidden && event.target instanceof Node && !panel.contains(event.target) && !toggle.contains(event.target))
      show(false, false);
  }
  document.addEventListener('focusin', outside);
  document.addEventListener('pointerdown', outside);
  document.addEventListener('keydown', (event) => {
    if (panel.hidden || event.key !== 'Escape') return;
    event.preventDefault();
    show(false);
  });
  return { paint };
}
