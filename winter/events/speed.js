// ===== 스피드스케이팅 500m : 옆에서 보는 2인 레이스 =====
EVENTS.push({
  id: 'speed', name: '스피드스케이팅 500m', icon: '⛸️', lower: true,
  desc: '두 선수가 나란히 달리는 단거리 레이스!<br>리듬 게이지에 맞춰 힘차게 얼음을 지쳐 나가요.',
  controls: [['<span class="kbd">SPACE</span> 또는 <span class="kbd">←</span><span class="kbd">→</span>', '흰 막대가 초록칸에 올 때 누르기'], ['', 'PERFECT를 이어가면 최고 속도!']],
  pad: ['A'],
  fmt: v => v.toFixed(2) + '초',
  sim: s => 35.4 + (1 - s) * 4.6 + rand(0, 0.9),
  create(ctx) { return new SpeedRace(ctx, this); },
});

class SpeedRace {
  constructor(ctx, ev) {
    this.ctx = ctx; this.ev = ev;
    this.cd = new Countdown(); this.st = new Stride(0.6);
    this.len = 500; this.x = 0; this.v = 0; this.t = 0; this.ph = 0; this.done = false; this.finT = 0;
    this.opp = ctx.opponents[0];
    this.oppT = ev.sim(this.opp.str);
    // 상대: v(t)=vmax(1-e^{-t/τ}) 로 정해진 시간에 도착
    this.tau = 1.9;
    this.oVmax = this.len / (this.oppT - this.tau * (1 - Math.exp(-this.oppT / this.tau)));
    this.oph = 0; this.result = null; this.strides = 0;
  }
  oppX(t) { return this.oVmax * (t - this.tau * (1 - Math.exp(-t / this.tau))); }
  update(dt) {
    this.cd.update(dt);
    if (!this.cd.go) return;
    this.t += dt;
    if (!this.done) {
      const r = this.st.update(dt, Input.tap('A') || Input.tap('L') || Input.tap('R'));
      if (r) { const gain = [0, 0.6, 1.75, 2.5][r] * (this.strides < 4 ? 1.6 : 1); this.v += gain; this.strides++; }
      this.v -= (0.0178 * this.v * this.v + 0.12) * dt;
      this.v = Math.max(0, this.v);
    } else this.v = Math.max(0, this.v - 4 * dt);
    this.x += this.v * dt;
    this.ph += this.v * dt * 0.55 + (this.v < 0.5 ? 0 : 0);
    if (!this.done && this.x >= this.len) { this.done = true; this.finT = this.t - (this.x - this.len) / Math.max(this.v, 1); Sfx.cheer(); }
    const ov = this.oVmax * (1 - Math.exp(-Math.min(this.t, this.oppT) / this.tau));
    this.oph += (this.t < this.oppT ? ov : 3) * dt * 0.55;
    if (this.done && this.t >= this.oppT && !this.result) {
      this.result = [{ player: true, value: this.finT }, { opp: this.opp, value: this.oppT }];
    }
  }
  draw(g, dt) {
    const PPM = 46, px = 400;
    const ox = this.t < this.oppT ? this.oppX(this.t) : this.len + (this.t - this.oppT) * 3;
    const cam = this.x * PPM - px;
    Art.sky(g, '#0b2552', '#4a86c8', '#d4e9fb');
    Art.sun(g, 1050, 150, 300);
    Art.mountains(g, cam * 0.04, 330, 210, 2.2, '#6a8dba');
    Art.mountains(g, cam * 0.09, 380, 160, 5.3, '#4c6f9d');
    Art.forest(g, cam * 0.18, 410, 0.8, '#244f4a', 34, 9);
    Art.crowd(g, cam * 0.5, 400, 70, 6);
    // 광고판 벽
    const bw = 220, b0 = Math.floor(cam / bw) - 1;
    const ads = ['TEAM KOREA', 'WINTER CHAMPION', '대한민국 화이팅', 'SNOW · ICE', 'GO FOR GOLD'];
    for (let i = b0; i < b0 + W / bw + 3; i++) {
      const x = i * bw - cam;
      const gr = g.createLinearGradient(0, 470, 0, 506);
      const c = i % 3 === 0 ? ['#1f5fd6', '#123c8c'] : i % 3 === 1 ? ['#cd2e3a', '#8f1c26'] : ['#f4f6fb', '#c9d3e2'];
      gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(x, 470, bw - 4, 36);
      Art.text(g, ads[((i % 5) + 5) % 5], x + bw / 2, 489, 17, i % 3 === 2 ? '#123c8c' : '#fff', 'center', 900);
    }
    // 얼음
    const ig = g.createLinearGradient(0, 506, 0, H); ig.addColorStop(0, '#cfe3f5'); ig.addColorStop(0.4, '#eaf4fd'); ig.addColorStop(1, '#bcd6ee');
    g.fillStyle = ig; g.fillRect(0, 506, W, H - 506);
    // 얼음 반사 줄무늬
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 6; i++) { const y = 520 + i * 34; g.fillRect(((i * 300 - cam * 1.0) % 1500 + 1500) % 1500 - 200, y, 260, 2); }
    // 레인 구분선 (2m마다 블록)
    for (const ly of [506, 588, 680]) {
      const step = 2 * PPM, s0 = Math.floor(cam / step);
      for (let i = s0; i < s0 + W / step + 2; i++) {
        g.fillStyle = (i % 2) ? '#e04b5a' : '#2f6fd6';
        g.fillRect(i * step - cam, ly - 2, step * 0.5, 4);
      }
    }
    // 거리 표지
    for (let m = 0; m <= this.len; m += 100) {
      const x = m * PPM - cam; if (x < -100 || x > W + 100) continue;
      if (m === 0 || m === this.len) {
        // 출발/결승선 (체크무늬)
        for (let k = 0; k < 18; k++) { g.fillStyle = (k % 2) ? '#111' : '#fff'; g.fillRect(x - 6, 506 + k * 12, 6, 12); g.fillStyle = (k % 2) ? '#fff' : '#111'; g.fillRect(x, 506 + k * 12, 6, 12); }
        if (m === this.len) {
          g.fillStyle = '#cd2e3a'; g.fillRect(x - 8, 300, 16, 206); g.fillRect(x - 8, 300, 16, 0);
          Art.panel(g, x - 90, 290, 180, 44, 10); Art.text(g, 'FINISH', x, 312, 26, '#fff', 'center', 900);
        }
      } else {
        g.fillStyle = '#123c8c'; g.fillRect(x - 2, 440, 4, 30);
        Art.panel(g, x - 46, 410, 92, 34, 8); Art.text(g, m + 'm', x, 427, 19, '#fff', 'center', 800);
      }
    }
    // 상대(먼 레인) → 나(가까운 레인)
    const oxs = ox * PPM - cam;
    g.fillStyle = 'rgba(30,60,110,0.18)'; g.beginPath(); g.ellipse(oxs + 6, 566, 46, 7, 0, 0, 7); g.fill();
    Art.athlete(g, oxs, 566, 1.05, Art.poseSkate(this.oph, this.t < 0.01 ? 0.7 : 1.15), this.opp.nat, { ground: true, blade: true });
    Art.flag(g, this.opp.code, oxs, 470, 24);
    const meX = px;
    g.fillStyle = 'rgba(30,60,110,0.22)'; g.beginPath(); g.ellipse(meX + 6, 660, 58, 9, 0, 0, 7); g.fill();
    // 빠를수록 바람 줄무늬
    if (this.v > 8) {
      g.strokeStyle = `rgba(255,255,255,${clamp((this.v - 8) / 8, 0, 0.6)})`; g.lineWidth = 2;
      for (let i = 0; i < 7; i++) { const y = 560 + hash(i) * 90, x = meX - 60 - ((this.t * 900 + i * 170) % 500); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 80, y); g.stroke(); }
    }
    Art.athlete(g, meX, 660, 1.3, Art.poseSkate(this.ph, this.t < 0.01 ? 0.7 : 1.15), NATIONS.KOR, { ground: true, blade: true });
    if (this.t < 4) Art.marker(g, meX + 10, 540);
    // 눈발 + 비네트
    Art.snow(g, dt, this.v * 4);
    Art.vignette(g);
    // HUD
    const shownT = this.done ? this.finT : this.t;
    Art.stat(g, 24, 20, '기록', shownT.toFixed(2) + '초');
    Art.stat(g, 206, 20, '남은 거리', Math.max(0, Math.ceil(this.len - this.x)) + 'm');
    Art.stat(g, 388, 20, '속도', Math.round(this.v * 3.6) + ' km/h');
    Art.panel(g, W - 300, 20, 276, 66, 14);
    Art.text(g, '🇰🇷 ' + this.ctx.player.name, W - 284, 40, 18, '#fff', 'left', 800);
    Art.text(g, this.opp.nat.flag + ' ' + this.opp.nat.name, W - 284, 68, 18, '#c8dbf3', 'left', 700);
    const gap = this.x - ox;
    Art.text(g, (gap >= 0 ? '+' : '') + gap.toFixed(1) + 'm', W - 40, 54, 22, gap >= 0 ? '#6dffb0' : '#ff8b8b', 'right', 900);
    if (!this.done) this.st.drawNear(g, meX + 215, 600, 220);   // 선수 바로 앞 얼음 위
    else Art.text(g, '결승! ' + this.finT.toFixed(2) + '초', W / 2, 180, 60, '#fff', 'center', 900, true);
    this.cd.draw(g);
  }
}
