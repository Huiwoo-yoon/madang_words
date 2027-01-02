// 동물 키우기 화면: 닭장(둥지)과 강아지 마당(개집), 그릇, 등불, 똥. 몸은 bird.js와 dog.js. 동물 하나하나는 Animal이 움직인다
import * as THREE from 'three';
import { bird, egg, wash } from './bird.js?v=015fdb33';
import { dog } from './dog.js?v=015fdb33';
import { grown, level, paused, stageOf } from './pet.js?v=015fdb33';

const lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o }), R = Math.random, mix = (a, b, k) => a + (b - a) * Math.min(1, k);
const put = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const icon = (s) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }); };
const WATER = { x: 1.05, z: 1.25 }, FOOD = { x: -1.05, z: 1.25 };

const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// 동물 한 마리. home: 노는 자리 { x, z, r }. 앞에 나온(front) 아이는 가운데에서 크게, 나머지는 뒤에서 작게 논다
class Animal {
  constructor(view, s) { this.v = view; this.g = new THREE.Group(); this.key = ''; this.at = { x: 0, z: 0.1, a: 0 }; this.go = this.act = null; this.wait = 2; this.blink = 3; this.k = 1; this.build(s); const nest = (this.nest = put(this.g, new THREE.TorusGeometry(0.62, 0.22, 8, 20).rotateX(Math.PI / 2), lam(0xe8b94c), 0, 0.16, 0)); nest.visible = false; }
  // 자라거나 금이 가면 몸을 새로 만든다
  build(s) {
    const crack = s.stage ? 0 : s.ready ? 3 : Math.floor(grown(s) * 3), key = `${s.stage}/${s.kind}/${crack}`; if (key === this.key) return; const up = this.key && this.key.split('/')[0] !== String(s.stage); this.key = key; if (this.body) { this.g.remove(this.body); wash(this.body); }
    this.body = s.sp === 'dog' ? dog(s.stage, s.kind, s.sex) : s.stage ? bird(s.stage, s.kind) : egg(s.kind, crack); this.g.add(this.body); this.thin = null; if (up) this.go = this.act = null;
  }
  play(what) { // 'eat' 'drink' 'happy' 'wiggle' 'run'
    const p = { eat: FOOD, drink: WATER }[what], u = this.body.userData; this.act = { what, t: 0, len: { eat: 2.6, drink: 2.8, happy: 1.3, wiggle: 0.7, run: 3 }[what] }; if (p) { const far = u.reach ? u.reach + 0.45 : u.tall > 1.9 ? 1.1 : 0.92, side = Math.sign(this.at.x - p.x) || 1; this.go = { x: p.x + side * far, z: p.z, then: side > 0 ? -Math.PI / 2 : Math.PI / 2 }; }
  }
  // front: 돌보는 아이인가, home: 노는 자리, sit: 품고 있는 알이 있나, hug: 엄마가 품고 있는 알인가
  draw(s, dt, { front, home, sit, hug, face = null }) {
    this.build(s); const stop = paused(s) && !s.ready, move = stop ? 0 : dt, t = (this.t = (this.t ?? R() * 9) + move), at = this.at, u = this.body.userData, A = this.act, [lo] = stageOf(s).zone; this.k = mix(this.k, hug ? 0.62 : face !== null ? 0.82 : front ? 1 : 0.78, dt * 4); this.g.scale.setScalar(this.k); this.nest.visible = !s.stage && !front && !hug;
    if (this.thin !== !front) { this.thin = !front; this.body.traverse((m) => { if (m.userData.thin) m.visible = front; }); }
    if (!s.stage) { // 달걀: 다 클수록 자주 흔들린다
      const w = A ? Math.sin(A.t * 26) * 0.16 * (1 - A.t / A.len) : Math.max(0, Math.sin(t * (0.6 + grown(s)) * 2) - (s.ready ? 0.1 : 0.75)) * Math.sin(t * 24) * (s.ready ? 0.16 : 0.3); this.body.position.y = 0.78; this.body.rotation.z = w; this.body.rotation.x = w * 0.4; at.x = mix(at.x, home.x, dt * 6); at.z = mix(at.z, home.z, dt * 6); at.a = 0;
    } else {
      const sleepy = s.asleep, low = sleepy || sit, sad = !sleepy && Math.min(...['water', 'food', 'love', 'energy', 'clean', 'warm'].map((k) => level(s, k))) < 40, cold = s.temp < lo - 1 && !stop, lost = Math.hypot(at.x - home.x, at.z - home.z) > home.r + 0.35;
      if (low) this.go = { x: home.x, z: home.z, then: sit ? 0.25 : 0.35 }; else if (A?.what === 'run') { if (!this.far()) this.go = { x: home.x + (R() - 0.5) * 1.5, z: home.z + (R() - 0.5) * 1.6, then: 0 }; }
      else if (!A && (!this.go || (lost && !this.go.back)) && !s.ready && (lost || (!stop && (this.wait -= dt) <= 0))) { this.wait = 2.5 + R() * 4; const a = R() * 6.28, r = R() * home.r; this.go = { x: home.x + Math.cos(a) * r, z: home.z + Math.sin(a) * r * 0.6, then: face ?? (R() - 0.5) * 1.3, back: true }; }
      let walk = false; const step = lost && !A ? dt : move; // 차례가 바뀌면 멈춘 아이도 자리는 비켜 준다
      if (this.go) { const dx = this.go.x - at.x, dz = this.go.z - at.z, d = Math.hypot(dx, dz), v = step * (A || lost ? 2.6 : 1); if (d > 0.03) { walk = step > 0; at.x += (dx / d) * Math.min(d, v); at.z += (dz / d) * Math.min(d, v); this.turn(Math.atan2(dx, dz), step * 10); } else { this.turn(this.go.then, step * 8); if (Math.abs(diff(this.go.then, at.a)) < 0.05 && !low) this.go = null; } }
      const at_bowl = A && (A.what === 'eat' || A.what === 'drink') && !this.go, hop = walk ? Math.abs(Math.sin(t * 13)) * 0.09 : A?.what === 'happy' ? Math.abs(Math.sin(A.t * 10)) * 0.26 : 0;
      let lean = 0, nod = 0; if (at_bowl) { const k = A.t / A.len; if (A.what === 'eat') { lean = 0.62 + Math.max(0, Math.sin(A.t * 13)) * 0.22; nod = 0.45; } else { const dip = Math.sin(k * Math.PI * 4) > 0; lean = dip ? 0.75 : -0.12; nod = dip ? 0.4 : -0.55; } } else if (sad && !walk) { lean = 0.1; nod = 0.42; } else if (!walk && !low) nod = Math.sin(t * 0.9) * 0.08;
      const down = low && !this.far() ? u.leg * 0.95 : 0, k = Math.min(1, dt * 12); lean *= u.lean ?? 1; u.torso.position.y = mix(u.torso.position.y, u.up - down - Math.max(0, lean) * u.leg * 0.35, k); u.torso.rotation.x = mix(u.torso.rotation.x, lean, k); u.torso.rotation.z = (walk ? Math.sin(t * 13) * 0.09 : 0) + (cold ? Math.sin(t * 40) * 0.02 : 0); u.head.rotation.x = mix(u.head.rotation.x, nod + (sleepy ? 0.25 : 0), k); u.head.rotation.z = mix(u.head.rotation.z, A?.what === 'happy' ? Math.sin(A.t * 9) * 0.25 : !walk && !sleepy && !at_bowl ? Math.sin(t * 0.55) * 0.2 : 0, k); u.head.rotation.y = walk || at_bowl ? 0 : Math.sin(t * 0.37) * 0.3 * (sleepy ? 0 : 1);
      const breath = 1 + Math.sin(t * (sleepy ? 1.6 : 2.6)) * 0.018, glad = A?.what === 'happy' || A?.what === 'run'; u.torso.scale.set(breath, 2 - breath, breath); const flap = glad ? Math.abs(Math.sin(A.t * 18)) * 1.1 : 0.12 + Math.sin(t * 2.6) * 0.03; u.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * flap * (u.flap ?? 1))); if (u.tail) u.tail.rotation.z = sleepy ? 0 : Math.sin(t * (glad ? 22 : 7)) * (glad ? 0.7 : sad ? 0.08 : 0.35); u.legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(t * 13 + i * Math.PI) * 0.6 : 0; l.visible = !down; });
      if (!stop && (this.blink -= dt) < -0.13) this.blink = 2 + R() * 3; const closed = sleepy || A?.what === 'happy' || (this.blink < 0 && !stop); u.shut.visible = closed; u.open.visible = !closed; u.shut.children.forEach((c) => (c.rotation.z = sleepy ? Math.PI : 0)); if (sleepy && R() < dt * 0.8) this.v.spark('💤', 1, this);
      this.body.position.y = hop + (sit && down ? 0.42 : 0); if (s.ready) this.body.rotation.z = Math.sin(t * 9) * 0.05; else this.body.rotation.z = 0;
    }
    if (A && !(this.go && (A.what === 'eat' || A.what === 'drink')) && (A.t += move) > A.len) this.act = null;
    this.g.position.set(at.x, 0, at.z); this.g.rotation.y = s.stage ? at.a : 0;
  }
  far() { return this.go && Math.hypot(this.go.x - this.at.x, this.go.z - this.at.z) > 0.05; }
  turn(a, k) { this.at.a += diff(a, this.at.a) * Math.min(1, k); }
}
const CENTER = { x: 0, z: 0.1, r: 0.95 }, BACK = [[-1.55, -1.05], [1.55, -1.05], [-0.62, -1.6], [0.72, -1.65]].map(([x, z]) => ({ x, z, r: 0.22 })); // 뒤에 있는 아이들의 자리

