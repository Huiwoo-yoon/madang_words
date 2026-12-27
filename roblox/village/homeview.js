// 내 집 화면: 두 벽이 있는 방을 비스듬히 내려다본다. 가구 자리는 home.js, 벽지와 물건 그림은 friends/isoroom.js
import * as THREE from 'three';
import { character } from '../view.js?v=2ed70b07';
import { wash, stride } from '../hide/view.js?v=2ed70b07';
import { Crowd } from './crowd.js?v=2ed70b07';
import { Pet } from './pen.js?v=2ed70b07';
import { wash as washAll } from '../pet/bird.js?v=2ed70b07';
import { CELL, GAP } from './home.js?v=2ed70b07';

const SIZE = 0.72, FEET = 0.47, lam = (o) => new THREE.MeshLambertMaterial(o);
const pix = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
// 도트 그림의 점 하나하나를 작은 상자로 만들어 두께가 있는 인형으로 세운다
function voxels(im, size) {
  const W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, W, H).data, dots = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (px[i + 3] > 110) dots.push([x, y, px[i], px[i + 1], px[i + 2]]); } if (!dots.length) return new THREE.Group();
  const s = size / H, low = Math.max(...dots.map((d) => d[1])), m = new THREE.InstancedMesh(new THREE.BoxGeometry(s, s, Math.max(s * 1.5, 0.22)), lam({}), dots.length), o = new THREE.Matrix4(), col = new THREE.Color();
  dots.forEach(([x, y, r, gr, b], i) => { m.setMatrixAt(i, o.makeTranslation((x + 0.5 - W / 2) * s, (low - y + 0.5) * s, 0)); m.setColorAt(i, col.setRGB(r / 255, gr / 255, b / 255, THREE.SRGBColorSpace)); }); m.castShadow = m.receiveShadow = true; return m;
}

