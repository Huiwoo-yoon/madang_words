// ===== 스노보드 하프파이프 : 바닥에서 펌핑 → 공중에서 기술 → 착지 =====
EVENTS.push({
  id: 'pipe', name: '스노보드 하프파이프', icon: '🏂', lower: false,
  desc: 'U자 모양 눈 벽을 오가며 7번 날아올라요!<br>바닥에서 펌핑해 높이 날고, 공중에서 멋진 기술을 보여 주세요.',
  controls: [['<span class="kbd">SPACE</span>', '바닥 초록칸에서 누르면 더 높이 (펌핑)'], ['<span class="kbd">←</span> <span class="kbd">→</span>', '공중: 스핀 360°'], ['<span class="kbd">↑</span>', '공중: 플립 (뒤로 한 바퀴)'], ['<span class="kbd">↓</span> 누르고 있기', '공중: 그랩'], ['', '기술 도중 땅에 닿으면 넘어져요!']],
  pad: ['A', 'L', 'R', 'U', 'D'],
  fmt: v => v.toFixed(1) + '점',
  sim: s => 55 + s * 28 + rand(0, 5),
  create(ctx) { return new HalfPipe(ctx, this); },
});

class HalfPipe {
  constructor(ctx, ev) {
    this.ctx = ctx; this.ev = ev; this.t = 0; this.result = null;
    this.HW = 9; this.D = 6.2; this.PPM = 37; this.cx = W / 2; this.lipY = 430;
    this.hits = 7; this.hit = 0; this.amp = 3.2;
    this.state = 'ready'; this.side = 1; this.u = 0; this.T = 1.3;
    this.airT = 0; this.airDur = 0; this.pumped = 0;
    this.trick = null; this.tricks = []; this.spin = 0; this.flip = 0; this.grab = 0; this.grabT = 0;
    this.total = 0; this.used = {}; this.pops = []; this.fallT = 0; this.msg = ''; this.msgT = 0;
  }
  prof(x) { const r = Math.abs(x) / this.HW; return this.D * (1 - Math.pow(Math.min(1, r), 4)); } // 립 아래 깊이
  say(m, t = 1) { this.msg = m; this.msgT = t; }
  update(dt) {
    this.t += dt; this.msgT -= dt; this.fallT = Math.max(0, this.fallT - dt);
    this.pops = this.pops.filter(p => (p.t -= dt) > 0);
    if (this.state === 'ready') {
      if (this.t > 1.5) { this.state = 'ride'; this.u = 0; this.side = 1; Sfx.go(); }
      return;
    }
    if (this.state === 'ride') {
      this.u += dt / this.T;
      if (Input.tap('A') && !this.pumped) {
        const d = Math.abs(this.u - 0.5);
        if (d < 0.09) { this.pumped = 2; Sfx.perfect(); this.say('PERFECT 펌핑!', 0.7); }
        else if (d < 0.2) { this.pumped = 1; Sfx.good(); this.say('펌핑!', 0.6); }
        else { this.pumped = -1; Sfx.miss(); }
      }
      if (this.u >= 1) {
        // 반대편 립에서 이륙
        this.amp = clamp(this.amp + (this.pumped === 2 ? 0.95 : this.pumped === 1 ? 0.55 : -0.45), 1.6, 6.5);
        this.pumped = 0; this.side = -this.side; this.state = 'air'; this.airT = 0;
        this.airDur = 2 * Math.sqrt(2 * this.amp / 9.8);
        this.hit++; this.tricks = []; this.trick = null; this.spin = 0; this.flip = 0; this.grabT = 0;
      }
    } else if (this.state === 'air') {
      this.airT += dt;
      // 기술 시작
      if (!this.trick) {
        if (Input.tap('L') || Input.tap('R')) this.trick = { k: 'spin', dir: Input.tap('L') ? -1 : 1, p: 0, dur: 0.5 };
        else if (Input.tap('U')) this.trick = { k: 'flip', p: 0, dur: 0.7 };
      }
      if (this.trick) {
        this.trick.p += dt / this.trick.dur;
        if (this.trick.k === 'spin') this.spin = this.trick.dir * this.trick.p * Math.PI * 2;
        else this.flip = this.trick.p * Math.PI * 2;
        if (this.trick.p >= 1) { this.tricks.push(this.trick.k); this.spin = 0; this.flip = 0; this.trick = null; Sfx.good(); }
      }
      this.grab = Input.is('D') ? 1 : 0;
      if (this.grab) this.grabT += dt;
      if (this.airT >= this.airDur) this.land();
    }
    if (this.state === 'done' && !this.result && this.t > this.doneT + 2) {
      this.result = [{ player: true, value: this.score }];
    }
  }
  land() {
    const failing = this.trick && this.trick.p < 0.82;
    if (failing) {
      this.fallT = 1.0; Sfx.bump(); this.say('꽈당! 기술 도중 착지', 1.2); this.amp = 2.0;
      this.pops.push({ txt: '넘어짐 0점', t: 1.3, col: '#ff7b7b' });
    } else {
      if (this.trick) this.tricks.push(this.trick.k);
      let pts = this.amp * 2.2;
      const names = [];
      for (const k of this.tricks) {
        const rep = this.used[k] = (this.used[k] || 0) + 1;
        const base = k === 'spin' ? 12 : 18;
        pts += base * Math.pow(0.85, rep - 1);
        names.push(k === 'spin' ? '스핀 360' : '백플립');
      }
      if (this.grabT > 0.25) { pts += Math.min(14, 6 + this.grabT * 12) * Math.pow(0.85, (this.used.grab = (this.used.grab || 0) + 1) - 1); names.push('그랩'); }
      if (this.tricks.length >= 2) { pts *= 1.15; names.push('콤보!'); }
      this.total += pts;
      this.pops.push({ txt: (names.length ? names.join(' + ') : '에어') + `  +${pts.toFixed(0)}`, t: 1.4, col: names.length ? '#6dffb0' : '#fff' });
      names.length ? Sfx.perfect() : Sfx.good();
    }
    this.trick = null; this.spin = 0; this.flip = 0;
    if (this.hit >= this.hits) {
      this.state = 'done'; this.doneT = this.t;
      this.score = Math.min(99, Math.round(this.total * 0.33 * 10) / 10);
      Sfx.cheer();
    } else { this.state = 'ride'; this.u = 0; }
  }
  // 현재 선수 위치 (m): x(가로), y(립 기준 높이, 위가 +), 표면 각도
  where() {
    if (this.state === 'air') {
      const vz = Math.sqrt(2 * 9.8 * this.amp), t = this.airT;
      return { x: this.side * this.HW * 0.98, y: Math.max(0, vz * t - 4.9 * t * t), ang: 0 };
    }
    if (this.state === 'ready') return { x: this.HW * 0.98, y: 0.0, ang: 0 };
    const u = this.state === 'done' ? 0.5 : this.u;
    const x = this.side * this.HW * Math.cos(Math.PI * u);
    const y = -this.prof(x);
    const ang = Math.atan2(this.prof(x + 0.1) - this.prof(x - 0.1), 0.2);
    return { x, y, ang };
  }
  draw(g, dt) {
    const { cx, lipY, PPM, HW, D } = this;
    const X = x => cx + x * PPM, Y = y => lipY - y * PPM;
    Art.sky(g, '#0a1d45', '#3b72b6', '#cfe5fa');
    Art.sun(g, 1100, 100, 260);
    Art.mountains(g, 0, 330, 240, 4.4, '#6c8dba');
    Art.mountains(g, 300, 380, 170, 1.9, '#4d709d');
    Art.forest(g, 0, 400, 0.8, '#26534b', 30, 41);
    // 파이프 원근: 가까운 단면(f=1)과 먼 단면(f=0.3)을 이어 U자 터널을 만든다
    const vp = [cx, 300];
    const S = (x, y, f) => [vp[0] + (X(x) - vp[0]) * f, vp[1] + (Y(y) - vp[1]) * f];
    const far = 0.3;
    // 데크(파이프 양옆 눈 바닥)
    { const [lx, ly] = S(-HW - 6, 0, far), [rx] = S(HW + 6, 0, far);
      g.beginPath(); g.moveTo(lx, ly); g.lineTo(rx, ly); g.lineTo(X(HW + 14), Y(0)); g.lineTo(X(HW + 14), H); g.lineTo(X(-HW - 14), H); g.lineTo(X(-HW - 14), Y(0)); g.closePath();
      const dg = g.createLinearGradient(0, ly, 0, H); dg.addColorStop(0, '#dce9f6'); dg.addColorStop(1, '#f7fbff'); g.fillStyle = dg; g.fill(); }
    // 파이프 안쪽 면
    g.beginPath();
    for (let x = -HW; x <= HW + 0.01; x += 0.25) { const [a, b] = S(x, -this.prof(x), 1); x === -HW ? g.moveTo(a, b) : g.lineTo(a, b); }
    for (let x = HW; x >= -HW - 0.01; x -= 0.25) { const [a, b] = S(x, -this.prof(x), far); g.lineTo(a, b); }
    g.closePath();
    const pg = g.createLinearGradient(0, vp[1], 0, H); pg.addColorStop(0, '#c4d9ef'); pg.addColorStop(0.5, '#e3eefa'); pg.addColorStop(1, '#ffffff');
    g.fillStyle = pg; g.fill();
    // 벽 그늘 (왼쪽 벽은 어둡게)
    g.save(); g.clip();
    const sg = g.createLinearGradient(X(-HW), 0, X(HW), 0); sg.addColorStop(0, 'rgba(70,110,170,0.28)'); sg.addColorStop(0.35, 'rgba(70,110,170,0)'); sg.addColorStop(1, 'rgba(255,255,255,0.15)');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    // 깊이감 있는 단면 줄
    for (let k = 1; k < 7; k++) {
      const f = far + (1 - far) * (k / 7) ** 1.6;
      g.strokeStyle = `rgba(120,160,210,${0.12 + 0.18 * k / 7})`; g.lineWidth = 1 + k * 0.3;
      g.beginPath(); for (let x = -HW; x <= HW + 0.01; x += 0.4) { const [a, b] = S(x, -this.prof(x), f); x === -HW ? g.moveTo(a, b) : g.lineTo(a, b); } g.stroke();
    }
    g.restore();
    // 립 선 + 데크 깃발
    g.strokeStyle = '#4fa8ff'; g.lineWidth = 4;
    for (const sd of [-1, 1]) { const [a1, b1] = S(sd * HW, 0, 1), [a2, b2] = S(sd * HW, 0, far); g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); }
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const fx = X(sx * (HW + 1 + i * 1.1)), fy = Y(0);
      g.strokeStyle = '#666'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 50); g.stroke();
      g.fillStyle = i % 2 ? '#cd2e3a' : '#0047a0'; g.beginPath(); g.moveTo(fx, fy - 50); g.lineTo(fx + 22 * sx, fy - 43); g.lineTo(fx, fy - 36); g.fill();
    }
    // 펌핑 구간 표시 (바닥)
    if (this.state === 'ride') {
      g.fillStyle = 'rgba(38,208,124,0.35)';
      const z0 = this.HW * Math.cos(Math.PI * 0.32), z1 = this.HW * Math.cos(Math.PI * 0.68);
      g.fillRect(X(Math.min(z0, z1)), Y(-D) - 8, Math.abs(z1 - z0) * PPM, 10);
      g.fillStyle = 'rgba(38,208,124,0.7)';
      const p0 = this.HW * Math.cos(Math.PI * 0.42), p1 = this.HW * Math.cos(Math.PI * 0.58);
      g.fillRect(X(Math.min(p0, p1)), Y(-D) - 8, Math.abs(p1 - p0) * PPM, 10);
    }
    // 선수
    const w = this.where();
    const px = X(w.x), py = Y(w.y);
    g.fillStyle = 'rgba(30,60,110,0.2)'; g.beginPath(); g.ellipse(px, Y(-this.prof(w.x)) + 4, 30, 6, 0, 0, 7); g.fill();
    g.save(); g.translate(px, py);
    if (this.state === 'air') {
      g.rotate(-this.side * 0.15 + this.side * -this.flip);
      g.translate(0, -40); g.scale(Math.cos(this.spin) || 0.05, 1); g.translate(0, 40);
    } else g.rotate(w.ang);
    if (this.fallT > 0) g.rotate(this.side * 1.2 * Math.min(1, this.fallT * 2));
    // 보드
    const bw = 62;
    g.fillStyle = '#ffd34d'; Art.round(g, -bw / 2, -6, bw, 9, 4.5); g.fill();
    g.fillStyle = '#0047a0'; g.fillRect(-bw / 2 + 8, -4, bw - 16, 2);
    const pose = this.grab
      ? { torso: 0.2, head: 0, thF: 0.9, shF: -0.6, thB: -0.5, shB: 0.6, arF: 0.6, faF: 0.4, arB: -1.0, faB: -1.4 }
      : this.state === 'air'
        ? { torso: 0.05, head: 0, thF: 0.4, shF: -0.25, thB: -0.4, shB: 0.25, arF: 1.4, faF: 1.6, arB: -1.4, faB: -1.6 }
        : { torso: 0.15, head: 0, thF: 0.45, shF: -0.2, thB: -0.45, shB: 0.2, arF: 1.0, faF: 1.2, arB: -1.0, faB: -1.2 };
    Art.athlete(g, 0, -4, 1.15, pose, NATIONS.KOR, { ground: true });
    g.restore();
    if (this.t < 1.5) Art.marker(g, px, py - 95);
    // 점수 팝업
    this.pops.forEach((p, i) => { g.save(); g.globalAlpha = clamp(p.t / 0.4, 0, 1); Art.tag(g, p.txt, clamp(px, 260, W - 260), py - 190 - i * 36 - (1.4 - p.t) * 20, 28, p.col, 'center', 900, true); g.restore(); });
    Art.snow(g, dt, 10);
    Art.vignette(g);
    // HUD
    Art.stat(g, 24, 20, '점프', `${Math.min(this.hit, this.hits)} / ${this.hits}`);
    Art.stat(g, 206, 20, '높이', this.amp.toFixed(1) + 'm');
    Art.stat(g, 388, 20, '점수', Math.min(99, this.total * 0.33).toFixed(1));
    if (this.state === 'ride' && this.u < 0.68) Art.tag(g, this.u < 0.32 ? '바닥 초록칸에서 SPACE!' : this.u < 0.68 ? '지금! SPACE' : '', clamp(px, 200, W - 200), py - 110, 26, this.u >= 0.32 && this.u < 0.68 ? '#6dffb0' : '#ffd34d', 'center', 900, true);
    if (this.state === 'air' && !this.trick && this.airT < this.airDur * 0.6) Art.tag(g, '← → 스핀 · ↑ 플립 · ↓ 그랩', clamp(px, 220, W - 220), py - 120, 24, '#fff', 'center', 800, true);
    if (this.state === 'done') {
      Art.panel(g, W / 2 - 220, 110, 440, 110, 18);
      Art.text(g, '최종 점수', W / 2, 140, 20, '#c8dbf3', 'center');
      Art.text(g, this.score.toFixed(1) + '점', W / 2, 185, 48, '#ffd34d', 'center', 900);
    }
    if (this.msgT > 0) { g.save(); g.globalAlpha = clamp(this.msgT / 0.3, 0, 1); Art.tag(g, this.msg, clamp(px, 200, W - 200), py - 150, 28, '#fff', 'center', 900, true); g.restore(); }
  }
}
