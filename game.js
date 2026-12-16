import * as THREE from 'three';
import { sfx } from './audio.js';
import { INGREDIENTS, THEMES } from './config.js';
import { Effects } from './effects.js';

const LANE_X = [-2.1, 0, 2.1];
const MAX_STACK = 22;
const SPAWN_AHEAD = 90;
const STACK_BASE_Y = 2.5;
const STACK_STEP = 0.34;
const PROP_COLORS = [0xff6fb1, 0x7bdff2, 0xb2f7ef, 0xffd166, 0xc77dff];
const FOOD_NAMES={ru:{bun:'Булочка',sesame:'Булочка с кунжутом',patty:'Котлета',chicken:'Курица',cheese:'Сыр',lettuce:'Салат',tomato:'Помидор',onion:'Лук',pickle:'Огурчик',bacon:'Бекон',egg:'Яйцо',sauce:'Соус',fries:'Картошка фри',dough:'Тесто',cherry:'Вишня',apple:'Яблоко'},de:{bun:'Burgerbrötchen',sesame:'Sesambrötchen',patty:'Rindfleisch',chicken:'Hähnchen',cheese:'Käse',lettuce:'Salat',tomato:'Tomate',onion:'Zwiebel',pickle:'Gewürzgurke',bacon:'Bacon',egg:'Spiegelei',sauce:'Soße',fries:'Pommes',dough:'Teig',cherry:'Kirsche',apple:'Apfel'},en:{bun:'Bun',sesame:'Sesame bun',patty:'Patty',chicken:'Chicken',cheese:'Cheese',lettuce:'Lettuce',tomato:'Tomato',onion:'Onion',pickle:'Pickle',bacon:'Bacon',egg:'Egg',sauce:'Sauce',fries:'Fries',dough:'Dough',cherry:'Cherry',apple:'Apple'}};

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};
const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.02, ...extra });

function canvasTex(draw, w = 256, h = 256) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function labelTexture(text, bgHex, fg = '#ffffff') {
  return canvasTex((g, w, h) => {
    g.fillStyle = hex(bgHex);
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.lineWidth = 14;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = fg;
    let size = 58;
    do {
      g.font = `900 ${size}px system-ui, sans-serif`;
      size -= 4;
    } while (g.measureText(text).width > w - 50 && size > 18);
    g.fillText(text, w / 2, h / 2);
  });
}

function checkerTex() {
  return canvasTex((g, w, h) => {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 ? '#ffffff' : '#1b1b2f';
        g.fillRect((x * w) / 8, (y * h) / 4, w / 8, h / 4);
      }
    }
  }, 256, 128);
}

function trackTexture(a, b) {
  return canvasTex((g, w, h) => {
    g.fillStyle = hex(a);
    g.fillRect(0, 0, w, h);
    g.fillStyle = hex(b);
    g.fillRect(0, 0, w, h / 2);
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.fillRect(88, 0, 6, h);
    g.fillRect(162, 0, 6, h);
  });
}

function foodMesh(key) {
  const d = INGREDIENTS[key];
  const m = std(d.color, { roughness: 0.3 });
  let g;
  switch (d.geo) {
    case 'bun': g = new THREE.SphereGeometry(0.46, 28, 18); g.scale(1, 0.58, 1); break;
    case 'sesame': g = new THREE.SphereGeometry(0.46, 28, 18); g.scale(1, 0.58, 1); break;
    case 'patty': g = new THREE.CylinderGeometry(0.43, 0.43, 0.22, 32); break;
    case 'chicken': g = new THREE.CylinderGeometry(0.42, 0.38, 0.25, 24); break;
    case 'cheese': g = new THREE.BoxGeometry(0.72, 0.1, 0.72); break;
    case 'lettuce': g = new THREE.DodecahedronGeometry(0.4, 1); g.scale(1.2, 0.25, 1.15); break;
    case 'tomato': g = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 28); break;
    case 'onion': g = new THREE.TorusGeometry(0.24, 0.07, 8, 24); break;
    case 'pickle': g = new THREE.CapsuleGeometry(0.12, 0.42, 4, 10); break;
    case 'bacon': g = new THREE.BoxGeometry(0.62, 0.1, 0.3); break;
    case 'egg': g = new THREE.SphereGeometry(0.34, 24, 16); g.scale(1.15, 0.22, 0.9); break;
    case 'sauce': g = new THREE.CylinderGeometry(0.36, 0.36, 0.07, 28); break;
    case 'fries': g = new THREE.BoxGeometry(0.22, 0.5, 0.22); break;
    case 'dough': g = new THREE.CylinderGeometry(0.46, 0.46, 0.12, 28); break;
    case 'cherry': g = new THREE.SphereGeometry(0.26, 22, 16); break;
    case 'apple': g = new THREE.SphereGeometry(0.34, 24, 18); g.scale(1,1.08,1); break;
    default: g = new THREE.BoxGeometry(0.4, 0.4, 0.4);
  }
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  return mesh;
}

