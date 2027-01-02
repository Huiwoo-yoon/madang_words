// 마을의 꼬꼬 우리: '꼬꼬 키우기'에서 키우는 아이가 우리 안을 돌아다닌다. 저장은 읽기만 하고 바꾸지 않는다
import * as THREE from 'three';
import { bird, egg } from '../pet/bird.js?v=015fdb33';
import { KINDS, STAGES, load, fresh as never, catchUp, troubles, stageOf, grown } from '../pet/pet.js?v=015fdb33';

const SCALE = [0.75, 0.75, 0.8, 0.85], FAR = 60; // SCALE: 달걀, 병아리, 중병아리, 닭
export function bubble(text) { // 말풍선. 길면 줄을 바꾼다 (띄어쓴 곳에서, 없으면 글자에서)
  const c = document.createElement('canvas'), g = c.getContext('2d'), MOST = 400, lines = ['']; g.font = '44px Jua, sans-serif'; const wide = (s) => g.measureText(s).width;
  for (const word of text.split(/(?<= )/)) for (const bit of wide(word) > MOST ? [...word] : [word]) { if (lines.at(-1) && wide(lines.at(-1) + bit.trimEnd()) > MOST) lines.push(''); lines[lines.length - 1] += bit; }
  const more = (lines.length - 1) * 50, w = (c.width = Math.ceil(Math.max(...lines.map((s) => wide(s.trimEnd())))) + 56); c.height = 96 + more; g.font = '44px Jua, sans-serif'; g.fillStyle = '#17324d'; g.beginPath(); g.roundRect(0, 0, w, 80 + more, 26); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(5, 5, w - 10, 70 + more, 22); g.fill(); g.beginPath(); g.moveTo(w / 2 - 12, 74 + more); g.lineTo(w / 2 + 12, 74 + more); g.lineTo(w / 2, 94 + more); g.fill();
  g.fillStyle = '#17324d'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((s, i) => g.fillText(s.trimEnd(), w / 2, 42 + i * 50)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set((w / 96) * 0.75, (c.height / 96) * 0.75, 1); s.center.set(0.5, 0); return s;
}
// 내 꼬꼬의 지금 모습. share: 모임 친구에게 보여 줄 것 (단계와 종류만. 지어 준 이름은 넣지 않는다)
export function myPet() {
  const fresh = never(localStorage), s = load(localStorage, Date.now(), () => 0).list.filter((p) => p.sp === 'hen').reduce((a, b) => (b.stage > a.stage ? b : a)); /* 제일 많이 자란 닭 */ catchUp(s, Date.now()); const bad = troubles(s)[0], name = s.stage ? s.name || KINDS[s.kind].name : '달걀';
  const now = fresh ? '달걀을 품어 볼까요?' : s.ready ? (s.stage ? '알을 낳으려고 해요!' : '곧 태어나요!') : bad ? `${bad.icon} ${bad.say}` : s.asleep ? '💤 쿨쿨' : '', say = `${s.stage ? `${name} (${stageOf(s).name})` : name}${now ? ` · ${now}` : s.stage ? ' · 기분이 좋아요!' : ' · 따뜻하게 품고 있어요'}`;
  return { stage: s.stage, kind: s.kind, crack: s.ready ? 3 : Math.floor(grown(s) * 3), asleep: s.asleep, still: s.ready || !!bad || s.asleep, now, say, share: fresh ? null : { stage: s.stage, kind: s.kind } };
}
export const palPet = (p) => (STAGES[p?.stage] && KINDS[p.kind] ? { stage: p.stage, kind: p.kind, crack: 0, now: '' } : null); // 친구의 미니룸에 적힌 꼬꼬

export class Pet {
  constructor(p, area) { // p: myPet()이나 palPet(), area: 돌아다니는 곳 { x0, x1, z0, z1 }
    this.p = p; this.area = area; this.g = new THREE.Group(); this.pet = new THREE.Group(); this.g.add(this.pet); this.at = { x: (area.x0 + area.x1) / 2, z: area.z1 - 0.4, a: 0.4 }; this.go = null; this.wait = 1; this.k = SCALE[p.stage]; this.pet.scale.setScalar(this.k);
    this.body = p.stage ? bird(p.stage, p.kind) : egg(p.kind, p.crack); this.pet.add(this.body); this.still = !p.stage || p.still;
    if (!p.stage) { this.at.a = 0; this.body.position.y = 0.95; const nest = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.28, 8, 20).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe8b94c })); nest.position.y = 0.3; nest.castShadow = true; this.pet.add(nest); }
    if (p.now) { this.talk = bubble(p.now); this.talk.position.y = (this.body.userData.tall ?? 1.75) * this.k + 0.35; this.g.add(this.talk); }
  }
  draw(t, dt) {
    const { at, p, area: A } = this, u = this.body.userData; let walk = false;
    if (!p.stage) this.body.rotation.z = Math.max(0, Math.sin(t * 1.3) - 0.7) * Math.sin(t * 24) * 0.3;
    else {
      if (!this.still && !this.go && (this.wait -= dt) < 0) { this.wait = 1.5 + Math.random() * 3; this.go = { x: A.x0 + Math.random() * (A.x1 - A.x0), z: A.z0 + Math.random() * (A.z1 - A.z0) }; }
      if (this.go) { const dx = this.go.x - at.x, dz = this.go.z - at.z, q = Math.hypot(dx, dz), v = Math.min(q, dt * 1.3); if (q < 0.05) this.go = null; else { walk = true; at.x += (dx / q) * v; at.z += (dz / q) * v; const to = Math.atan2(dx, dz); at.a += Math.atan2(Math.sin(to - at.a), Math.cos(to - at.a)) * Math.min(1, dt * 8); } }
      const doze = !!p.asleep, nap = doze ? u.leg * 0.95 : 0, peck = !walk && !this.still && Math.sin(t * 0.7) > 0.55, shut = doze || t % 3.4 < 0.13; u.torso.position.y = u.up - nap; u.torso.rotation.x = peck ? 0.55 + Math.sin(t * 13) * 0.2 : 0; u.torso.rotation.z = walk ? Math.sin(t * 13) * 0.09 : 0; u.head.rotation.x = doze ? 0.3 : this.still ? 0.25 : 0;
      u.head.rotation.z = walk || doze ? 0 : Math.sin(t * 0.55) * 0.2; u.legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(t * 13 + i * Math.PI) * 0.6 : 0; l.visible = !doze; }); u.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.12 + Math.sin(t * 2.6) * 0.03))); u.shut.visible = shut; u.open.visible = !shut; this.body.position.y = walk ? Math.abs(Math.sin(t * 13)) * 0.09 : 0;
    }
    this.pet.position.set(at.x, 0.08, at.z); this.pet.rotation.y = at.a; if (this.talk) { this.talk.position.x = at.x; this.talk.position.z = at.z; }
  }
}
export class Pen { // 마을의 우리. 집과 물통을 비켜 앞마당에서만 논다. 우리 안의 자리는 앞이 +z
  constructor(d) { const p = myPet(); this.d = d; this.say = p.say; this.share = p.share; this.pet = new Pet(p, p.stage ? { x0: -3.6, x1: 1.2, z0: 1, z1: 3.2 } : { x0: -0.9, x1: -0.9, z0: 3, z1: 3 }); this.g = this.pet.g; this.g.position.set(d.x, 0, d.z); this.g.rotation.y = Math.atan2(d.dx, d.dz); }
  draw(me, t, dt, eye) { // eye: 카메라 자리
    this.g.visible = Math.hypot(me.x - this.d.x, me.z - this.d.z) < FAR; if (!this.g.visible) return; this.pet.draw(t, dt); if (this.pet.talk) this.pet.talk.visible = Math.hypot(eye.x - this.d.x, eye.z - this.d.z) > 7; // 코앞의 말풍선이 화면을 가리지 않게
  }
}
