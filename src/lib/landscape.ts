// Draw once at pixel-art resolution. A fixed seed keeps the view consistent on resize.
export function paintLandscape(canvas: HTMLCanvasElement, night: boolean) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const scale = Math.max(2, Math.round(canvas.clientWidth / 520));
  const w = (canvas.width = Math.ceil(canvas.clientWidth / scale));
  const h = (canvas.height = Math.ceil(canvas.clientHeight / scale));
  let seed = 43;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function rect(x: number, y: number, width: number, height: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(width), Math.ceil(height));
  }
  function gradient(start: number, end: number, colors: string[]) {
    const fill = ctx.createLinearGradient(0, start, 0, end);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    ctx.fillStyle = fill;
    ctx.fillRect(0, start, w, end - start);
  }
  const lake = Math.floor(h * 0.725);
  gradient(
    0,
    lake,
    night ? ['#061532', '#13345b', '#17637a', '#3b9a95'] : ['#074859', '#116c70', '#3b9890', '#a8d6af'],
  );
  for (let i = 0; i < w * 0.32; i++) {
    const x = random() * w,
      y = random() * h * 0.4;
    if (i % 25 === 0) {
      rect(x - 1, y, 3, 1, '#dbfffe77');
      rect(x, y - 1, 1, 3, '#dbfffe77');
    }
    rect(x, y, 1, 1, random() > 0.75 ? '#ccf3e8' : '#8ed2c590');
  }
  const sunX = Math.floor(w * 0.921),
    sunY = Math.floor(h * 0.187);
  const radius = Math.round(Math.min(h * 0.066, w * 0.035));
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, radius * 3.5);
  glow.addColorStop(0, night ? '#b1ddff45' : '#ffdf913c');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, lake);
  for (let y = -radius; y <= radius; y++) {
    const dx = Math.floor(Math.sqrt(radius * radius - y * y));
    rect(sunX - dx, sunY + y, dx * 2 + 1, 1, night ? '#d3f9fe' : y > radius * 0.38 ? '#ffcb90' : '#fff0b7');
  }
  for (let i = 0; i < w / 17; i++) {
    const x = random() * w,
      y = h * (0.25 + random() * 0.21),
      size = 5 + random() * w * 0.07;
    const color = night ? '#9bced136' : '#cef4d76b';
    rect(x, y, size, 1, color);
    if (size > 15) rect(x + size * 0.35, y - 1, size * 0.45, 1, color);
  }

  const colors = night
    ? ['#235370', '#1c4862', '#133959', '#0e2b43']
    : ['#499792', '#337e82', '#1f6873', '#154f60'];
  function pine(x: number, y: number, height: number, color: string) {
    rect(x, y - height, 1, height, color);
    for (let i = 2; i < height * 0.92; i++) {
      const r = Math.floor(i * 0.19 * (0.55 + (i % 7) * 0.075));
      rect(x - r, y - height + i, r * 2 + 1, 1, color);
    }
  }
  for (const [i, color] of colors.entries()) {
    let rough = 0;
    for (let x = 0; x < w; x++) {
      const t = x / w;
      rough = rough * 0.87 + (random() - 0.5) * 2.3;
      const ridge =
        Math.sin(t * 21 + 3.1 * i) * 0.056 + Math.cos(t * 49 + i) * 0.032 + Math.sin(t * 71 + i) * 0.014;
      const y = Math.round(h * (0.418 + i * 0.085 + ridge) + rough);
      if (y < lake) rect(x, y, 1, lake - y, color);
      if (i === 3 && random() < 0.54) pine(x, y, 2 + random() * 7, color);
    }
  }
  gradient(lake, h, night ? ['#195774', '#0d324b'] : ['#389993', '#165a6a']);
  for (let i = 0; i < w; i++) {
    const x = random() * w,
      y = lake + random() * h * 0.26;
    const bright = Math.abs(x - sunX) < radius * 0.8 && random() > 0.45;
    rect(
      x,
      y,
      1 + random() * 13,
      1,
      bright ? (night ? '#a3dad7' : '#ffd898') : i % 2 ? '#9ee3c545' : '#0f435855',
    );
  }
  // Layered evergreen silhouettes frame the window even on an ultrawide desktop.
  for (let i = 0; i < 2; i++) {
    const color = night ? ['#102c43', '#06182c'][i] : ['#125261', '#093647'][i];
    for (let x = 0; x < w; x++) {
      const edge = Math.pow(Math.abs(x / w - 0.5) * 2, 5);
      const y = h * (0.96 + i * 0.05 - edge * 0.14 + Math.sin(x * 0.046) * 0.013);
      rect(x, y, 1, h - y + 1, color);
      if (random() < 0.33) pine(x, y, Math.floor(4 + random() * h * (0.06 + edge * 0.21)), color);
    }
  }
}
