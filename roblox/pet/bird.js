// 달걀과 새의 3D 모양 (three.js). 솜털은 얇은 껍질을 여러 겹 겹쳐서 만든다. 그림 파일은 쓰지 않는다
import * as THREE from 'three';
import { KINDS } from './pet.js?v=015fdb33';

const canvas = (s, draw) => { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); return c; };
const hairs = new THREE.CanvasTexture(canvas(128, (g, s) => { for (let x = 0; x < s; x += 2) for (let y = 0; y < s; y += 2) { const v = Math.floor(Math.random() * 256); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); } })); hairs.wrapS = hairs.wrapT = THREE.RepeatWrapping; hairs.generateMipmaps = false; hairs.minFilter = THREE.LinearFilter;
const lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });
export const shiny = (color, o) => new THREE.MeshPhongMaterial({ color, shininess: 60, specular: 0x666666, ...o });
export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
export const ball = (rx, ry, rz, d = 8) => new THREE.IcosahedronGeometry(1, d).scale(rx, ry, rz);

// 솜털 공: 세모마다 가장 가까운 면으로 무늬를 입혀서 털이 고르게 난다
export function fluff(rx, ry, rz, color, len, tip = color, n = 12) {
  const g = ball(rx, ry, rz, 10), p = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, all = new THREE.Group(), K = 1.15;
  for (let i = 0; i < p.count; i += 3) { const s = [0, 1, 2].map((k) => Math.abs(nor.getComponent(i, k) + nor.getComponent(i + 1, k) + nor.getComponent(i + 2, k))), ax = s.indexOf(Math.max(...s)), a = ax === 0 ? 1 : 0, b = ax === 2 ? 1 : 2; for (let j = i; j < i + 3; j++) uv.setXY(j, p.getComponent(j, a) * K, p.getComponent(j, b) * K); }
  const root = new THREE.Color(color).multiplyScalar(0.86), end = new THREE.Color(tip); const skin = mesh(g, lam(root)); skin.receiveShadow = true; all.add(skin);
  for (let i = 1; i <= n; i++) {
    const t = i / n, q = g.clone(), v = q.attributes.position; for (let j = 0; j < v.count; j++) v.setXYZ(j, p.getX(j) + nor.getX(j) * len * t, p.getY(j) + nor.getY(j) * len * t - t * t * len * 0.45, p.getZ(j) + nor.getZ(j) * len * t);
    const hair = new THREE.Mesh(q, lam(root.clone().lerp(end, Math.min(1, t * 1.6)), { alphaMap: hairs, alphaTest: 0.25 + 0.68 * t })); hair.userData.thin = i % 2 === 1; all.add(hair); // thin: 뒤에 있는 동물은 이 겹을 빼고 그린다
  }
  return all;
}

// 눈(뜬 눈 open, 감은 눈 shut)과 볼. 강아지(dog.js)와 같이 쓴다
export function face(head, open, shut, { h, front, eye, dark, fur }) {
  for (const x of [-1, 1]) {
    const a = x * 0.56, ex = Math.sin(a) * front, ez = Math.cos(a) * front, y = h * 0.16; const e = new THREE.Group(); e.position.set(ex, y, ez); e.rotation.y = a; open.add(e); // 납작한 눈을 얼굴 면에 맞춰 붙인다
    e.add(new THREE.Mesh(ball(eye, eye * 1.12, eye * 0.55, 4), new THREE.MeshPhongMaterial({ color: 0x17120f, shininess: 120 })));
    for (const [r, dx, dy] of [[0.34, 0.3, 0.42], [0.16, -0.35, -0.3]]) e.add(new THREE.Mesh(ball(eye * r, eye * r, eye * r * 0.4, 2), new THREE.MeshBasicMaterial({ color: 0xffffff })).translateX(eye * dx).translateY(eye * dy).translateZ(eye * 0.46));
    const arc = mesh(new THREE.TorusGeometry(eye * 1.1, eye * 0.26, 6, 14, Math.PI), lam(dark ? 0xffffff : 0x3a2718), ex * 1.03, y - eye * 0.3, ez * 1.04); arc.rotation.y = a; arc.castShadow = false; shut.add(arc);
    const b = x * 0.86, cheek = mesh(ball(h * 0.17, h * 0.11, 0.02, 3), new THREE.MeshBasicMaterial({ color: 0xff8f8a, transparent: true, opacity: 0.65 }), Math.sin(b) * (h + fur * 0.8), -h * 0.16, Math.cos(b) * (h + fur * 0.8)); cheek.rotation.y = b; cheek.castShadow = false; head.add(cheek);
  }
}

