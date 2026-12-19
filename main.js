import * as THREE from 'three';
import { Game, buildCharacter } from './game.js';
import { CHARACTERS, LEVELS } from './config.js';
import { freshState, load, save } from './storage.js';
import { setMusic, setSfx, unlockAudio } from './audio.js';

const $ = (s) => document.querySelector(s);
const SCREENS = ['splash', 'menu', 'levels', 'chars', 'settings', 'pause', 'result'];
const state = load();
let current = null;
let previewRenderer=null, previewScene=null, previewCamera=null, previewActor=null, previewClock=0;
const LANGS={ru:{play:'ИГРАТЬ',chars:'Персонажи',settings:'Настройки',levels:'Выбрать уровень',back:'Назад',sound:'Звуковые эффекты',music:'Музыка',reset:'Сбросить прогресс',choose:'Выбрать персонажа',selected:'Выбрана',notEnough:'Недостаточно звёзд!',language:'Язык',happy:'Весёлая детская',calm:'Спокойная',sad:'Меланхоличная',coins:'звёзд',stack:'Бургер',musicMood:'Музыкальное настроение',jump:'Прыжок',slide:'Присесть',edit:'Настроить героиню',name:'Имя',hair:'Цвет волос',skin:'Цвет кожи',eyes:'Цвет глаз',clothes:'Одежда',hairstyle:'Причёска',save:'Сохранить образ',tap:'Нажми, чтобы начать',pause:'Пауза',resume:'Продолжить',restart:'Заново',menu:'Меню',replay:'Повторить',won:'Уровень пройден!',gameover:'Игра окончена',plate:'Тарелка перевернулась…',next:'Следующий уровень',best:'Рекорд',unlock:'Пройди уровень',ingredients:'Ингредиенты',varieties:'Виды',firstBonus:'Бонус за первое прохождение'},de:{play:'SPIELEN',chars:'Charaktere',settings:'Einstellungen',levels:'Level wählen',back:'Zurück',sound:'Soundeffekte',music:'Musik',reset:'Fortschritt zurücksetzen',choose:'Charakter wählen',selected:'Ausgewählt',notEnough:'Nicht genug Sterne!',language:'Sprache',happy:'Fröhliche Kindermusik',calm:'Entspannt',sad:'Melancholisch',coins:'Sterne',stack:'Burgerstapel',musicMood:'Musikstil',jump:'Springen',slide:'Ducken',edit:'Figur anpassen',name:'Name',hair:'Haarfarbe',skin:'Hautfarbe',eyes:'Augenfarbe',clothes:'Kleidung',hairstyle:'Frisur',save:'Look speichern',tap:'Tippen zum Starten',pause:'Pause',resume:'Weiter',restart:'Neu starten',menu:'Menü',replay:'Nochmal',won:'Level geschafft!',gameover:'Spiel vorbei',plate:'Der Teller ist umgekippt …',next:'Nächstes Level',best:'Bestwert',unlock:'Schaffe Level',ingredients:'Zutaten',varieties:'Sorten',firstBonus:'Erstbonus'},en:{play:'PLAY',chars:'Characters',settings:'Settings',levels:'Choose level',back:'Back',sound:'Sound effects',music:'Music',reset:'Reset progress',choose:'Choose character',selected:'Selected',notEnough:'Not enough stars!',language:'Language',happy:'Happy kids music',calm:'Calm',sad:'Melancholic',coins:'stars',stack:'Burger stack',musicMood:'Music mood',jump:'Jump',slide:'Crouch',edit:'Customize character',name:'Name',hair:'Hair color',skin:'Skin tone',eyes:'Eye color',clothes:'Clothes',hairstyle:'Hairstyle',save:'Save look',tap:'Tap to start',pause:'Paused',resume:'Resume',restart:'Restart',menu:'Menu',replay:'Play again',won:'Level complete!',gameover:'Game over',plate:'The plate fell over…',next:'Next level',best:'Best score',unlock:'Complete level',ingredients:'Ingredients',varieties:'Types',firstBonus:'First clear bonus'}};
state.lang=state.lang||''; state.musicStyle=state.musicStyle||'happy';
function tr(k){return (LANGS[state.lang]||LANGS.en)[k]||k;}
function applyLanguage(){document.documentElement.lang=state.lang||'en';document.querySelector('[data-go="levels"]').textContent='▶ '+tr('play');document.querySelector('[data-go="chars"]').textContent='👧 '+tr('chars');document.querySelector('[data-go="settings"]').textContent='⚙️ '+tr('settings');$('#screen-levels h2').textContent=tr('levels');$('#screen-chars h2').textContent=tr('chars');$('#screen-settings h2').textContent=tr('settings');document.querySelectorAll('[data-back]').forEach(b=>b.textContent='← '+tr('back'));$('#tg-sfx').parentElement.firstChild.textContent=tr('sound');$('#tg-music').parentElement.firstChild.textContent=tr('music');$('#btn-reset').textContent=tr('reset');$('#splash-tap').textContent=tr('tap');$('#pause-title').textContent=tr('pause');$('#btn-resume').textContent='▶ '+tr('resume');$('#btn-restart').textContent='↻ '+tr('restart');$('#btn-quit').textContent='⌂ '+tr('menu');$('#btn-replay').textContent='↻ '+tr('replay');$('#btn-result-menu').textContent='⌂ '+tr('menu');$('#music-style-label').textContent=tr('musicMood');$('#language-label').textContent=tr('language');$('#btn-jump')?.setAttribute('aria-label',tr('jump'));$('#btn-slide')?.setAttribute('aria-label',tr('slide'));const names={happy:tr('happy'),calm:tr('calm'),sad:tr('sad')};const ms=$('#music-style');if(ms)Array.from(ms.options).forEach(o=>o.textContent=names[o.value]);}
function showLanguage(){const s=document.createElement('section');s.className='screen active';s.id='language-screen';s.innerHTML='<div class="panel"><h2>Choose your language / Sprache / Язык</h2><button class="btn" data-lang="ru">🇷🇺 Русский</button><button class="btn" data-lang="de">🇩🇪 Deutsch</button><button class="btn" data-lang="en">🇬🇧 English</button></div>';document.body.append(s);s.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{state.lang=b.dataset.lang;save(state);s.remove();applyLanguage();renderMenuCoins();show('menu');});}
function initPreview(){const canvas=$('#character-preview');if(!canvas)return;previewRenderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});previewRenderer.setPixelRatio(Math.min(devicePixelRatio,2));previewRenderer.setSize(220,210,false);previewScene=new THREE.Scene();previewScene.add(new THREE.HemisphereLight(0xffffff,0x92718a,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(3,5,5);previewScene.add(light);previewCamera=new THREE.PerspectiveCamera(35,1,0.1,50);previewCamera.position.set(0,2.1,7);previewCamera.lookAt(0,1.35,0);const tick=()=>{requestAnimationFrame(tick);if(previewActor){previewClock+=.035;const s=Math.sin(previewClock*8);previewActor.root.rotation.y=Math.sin(previewClock*1.1)*.18;previewActor.head.rotation.y=Math.sin(previewClock*2.4)*.16;previewActor.legL.rotation.x=s*.65;previewActor.legR.rotation.x=-s*.65;previewActor.armL.rotation.x=-s*.45;previewActor.armR.rotation.x=s*.45;previewActor.body.position.y=1+Math.abs(s)*.045;previewRenderer.render(previewScene,previewCamera);}};tick();}
function showPreview(ch){if(!previewRenderer)initPreview();if(previewActor){previewScene.remove(previewActor.root);previewActor.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}previewActor=buildCharacter(ch);previewScene.add(previewActor.root);}

const hex = (n) => '#' + n.toString(16).padStart(6, '0');

function show(name) {
  for (const s of SCREENS) $('#screen-' + s).classList.toggle('active', s === name);
}

const settingsPanel=$('#screen-settings .panel');
$('#tg-music').insertAdjacentHTML('afterend','<label class="toggle"><span id="music-style-label">Музыкальное настроение</span> <select id="music-style"><option value="happy">😊 Весёлая</option><option value="calm">🌿 Спокойная</option><option value="sad">🌧️ Меланхоличная</option></select></label><label class="toggle"><span id="language-label">Язык</span> <select id="language-select"><option value="ru">Русский</option><option value="de">Deutsch</option><option value="en">English</option></select></label>');
const liveMusic=document.createElement('button');liveMusic.id='btn-music-live';liveMusic.className='music-live';liveMusic.type='button';liveMusic.textContent='♫';liveMusic.setAttribute('aria-label','Music on/off');document.body.append(liveMusic);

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
  $('#hud-stack').textContent = `🍔 ${tr('stack')}: ${d.stack} / 22`;
}

