/* Arena Duel - low-poly 3rd person bending arena (Three.js r128, global THREE) */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- renderer / scene ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  $('game').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x86b6ea);
  scene.fog = new THREE.Fog(0xa9c9ee, 55, 140);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 300);
  scene.add(new THREE.HemisphereLight(0xdfeeff, 0xc9a56a, 0.95));
  const sun = new THREE.DirectionalLight(0xfff1d0, 0.65);
  sun.position.set(30, 50, 20);
  scene.add(sun);

  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  function addBox(w, h, d, c, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z);
    (parent || scene).add(m);
    return m;
  }

  // ---------- arena ----------
  const HALF = 30;
  (function buildArena() {
    // floor texture
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#dcc593'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(160,130,80,' + rand(0.03, 0.09) + ')'; g.fillRect(rand(0, 256), rand(0, 256), rand(2, 10), rand(2, 10)); }
    g.strokeStyle = 'rgba(120,92,52,0.65)'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 252);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(HALF / 2.5, HALF / 2.5);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshLambertMaterial({ map: tex }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    // outer sand
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat(0xd2b57f));
    outer.rotation.x = -Math.PI / 2; outer.position.y = -0.05;
    scene.add(outer);

    // scorch rings
    [[-6, 4, 9], [10, -12, 6]].forEach(([x, z, r]) => {
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r - i * 2.2, r - i * 2.2 + 0.18, 48), new THREE.MeshBasicMaterial({ color: 0x4a3a28, transparent: true, opacity: 0.55 }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.02, z);
        scene.add(ring);
      }
    });

    // walls + merlons + banners
    const wallC = 0xb89763, trim = 0x8a6a3c;
    const wallH = 5;
    [[0, -HALF, HALF * 2 + 3, 1.6], [0, HALF, HALF * 2 + 3, 1.6], [-HALF, 0, 1.6, HALF * 2 + 3], [HALF, 0, 1.6, HALF * 2 + 3]].forEach(([x, z, w, d], k) => {
      addBox(w, wallH, d, wallC, x, wallH / 2, z);
      const horiz = k < 2;
      const n = Math.floor((horiz ? w : d) / 3);
      for (let i = 0; i < n; i++) {
        const t = -((horiz ? w : d) / 2) + 1.5 + i * 3;
        addBox(horiz ? 1.6 : 1.8, 1, horiz ? 1.8 : 1.6, trim, horiz ? x + t : x, wallH + 0.5, horiz ? z : z + t);
      }
      // banners on inner face
      for (let i = 0; i < 5; i++) {
        const t = -22 + i * 11;
        const red = i % 2 === 0;
        const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.2), new THREE.MeshLambertMaterial({ color: red ? 0x9c1c1c : 0x1f7a3a, side: THREE.DoubleSide }));
        const inward = (k === 0 ? 1 : k === 1 ? -1 : k === 2 ? 1 : -1);
        if (horiz) { b.position.set(t, 2.8, z + inward * 0.85); }
        else { b.position.set(x + inward * 0.85, 2.8, t); b.rotation.y = Math.PI / 2; }
        scene.add(b);
      }
    });
    // corner towers
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, 9, 14), mat(0xc2a06a));
      t.position.set(sx * HALF, 4.5, sz * HALF); scene.add(t);
      const r = new THREE.Mesh(new THREE.ConeGeometry(4, 3.4, 14), mat(0xb3262a));
      r.position.set(sx * HALF, 10.7, sz * HALF); scene.add(r);
    });
    // pillars
    [[-14, -22], [14, -22], [-22, 0], [22, 0], [-14, 22], [14, 22]].forEach(([x, z]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.15, 5.4, 12), mat(0xc7a971));
      p.position.set(x, 2.7, z); scene.add(p);
      addBox(3, 0.7, 3, 0x9b7a48, x, 5.7, z);
      addBox(3, 0.4, 3, 0x9b7a48, x, 0.2, z);
    });
    // pyramids / spikes outside
    [[-60, -90, 26], [10, -110, 36], [70, -80, 22], [-110, 20, 30], [105, 10, 28], [0, 120, 30]].forEach(([x, z, s]) => {
      const p = new THREE.Mesh(new THREE.ConeGeometry(s * 0.75, s, 4), mat(0xdcc48f));
      p.position.set(x, s / 2, z); p.rotation.y = Math.PI / 4; scene.add(p);
    });
  })();

  // crates (collision boxes)
  const crates = [];
  [[-9, -6, 2.6, 2.6, 1.8], [8, 5, 3.4, 2.6, 2.2], [-4, 12, 2.4, 2.4, 1.6], [13, -14, 2.8, 3.2, 2], [-17, 10, 2.4, 2.4, 1.7], [2, -3, 2.2, 2.2, 1.5]].forEach(([x, z, w, d, h]) => {
    addBox(w, h, d, 0x7a4f2a, x, h / 2, z);
    addBox(w + 0.12, 0.2, d + 0.12, 0x5e3b1e, x, h, z);
    crates.push({ x, z, hx: w / 2, hz: d / 2, h });
  });

  // ---------- characters ----------
  function makeChar(robe, sash, skin, hair) {
    const g = new THREE.Group();
    addBox(0.28, 0.7, 0.3, robe, -0.17, 0.35, 0, g);
    addBox(0.28, 0.7, 0.3, robe, 0.17, 0.35, 0, g);
    addBox(0.7, 0.8, 0.4, robe, 0, 1.1, 0, g);
    addBox(0.73, 0.16, 0.43, sash, 0, 0.82, 0, g);
    addBox(0.46, 0.46, 0.46, skin, 0, 1.75, 0, g);
    addBox(0.5, 0.16, 0.5, hair, 0, 2.0, 0, g);
    const armR = new THREE.Group(); armR.position.set(0.5, 1.42, 0); g.add(armR);
    addBox(0.22, 0.7, 0.22, robe, 0, -0.3, 0, armR);
    addBox(0.24, 0.14, 0.24, skin, 0, -0.68, 0, armR);
    const armL = new THREE.Group(); armL.position.set(-0.5, 1.42, 0); g.add(armL);
    addBox(0.22, 0.7, 0.22, robe, 0, -0.3, 0, armL);
    addBox(0.24, 0.14, 0.24, skin, 0, -0.68, 0, armL);
    scene.add(g);
    return { g, armR, armL };
  }

  function makeRing(color) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    r.rotation.x = -Math.PI / 2; scene.add(r);
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 }));
    d.rotation.x = -Math.PI / 2; scene.add(d);
    return { r, d };
  }

  const player = { pos: new THREE.Vector3(0, 0, 20), vel: new THREE.Vector3(), yaw: 0, hp: 100, max: 100, cdF: 0, cdR: 0, cast: 0, hurt: 0, onGround: true, isBot: false };
  player.model = makeChar(0x8e1f1c, 0xe8731a, 0xe0b48a, 0x2a1b12);
  player.ring = makeRing(0x6fc3ff);
  const bot = { pos: new THREE.Vector3(0, 0, -18), vel: new THREE.Vector3(), yaw: 0, hp: 100, max: 100, cdF: 1.5, cdR: 4, cast: 0, hurt: 0, onGround: true, isBot: true, strafe: 1, strafeT: 1, dead: 0, level: 1, jumpT: 3 };
  bot.model = makeChar(0xf2f2f2, 0xdcdcdc, 0xf2f2f2, 0xdcdcdc);
  bot.ring = makeRing(0xff7a5a);
  const chars = [player, bot];

  // ---------- particles ----------
  const partGeo = new THREE.SphereGeometry(1, 6, 5);
  const parts = [];
  for (let i = 0; i < 220; i++) {
    const m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false }));
    m.visible = false; scene.add(m);
    parts.push({ m, life: 0, max: 1, vel: new THREE.Vector3(), size: 0.2, grow: 0, grav: 0 });
  }
  let pi = 0;
  function spawnP(pos, vel, color, life, size, grow, grav) {
    const p = parts[pi]; pi = (pi + 1) % parts.length;
    p.life = p.max = life; p.vel.copy(vel); p.size = size; p.grow = grow || 0; p.grav = grav || 0;
    p.m.position.copy(pos); p.m.material.color.setHex(color); p.m.visible = true;
    p.m.scale.setScalar(size);
  }
  const _v = new THREE.Vector3();
  function burst(pos, n, colors, spd, life, size, grav) {
    for (let i = 0; i < n; i++) {
      _v.set(rand(-1, 1), rand(-0.1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(0.3, 1) * spd);
      spawnP(pos, _v, colors[(Math.random() * colors.length) | 0], rand(life * 0.6, life), rand(size * 0.6, size), 0, grav || 0);
    }
  }
  function updateParticles(dt) {
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.m.visible = false; continue; }
      p.vel.y -= p.grav * dt;
      p.m.position.addScaledVector(p.vel, dt);
      const t = p.life / p.max;
      p.m.material.opacity = Math.min(1, t * 1.6);
      p.m.scale.setScalar(Math.max(0.01, (p.size + p.grow * (1 - t)) * (0.4 + 0.6 * t)));
    }
  }

  // ---------- audio ----------
  let actx = null;
  function initAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { } }
  function sfx(kind) {
    if (!actx) return;
    try {
      const t = actx.currentTime;
      const len = kind === 'boom' ? 0.45 : 0.22;
      const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * len), actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, kind === 'boom' ? 2 : 3);
      const s = actx.createBufferSource(); s.buffer = buf;
      const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'boom' ? 380 : kind === 'hit' ? 900 : 1600;
      const gn = actx.createGain(); gn.gain.value = kind === 'boom' ? 0.8 : 0.35;
      s.connect(f); f.connect(gn); gn.connect(actx.destination); s.start(t);
    } catch (e) { }
  }

  // ---------- projectiles ----------
  const projs = [];
  const fireGeo = new THREE.SphereGeometry(0.34, 10, 8);
  const glowGeo = new THREE.SphereGeometry(0.62, 10, 8);
  const rockGeo = new THREE.DodecahedronGeometry(1.05, 0);
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2e });

  function chestOf(c) { return new THREE.Vector3(c.pos.x, c.pos.y + 1.35, c.pos.z); }

  function shootFire(owner, dir) {
    const m = new THREE.Mesh(fireGeo, new THREE.MeshBasicMaterial({ color: 0xffc23a }));
    const glow = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.45, depthWrite: false }));
    m.add(glow);
    const start = chestOf(owner).addScaledVector(dir, 0.9);
    m.position.copy(start); scene.add(m);
    projs.push({ type: 'fire', m, owner, vel: dir.clone().multiplyScalar(owner.isBot ? 24 : 32), life: 2.2, r: 0.5, dmg: owner.isBot ? 7 : 10 });
    sfx('fire');
  }
  function shootRock(owner, dir) {
    const m = new THREE.Mesh(rockGeo, rockMat);
    const base = new THREE.Vector3(owner.pos.x + dir.x * 3, -1.0, owner.pos.z + dir.z * 3);
    m.position.copy(base); m.scale.setScalar(1.15); scene.add(m);
    projs.push({ type: 'rock', m, owner, phase: 'rise', t: 0, base, dir: dir.clone(), vel: new THREE.Vector3(), life: 4, r: 1.15, dmg: owner.isBot ? 22 : 28 });
    burst(new THREE.Vector3(base.x, 0.2, base.z), 14, [0xd9c08c, 0xb89a62], 4, 0.7, 0.3, 4);
    sfx('boom');
  }
  function explode(p, big) {
    const pos = p.m.position.clone();
    burst(pos, big ? 34 : 14, [0xffd24a, 0xff8a1f, 0xff4d1a, 0xfff0b0], big ? 9 : 5, big ? 0.8 : 0.45, big ? 0.55 : 0.28, 0);
    if (big) { burst(pos, 14, [0x8b6a43, 0xb89a62], 7, 0.9, 0.4, 9); shake = 0.45; }
    sfx(big ? 'boom' : 'hit');
    scene.remove(p.m); p.dead = true;
  }
  function damage(t, amt, from, push) {
    if (t.dead > 0 || t.hp <= 0) return;
    t.hp -= amt; t.hurt = 0.25;
    t.vel.x += push.x * 6; t.vel.z += push.z * 6;
    if (t === player) { $('vignette').style.opacity = 0.7; setTimeout(() => $('vignette').style.opacity = 0, 140); }
    if (t.hp <= 0) kill(t);
  }
  function kill(t) {
    burst(chestOf(t), 26, t.isBot ? [0xffffff, 0xcfe6ff] : [0xe8731a, 0x8e1f1c], 7, 0.9, 0.3, 6);
    if (t.isBot) {
      score++; bot.level++; t.dead = 2.2; t.model.g.visible = false; t.ring.r.visible = t.ring.d.visible = false;
      toast('Vela yenildi! +1');
    } else {
      deaths++; toast('Yenildin, yeniden doğuyorsun...');
      t.hp = t.max; t.pos.set(0, 0, 20); t.vel.set(0, 0, 0);
      bot.hp = bot.max = 100 + (bot.level - 1) * 10;
    }
    updateHud();
  }

  function updateProjs(dt) {
    for (const p of projs) {
      if (p.dead) continue;
      p.life -= dt;
      const target = p.owner === player ? bot : player;
      if (p.type === 'fire') {
        p.m.position.addScaledVector(p.vel, dt);
        p.m.scale.setScalar(1 + Math.sin(performance.now() / 40) * 0.12);
        if (Math.random() < 0.9) spawnP(p.m.position, _v.set(rand(-1, 1), rand(-0.5, 1), rand(-1, 1)), Math.random() < 0.5 ? 0xff9a2a : 0xffd24a, 0.35, 0.26, 0, 0);
        if (p.m.position.y < 0.1 || p.life <= 0 || Math.abs(p.m.position.x) > HALF - 1 || Math.abs(p.m.position.z) > HALF - 1) { explode(p, false); continue; }
        if (hitsCrate(p.m.position, 0.3)) { explode(p, false); continue; }
      } else {
        // rock: rise then launch
        if (p.phase === 'rise') {
          p.t += dt;
          const k = Math.min(1, p.t / 0.55);
          p.m.position.set(p.base.x, -1 + k * 2.6, p.base.z);
          p.m.rotation.y += dt * 2;
          if (Math.random() < 0.5) spawnP(new THREE.Vector3(p.base.x + rand(-1, 1), 0.1, p.base.z + rand(-1, 1)), _v.set(rand(-1, 1), rand(0.5, 2), rand(-1, 1)), 0xd9c08c, 0.5, 0.22, 0, 3);
          if (p.t >= 0.65) { p.phase = 'fly'; p.vel.copy(p.dir).multiplyScalar(26); p.vel.y = Math.max(p.vel.y, 0); sfx('fire'); }
        } else {
          p.m.position.addScaledVector(p.vel, dt);
          p.m.rotation.x += dt * 6; p.m.rotation.z += dt * 4;
          spawnP(p.m.position, _v.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)), Math.random() < 0.5 ? 0xff7a1a : 0x8b6a43, 0.45, 0.3, 0, 0);
          if (p.m.position.y < 0.7) p.m.position.y = 0.7;
          if (p.life <= 0 || Math.abs(p.m.position.x) > HALF - 1.5 || Math.abs(p.m.position.z) > HALF - 1.5 || hitsCrate(p.m.position, 0.8)) { explode(p, true); continue; }
        }
      }
      if (p.type === 'fire' || p.phase === 'fly') {
        const tc = chestOf(target);
        if (target.dead <= 0 && p.m.position.distanceTo(tc) < p.r + 0.65) {
          const push = p.vel.clone().setY(0).normalize();
          damage(target, p.dmg, p.owner, push);
          explode(p, p.type === 'rock');
        }
      }
    }
    for (let i = projs.length - 1; i >= 0; i--) if (projs[i].dead) projs.splice(i, 1);
  }
  function hitsCrate(pos, r) {
    for (const c of crates) if (pos.y < c.h + r && Math.abs(pos.x - c.x) < c.hx + r && Math.abs(pos.z - c.z) < c.hz + r) return true;
    return false;
  }

  // ---------- movement / physics ----------
  function stepChar(c, dt, mvx, mvz, speed) {
    // mvx,mvz world-space desired direction (len<=1)
    const accel = c.onGround ? 40 : 14;
    c.vel.x += (mvx * speed - c.vel.x) * Math.min(1, accel * dt * 0.25);
    c.vel.z += (mvz * speed - c.vel.z) * Math.min(1, accel * dt * 0.25);
    c.vel.y -= 28 * dt;
    c.pos.addScaledVector(c.vel, dt);
    if (c.pos.y <= 0) { c.pos.y = 0; c.vel.y = 0; c.onGround = true; } else c.onGround = false;
    c.pos.x = clamp(c.pos.x, -HALF + 1.2, HALF - 1.2);
    c.pos.z = clamp(c.pos.z, -HALF + 1.2, HALF - 1.2);
    for (const k of crates) {
      if (c.pos.y > k.h - 0.1) continue;
      const cx = clamp(c.pos.x, k.x - k.hx, k.x + k.hx), cz = clamp(c.pos.z, k.z - k.hz, k.z + k.hz);
      let dx = c.pos.x - cx, dz = c.pos.z - cz, d = Math.hypot(dx, dz);
      if (d < 0.55) {
        if (d < 0.0001) { dx = c.pos.x - k.x; dz = c.pos.z - k.z; d = Math.hypot(dx, dz) || 1; }
        c.pos.x += (dx / d) * (0.55 - d); c.pos.z += (dz / d) * (0.55 - d);
      }
    }
  }
  function jump(c) { if (c.onGround) { c.vel.y = 10.5; c.onGround = false; } }
  function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }

  function poseChar(c, dt) {
    const m = c.model;
    m.g.position.copy(c.pos);
    m.g.rotation.y = c.yaw;
    const sp = Math.hypot(c.vel.x, c.vel.z);
    c.walk = (c.walk || 0) + sp * dt * 1.4;
    c.cast = Math.max(0, c.cast - dt);
    const sw = Math.sin(c.walk) * clamp(sp / 6, 0, 1) * 0.8;
    m.armL.rotation.x = c.cast > 0 ? Math.PI / 2 : sw;
    m.armR.rotation.x = c.cast > 0 ? Math.PI / 2 : -sw;
    m.g.children[0].rotation.x = -sw * 0.8; m.g.children[1].rotation.x = sw * 0.8;
    c.hurt = Math.max(0, c.hurt - dt);
    m.g.scale.y = 1 + (c.hurt > 0 ? 0.04 : 0);
    c.ring.r.position.set(c.pos.x, 0.03 + c.pos.y * 0.0, c.pos.z);
    c.ring.d.position.set(c.pos.x, 0.025, c.pos.z);
    const s = 1 + c.pos.y * 0.08; c.ring.r.scale.setScalar(s); c.ring.d.scale.setScalar(s);
  }

  // ---------- input ----------
  const input = { mx: 0, my: 0, fire: false, rock: false, keys: {} };
  let camYaw = 0, camPitch = 0.22, shake = 0;
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouch) document.body.classList.add('touch');

  // joystick
  const joy = $('joy'), knob = $('knob');
  let joyId = null, joyC = { x: 0, y: 0 };
  function joyMove(t) {
    const dx = t.clientX - joyC.x, dy = t.clientY - joyC.y, R = 52;
    const d = Math.hypot(dx, dy), k = d > R ? R / d : 1;
    knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
    const m = Math.min(1, d / R);
    input.mx = (dx / (d || 1)) * m; input.my = (dy / (d || 1)) * m;
  }
  joy.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0]; joyId = t.identifier;
    const r = joy.getBoundingClientRect(); joyC = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    joyMove(t);
  }, { passive: false });
  window.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) joyMove(t);
      if (t.identifier === lookId) { camYaw -= (t.clientX - lookLast.x) * 0.006; camPitch = clamp(camPitch + (t.clientY - lookLast.y) * 0.004, -0.15, 0.9); lookLast = { x: t.clientX, y: t.clientY }; }
    }
  }, { passive: false });
  window.addEventListener('touchend', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) { joyId = null; input.mx = input.my = 0; knob.style.transform = 'translate(0,0)'; }
      if (t.identifier === lookId) lookId = null;
    }
  });
  window.addEventListener('touchcancel', () => { joyId = null; lookId = null; input.mx = input.my = 0; knob.style.transform = 'translate(0,0)'; });
  // look (touch anywhere not on controls)
  let lookId = null, lookLast = { x: 0, y: 0 };
  $('game').addEventListener('touchstart', (e) => {
    for (const t of e.changedTouches) if (lookId === null && t.clientX > innerWidth * 0.3) { lookId = t.identifier; lookLast = { x: t.clientX, y: t.clientY }; }
  }, { passive: true });
  // mouse look
  let mouseDown = false, mLast = { x: 0, y: 0 };
  $('game').addEventListener('mousedown', (e) => { mouseDown = true; mLast = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mouseup', () => mouseDown = false);
  window.addEventListener('mousemove', (e) => {
    if (!mouseDown) return;
    camYaw -= (e.clientX - mLast.x) * 0.005; camPitch = clamp(camPitch + (e.clientY - mLast.y) * 0.004, -0.15, 0.9);
    mLast = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('keydown', (e) => {
    input.keys[e.code] = true;
    if (e.code === 'Space') { jump(player); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => input.keys[e.code] = false);
  function hold(id, key) {
    const el = $(id);
    const on = (e) => { e.preventDefault(); e.stopPropagation(); input[key] = true; el.classList.add('on'); initAudio(); };
    const off = (e) => { e.preventDefault(); input[key] = false; el.classList.remove('on'); };
    el.addEventListener('touchstart', on, { passive: false });
    el.addEventListener('touchend', off, { passive: false });
    el.addEventListener('touchcancel', off, { passive: false });
    el.addEventListener('mousedown', on);
    el.addEventListener('mouseup', off);
    el.addEventListener('mouseleave', off);
  }
  hold('bFire', 'fire'); hold('bRock', 'rock');
  const bJ = $('bJump');
  const jmp = (e) => { e.preventDefault(); e.stopPropagation(); jump(player); };
  bJ.addEventListener('touchstart', jmp, { passive: false }); bJ.addEventListener('mousedown', jmp);

  // ---------- aim ----------
  const _cd = new THREE.Vector3();
  function aimDir() {
    camera.getWorldDirection(_cd);
    const origin = chestOf(player);
    const targetPt = camera.position.clone().addScaledVector(_cd, 45);
    let d = targetPt.sub(origin).normalize();
    // soft auto-aim toward bot
    if (bot.dead <= 0) {
      const tc = chestOf(bot).sub(origin); const dist = tc.length(); tc.normalize();
      if (d.dot(tc) > 0.965 && dist < 45) d = d.lerp(tc, 0.85).normalize();
    }
    return d;
  }

  // ---------- bot ai ----------
  function updateBot(dt) {
    if (bot.dead > 0) {
      bot.dead -= dt;
      if (bot.dead <= 0) {
        bot.hp = bot.max = 100 + (bot.level - 1) * 10;
        bot.pos.set(rand(-12, 12), 0, -20); bot.vel.set(0, 0, 0);
        bot.model.g.visible = true; bot.ring.r.visible = bot.ring.d.visible = true;
      }
      return;
    }
    const to = new THREE.Vector3(player.pos.x - bot.pos.x, 0, player.pos.z - bot.pos.z);
    const dist = to.length(); to.normalize();
    const want = Math.atan2(-to.x, -to.z);
    bot.yaw += angDiff(bot.yaw, want) * Math.min(1, dt * 8);
    bot.strafeT -= dt;
    if (bot.strafeT <= 0) { bot.strafe = Math.random() < 0.5 ? -1 : 1; bot.strafeT = rand(1, 2.6); }
    const side = new THREE.Vector3(-to.z, 0, to.x).multiplyScalar(bot.strafe);
    let mv = side.clone();
    if (dist > 17) mv.addScaledVector(to, 0.9); else if (dist < 9) mv.addScaledVector(to, -0.9);
    // dodge incoming fire
    for (const p of projs) {
      if (p.owner !== player || p.dead) continue;
      const rel = bot.pos.clone().sub(p.m.position); rel.y = 0;
      if (rel.length() < 9 && p.vel.lengthSq() > 1) { const sv = new THREE.Vector3(-p.vel.z, 0, p.vel.x).normalize(); if (rel.dot(sv) < 0) sv.negate(); mv.addScaledVector(sv, 1.8); }
    }
    if (mv.lengthSq() > 1) mv.normalize();
    stepChar(bot, dt, mv.x, mv.z, 4.8 + bot.level * 0.25);
    bot.jumpT -= dt; if (bot.jumpT <= 0) { jump(bot); bot.jumpT = rand(2, 5); }
    bot.cdF -= dt; bot.cdR -= dt;
    if (player.hp > 0 && dist < 38) {
      if (bot.cdF <= 0) {
        const aim = chestOf(player).addScaledVector(player.vel, dist / 24 * 0.6).sub(chestOf(bot));
        aim.x += rand(-1.6, 1.6); aim.y += rand(-0.6, 0.6); aim.z += rand(-1.6, 1.6); aim.normalize();
        shootFire(bot, aim); bot.cast = 0.25; bot.cdF = Math.max(0.55, rand(1.0, 1.8) - bot.level * 0.06);
      } else if (bot.cdR <= 0) {
        const aim = new THREE.Vector3(player.pos.x - bot.pos.x, 0, player.pos.z - bot.pos.z).normalize();
        shootRock(bot, aim); bot.cast = 0.5; bot.cdR = rand(5, 8);
      }
    }
  }

  // ---------- HUD ----------
  let score = 0, deaths = 0, toastT = 0;
  const hpF = $('hpFill'), botTag = $('botTag'), botFill = $('botFill');
  function updateHud() { $('score').textContent = 'Skor ' + score + (deaths ? '  ·  Ölüm ' + deaths : ''); }
  function toast(s) { const t = $('toast'); t.textContent = s; t.style.opacity = 1; toastT = 1.8; }
  const _p = new THREE.Vector3();
  function updateTags() {
    hpF.style.width = Math.max(0, player.hp / player.max * 100) + '%';
    if (bot.dead > 0) { botTag.style.display = 'none'; return; }
    _p.copy(bot.pos); _p.y += 2.7; _p.project(camera);
    if (_p.z > 1 || _p.z < -1) { botTag.style.display = 'none'; return; }
    botTag.style.display = 'block';
    botTag.style.left = (_p.x * 0.5 + 0.5) * innerWidth + 'px';
    botTag.style.top = (-_p.y * 0.5 + 0.5) * innerHeight + 'px';
    botFill.style.width = Math.max(0, bot.hp / bot.max * 100) + '%';
  }

  // ---------- main loop ----------
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 72 : 60; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  let running = false, last = performance.now();
  const _cam = new THREE.Vector3(), _look = new THREE.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!running) { // idle orbit behind menu
      camYaw += dt * 0.15;
    } else {
      // player input
      let ix = input.mx, iy = input.my;
      const k = input.keys;
      if (k.KeyA || k.ArrowLeft) ix -= 1; if (k.KeyD || k.ArrowRight) ix += 1;
      if (k.KeyW || k.ArrowUp) iy -= 1; if (k.KeyS || k.ArrowDown) iy += 1;
      const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
      const sy = Math.sin(camYaw), cy = Math.cos(camYaw);
      // camera-relative: forward = (-sy, -cy), right = (cy, -sy)
      const wx = ix * cy + (-iy) * (-sy), wz = ix * (-sy) + (-iy) * (-cy);
      stepChar(player, dt, wx, wz, 8.5);
      const casting = input.fire || input.rock || k.KeyJ || k.KeyK || player.cast > 0;
      if (il > 0.1 || casting) {
        const target = casting ? camYaw : Math.atan2(-wx, -wz);
        player.yaw += angDiff(player.yaw, target) * Math.min(1, dt * 14);
      }
      player.cdF -= dt; player.cdR -= dt;
      if ((input.fire || k.KeyJ) && player.cdF <= 0) { shootFire(player, aimDir()); player.cast = 0.22; player.cdF = 0.32; }
      if ((input.rock || k.KeyK) && player.cdR <= 0) { const d = aimDir(); d.y = 0; d.normalize(); shootRock(player, d); player.cast = 0.5; player.cdR = 2.2; }
      $('rockCd').style.height = Math.max(0, player.cdR / 2.2) * 100 + '%';
      updateBot(dt);
      updateProjs(dt);
    }
    poseChar(player, dt); poseChar(bot, dt);
    updateParticles(dt);
    shake = Math.max(0, shake - dt);
    // camera
    const dist = 7.5, h = 2.4 + camPitch * 6;
    const focus = _look.set(player.pos.x, player.pos.y + 1.5, player.pos.z);
    _cam.set(focus.x + Math.sin(camYaw) * dist * Math.cos(camPitch * 0.6), focus.y + 0.6 + camPitch * 7, focus.z + Math.cos(camYaw) * dist * Math.cos(camPitch * 0.6));
    _cam.x = clamp(_cam.x, -HALF + 0.6, HALF - 0.6); _cam.z = clamp(_cam.z, -HALF + 0.6, HALF - 0.6); _cam.y = Math.max(0.8, _cam.y);
    if (shake > 0) { _cam.x += rand(-1, 1) * shake * 0.5; _cam.y += rand(-1, 1) * shake * 0.5; }
    camera.position.copy(_cam);
    camera.lookAt(focus.x - Math.sin(camYaw) * 3, focus.y + 0.3 - camPitch * 1.5, focus.z - Math.cos(camYaw) * 3);
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
    updateTags();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  $('start').addEventListener('click', () => {
    initAudio();
    try { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen || function () { }).call(el); } catch (e) { }
    $('menu').style.display = 'none'; running = true; last = performance.now(); camYaw = 0; updateHud();
  });
  // expose for tests
  window.__game = { player, bot, projs, step: (n, dt) => { }, state: () => ({ running, score, deaths }) };
})();