export class View {
  constructor(canvas) {
    this.c = canvas; this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = (this.scene = new THREE.Scene()); S.background = new THREE.Color(0xbfe6f7); this.cam = new THREE.PerspectiveCamera(36, 1, 0.1, 60); this.sky = new THREE.Color();
    this.hemi = new THREE.HemisphereLight(0xfff6e6, 0xc79a68, 2); const sun = (this.sun = new THREE.DirectionalLight(0xfff0d6, 2.3)); sun.position.set(-3, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 }); sun.shadow.normalBias = 0.03; S.add(this.hemi, sun);
    this.room(S); this.all = new Map(); this.stageG = new THREE.Group(); S.add(this.stageG); this.hero = null; this.poops = new THREE.Group(); S.add(this.poops);
    this.icons = Object.fromEntries(['💗', '💤', '💧', '✨', '🎵', '💦'].map((s) => [s, icon(s)])); this.bits = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(this.icons['💗']); s.visible = false; s.renderOrder = 9; S.add(s); return { s, life: 0 }; }); this.bi = 0;
    const chip = new THREE.BoxGeometry(0.16, 0.02, 0.13); this.shells = Array.from({ length: 26 }, () => { const m = put(S, chip, lam(0xfff3dc)); m.visible = false; return { m, life: 0 }; });
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() { const w = innerWidth, h = innerHeight, tall = w < h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.position.set(0, 2.9, tall ? Math.min(15, Math.max(10.4, 5.1 / (w / h))) : 7.6); this.cam.lookAt(0, tall ? 0.25 : 0.55, 0); this.cam.updateProjectionMatrix(); }
  room(S) {
    const wood = (c) => lam(c), floor = put(S, new THREE.CylinderGeometry(3.1, 3.2, 0.3, 48), wood(0xe2b679), 0, -0.15, 0); floor.castShadow = false; const grass = put(S, new THREE.CircleGeometry(30, 40).rotateX(-Math.PI / 2), lam(0x9bd87a), 0, -0.3, 0); grass.castShadow = false;
    for (let i = -6; i <= 6; i++) { const h = 1.35 + (i % 2 ? 0.08 : 0); put(S, new THREE.BoxGeometry(0.36, h, 0.09), wood(i % 2 ? 0xf7efe2 : 0xfffaf0), i * 0.46, h / 2 - 0.1, -2.35 + Math.abs(i) * 0.05); } for (const y of [0.4, 0.95]) put(S, new THREE.BoxGeometry(6, 0.12, 0.06), wood(0xe7d8c2), 0, y, -2.28);
    for (const [x, z, s] of [[-4.6, -5, 1.5], [4.9, -5.6, 1.8], [-1.4, -8, 2], [2.4, -9, 2.3], [-7.5, -9, 2.6], [8, -9, 2.6]]) { put(S, new THREE.CylinderGeometry(0.13 * s, 0.17 * s, s, 8), wood(0x8a5a35), x, s / 2 - 0.3, z); put(S, new THREE.IcosahedronGeometry(0.75 * s, 3), lam(0x6fbf5e), x, s * 1.35, z); }
    const straw = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 5), lam(0xffffff), 520), o = new THREE.Object3D(); for (let i = 0; i < 520; i++) { const a = R() * 6.28, ring = i < 420, r = ring ? 0.92 + (R() - 0.5) * 0.34 : R() * 0.8; o.position.set(Math.cos(a) * r, ring ? 0.04 + R() * 0.26 : 0.03, Math.sin(a) * r); o.rotation.set(Math.PI / 2 + (R() - 0.5) * 0.5, 0, a + (R() - 0.5) * 0.9); if (!ring) o.rotation.z = R() * 6; o.updateMatrix(); straw.setMatrixAt(i, o.matrix); straw.setColorAt(i, new THREE.Color([0xf4d06a, 0xe8b94c, 0xffe29a, 0xd9a53c][i % 4])); } straw.castShadow = straw.receiveShadow = true; S.add(straw); this.nest = straw;
    const yard = (this.yard = new THREE.Group()); S.add(yard); const house = new THREE.Group(); house.position.set(2.05, 0, -1.95); house.rotation.y = -0.45; put(house, new THREE.BoxGeometry(1.15, 0.95, 1), wood(0xd9573f), 0, 0.47, 0); const roof = put(house, new THREE.ConeGeometry(0.98, 0.62, 4), wood(0x3f7fc4), 0, 1.24, 0); roof.rotation.y = Math.PI / 4; put(house, new THREE.CircleGeometry(0.31, 24), new THREE.MeshBasicMaterial({ color: 0x3a2018 }), 0, 0.42, 0.506); yard.add(house); // 개집
    put(yard, new THREE.CylinderGeometry(1.05, 1.12, 0.09, 36), wood(0x8ecbe8), 0, 0.03, 0.1); this.ball = put(yard, new THREE.IcosahedronGeometry(0.2, 3), lam(0xff5d5d), -1.9, 0.2, 0.35); // 방석, 공
    const bowl = (p, c) => { const g = new THREE.Group(); g.position.set(p.x, 0, p.z); put(g, new THREE.LatheGeometry([[0, 0.03], [0.34, 0.03], [0.44, 0.26], [0.39, 0.26], [0.31, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 28), new THREE.MeshPhongMaterial({ color: c, shininess: 50, side: THREE.DoubleSide })); S.add(g); return g; };
    this.water = put(bowl(WATER, 0x4aa3e0), new THREE.CircleGeometry(0.38, 28).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x7fd4ff, shininess: 120, transparent: true, opacity: 0.85 })); this.water.castShadow = false;
    const seeds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.036, 0), lam(0xffffff), 150); for (let i = 0; i < 150; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.34; o.position.set(Math.cos(a) * r, R() * 0.09 * (1 - r * 2), Math.sin(a) * r); o.rotation.set(R() * 3, R() * 3, 0); o.updateMatrix(); seeds.setMatrixAt(i, o.matrix); seeds.setColorAt(i, new THREE.Color([0xf2c14e, 0xffe08a, 0xd98e2b][i % 3])); } bowl(FOOD, 0xf07a5a).add(seeds); this.food = seeds;
    const lamp = new THREE.Group(); lamp.position.set(0, 3.25, -0.9); put(lamp, new THREE.CylinderGeometry(0.02, 0.02, 3, 6), lam(0x555555), 0, 1.6, 0); put(lamp, new THREE.CylinderGeometry(0.12, 0.5, 0.42, 24, 1, true), new THREE.MeshLambertMaterial({ color: 0xe5484d, side: THREE.DoubleSide })); this.bulb = put(lamp, new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe6a0 }), 0, -0.12, 0); this.bulb.castShadow = false; this.glow = new THREE.PointLight(0xffa040, 0, 9, 1.4); this.glow.position.y = -0.3; lamp.add(this.glow); S.add(lamp);
  }
  drawPoops(list) {
    const key = JSON.stringify(list); if (key === this.pk) return; this.pk = key; wash(this.poops); this.poops.clear(); // 귀여운 똥
    list.forEach(([x, z], i) => { const g = new THREE.Group(), m = new THREE.MeshPhongMaterial({ color: 0x9a6236, shininess: 30 }); g.position.set(x, 0, z); g.rotation.y = -x * 0.3; [[0.2, 0.07, 0.07], [0.145, 0.065, 0.17], [0.09, 0.055, 0.26]].forEach(([r, t, y]) => put(g, new THREE.TorusGeometry(r, t, 10, 20).rotateX(Math.PI / 2), m, 0, y, 0)); put(g, new THREE.SphereGeometry(0.15, 12, 8), m, 0, 0.12, 0); put(g, new THREE.ConeGeometry(0.07, 0.14, 10), m, 0, 0.35, 0); for (const e of [-0.06, 0.06]) { put(g, new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, 0.17, 0.2); put(g, new THREE.SphereGeometry(0.019, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1b1b1b }), e, 0.17, 0.232); } g.scale.setScalar(1.1); g.traverse((q) => (q.userData.poop = i)); this.poops.add(g); });
  }
  // 누른 곳에 있는 것: { poop: 번호 } | { id: 동물 } | null
  tap(x, y) { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.cam); const p = ray.intersectObjects(this.poops.children, true)[0]; if (p) return { poop: p.object.userData.poop }; let best = null; for (const [id, a] of this.all) { const q = a.g.visible && ray.intersectObject(a.body, true)[0]; if (q && (!best || q.distance < best.d)) best = { id, d: q.distance }; } return best; }
  spark(what, n = 6, who = this.hero) { if (!who) return; const y = (who.body.userData.tall ?? 1.3) * who.k; for (let i = 0; i < n; i++) { const b = this.bits[(this.bi = (this.bi + 1) % this.bits.length)]; b.s.material = this.icons[what]; b.s.position.set(who.at.x + (R() - 0.5) * 1.3, y * 0.75 + R() * 0.5, who.at.z + 0.7); b.life = 1 + R() * 0.7; b.wait = i * 0.07; b.k = 0.26 + R() * 0.16; } }
  hatch(color = 0xfff3dc) { const at = this.hero?.at; if (!at) return; for (const q of this.shells) { const a = R() * 6.28, v = 1 + R() * 2; q.m.material.color.setHex(color); q.m.position.set(at.x, 0.8, at.z); Object.assign(q, { life: 2.4, x: Math.cos(a) * v, y: 3 + R() * 2.5, z: Math.sin(a) * v }); } }
  play(what, id) { (id ? this.all.get(id) : this.hero)?.play(what); }
  // s: 앞에 나온 아이(강아지를 아직 안 데려왔으면 null), list: 같은 우리의 모두, guest: 놀러 가서 만난 친구 강아지
  draw(s, list, dt, guest = null) {
    const coop = s?.sp === 'hen', shown = guest ? [s, guest] : list, ids = new Set(shown.map((p) => p.id)); for (const [id, a] of this.all) if (!ids.has(id)) { this.stageG.remove(a.g); wash(a.g); this.all.delete(id); }
    this.nest.visible = coop; this.yard.visible = !coop; let back = 0;
    const eggOf = (p) => coop && p.stage === 3 && shown.find((e) => e.brood && e.mom === p.id), sitting = s && !s.stage && s.brood && shown.find((h) => h.id === s.mom), lead = sitting || s; // 품고 있는 알을 보면 엄마도 같이 앞에 나온다
    const homes = new Map(); for (const p of shown) if (!(p.brood && ids.has(p.mom))) homes.set(p.id, guest ? { x: p === s ? -0.95 : 0.95, z: 0.1, r: 0.25 } : p === lead ? CENTER : BACK[back++ % BACK.length]);
    for (const p of shown) {
      let a = this.all.get(p.id); const hug = p.brood && ids.has(p.mom), home = hug ? { ...homes.get(p.mom), r: 0 } : homes.get(p.id); if (!a) { a = new Animal(this, p); this.all.set(p.id, a); this.stageG.add(a.g); Object.assign(a.at, { x: home.x, z: home.z }); a.k = 0.5; }
      a.draw(p, dt, { front: !!guest || p === lead || p === s, home: p.stage ? home : { x: home.x, z: home === CENTER ? 0 : home.z }, sit: !!eggOf(p), hug, face: guest ? (p === s ? 1.1 : -1.1) : null }); if (p === s) this.hero = a;
    }
    if (!s) this.hero = null; this.drawPoops(guest ? [] : s?.poops || []); this.light(s, dt, !!guest);
    for (const b of this.bits) { if (b.life > 0 && b.wait > 0) { b.wait -= dt; b.s.visible = false; continue; } b.s.visible = (b.life -= dt) > 0; if (b.s.visible) { b.s.position.y += dt * 0.75; b.s.scale.setScalar(b.k * Math.min(1, b.life * 2.5)); } }
    for (const q of this.shells) { q.m.visible = (q.life -= dt) > 0; if (!q.m.visible) continue; q.y -= 9 * dt; q.m.position.x += q.x * dt; q.m.position.z += q.z * dt; q.m.position.y = Math.max(0.02, q.m.position.y + q.y * dt); if (q.m.position.y < 0.03) { q.x *= 0.9; q.z *= 0.9; } else { q.m.rotation.x += dt * 7; q.m.rotation.z += dt * 5; } q.m.scale.setScalar(Math.min(1, q.life)); }
    if (this.toss > 0) { this.toss -= dt; const k = 1 - this.toss / 2.4; this.ball.position.set(Math.sin(k * 12.6) * 1.3, 0.2 + Math.abs(Math.sin(k * 15)) * 0.9, 1); } else this.ball.position.set(-1.9, 0.2, 0.35);
    this.r.render(this.scene, this.cam);
  }
  light(s, dt, out) { // 등불과 하늘
    const [lo, hi] = s ? stageOf(s).zone : [0, 1], temp = s ? s.temp : 0.5, heat = THREE.MathUtils.clamp((temp - lo + 6) / (hi - lo + 12), 0, 1), dim = s?.asleep; this.glow.intensity = mix(this.glow.intensity, (3 + heat * 16) * (dim ? 0.7 : 1), dt * 3); this.bulb.material.color.setHSL(0.1 - heat * 0.05, 1, 0.55 + heat * 0.25);
    this.hemi.intensity = mix(this.hemi.intensity, 2 * (dim ? 0.42 : 1), dt * 2); this.sun.intensity = mix(this.sun.intensity, 2.3 * (dim ? 0.18 : 1), dt * 2); this.scene.background.lerp(this.sky.set(out ? 0xffe3ef : dim ? 0x2a3566 : temp < lo ? 0xb4d6f2 : temp > hi ? 0xffdcb0 : 0xbfe6f7), Math.min(1, dt * 2));
    const fill = (k) => (s?.stage ? s[k] / 100 : 1); this.water.position.y = 0.07 + 0.15 * fill('water'); this.water.scale.setScalar(0.82 + 0.14 * fill('water')); this.food.position.y = 0.05 + 0.14 * fill('food'); this.water.parent.visible = this.food.parent.visible = !out && s?.stage > 0;
  }
}
