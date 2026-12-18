// Both chart and game windows start centered. Clamp the offset on content and viewport changes.
export function positionable(frame: HTMLElement, isMax: () => boolean, toggleSize: () => void) {
  const desktop = frame.parentElement!;
  const bar = frame.querySelector<HTMLElement>('.ws-bar')!;
  const draggable = matchMedia('(min-width:881px) and (min-height:521px) and (pointer:fine)');
  let x = 0, y = 0;
  function move(left: number, top: number) {
    if (frame.hidden || isMax()) return;
    const margin = Math.max(0, (desktop.clientWidth - frame.offsetWidth) / 2 - 3);
    const vertical = Math.max(0, (desktop.clientHeight - frame.offsetHeight) / 2 - 3);
    const offset = parseFloat(getComputedStyle(frame).marginLeft) / 2;
    x = Math.min(margin - offset, Math.max(-margin - offset, left));
    y = Math.min(vertical, Math.max(-vertical, top));
    frame.style.setProperty('--ws-x', x + 'px');
    frame.style.setProperty('--ws-y', y + 'px');
  }
  bar.addEventListener('dblclick', event => {
    if (!(event.target as Element).closest('button,a')) toggleSize();
  });
  bar.addEventListener('pointerdown', event => {
    if (event.button || !draggable.matches || isMax() || (event.target as Element).closest('button,a')) return;
    bar.setPointerCapture(event.pointerId);
    const dx = event.clientX - x, dy = event.clientY - y;
    const drag = (e: PointerEvent) => move(e.clientX - dx, e.clientY - dy);
    bar.addEventListener('pointermove', drag);
    bar.addEventListener('lostpointercapture', () => bar.removeEventListener('pointermove', drag), { once: true });
  });
  const keepOnScreen = () => draggable.matches ? move(x, y) : move(0, 0);
  const observer = new ResizeObserver(keepOnScreen);
  observer.observe(frame);
  observer.observe(desktop);
  return () => move(0, 0);
}
