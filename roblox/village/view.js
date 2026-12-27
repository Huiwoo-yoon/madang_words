// 블록 마을 화면 (three.js). 땅과 문의 자리는 town.js, 나무와 집 모양은 숨바꼭질의 것을 같이 쓴다
import * as THREE from 'three';
import { character } from '../view.js?v=8ed3c77f';
import { V, wave } from '../sea/view.js?v=8ed3c77f';
import { LOOK, Batch, house } from '../hide/scenes.js?v=8ed3c77f';
import { studs, wash, stride } from '../hide/view.js?v=8ed3c77f';
import { Crowd } from './crowd.js?v=8ed3c77f';
import { Pen, bubble } from './pen.js?v=8ed3c77f';
import { hit } from '../hide/hide.js?v=8ed3c77f';

const SIZE = 0.72, FEET = 0.47, WOOD = 0x9a6a3c, W = 0xffffff, K = 0x2b2d33, TOY = [0xe5484d, 0x3f8fd6, 0xffb21a, 0x3fae5a, 0xa35be0, 0xff7fb6];
// 간판: 그림과 이름을 그린 판. 긴 이름은 두 줄로 나눈다
export function board(emoji, name, w, h, bg, ink = '#17324d') {
  const c = document.createElement('canvas'), g = c.getContext('2d'), H = 256, X = (c.width = Math.round((H * w) / h)); c.height = H; g.fillStyle = bg; g.fillRect(0, 0, X, H); g.strokeStyle = ink; g.lineWidth = 10; g.strokeRect(5, 5, X - 10, H - 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
  const wide = w / h > 3, room = wide ? X - 190 : X - 36; let px = wide ? 104 : 62, lines = [name]; g.font = `${px}px Jua, sans-serif`;
  if (!wide && g.measureText(name).width > room && name.includes(' ')) { const q = name.split(' '), cut = q.map((_, i) => [q.slice(0, i).join(' '), q.slice(i).join(' ')]).slice(1).sort((a, b) => Math.max(...a.map((s) => s.length)) - Math.max(...b.map((s) => s.length)))[0]; lines = cut; }
  while (px > 30 && lines.some((s) => g.measureText(s).width > room)) g.font = `${(px -= 4)}px Jua, sans-serif`;
  if (wide) { g.fillText(name, X / 2 + 60, H / 2 + 4); const half = g.measureText(name).width / 2; g.font = '110px sans-serif'; g.fillText(emoji, X / 2 - half - 20, H / 2 + 6); }
  else { lines.forEach((s, i) => g.fillText(s, X / 2, 200 + (i - (lines.length - 1) / 2) * (px + 2))); g.font = `${lines.length > 1 ? 88 : 104}px sans-serif`; g.fillText(emoji, X / 2, lines.length > 1 ? 76 : 88); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
// 건물 모양. 앞이 +z, 가운데 바닥이 원점 (모양 적는 법은 hide/scenes.js)
const SHAPE = {
  game: (c) => [['b', 6, 5, 2.6, c, 0, 2.5, -0.1], ['b', 6.4, 0.4, 3.2, W, 0, 5.2, 0], ['b', 2.5, 2.75, 0.2, W, 0, 1.38, 1.22], ['b', 2.1, 2.5, 0.2, K, 0, 1.25, 1.28], ['o', 0.22, 0.22, 0.22, 0xffd84a, 0.75, 1.2, 1.42], ...[-2.4, -1.2, 0, 1.2, 2.4].map((x) => ['s', 1.3, 1.6, 1.3, W, x, 5.5, 0])],
  home: () => house(0xfff2d8, 0xe5484d).map(([k, w, h, d, c, x, y, z]) => [k, w * 1.5, h * 1.5, d * 1.5, c, x * 1.5, y * 1.5, z * 1.5]),
  pal: (c) => house(0xfff2d8, c).map(([k, w, h, d, q, x, y, z]) => [k, w * 1.5, h * 1.5, d * 1.5, q, x * 1.5, y * 1.5, z * 1.5]),
  post: () => [...house(0xffe3dc, 0xc8372d).map(([k, w, h, d, c, x, y, z]) => [k, w * 1.2, h * 1.2, d * 1.2, c, x * 1.2, y * 1.2, z * 1.2]), ['c', 1, 1.7, 1, 0xd62f35, 2.6, 0.85, 4.2], ['o', 1, 0.8, 1, 0xd62f35, 2.6, 1.7, 4.2], ['b', 0.6, 0.12, 0.1, K, 2.6, 1.35, 4.68]],
  pen: () => [...[-5, -2.5, 0, 2.5, 5].flatMap((x) => [['b', 0.35, 1.5, 0.35, W, x, 0.75, -4.3], ...(x ? [['b', 0.35, 1.5, 0.35, W, x, 0.75, 4.3]] : [])]), ...[-2, 0, 2].flatMap((z) => [-5, 5].map((x) => ['b', 0.35, 1.5, 0.35, W, x, 0.75, z])), ...[0.5, 1.1].flatMap((y) => [['b', 10, 0.22, 0.16, W, 0, y, -4.3], ['b', 0.16, 0.22, 8.6, W, -5, y, 0], ['b', 0.16, 0.22, 8.6, W, 5, y, 0], ['b', 3.4, 0.22, 0.16, W, -3.3, y, 4.3], ['b', 3.4, 0.22, 0.16, W, 3.3, y, 4.3]]), ['b', 9.6, 0.08, 8.2, 0xe3c47a, 0, 0.04, 0],
    ['b', 3.6, 2.4, 2.8, 0xf0a04b, -2, 1.5, -2], ['p', 4.4, 1.6, 3.6, 0xc8372d, -2, 3.5, -2], ['b', 1.1, 1.3, 0.1, K, -2, 1.2, -0.57], ['b', 1.3, 0.12, 1.6, WOOD, -2, 0.35, 0.1], ['c', 1.4, 0.35, 1.4, 0x3f8fd6, 2.6, 0.22, 1], ['b', 0.3, 4.4, 0.3, WOOD, -2.6, 2.2, 4.3], ['b', 0.3, 4.4, 0.3, WOOD, 2.6, 2.2, 4.3]],
  board: () => [['b', 8, 3.2, 0.4, WOOD, 0, 2.3, 0], ['b', 7.4, 2.7, 0.1, 0xe9c98f, 0, 2.3, 0.24], ['b', 0.5, 4.4, 0.6, 0x7a4d2b, -3.8, 2.2, 0], ['b', 0.5, 4.4, 0.6, 0x7a4d2b, 3.8, 2.2, 0], ['b', 9, 0.4, 1.8, 0xc8372d, 0, 4.4, 0]],
  dock: () => [['b', 0.6, 4.4, 0.6, WOOD, -3.2, 2.2, 0], ['b', 0.6, 4.4, 0.6, WOOD, 3.2, 2.2, 0], ['b', 7.4, 0.5, 0.8, 0x7a4d2b, 0, 4.4, 0], ...Array.from({ length: 12 }, (_, i) => ['b', 5, 0.25, 0.9, i % 2 ? WOOD : 0xb07a48, 0, 0.12, -1 - i]), ['b', 2.4, 0.9, 5, 0xe5484d, 4.6, 0.25, -8], ['b', 1.8, 0.3, 4.2, 0xf4e6cf, 4.6, 0.65, -8]],
  gate: () => [['b', 1.4, 6, 1.2, 0x3a2b5c, -2.8, 3, 0], ['b', 1.4, 6, 1.2, 0x3a2b5c, 2.8, 3, 0], ['b', 7, 1.3, 1.2, 0x3a2b5c, 0, 5.4, 0], ['b', 7, 0.3, 1.2, 0x3a2b5c, 0, 0.15, 0], ['b', 4.2, 4.6, 0.3, 0xa35be0, 0, 2.5, 0], ...[[-1.2, 1.4], [0.9, 2.2], [-0.4, 3.4], [1.3, 3.9]].map(([x, y]) => ['b', 0.45, 0.45, 0.4, 0xe0b8ff, x, y, 0])],
};
const SIGN = { game: [4.6, 2, 3.95, 1.24], home: [4.6, 1.2, 4.7, 4.75], pal: [4.6, 1.2, 4.7, 4.75], pen: [5.6, 1.4, 4.2, 4.5], post: [4.2, 1.2, 3.75, 3.72], dock: [5.6, 1.5, 3.4, 0.35], gate: [5.6, 1.1, 5.4, 0.64] }; // 간판 너비, 높이, 놓는 높이, 앞으로

export class View {
  constructor(canvas, town) {
    this.town = town; const { land: L, hall } = town, S = (this.scene = new THREE.Scene()), P = LOOK.play, X = (L.x0 + L.x1) / 2, Z = (L.z0 + L.z1) / 2, far = L.x1 - L.x0 + 240, long = L.z1 - L.z0 + 240;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; S.background = new THREE.Color(P.sky); S.fog = new THREE.Fog(P.sky, 55, 150); this.cam = new THREE.PerspectiveCamera(62, 1, 0.1, 220);
    const sun = (this.sun = new THREE.DirectionalLight(...P.sun)); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 }); sun.shadow.normalBias = 0.05; S.add(new THREE.HemisphereLight(...P.hemi), sun, sun.target);
    const flat = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; };
    studs.repeat.set(far / 2, (long - 120) / 2); flat(far, long - 120, new THREE.MeshLambertMaterial({ map: studs, color: P.ground }), X, 0, L.z1 + 1.5 - (long - 120) / 2); // 풀밭은 바닷가에서 끝난다
    this.water = wave.clone(); this.water.needsUpdate = true; this.water.repeat.set(far / 24, 6); flat(far, 144, new THREE.MeshLambertMaterial({ map: this.water }), X, -0.05, L.z1 + 71); flat(far, 4, new THREE.MeshLambertMaterial({ color: 0xf0dca0 }), X, 0.015, L.z1 - 0.2);
    town.paths.forEach((p, i) => flat(p.w, p.d, new THREE.MeshLambertMaterial({ color: 0xe6cf98 }), p.x, 0.02 + i * 0.004, p.z)); flat(hall.W * 2, hall.z1 - hall.z0, new THREE.MeshLambertMaterial({ color: 0x6b62b8 }), 0, 0.05, (hall.z0 + hall.z1) / 2); flat(6, hall.z1 - hall.z0 - 3, new THREE.MeshLambertMaterial({ color: 0xffd84a }), 0, 0.06, (hall.z0 + hall.z1) / 2 + 1.5);
    const round = new THREE.Mesh(new THREE.CircleGeometry(13, 48), new THREE.MeshLambertMaterial({ color: 0xe8d3a2 })); round.rotation.x = -Math.PI / 2; round.position.y = 0.045; round.receiveShadow = true; S.add(round);

    const b = new Batch(), out = new Batch(), hang = (m, d, h, z) => { m.position.set(d.x + d.dx * z, h, d.z + d.dz * z); m.rotation.y = Math.atan2(d.dx, d.dz); S.add(m); };
    let n = 0; for (const d of town.doors) {
      const color = TOY[(d.i ?? n) % TOY.length]; if (d.k === 'game') n++; b.prop(SHAPE[d.k](color), d.x, d.z, d.turn); if (d.k === 'board') continue; const [w, h, y, z] = SIGN[d.k]; hang(board(d.emoji, d.name, w, h, d.k === 'gate' ? '#efe0ff' : '#fffaf0'), d, y, z);
      if (d.k === 'game') b.add('b', 4.9, 2.3, 0.2, W, d.x, 3.95, d.z + 1.12);
    }
    for (const w of town.walls) { b.add('b', w.hx * 2, 2.9, w.hz * 2, 0x8f86dd, w.x, 1.45, w.z); b.add('b', w.hx * 2 + 0.2, 0.35, w.hz * 2 + 0.2, W, w.x, 3.05, w.z); }
    const arch = (z, h, c) => { for (const s of [-1, 1]) b.add('b', 0.7, h, 0.7, c, s * 4.6, h / 2, z); b.add('b', 10.4, 1.9, 0.6, c, 0, h + 0.7, z); };
    arch(hall.z1, 6.8, 0xd6307f); hang(board('🎮', '게임방', 9.6, 1.6, '#ffe6f1', '#a3245f'), { x: 0, z: hall.z1, dx: 0, dz: 1 }, 7.5, 0.32); for (const s of town.signs) { arch(s.z, 4.6, 0x3f8fd6); hang(board(s.emoji, s.name, 9.6, 1.6, '#e4f3ff'), { x: 0, z: s.z, dx: 0, dz: 1 }, 5.3, 0.32); }
    b.add('c', 5, 0.8, 5, 0xd5dde4, 0, 0.4, 0); b.add('c', 4.2, 0.1, 4.2, 0x4cc3f2, 0, 0.82, 0); b.add('c', 0.7, 2, 0.7, 0xd5dde4, 0, 1.6, 0); b.add('c', 2.2, 0.3, 2.2, 0xd5dde4, 0, 2.5, 0); b.add('c', 1.8, 0.08, 1.8, 0x4cc3f2, 0, 2.68, 0);
    for (const t of town.trees) b.prop(t.big ? P.tall : P.soft, t.x, t.z, t.v % 4, t.v);
    const post = (x, z) => b.add('b', 0.5, 1.5, 0.5, W, x, 0.75, z); for (let x = L.x0; x <= L.x1; x += 2.5) post(x, L.z0); for (let z = L.z0; z < L.z1; z += 2.5) { post(L.x0, z); post(L.x1, z); } for (const y of [0.5, 1.1]) { b.add('b', L.x1 - L.x0, 0.25, 0.2, W, X, y, L.z0); for (const x of [L.x0, L.x1]) b.add('b', 0.2, 0.25, L.z1 - L.z0, W, x, y, Z); }
    for (let i = 0, z = L.z0 - 10; z < L.z1 - 6; z += 11, i++) for (const x of [L.x0 - 9 - (i % 3) * 4, L.x1 + 9 + (i % 4) * 3]) out.prop(P.tall, x, z, i % 4, i, 1.4 + (i % 3) * 0.3); for (let i = 0, x = L.x0; x <= L.x1; x += 10, i++) out.prop(P.tall, x, L.z0 - 9 - (i % 3) * 4, i % 4, i, 1.4 + (i % 3) * 0.3);
    S.add(b.build(), out.build(false));
    { const c = (this.paper = document.createElement('canvas')); c.width = 1152; c.height = 416; const t = (this.paperTex = new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; hang(new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.6), new THREE.MeshBasicMaterial({ map: t })), town.doors.find((d) => d.k === 'board'), 2.3, 0.31); this.badges = {}; this.crowd = new Crowd(S); }
    this.drops = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xc8f1ff })); m.userData.i = i; S.add(m); return m; });
    this.mark = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 36), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, depthWrite: false })); this.mark.rotation.x = -Math.PI / 2; this.mark.position.y = 0.09; S.add(this.mark);
    this.pen = new Pen(town.doors.find((d) => d.k === 'pen')); S.add(this.pen.g); this.man = new THREE.Group(); S.add(this.man); this.camY = 0; addEventListener('resize', () => this.resize()); this.resize();
  }
  // 게시판에 붙은 쪽지 세 장. notes: [[쓴 사람, 글]]
  async pin(notes) {
    await document.fonts.load('40px Jua', '마을 게시판' + notes.flat().join('')).catch(() => {}); const g = this.paper.getContext('2d'); g.fillStyle = '#e9c98f'; g.fillRect(0, 0, 1152, 416); g.fillStyle = '#17324d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '50px Jua, sans-serif'; g.fillText('📌 마을 게시판', 576, 42);
    notes.forEach(([who, text], i) => {
      const x = 30 + i * 372, lines = ['']; g.fillStyle = ['#fff7b0', '#bfe6ff', '#ffd0e2'][i]; g.fillRect(x, 84, 348, 312); g.fillStyle = '#d6307f'; g.beginPath(); g.arc(x + 174, 92, 11, 0, 7); g.fill(); g.fillStyle = '#a3245f'; g.font = '34px Jua, sans-serif'; g.fillText(who, x + 174, 134, 320); g.fillStyle = '#17324d'; g.font = '38px Jua, sans-serif';
      for (const ch of text.replace(/\s+/g, ' ')) { if (g.measureText(lines.at(-1) + ch).width > 310 && !'!?.,~'.includes(ch)) lines.push(''); lines[lines.length - 1] += ch; } if (lines.length > 4) lines[3] = lines[3].slice(0, -1) + '…'; lines.slice(0, 4).forEach((s, k, all) => g.fillText(s.trim(), x + 174, 276 + (k - (all.length - 1) / 2) * 50));
    }); this.paperTex.needsUpdate = true;
  }
  // 건물 위에 뜨는 소식 (새 글, 새 편지). 글이 비면 내린다
  badge(id, text) { const old = this.badges[id]; if (old?.text === text) return; if (old) { this.scene.remove(old.s); wash(old.s); delete this.badges[id]; } if (!text) return; const d = this.town.doors.find((o) => o.id === id), s = bubble(text); s.scale.multiplyScalar(2); s.position.set(d.x, d.h + 1.6, d.z); this.scene.add(s); this.badges[id] = { s, text, d }; }
  resize() { this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.fov = innerWidth < innerHeight ? 76 : 62; this.cam.updateProjectionMatrix(); }
  setMan(id, look) { wash(this.man); this.man.clear(); this.body = character(id, look); this.man.add(this.body); }
  draw(walker, dt, pals = [], say) {
    const p = walker.me, t = walker.t, near = walker.near; this.sun.position.set(p.x + 16, 40, p.z + 22); this.sun.target.position.set(p.x, 0, p.z); this.water.offset.set(t * 0.01, t * 0.02);
    this.man.position.set(p.x, p.y + FEET, p.z); this.man.rotation.y = -p.a; this.man.scale.setScalar(SIZE); stride(this.body, t, p.v > 0.5, p.air);
    for (const m of this.drops) { const { i } = m.userData, q = (t * 0.9 + i / 24) % 1, a = i * 2.4, r = q * 1.7; m.position.set(Math.cos(a) * r, 2.7 + q * 2.6 - q * q * 4.4, Math.sin(a) * r); }
    for (const { s, d } of Object.values(this.badges)) s.visible = Math.hypot(p.x - d.x, p.z - d.z) > 10; /* 코앞에서는 가리지 않게 */ this.crowd.draw(pals, p, this.body, say, t, performance.now()); this.pen.draw(p, t, dt, this.cam.position); this.mark.visible = !!near; if (near) { this.mark.position.x = near.sx; this.mark.position.z = near.sz; this.mark.scale.setScalar(1 + Math.sin(t * 5) * 0.1); }
    // 어깨너머 카메라. 벽에 가리면 앞으로 당긴다
    this.camY += (p.y - this.camY) * Math.min(1, dt * 10); const d = V(Math.cos(p.a) * Math.cos(p.p), Math.sin(p.p), Math.sin(p.a) * Math.cos(p.p)), eye = V(p.x, this.camY + 2.3, p.z), back = eye.clone().addScaledVector(d, innerWidth < innerHeight ? -8.5 : -7), k = Math.min(1, ...this.town.solids.map((s) => hit({ ...s, hx: s.hx + 0.25, hz: s.hz + 0.25, h: s.h + 0.3 }, eye, back)));
    this.cam.position.lerpVectors(eye, back, Math.max(0.12, k)); this.cam.position.y = Math.max(0.35, this.cam.position.y); this.cam.lookAt(this.cam.position.clone().add(d)); this.man.visible = k > 0.24; this.r.render(this.scene, this.cam);
  }
}
