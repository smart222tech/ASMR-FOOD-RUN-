import { Game } from './game.js';
import { CHARACTERS, LEVELS } from './config.js';
import { freshState, load, save } from './storage.js';
import { setMusic, setSfx, unlockAudio } from './audio.js';

const $ = (s) => document.querySelector(s);
const SCREENS = ['splash', 'menu', 'levels', 'chars', 'settings', 'pause', 'result'];
const state = load();
let current = null;

const hex = (n) => '#' + n.toString(16).padStart(6, '0');

function show(name) {
  for (const s of SCREENS) $('#screen-' + s).classList.toggle('active', s === name);
}

const game = new Game($('#game'), {
  onHud: updateHud,
  onEnd: finishRun,
  onPauseKey: () => { if (game.state === 'running') openPause(); },
});

function updateHud(d) {
  $('#hud-progress').style.width = (d.progress * 100).toFixed(1) + '%';
  $('#hud-score').textContent = '⭐ ' + d.score;
  $('#hud-coins').textContent = '🪙 ' + d.coins;
  $('#hud-lives').textContent = '❤️'.repeat(d.lives) + '🖤'.repeat(3 - d.lives);
  $('#hud-stack').textContent = `🍔 Burger-Stack: ${d.stack} / 22`;
}

function renderMenuCoins() {
  $('#menu-coins').textContent = `🪙 ${state.coins} Münzen`;
}

function startLevel(lv) {
  current = lv;
  unlockAudio();
  setSfx(state.sfx);
  setMusic(state.music);
  const ch = CHARACTERS.find((c) => c.id === state.selectedChar) || CHARACTERS[0];
  show(null);
  $('#hud').classList.remove('hidden');
  game.start(lv, ch);
}

function openPause() {
  game.pause();
  show('pause');
}

function closePause() {
  game.resume();
  show(null);
}

function quitToMenu() {
  game.stop();
  $('#hud').classList.add('hidden');
  renderMenuCoins();
  show('menu');
}

function finishRun(r) {
  const lv = r.levelId;
  const first = !state.stars[lv];
  let bonus = 0;
  if (r.won) {
    if (first) bonus = 100;
    state.stars[lv] = Math.max(state.stars[lv] || 0, r.stars);
    const next = LEVELS.find((l) => l.id === lv + 1);
    if (next) state.levels[next.id] = true;
  }
  state.best[lv] = Math.max(state.best[lv] || 0, r.score);
  r.bonus = bonus;
  r.reward = r.coins + bonus + r.stars * 10;
  state.coins += r.reward;
  save(state);
  $('#hud').classList.add('hidden');
  showResult(r);
}

function showResult(r) {
  $('#res-title').textContent = r.won ? 'Level geschafft!' : 'Game Over';
  $('#res-dish').textContent = r.won ? r.dish : 'Der Teller ist umgekippt …';
  $('#res-stars').textContent = '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars);
  $('#res-score').textContent = r.score;
  $('#res-coins').textContent = `+${r.reward} 🪙`;
  $('#res-stats').textContent =
    `🍔 Zutaten: ${r.count} · Sorten: ${r.unique} · Münzen: ${r.coins}` +
    (r.bonus ? ` · Erstbonus +${r.bonus}` : '');
  const hasNext = r.won && LEVELS.some((l) => l.id === r.levelId + 1);
  $('#btn-next').classList.toggle('hidden', !hasNext);
  show('result');
}

function renderLevels() {
  const list = $('#level-list');
  list.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const open = !!state.levels[lv.id];
    const stars = state.stars[lv.id] || 0;
    const btn = document.createElement('button');
    btn.className = 'card' + (open ? '' : ' locked');
    btn.disabled = !open;
    btn.innerHTML = `
      <div class="swatch" style="background:${hex(lv.track[0])}"></div>
      <div>
        <div class="card-title">${lv.id}. ${lv.name}</div>
        <div class="card-sub">${open
          ? `Bestwert: ${state.best[lv.id] || 0} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`
          : `🔒 Schaffe Level ${i} zum Freischalten`}</div>
      </div>`;
    btn.addEventListener('click', () => startLevel(lv));
    list.appendChild(btn);
  });
}

function renderChars() {
  $('#chars-coins').textContent = state.coins;
  $('#chars-msg').textContent = '';
  const list = $('#char-list');
  list.innerHTML = '';
  for (const c of CHARACTERS) {
    const owned = !!state.chars[c.id];
    const selected = state.selectedChar === c.id;
    const btn = document.createElement('button');
    btn.className = 'card' + (selected ? ' selected' : '');
    btn.innerHTML = `
      <div class="swatch" style="background:${hex(c.shirt)}"></div>
      <div>
        <div class="card-title">${c.name}</div>
        <div class="card-sub">${c.desc}</div>
      </div>
      <div class="tag">${owned ? (selected ? '✔ Gewählt' : 'Wählen') : '🪙 ' + c.cost}</div>`;
    btn.addEventListener('click', () => {
      if (!owned) {
        if (state.coins < c.cost) {
          $('#chars-msg').textContent = 'Nicht genug Münzen!';
          return;
        }
        state.coins -= c.cost;
        state.chars[c.id] = true;
      }
      state.selectedChar = c.id;
      save(state);
      renderChars();
      renderMenuCoins();
    });
    list.appendChild(btn);
  }
}

function renderSettings() {
  $('#tg-sfx').checked = state.sfx;
  $('#tg-music').checked = state.music;
}

// ---------- Events ----------

$('#screen-splash').addEventListener('click', () => {
  unlockAudio();
  renderMenuCoins();
  show('menu');
});

document.querySelectorAll('[data-go]').forEach((b) => {
  b.addEventListener('click', () => {
    unlockAudio();
    const target = b.dataset.go;
    if (target === 'levels') renderLevels();
    if (target === 'chars') renderChars();
    if (target === 'settings') renderSettings();
    show(target);
  });
});

document.querySelectorAll('[data-back]').forEach((b) => {
  b.addEventListener('click', () => { renderMenuCoins(); show('menu'); });
});

$('#btn-pause').addEventListener('click', () => { if (game.state === 'running') openPause(); });
$('#btn-resume').addEventListener('click', closePause);
$('#btn-restart').addEventListener('click', () => startLevel(current));
$('#btn-quit').addEventListener('click', quitToMenu);
$('#btn-replay').addEventListener('click', () => startLevel(current));
$('#btn-result-menu').addEventListener('click', quitToMenu);
$('#btn-next').addEventListener('click', () => {
  const next = LEVELS.find((l) => l.id === current.id + 1);
  if (next) startLevel(next);
});

$('#tg-sfx').addEventListener('change', (e) => {
  state.sfx = e.target.checked;
  setSfx(state.sfx);
  save(state);
});
$('#tg-music').addEventListener('change', (e) => {
  state.music = e.target.checked;
  setMusic(state.music);
  save(state);
});
$('#btn-reset').addEventListener('click', () => {
  if (!confirm('Gesamten Fortschritt wirklich löschen?')) return;
  const keep = { sfx: state.sfx, music: state.music };
  Object.assign(state, freshState(), keep);
  save(state);
  renderMenuCoins();
  renderSettings();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'running') openPause();
});

renderMenuCoins();
