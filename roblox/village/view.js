// 블록 마을 화면 (three.js). 땅과 문의 자리는 town.js, 나무와 집 모양은 숨바꼭질의 것을 같이 쓴다
import * as THREE from 'three';
import { character } from '../view.js?v=015fdb33';
import { V, wave } from '../sea/view.js?v=015fdb33';
import { LOOK, Batch, house } from '../hide/scenes.js?v=015fdb33';
import { studs, wash, stride } from '../hide/view.js?v=015fdb33';
import { Crowd } from './crowd.js?v=015fdb33';
import { Pen, bubble } from './pen.js?v=015fdb33';
import { houseOf } from './paint.js?v=015fdb33';
import { dayAt } from './sky.js?v=015fdb33';
import { hit } from '../hide/hide.js?v=015fdb33';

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
// 계절마다 다른 땅과 나무. tree, bush: 잎 색, air: 날리는 것 [색들, 크기, 떨어지는 빠르기]
const LEAF = {
  spring: { ground: 0x8fd48a, sky: 0xbfe6ff, tree: [0xffb7d5, 0xff9cc6, 0xffd0e4], bush: [0x7cc76a], dot: 0xff8fc0, air: [[0xffc4dc, 0xffe3ee], 0.26, 0.9] },
  summer: {},
  fall: { ground: 0xb5b45a, sky: 0xbfdff2, tree: [0xf08a24, 0xe2572b, 0xf5b52e], bush: [0xc98a35, 0xb5642d], dot: 0xe5484d, air: [[0xf08a24, 0xe2572b, 0xf5b52e], 0.3, 1.1] },
  winter: { ground: 0xeef5fb, sky: 0xcfe3f5, snow: true, air: [[0xffffff], 0.2, 1.7] },
}, WINDOW = 0xbfeaff;
const dye = (q, c) => [...q.slice(0, 4), c, ...q.slice(5)], cabin = ({ out, roof }) => house(out, roof).map(([k, w, h, d, c, x, y, z]) => [k, w * 1.5, h * 1.5, d * 1.5, c, x * 1.5, y * 1.5, z * 1.5]), store = (c, wall) => [['b', 8, 4, 6, wall, 0, 2, 0], ['b', 8.4, 0.5, 6.4, c, 0, 4.2, 0], ...Array.from({ length: 8 }, (_, i) => ['b', 1, 0.22, 1, i % 2 ? W : c, i - 3.5, 3.1, 3.4]), ['b', 1.6, 2.6, 0.2, WOOD, 0, 1.3, 3], ['b', 2, 1.5, 0.2, WINDOW, -2.5, 1.7, 3], ['b', 2, 1.5, 0.2, WINDOW, 2.5, 1.7, 3]];
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 2, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(0.35, 'rgba(255,255,255,.75)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(); // 부드러운 동그라미: 가로등 불빛, 별, 눈
// 건물 모양. 앞이 +z, 가운데 바닥이 원점 (모양 적는 법은 hide/scenes.js)
const SHAPE = {
  game: (c) => [['b', 6, 5, 2.6, c, 0, 2.5, -0.1], ['b', 6.4, 0.4, 3.2, W, 0, 5.2, 0], ['b', 2.5, 2.75, 0.2, W, 0, 1.38, 1.22], ['b', 2.1, 2.5, 0.2, K, 0, 1.25, 1.28], ['o', 0.22, 0.22, 0.22, 0xffd84a, 0.75, 1.2, 1.42], ...[-2.4, -1.2, 0, 1.2, 2.4].map((x) => ['s', 1.3, 1.6, 1.3, W, x, 5.5, 0])],
  home: () => [], // 색을 바꿀 수 있어서 따로 그린다 (paint)
  pal: (c, d) => cabin(houseOf(d.room, c)), shop: () => store(0x3fae5a, 0xfff6e0), wear: () => store(0xd6307f, 0xfff0f6),
  post: () => [...house(0xffe3dc, 0xc8372d).map(([k, w, h, d, c, x, y, z]) => [k, w * 1.2, h * 1.2, d * 1.2, c, x * 1.2, y * 1.2, z * 1.2]), ['c', 1, 1.7, 1, 0xd62f35, 2.6, 0.85, 4.2], ['o', 1, 0.8, 1, 0xd62f35, 2.6, 1.7, 4.2], ['b', 0.6, 0.12, 0.1, K, 2.6, 1.35, 4.68]],
  pen: () => [...[-5, -2.5, 0, 2.5, 5].flatMap((x) => [['b', 0.35, 1.5, 0.35, W, x, 0.75, -4.3], ...(x ? [['b', 0.35, 1.5, 0.35, W, x, 0.75, 4.3]] : [])]), ...[-2, 0, 2].flatMap((z) => [-5, 5].map((x) => ['b', 0.35, 1.5, 0.35, W, x, 0.75, z])), ...[0.5, 1.1].flatMap((y) => [['b', 10, 0.22, 0.16, W, 0, y, -4.3], ['b', 0.16, 0.22, 8.6, W, -5, y, 0], ['b', 0.16, 0.22, 8.6, W, 5, y, 0], ['b', 3.4, 0.22, 0.16, W, -3.3, y, 4.3], ['b', 3.4, 0.22, 0.16, W, 3.3, y, 4.3]]), ['b', 9.6, 0.08, 8.2, 0xe3c47a, 0, 0.04, 0],
    ['b', 3.6, 2.4, 2.8, 0xf0a04b, -2, 1.5, -2], ['p', 4.4, 1.6, 3.6, 0xc8372d, -2, 3.5, -2], ['b', 1.1, 1.3, 0.1, K, -2, 1.2, -0.57], ['b', 1.3, 0.12, 1.6, WOOD, -2, 0.35, 0.1], ['c', 1.4, 0.35, 1.4, 0x3f8fd6, 2.6, 0.22, 1], ['b', 0.3, 4.4, 0.3, WOOD, -2.6, 2.2, 4.3], ['b', 0.3, 4.4, 0.3, WOOD, 2.6, 2.2, 4.3]],
  board: () => [['b', 8, 3.2, 0.4, WOOD, 0, 2.3, 0], ['b', 7.4, 2.7, 0.1, 0xe9c98f, 0, 2.3, 0.24], ['b', 0.5, 4.4, 0.6, 0x7a4d2b, -3.8, 2.2, 0], ['b', 0.5, 4.4, 0.6, 0x7a4d2b, 3.8, 2.2, 0], ['b', 9, 0.4, 1.8, 0xc8372d, 0, 4.4, 0]],
  dock: () => [['b', 0.6, 4.4, 0.6, WOOD, -3.2, 2.2, 0], ['b', 0.6, 4.4, 0.6, WOOD, 3.2, 2.2, 0], ['b', 7.4, 0.5, 0.8, 0x7a4d2b, 0, 4.4, 0], ...Array.from({ length: 12 }, (_, i) => ['b', 5, 0.25, 0.9, i % 2 ? WOOD : 0xb07a48, 0, 0.12, -1 - i]), ['b', 2.4, 0.9, 5, 0xe5484d, 4.6, 0.25, -8], ['b', 1.8, 0.3, 4.2, 0xf4e6cf, 4.6, 0.65, -8]],
  gate: () => [['b', 1.4, 6, 1.2, 0x3a2b5c, -2.8, 3, 0], ['b', 1.4, 6, 1.2, 0x3a2b5c, 2.8, 3, 0], ['b', 7, 1.3, 1.2, 0x3a2b5c, 0, 5.4, 0], ['b', 7, 0.3, 1.2, 0x3a2b5c, 0, 0.15, 0], ['b', 4.2, 4.6, 0.3, 0xa35be0, 0, 2.5, 0], ...[[-1.2, 1.4], [0.9, 2.2], [-0.4, 3.4], [1.3, 3.9]].map(([x, y]) => ['b', 0.45, 0.45, 0.4, 0xe0b8ff, x, y, 0])],
};
const SIGN = { game: [4.6, 2, 3.95, 1.24], home: [4.6, 1.2, 4.7, 4.75], pal: [4.6, 1.2, 4.7, 4.75], shop: [5.8, 1.4, 5.2, 2.7], wear: [5.8, 1.4, 5.2, 2.7], pen: [5.6, 1.4, 4.2, 4.5], post: [4.2, 1.2, 3.75, 3.72], dock: [5.6, 1.5, 3.4, 0.35], gate: [5.6, 1.1, 5.4, 0.64] }; // 간판 너비, 높이, 놓는 높이, 앞으로

export class View {
  constructor(canvas, town, season) {
    this.town = town; const { land: L, hall } = town, S = (this.scene = new THREE.Scene()), P = { ...LOOK.play, ...LEAF[season] }, X = (L.x0 + L.x1) / 2, Z = (L.z0 + L.z1) / 2, far = L.x1 - L.x0 + 240, long = L.z1 - L.z0 + 240;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; S.background = new THREE.Color(P.sky); S.fog = new THREE.Fog(P.sky, 55, 150); this.cam = new THREE.PerspectiveCamera(62, 1, 0.1, 220);
    const sun = (this.sun = new THREE.DirectionalLight(...P.sun)); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 }); sun.shadow.normalBias = 0.05; this.hemi = new THREE.HemisphereLight(...P.hemi); S.add(this.hemi, sun, sun.target); this.day = { sky: new THREE.Color(P.sky), sun: sun.intensity, hemi: this.hemi.intensity, sunC: sun.color.clone() }; this.season = season;
    { const { snow, tree, bush, dot: berry } = P; P.tall = snow ? LOOK.snow.tall : P.tall.map((q) => (tree && Array.isArray(q[4]) ? dye(q, tree) : q)); P.soft = snow ? P.soft.map((q) => dye(q, 0xffffff)) : P.soft.map((q) => (bush ? dye(q, q[4] === 0xffd84a ? berry : bush) : q)); }
    const flat = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; };
    studs.repeat.set(far / 2, (long - 120) / 2); flat(far, long - 120, new THREE.MeshLambertMaterial({ map: studs, color: P.ground }), X, 0, L.z1 + 1.5 - (long - 120) / 2); // 풀밭은 바닷가에서 끝난다
    this.water = wave.clone(); this.water.needsUpdate = true; this.water.repeat.set(far / 24, 6); flat(far, 144, new THREE.MeshLambertMaterial({ map: this.water }), X, -0.05, L.z1 + 71); flat(far, 4, new THREE.MeshLambertMaterial({ color: 0xf0dca0 }), X, 0.015, L.z1 - 0.2);
    town.paths.forEach((p, i) => flat(p.w, p.d, new THREE.MeshLambertMaterial({ color: 0xe6cf98 }), p.x, 0.02 + i * 0.004, p.z)); flat(hall.W * 2, hall.z1 - hall.z0, new THREE.MeshLambertMaterial({ color: 0x6b62b8 }), 0, 0.05, (hall.z0 + hall.z1) / 2); flat(6, hall.z1 - hall.z0 - 3, new THREE.MeshLambertMaterial({ color: 0xffd84a }), 0, 0.06, (hall.z0 + hall.z1) / 2 + 1.5);
    const round = new THREE.Mesh(new THREE.CircleGeometry(13, 48), new THREE.MeshLambertMaterial({ color: 0xe8d3a2 })); round.rotation.x = -Math.PI / 2; round.position.y = 0.045; round.receiveShadow = true; S.add(round);

    const lit = new Batch(), b = new Batch(), out = new Batch(), hang = (m, d, h, z) => { m.position.set(d.x + d.dx * z, h, d.z + d.dz * z); m.rotation.y = Math.atan2(d.dx, d.dz); S.add(m); };
    let n = 0; for (const d of town.doors) {
      const color = TOY[(d.i ?? n) % TOY.length]; if (d.k === 'game') n++; const shape = SHAPE[d.k](color, d); b.prop(shape, d.x, d.z, d.turn); lit.prop((d.k === 'home' ? cabin(houseOf()) : shape).filter((q) => q[4] === WINDOW).map(([k, w, h, e, , x, y, z]) => [k, w * 1.03, h * 1.03, e * 1.15, 0xffdf80, x, y, z]), d.x, d.z, d.turn); if (d.k === 'board') continue; const [w, h, y, z] = SIGN[d.k]; hang(board(d.emoji, d.name, w, h, d.k === 'gate' ? '#efe0ff' : '#fffaf0'), d, y, z);
      if (d.k === 'game') b.add('b', 4.9, 2.3, 0.2, W, d.x, 3.95, d.z + 1.12);
    }
    for (const w of town.walls) { b.add('b', w.hx * 2, 2.9, w.hz * 2, 0x8f86dd, w.x, 1.45, w.z); b.add('b', w.hx * 2 + 0.2, 0.35, w.hz * 2 + 0.2, W, w.x, 3.05, w.z); }
    const arch = (z, h, c) => { for (const s of [-1, 1]) b.add('b', 0.7, h, 0.7, c, s * 4.6, h / 2, z); b.add('b', 10.4, 1.9, 0.6, c, 0, h + 0.7, z); };
    arch(hall.z1, 6.8, 0xd6307f); hang(board('🎮', '게임방', 9.6, 1.6, '#ffe6f1', '#a3245f'), { x: 0, z: hall.z1, dx: 0, dz: 1 }, 7.5, 0.32); for (const s of town.signs) { arch(s.z, 4.6, 0x3f8fd6); hang(board(s.emoji, s.name, 9.6, 1.6, '#e4f3ff'), { x: 0, z: s.z, dx: 0, dz: 1 }, 5.3, 0.32); }
    b.add('c', 5, 0.8, 5, 0xd5dde4, 0, 0.4, 0); b.add('c', 4.2, 0.1, 4.2, 0x4cc3f2, 0, 0.82, 0); b.add('c', 0.7, 2, 0.7, 0xd5dde4, 0, 1.6, 0); b.add('c', 2.2, 0.3, 2.2, 0xd5dde4, 0, 2.5, 0); b.add('c', 1.8, 0.08, 1.8, 0x4cc3f2, 0, 2.68, 0);
    for (const t of town.trees) b.prop(t.big ? P.tall : P.snow && t.v % 3 === 0 ? LOOK.snow.soft : P.soft, t.x, t.z, t.v % 4, t.v);
    const post = (x, z) => b.add('b', 0.5, 1.5, 0.5, W, x, 0.75, z); for (let x = L.x0; x <= L.x1; x += 2.5) post(x, L.z0); for (let z = L.z0; z < L.z1; z += 2.5) { post(L.x0, z); post(L.x1, z); } for (const y of [0.5, 1.1]) { b.add('b', L.x1 - L.x0, 0.25, 0.2, W, X, y, L.z0); for (const x of [L.x0, L.x1]) b.add('b', 0.2, 0.25, L.z1 - L.z0, W, x, y, Z); }
    for (let i = 0, z = L.z0 - 10; z < L.z1 - 6; z += 11, i++) for (const x of [L.x0 - 9 - (i % 3) * 4, L.x1 + 9 + (i % 4) * 3]) out.prop(P.tall, x, z, i % 4, i, 1.4 + (i % 3) * 0.3); for (let i = 0, x = L.x0; x <= L.x1; x += 10, i++) out.prop(P.tall, x, L.z0 - 9 - (i % 3) * 4, i % 4, i, 1.4 + (i % 3) * 0.3);
    for (const l of town.lamps) { b.add('c', 0.22, 3.4, 0.22, 0x3b4a5c, l.x, 1.7, l.z); b.add('c', 0.55, 0.3, 0.55, 0x3b4a5c, l.x, 0.15, l.z); b.add('n', 0.9, 0.4, 0.9, 0x3b4a5c, l.x, 4.15, l.z); b.add('o', 0.6, 0.6, 0.6, 0xf4f0dc, l.x, 3.7, l.z); lit.add('o', 0.7, 0.7, 0.7, 0xffe9a0, l.x, 3.7, l.z); }
    S.add(b.build(), out.build(false)); this.lit = lit.build(false); for (const m of this.lit.children) { m.material.dispose(); m.material = new THREE.MeshBasicMaterial(); } S.add(this.lit); this.paint(houseOf());
    { const m = (this.pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dot, color: 0xffc860, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), town.lamps.length)); town.lamps.forEach((l, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(l.x, 0.1, l.z))); m.frustumCulled = false; S.add(m); }
    this.heaven(P);
    { const c = (this.paper = document.createElement('canvas')); c.width = 1152; c.height = 416; const t = (this.paperTex = new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; hang(new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.6), new THREE.MeshBasicMaterial({ map: t })), town.doors.find((d) => d.k === 'board'), 2.3, 0.31); this.badges = {}; this.crowd = new Crowd(S); }
    this.drops = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xc8f1ff })); m.userData.i = i; S.add(m); return m; });
    this.mark = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 36), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, depthWrite: false })); this.mark.rotation.x = -Math.PI / 2; this.mark.position.y = 0.09; S.add(this.mark);
    this.pen = new Pen(town.doors.find((d) => d.k === 'pen')); S.add(this.pen.g); this.man = new THREE.Group(); S.add(this.man); this.camY = 0; addEventListener('resize', () => this.resize()); this.resize();
  }
  // 해, 달, 별과 날리는 것 (눈, 꽃잎, 낙엽, 여름밤 반딧불)
  heaven(P) {
    const orb = (r, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: true })); this.scene.add(m); return m; }, cloud = (list, colors, size, more) => { const g = new THREE.BufferGeometry(), c = new THREE.Color(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap((_, i) => c.setHex(colors[i % colors.length]).toArray()), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size, vertexColors: true, transparent: true, depthWrite: false, ...more })); m.frustumCulled = false; this.scene.add(m); return m; };
    this.sunBall = orb(9, 0xfff0a8); this.moon = orb(7, 0xf7f3d8);
    this.stars = cloud(Array.from({ length: 260 }, () => { const a = Math.random() * 6.283, y = 0.1 + 0.85 * Math.random(), r = Math.sqrt(1 - y * y); return [Math.cos(a) * r * 195, y * 195, Math.sin(a) * r * 195]; }), [0xffffff, 0xffeebb, 0xcfe0ff], 2.6, { fog: false });
    const [colors, size, fall] = P.air || [[0xe6ff70], 0.3, 0]; this.fall = fall; this.flakes = Array.from({ length: fall ? 260 : 40 }, () => [Math.random() * 44, Math.random() * (fall ? 15 : 3), Math.random() * 44, Math.random() * 6.28]); this.air = cloud(this.flakes.map((f) => f.slice(0, 3)), colors, size, fall ? {} : { blending: THREE.AdditiveBlending });
  }
  // 낮밤. now: sky.js의 dayAt
  shine({ p, night, glow }, t) {
    const { day, sun, hemi, scene: S, cam } = this, C = (this.tint ||= { night: new THREE.Color(0x22346e), glow: new THREE.Color(0xff9a5c), moon: new THREE.Color(0xa9c0ff), white: new THREE.Color(0xffffff), dusk: new THREE.Color(0x8fa4ff) });
    S.background.copy(day.sky).lerp(C.night, night).lerp(C.glow, glow * 0.5); S.fog.color.copy(S.background); sun.color.copy(day.sunC).lerp(C.moon, night).lerp(C.glow, glow * 0.4); sun.intensity = day.sun * (1 - night * 0.5); hemi.color.copy(C.white).lerp(C.dusk, night); hemi.intensity = day.hemi * (1 - night * 0.3);
    this.lit.visible = this.pools.visible = night > 0.3; this.pools.material.opacity = night * 0.55; this.stars.visible = night > 0.05; this.stars.material.opacity = night; this.stars.position.copy(cam.position); this.stars.rotation.y = t * 0.002;
    const up = (m, a, show) => { m.visible = show; m.position.set(cam.position.x + Math.cos(a) * 150, cam.position.y + Math.sin(a) * 95 - 8, cam.position.z - 110); }; up(this.sunBall, Math.PI * (1 - (p + 0.03) / 0.71), night < 0.9); this.sunBall.material.opacity = 1 - night; up(this.moon, Math.PI * (1 - (p - 0.64) / 0.34), night > 0.1); this.moon.material.opacity = night;
    const a = this.air.geometry.attributes.position, q = cam.position, L = (v, n) => ((v % n) + n) % n; this.air.visible = !!this.fall || night > 0.4; if (!this.air.visible) return; this.flakes.forEach(([x, y, z, s], i) => a.setXYZ(i, q.x - 22 + L(x + Math.sin(t * 0.7 + s) * 1.5 - q.x + 22, 44), this.fall ? L(y - t * this.fall * (0.8 + s / 15), 15) : 0.6 + y * 0.6 + Math.sin(t * 1.3 + s) * 0.5, q.z - 22 + L(z + Math.cos(t * 0.5 + s) * 1.5 - q.z + 22, 44))); a.needsUpdate = true;
  }
  // 내 집 바깥 색. h: paint.js의 houseOf
  paint(h) { if (this.house) { this.scene.remove(this.house); wash(this.house); } const d = this.town.doors.find((o) => o.k === 'home'), b = new Batch(); b.prop(cabin(h), d.x, d.z, d.turn); this.scene.add((this.house = b.build())); }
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
  draw(walker, dt, pals = [], say, now = dayAt(Date.now())) {
    const p = walker.me, t = walker.t, near = walker.near; this.sun.position.set(p.x + 16, 40, p.z + 22); this.sun.target.position.set(p.x, 0, p.z); this.water.offset.set(t * 0.01, t * 0.02);
    this.man.position.set(p.x, p.y + FEET, p.z); this.man.rotation.y = -p.a; this.man.scale.setScalar(SIZE); stride(this.body, t, p.v > 0.5, p.air);
    for (const m of this.drops) { const { i } = m.userData, q = (t * 0.9 + i / 24) % 1, a = i * 2.4, r = q * 1.7; m.position.set(Math.cos(a) * r, 2.7 + q * 2.6 - q * q * 4.4, Math.sin(a) * r); }
    for (const { s, d } of Object.values(this.badges)) s.visible = Math.hypot(p.x - d.x, p.z - d.z) > 10; /* 코앞에서는 가리지 않게 */ this.crowd.draw(pals, p, this.body, say, t, performance.now()); this.pen.draw(p, t, dt, this.cam.position); this.mark.visible = !!near; if (near) { this.mark.position.x = near.sx; this.mark.position.z = near.sz; this.mark.scale.setScalar(1 + Math.sin(t * 5) * 0.1); }
    // 어깨너머 카메라. 벽에 가리면 앞으로 당긴다
    this.camY += (p.y - this.camY) * Math.min(1, dt * 10); const d = V(Math.cos(p.a) * Math.cos(p.p), Math.sin(p.p), Math.sin(p.a) * Math.cos(p.p)), eye = V(p.x, this.camY + 2.3, p.z), back = eye.clone().addScaledVector(d, innerWidth < innerHeight ? -8.5 : -7), k = Math.min(1, ...this.town.solids.map((s) => hit({ ...s, hx: s.hx + 0.25, hz: s.hz + 0.25, h: s.h + 0.3 }, eye, back)));
    this.cam.position.lerpVectors(eye, back, Math.max(0.12, k)); this.cam.position.y = Math.max(0.35, this.cam.position.y); this.cam.lookAt(this.cam.position.clone().add(d)); this.man.visible = k > 0.24; this.shine(now, t); this.r.render(this.scene, this.cam);
  }
}
