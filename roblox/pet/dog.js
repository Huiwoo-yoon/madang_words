// 강아지의 3D 모양. 부품 이름은 bird.js와 같아서 view.js가 똑같이 움직인다 (wings는 귀, 다리는 넷)
import * as THREE from 'three';
import { fluff, ball, mesh, shiny, face } from './bird.js?v=015fdb33';
import { DOGS } from './pet.js?v=015fdb33';

// 자라는 단계마다의 몸 크기 (아기, 큰 강아지, 어른)
const SHAPE = [null,
  { body: [0.44, 0.42, 0.54], up: 0.68, head: 0.47, at: [1.2, 0.46], leg: 0.32, eye: 0.095 },
  { body: [0.42, 0.42, 0.66], up: 0.88, head: 0.43, at: [1.52, 0.64], leg: 0.52, eye: 0.08 },
  { body: [0.48, 0.47, 0.78], up: 1.02, head: 0.44, at: [1.76, 0.78], leg: 0.62, eye: 0.075 },
];
export function dog(stage, kind, sex) {
  const K = DOGS[kind], S = SHAPE[stage], low = K.name === '웰시코기' ? 0.45 * S.leg : 0, up = S.up - low, top = S.at[0] - low, leg = S.leg - low, h = S.head, [bx, by, bz] = S.body, fur = K.name === '푸들' ? 0.15 : K.name === '말티즈' ? 0.12 : 0.07, dark = new THREE.Color(K.color).getHSL({}).l < 0.35, tip = new THREE.Color(K.color).lerp(new THREE.Color(0xffffff), dark ? 0.1 : 0.25).getHex();
  const g = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(), at = (m, x, y, z) => { m.position.set(x, y, z); return m; }; g.add(torso); torso.position.y = up;
  torso.add(fluff(bx, by, bz, K.color, fur, tip), at(fluff(bx * 0.74, by * 0.8, bz * 0.5, K.pale, fur, K.pale, 8), 0, -by * 0.2, bz * 0.6)); head.position.set(0, top - up, S.at[1]); torso.add(head);
  const neck = at(fluff(h * 0.66, h * 0.8, h * 0.66, K.color, fur, tip, 8), 0, (top - up) * 0.5, S.at[1] * 0.78); neck.rotation.x = 0.5; torso.add(neck);
  head.add(fluff(h, h * 0.94, h * 0.92, K.color, fur * 0.8, tip), at(fluff(h * 0.5, h * 0.36, h * 0.44, K.pale, fur * 0.5, K.pale, 8), 0, -h * 0.26, h * 0.86)); // 머리, 주둥이
  const open = new THREE.Group(), shut = new THREE.Group(); head.add(open, shut); face(head, open, shut, { h, front: h * 0.95 + fur * 0.5, eye: S.eye, dark, fur });
  const nz = h * 1.3 + fur * 0.5; head.add(mesh(ball(h * 0.17, h * 0.12, h * 0.1, 4), shiny(0x1d1714), 0, -h * 0.1, nz), mesh(ball(h * 0.13, h * 0.2, h * 0.04, 4), shiny(0xff7d92), 0, -h * 0.6, nz - h * 0.14)); // 코, 혀
  const stand = K.ears === 'up', ear = stand ? [0.16, 0.13, 0.08] : [0.1, 0.36, 0.2], shade = K.name === '비글' ? 0x5b3520 : new THREE.Color(K.color).multiplyScalar(0.88).getHex();
  const wings = [-1, 1].map((x) => { const p = new THREE.Group(), e = fluff(ear[0], ear[1] * (h / 0.44), ear[2], shade, fur * 0.7, tip, 7); e.position.y = (stand ? 0.7 : -0.62) * ear[1]; if (stand) { p.rotation.y = x * 0.3; p.add(at(fluff(0.085, 0.12, 0.06, shade, fur * 0.7, tip, 7), 0, 0.24, 0)); } p.add(e); p.position.set(x * h * (stand ? 0.6 : 0.92), h * (stand ? 0.82 : 0.5), 0); head.add(p); return p; });
  const tail = new THREE.Group(), curl = stand && K.name !== '웰시코기'; tail.position.set(0, by * 0.55, -bz * 0.95); if (K.name === '웰시코기') tail.add(fluff(0.13, 0.13, 0.13, K.color, fur, tip, 7)); else for (let i = 0; i < 4; i++) { const a = curl ? i * 0.75 : i * 0.15; tail.add(at(fluff(0.12, 0.14, 0.12, i > 2 ? K.pale : K.color, fur, tip, 6), 0, curl ? Math.sin(a + 0.4) * 0.3 : 0.1 + i * 0.16, curl ? -0.05 + (1 - Math.cos(a)) * 0.2 : -0.08 - i * 0.1)); } torso.add(tail);
  const collar = mesh(new THREE.TorusGeometry(h * 0.78 + fur * 0.5, 0.05, 8, 28), shiny(sex === 'm' ? 0x2f7de0 : 0xf0569a), 0, (top - up) * 0.42, S.at[1] * 0.76); collar.rotation.x = Math.PI / 2 + 0.5; torso.add(collar); // 목걸이: 암컷 분홍, 수컷 파랑
  const legs = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => { const p = new THREE.Group(), L = leg + 0.1; p.add(at(fluff(0.13, L * 0.55, 0.14, K.color, fur * 0.6, tip, 6), 0, -L * 0.45, 0), at(fluff(0.15, 0.1, 0.19, K.pale, fur * 0.5, K.pale, 6), 0, -L + 0.1, 0.05)); p.position.set(x * bx * 0.6, L, z * bz * 0.62); g.add(p); return p; }); // 마주 보는 다리끼리 같이 움직이게 놓은 순서
  shut.visible = false; g.userData = { torso, head, open, shut, wings, legs, tail, up, leg, tall: top + h, flap: stand ? -0.25 : 1, lean: 0.35, reach: 0.42 + bz * 0.9 }; return g;
}
