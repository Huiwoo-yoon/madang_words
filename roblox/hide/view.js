// 숨바꼭질 화면 (three.js). 사람, 카메라, X-ray, 힌트 빛기둥. 맵의 모양은 scenes.js
import * as THREE from 'three';
import { character, CHARS } from '../view.js?v=6e85b92e';
import { V, tex, label } from '../sea/view.js?v=6e85b92e';
import { LOOK, DRESS, Batch, buildWorld } from './scenes.js?v=6e85b92e';
import { hit } from './hide.js?v=6e85b92e';

const SIZE = 0.72, FEET = 0.47, IDS = Object.keys(CHARS), pick = (n) => Math.floor(Math.random() * n), basic = (color, o) => new THREE.MeshBasicMaterial({ color, transparent: true, fog: false, ...o });
export const studs = tex(128, (g) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, 128, 128); for (const x of [32, 96]) for (const y of [32, 96]) { g.fillStyle = '#d2d2d2'; g.beginPath(); g.arc(x + 2, y + 3, 17, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); } }); // 로블록스 바닥
export const wash = (o) => o.traverse((m) => { if (m.isInstancedMesh) m.dispose(); m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); });
export const stride = (body, t, on, air) => body.userData.legs.forEach((l, i) => (l.rotation.z = Math.PI / 2 + (air ? (i ? -0.5 : 0.5) : on ? Math.sin(t * 11 + i * Math.PI) * 0.6 : 0)));