function coinGeo() {
  return new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24).rotateX(Math.PI / 2);
}

export function buildCharacter(ch) {
  const root = new THREE.Group();
  const skin = std(ch.skin ?? 0xffd7b5, { roughness: 0.6 });
  const shirt = std(ch.shirt, { roughness: 0.5 });
  const hair = std(ch.hair, { roughness: 0.7 });
  const pants = std(ch.pants || 0x3d405b);
  const shoeMat=std(ch.shoes||0xffffff);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.5, 6, 14), shirt);
  body.position.y = 1.0;

  const head = new THREE.Group();
  head.position.y = 1.85;
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 20), skin);
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.385, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hair,
  );
  hairCap.position.y = 0.03;
  const eyeMat = std(ch.eyes ?? 0x1b1b2f);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), eyeMat);
  eyeL.position.set(-0.13, 0.02, 0.33);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.13;
  const tail = new THREE.Mesh(new THREE.SphereGeometry(ch.hairStyle==='bun'?0.25:0.2, 14, 10), hair);
  tail.position.set(0, 0.1, -0.36);
  tail.scale.set(ch.hairStyle==='long'?1.25:1, ch.hairStyle==='bun'?1.1:1.3, 1);
  head.add(face, hairCap, eyeL, eyeR, tail);

  if(ch.hairStyle==='fringe'){const fringe=new THREE.Mesh(new THREE.SphereGeometry(.22,16,10),hair);fringe.scale.set(1.6,.45,.65);fringe.position.set(0,.19,.3);head.add(fringe);}
  if (ch.hat) {
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.55, 16), std(0xffffff));
    hat.position.y = 0.62 + 0.27;
    head.add(hat);
  }

  const mkLeg = (x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.62, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 4, 10), pants);
    leg.position.y = -0.3;
    pivot.add(leg);
    const shoe=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),shoeMat);shoe.scale.set(1,.65,1.5);shoe.position.set(0,-.55,.09);pivot.add(shoe);
    return pivot;
  };
  const mkArm = (x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.25, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 4, 8), skin);
    arm.position.y = -0.22;
    pivot.add(arm);
    return pivot;
  };

  const legL = mkLeg(-0.16);
  const legR = mkLeg(0.16);
  const armL = mkArm(-0.42);
  const armR = mkArm(0.42);
  if(ch.outfit==='dress'){const skirt=new THREE.Mesh(new THREE.ConeGeometry(.43,.48,18),shirt);skirt.position.y=.62;root.add(skirt);}
  const stackGroup = new THREE.Group();
  stackGroup.position.set(0.95, -1.05, -0.3);

  root.add(body, head, legL, legR, armL, armR, stackGroup);
  root.traverse((c) => { if (c.isMesh) c.castShadow = true; });
  return { root, body, head, legL, legR, armL, armR, stackGroup, t: 0 };
}

function disposeTree(root) {
  root.traverse((c) => {
    if (c.geometry) c.geometry.dispose();
    if (c.material) {
      const list = Array.isArray(c.material) ? c.material : [c.material];
      for (const m of list) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    }
  });
}

