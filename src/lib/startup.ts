const powerKey = 'emyr-powered-on-v1';

// Aim at the actual opening in the bezel. The room moves with the machine,
// but the live workstation behind the glass stays at its native resolution.
function aimCamera(camera: HTMLElement, room: HTMLElement, glass: HTMLElement) {
  const { width, height } = camera.getBoundingClientRect();
  const { left, right, top, bottom } = glass.getBoundingClientRect();
  const cx = (left + right) / 2, cy = (top + bottom) / 2;
  // Zoom past the rounded corners, even in portrait or on an ultrawide.
  const zoom = Math.max(width / (right - left), height / (bottom - top)) * 1.08;
  camera.style.transformOrigin = cx + 'px ' + cy + 'px';
  camera.style.setProperty('--pan-x', width / 2 - cx + 'px');
  camera.style.setProperty('--pan-y', height / 2 - cy + 'px');
  camera.style.setProperty('--zoom', String(zoom));
  room.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0,
    ${left}px ${top}px, ${right}px ${top}px, ${right}px ${bottom}px, ${left}px ${bottom}px, ${left}px ${top}px)`;
}

export function mountStartup(shortcut: HTMLElement) {
  const dialog = document.getElementById('boot-screen') as HTMLDialogElement;
  const power = document.getElementById('boot-power') as HTMLButtonElement;
  const skip = document.getElementById('boot-skip')!;
  const tone = document.getElementById('boot-tone') as HTMLAudioElement;
  const camera = document.getElementById('boot-camera')!;
  const room = document.getElementById('boot-room')!;
  const glass = document.getElementById('boot-glass')!;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer: ReturnType<typeof setTimeout>;

  function close() {
    clearTimeout(timer);
    if (!dialog.open) return;
    tone.pause();
    dialog.close();
    dialog.dataset.phase = 'standby';
    room.style.clipPath = '';
    power.disabled = false;
  }

  function finish() {
    if (!dialog.open) return;
    close();
    try {
      localStorage.setItem(powerKey, 'yes');
    } catch { /* Still usable with browser storage disabled. */ }
    shortcut.focus({ preventScroll: true });
  }

  function open() {
    if (dialog.open || !dialog.showModal) return;
    dialog.dataset.phase = 'standby';
    dialog.showModal();
    // Don't load the sound for returning visitors or direct links.
    if (!motion.matches) tone.preload = 'auto';
    power.focus({ preventScroll: true });
  }

  function enter(hash: string, initial: boolean) {
    // A shared link or a trip back from a case study always takes precedence.
    close();
    if (hash === 'startup') {
      history.replaceState(history.state, '', location.pathname + location.search);
      open();
    } else if (initial && !hash && !history.state?.chartReturn) {
      try {
        if (localStorage.getItem(powerKey) === 'yes') return;
      } catch {}
      open();
    }
  }

  power.addEventListener('click', () => {
    if (!dialog.open || dialog.dataset.phase !== 'standby') return;
    if (motion.matches) return finish();
    aimCamera(camera, room, glass);
    dialog.dataset.phase = 'starting';
    skip.focus({ preventScroll: true });
    power.disabled = true;
    // Start in the user's click. The original recording has a 1.54s lead-in.
    tone.volume = .3;
    tone.currentTime = 0;
    void tone.play().catch(() => { /* A blocked or missing recording is nonfatal. */ });
    timer = setTimeout(finish, 2800);
  });
  camera.addEventListener('animationend', (event) => {
    if (event.target === camera && dialog.dataset.phase === 'starting') finish();
  });
  skip.addEventListener('click', finish);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish();
  });
  function finishIfMoving() {
    if (dialog.dataset.phase === 'starting') finish();
  }
  motion.addEventListener('change', () => {
    if (motion.matches) finishIfMoving();
  });
  // A rotated device invalidates the measured aperture.
  window.addEventListener('resize', finishIfMoving);
  window.addEventListener('pagehide', finishIfMoving);

  return { enter, open };
}