// 자라는 단계마다의 몸 크기 (병아리, 중병아리, 닭)
const SHAPE = [null,
  { body: [0.6, 0.55, 0.62], up: 0.72, head: 0.44, at: [1.32, 0.2], fur: 0.13, leg: 0.24, wing: [0.1, 0.26, 0.34], comb: 0, tail: 0, eye: 0.1, size: 1 },
  { body: [0.62, 0.62, 0.74], up: 0.92, head: 0.37, at: [1.72, 0.36], fur: 0.1, leg: 0.38, wing: [0.12, 0.36, 0.5], comb: 0.55, tail: 0.6, eye: 0.08, size: 1.02 },
  { body: [0.72, 0.7, 0.9], up: 1.02, head: 0.34, at: [2, 0.52], fur: 0.07, leg: 0.42, wing: [0.13, 0.42, 0.62], comb: 1, tail: 1, eye: 0.07, size: 1.02 },
];
// 새. 앞은 +z. userData의 부품을 view.js가 움직인다
export function bird(stage, kind) {
  const S = SHAPE[stage], K = KINDS[kind], color = stage === 1 ? K.chick : stage === 3 ? K.hen : new THREE.Color(K.chick).lerp(new THREE.Color(K.hen), 0.5).getHex(), gold = K.name === '황금이', dark = new THREE.Color(color).getHSL({}).l < 0.35;
  const g = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(), pale = new THREE.Color(color).lerp(new THREE.Color(0xffffff), dark ? 0.12 : 0.35).getHex(); g.add(torso); torso.position.y = S.up;
  const [bx, by, bz] = S.body; const body = fluff(bx, by, bz, color, S.fur, pale); body.rotation.x = stage > 1 ? -0.12 : 0; torso.add(body);
  head.position.set(0, S.at[0] - S.up, S.at[1]); torso.add(head); const h = S.head; head.add(fluff(h, h * 0.96, h * 0.97, color, S.fur * 0.8, pale));
  if (stage > 1) { const neck = fluff(h * 0.95, (S.at[0] - S.up) * 0.62, h * 1.02, color, S.fur, pale, 9); neck.position.set(0, (S.at[0] - S.up) * 0.52, S.at[1] * 0.72); neck.rotation.x = 0.28; torso.add(neck); }
  const open = new THREE.Group(), shut = new THREE.Group(), front = h * 0.97 + S.fur * 0.58; head.add(open, shut);
  face(head, open, shut, { h, front, eye: S.eye, dark, fur: S.fur });
  const beak = new THREE.Group(), bs = h * (stage === 1 ? 0.36 : 0.42), top = mesh(new THREE.ConeGeometry(bs * 0.62, bs * 1.25, 12).rotateX(Math.PI / 2).scale(1.05, 0.62, 1), shiny(0xff9a1f), 0, bs * 0.1, 0), low = mesh(new THREE.ConeGeometry(bs * 0.5, bs * 0.95, 12).rotateX(Math.PI / 2).scale(1, 0.4, 1), shiny(0xe67e10), 0, -bs * 0.18, -bs * 0.1); beak.add(top, low); beak.position.set(0, -h * 0.08, front + bs * 0.35); head.add(beak);
  if (S.comb) { const red = shiny(0xe03a3a), c = S.comb; for (const [z, y, r] of [[0.16, 0.98, 0.1], [0, 1.12, 0.13], [-0.17, 1.04, 0.11]]) head.add(mesh(ball(r * 0.42 * c, r * 1.15 * c, r * c, 4), red, 0, h * y, z)); for (const x of [-0.055, 0.055]) head.add(mesh(ball(0.045 * c, 0.11 * c, 0.05 * c, 4), red, x, -h * 0.55, front * 0.93)); }
  const wings = [-1, 1].map((x) => { const p = new THREE.Group(), [wx, wy, wz] = S.wing, w = fluff(wx, wy, wz, new THREE.Color(color).multiplyScalar(0.94).getHex(), S.fur * 0.7, pale, 8); w.position.set(0, -wy * 0.7, -wz * 0.15); w.rotation.x = -0.25; p.add(w); p.position.set(x * (bx + S.fur * 0.45), by * 0.42, 0); torso.add(p); return p; });
  if (S.tail) for (let i = -2; i <= 2; i++) { const f = fluff(0.09, 0.44 * S.tail, 0.16, new THREE.Color(color).multiplyScalar(0.9).getHex(), S.fur * 0.6, pale, 6); f.position.set(i * 0.1, by * 0.62 + 0.2 * S.tail - Math.abs(i) * 0.05, -bz * 0.95 - 0.08); f.rotation.set(-0.55, 0, -i * 0.2); torso.add(f); } else { const f = fluff(0.13, 0.12, 0.14, color, S.fur * 0.8, pale, 8); f.position.set(0, by * 0.2, -bz * 1.05); torso.add(f); }
  const legs = [-1, 1].map((x) => { const p = new THREE.Group(), skin = lam(0xff9a2e), L = S.leg + 0.12; p.add(mesh(new THREE.CylinderGeometry(0.04, 0.045, L, 8), skin, 0, -L / 2, 0)); for (const a of [-0.55, 0, 0.55, Math.PI]) { const toe = mesh(new THREE.CapsuleGeometry(0.036, a === Math.PI ? 0.08 : 0.16, 4, 8).rotateX(Math.PI / 2), skin, Math.sin(a) * 0.11, -L + 0.03, Math.cos(a) * 0.11); toe.rotation.y = a; p.add(toe); } p.position.set(x * bx * 0.42, L, 0); g.add(p); return p; });
  if (gold) g.traverse((m) => { if (m.material?.emissive) m.material.emissive.setHex(0x3a2300); });
  shut.visible = false; g.userData = { torso, head, open, shut, wings, legs, up: S.up, leg: S.leg, tall: S.at[0] + h }; g.scale.setScalar(S.size); return g;
}

