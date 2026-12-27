// 술래 알바생들이 돋보기를 들고 덤불을 뒤지는 작은 장면. 게임 화면과 따로 그린다.
import * as THREE from 'three';
import { character, box, lam, CHARS } from '../view.js?v=ffd4df70';
import { Batch, LOOK } from './scenes.js?v=ffd4df70';

const SHOWN = 6, GAP = 4.2; // 화면에 보이는 알바생 수 한계 (버는 돈은 전부 계산된다)
export class Farm {
  constructor(canvas) {
    this.canvas = canvas; this.t = 0; this.speed = 1; this.men = []; this.size = '';
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const S = (this.scene = new THREE.Scene()); S.background = new THREE.Color(0xa8e0ff); this.cam = new THREE.PerspectiveCamera(25, 1, 0.1, 140);
    S.add(new THREE.HemisphereLight(0xffffff, 0x8fbf7a, 2.3)); const sun = new THREE.DirectionalLight(0xfff2d6, 1.8); sun.position.set(-3, 8, 7); S.add(sun, box(120, 1, 40, 0x7ccf5f, 0, -0.5, 0));
  }
  // alba = [알바생, 시급, 빠른 발, 팁, 소문] 단계
  set(alba) {
    this.speed = Math.min(3, 1 + 0.2 * alba[2]); const n = Math.min(SHOWN, alba[0]), ids = Object.keys(CHARS); if (n === this.men.length) return;
    for (const m of this.men) this.scene.remove(m.g); this.men = []; this.size = '';
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(), b = new Batch(); g.position.x = (i - (n - 1) / 2) * GAP; b.prop(LOOK.play.soft, 0.9, -0.6, i % 4, i, 1.1); g.add(b.build(false));
      const kid = character(ids[(i + 1) % 4], [0, 0, 1 + (i % 7), 0]), man = character(ids[i % 4], [1, 1, 0, 0]); kid.scale.setScalar(0.75); man.scale.setScalar(0.85); man.position.set(-1.1, 0.55, 0.6); for (const k of [kid, man]) k.userData.legs.forEach((l) => (l.rotation.z = Math.PI / 2));
      const lens = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.08, 8, 20), lam(0xffd84a)), stick = box(0.1, 0.6, 0.1, 0x7a4d2b, 0, -0.6, 0); ring.rotation.y = Math.PI / 2; lens.add(ring, stick); lens.position.set(1.05, 1.5, 0.74); man.add(lens);
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 16), lam(0xffc21a, { emissive: 0x7a5200 })); coin.rotation.x = Math.PI / 2; g.add(kid, man, coin); this.scene.add(g); this.men.push({ g, kid, man, lens, coin, at: i * 0.37 });
    }
  }
  draw(dt) {
    this.t += dt; const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || !this.men.length) return;
    if (this.size !== w + 'x' + h) { this.size = w + 'x' + h; this.r.setSize(w, h, false); const H = Math.max(5.4, ((this.men.length * GAP + 2) * h) / w); this.cam.aspect = w / h; this.cam.position.set(0, 5, H / 2 / Math.tan((12.5 * Math.PI) / 180)); this.cam.lookAt(0, 1.8, 0); this.cam.updateProjectionMatrix(); }
    for (const m of this.men) { // 살금살금 다가가면 아이가 폴짝 튀어나오고 돈이 나온다
      const p = (this.t * this.speed * 0.28 + m.at) % 1, walk = Math.min(1, p / 0.5), up = p > 0.55 ? Math.sin(((p - 0.55) / 0.45) * Math.PI) : 0;
      m.man.position.x = -1.9 + walk * 0.8; m.man.rotation.y = 0.25 + Math.sin(p * 20) * 0.12; m.man.userData.legs.forEach((l, i) => (l.rotation.z = Math.PI / 2 + (p < 0.5 ? Math.sin(p * 60 + i * Math.PI) * 0.45 : 0))); m.lens.position.y = 1.5 + Math.sin(p * 25) * 0.15;
      m.kid.position.set(0.9, 0.1 + up * 1.5, -0.6); m.kid.rotation.y = -Math.PI / 2 + Math.sin(this.t * 5 + m.at) * 0.3; m.coin.visible = up > 0; m.coin.position.set(-0.2, 2.6 + (p - 0.55) * 4, 0.4); m.coin.rotation.z = this.t * 6;
    }
    this.r.render(this.scene, this.cam);
  }
}
