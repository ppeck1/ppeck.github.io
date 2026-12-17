// The Android BirdRig in its original cut-paper coordinates. The perch sits at (50, 113).
const ink = '#233138', paper = '#fff8e9', coral = '#e18b68';
const feathers = ['#81849e', '#a59a8f', '#73969a', '#9e9fb2', '#657286', '#adaaa1', '#998aab', '#80958b'];
const bodies = {
  upright: 'M53 34C80 34 86 67 79 94C75 109 34 111 29 94C21 74 34 41 53 34Z',
  round: 'M54 44C89 42 96 71 84 93C75 114 25 113 17 87C9 61 27 45 54 44Z',
  boxy: 'M35 44C43 38 69 40 76 46L84 90Q84 104 69 106H31Q19 103 22 89L25 56Q27 47 35 44Z',
  pear: 'M55 34C78 35 77 58 86 79C98 108 29 119 19 94C8 72 36 51 40 42Q44 33 55 34Z',
};
const marks = {
  bib: '<ellipse cx="54" cy="56.5" rx="14" ry="13.5"/>',
  patch: '<circle fill="#cfccd7" cx="38.5" cy="84.5" r="14.5"/>',
  stripe: '<path d="M28 84L69 94" stroke="#fff8e9" stroke-width="8"/><path d="M33 70L75 81" stroke="currentColor" stroke-width="6"/>',
  speckles: [[31,70],[44,90],[58,77],[76,88],[30,91]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join(''),
};
const hats = {
  crown: '<path d="M36 17L32 1L45 7L52-3L59 7L72 0L69 18Z" fill="#d7a65e"/><path d="M40 13H65" stroke="#fff8e9" stroke-width="3"/>',
  cap: '<path d="M29 17a23.5 13 0 0 1 47 0Z" fill="#f5be4f" stroke="none"/><path d="M30 18H85" stroke-width="3"/>',
  glasses: '<g fill="none" stroke-width="2.3"><rect x="34" y="24" width="17" height="15" rx="4"/><rect x="56" y="24" width="18" height="15" rx="4"/><path d="M51 29H56"/></g>',
  tophat: '<rect x="35" y="-8" width="34" height="25" rx="3" fill="#233138"/><path d="M28 18H78" stroke-width="5"/><path d="M36 11.5H68" stroke="#e18b68" stroke-width="5" stroke-linecap="butt"/>',
  leaf: '<path d="M53 15Q51-7 72-3Q77 13 53 15Z" fill="#729c78"/><path d="M53 15L68 1" stroke-width="1.5"/>',
};
const collars = {
  scarf: '<path d="M36 51L70 52" stroke="#e18b68" stroke-width="8"/><path d="M40 52L28 75L44 71L50 52Z"/>',
  bow: '<path d="M52 54L36 46V62ZM53 54L69 46V62Z"/><circle fill="#233138" cx="53" cy="54" r="3"/>',
  medal: '<path d="M39 49L53 73L69 49" fill="none" stroke="#e18b68" stroke-width="5"/><circle cx="53" cy="75" r="8" fill="#f5be4f"/>',
};

// Keep the same feather tint for each ID as Kotlin String.hashCode().
function hashCode(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0;
  return h;
}
function mix(a, b, amount) {
  const rgb = [1, 3, 5].map(i => Math.round(
    parseInt(a.slice(i, i + 2), 16) * (1 - amount) + parseInt(b.slice(i, i + 2), 16) * amount
  ));
  return `rgb(${rgb.join(',')})`;
}

let serial = 0;
export function bird(definition, index = 0) {
  const { id, body, mark, accessory, idle } = definition;
  const hash = hashCode(id);
  const feather = feathers[Math.abs(hash % feathers.length)];
  const dark = mix(feather, ink, .32), light = mix(feather, paper, .22);
  const shade = 'plumage-' + ++serial; // A bird can appear on several wires and in the book.
  const mood = ['curious', 'grumpy', 'noisy', 'startled', 'curious'][(hash & 0x7fffffff) % 5];
  const pose = ['look', 'preen', 'wing', 'foot', 'settle'].includes(idle) ? idle : 'blink';
  const phase = Math.abs(hash ^ (index * 997));
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"
    class="pigeon" viewBox="0 -13 100 126" preserveAspectRatio="xMidYMax meet"
    data-idle="${pose}" data-mood="${mood}" data-facing="${index % 3 === 1 ? 'left' : 'right'}"
    style="--pe-delay:-${phase % 11000}ms;--pe-period:${5200 + phase % 4800}ms;--pe-blink:${3000 + phase % 4200}ms"
    fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2">
    <defs>
      <linearGradient id="${shade}" gradientUnits="userSpaceOnUse" x1="22" y1="45" x2="85" y2="110">
        <stop stop-color="${mix(feather,'#ffffff',.16)}"/><stop offset=".5" stop-color="${feather}"/>
        <stop offset="1" stop-color="${mix(feather,ink,.28)}"/>
      </linearGradient>
    </defs>
    <g class="pe-facing">
      <path d="M26 85L5 91L12 98L35 96Z" fill="${dark}"/>
      <path d="M12 94L29 90" stroke="${light}" stroke-width="1.8"/><path d="M17 98L31 93" stroke-width="1.5"/>
      <ellipse class="pe-far" cx="32" cy="69" rx="14" ry="25" fill="#66677b"/>
      <g class="pe-foot"><path d="M43 101L42 112" stroke="${coral}" stroke-width="4"/><path d="M34 113H48" stroke-width="2.4"/></g>
      <path d="M61 101L62 112" stroke="${coral}" stroke-width="4"/><path d="M55 113H70" stroke-width="2.4"/>
      <g class="pe-belly">
        <path d="${bodies[body] ?? bodies.pear}" fill="url(#${shade})"/>
        <g fill="${paper}" stroke="none" color="${dark}">
          <ellipse cx="46" cy="78.5" rx="16" ry="17.5" opacity=".1"/>${marks[mark] ?? ''}
        </g>
        <g class="pe-wing">
          <path d="M63 61C85 65 86 86 68 98C49 97 42 80 51 67Q56 62 63 61Z" fill="${dark}"/>
          <path d="M58 79L71 91M65 75L77 87" stroke="${feather}" stroke-width="2"/>
          <path d="M75.2 81.4A12.5 13 0 0 1 57.3 88.3" stroke="${light}" stroke-width="2"/>
          <path d="M56 86L63 94M62 86L68 92M68 86L73 90" opacity=".45" stroke-width="1.2"/>
        </g>
        <path d="M71 53.7A17 16.5 0 0 1 44.5 66.2" stroke="#5c9990" stroke-width="5"/>
        <path d="M67.5 58.8A14 15.5 0 0 1 51.3 69.7" stroke="#9e80b3" stroke-width="2.5" opacity=".8"/>
        <g class="pe-head">
          <ellipse cx="55" cy="${body === 'upright' ? 30.5 : 34.5}" rx="20" ry="20.5" fill="${light}"/>
          <path d="M40.5 28A14.5 13.5 0 0 1 55.8 18" stroke="${paper}" stroke-width="3.5" opacity=".3"/>
          <path d="M72 34L87 39L72 43Z" fill="${coral}" stroke-width="1.9"/>
          <path class="pe-mouth" d="M72 38L85 39L74 51Z" fill="${ink}"/>
          <ellipse cx="72" cy="35.5" rx="4" ry="2.5" fill="${paper}" stroke="none"/>
          <path d="M78 39H84" opacity=".6" stroke-width="1"/>
          <g class="pe-eye">
            <ellipse cx="64.5" cy="31" rx="5.5" ry="6" fill="${paper}"/>
            <g stroke="none"><circle cx="65" cy="31" r="3.6" fill="#e7ae57"/>
              <circle class="pe-pupil" cx="65.4" cy="31.7" r="2.4" fill="${ink}"/>
              <circle cx="64.5" cy="30.3" r=".9" fill="white"/></g>
          </g>
          <path class="pe-brow" d="M58 23L69 27" stroke-width="2.8"/>
          <path d="M46 16L42 10M49 16L48 9" stroke-width="2"/>
          ${hats[accessory] ?? ''}
        </g>
        <g fill="${coral}">${collars[accessory] ?? ''}</g>
      </g>
    </g>
  </svg>`;
}