// 달걀. 다 자랄수록 금이 간다 (crack 0~3)
const RX = 0.62, shape = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI, y = -Math.cos(a); return new THREE.Vector2(Math.max(0.0001, Math.sin(a) * RX * (1 - y * 0.13)), y * 0.8 * (y > 0 ? 1.08 : 1)); });
function shell(kind, crack) {
  let seed = kind * 77 + 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, tint = new THREE.Color(KINDS[kind].chick).lerp(new THREE.Color(0xffffff), 0.72), spot = new THREE.Color(KINDS[kind].chick).multiplyScalar(0.82);
  const t = new THREE.CanvasTexture(canvas(512, (g, s) => {
    g.fillStyle = '#' + tint.getHexString(); g.fillRect(0, 0, s, s); g.fillStyle = '#' + spot.getHexString(); for (let i = 0; i < 46; i++) { const x = rnd() * s, y = rnd() * s, r = 4 + rnd() * 11; g.globalAlpha = 0.35 + rnd() * 0.4; for (const o of [0, s, -s]) { g.beginPath(); g.ellipse(x + o, y, r * 0.75, r, 0, 0, 7); g.fill(); } }
    g.globalAlpha = 1; g.strokeStyle = '#4b3524'; g.lineWidth = 4; g.lineJoin = 'round'; for (let k = 0; k < crack; k++) { g.beginPath(); let x = 128 + (k - 1) * 14; const y0 = s * (0.5 - (k === 1 ? 0.06 : 0) + (k === 2 ? 0.07 : 0)), w = k === 0 ? 5 : 9; g.moveTo(x - w * 11, y0); for (let i = 1; i <= w; i++) g.lineTo(x - w * 11 + i * 22, y0 + (i % 2 ? -1 : 1) * (9 + rnd() * 13)); g.stroke(); }
  })); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
export function egg(kind, crack = 0) { const g = new THREE.Group(), m = mesh(new THREE.LatheGeometry(shape, 40), new THREE.MeshPhongMaterial({ map: shell(kind, crack), shininess: 28, specular: 0x333333 })); m.rotation.y = -Math.PI / 2; m.receiveShadow = true; g.add(m); g.userData = { crack }; return g; }

export const wash = (o) => o.traverse((m) => { m.geometry?.dispose(); for (const t of [].concat(m.material || [])) { t.map?.dispose(); t.dispose(); } });
