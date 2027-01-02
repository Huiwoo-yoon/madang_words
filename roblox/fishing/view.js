// 낚시터 화면 (three.js). 사람, 낚싯대, 생선. 풍경은 scenes.js
import * as THREE from 'three';
import { character, box, brick } from '../view.js?v=015fdb33';
import { V, wave, label } from '../sea/view.js?v=015fdb33';
import { FISH, RODS, rodLevel } from './fishing.js?v=015fdb33';
import { ENV, GROUND, build, cyl, ball, boatMesh } from './scenes.js?v=015fdb33';

const FEET = 0.65, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; // 선 캐릭터의 발까지, 번쩍임을 줄일지
// 마인크래프트처럼 네모난 거대한 생선. 머리가 +x
export function bigFish(k) {
  const F = FISH[k], g = new THREE.Group(), body = new THREE.Color(F.body), belly = new THREE.Color(F.belly), stripe = new THREE.Color(F.stripe);
  const cube = (w, h, d, c, x, y, z) => { const m = box(w, h, d, 0xffffff, x, y, z); m.material.color.copy(c); g.add(m); return m; };
  const tall = [0.5, 0.9, 1.4, 1.8, 2, 2, 1.7, 1.2];
  tall.forEach((h, i) => { for (let j = -2; j < 2; j++) cube(0.6, h / 2, 0.45 + h * 0.3, (F.stripe !== undefined && j >= 0 && i % 3 === 1 ? stripe : j < 0 ? belly : body).clone().multiplyScalar(0.78 + 0.3 * (((i * 7 + j * 5 + 40) * 13) % 10) / 10), i * 0.6 - 2.1, (j + 0.5) * (h / 2), 0); });
  const fin = body.clone().multiplyScalar(0.6), tail = new THREE.Group(); g.add(tail); tail.position.x = -2.4;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const m = cube(0.5, 0.5, 0.2, fin, -0.25 - i * 0.4, s * (0.3 + i * 0.4), 0); tail.add(m); }
  for (let i = 0; i < 4; i++) cube(0.6, 0.55, 0.16, fin, i * 0.6 - 0.9, 2.1 - Math.abs(i - 1.5) * 0.15, 0);
  for (const z of [-1, 1]) { cube(0.42, 0.42, 0.1, new THREE.Color(0xffffff), 1.6, 0.45, z * 0.5); cube(0.24, 0.24, 0.12, new THREE.Color(0x111111), 1.68, 0.45, z * 0.54); cube(0.7, 0.4, 0.12, fin, 0.1, -0.5, z * 0.62).rotation.z = 0.5; }
  for (let i = 0; i < (F.nose || 0); i++) cube(0.5, 0.34 - i * 0.05, 0.34 - i * 0.05, new THREE.Color(0xfff2d0), 2.7 + i * 0.45, 0.1, 0);
  if (F.fin) for (let i = 0; i < 3; i++) cube(1.1 - i * 0.3, 0.5, 0.18, fin, -0.1 - i * 0.2, 2.5 + i * 0.45, 0);
  if (F.glow) g.traverse((m) => { if (m.isMesh) m.material.emissive.copy(m.material.color).multiplyScalar(0.45); });
  cube(0.3, 0.3, 0.6, fin, 2.4, -0.15, 0); g.userData.tail = tail; g.userData.size = [F.size || 1, F.long || 1]; return g;
}
// 낚싯대 모양을 g에 채운다
function fillRod(g, n) { const R = RODS[rodLevel(n)]; g.clear(); g.add(cyl(0.05, 0.09, 4, R.color, 0, 2, 0, 6)); if (rodLevel(n)) g.add(cyl(0.16, 0.16, 0.5, 0x2b3b4d, 0, 0.5, 0), ball(0.12, R.color, 0, 4, 0)); if (R.glow) { for (let i = 0; i < 4; i++) g.add(ball(0.13, n >= RODS.length - 1 ? [0xff5a5f, 0xffd84a, 0x5fe08a, 0x59b0ff][i] : R.color, 0, 1.2 + i * 0.75, 0)); g.traverse((m) => { if (m.isMesh) m.material.emissive.copy(m.material.color).multiplyScalar(0.6); }); } }
const SHIPS = [0x3f8fd6, 0x3fae5a, 0xffa31a, 0xa35be0, 0xff7fb6]; // 친구 보트 색
export class View {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = (this.scene = new THREE.Scene()); S.background = new THREE.Color(); S.fog = new THREE.Fog(0, 1, 2); this.cam = new THREE.PerspectiveCamera(60, 1, 0.1, 320);
    this.hemi = new THREE.HemisphereLight(); const sun = (this.sun = new THREE.DirectionalLight()); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 130 }); sun.shadow.normalBias = 0.05; S.add(this.hemi, sun, sun.target);
    const water = (this.water = new THREE.Mesh(new THREE.CircleGeometry(420, 64), new THREE.MeshLambertMaterial({ map: wave }))); water.rotation.x = -Math.PI / 2; water.receiveShadow = true; S.add(water); this.flash = 0; this.bob0 = 0;
    this.shadows = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0x0b4a5a, transparent: true, opacity: 0.35, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(1.5 + (i % 3) * 0.5, 0.5 + (i % 3) * 0.15, 1); const g = new THREE.Group(); g.add(m); S.add(g); return g; }); // 물속의 생선 그림자
    // 낚싯대, 찌, 줄
    this.man = new THREE.Group(); this.rod = new THREE.Group(); this.rod.position.set(0.8, 1.1, 0.74); this.rod.rotation.z = -0.9; S.add(this.man);
    this.bob = new THREE.Group(); this.bob.add(ball(0.3, 0xe5484d, 0, 0.1, 0), ball(0.24, 0xffffff, 0, 0.32, 0)); this.line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x222222 })); this.line.frustumCulled = false; S.add(this.bob, this.line); this.fish = null; this.shake = 0;
    this.drops = Array.from({ length: 90 }, () => { const m = box(0.3, 0.3, 0.3, 0xffffff, 0, 0, 0); m.castShadow = false; m.visible = false; S.add(m); return { m, life: 0 }; }); this.di = 0; this.pals = new Map();
    addEventListener('resize', () => this.resize()); this.resize();
  }
  // 낚시하는 곳을 바꾼다. 앞의 풍경은 치운다
  setPlace(lake) {
    if (this.world) { this.scene.remove(this.world); this.world.traverse((m) => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); }); }
    const E = (this.env = ENV[lake.place.id]); this.scene.background.setHex(E.sky); this.scene.fog.color.setHex(E.sky); [this.scene.fog.near, this.scene.fog.far] = E.fog; this.water.material.color.setHex(E.water);
    this.hemi.color.setHex(E.hemi[0]); this.hemi.groundColor.setHex(E.hemi[1]); this.hemi.intensity = E.hemi[2]; this.sun.color.setHex(E.sun[0]); this.sun.intensity = E.sun[1]; this.flash = 0;
    this.world = new THREE.Group(); this.tick = build[lake.place.id](this.world, lake);
    lake.steps.forEach((s, i) => { const top = i === lake.steps.length - 1; this.world.add(brick(s.r * 2, 0.6, s.r * 2, top ? 0xffc21a : [0xe5484d, 0xffa31a, 0x3fae5a, 0x3f8fd6, 0xa35be0][i % 5], s.x, GROUND + s.h - 0.3, s.z)); if (top) { const l = label('⭐ 최고 낚시 자리', '#a86a00', 512); l.position.set(s.x, GROUND + s.h + 5, s.z); this.world.add(l); } });
    this.rings = lake.rings.map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(3, 0.3, 8, 28), new THREE.MeshLambertMaterial({ color: 0xffd84a, emissive: 0x8a6a00 })); this.world.add(m); return m; }); this.scene.add(this.world);
  }
  setRod(n) { fillRod(this.rod, n); }
  // 같은 곳에 있는 친구들. 몸, 낚싯대, 찌와 줄, 잡고 있는 생선, 보트
  drawPals(all, t, dt, ride) {
    for (const [id, o] of this.pals) if (!all.has(id)) { this.scene.remove(o.g, o.bob, o.line); o.g.traverse((m) => m.geometry?.dispose()); this.pals.delete(id); if (o.fish) this.scene.remove(o.fish); }
    for (const q of all.values()) {
      let o = this.pals.get(q.id); const key = JSON.stringify([q.char, q.look, q.rod, ride]);
      if (!o) { o = { g: new THREE.Group(), bob: this.bob.clone(), line: new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0)]), this.line.material) }; o.line.frustumCulled = false; this.pals.set(q.id, o); this.scene.add(o.g, o.bob, o.line); }
      if (o.key !== key) { o.key = key; o.g.clear(); o.man = new THREE.Group(); o.body = character(q.char, q.look); o.rod = new THREE.Group(); o.rod.position.copy(this.rod.position); o.rod.rotation.copy(this.rod.rotation); fillRod(o.rod, q.rod); o.man.add(o.body, o.rod); o.man.position.y = GROUND + FEET; o.g.add(o.man); o.ship = ride ? boatMesh(0xffffff, SHIPS[[...q.id].reduce((s, c) => s + c.charCodeAt(0), 0) % SHIPS.length]) : null; if (o.ship) o.g.add(o.ship); }
      o.g.position.set(q.x, q.y + (ride ? Math.sin(t * 1.6 + q.x * 0.1) * 0.12 : 0), q.z); o.man.rotation.y = -q.a; if (o.ship) o.ship.rotation.y = -q.h;
      o.body.userData.legs.forEach((l, i) => (l.rotation.z = Math.PI / 2 + (q.air ? (i ? -0.5 : 0.5) : q.v > 0.5 && !ride ? Math.sin(t * 11 + i * Math.PI) * 0.6 : 0)));
      const f = q.fish, fight = f?.st === 'fight', hook = !!f && !fight; o.bob.visible = hook; o.line.visible = !!f;
      if (f) { const y = fight ? 2.2 + Math.sin(t * 5) * 0.4 : f.st === 'bite' ? -0.3 + Math.sin(t * 26) * 0.25 : Math.sin(t * 3) * 0.08; o.bob.position.set(f.x, y, f.z); o.g.updateMatrixWorld(true); const tip = o.rod.localToWorld(V(0, 4, 0)), a = o.line.geometry.attributes.position; a.setXYZ(0, tip.x, tip.y, tip.z); a.setXYZ(1, f.x, y + 0.3, f.z); a.needsUpdate = true;
        if (fight) { if (!o.fish || o.kind !== f.kind) { if (o.fish) this.scene.remove(o.fish); o.fish = bigFish(f.kind); o.kind = f.kind; this.scene.add(o.fish); } const z = o.fish.userData.size; o.fish.scale.setScalar(0.6 * z[0]); o.fish.scale.x *= z[1]; o.fish.position.set(f.x, y, f.z); o.fish.rotation.set(0, Math.atan2(f.z - q.z, q.x - f.x), 0.35 + Math.sin(t * 7) * 0.15); o.fish.userData.tail.rotation.y = Math.sin(t * 16) * 0.6; } }
      if (!fight && o.fish) { this.scene.remove(o.fish); o.fish = null; }
    }
  }
  resize() { this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.fov = innerWidth < innerHeight ? 76 : 60; this.cam.updateProjectionMatrix(); }
  setMan(id, look) { this.man.clear(); this.body = character(id, look); this.man.add(this.body, this.rod); }
  burst(x, y, z, color, n = 14, v = 6) { for (let i = 0; i < n; i++) { const d = this.drops[(this.di = (this.di + 1) % this.drops.length)], a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.6); Object.assign(d, { life: 0.5 + Math.random() * 0.4, vx: Math.cos(a) * q, vy: 2 + Math.random() * v, vz: Math.sin(a) * q }); d.m.position.set(x, y, z); d.m.material.color.setHex(color); } }
  draw(lake, dt, pals) {
    const p = lake.me, t = lake.t, f = p.fish, E = this.env, ride = lake.place.speed; wave.offset.set(t * E.flow[0], t * E.flow[1]); this.bob0 = ride ? Math.sin(t * 1.6) * 0.12 : 0; this.sun.position.set(p.x * !!ride + 30, 38, p.z * !!ride - 26); this.sun.target.position.set(ride ? p.x : 10, 0, ride ? p.z : 0);
    this.man.position.set(p.x, GROUND + FEET + this.bob0 + p.y, p.z); this.man.rotation.y = -p.a; this.body.userData.legs.forEach((l, i) => (l.rotation.z = Math.PI / 2 + (p.air ? (i ? -0.5 : 0.5) : p.v > 0.5 && !ride ? Math.sin(t * 11 + i * Math.PI) * 0.6 : 0)));
    this.shadows.forEach((g, i) => { const a = t * (0.12 + i * 0.013) * (i % 2 ? 1 : -1) + i * 2.1, s = E.shoal || [p.x, p.z, 9], r = s[2] * (1 + (i % 4) * (lake.place.flow ? 0.12 : 0.38)); g.position.set(s[0] + Math.cos(a) * r, 0.05, s[1] + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.visible = lake.place.water(g.position.x, g.position.z); });
    this.cam.position.set(0, 0, 0); const tall = innerWidth < innerHeight, D = tall ? 10 : 8, d = V(Math.cos(p.a) * Math.cos(p.p), Math.sin(p.p), Math.sin(p.a) * Math.cos(p.p)), side = 2.2; // 찌가 몸에 가리지 않게 오른쪽 어깨너머로
    this.cam.position.set(p.x - Math.sin(p.a) * side, GROUND + 3.9 + (this.camY = this.camY === undefined ? p.y : this.camY + (p.y - this.camY) * Math.min(1, dt * 9)), p.z + Math.cos(p.a) * side).addScaledVector(d, -D); this.cam.position.y = Math.max(1.6, this.cam.position.y);
    if (this.shake > 0) { this.shake -= dt; this.cam.position.x += (Math.random() - 0.5) * this.shake; this.cam.position.y += (Math.random() - 0.5) * this.shake; } this.cam.lookAt(this.cam.position.clone().add(d));
    this.bob.visible = this.line.visible = !!f && f.st !== 'fight';
    if (this.bob.visible) {
      const bite = f.st === 'bite', dip = bite ? -0.35 + Math.sin(t * 26) * 0.25 : Math.sin(t * 3) * 0.08; this.bob.position.set(f.x, dip, f.z); if (bite && Math.random() < dt * 14) this.burst(f.x, 0.2, f.z, 0xffffff, 2, 2);
      this.man.updateMatrixWorld(true); const tip = this.rod.localToWorld(V(0, 4, 0)), a = this.line.geometry.attributes.position; a.setXYZ(0, tip.x, tip.y, tip.z); a.setXYZ(1, f.x, dip + 0.3, f.z); a.needsUpdate = true;
    }
    if (f?.st === 'fight') { // 거대한 생선은 눈앞에 크게
      if (!this.fish) { this.fish = bigFish(f.kind); this.fish.userData.t = 0; this.scene.add(this.fish); }
      const F = this.fish, k = Math.min(1, (F.userData.t += dt) / 0.45), hit = f.shake, c = this.cam.position.clone().addScaledVector(d, 8.5);
      F.position.set(c.x + (Math.random() - 0.5) * hit * 0.5, -3 + (c.y + 3.2) * k + Math.sin(k * 3.14) * 2 + Math.sin(t * 5) * 0.25, c.z + (Math.random() - 0.5) * hit * 0.5);
      F.rotation.set(0, -p.a - Math.PI / 2 + Math.sin(t * 2.2) * 0.2, 0.35 + Math.sin(t * 7) * 0.12 + hit * 0.25); F.scale.setScalar(1.5 * F.userData.size[0] * (1 - hit * 0.08)); F.scale.x *= F.userData.size[1]; F.userData.tail.rotation.y = Math.sin(t * 16) * 0.6;
    } else if (this.fish) { this.scene.remove(this.fish); this.fish = null; }
    for (const q of this.drops) { q.m.visible = (q.life -= dt) > 0; if (!q.m.visible) continue; q.vy -= 14 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt; }
    this.rings.forEach((m, i) => { const r = lake.rings[i]; m.position.set(r.x, 3.4 + Math.sin(t * 2 + i) * 0.2, r.z); m.rotation.y = t * 0.8 + i; });
    this.drawPals(pals, t, dt, !!ride);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.6);
    this.tick?.(t, dt, lake, this); if (lake.place.storm) this.hemi.intensity = E.hemi[2] + (calm ? 0 : this.flash * 1.6);
    this.r.render(this.scene, this.cam);
  }
}
