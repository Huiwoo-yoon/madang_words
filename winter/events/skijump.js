// ===== 스키점프 (K-120) : 타이밍 점프 → 균형 잡기 → 텔레마크 착지 =====
const SJ = {
  K: 120,
  // 착지 언덕: 경사각(라디안)을 x(m)에 따라 정하고 적분해 높이 표를 만든다
  build() {
    const deg = Math.PI / 180, hs = [3], ds = [0];
    let h = 3, d = 0;   // 도약대 끝은 언덕보다 3m 높다
    for (let x = 1; x <= 260; x++) {
      let a;
      if (x < 45) a = lerp(4, 36, smooth(0, 45, x));
      else if (x < 115) a = 36;
      else if (x < 190) a = lerp(36, 2, smooth(115, 190, x));
      else a = 2;
      const t = Math.tan(a * deg);
      h += t; d += Math.sqrt(1 + t * t);
      hs.push(h); ds.push(d);
    }
    this.hs = hs; this.ds = ds;
  },
  hill(x) { if (x <= 0) return 3 * clamp(1 + x / 3, 0, 1); const i = Math.min(259, Math.floor(x)), f = x - i; return lerp(this.hs[i], this.hs[i + 1], f); },
  dist(x) { if (x <= 0) return 0; const i = Math.min(259, Math.floor(x)), f = x - i; return lerp(this.ds[i], this.ds[i + 1], f); },
  // 비행 물리 한 걸음. b = 균형(0~1)
  step(s, b, dt) {
    const v = Math.hypot(s.vx, s.vy);
    const lift = 0.0082 * (0.65 + 0.35 * b) * v * v;
    const drag = 0.0021 * v * v;
    s.vx += (-drag * s.vx / v) * dt;
    s.vy += (-9.8 + lift - drag * s.vy / v) * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
  },
};
SJ.build();

EVENTS.push({
  id: 'jump', name: '스키점프', icon: '🎿', lower: false,
  desc: '거대한 점프대에서 하늘로!<br>도약 타이밍, 공중 균형, 착지 자세로 점수가 결정돼요.',
  controls: [['<span class="kbd">SPACE</span>', '① 도약대 끝 초록칸에서 점프'], ['<span class="kbd">←</span> / <span class="kbd">→</span>', '② 바늘이 가운데에 오도록 균형 잡기'], ['<span class="kbd">SPACE</span>', '③ "착지!" 가 뜨면 눌러서 텔레마크 착지']],
  pad: ['A', 'L', 'R'],
  fmt: v => v.toFixed(1) + '점',
  sim: s => { const d = 104 + s * 26 + rand(-3, 4); return 60 + (d - 120) * 1.8 + rand(50, 56); },
  create(ctx) { return new SkiJump(ctx, this); },
});