export class HomeView {
  constructor(renderer, home, pet) { // pet: 이 집에 사는 꼬꼬 (pen.js) 또는 null
    this.r = renderer; this.home = home; const S = (this.scene = new THREE.Scene()), { half: H, mat: M, front: F } = home, T = Iso.WH * CELL; S.background = new THREE.Color(0xffe9d2); this.cam = new THREE.PerspectiveCamera(40, 1, 0.1, 140);
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.1); sun.position.set(8, 24, 15); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -H * 1.6, right: H * 1.6, top: H * 1.6, bottom: -H * 1.6, near: 1, far: 70 }); sun.shadow.normalBias = 0.03; S.add(new THREE.HemisphereLight(0xffffff, 0xe6cbb0, 1.9), sun, sun.target);
    const add = (geo, mat, x, y, z, ry = 0, cast = false, to = S) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; m.castShadow = cast; to.add(m); return m; }, box = (w, h, d, c, x, y, z, to) => add(new THREE.BoxGeometry(w, h, d), lam({ color: c }), x, y, z, 0, false, to);
    // 바닥과 벽지, 벽 두께, 현관
    this.inner = []; const faces = home.rooms.map((o) => {
      add(new THREE.PlaneGeometry(H * 2, H * 2).rotateX(-Math.PI / 2), lam({ map: pix(Iso.floorTex(o.floor)) }), o.x, 0, o.z); box(H * 2 + GAP, 0.4, H * 2 + GAP, 0xa77a4f, o.x - GAP / 2, -0.21, o.z - GAP / 2); const paper = lam({ map: pix(Iso.wallTex(o.wall)) });
      return ['R', 'L'].map((s) => { // 벽 하나. 그 안에서는 앞이 +z, 가운데가 0. 문이 있으면 문 양옆과 문 위로 나눠 만든다
        const left = s === 'L', gap = o.gaps.includes(s), { half: D, top } = home.door, g = new THREE.Group(), base = new THREE.Group(); for (const q of [g, base]) { q.position.set(o.x - (left ? H : 0), 0, o.z - (left ? 0 : H)); q.rotation.y = left ? Math.PI / 2 : 0; S.add(q); }
        for (const [a, b, y] of gap ? [[-H, -D, 0], [D, H, 0], [-D, D, top]] : [[-H, H, 0]]) {
          const geo = new THREE.PlaneGeometry(b - a, T - y), uv = geo.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (a + uv.getX(i) * (b - a) + H) / (H * 2), (y + uv.getY(i) * (T - y)) / T); add(geo, paper, (a + b) / 2, (y + T) / 2, 0, 0, false, g);
          const a2 = !left && a === -H ? a - 0.3 : a, b2 = left && b === H ? b + 0.3 : b; box(b2 - a2, T - y + 0.08, 0.28, 0xf3ead9, (a2 + b2) / 2, (y + T) / 2 + 0.04, -0.15, g); if (gap && !y) box(b2 - a2, 0.5, 0.26, 0xe2d6c2, (a2 + b2) / 2, 0.25, -0.15, base);
        }
        if (gap) { for (const k of [-1, 1]) box(0.24, top, GAP + 0.2, 0x8a6240, k * (D + 0.02), top / 2, -0.15, g); box(D * 2 + 0.28, 0.26, GAP + 0.2, 0x8a6240, 0, top, -0.15, g); this.inner.push({ g, left, at: left ? o.x - H : o.z - H }); } return g;
      });
    });
    box(M * 2, 0.4, 2, 0xc99a63, 0, -0.21, F + 1); box(M * 1.5, 0.05, 1.1, 0xe5484d, 0, 0.01, F + 1.15); box(M * 1.3, 0.05, 0.85, 0xffb3a7, 0, 0.02, F + 1.15); // 발판 앞이 나가는 곳
    if (pet) { // 꼬꼬 마당
      const y = home.yard, w = y.x1 - y.x0 + 0.8, d = y.z1 - y.z0 + 0.8, cx = (y.x0 + y.x1) / 2, cz = (y.z0 + y.z1) / 2, post = (x, z) => box(0.16, 0.8, 0.16, 0xffffff, x, 0.3, z); box(w, 0.4, d, 0x8fd16a, cx, -0.21, cz);
      for (let i = 0; i <= 5; i++) post(cx - w / 2 + 0.1 + ((w - 0.2) * i) / 5, cz + d / 2 - 0.1); box(w, 0.12, 0.08, 0xffffff, cx, 0.42, cz + d / 2 - 0.1); for (const s of [-1, 1]) box(0.08, 0.12, d, 0xffffff, cx + s * (w / 2 - 0.1), 0.42, cz); this.pet = new Pet(pet, y); S.add(this.pet.g);
    }
    // 가구. 앞면과 옆면 무늬는 상자 순서(+x -x +y -y +z -z)에 맞춘다
    const maps = {}, map = (n, c) => (maps[n + c] ||= pix(canvasOf(Iso.tex(n), c))), skin = (c, t) => (t && Iso.tex(t) ? lam({ map: map(t, c) }) : lam({ color: c }));
    for (const b of home.boxes) { const x = skin(b.side || b.c, b.ts), z = skin(b.front || b.c, b.tf), geo = new THREE.BoxGeometry(b.w, b.h, b.d); if (b.tt && b.turn) { const uv = geo.attributes.uv; for (let i = 8; i < 12; i++) uv.setXY(i, 1 - uv.getY(i), 1 - uv.getX(i)); } add(geo, [x, x, skin(b.top || b.c, b.tt), lam({ color: b.c }), z, z], b.x, b.y + 0.002, b.z, 0, true); }
    for (const s of home.stands) { const im = Iso.sprite(ITEMS, s.i); if (!im) continue; const m = voxels(im, (im.height * Math.max(1, Math.round(22 / im.height)) * CELL) / 16); m.position.set(s.x, 0, s.z); m.rotation.y = Math.PI / 4 + (s.flip ? Math.PI : 0); S.add(m); }
    for (const w of home.walls) { const im = Iso.sprite(ITEMS, w.i); if (!im) continue; add(new THREE.PlaneGeometry(w.w, w.h), lam({ map: pix(canvasOf(im)), alphaTest: 0.4 }), w.left ? -w.at : w.at, w.y, 0.04, 0, false, faces[w.n][+w.left]); }
    this.crowd = new Crowd(S); this.sun = sun; this.man = new THREE.Group(); S.add(this.man); this.face = -Math.PI / 2; this.look = new THREE.Vector3(home.spawn.x, 1, F - H + 1); this.fit = () => this.resize(); addEventListener('resize', this.fit); this.resize();
  }
  resize() { this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix(); } // 화면 크기는 마을 화면이 맞춘다
  close() { removeEventListener('resize', this.fit); washAll(this.scene); this.sun.shadow.dispose(); this.sun.dispose(); }
  setMan(id, look) { wash(this.man); this.man.clear(); this.body = character(id, look); this.man.add(this.body); }
  draw(walker, dt, pals = [], say) {
    const p = walker.me, t = walker.t, k = Math.min(1, dt * 12); if (p.v > 0.5) { const to = Math.atan2(p.ctl.z, p.ctl.x); this.face += Math.atan2(Math.sin(to - this.face), Math.cos(to - this.face)) * k; } // 걷는 쪽을 본다
    this.man.position.set(p.x, p.y + FEET, p.z); this.man.rotation.y = -this.face; this.man.scale.setScalar(SIZE); stride(this.body, t, p.v > 0.5, p.air);
    this.pet?.draw(t, dt); this.crowd.draw(pals, p, this.body, say, t, performance.now());
    for (const w of this.inner) w.g.visible = (w.left ? p.x : p.z) > w.at; // 방 사이 벽은 그 뒤에 있을 때 낮춰서 나를 가리지 않게 한다
    const near = this.inner.length ? 1 : 0.8; if (near === 1) { this.sun.position.set(p.x + 8, 24, p.z + 15); this.sun.target.position.set(p.x, 0, p.z); } // 방이 여럿이면 해가 따라와서 가까운 곳에만 그림자를 만든다
    this.look.lerp(new THREE.Vector3(p.x * near, 1.3 + p.y * 0.4, p.z * near), Math.min(1, dt * 4)); const far = Math.min(34, Math.max(20, 15 / this.cam.aspect + 8));
    this.cam.position.set(this.look.x - Math.cos(p.a) * Math.cos(p.p) * far, this.look.y - Math.sin(p.p) * far, this.look.z - Math.sin(p.a) * Math.cos(p.p) * far); this.cam.lookAt(this.look); this.r.render(this.scene, this.cam);
  }
}
function canvasOf(im, back) { // back: 그림의 빈 곳에 채울 색
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (back) { g.fillStyle = back; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0); return c;
}