function renderMenuCoins() {
  $('#menu-coins').textContent = `🪙 ${state.coins} ${tr('coins')}`;
}

function startLevel(lv) {
  current = lv;
  unlockAudio();
  setSfx(state.sfx);
  setMusic(state.music,state.musicStyle);
  const base = CHARACTERS.find((c) => c.id === state.selectedChar) || CHARACTERS[0];
  const ch = {...base,...(state.customChars?.[base.id]||{})};
  show(null);
  $('#hud').classList.remove('hidden');
  $('#btn-music-live').textContent=state.music?'♫':'♪̸';
  game.setLanguage(state.lang||'en');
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
  $('#res-title').textContent = r.won ? tr('won') : tr('gameover');
  $('#res-dish').textContent = r.won ? r.dish : tr('plate');
  $('#res-stars').textContent = '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars);
  $('#res-score').textContent = r.score;
  $('#res-coins').textContent = `+${r.reward} 🪙`;
  $('#res-stats').textContent =
    `🍔 ${tr('ingredients')}: ${r.count} · ${tr('varieties')}: ${r.unique} · ${tr('coins')}: ${r.coins}` +
    (r.bonus ? ` · ${tr('firstBonus')} +${r.bonus}` : '');
  const hasNext = r.won && LEVELS.some((l) => l.id === r.levelId + 1);
  $('#btn-next').textContent=tr('next')+' ▶';
  $('#btn-next').classList.toggle('hidden', !hasNext);
  show('result');
}

