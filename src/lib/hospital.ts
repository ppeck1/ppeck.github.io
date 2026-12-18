// Riverside campus at the change of shift. Use integer coordinates throughout
// so the small details stay sharp when the desktop enlarges the canvas.
export function paintHospital(canvas: HTMLCanvasElement, night: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const w = canvas.width = Math.min(860, Math.max(218, Math.round(256 * aspect)));
  const h = canvas.height = Math.min(650, Math.max(152, Math.round(w / aspect)));
  const middle = Math.floor(w / 2);
  const bank = Math.round(h * (aspect < 1 ? .79 : .75));
  const street = bank - 10;
  let seed = 3761;
  function random(n: number) {
    seed = seed * 16807 % 2147483647;
    return Math.floor(seed / 2147483647 * n);
  }
  const color = (late: string, early: string) => night ? late : early;
  const paint = (x: number, y: number, width: number, height: number, ink: string | CanvasGradient) => {
    ctx.fillStyle = ink;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  };
  const glow = (x: number, y: number, r: number, ink: string) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, ink);
    light.addColorStop(1, ink.slice(0, 7) + '00');
    paint(x - r, y - r, r * 2, r * 2, light);
  };
  const gradient = (y: number, bottom: number, colors: string[]) => {
    const fill = ctx.createLinearGradient(0, y, 0, bottom);
    colors.forEach((ink, i) => fill.addColorStop(i / (colors.length - 1), ink));
    paint(0, y, w, bottom - y, fill);
  };

  gradient(0, bank, night
    ? ['#060e28', '#102956', '#205183', '#5488a6', '#ffad9a']
    : ['#135477', '#278897', '#74c5bf', '#f9c89a', '#fa9b78']);
  for (let i = 0; i < w * h / 740; i++) {
    const x = random(w), y = random(Math.round(bank * .65));
    if (night && i % 23 === 0) {
      paint(x - 1, y, 3, 1, '#96ccff66');
      paint(x, y - 1, 1, 3, '#96ccff66');
    }
    paint(x, y, 1, 1, night ? ['#b5dbff66', '#e4faffcc', '#8bbada88'][i % 3] : '#dcfff338');
  }

  // A pale moon over the towers. Broken bands of clouds catch the horizon light.
  const moon = Math.round(w * (aspect < 1 ? .57 : .72));
  const high = Math.round(h * (aspect < 1 ? .24 : .195));
  const radius = Math.round(Math.min(h * .055, w * .057));
  glow(moon, high, radius * 4, color('#6ef1ff55', '#ffdf8499'));
  for (let i = -radius; i <= radius; i++) {
    const dx = Math.round(Math.sqrt(radius * radius - i * i));
    paint(moon - dx, high + i, dx * 2 + 1, 1, color('#d3fbff', '#fff6cb'));
  }
  for (let i = 0; i < w / 21; i++) {
    const x = random(w + 48) - 48, y = Math.round(h * .24) + random(Math.floor(h * .31));
    const size = random(38) + 13;
    const mist = color('#80a4db26', '#ffead53e');
    paint(x - 6, y, size, 1, mist);
    paint(x + 4, y - 2, Math.floor(size * .65), 2, mist);
    paint(x + 7, y - 3, Math.floor(size * .3), 1, mist);
    paint(x + size - 11, y + 1, random(16) + 5, 1, color('#f5c5ec44', '#fff6cf65'));
  }

  // Two city layers. Vary tower heights, roof silhouettes and window rhythms.
  const distant = color('#345882', '#578a95'), near = color('#1c3961', '#326980');
  const shade = color('#102747', '#224c60'), ink = color('#091a35', '#103549');
  const cool = color('#7ae1e1', '#a0ece0'), warm = color('#ffcf82', '#ffdb97');
  for (let layer = 0; layer < 2; layer++) {
    const face = layer ? near : distant;
    for (let x = -10; x < w;) {
      const wide = 6 + random(14), top = bank - (layer ? 24 : 43) - random(20) - (random(6) ? 0 : 16);
      paint(x, top, wide, bank - top, face);
      paint(x, top, 2, bank - top, '#99c7e825');
      paint(x + 2, top - 2, wide - 5, 2, face);
      if (!random(5)) {
        paint(x + 3, top - 9, 1, 7, face);
        paint(x + 3, top - 9, 1, 1, '#ff987d');
      }
      for (let y = top + 3; y < street; y += 4)
        for (let j = 2; j < wide - 2; j += 4)
          if (!random(4)) paint(x + j, y, 2, 1, random(3) ? '#88d6e466' : '#ffd18c99');
      x += wide + random(4);
    }
  }

  // Hospital geometry is relative to the entrance, with taller wings behind
  // the street-level pavilion. The edges of the wings crop on narrow phones.
  const block = (x: number, y: number, a: number, b: number, c: string) =>
    paint(middle + x, street + y, a, b, c);
  const wall = color('#336081', '#548998');
  const rim = color('#7aacca', '#a0d5cd');
  const glass = color('#123654', '#24647c');
  const windows = [warm, '#ffa774', cool, '#58aacc', '#4494bd', glass, glass, glass];
  // Bright western edges and shadowed short faces give each wing a turn.
  function ward(x: number, top: number, bays: number, floors: number) {
    const front = bays * 8 + 4;
    block(x, top, front, -top, wall);
    block(x + front, top, 16, -top, shade);
    block(x, top, 2, -top, rim);
    block(x + 3, top - 4, 14, 4, near);
    block(x + 5, top - 5, 9, 1, rim);
    block(x - 1, top - 1, front + 18, 3, ink);
    block(x - 1, top - 2, front + 2, 1, rim);
    block(x + front + 1, top - 2, 16, 1, wall);
    for (let floor = 0; floor < floors; floor++) {
      const y = top + 4 + floor * 9;
      block(x + 2, y, front - 2, 6, ink);
      block(x + 2, y + 6, front - 2, 1, '#bcf4ee66');
      for (let bay = 0; bay < bays; bay++) {
        const left = x + 4 + bay * 8;
        block(left, y + 1, 6, 4, windows[random(windows.length)]);
        block(left + 2, y + 1, 1, 4, '#0b2f535c');
        if (!random(4)) block(left, y + 1, 6, 2, '#173a6099');
      }
      for (let side = 0; side < 3; side++) {
        const left = x + front + 2 + side * 5;
        block(left, y + 1, 3, 4, !random(5) ? '#cb916c' : ink);
      }
    }
  }
  // Suspended glass corridor, including mullions and piers.
  block(-87, -29, 179, 13, ink);
  block(-87, -30, 179, 1, rim);
  for (let x = -85; x < 90; x += 4) {
    block(x, -27, 3, 7, cool);
    block(x, -23, 3, 3, '#174a6666');
  }
  for (const x of [-64, 63]) block(x, -16, 3, 16, shade);
  ward(-139, -44, 6, 4);
  ward(77, -56, 6, 5);
  ward(-50, -72, 10, 7);

  // Antenna array and a backlit wayfinding cross on the stair tower.
  block(-35, -86, 1, 13, shade);
  block(-38, -82, 7, 1, shade);
  block(-35, -87, 1, 1, '#ff846b');
  block(15, -77, 14, 5, near);
  for (let x = 17; x < 29; x += 3) block(x, -76, 1, 3, shade);
  block(-14, -87, 28, 87, shade);
  block(-13, -86, 2, 86, wall);
  block(-10, -86, 20, 85, ink);
  block(10, -86, 1, 86, wall);
  block(-15, -89, 30, 2, rim);
  for (let y = -61; y < -10; y += 9) {
    block(-7, y, 14, 5, glass);
    block(-7, y, 14, 1, '#57b8c7');
    block(-7, y + 1, 6, 3, random(2) ? '#3a81a1' : '#68c4cf');
  }
  glow(middle, street - 75, 28, '#24ffd789');
  block(-3, -84, 7, 19, '#36e8bb');
  block(-9, -78, 19, 7, '#36e8bb');
  block(-2, -83, 5, 17, '#dafff3');
  block(-8, -77, 17, 5, '#dafff3');

  // Lower pavilion, the lit entrance, a parked ambulance and the access road.
  ward(-56, -23, 11, 2);
  block(-23, -17, 46, 17, ink);
  block(-20, -13, 40, 13, '#bb815a');
  for (let x = -18; x < 20; x += 5) block(x, -12, 4, 10, '#ffd395');
  block(-6, -10, 12, 10, shade);
  block(-5, -9, 4, 9, warm);
  block(1, -9, 4, 9, warm);
  block(-27, -18, 54, 4, shade);
  block(-26, -17, 52, 1, '#50e3cf');
  block(-22, -14, 44, 1, '#fff3bd');
  for (const x of [-22, -12, 11, 21]) block(x, -13, 2, 13, ink);
  glow(middle, street - 8, 20, '#ffb14b48');
  block(-middle, 0, w, 10, ink);
  block(-middle, 0, w, 1, wall);
  block(-middle, 1, w, 2, shade);
  for (let x = -middle; x < middle; x += 9) block(x, 2, 4, 1, wall);
  block(32, -6, 12, 7, '#b7d8d9');
  block(28, -4, 5, 5, '#90b8cd');
  block(26, -2, 4, 3, '#b7d8d9');
  block(29, -4, 3, 2, ink);
  block(27, -1, 17, 1, '#fa7853');
  block(36, -4, 5, 1, shade);
  block(38, -5, 1, 3, shade);
  block(30, -5, 2, 1, '#ff725c');
  block(26, -2, 1, 1, '#ffeeac');
  for (const x of [29, 39]) block(x, 0, 3, 2, ink);

  // A promenade of trees and warm lamps. Leave the center entrance open.
  function tree(x: number, base: number, size: number, fill: string, edge: string) {
    paint(x, base - size, 2, size, fill);
    for (let i = 0; i < size - 2; i++) {
      const reach = Math.floor(Math.sqrt(i * (size - i)) * .65) + random(3);
      paint(x - reach, base - size + i, 2 * reach + 1, 1, fill);
      if (i < size * .62) paint(x - reach, base - size + i, random(4), 1, edge);
    }
  }
  for (let x = 0; x < w; x += 4 + random(9)) {
    if (Math.abs(x - middle) > 53)
      tree(x, street + 4, 7 + random(13), color('#0b263c', '#103d4e'), '#30767b');
  }
  paint(0, bank - 4, w, 1, wall);
  for (let x = middle % 39; x < w; x += 39) {
    if (Math.abs(x - middle) < 46) continue;
    paint(x, bank - 13, 1, 10, ink);
    glow(x, bank - 13, 8, '#ffc47766');
    paint(x - 1, bank - 14, 3, 2, '#ffe8ae');
    paint(x, bank - 2, 1, 1, warm);
  }

  // Reflect narrow strips from the finished shoreline. Lengthen the ripples
  // towards the viewer, breaking the reflection into horizontal bands.
  gradient(bank, h, night ? ['#34759a', '#12335b', '#071a35'] : ['#629fa0', '#226279', '#103c52']);
  // Snapshot the source once so each ripple doesn't copy the canvas onto itself.
  const reflection = document.createElement('canvas');
  reflection.width = w;
  reflection.height = 94;
  const mirror = reflection.getContext('2d');
  mirror?.drawImage(canvas, 0, 94 - bank);
  ctx.globalAlpha = .42;
  for (let y = bank; y < h; y++) {
    const d = (y - bank) / (h - bank);
    const from = 91 - Math.round(d * 86) - random(4);
    ctx.drawImage(reflection, 0, from, w, 1, random(3 + Math.floor(d * 11)) - Math.floor(1 + d * 5), y, w, 1);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < w * 1.85; i++) {
    const y = bank + random(h - bank), x = random(w);
    const light = Math.abs(x - moon) < random(radius * 3);
    const entry = Math.abs(x - middle) < random(27);
    paint(x, y, 1 + random(8), 1, light ? color('#aff1ff94', '#ffedbaab') : entry ? '#ffcf866e' :
      random(3) ? '#0b224968' : '#66ccd875');
  }

  // Foreground vegetation and a shaded margin for white desktop labels.
  for (let x = 0; x < w; x += 3) {
    const edge = Math.abs(x - middle) / middle;
    const y = h + 5 - Math.floor(32 * edge ** 4) - random(4);
    paint(x, y, 3, h - y + 8, ink);
    if (edge > .62 && !random(3)) tree(x, y + 3, 5 + random(8) + Math.round(42 * edge ** 6), ink, shade);
  }
  const edges = ctx.createLinearGradient(0, 0, w, 0);
  const margin = Math.min(.31, Math.max(.09, 120 / canvas.clientWidth));
  edges.addColorStop(0, '#03132ccc');
  edges.addColorStop(margin * .65, '#03132c72');
  edges.addColorStop(margin * 1.45, '#03132c00');
  edges.addColorStop(1 - margin * 1.45, '#03132c00');
  edges.addColorStop(1 - margin * .65, '#03132c72');
  edges.addColorStop(1, '#03132ccc');
  paint(0, 0, w, h, edges);
}