export class Game {
  constructor(canvas, hooks) {
    this.hooks = hooks;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9ee6ff);
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 300);
    this.effects = new Effects(this.scene);
    this.clock = new THREE.Clock();

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9a7b5c, 1.1);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.4);
    this.sun.position.set(4, 10, 6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 12, bottom: -12, near: 1, far: 40 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.target.position.set(0, 0, -4);
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 400), std(0x7bd389));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.03;
    this.ground.receiveShadow = true;
    this.track = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 400), std(0xffffff, { roughness: 0.8 }));
    this.track.rotation.x = -Math.PI / 2;
    this.track.receiveShadow = true;
    this.scene.add(this.ground, this.track);

    this.state = 'idle';
    this.level = null;
    this.char = null;
    this.player = null;
    this.trackTex = null;
    this.objects = [];
    this.props = [];
    this.flying = [];
    this.stack = [];
    this.dist = 0;
    this.speed = 0;
    this.nextD = 0;
    this.propD = 0;
    this.lastGateD = -999;
    this.finishSpawned = false;
    this.lane = 1;
    this.px = 0;
    this.tx = 0;
    this.camX = 0;
    this.coins = 0;
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.comboTimer = 0;
    this.power = null;
    this.powerTimer = 0;
    this.shield = 0;
    this.magnet = 0;
    this.doubleCoins = 0;
    this.invul = 0;
    this.jumpTimer = 0;
    this.crouchTimer = 0;
    this.shake = 0;
    this.time = 0;
    this.hudTimer = 0;
    this.camDist = 9;
    this.combo = 0;
    this.comboTimer = 0;
    this.power = null;
    this.powerTimer = 0;
    this.shield = 0;
    this.magnet = 0;
    this.doubleCoins = 0;

    this.resize();
    this.updateCamera(0);
    window.addEventListener('resize', () => this.resize());
    this.bindInput();
    this.frame = this.frame.bind(this);
    requestAnimationFrame(this.frame);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const halfTan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect;
    this.camDist = THREE.MathUtils.clamp(3.9 / halfTan, 8.5, 17);
  }

  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;
    if (this.level) this.update(dt);
    else this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.frame);
  }

  update(dt) {
    const lvl = this.level;
    if (this.state === 'running') {
      const prog = Math.min(1, this.dist / lvl.length);
      this.speed = lvl.speed * (this.char.speedMul || 1) * (1 + 0.35 * prog);
      this.dist += this.speed * dt;
      this.invul = Math.max(0, this.invul - dt);
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer <= 0) this.combo = 0;
      this.powerTimer = Math.max(0, this.powerTimer - dt);
      if (this.powerTimer <= 0) this.power = null;
      this.shield = Math.max(0, this.shield - dt);
      this.magnet = Math.max(0, this.magnet - dt);
      this.doubleCoins = Math.max(0, this.doubleCoins - dt);
      this.jumpTimer = Math.max(0, this.jumpTimer - dt);
      this.crouchTimer = Math.max(0, this.crouchTimer - dt);
      this.spawnUpTo(this.dist + SPAWN_AHEAD);
      this.checkCollisions();
    }
    this.px += (this.tx - this.px) * Math.min(1, dt * 11);
    this.updatePlayer(dt);
    this.updateWorld(dt);
    this.updateStack(dt);
    this.updateFlying(dt);
    this.effects.update(dt);
    this.updateCamera(dt);
    this.trackTex.offset.y = this.dist / 10;
    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.1;
      this.emitHud();
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    if (!p) return;
    const running = this.state === 'running';
    p.root.position.x = this.px;
    p.root.position.y = this.jumpTimer > 0 ? Math.sin((1-this.jumpTimer/0.72)*Math.PI)*1.45 : 0;
    p.root.scale.y = this.crouchTimer > 0 ? 0.58 : 1;
    p.root.rotation.z = -(this.tx - this.px) * 0.12;
    p.t += dt * (running ? this.speed * 0.6 : 1.5);
    if(running){p.stepTimer=(p.stepTimer||0)-dt;if(p.stepTimer<=0){sfx.step?.();p.stepTimer=.34;}p.breathTimer=(p.breathTimer||0)-dt;if(p.breathTimer<=0){sfx.breath?.();p.breathTimer=2.8;}}
    const s = Math.sin(p.t);
    p.legL.rotation.x = s * 0.8;
    p.legR.rotation.x = -s * 0.8;
    p.armL.rotation.x = -s * 0.6;
    p.armR.rotation.x = s * 0.6;
    p.body.position.y = 1.0 + Math.abs(s) * 0.07;
    p.head.rotation.y=Math.sin(this.time*2.2)*.12;
    p.head.rotation.z=Math.sin(this.time*1.7)*.035;
    p.root.visible = this.invul <= 0 || Math.floor(this.time * 18) % 2 === 0;
  }

  updateWorld(dt) {
    const keep = [];
    for (const o of this.objects) {
      const z = this.dist - o.D;
      if (o.dead || z > 8) {
        this.dropObject(o);
        continue;
      }
      o.root.position.z = z;
      if (o.spin) o.spin.rotation.y += dt * 3;
      if (o.bob) o.bob.position.y = o.bobBase + Math.sin(this.time * 4 + o.D) * 0.08;
      keep.push(o);
    }
    this.objects = keep;

    const keepP = [];
    for (const p of this.props) {
      const z = this.dist - p.D;
      if (z > 12) {
        this.dropObject(p);
        continue;
      }
      p.root.position.z = z;
      keepP.push(p);
    }
    this.props = keepP;
  }

  updateStack(dt) {
    this.stack.forEach((it, i) => {
      const g = it.g;
      const ty = STACK_BASE_Y + i * STACK_STEP;
      const wobble = Math.min(0.16, this.stack.length * 0.006);
      g.position.y += (ty - g.position.y) * Math.min(1, dt * 14);
      g.position.x = Math.sin(this.time * 5 + i) * 0.04;
      g.rotation.y = Math.sin(this.time * 3 + i * 0.7) * 0.12;
      g.rotation.z = Math.sin(this.time * 5 + i * 0.9) * wobble;
      if (g.userData.grow < 1) {
        g.userData.grow = Math.min(1, g.userData.grow + dt * 4);
        g.scale.setScalar(Math.max(0.01, easeOutBack(g.userData.grow)));
      }
    });
  }

  updateFlying(dt) {
    this.flying = this.flying.filter((f) => {
      f.t += dt;
      f.v.y -= 16 * dt;
      f.g.position.addScaledVector(f.v, dt);
      f.g.position.z += this.speed * dt;
      f.g.rotation.x += dt * 9;
      if (f.t > 1.3) {
        this.scene.remove(f.g);
        disposeTree(f.g);
        return false;
      }
      return true;
    });
  }

  updateCamera(dt) {
    this.camX += (this.px * 0.5 - this.camX) * Math.min(1, dt * 4);
    let sx = 0;
    let sy = 0;
    if (this.shake > 0) {
      sx = (Math.random() - 0.5) * this.shake * 0.5;
      sy = (Math.random() - 0.5) * this.shake * 0.3;
      this.shake = Math.max(0, this.shake - dt * 2);
    }
    const d = this.camDist;
    this.camera.position.set(this.camX + sx, 4.2 + (d - 8.5) * 0.35 + sy, d);
    this.camera.lookAt(this.camX, 1.6, -7);
  }

  // ---------- Spawning ----------

  spawnUpTo(limit) {
    const lvl = this.level;
    while (this.nextD < limit) {
      if (this.nextD >= lvl.length) {
        if (!this.finishSpawned) {
          this.finishSpawned = true;
          this.finish(lvl.length);
        }
        break;
      }
      if (this.nextD < lvl.length - 30) this.spawnPattern(this.nextD);
      const prog = Math.min(1, this.nextD / lvl.length);
      this.nextD += rnd(lvl.gap[0], lvl.gap[1]) * (1 - 0.25 * prog);
    }
    while (this.propD < limit) {
      this.spawnProp(this.propD);
      this.propD += rnd(8, 13);
    }
  }

  spawnPattern(D) {
    const r = Math.random();
    if (r < 0.12 && D - this.lastGateD > 48) {
      this.gate(D);
      this.lastGateD = D;
    } else if (r < 0.49) {
      this.foodTrail(D);
    } else if (r < 0.70) {
      this.coinLine(D);
    } else if (r < 0.82) {
      if(Math.random()<0.45)this.lowBarrier(D);else this.crateRow(D);
    } else {
      this.powerup(D);
    }
  }

  powerup(D) {
    const types = ["shield", "magnet", "double", "fever"];
    const type = pick(types);
    const colors = { shield:0x42c8ff, magnet:0xff5bbd, double:0xffd447, fever:0x9b70ff };
    const labels = { shield:"S", magnet:"M", double:"2X", fever:"★" };
    const o = this.makeObj("powerup", D, LANE_X[Math.floor(Math.random()*3)]);
    o.powerType = type;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.52,24,18), std(colors[type], {emissive:colors[type],emissiveIntensity:0.45,metalness:0.25,roughness:0.2}));
    orb.position.y = 1.05; o.root.add(orb); o.spin = orb;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68,0.07,8,28),std(0xffffff,{emissive:0xffffff,emissiveIntensity:0.3}));
    ring.position.y = 1.05; o.root.add(ring);
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.35),std(0xffffff,{map:labelTexture(labels[type],colors[type])}));
    badge.position.set(0,1.05,0.54); o.root.add(badge);
  }

  makeObj(kind, D, x) {
    const root = new THREE.Group();
    root.position.set(x, 0, 0);
    this.scene.add(root);
    const o = { kind, D, x, root, dead: false, done: false };
    this.objects.push(o);
    return o;
  }

  foodTrail(D) {
    const pool = THEMES[this.level.theme].pool;
    const lane = Math.floor(Math.random() * 3);
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const o = this.makeObj('food', D + i * 1.3, LANE_X[lane]);
      o.key = pick(pool);
      const m = foodMesh(o.key);
      m.position.y = 0.7;
      o.root.add(m);
      o.spin = m;
      o.bob = m;
      o.bobBase = 0.7;
    }
  }

  coinLine(D) {
    const lane = Math.floor(Math.random() * 3);
    for (let i = 0; i < 6; i++) {
      const o = this.makeObj('coin', D + i * 1.1, LANE_X[lane]);
      const m = new THREE.Mesh(coinGeo(), std(0xffc93c, { metalness: 0.6, roughness: 0.25, emissive: 0x553300 }));
      m.position.y = 0.9;
      o.root.add(m);
      o.spin = m;
    }
  }

  lowBarrier(D){const lane=Math.floor(Math.random()*3);const o=this.makeObj('obstacle',D,LANE_X[lane]);o.lowbar=true;const bar=new THREE.Mesh(new THREE.BoxGeometry(1.7,.32,.35),std(0xff7b54,{emissive:0x552211}));bar.position.y=1.35;bar.castShadow=true;o.root.add(bar);for(const x of [-.72,.72]){const post=new THREE.Mesh(new THREE.BoxGeometry(.12,1.35,.14),std(0xffd166));post.position.set(x,.67,0);o.root.add(post);}}

  crateRow(D) {
    const count = Math.random() < 0.5 ? 1 : 2;
    const lanes = shuffle([0, 1, 2]).slice(0, count);
    const tex = labelTexture('⚠', 0xff4d6d);
    for (const l of lanes) {
      const o = this.makeObj('obstacle', D, LANE_X[l]);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), std(0xffffff, { map: tex }));
      m.position.y = 0.75;
      m.castShadow = true;
      o.root.add(m);
    }
  }

  gate(D) {
    const pool = THEMES[this.level.theme].pool;
    const ing = pick(pool);
    const name = (FOOD_NAMES[this.lang]||FOOD_NAMES.en)[ing]||INGREDIENTS[ing].name;
    const goods = [
      { label: `+2 ${name}`, delta: 2, item: ing, good: true },
      { label: `+1 ${name}`, delta: 1, item: ing, good: true },
      { label: '+60 🪙', coins: 60, good: true },
      { label: '+150 ⭐', score: 150, good: true },
    ];
    const bads = [
      { label: '−1 Stapel', delta: -1, good: false },
      { label: '−2 Stapel', delta: -2, good: false },
    ];
    const g1 = pick(goods);
    const g2 = pick(goods.filter((x) => x !== g1));
    const opts = shuffle([g1, pick(bads), g2]);

    const o = this.makeObj('gate', D, 0);
    o.opts = opts;
    opts.forEach((opt, i) => {
      const bg = opt.good ? 0x06d6a0 : 0xef476f;
      const side = std(bg, { roughness: 0.5 });
      const front = std(0xffffff, { map: labelTexture(opt.label, bg) });
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.4, 0.3), [side, side, side, side, front, side]);
      panel.position.set(LANE_X[i], 1.3, 0);
      panel.castShadow = true;
      o.root.add(panel);
    });
  }

  finish(D) {
    const o = this.makeObj('finish', D, 0);
    for (const x of [-3.6, 3.6]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), std(0xffffff));
      post.position.set(x, 2.1, 0);
      post.castShadow = true;
      o.root.add(post);
    }
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.05, 1.25), std(0xe98a55));
    counter.position.set(0, 0.55, -1.2); counter.castShadow = true; o.root.add(counter);
    const top = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.18, 1.4), std(0xffd69a));
    top.position.set(0, 1.16, -1.2); top.castShadow = true; o.root.add(top);
    const banner = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.1, 0.25), std(0xffffff, { map: labelTexture('ORDER READY!', 0xff5c91) }));
    banner.position.set(0, 4.0, 0);
    banner.castShadow = true;
    o.root.add(banner);
    const customer = new THREE.Group();
    const skin = std(0xffd7b5), clothes = std(0x5b70c9);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.48,0.65,5,12),clothes); torso.position.set(0,1.9,-1.7);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.42,20,16),skin); face.position.set(0,2.85,-1.7);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.44,20,12,0,Math.PI*2,0,Math.PI*0.55),std(0x49302a)); hair.position.set(0,2.95,-1.7);
    customer.add(torso,face,hair); o.root.add(customer);
  }

  spawnProp(D) {
    const theme=this.level.theme;
    const side=Math.random()<.5?-1:1;
    const root=new THREE.Group();
    root.position.x=side*rnd(5.4,9);
    if(theme==='beach'){
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.4,9),std(0x9b6338));trunk.position.y=1.2;trunk.rotation.z=side*.16;
      const leaves=new THREE.Group();leaves.position.y=2.35;
      for(let i=0;i<6;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.22,1.65,7),std(i%2?0x24a879:0x42c98b));leaf.rotation.z=(i/6)*Math.PI*2;leaf.rotation.x=Math.PI/2;leaf.position.set(Math.sin(i/6*Math.PI*2)*.55,.18,Math.cos(i/6*Math.PI*2)*.55);leaves.add(leaf);}
      root.add(trunk,leaves);
    }else if(theme==='dessert'){
      const stick=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,1.5,10),std(0xf4a6d7));stick.position.y=.75;
      const candy=new THREE.Mesh(new THREE.SphereGeometry(.85,18,14),std(pick([0xff72b6,0xb28cff,0xffd166,0x7bdff2])));candy.position.y=1.85;root.add(stick,candy);
      const icing=new THREE.Mesh(new THREE.TorusGeometry(.58,.12,8,24),std(0xffffff));icing.position.y=2.0;root.add(icing);
    }else if(theme==='garden'){
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1.8,8),std(0x328c4a));stem.position.y=.9;
      const flower=new THREE.Group();flower.position.y=2;
      for(let i=0;i<6;i++){const petal=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8),std(pick([0xff77aa,0xffd166,0xb28cff])));petal.position.set(Math.cos(i*Math.PI/3)*.42,0,Math.sin(i*Math.PI/3)*.42);flower.add(petal);}
      flower.add(new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),std(0xffc93c)));root.add(stem,flower);
    }else if(theme==='bbq'){
      const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,1.45,16),std(0x9a4f32));barrel.position.y=.75;root.add(barrel);
      const lid=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.16,16),std(0x39343a));lid.position.y=1.52;root.add(lid);
      const glow=new THREE.Mesh(new THREE.SphereGeometry(.18,12,8),std(0xff9b35,{emissive:0xff4d00,emissiveIntensity:.7}));glow.position.set(0,.35,.55);root.add(glow);
    }else{
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15,.2,1.2,8),std(0x8d5524));trunk.position.y=.6;
      const crown=new THREE.Mesh(new THREE.ConeGeometry(.9,2.6,12),std(theme==='burger'?pick(PROP_COLORS):0x8d70d8));crown.position.y=2.3;root.add(trunk,crown);
    }
    this.scene.add(root);this.props.push({D,root});
  }

  // ---------- Collisions and gameplay ----------

  checkCollisions() {
    const px = this.px;
    for (const o of this.objects) {
      if (this.state !== 'running') break;
      if (o.dead) continue;
      const z = this.dist - o.D;
      const near = Math.abs(o.x - px) < 1.1;
      switch (o.kind) {
        case 'food':
          if (near && Math.abs(z) < 0.9) {
            o.dead = true;
            this.collectFood(o.key);
          }
          break;
        case 'coin':
          if ((near || (this.magnet > 0 && Math.abs(o.x - px) < 5.2)) && Math.abs(z) < (this.magnet > 0 ? 2.4 : 0.9)) {
            o.dead = true;
            this.collectCoin(o);
          }
          break;
        case 'powerup':
          if (near && Math.abs(z) < 1.0) {
            o.dead = true;
            this.activatePower(o.powerType);
            this.spawnBurst(o.root, 0xffffff, 22);
          }
          break;
        case 'obstacle':
          if (near && Math.abs(z) < 0.8 && this.invul <= 0) {
            if(o.lowbar && this.crouchTimer>0){o.dead=true;break;}
            if(!o.lowbar && this.jumpTimer>0){o.dead=true;break;}
            o.dead = true;
            this.spawnBurst(o.root, 0xe63946, 10);
            this.hit();
          }
          break;
        case 'gate':
          if (!o.done && z >= 0) {
            o.done = true;
            this.applyGate(o.opts[this.nearestLane(px)]);
          }
          break;
        case 'finish':
          if (!o.done && z >= 0) {
            o.done = true;
            this.win();
          }
          break;
      }
    }
  }

  nearestLane(px) {
    let best = 0;
    let bestD = Infinity;
    LANE_X.forEach((x, i) => {
      const d = Math.abs(x - px);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  collectFood(key) {
    this.combo += 1;
    this.comboTimer = 2.6;
    if (this.combo >= 3 && this.combo % 3 === 0) {
      this.score += 30;
      this.coins += 5;
      this.popupPlayer(`🔥 x${this.combo} ${this.msg('combo')} +5 🪙`, '#ff9f1c');
      sfx.coin();
    }
    if (this.stack.length >= MAX_STACK) {
      this.score += 5;
      this.popupPlayer(this.msg('max'), '#ffd166');
      return;
    }
    this.addItem(key);
    this.score += 10;
    this.popupPlayer(`+ ${(FOOD_NAMES[this.lang]||FOOD_NAMES.en)[key]||INGREDIENTS[key].name}`, '#ffffff');
  }

  collectCoin(o) {
    const amount = Math.round((this.char.coinMul || 1) * (this.doubleCoins > 0 ? 2 : 1));
    this.coins += amount;
    this.score += 5 * amount;
    sfx.coin();
    this.spawnBurst(o.root, 0xffd166, 8);
    this.popupPlayer(`+${amount} 🪙`, '#ffd166');
  }

  addItem(key) {
    const g = new THREE.Group();
    g.add(foodMesh(key));
    g.scale.setScalar(0.01);
    g.userData.grow = 0;
    g.position.set(0, STACK_BASE_Y + this.stack.length * STACK_STEP, 0);
    this.player.stackGroup.add(g);
    this.stack.push({ key, g });
    this.spawnBurst(g, INGREDIENTS[key].color, 14);
    sfx.byKey(key);
    sfx.pop();
  }

  removeTop(n) {
    for (let i = 0; i < n; i++) {
      const it = this.stack.pop();
      if (!it) break;
      const wp = it.g.getWorldPosition(new THREE.Vector3());
      this.player.stackGroup.remove(it.g);
      this.scene.add(it.g);
      it.g.position.copy(wp);
      it.g.scale.setScalar(1);
      this.flying.push({
        g: it.g,
        t: 0,
        v: new THREE.Vector3(rnd(-2.5, 2.5), rnd(3, 5), rnd(-1, 1)),
      });
      this.effects.burst(wp, INGREDIENTS[it.key].color, 10);
    }
  }

  hit() {
    if (this.shield > 0) {
      this.shield = 0;
      this.invul = 1.2;
      this.popupPlayer('🛡️ '+this.msg('shield'), '#42c8ff');
      sfx.gateGood();
      return;
    }
    this.combo = 0;
    this.comboTimer = 0;
    this.invul = 1.2;
    this.shake = 0.6;
    sfx.hit();
    if (this.stack.length > 0) {
      this.removeTop(1);
      this.popupPlayer(this.msg('ouch'), '#ff6b6b');
    } else {
      this.lives -= 1;
      this.popupPlayer('−1 ❤️', '#ff6b6b');
      if (this.lives <= 0) this.lose();
    }
  }

  activatePower(type) {
    const duration = type === "fever" ? 8 : 10;
    this.power = type;
    this.powerTimer = duration;
    if (type === "shield") this.shield = duration;
    if (type === "magnet") this.magnet = duration;
    if (type === "double") this.doubleCoins = duration;
    if (type === "fever") {
      this.score += 250;
      this.coins += 25;
      this.speed = (this.level.speed || 10) * 1.25;
    }
    const names = this.lang==='ru'?{shield:'ЩИТ ЗАЩИЩАЕТ!',magnet:'МАГНИТ МОНЕТ!',double:'ДВОЙНЫЕ МОНЕТЫ!',fever:'БУРГЕР-ФЕВЕР! +25 🪙'}:this.lang==='de'?{shield:'SCHUTZSCHILD!',magnet:'MÜNZMAGNET!',double:'DOPPELTE MÜNZEN!',fever:'BURGER-FIEBER! +25 🪙'}:{shield:'SHIELD ON!',magnet:'COIN MAGNET!',double:'DOUBLE COINS!',fever:'BURGER FEVER! +25 🪙'};
    this.popupPlayer(names[type], "#ffe066");
    sfx.gateGood();
  }

  applyGate(opt) {
    if (opt.delta > 0 && opt.item) {
      for (let i = 0; i < opt.delta; i++) this.addItem(opt.item);
    }
    if (opt.delta < 0) this.removeTop(-opt.delta);
    if (opt.coins) this.coins += opt.coins;
    if (opt.score) this.score += opt.score;
    if (opt.good) sfx.gateGood();
    else sfx.gateBad();
    this.popupPlayer(opt.label, opt.good ? '#06d6a0' : '#ef476f');
  }

  win() {
    if (this.state !== 'running') return;
    this.state = 'won';
    sfx.win();
    setTimeout(() => this.hooks.onEnd(this.summary(true)), 1000);
  }

  lose() {
    if (this.state !== 'running') return;
    this.state = 'over';
    sfx.lose();
    setTimeout(() => this.hooks.onEnd(this.summary(false)), 1100);
  }

  summary(won) {
    const n = this.stack.length;
    const unique = new Set(this.stack.map((s) => s.key)).size;
    const stars = won ? (n >= 12 && unique >= 5 ? 3 : n >= 6 && unique >= 3 ? 2 : 1) : 0;
    const prefix = n >= 16 ? 'ULTIMATE' : n >= 11 ? 'MEGA' : n >= 7 ? 'DELUXE' : n >= 3 ? 'CLASSIC' : 'MINI';
    return {
      won,
      levelId: this.level.id,
      stars,
      count: n,
      unique,
      coins: this.coins,
      score: this.score + stars * 100,
      dish: `${prefix} ${this.level.dishName}`,
    };
  }

  // ---------- Helpers ----------

  spawnBurst(obj3d, color, count) {
    this.effects.burst(obj3d.getWorldPosition(new THREE.Vector3()), color, count);
  }

  popupPlayer(text, color = '#ffffff') {
    this.effects.popup(this.camera, new THREE.Vector3(this.px, 3.8, 0), text, color);
  }

  dropObject(o) {
    this.scene.remove(o.root);
    disposeTree(o.root);
  }

  clearWorld() {
    for (const o of [...this.objects, ...this.props]) this.dropObject(o);
    this.objects = [];
    this.props = [];
    for (const f of this.flying) {
      this.scene.remove(f.g);
      disposeTree(f.g);
    }
    this.flying = [];
    this.effects.clear();
    if (this.player) {
      this.scene.remove(this.player.root);
      disposeTree(this.player.root);
      this.player = null;
    }
    this.stack = [];
  }

  applyTheme(level) {
    this.scene.background = new THREE.Color(level.bg);
    this.scene.fog = new THREE.Fog(level.bg, 40, 120);
    this.ground.material.color.setHex(level.ground);
    if (this.trackTex) this.trackTex.dispose();
    this.trackTex = trackTexture(level.track[0], level.track[1]);
    this.trackTex.wrapS = THREE.RepeatWrapping;
    this.trackTex.wrapT = THREE.RepeatWrapping;
    this.trackTex.repeat.set(1, 40);
    this.track.material.map = this.trackTex;
    this.track.material.needsUpdate = true;
  }

  emitHud() {
    this.hooks.onHud({
      progress: Math.min(1, this.dist / this.level.length),
      score: this.score,
      coins: this.coins,
      lives: this.lives,
      stack: this.stack.length,
    });
  }

  // ---------- Public API ----------

  start(level, ch) {
    this.clearWorld();
    this.level = level;
    this.char = ch;
    this.applyTheme(level);
    this.player = buildCharacter(ch);
    this.scene.add(this.player.root);
    this.dist = 0;
    this.speed = level.speed;
    this.lane = 1;
    this.tx = 0;
    this.px = 0;
    this.camX = 0;
    this.coins = 0;
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.comboTimer = 0;
    this.power = null;
    this.powerTimer = 0;
    this.shield = 0;
    this.magnet = 0;
    this.doubleCoins = 0;
    this.jumpTimer = 0;
    this.crouchTimer = 0;
    this.invul = 0;
    this.shake = 0;
    this.nextD = 14;
    this.propD = 0;
    this.lastGateD = -999;
    this.finishSpawned = false;
    this.state = 'running';
    this.spawnUpTo(SPAWN_AHEAD);
    this.emitHud();
  }

  setLanguage(lang){this.lang=['ru','de','en'].includes(lang)?lang:'en';}
  msg(key){const t={ru:{combo:'КОМБО!',max:'МАКСИМУМ',shield:'ЩИТ СПАС!',ouch:'Ай! −1',stack:'Слои',bad:'−1 слой',bad2:'−2 слоя'},de:{combo:'KOMBO!',max:'MAX',shield:'SCHILD RETTET!',ouch:'Autsch! −1',stack:'Stapel',bad:'−1 Stapel',bad2:'−2 Stapel'},en:{combo:'COMBO!',max:'MAX',shield:'SHIELD SAVED YOU!',ouch:'Ouch! −1',stack:'Stack',bad:'−1 stack',bad2:'−2 stacks'}};return t[this.lang]?.[key]||t.en[key]||key;}

  pause() { if (this.state === 'running') this.state = 'paused'; }
  resume() { if (this.state === 'paused') this.state = 'running'; }
  stop() { this.state = 'idle'; }

  jump(){if(this.state!=='running'||this.jumpTimer>0||this.crouchTimer>0)return;this.jumpTimer=.72;sfx.jump?.();}
  crouch(){if(this.state!=='running'||this.crouchTimer>0||this.jumpTimer>0)return;this.crouchTimer=.85;sfx.slide?.();}

  changeLane(dir) {
    if (this.state !== 'running') return;
    const n = THREE.MathUtils.clamp(this.lane + dir, 0, 2);
    if (n === this.lane) return;
    this.lane = n;
    this.tx = LANE_X[n];
    sfx.swipe();
  }

  bindInput() {
    const el = this.renderer.domElement;
    let down = false;
    let sx = 0;
    let sy = 0;
    el.addEventListener('pointerdown', (e) => {
      down = true;
      sx = e.clientX;
      sy = e.clientY;
    });
    el.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        this.changeLane(dx > 0 ? 1 : -1);
        sx = e.clientX;
        sy = e.clientY;
      }
    });
    const up = () => { down = false; };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.changeLane(-1);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.changeLane(1);
      else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') this.hooks.onPauseKey?.();
    });
  }
}