function characterDescription(c){const map={mia:{ru:'Быстрая и ловкая',de:'Sportliche Läuferin',en:'Fast and agile'},chef:{ru:'Шеф-повар и бонус монет',de:'Köchin mit Münzbonus',en:'Chef with coin bonus'},star:{ru:'Молниеносная бегунья',de:'Schnell wie ein Stern',en:'Star-fast runner'},rosa:{ru:'Стильная спринтерша',de:'Stylische Sprinterin',en:'Stylish sprinter'},max:{ru:'Собирает больше монет',de:'Sammelt extra viele Münzen',en:'Extra coin collector'},chefina:{ru:'Повар с турбо-ускорением',de:'Profi-Köchin mit Turbo',en:'Turbo chef'}};return map[c.id]?.[state.lang]||c.desc;}
function levelName(lv){const ru=['Бургерный бульвар','Сырное побережье','Сладкая дорога','Свежий сад','Беконный мост','Куриный город','Сырное шоссе','Золотой BBQ','Тропический залив','Неоновый район еды','Испытание шефа','Финал Бургер-мира'];const de=['Burger Boulevard','Käseküste','Süße Dessertstraße','Frischer Gartenlauf','Speckbrücke','Hähnchenstadt','Mega-Käse-Autobahn','Goldener BBQ-Lauf','Tropische Burgerbucht','Neon-Food-Viertel','Chef-Herausforderung','Finale der Burgerwelt'];return (state.lang==='ru'?ru:de)[lv.id-1]||lv.name;}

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
        <div class="card-title">${lv.id}. ${levelName(lv)}</div>
        <div class="card-sub">${open
          ? `${tr('best')}: ${state.best[lv.id] || 0} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`
          : `🔒 ${tr('unlock')} ${i} ${tr('levels')}`}</div>
      </div>`;
    btn.addEventListener('click', () => startLevel(lv));
    list.appendChild(btn);
  });
}

function renderChars() {
  if(!$('#character-preview')){$('#char-list').insertAdjacentHTML('beforebegin','<div class="character-layout"><div class="char-list-scroll" id="char-list-inner"></div><div class="character-showcase"><canvas id="character-preview"></canvas><div id="character-preview-name">Mia</div><div id="char-editor"></div></div></div>');const old=$('#char-list');$('#char-list-inner').appendChild(old);old.id='char-list';}
  $('#chars-coins').textContent = state.coins;
  $('#character-preview-name').textContent = state.customChars?.[state.selectedChar]?.name || (CHARACTERS.find(c=>c.id===state.selectedChar)||CHARACTERS[0]).name;
  showPreview({...CHARACTERS.find(c=>c.id===state.selectedChar)||CHARACTERS[0],...(state.customChars?.[state.selectedChar]||{})});
  renderCharacterEditor();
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
        <div class="card-title">${state.customChars?.[c.id]?.name||c.name}</div>
        <div class="card-sub">${characterDescription(c)}</div>
      </div>
      <div class="tag">${owned ? (selected ? '✔ '+tr('selected') : tr('choose')) : '🪙 ' + c.cost}</div>`;
    btn.addEventListener('click', () => {
      showPreview({...c,...(state.customChars?.[c.id]||{})});
      $('#character-preview-name').textContent=state.customChars?.[c.id]?.name||c.name;
      if (!owned) {
        if (state.coins < c.cost) {
          $('#chars-msg').textContent = tr('notEnough');
          return;
        }
        if(!confirm(`Купить персонажа ${c.name} за ${c.cost} ⭐?`)) return;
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

function renderCharacterEditor(){const c=CHARACTERS.find(x=>x.id===state.selectedChar)||CHARACTERS[0];const custom=state.customChars?.[c.id]||{};const el=$('#char-editor');if(!el)return;el.innerHTML=`<h3>${tr('edit')}</h3><label>${tr('name')} <input id="edit-name" maxlength="14" value="${custom.name||c.name}"></label><label>${tr('hair')} <input id="edit-hair" type="color" value="#${(custom.hair??c.hair).toString(16).padStart(6,'0')}"></label><label>${tr('skin')} <input id="edit-skin" type="color" value="#${(custom.skin??0xffd7b5).toString(16).padStart(6,'0')}"></label><label>${tr('eyes')} <input id="edit-eyes" type="color" value="#${(custom.eyes??0x1b1b2f).toString(16).padStart(6,'0')}"></label><label>${tr('clothes')} <input id="edit-shirt" type="color" value="#${(custom.shirt??c.shirt).toString(16).padStart(6,'0')}"></label><label>${tr('hairstyle')} <select id="edit-style"><option value="long">Длинные</option><option value="bun">Пучок</option><option value="fringe">Чёлка</option></select></label><label>Форма лица <select id="edit-face"><option value="oval">Овальное</option><option value="round">Круглое</option><option value="soft">Мягкое</option></select></label><label>Одежда <select id="edit-outfit"><option value="sport">Спортивная</option><option value="dress">Платье</option><option value="hoodie">Худи</option></select></label><button class="btn" id="save-character">${tr('save')}</button>`;$('#edit-style').value=custom.hairStyle||c.hairStyle;$('#edit-face').value=custom.faceShape||'oval';$('#edit-outfit').value=custom.outfit||'sport';$('#save-character').onclick=()=>{state.customChars=state.customChars||{};const cv=n=>parseInt(n.replace('#',''),16);state.customChars[c.id]={name:$('#edit-name').value.trim()||c.name,hair:cv($('#edit-hair').value),skin:cv($('#edit-skin').value),eyes:cv($('#edit-eyes').value),shirt:cv($('#edit-shirt').value),hairStyle:$('#edit-style').value,faceShape:$('#edit-face').value,outfit:$('#edit-outfit').value};save(state);renderChars();};}

function renderSettings() {
  $('#tg-sfx').checked = state.sfx;
  $('#tg-music').checked = state.music;
  $('#music-style').value=state.musicStyle;
  $('#language-select').value=state.lang||'en';
}

// ---------- Events ----------

$('#screen-splash').addEventListener('click', () => {
  unlockAudio();
  renderMenuCoins();
  if(!state.lang){show(null);showLanguage();}else{applyLanguage();renderMenuCoins();show('menu');}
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
$('#btn-jump')?.addEventListener('click',()=>game.jump());
$('#btn-slide')?.addEventListener('click',()=>game.crouch());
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
  setMusic(state.music,state.musicStyle);
  save(state);
});
$('#music-style').addEventListener('change',e=>{state.musicStyle=e.target.value;setMusic(state.music,state.musicStyle);save(state);});
$('#language-select').addEventListener('change',e=>{state.lang=e.target.value;save(state);applyLanguage();renderLevels();renderChars();renderSettings();});
$('#btn-music-live').addEventListener('click',()=>{state.music=!state.music;setMusic(state.music,state.musicStyle);save(state);$('#btn-music-live').textContent=state.music?'♫':'♪̸';});
$('#btn-reset').addEventListener('click', () => {
  if (!confirm('Gesamten Fortschritt wirklich löschen?')) return;
  const keep = { sfx: state.sfx, music: state.music, lang: state.lang };
  Object.assign(state, freshState(), keep);
  save(state);
  renderMenuCoins();
  renderSettings();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'running') openPause();
});

renderMenuCoins();

// CI: keep the Android APK workflow in sync with the current game source.
