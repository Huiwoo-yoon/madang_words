// 낚시하는 곳마다의 풍경. build[id](g, S)가 g에 물건을 넣고, 매 화면마다 부를 함수(t, dt, lake)를 돌려줄 수 있다
import * as THREE from 'three';
import { mesh, box, brick, lam, penguin } from '../view.js?v=ffd4df70';
import { label } from '../sea/view.js?v=ffd4df70';
import { SHORE, SIDE, PIER, HOLE, FLOE, ISLES, ROCK } from './fishing.js?v=ffd4df70';

export const GROUND = 1; // 땅 높이
export const cyl = (a, b, h, c, x, y, z, n = 8) => mesh(new THREE.CylinderGeometry(a, b, h, n), lam(c), x, y, z), ball = (r, c, x, y, z) => mesh(new THREE.SphereGeometry(r, 12, 8), lam(c), x, y, z);
// 하늘·안개·물·빛. hemi: 하늘빛, 땅빛, 세기. sun: 색, 세기. flow: 물결이 흐르는 빠르기. shoal: 물속 그림자가 도는 자리 [x, z, 반지름]
export const ENV = {
  lake: { sky: 0xffe0bd, fog: [70, 230], water: 0xa9e6cf, hemi: [0xfff4e6, 0x7fa890, 2], sun: [0xffdcae, 2.4], flow: [0.006, 0.004], shoal: [27, 0, 13] },
  river: { sky: 0xbfe8ff, fog: [60, 200], water: 0xa8f0d8, hemi: [0xf2fbff, 0x7fa86a, 2.1], sun: [0xfff2cf, 2.5], flow: [0.004, 0.09], shoal: [15, 0, 4] },
  arctic: { sky: 0x27407a, fog: [70, 240], water: 0x7fb4e0, hemi: [0xcfe2ff, 0x9fb8d8, 2], sun: [0xdfeaff, 1.7], flow: [0.003, 0.002], shoal: [0, 0, 19] },
  boat: { sky: 0x9fdcff, fog: [90, 260], water: 0xbfeaff, hemi: [0xffffff, 0x8fc0d8, 2.1], sun: [0xfff4d8, 2.6], flow: [0.008, 0.005], shoal: null },
  storm: { sky: 0x3a4456, fog: [35, 170], water: 0x7488a0, hemi: [0xb8c6dc, 0x56657a, 1.9], sun: [0xc8d6f0, 1.1], flow: [0.05, 0.03], shoal: [18, 0, 9] },
};
const still = (g) => { g.traverse((m) => (m.castShadow = false)); return g; };
function tree(x, z, s) { const g = new THREE.Group(); g.add(cyl(0.4, 0.5, 2, 0x7a4d2b, 0, 1, 0)); for (let i = 0; i < 4; i++) g.add(box(3.6 - i * 0.85, 1.2, 3.6 - i * 0.85, i % 2 ? 0x2f8f4e : 0x26793f, 0, 2.3 + i * 1.15, 0)); g.position.set(x, 0.9, z); g.scale.setScalar(s); return g; }
function mountain(x, z, s, low = 0x5f7f6c, high = 0x6f8f7a) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(box(30 - i * 5, 6, 30 - i * 5, i > 3 ? 0xf4f8ff : i % 2 ? high : low, 0, 2 + i * 6, 0)); still(g).position.set(x, 0, z); g.rotation.y = x; g.scale.setScalar(s); return g; }
function gull() { const g = new THREE.Group(), w = [-1, 1].map((s) => { const p = new THREE.Group(); p.add(box(0.5, 0.08, 1.3, 0xffffff, 0, 0, s * 0.65)); g.add(p); return p; }); g.add(box(1, 0.3, 0.3, 0xffffff, 0, 0, 0), box(0.25, 0.1, 0.12, 0xffa31a, 0.6, 0, 0)); g.userData.w = w; return still(g); }
const sign = (g, s, color, x, y, z) => { const l = label(s, color, 384); l.position.set(x, y, z); g.add(l); };
// 하늘에서 내리는 것. 카메라를 따라다닌다. len이 있으면 비(선), 없으면 눈(점)
function falling(g, n, color, speed, len) {
  const R = 26, H = 24, at = Array.from({ length: n }, () => [(Math.random() - 0.5) * 2 * R, Math.random() * H, (Math.random() - 0.5) * 2 * R]), k = len ? 2 : 1, pos = new Float32Array(n * 3 * k), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const o = len ? new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 })) : new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.22 })); o.frustumCulled = false; g.add(o);
  return (dt, cam, side = 0) => { o.position.set(cam.x, cam.y - 10, cam.z); at.forEach((p, i) => { p[1] -= speed * dt; p[2] += side * dt; if (p[1] < 0) p[1] += H; if (Math.abs(p[2]) > R) p[2] -= Math.sign(p[2]) * 2 * R; pos.set(p, i * 3 * k); if (len) pos.set([p[0], p[1] + len, p[2] - (side / speed) * len], i * 6 + 3); }); geo.attributes.position.needsUpdate = true; };
}

