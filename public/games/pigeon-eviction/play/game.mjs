import { levels, starterIds, createMatch, toggle, botMove, commit, popcount, slotIndex, validate, outcome } from './rules.mjs';
import { bird } from './birds.mjs';
import { audio } from './audio.mjs';

const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const $ = selector => app.querySelector(selector);
const storageKey = 'ppeck.pigeon-eviction.v1';
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const rule = 'Shoo the last pigeon and you lose.';
let birds, catalog, owned, guaranteed, match, result;
let muted = false, reduced = false, visible = true;
let view = 'home', phase, timer, returnPage;
const still = () => reduced || systemMotion.matches;
const computer = () => match.mode === 'solo' && match.actor === 2;
const list = n => Array.from({length: n}, (_, i) => i + 1);
const art = (id, slot) => bird(catalog.get(id), slot);
const button = (id, label, style = '') => `<button data-action="${id}" class="${style}">${label}</button>`;
const textButton = (id, label) => button(id, label, 'plain');

function warn(message) {
  notice.textContent = message;
  notice.hidden = false;
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ match, owned, guaranteed, muted, reduced, result }));
  } catch { warn('Storage unavailable. This game will last until the window closes.'); }
}
function restore() {
  owned = starterIds(birds);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return;
    muted = saved.muted === true;
    reduced = saved.reduced === true;
    owned = [...new Set([...owned, ...saved.owned.filter(id => catalog.has(id))])];
    if (owned.includes(saved.guaranteed)) guaranteed = saved.guaranteed;
    if (saved.match) {
      const snapshot = validate(saved.match);
      if (!snapshot.lineup.every(id => catalog.has(id))) throw Error('Unknown bird');
      if (snapshot.done) {
        // Rebuild the display from the same pre-award collection and seed. Never award a card twice.
        result = outcome(snapshot, birds, owned.filter(id => id !== saved.result?.awarded));
      }
      match = snapshot;
    }
  } catch { warn('Could not restore a saved game. You can still start a new round.'); }
}
function page(name, html, scene = 'menu') {
  clearTimeout(timer);
  view = name;
  audio.setScene(scene);
  app.className = name;
  app.innerHTML = html;
  window.scrollTo(0, 0);
  if (visible && !document.hidden) app.focus({preventScroll: true});
}
function panel(name, title, contents, back = 'home', label = 'Back') {
  page(name, `<section class="panel">${back ? textButton(back, '‹ ' + label) : ''}<h1>${title}</h1>${contents}</section>`);
}
function home() {
  page('home', `<section class="landing">
    <h1>Pigeon<br>Eviction</h1>
    <div class="flock" aria-hidden="true">
      <div>${bird(birds[1], 0)}</div><div>${bird(birds[0], 2)}</div><div class="left">${bird(birds[2], 1)}</div>
    </div>
    <p>${rule}</p>
    <div class="actions">
    ${match && !match.done ? button('resume', 'Resume game', 'accent') : ''}
    ${button('solo', 'One player')}
    ${button('shared', 'Two players', 'accent')}
    </div>
    <nav>${textButton('book', 'Bird book')}${textButton('settings', 'Settings')}${textButton('help', 'Rules')}</nav>
  </section>`, 'home');
}
function difficulty() {
  panel('difficulty', 'Difficulty', levels.map(level =>
    button('level-' + level.level, `<span>${level.subtitle}</span><strong>${level.title}</strong>${bird(birds[level.level - 1], 1)}`, 'level')
  ).join(''));
}
function begin(mode, level, opener = 1) {
  match = createMatch({ birds, mode, level, opener, guaranteed, owned });
  result = guaranteed = null;
  save();
  board(true);
}
function help() {
  panel('help', 'How to play', `<ol>
    <li>Pick one or more pigeons on <b>one wire</b>. They don’t have to sit together.</li>
    <li>Tap a bird again to deselect it. Pick a different wire to switch.</li>
    <li>Press <b>Shoo</b> to send them flying. Then it’s the other player’s turn.</li>
    <li><b>${rule}</b></li>
    </ol>
    <p>Solo wins can unlock birds. Stars rate your key moves. Forced moves don’t count.</p>
    <p>Use Tab or the arrow keys to reach a pigeon, Space to select and Enter on Shoo to commit. Esc pauses a round.</p>`,
    returnPage, returnPage === 'resume' ? 'Resume' : 'Back');
}
function book() {
  panel('book', 'Bird book', `<p>${owned.length} of ${birds.length} collected · Win solo rounds to discover more.</p><div class="cards">${
    birds.map((card, i) => owned.includes(card.id)
      ? button('card-' + i, `${bird(card, i)}${card.name}`, 'card')
      : `<div class="card locked">${bird(card, i)}Undiscovered</div>`).join('')
    }</div>`);
}
function settings() {
  panel('settings', 'Settings', `<div class="switches">
    <label><input id="sound" type="checkbox" ${muted ? '' : 'checked'}> Voices and sound effects</label>
    <label><input id="motion" type="checkbox" ${still() ? 'checked' : ''} ${systemMotion.matches ? 'disabled' : ''}> Reduce motion</label></div>
    <p>${systemMotion.matches ? 'Your device’s reduced motion setting is on. ' : ''}This edition stores your match, settings and Bird book in this browser.</p>`, returnPage);
}
function pause() {
  if (match.done) return finale(false);
  panel('pause', 'Paused', `<div class="portrait left">${bird(birds[0])}</div>
    <div class="actions">${button('resume', 'Resume', 'accent')}${button('help','Rules','outline')}
    ${button('settings','Settings','outline')}${textButton('end','End this game')}</div>`, null);
}
function board(arrival = false) {
  const solo = match.mode === 'solo';
  page('board', `<header>
    <div><h1 id="turn" aria-live="polite"></h1><span>${solo ? 'vs ' + levels[match.level - 1].title : 'Two player game'}</span></div>
    <button class="outline" data-action="pause">Pause</button>
  </header>
  <section class="wires ${arrival ? 'arrive' : ''}" aria-label="Pigeons on five wires">
    ${list(5).map(wire => `<div class="wire" role="group" aria-label="Wire ${wire}">
      <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 1 Q50 17 100 1"/></svg>
      ${list(wire).map(perch => {
        const index = slotIndex(wire, perch);
        const id = match.lineup[index];
        const x = 50 + (perch - (wire + 1) / 2) * 19.5;
        const lift = 8 * ((x - 50) / 50) ** 2;
        return `<button class="perch" data-wire="${wire}" data-perch="${perch}"
          style="left:${x}%;bottom:${lift}px;--wait:${index * 32}ms;--drift:${(x < 50 ? -1 : 1) * (12 + index % 4 * 7)}vw"
          aria-label="${catalog.get(id).name}, wire ${wire}, perch ${perch}" aria-pressed="false">
          ${art(id, index)}<span aria-hidden="true">✓</span></button>`;
      }).join('')}
    </div>`).join('')}
  </section>
  <footer><div role="status" id="selection"></div>
    <button data-action="shoo" class="accent" disabled>Shoo</button>
    <div class="reminder">${rule} ${textButton('help', 'Rules')}</div>
  </footer>`, 'game');
  if (arrival && !still()) {
    phase = 'arrival';
    update();
    timer = setTimeout(() => { $('.wires').classList.remove('arrive'); turn(); }, 1200);
  } else turn();
}
function update(selection = match.selection) {
  const active = phase === 'human';
  const count = selection ? popcount(selection.mask) : 0;
  app.dataset.actor = match.actor;
  const title = match.mode === 'shared' ? 'Player ' + match.actor + '’s turn' :
    computer() ? 'Opponent’s turn' : 'Your turn';
  if ($('#turn').textContent !== title) $('#turn').textContent = title;
  for (const el of app.querySelectorAll('.perch')) {
    const wire = +el.dataset.wire, mask = 1 << (+el.dataset.perch - 1);
    el.hidden = !(mask & match.masks[wire - 1]);
    const picked = selection?.wire === wire && !!(selection.mask & mask);
    el.classList.toggle('picked', picked);
    el.setAttribute('aria-pressed', String(picked));
    el.disabled = !active;
  }
  $('#selection').textContent = phase === 'arrival' ? 'Here they come…' : phase === 'thinking' ? 'Thinking…' :
    count ? count + ' selected on wire ' + selection.wire : 'Pick birds on one wire';
  const shoo = $('[data-action=shoo]');
  shoo.disabled = !active || !count;
  shoo.textContent = active && count ? 'Shoo ' + count : 'Shoo';
}
function turn() {
  if (match.done) return finale(true);
  phase = computer() ? 'thinking' : 'human';
  update();
  if (computer()) {
    timer = setTimeout(() => {
      const move = botMove(match);
      phase = 'preview';
      update(move);
      timer = setTimeout(() => remove(move), 450);
    }, 1500);
  }
}
function remove(move) {
  if (!move || (phase !== 'human' && phase !== 'preview')) return;
  const keyboard = app.matches(':focus-within') && document.activeElement.matches(':focus-visible');
  phase = 'departing';
  match = commit(match, move);
  if (match.done) {
    result = outcome(match, birds, owned);
    owned = result.owned;
    guaranteed = result.awarded;
  }
  save();
  audio.play('shoo');
  for (const el of app.querySelectorAll('.perch')) {
    el.disabled = true;
    if (el.classList.contains('picked')) el.classList.add('flying');
  }
  $('[data-action=shoo]').disabled = true;
  $('#selection').textContent = 'Off they go!';
  timer = setTimeout(() => {
    for (const el of app.querySelectorAll('.flying')) el.classList.remove('flying');
    turn();
    if (keyboard && view === 'board' && phase === 'human') $('.perch:not([hidden])')?.focus();
  }, still() ? 100 : 650);
}
function finale(animate) {
  const { winner, loser, awarded, grade, heroBird, lossCaption } = result;
  const shared = match.mode === 'shared';
  const celebrate = shared || winner === 1;
  const title = shared ? 'Player ' + winner + ' wins!' : celebrate ? 'You win!' : 'You lose!';
  page('result', `<section class="panel finale">
    <h1>${title}</h1>
    <div class="portrait">${art(awarded ?? heroBird)}</div>
    ${shared ? `<p>Player ${loser} shooed the last pigeon.</p>` : ''}
    ${lossCaption ? `<p>${lossCaption}</p>` : ''}
    ${grade?.stars != null ? `<div class="stars" aria-label="${grade.stars} out of 3 stars">${'★'.repeat(grade.stars)}${'☆'.repeat(3-grade.stars)}</div>
    <b>${grade.title}</b><p>${grade.successes} of ${grade.opportunities} key moves</p>` : ''}
    ${awarded ? `<p><b>${catalog.get(awarded).name}</b> joined your Bird book!</p>` : ''}
    <div class="actions">${button('again','Play again','accent')}${button('leave','Leave','outline')}</div></section>`, 'result');
  if (!animate) return;
  if (lossCaption) {
    audio.play('lost');
    app.insertAdjacentHTML('beforeend', '<div class="splat" aria-hidden="true"></div>');
  }
  if (celebrate) {
    audio.play('yay');
    if (!still()) app.insertAdjacentHTML('beforeend', `<div class="confetti" aria-hidden="true">${list(40).map(i =>
      `<i style="left:${i * 47 % 100}%;animation-delay:${i * 73 % 920}ms;background:hsl(${i * 53 % 360} 77% 52%)"></i>`).join('')}</div>`);
  }
}
const actions = {
  home, solo: difficulty, shared: () => begin('shared'), book,
  resume: () => board(), pause,
  again: () => begin(match.mode, match.level, 3 - match.opener),
  leave: () => { match = result = null; save(); home(); },
  end: () => panel('confirm', 'End this game?', `<p>Your Bird book will stay. This round will end.</p>
    <div class="actions">${button('resume','Keep playing','accent')}${button('leave','End game','outline')}</div>`, 'pause'),
  shoo: () => remove(match.selection),
  help: () => { returnPage = view === 'board' ? 'resume' : view; help(); },
  settings: () => { returnPage = view; settings(); },
};
app.addEventListener('click', event => {
  const el = event.target.closest('button');
  if (!el || el.disabled) return;
  if (view === 'home') audio.play('intro');
  else audio.unlock();
  if (el.dataset.wire && phase === 'human') {
    match = toggle(match, +el.dataset.wire, +el.dataset.perch);
    audio.play('tic');
    save();
    update();
    return;
  }
  const action = el.dataset.action;
  if (action.startsWith('level-')) begin('solo', +action.slice(6));
  else if (action.startsWith('card-')) {
    const card = birds[+action.slice(5)];
    panel('portrait-page',card.name,`<div class="portrait large">${bird(card)}</div><p>${card.caption}</p>`,'book','Bird book');
  } else actions[action]?.();
});
function motion() {
  document.documentElement.classList.toggle('still', still());
}
systemMotion.addEventListener('change', motion);
app.addEventListener('change', event => {
  if (event.target.id === 'sound') {
    muted = !event.target.checked;
    audio.setMuted(muted);
    if (!muted) audio.play('tic');
  }
  if (event.target.id === 'motion') { reduced = event.target.checked; motion(); }
  save();
});
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
  if (e.key === 'Escape') {
    if (e.repeat) return;
    if (view === 'board') pause();
    else if (view === 'pause') board();
    else if (view !== 'result') $('.panel > button.plain')?.click();
    return;
  }
  if (view !== 'board' || phase !== 'human' || !e.key.startsWith('Arrow')) return;
  e.preventDefault();
  const available = Array.from(app.querySelectorAll('.perch:not([hidden])'));
  const current = available.indexOf(e.target);
  if (current < 0) return available[0]?.focus();
  const step = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    available[(current + step + available.length) % available.length].focus();
    return;
  }
  for (let line = +e.target.dataset.wire + step; line >= 1 && line <= 5; line += step) {
    const row = available.filter(el => +el.dataset.wire === line);
    if (row.length) {
      row.sort((a,b) => Math.abs(a.offsetLeft - e.target.offsetLeft) - Math.abs(b.offsetLeft - e.target.offsetLeft));
      row[0].focus();
      return;
    }
  }
});
function sync() {
  const shown = visible && !document.hidden;
  audio.setVisible(shown);
  if (!shown && view === 'board') pause();
}
window.addEventListener('message', event => {
  if (event.source !== parent || event.origin !== location.origin ||
      event.data?.type !== 'workstation:visibility' || typeof event.data.visible !== 'boolean') return;
  visible = event.data.visible;
  sync();
});
document.addEventListener('visibilitychange', sync);
try {
  ({birds} = await (await fetch('./birds.json')).json());
  catalog = new Map(birds.map(card => [card.id, card]));
  restore();
  motion();
  audio.setMuted(muted);
  if (match?.done) finale(false);
  else if (match) pause();
  else home();
} catch {
  app.innerHTML = '<p>The flock couldn’t load. <a href="./index.html">Try again</a></p>';
}
