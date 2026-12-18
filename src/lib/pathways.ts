// A pulse shared by two banks of routes. Keep the central rhythm intact
// on narrow screens and let the outer traces extend to the screen edges.
export function paintPathways(canvas: HTMLCanvasElement, night: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const w = canvas.width = Math.min(1200, Math.max(400, Math.round(352 * aspect)));
  const h = canvas.height = Math.min(1080, Math.max(192, Math.round(w / aspect)));
  const cx = Math.floor(w / 2), cy = Math.floor(h * .52);
  const base = night ? '#061326' : '#0a3544';
  const mint = night ? '#94ffda' : '#ceffda';
  const rect = (x: number, y: number, width: number, height: number, ink: string | CanvasGradient) => {
    ctx.fillStyle = ink;
    ctx.fillRect(cx + x, cy + y, width, height);
  };
  const glow = (x: number, y: number, r: number, ink: string) => {
    const fill = ctx.createRadialGradient(cx + x, cy + y, 0, cx + x, cy + y, r);
    fill.addColorStop(0, ink);
    fill.addColorStop(1, ink.slice(0, 7) + '00');
    rect(x - r, y - r, r * 2, r * 2, fill);
  };

  rect(-cx, -cy, w, h, base);
  glow(-84, 46, 236, night ? '#0d5a8166' : '#18769699');
  glow(74, -30, 245, night ? '#06847a55' : '#0eb38688');
  // Scope graticule with a dotted subdivision every eight pixels.
  for (let x = -Math.floor(cx / 8) * 8; x <= cx; x += 8) {
    if (x % 32 === 0) rect(x, -cy, 1, h, '#71d7e215');
    for (let y = -Math.floor(cy / 8) * 8; y <= cy; y += 8) {
      rect(x, y, 1, 1, '#8fd4e63d');
      if (x % 64 === 0 && y % 64 === 0) {
        rect(x - 2, y, 5, 1, '#95dae33d');
        rect(x, y - 2, 1, 5, '#95dae33d');
      }
    }
  }
  for (let y = -Math.floor(cy / 32) * 32; y <= cy; y += 32) rect(-cx, y, w, 1, '#71d7e215');

  // Plot each segment on the pixel grid, including the steep sides of the spike.
  const trace = (points: [number, number][], ink: string, width = 1) => {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], dx = points[i][0] - x, dy = points[i][1] - y;
      const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let t = 0; t <= steps; t++) {
        const inset = Math.floor((width - 1) / 2);
        rect(x + Math.round(dx * t / steps) - inset, y + Math.round(dy * t / steps) - inset, width, width, ink);
      }
    }
  };
  const junction = (x: number, y: number, ink: string, r: number) => {
    glow(x, y, r * 6, ink + '55');
    rect(x - r, y - r + 1, 2 * r + 1, 2 * r - 1, ink);
    rect(x - r + 1, y - r, 2 * r - 1, 2 * r + 1, ink);
    rect(x - r + 1, y - r + 1, 2 * r - 1, 2 * r - 1, base);
    rect(x - 1, y - 1, 3, 3, ink);
  };

  for (const s of [-1, 1]) {
    const route = (ink: string, ...points: [number, number][]) =>
      trace(points.map(([x, y]) => [s * x, s * y]), ink);
    const blue = s === 1 ? '#49d1bc' : '#4ebee4';
    route(blue + '88', [96, -28], [128, -60], [178, -60], [214, -96], [cx + 1, -96]);
    route(blue, [80, 0], [128, -48], [184, -48], [210, -74], [cx + 1, -74]);
    route(blue + '88', [110, 0], [146, -36], [208, -36], [224, -52], [cx + 1, -52]);
    route(blue, [80, 0], [166, 0], [188, -22], [cx + 1, -22]);
    route(blue + 'aa', [120, 0], [152, 32], [208, 32], [250, 74], [cx + 1, 74]);
    route(blue + '66', [72, 32], [86, 32], [102, 48], [162, 48], [186, 72]);
    junction(96 * s, -28 * s, blue, 2);
    junction(72 * s, 32 * s, '#ffca80', 2);
    junction(120 * s, 0, blue, 3);
    junction(162 * s, -48 * s, mint, 3);
    junction(186 * s, 72 * s, blue, 2);
  }
  const pulse: [number, number][] = [
    [-80, 0], [-57, 0], [-49, -7], [-44, -8], [-40, -7], [-33, 0],
    [-18, 0], [-11, 9], [-2, -60], [9, 30], [16, 1], [27, 0],
    [36, -11], [42, -14], [48, -13], [53, -9], [60, 0], [80, 0],
  ];
  glow(0, -10, 77, '#38ffd128');
  trace(pulse, '#4efbcc1a', 4);
  trace(pulse, mint, 2);
  for (const x of [-80, 80]) junction(x, 0, mint, 5);

  // Fade the outer tracks under the desktop shortcuts.
  const shade = ctx.createLinearGradient(0, 0, w, 0);
  const edge = night ? '#030c1d' : '#062536';
  const clear = Math.min(.3, .5 - 84 / w);
  shade.addColorStop(0, edge + 'f8');
  shade.addColorStop(clear * .54, edge + 'ac');
  shade.addColorStop(clear, edge + '00');
  shade.addColorStop(1 - clear, edge + '00');
  shade.addColorStop(1 - clear * .54, edge + 'ac');
  shade.addColorStop(1, edge + 'f8');
  rect(-cx, -cy, w, h, shade);
}