// 보트. 갑판은 가로세로 7×4. 뱃머리가 +x
export function boatMesh(flag = 0xffd84a, hull = 0xe5484d) { const b = new THREE.Group(); b.add(box(7, 1.1, 4, hull, 0, 0.2, 0), box(6.6, 0.3, 3.6, 0xd9a66a, 0, GROUND - 0.15, 0), box(1.4, 0.95, 2.8, hull, 4, 0.3, 0), box(0.8, 0.8, 1.6, 0xffffff, 4.9, 0.4, 0)); for (const s of [-1, 1]) b.add(box(7, 0.5, 0.3, 0xffffff, 0, GROUND + 0.2, s * 1.9)); b.add(box(0.8, 1.6, 0.9, 0x2b3b4d, -3.8, 0.9, 0), cyl(0.05, 0.05, 2.6, 0xffffff, -3.1, 2.2, 1.5), box(1, 0.6, 0.06, flag, -3.6, 3.2, 1.5), box(0.8, 0.7, 0.8, 0x3f8fd6, -2.4, GROUND + 0.35, -1.1)); return b; }
export const build = {
  lake(S) {
    // 풀밭과 나무, 오두막
    S.add(box(SHORE + 60, 2, SIDE * 2 + 60, 0x63b553, -(SHORE + 60) / 2, 0, 0), box(1.6, 1.6, SIDE * 2 + 60, 0xe8d29a, 0.6, 0, 0));
    for (let i = 0; i < 26; i++) { const row = i % 2, z = (i - 12.5) * 3.6; S.add(tree(-SHORE - 3 - row * 5, z, 1 + ((i * 7) % 5) * 0.14)); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) S.add(tree(-3 - i * 4, s * (SIDE + 3 + (i % 2) * 3), 1.1));
    const hut = new THREE.Group(); hut.add(brick(6, 4, 6, 0xb87538, 0, 2, 0), box(1.8, 2.8, 0.2, 0x5a3520, 0, 1.4, 3.1)); for (let i = 0; i < 4; i++) hut.add(box(7.4 - i * 1.9, 0.8, 7, 0xd6455a, 0, 4.3 + i * 0.8, 0)); hut.position.set(-9.5, GROUND, -21); hut.rotation.y = 0.5; S.add(hut);
    sign(S, '🎣 낚시터', '#1f7a50', -1.5, 6, 0);
    // 부두
    const plank = (x, z, w, d, i) => S.add(box(w, 0.3, d, i % 2 ? 0xb87f4a : 0xc98f58, x, GROUND - 0.15, z)); for (let i = 0; i < 18; i++) plank(i + 0.5, 0, 0.94, PIER.w * 2, i); for (let i = 0; i < 9; i++) plank(PIER.x0 + i + 0.5, 0, 0.94, PIER.z * 2, i);
    for (const x of [3, 9, 15]) for (const s of [-1, 1]) S.add(cyl(0.25, 0.25, 3, 0x7a4d2b, x, 0.5, s * PIER.w)); for (const x of [PIER.x0 + 0.3, PIER.x1 - 0.3]) for (const z of [-PIER.z, -3, 3, PIER.z]) S.add(cyl(0.28, 0.28, 3.4, 0x7a4d2b, x, 0.6, z)); S.add(box(1, 0.9, 1, 0x3f8fd6, 20, GROUND + 0.45, 7.6), cyl(0.5, 0.4, 0.9, 0xe5484d, 20, GROUND + 0.45, -7.6, 12));
    for (const [x, z, s] of [[120, -50, 1.5], [150, 10, 2], [115, 62, 1.4], [55, 125, 1.6], [50, -125, 1.7], [-10, -140, 1.4], [-10, 140, 1.4], [-95, -60, 1.6], [-110, 10, 1.9], [-95, 70, 1.5]]) S.add(mountain(x, z, s));
  },
  river(S) {
    // 이쪽 강둑, 건너편 강둑, 짧은 부두
    S.add(box(76, 2, 320, 0x63b553, -38, 0, 0), box(1.6, 1.6, 320, 0xe8d29a, 0.6, 0, 0), box(76, 2.6, 320, 0x5aa84c, 61.5, 0, 0), box(1.6, 1.8, 320, 0xe8d29a, 23, 0, 0));
    for (let i = 0; i < 9; i++) S.add(box(0.94, 0.3, 4, i % 2 ? 0xb87f4a : 0xc98f58, i + 0.5, GROUND - 0.15, 0)); for (const x of [4, 8.6]) for (const s of [-1, 1]) S.add(cyl(0.25, 0.25, 3, 0x7a4d2b, x, 0.5, s * 2));
    for (let i = 0; i < 22; i++) { const z = (i - 10.5) * 5.2; S.add(tree(27 + (i % 3) * 4, z, 1.1 + ((i * 7) % 5) * 0.14)); if (Math.abs(z) > SIDE || i % 2) S.add(tree(-SHORE - 3 - (i % 3) * 3, z, 1.1)); }
    for (const [x, z, r] of [[4, -9, 1.3], [17, -12, 1.8], [19, 11, 1.4], [5, 15, 1.6], [12, 27, 2]]) { const b = ball(r, 0x8d979c, x, 0.1, z); b.scale.y = 0.7; S.add(b); }
    for (let i = 0; i < 14; i++) S.add(box(1.9, 0.4, 5, i % 2 ? 0xb5523a : 0xc9644a, i * 2 - 1.5, 2.2 + Math.sin((i / 13) * Math.PI) * 2.4, -36)); // 다리
    sign(S, '🌲 강', '#1f7a50', -3, 6, 0); for (const [x, z, s] of [[110, -60, 1.6], [130, 20, 2], [100, 90, 1.5], [12, -170, 2], [12, 175, 2], [-100, -40, 1.6], [-100, 50, 1.7]]) S.add(mountain(x, z, s));
  },
  arctic(S) {
    const white = 0xf4faff, floe = new THREE.Shape(); floe.absarc(0, 0, FLOE, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absarc(HOLE.x, -HOLE.z, HOLE.r, 0, Math.PI * 2); floe.holes.push(hole);
    const ice = mesh(new THREE.ExtrudeGeometry(floe, { depth: 1.6, bevelEnabled: false, curveSegments: 20 }), lam(white), 0, GROUND - 1.6, 0); ice.rotation.x = -Math.PI / 2; S.add(ice);
    const ring = mesh(new THREE.TorusGeometry(HOLE.r + 0.1, 0.16, 6, 24), lam(0x9fd4f5), HOLE.x, GROUND, HOLE.z); ring.rotation.x = Math.PI / 2; S.add(ring);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 24 + ((i * 13) % 30); S.add(box(5 + (i % 3) * 3, 1, 4 + (i % 4) * 2, white, Math.cos(a) * r, 0, Math.sin(a) * r)); } // 떠다니는 얼음
    for (const [x, z, s] of [[70, -40, 1], [95, 20, 1.5], [50, 80, 1.2], [-30, 95, 1.4], [-90, 30, 1.6], [-60, -70, 1.3], [25, -100, 1.5]]) S.add(mountain(x, z, s, 0xa9d6f2, 0xd8eefc));
    const igloo = new THREE.Group(); igloo.add(mesh(new THREE.SphereGeometry(4, 16, 8, 0, 6.3, 0, 1.57), lam(0xe6f3fd))); igloo.add(box(2.4, 2.4, 2.2, 0xd3e8f7, 4, 1.1, 0), box(0.2, 1.8, 1.4, 0x2b4560, 5.2, 0.9, 0)); igloo.position.set(-23, 0.6, -9); igloo.rotation.y = -0.4; S.add(box(16, 1.6, 14, white, -23, -0.2, -9), igloo);
    const birds = [[-19, 1], [-20, -2], [19, 15]].map(([x, z], i) => { const p = penguin([0xe5484d, 0xffc21a, 0x3fae5a][i]); p.position.set(x, 0.5, z); p.rotation.y = i === 2 ? 2.4 : 0; S.add(p); return p; });
    const glow = [0x4df0a8, 0x5fd4ff, 0xb98bff].map((c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(170, 26, 30, 1), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.position.set(135 - i * 12, 44 + i * 7, i * 60 - 60); m.rotation.y = Math.PI / 2 + (i - 1) * 0.5; S.add(m); return m; }); // 오로라
    sign(S, '🧊 북극', '#2467a8', -9.5, 5.5, 0); const snow = falling(S, 350, 0xffffff, 3.2);
    return (t, dt, lake, view) => { snow(dt, view.cam.position, 1); birds.forEach((p, i) => { p.userData.body.rotation.x = Math.sin(t * 4 + i) * 0.12; p.userData.wings.forEach((w, j) => (w.rotation.x = (j ? -1 : 1) * (0.4 + Math.abs(Math.sin(t * 5 + i)) * 0.5))); }); glow.forEach((m, i) => { const a = m.geometry.attributes.position; for (let k = 0; k < a.count; k++) a.setZ(k, Math.sin(a.getX(k) * 0.06 + t * 0.5 + i) * 6); a.needsUpdate = true; m.material.opacity = 0.24 + Math.sin(t * 0.7 + i * 2) * 0.08; }); };
  },
  boat(S, lake) {
    for (const [x, z, r] of ISLES) { S.add(cyl(r - 1, r + 1.5, 2.4, 0xf0dca0, x, 0, z, 20), cyl(r - 4, r - 2, 1.6, 0x63b553, x, 1.6, z, 16)); for (let i = 0; i < 3; i++) { const p = new THREE.Group(), a = i * 2.1; p.add(cyl(0.3, 0.45, 6, 0x9a6b3c, 0, 3, 0)); for (let j = 0; j < 6; j++) { const l = box(3, 0.16, 0.9, 0x2f9e52, 1.4, 0, 0), q = new THREE.Group(); q.add(l); q.position.y = 6; q.rotation.set(0, j * 1.05, -0.35); p.add(q); } p.position.set(x + Math.cos(a) * (r - 5), 2, z + Math.sin(a) * (r - 5)); S.add(p); } }
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; S.add(ball(0.9, i % 2 ? 0xe5484d : 0xffffff, Math.cos(a) * 97, 0.3, Math.sin(a) * 97)); } // 바다 끝 부표
    const b = boatMesh(); S.add(b);
    const flocks = lake.spots.map(() => Array.from({ length: 4 }, () => { const q = gull(); S.add(q); return q; }));
    return (t, dt, lk, view) => {
      const p = lk.me; b.position.set(p.x, view.bob0 + p.y, p.z); b.rotation.set(Math.sin(t * 1.3) * 0.03, -p.h, Math.sin(t * 1.7) * 0.03, 'YXZ');
      if (p.v > 4 && !p.air && Math.random() < dt * 20) view.burst(p.x - Math.cos(p.h) * 4, 0.2, p.z - Math.sin(p.h) * 4, 0xffffff, 2, 2);
      lk.spots.forEach((s, i) => { flocks[i].forEach((q, j) => { const a = t * 0.9 + j * 1.57 + i, r = 4 + (j % 2); q.position.set(s.x + Math.cos(a) * r, 6 + Math.sin(t * 2 + j) * 0.7 + j * 0.5, s.z + Math.sin(a) * r); q.rotation.y = -a - 1.57; q.userData.w.forEach((w, k) => (w.rotation.x = (k ? 1 : -1) * Math.sin(t * 9 + j) * 0.5)); }); if (Math.random() < dt * 5) view.burst(s.x + (Math.random() - 0.5) * 7, 0.2, s.z + (Math.random() - 0.5) * 7, 0xffffff, 3, 3); });
    };
  },
  storm(S) {
    // 돌 방파제와 등대
    for (let i = 0; i < 12; i++) S.add(box(1.94, 1.8, 6, i % 2 ? 0x77828f : 0x6b7682, i * 2 - 13, GROUND - 0.9, 0)); S.add(cyl(5, 5.6, 1.8, 0x7d8894, 10, GROUND - 0.89, 0, 20)); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, r = ball(1 + (i % 3) * 0.3, 0x56616d, i * 1.4 - 13, -0.2, s * 4.2); r.scale.y = 0.8; S.add(r); }
    S.add(cyl(ROCK.r - 2, ROCK.r, 2.6, 0x59646f, ROCK.x, 0, 0, 14)); for (let i = 0; i < 5; i++) S.add(cyl(2.4 - i * 0.2, 2.6 - i * 0.2, 3.4, i % 2 ? 0xffffff : 0xd6455a, ROCK.x, 3 + i * 3.4, 0, 16)); S.add(cyl(1.5, 1.5, 2, 0xfff0a0, ROCK.x, 19.4, 0, 12), cyl(0.2, 2, 1.6, 0xd6455a, ROCK.x, 21.2, 0, 12));
    const beam = new THREE.Mesh(new THREE.ConeGeometry(7, 70, 16, 1, true).translate(0, -35, 0).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, fog: false })); beam.position.set(ROCK.x, 19.4, 0); S.add(beam);
    const clouds = Array.from({ length: 16 }, (_, i) => { const c = still(box(26 + (i % 4) * 8, 5, 18, i % 2 ? 0x2c3442 : 0x363f50, Math.cos(i * 2.4) * (25 + i * 5), 40 + (i % 3) * 4, Math.sin(i * 2.4) * (25 + i * 5))); S.add(c); return c; });
    const waves = Array.from({ length: 22 }, (_, i) => { const m = mesh(new THREE.CylinderGeometry(1, 1, 12 + (i % 4) * 4, 8), lam(i % 3 ? 0x4c6a8c : 0x5d7f9f), 0, 0, 0); m.rotation.x = Math.PI / 2; m.scale.set(2.6, 1, 1.9); m.castShadow = false; const foam = box(0.8, 0.3, 11 + (i % 4) * 4, 0xe8f2fa, 0, 0, 0); foam.castShadow = false; const g = new THREE.Group(); g.add(m, foam); foam.position.y = 1.85; g.userData = { x: 20 + ((i * 17) % 75), z: ((i * 37) % 110) - 55, s: 6 + (i % 5) }; S.add(g); return g; });
    const zig = new THREE.Line(new THREE.BufferGeometry().setFromPoints([0, 1, 2, 3, 4, 5, 6].map((i) => new THREE.Vector3(0, 44 - i * 7.3, i % 2 ? 3 : -2 + i))), new THREE.LineBasicMaterial({ color: 0xfff7c0, transparent: true, fog: false })), zig2 = zig.clone(); zig2.position.x = 0.3; const bolt = new THREE.Group(); bolt.add(zig, zig2); bolt.visible = false; S.add(bolt);
    sign(S, '⛈️ 폭풍', '#3a4a78', -10, 5.5, 0); const rain = falling(S, 420, 0xbcd0e6, 30, 1.1); let side = 0;
    return (t, dt, lake, view) => {
      side += (lake.wind * 3 - side) * Math.min(1, dt * 4); rain(dt, view.cam.position, side); beam.rotation.y = t * 0.6; clouds.forEach((c, i) => (c.position.z += Math.sin(t * 0.2 + i) * dt));
      for (const w of waves) { const u = w.userData; u.x -= u.s * dt; if (u.x < 17 && Math.abs(u.z) < 10) { view.burst(u.x - 1, 1, u.z, 0xe8f2fa, 8, 8); u.x = 85; } if (u.x < -70) u.x = 85; w.position.set(u.x, -0.5 + Math.sin(t * 1.5 + u.z) * 0.5, u.z); }
      if (view.flash === 1) { bolt.position.set(45 + Math.random() * 25, 0, (Math.random() - 0.5) * 80); } bolt.visible = view.flash > 0.35;
    };
  },
};