class SkiJump {
  constructor(ctx, ev) {
    this.ctx = ctx; this.ev = ev; this.t = 0; this.result = null;
    this.phase = 'ready';      // ready → inrun → flight → landed
    this.s = 0; this.v = 0; this.inLen = 92; this.ideal = 89; this.q = 0;
    this.bal = 0; this.wind = 0; this.balSum = 0; this.balN = 0;
    this.f = null; this.tele = false; this.msg = ''; this.msgT = 0; this.landT = 0;
    this.camX = -60; this.camY = 40; this.trail = [];
  }
  // 도약대(inrun) 위치: 끝이 (0,0), 35도 경사 → 끝 10m는 11도
  inrunPos(s) {
    const deg = Math.PI / 180, L = this.inLen, flat = 10;
    if (s >= L - flat) { const r = L - s; return { x: -r * Math.cos(11 * deg), y: r * Math.sin(11 * deg), a: 11 * deg }; }
    const ex = -flat * Math.cos(11 * deg), ey = flat * Math.sin(11 * deg), r = L - flat - s;
    return { x: ex - r * Math.cos(35 * deg), y: ey + r * Math.sin(35 * deg), a: 35 * deg };
  }
  say(m, t = 1.2) { this.msg = m; this.msgT = t; }
  update(dt) {
    this.t += dt; this.msgT -= dt;
    if (this.phase === 'ready') {
      if (this.t > 1.2) { this.phase = 'inrun'; this.say('출발!', 0.8); Sfx.go(); }
    } else if (this.phase === 'inrun') {
      this.v = Math.min(25.5, this.v + 6.2 * dt); this.s += this.v * dt;
      if (Input.tap('A') && this.s > this.inLen - 14) this.takeoff(1 - Math.abs(this.s - this.ideal) / 4.5);
      else if (Input.tap('A')) { this.say('아직이에요! 끝 초록칸에서', 0.8); }
      if (this.s >= this.inLen) this.takeoff(0.05, true);
    } else if (this.phase === 'flight') {
      // 균형: 바람이 바늘을 흔들고, 기울어진 쪽으로 더 넘어가려 함 → ←/→ 로 바로잡기
      this.wind += rand(-1, 1) * 2.2 * dt; this.wind = clamp(this.wind * (1 - 0.6 * dt), -0.7, 0.7);
      let push = 0; if (Input.is('L')) push -= 1; if (Input.is('R')) push += 1;
      this.bal += (this.wind + this.bal * 0.7 + push * 1.7) * dt;
      this.bal = clamp(this.bal, -1, 1);
      const b = 1 - Math.abs(this.bal);
      this.balSum += b; this.balN++;
      SJ.step(this.f, b, dt);
      this.trail.push([this.f.x, this.f.y]); if (this.trail.length > 40) this.trail.shift();
      const alt = this.f.y + SJ.hill(this.f.x);
      if (alt < 6 && Input.tap('A') && !this.tele) { this.tele = true; }
      if (alt <= 0) this.land();
    } else if (this.phase === 'landed') {
      this.f.x += this.f.vx * dt; this.f.vx = Math.max(0, this.f.vx - 7 * dt);
      this.f.y = -SJ.hill(this.f.x);
      this.landT += dt;
      if (this.landT > 2.2 && !this.result) this.result = [{ player: true, value: this.score, note: this.dist.toFixed(1) + 'm' }];
    }
  }
  takeoff(q, late) {
    this.q = clamp(q, 0, 1);
    const p = this.inrunPos(this.inLen), a = -11 * Math.PI / 180;
    this.f = { x: p.x, y: p.y, vx: this.v * Math.cos(a), vy: this.v * Math.sin(a) + 2.0 * this.q };
    this.phase = 'flight';
    this.say(late ? '늦었어요…' : this.q > 0.85 ? 'PERFECT 도약!' : this.q > 0.5 ? '좋은 도약!' : '아쉬운 도약', 1.1);
    (this.q > 0.85 ? Sfx.perfect() : Sfx.good());
  }
  land() {
    this.phase = 'landed';
    this.f.y = -SJ.hill(this.f.x);
    this.dist = Math.round(SJ.dist(this.f.x) * 2) / 2;
    const avgB = this.balSum / Math.max(1, this.balN);
    const style = this.tele ? 54 + avgB * 5.5 : 46 + avgB * 3;
    this.style = Math.round(style * 2) / 2;
    this.score = Math.max(0, 60 + (this.dist - SJ.K) * 1.8 + this.style);
    this.say((this.tele ? '텔레마크 착지! ' : '두 발 착지 ') + this.dist.toFixed(1) + 'm', 3);
    Sfx.bump(); Sfx.cheer();
  }
  draw(g, dt) {
    // 카메라: 선수 따라가기
    let px, py;
    if (this.phase === 'ready' || this.phase === 'inrun') { const p = this.inrunPos(this.s); px = p.x; py = p.y; }
    else { px = this.f.x; py = this.f.y; }
    const zoom = 7.2;
    this.camX = lerp(this.camX, px, 0.12); this.camY = lerp(this.camY, py, 0.12);
    const ox = W * 0.42 - this.camX * zoom, oy = H * 0.5 + this.camY * zoom;
    const X = x => ox + x * zoom, Y = y => oy - y * zoom;
    const spx = clamp(X(px), 150, W - 150), spy = clamp(Y(py), 200, H - 60);   // 선수 화면 위치 (안내를 옆에 붙임)
    Art.sky(g, '#0a2150', '#3f7bc0', '#cfe6fb');
    Art.sun(g, 1080, 120, 280);
    Art.mountains(g, this.camX * 0.6, 470 + this.camY * 0.6, 300, 7.7, '#6d8fbb');
    Art.mountains(g, this.camX * 1.4, 560 + this.camY * 1.4, 230, 2.9, '#4e719f');
    Art.forest(g, this.camX * 2.6, 640 + this.camY * 2.4, 1, '#26524a', 40, 5);
    // 착지 언덕
    g.beginPath(); g.moveTo(X(-2), Y(0));
    for (let x = 0; x <= 260; x += 2) g.lineTo(X(x), Y(-SJ.hill(x)));
    g.lineTo(X(260), H + 2000); g.lineTo(X(-2), H + 2000); g.closePath();
    const hg = g.createLinearGradient(0, Y(0), 0, Y(-140)); hg.addColorStop(0, '#f5faff'); hg.addColorStop(1, '#c9ddf1');
    g.fillStyle = hg; g.fill();
    // 거리 표시선 (10m마다), K점(빨강)
    for (let m = 60; m <= 150; m += 10) {
      let x = 0; while (SJ.dist(x) < m) x += 0.25;
      const y = -SJ.hill(x);
      g.strokeStyle = m === SJ.K ? '#e0303f' : m === 140 ? '#1f5fd6' : 'rgba(40,90,170,0.45)'; g.lineWidth = m === SJ.K ? 5 : 3;
      g.beginPath(); g.moveTo(X(x) - 6, Y(y) + 1); g.lineTo(X(x) + 6, Y(y) + 22); g.stroke();
      Art.text(g, m + (m === SJ.K ? ' K' : ''), X(x) + 14, Y(y) + 30, 16, m === SJ.K ? '#e0303f' : '#335', 'left', 800);
    }
    // 도약대 탑
    const top = this.inrunPos(0), end = this.inrunPos(this.inLen);
    g.strokeStyle = '#5b6b80'; g.lineWidth = 6;
    for (let s = 6; s < this.inLen; s += 14) { const p = this.inrunPos(s); g.beginPath(); g.moveTo(X(p.x), Y(p.y) + 6); g.lineTo(X(p.x), Y(p.y) + 6 + 34 * zoom); g.stroke(); }
    g.strokeStyle = '#2f3a4a'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); for (let s = 0; s <= this.inLen; s += 2) { const p = this.inrunPos(s); s ? g.lineTo(X(p.x), Y(p.y) + 6) : g.moveTo(X(p.x), Y(p.y) + 6); } g.stroke();
    g.strokeStyle = '#e8f2ff'; g.lineWidth = 5;
    g.beginPath(); for (let s = 0; s <= this.inLen; s += 2) { const p = this.inrunPos(s); s ? g.lineTo(X(p.x), Y(p.y) + 1) : g.moveTo(X(p.x), Y(p.y) + 1); } g.stroke();
    // 도약 구간 표시
    const z0 = this.inrunPos(this.ideal - 3.2), z1 = this.inrunPos(Math.min(this.inLen, this.ideal + 3.2));
    g.strokeStyle = '#26d07c'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(z0.x), Y(z0.y) - 2); g.lineTo(X(z1.x), Y(z1.y) - 2); g.stroke();
    // 비행 궤적
    if (this.trail.length > 1) {
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.setLineDash([6, 8]);
      g.beginPath(); this.trail.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); g.setLineDash([]);
    }
    // 선수
    const nat = NATIONS.KOR, s = 1.25;
    if (this.phase === 'ready' || this.phase === 'inrun') {
      const p = this.inrunPos(this.s);
      g.save(); g.translate(X(p.x), Y(p.y)); g.rotate(p.a);
      Art.athlete(g, 0, 0, s, { torso: 1.35, head: -0.9, thF: 1.6, shF: -0.4, thB: 1.5, shB: -0.5, arF: -0.25, faF: -0.4, arB: -0.35, faB: -0.5 }, nat, { ground: true, ski: true, skiLen: 70, skiCol: '#1f5fd6' });
      g.restore();
    } else {
      const fa = Math.atan2(-this.f.vy, this.f.vx);
      g.save(); g.translate(X(this.f.x), Y(this.f.y));
      if (this.phase === 'flight') {
        g.rotate(fa + this.bal * 0.35);
        // 공중 V자세: 몸을 스키 위로 길게
        Art.athlete(g, 0, 0, s, { torso: 1.42, head: -0.6, thF: -1.35, shF: -1.4, thB: -1.4, shB: -1.45, arF: -1.35, faF: -1.45, arB: -1.3, faB: -1.4 }, nat, { ski: true, skiLen: 70, skiAng: -0.3, skiCol: '#1f5fd6' });
      } else {
        const ang = Math.atan2(SJ.hill(this.f.x + 1) - SJ.hill(this.f.x), 1);
        g.rotate(ang);
        const tp = this.tele ? { torso: 0.35, head: -0.2, thF: 0.7, shF: 0.1, thB: -0.3, shB: -0.9, arF: 1.4, faF: 1.6, arB: -1.2, faB: -1.3 }
                             : { torso: 0.4, head: -0.2, thF: 0.6, shF: -0.2, thB: 0.5, shB: -0.25, arF: 0.6, faF: 0.8, arB: 0.4, faB: 0.6 };
        Art.athlete(g, 0, 0, s, tp, nat, { ground: true, ski: true, skiLen: 70, skiCol: '#1f5fd6' });
      }
      g.restore();
    }
    Art.snow(g, dt, (this.f ? this.f.vx : this.v) * 3);
    Art.vignette(g);
    // HUD
    Art.stat(g, 24, 20, '속도', Math.round((this.f ? Math.hypot(this.f.vx, this.f.vy) : this.v) * 3.6) + ' km/h');
    const dNow = this.phase === 'flight' || this.phase === 'landed' ? SJ.dist(this.f.x) : 0;
    Art.stat(g, 206, 20, '거리', (this.phase === 'landed' ? this.dist : dNow).toFixed(1) + 'm');
    Art.panel(g, W - 220, 20, 196, 66, 14);
    Art.text(g, '바람', W - 204, 40, 15, '#9fc0e6');
    const wv = this.wind;
    Art.text(g, (wv > 0 ? '→ ' : '← ') + Math.abs(wv * 4).toFixed(1) + ' m/s', W - 204, 66, 24, '#fff', 'left', 800);
    if (this.phase === 'inrun') {
      // 도약 타이밍 바
      const w = 220, bx = spx - w / 2 + 40, by = spy - 120, h = 16;
      Art.round(g, bx - 8, by - 30, w + 16, h + 40, 12); g.fillStyle = 'rgba(8,18,40,0.62)'; g.fill();
      Art.text(g, '도약 타이밍 SPACE', bx, by - 15, 15, '#bcd6f5', 'left', 800);
      Art.round(g, bx, by, w, h, 8); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill();
      const zx = (v) => bx + w * clamp((v - (this.inLen - 30)) / 30, 0, 1);
      g.fillStyle = '#26d07c'; g.fillRect(zx(this.ideal - 3.2), by, zx(this.ideal + 3.2) - zx(this.ideal - 3.2), h);
      g.fillStyle = '#fff'; g.save(); g.shadowColor = '#fff'; g.shadowBlur = 10; Art.round(g, zx(this.s) - 3, by - 5, 6, h + 10, 3); g.fill(); g.restore();
    }
    if (this.phase === 'flight') {
      // 균형계 (반원 바늘)
      const cx = spx, cy = spy - 70, r = 62;
      g.fillStyle = 'rgba(8,18,40,0.55)'; g.beginPath(); g.arc(cx, cy, r + 6, Math.PI, Math.PI * 2); g.closePath(); g.fill();
      Art.text(g, '← 균형 →', cx, cy + 14, 15, '#fff', 'center', 800, true);
      g.lineWidth = 11; g.lineCap = 'butt';
      g.strokeStyle = '#ff6b7a'; g.beginPath(); g.arc(cx, cy, r - 20, Math.PI, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ffd34d'; g.beginPath(); g.arc(cx, cy, r - 20, Math.PI * 1.25, Math.PI * 1.75); g.stroke();
      g.strokeStyle = '#26d07c'; g.beginPath(); g.arc(cx, cy, r - 20, Math.PI * 1.4, Math.PI * 1.6); g.stroke();
      const na = -Math.PI / 2 + this.bal * Math.PI / 2;
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(na) * (r - 4), cy + Math.sin(na) * (r - 4)); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
      const alt = this.f.y + SJ.hill(this.f.x);
      if (alt < 6) {
        const blink = Math.sin(this.t * 20) > 0;
        Art.tag(g, this.tele ? '텔레마크 준비 완료!' : '착지! SPACE', spx, cy - r - 30, 40, this.tele ? '#6dffb0' : (blink ? '#ffd34d' : '#fff'), 'center', 900, true);
      }
    }
    if (this.phase === 'landed') {
      Art.panel(g, W / 2 - 230, 120, 460, 150, 18);
      Art.text(g, this.dist.toFixed(1) + ' m', W / 2, 168, 52, '#fff', 'center', 900);
      Art.text(g, `거리점 ${(60 + (this.dist - SJ.K) * 1.8).toFixed(1)} + 자세점 ${this.style.toFixed(1)}`, W / 2, 218, 20, '#c8dbf3', 'center');
      Art.text(g, '= ' + this.score.toFixed(1) + '점', W / 2, 248, 24, '#ffd34d', 'center', 900);
    }
    if (this.msgT > 0 && this.phase !== 'landed') {
      g.save(); g.globalAlpha = clamp(this.msgT / 0.3, 0, 1);
      Art.tag(g, this.msg, spx, spy + 70, 32, '#fff', 'center', 900, true); g.restore();
    }
  }
}