export class View {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = (this.scene = new THREE.Scene()); S.background = new THREE.Color(); S.fog = new THREE.Fog(0, 1, 2); this.cam = new THREE.PerspectiveCamera(62, 1, 0.1, 260);
    this.hemi = new THREE.HemisphereLight(); const sun = (this.sun = new THREE.DirectionalLight()); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 110 }); sun.shadow.normalBias = 0.05; S.add(this.hemi, sun, sun.target);
    studs.repeat.set(140, 140); this.floor = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), new THREE.MeshLambertMaterial({ map: studs })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; S.add(this.floor);
    this.man = new THREE.Group(); this.people = new THREE.Group(); S.add(this.man, this.people); this.cast = []; this.pals = []; this.coins = [];
    this.pillar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 40, 32, 1, true), basic(0xffe14d, { opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, depthTest: false })); this.pillar.position.y = 20; this.pillar.renderOrder = 8; this.ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), basic(0xff8a1f, { depthTest: false, side: THREE.DoubleSide })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.05; this.ring.renderOrder = 9; this.hint = new THREE.Group(); this.hint.add(this.pillar, this.ring); S.add(this.hint);
    this.steps = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14), basic(0xffe14d, { opacity: 0.95 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; m.visible = false; S.add(m); return m; });
    const cube = new THREE.BoxGeometry(0.24, 0.24, 0.24); this.bits = Array.from({ length: 90 }, () => { const m = new THREE.Mesh(cube, new THREE.MeshLambertMaterial()); m.visible = false; S.add(m); return { m, life: 0 }; }); this.bi = 0; this.camY = 0;
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() { this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.fov = innerWidth < innerHeight ? 76 : 62; this.cam.updateProjectionMatrix(); }
  // 내 캐릭터. 변장을 입으면 다리만 남기고 그 모양을 뒤집어쓴다
  setMan(id, look, wear) {
    wash(this.man); this.man.clear(); this.body = character(id, look); this.man.add(this.body); if (!wear) return;
    this.body.children.forEach((c) => (c.visible = this.body.userData.legs.includes(c))); const b = new Batch(); b.prop(DRESS[wear], 0, 0); for (const x of [-0.3, 0.3]) { b.add('o', 0.44, 0.52, 0.3, 0xffffff, x, 1.45, 1); b.add('o', 0.22, 0.28, 0.2, 0x1b1b1b, x, 1.45, 1.13); }
    const g = b.build(); g.rotation.y = Math.PI / 2; g.position.y = 0.1; g.scale.setScalar(1.05); this.man.add(g);
  }
  // 새 판: 맵이 바뀌었으면 맵을 새로 짓고, 숨는 사람과 친구를 새로 만든다
  setGame(game) {
    const map = game.map, L = LOOK[map.theme]; this.camY = 0;
    if (this.map !== map) {
      this.map = map; if (this.world) { this.scene.remove(this.world); wash(this.world); } this.world = buildWorld(map); this.scene.add(this.world);
      this.scene.background.setHex(L.sky); this.scene.fog.color.setHex(L.sky); [this.scene.fog.near, this.scene.fog.far] = L.dark ? [24, 95] : [45, 150]; this.floor.material.color.setHex(L.ground); this.hemi.color.setHex(L.hemi[0]); this.hemi.groundColor.setHex(L.hemi[1]); this.hemi.intensity = L.hemi[2]; this.sun.color.setHex(L.sun[0]); this.sun.intensity = L.sun[1];
    }
    wash(this.people); this.people.clear();
    const person = (this.person = (look) => { const g = new THREE.Group(), body = character(IDS[pick(4)], look); g.add(body); g.scale.setScalar(SIZE); this.people.add(g); return { g, body }; }), say = (o, s, c) => { const l = label(s, c, 256); l.scale.set(2.6, 1, 1); l.position.y = 2.9; l.visible = false; o.g.add(l); return l; };
    const sneak = game.mode === 'sneak'; this.cast = game.hiders.map(() => { // 숨는 사람: 저마다 다른 차림. ghost는 X-ray로 보이는 모습
      const o = person([pick(8), pick(4), pick(8), pick(8)]), mat = basic(0x39ff9c, { opacity: 0.8, depthTest: false }); o.laugh = say(o, '킥킥!', '#a3245f'); o.found = say(o, '찾았다!', '#1f7a50'); o.flee = sneak ? say(o, '거기 서!', '#c0262d') : say(o, '으악!', '#1271bd'); o.ghost = new THREE.Group();
      for (const [geo, y] of [[new THREE.SphereGeometry(0.52, 16, 12), 1.76], [new THREE.BoxGeometry(0.6, 1.1, 1.7), 0.75], [new THREE.BoxGeometry(0.4, 0.9, 1), -0.1]]) { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = 10; o.ghost.add(m); } o.g.add(o.ghost); return o;
    });
    this.pals = []; this.coins = []; this.sync(game);
  }
  // 판 중간에 늘어난 친구(로봇)와 코인까지 그림을 맞춘다
  sync(game) {
    for (let i = this.pals.length; i < game.friends.length; i++) { const f = game.friends[i], o = this.person([1, 2, 1 + (i % 6), 5]); if (f.robot) this.robot(o); this.pals.push(o); }
    const have = new Set(this.coins.map((m) => m.userData.c)), more = game.coins.filter((c) => !have.has(c)); if (!more.length) return; const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18), mat = new THREE.MeshLambertMaterial({ color: 0xffc21a, emissive: 0x7a5200 }); this.coins.push(...more.map((c) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = Math.PI / 2; m.position.set(c.x, 1, c.z); m.userData.c = c; this.people.add(m); return m; }));
  }
  robot(o) {
    o.body.children.forEach((c) => (c.visible = o.body.userData.legs.includes(c)));
    for (const [w, h, d, color, y, x = 0, z = 0] of [[0.8, 0.95, 1.1, 0x8fa3b5, 0.75], [0.75, 0.75, 0.95, 0xc3d0da, 1.7], [0.1, 0.25, 0.7, 0x17203a, 1.75, 0.36], [0.06, 0.14, 0.16, 0x39ff9c, 1.75, 0.41, 0.18], [0.06, 0.14, 0.16, 0x39ff9c, 1.75, 0.41, -0.18], [0.1, 0.4, 0.1, 0x5c7080, 2.2], [0.24, 0.24, 0.24, 0xe5484d, 2.45], [0.06, 0.3, 0.4, 0xffd84a, 0.85, 0.4]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = true; o.g.add(m); }
  }
  burst(x, y, z, n = 26, color) { for (let i = 0; i < n; i++) { const d = this.bits[(this.bi = (this.bi + 1) % this.bits.length)], a = Math.random() * 6.28, q = 2 + Math.random() * 4; Object.assign(d, { life: 0.6 + Math.random() * 0.6, x: Math.cos(a) * q, y: 4 + Math.random() * 5, z: Math.sin(a) * q }); d.m.position.set(x, y, z); d.m.material.color.setHex(color ?? [0xe5484d, 0xffd84a, 0x3f8fd6, 0x3fae5a, 0xa35be0][i % 5]); } }
  draw(game, dt, idle) {
    const p = game.me, t = game.t, a = idle ? t * 0.12 : p.a, pitch = idle ? -0.45 : p.p; this.sun.position.set(p.x + 16, 40, p.z + 22); this.sun.target.position.set(p.x, 0, p.z);
    this.man.position.set(p.x, p.y + FEET, p.z); this.man.rotation.y = -p.a; this.man.scale.setScalar(SIZE); stride(this.body, t, p.v > 0.5, p.air);
    // 어깨너머 카메라. 벽에 가리면 앞으로 당긴다
    this.camY += (p.y - this.camY) * Math.min(1, dt * 10); const d = V(Math.cos(a) * Math.cos(pitch), Math.sin(pitch), Math.sin(a) * Math.cos(pitch)), eye = V(p.x, this.camY + 2.3, p.z), back = eye.clone().addScaledVector(d, idle ? -20 : innerWidth < innerHeight ? -7.5 : -6), k = idle ? 1 : Math.min(1, ...this.map.solids.map((s) => hit({ ...s, hx: s.hx + 0.25, hz: s.hz + 0.25, h: s.h + 0.3 }, eye, back)));
    this.cam.position.lerpVectors(eye, back, Math.max(0.12, k)); this.cam.position.y = Math.max(0.35, this.cam.position.y); this.cam.lookAt(this.cam.position.clone().add(d)); this.man.visible = k > 0.24;
    this.cast.forEach((o, i) => {
      const h = game.hiders[i], f = h.found, near = Math.hypot(h.x - p.x, h.z - p.z), wig = h.laugh > 0 && !f; o.g.visible = (!game.count || game.mode === 'sneak') && f < 1.9 && (!idle || !!f); if (!o.g.visible) return;
      o.g.position.set(h.x, FEET * (f ? 1 : 0.9) + (f ? Math.abs(Math.sin(f * 7)) * 1.3 : 0) + (wig ? Math.abs(Math.sin(t * 18)) * 0.12 : 0) + (game.fx.music && !f ? Math.abs(Math.sin(t * 5 + i)) * 2.2 : 0), h.z); o.g.rotation.y = f ? -Math.atan2(p.z - h.z, p.x - h.x) : -h.a + (h.v ? 0 : Math.sin(t * 1.3 + i) * 0.25) + (wig ? Math.sin(t * 30) * 0.12 : 0); o.g.scale.setScalar(SIZE * (f > 1.5 ? Math.max(0.01, 1 - (f - 1.5) / 0.4) : f ? 1.1 : 0.92)); stride(o.body, t, h.v > 0, f > 0);
      o.laugh.visible = wig; o.flee.visible = !f && (game.mode === 'sneak' ? h.chase > 0 && !wig : h.v > 0 && h.v === game.ai.speed); o.found.visible = f > 0; o.ghost.visible = !f && ((game.xray > 0 && near < game.P.xfar) || game.fx.megax > 0); o.body.visible = near < 60;
    });
    this.pals.forEach((o, i) => { const f = game.friends[i]; o.g.position.set(f.x, FEET, f.z); o.g.rotation.y = -f.a + (f.v ? 0 : Math.sin(t * 5 + i) * 0.6); stride(o.body, t, f.v > 0); });
    for (const m of this.coins) { m.visible = game.coins.includes(m.userData.c); m.position.x = m.userData.c.x; m.position.z = m.userData.c.z; m.rotation.z = t * 3; }
    this.steps.forEach((m, i) => { const s = game.trail[i]; m.visible = !!s; if (s) { m.position.x = s.x; m.position.z = s.z; m.scale.setScalar(1 + Math.sin(t * 8 - i * 0.8) * 0.3); } });
    this.hint.visible = !!game.hint && !idle; if (game.hint) { this.hint.position.set(game.hint.x, 0, game.hint.z); this.hint.scale.set(game.hint.r, 1, game.hint.r); this.pillar.material.opacity = Math.hypot(game.hint.x - p.x, game.hint.z - p.z) < game.hint.r + 5 ? 0.06 : 0.24 + Math.sin(t * 5) * 0.07; /* 가까이 가면 화면을 가리지 않게 */ }
    for (const q of this.bits) { q.m.visible = (q.life -= dt) > 0; if (!q.m.visible) continue; q.y -= 16 * dt; q.m.position.x += q.x * dt; q.m.position.y += q.y * dt; q.m.position.z += q.z * dt; q.m.rotation.x += dt * 8; }
    this.r.render(this.scene, this.cam);
  }
}
