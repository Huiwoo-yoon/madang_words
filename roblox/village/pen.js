// 마을의 꼬꼬 우리: '꼬꼬 키우기'에서 키우는 아이가 우리 안을 돌아다닌다. 저장은 읽기만 하고 바꾸지 않는다
import * as THREE from 'three';
import { bird, egg } from '../pet/bird.js?v=f726860a';
import { KINDS, load, catchUp, troubles, stageOf, grown } from '../pet/pet.js?v=f726860a';

const SCALE = [0.75, 0.75, 0.8, 0.85], FAR = 60; // SCALE: 달걀, 병아리, 중병아리, 닭
function bubble(text) { // 말풍선
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.height = 96; g.font = '44px Jua, sans-serif'; const w = (c.width = Math.ceil(g.measureText(text).width) + 56); g.font = '44px Jua, sans-serif'; g.fillStyle = '#17324d'; g.beginPath(); g.roundRect(0, 0, w, 80, 26); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(5, 5, w - 10, 70, 22); g.fill(); g.beginPath(); g.moveTo(w / 2 - 12, 74); g.lineTo(w / 2 + 12, 74); g.lineTo(w / 2, 94); g.fill();
  g.fillStyle = '#17324d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 42); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set((w / 96) * 0.75, 0.75, 1); s.center.set(0.5, 0); return s;
}
export class Pen {
  constructor(d) { // d: 우리의 문. 우리 안의 자리는 앞이 +z
    this.g = new THREE.Group(); this.g.position.set(d.x, 0, d.z); this.g.rotation.y = Math.atan2(d.dx, d.dz); this.d = d; this.at = { x: -1.5, z: 2.4, a: 0.4 }; this.go = null; this.wait = 1;
    const fresh = !localStorage.getItem('ppung.pet'), s = (this.s = load(localStorage, Date.now(), () => 0)); catchUp(s, Date.now()); const bad = troubles(s)[0], name = s.stage ? s.name || KINDS[s.kind].name : '달걀';
    const now = fresh ? '달걀을 품어 볼까요?' : s.ready ? (s.stage ? '알을 낳으려고 해요!' : '곧 태어나요!') : bad ? `${bad.icon} ${bad.say}` : s.asleep ? '💤 쿨쿨' : ''; this.say = `${s.stage ? `${name} (${stageOf(s).name})` : name}${now ? ` · ${now}` : s.stage ? ' · 기분이 좋아요!' : ' · 따뜻하게 품고 있어요'}`;
    this.pet = new THREE.Group(); this.g.add(this.pet); this.body = s.stage ? bird(s.stage, s.kind) : egg(s.kind, s.ready ? 3 : Math.floor(grown(s) * 3)); this.pet.add(this.body); this.k = SCALE[s.stage]; this.pet.scale.setScalar(this.k); this.still = !s.stage || s.ready || !!bad || s.asleep;
    if (!s.stage) { Object.assign(this.at, { x: -0.9, z: 2.6, a: 0 }); this.body.position.y = 0.95; const nest = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.28, 8, 20).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe8b94c })); nest.position.y = 0.3; nest.castShadow = true; this.pet.add(nest); }
    if (now) { this.talk = bubble(now); this.talk.position.y = (this.body.userData.tall ?? 1.75) * this.k + 0.35; this.g.add(this.talk); }
  }
  draw(me, t, dt, eye) { // eye: 카메라 자리
    const { at, s } = this, u = this.body.userData; this.g.visible = Math.hypot(me.x - this.d.x, me.z - this.d.z) < FAR; if (!this.g.visible) return; let walk = false;
    if (!s.stage) this.body.rotation.z = Math.max(0, Math.sin(t * 1.3) - 0.7) * Math.sin(t * 24) * 0.3;
    else {
      if (!this.still && !this.go && (this.wait -= dt) < 0) { this.wait = 1.5 + Math.random() * 3; this.go = { x: -3.6 + Math.random() * 4.8, z: 1 + Math.random() * 2.2 }; } // 집과 물통을 비켜 앞마당에서만 논다
      if (this.go) { const dx = this.go.x - at.x, dz = this.go.z - at.z, q = Math.hypot(dx, dz), v = Math.min(q, dt * 1.3); if (q < 0.05) this.go = null; else { walk = true; at.x += (dx / q) * v; at.z += (dz / q) * v; const to = Math.atan2(dx, dz); at.a += Math.atan2(Math.sin(to - at.a), Math.cos(to - at.a)) * Math.min(1, dt * 8); } }
      const doze = s.asleep, nap = doze ? u.leg * 0.95 : 0, peck = !walk && !this.still && Math.sin(t * 0.7) > 0.55, shut = doze || t % 3.4 < 0.13; u.torso.position.y = u.up - nap; u.torso.rotation.x = peck ? 0.55 + Math.sin(t * 13) * 0.2 : 0; u.torso.rotation.z = walk ? Math.sin(t * 13) * 0.09 : 0; u.head.rotation.x = doze ? 0.3 : this.still ? 0.25 : 0;
      u.head.rotation.z = walk || doze ? 0 : Math.sin(t * 0.55) * 0.2; u.legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(t * 13 + i * Math.PI) * 0.6 : 0; l.visible = !doze; }); u.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.12 + Math.sin(t * 2.6) * 0.03))); u.shut.visible = shut; u.open.visible = !shut; this.body.position.y = walk ? Math.abs(Math.sin(t * 13)) * 0.09 : 0;
    }
    this.pet.position.set(at.x, 0.08, at.z); this.pet.rotation.y = at.a; if (this.talk) { this.talk.visible = Math.hypot(eye.x - this.d.x, eye.z - this.d.z) > 7; /* 코앞의 말풍선이 화면을 가리지 않게 */ this.talk.position.x = at.x; this.talk.position.z = at.z; }
  }
}
