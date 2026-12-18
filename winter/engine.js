// ===== 공통 엔진: 화면 크기, 입력, 나라, 리듬 게이지, 카운트다운, 효과음 =====
const W = 1280, H = 720;
const EVENTS = [];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- 나라 ----------
const NATIONS = {
  KOR: { name: '대한민국', flag: '🇰🇷', suit: '#f4f6fb', trim: '#cd2e3a', acc: '#0047a0', helm: '#0047a0' },
  NOR: { name: '노르웨이', flag: '🇳🇴', suit: '#ba0c2f', trim: '#00205b', acc: '#ffffff', helm: '#00205b' },
  CAN: { name: '캐나다',   flag: '🇨🇦', suit: '#d52b1e', trim: '#ffffff', acc: '#1a1a1a', helm: '#ffffff' },
  USA: { name: '미국',     flag: '🇺🇸', suit: '#1f3a68', trim: '#b22234', acc: '#ffffff', helm: '#b22234' },
  JPN: { name: '일본',     flag: '🇯🇵', suit: '#23262d', trim: '#bc002d', acc: '#ffffff', helm: '#bc002d' },
  GER: { name: '독일',     flag: '🇩🇪', suit: '#2b2b2b', trim: '#dd0000', acc: '#ffce00', helm: '#ffce00' },
  NED: { name: '네덜란드', flag: '🇳🇱', suit: '#ff7f00', trim: '#21468b', acc: '#ffffff', helm: '#21468b' },
  CHN: { name: '중국',     flag: '🇨🇳', suit: '#de2910', trim: '#ffde00', acc: '#ffffff', helm: '#ffde00' },
  ITA: { name: '이탈리아', flag: '🇮🇹', suit: '#0b5fb3', trim: '#009246', acc: '#ffffff', helm: '#ffffff' },
  SUI: { name: '스위스',   flag: '🇨🇭', suit: '#e8e8e8', trim: '#d52b1e', acc: '#d52b1e', helm: '#d52b1e' },
};
const RIVALS = Object.keys(NATIONS).filter(k => k !== 'KOR');

// 상대 선수 7명: 나라와 실력(str 0~1)을 정한다. 실력은 종목마다 새로 뽑는다.
function pickOpponents() {
  const list = RIVALS.slice().sort(() => Math.random() - 0.5).slice(0, 7);
  return list.map((code, i) => ({ code, nat: NATIONS[code], str: clamp(1 - i / 7 + rand(-0.12, 0.12), 0, 1) }))
             .sort(() => Math.random() - 0.5);
}

// ---------- 입력 ----------
const Input = {
  down: {}, hit: {},
  press(k) { if (!this.down[k]) this.hit[k] = true; this.down[k] = true; },
  release(k) { this.down[k] = false; },
  is(k) { return !!this.down[k]; },
  tap(k) { return !!this.hit[k]; },
  endFrame() { this.hit = {}; },
  reset() { this.down = {}; this.hit = {}; },
};
const KEYS = {
  ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D',
  KeyA: 'L', KeyD: 'R', KeyW: 'U', KeyS: 'D',
  Space: 'A', Enter: 'A', KeyZ: 'A',
};
addEventListener('keydown', e => {
  const k = KEYS[e.code];
  if (!k) return;
  const ae = document.activeElement;
  if (ae && ae.tagName === 'INPUT') return;
  e.preventDefault();
  if (!e.repeat) Input.press(k);
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) Input.release(k); });
addEventListener('blur', () => Input.reset());

// ---------- 효과음 (WebAudio) ----------
const Sfx = {
  ctx: null,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.15, slide = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), gn = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur = 0.25, vol = 0.12) {
    if (!this.ctx) return;
    const n = this.ctx.sampleRate * dur, buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), gn = this.ctx.createGain();
    s.buffer = buf; gn.gain.value = vol; s.connect(gn).connect(this.ctx.destination); s.start();
  },
  perfect() { this.tone(880, 0.1, 'triangle', 0.12); this.tone(1320, 0.14, 'triangle', 0.08); },
  good() { this.tone(660, 0.1, 'triangle', 0.1); },
  miss() { this.tone(180, 0.12, 'square', 0.05); },
  beep() { this.tone(520, 0.18, 'square', 0.08); },
  go() { this.tone(1040, 0.4, 'square', 0.1); },
  bump() { this.noise(0.2, 0.2); this.tone(90, 0.2, 'sawtooth', 0.12, -40); },
  cheer() { this.noise(1.2, 0.06); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.12), i * 140)); },
};

// ---------- 카운트다운 ----------
class Countdown {
  constructor(sec = 3) { this.t = sec + 0.4; this.last = -1; }
  update(dt) {
    this.t -= dt;
    const n = Math.ceil(this.t - 0.4);
    if (n !== this.last && this.t > -0.1) { this.last = n; if (n > 0) Sfx.beep(); else if (n === 0) Sfx.go(); }
  }
  get go() { return this.t <= 0.4; }
  draw(g) {
    if (this.t < -0.6) return;
    const n = Math.ceil(this.t - 0.4), f = (this.t - 0.4) - Math.floor(this.t - 0.4);
    const txt = n > 0 ? String(n) : '출발!';
    const a = n > 0 ? 1 : clamp(1 + (this.t - 0.4) / 1.0, 0, 1);
    const sc = n > 0 ? 1 + f * 0.5 : 1.2;
    g.save(); g.globalAlpha = a; g.translate(W / 2, H / 2 - 40); g.scale(sc, sc);
    Art.text(g, txt, 0, 0, n > 0 ? 150 : 120, '#fff', 'center', 900, true);
    g.restore();
  }
}

// ---------- 리듬 게이지 (스케이팅·크로스컨트리·봅슬레이 출발에서 공통 사용) ----------
// 커서가 왼쪽→오른쪽으로 반복해서 움직이고, 초록 칸에서 누르면 PERFECT.
class Stride {
  constructor(period = 0.6) {
    this.p = period; this.t = 0; this.used = false;
    this.fb = ''; this.fbT = 0; this.combo = 0;
    this.perfect = [0.58, 0.9]; this.good = [0.38, 1.0];
  }
  // 반환값: 0=안 누름, 1=MISS, 2=GOOD, 3=PERFECT
  update(dt, pressed) {
    this.t += dt / this.p;
    if (this.t >= 1) { this.t -= 1; if (!this.used) this.combo = 0; this.used = false; }
    this.fbT -= dt;
    if (!pressed || this.used) return 0;
    this.used = true;
    const c = this.t; let r;
    if (c >= this.perfect[0] && c <= this.perfect[1]) { r = 3; this.fb = 'PERFECT'; this.combo++; Sfx.perfect(); }
    else if ((c >= this.good[0] && c <= this.good[1]) || c < 0.06) { r = 2; this.fb = 'GOOD'; this.combo++; Sfx.good(); }
    else { r = 1; this.fb = 'MISS'; this.combo = 0; Sfx.miss(); }
    this.fbT = 0.55;
    return r;
  }
  draw(g, cx, y, w = 420, label = '리듬') {
    const x = cx - w / 2, h = 26;
    Art.panel(g, x - 18, y - 40, w + 36, h + 58, 16);
    Art.text(g, label, x, y - 16, 17, '#bcd6f5', 'left', 700);
    if (this.combo >= 3) Art.text(g, this.combo + ' 콤보', x + w, y - 16, 17, '#ffd34d', 'right', 800);
    Art.round(g, x, y, w, h, 13); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill();
    g.save(); Art.round(g, x, y, w, h, 13); g.clip();
    g.fillStyle = 'rgba(255,210,80,0.45)'; g.fillRect(x + w * this.good[0], y, w * (this.good[1] - this.good[0]), h);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#6dffb0'); gr.addColorStop(1, '#19c06a');
    g.fillStyle = gr; g.fillRect(x + w * this.perfect[0], y, w * (this.perfect[1] - this.perfect[0]), h);
    g.restore();
    const cxp = x + w * this.t;
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 12; g.fillStyle = this.used ? 'rgba(255,255,255,0.45)' : '#fff';
    Art.round(g, cxp - 4, y - 6, 8, h + 12, 4); g.fill(); g.restore();
    if (this.fbT > 0) {
      const col = this.fb === 'PERFECT' ? '#6dffb0' : this.fb === 'GOOD' ? '#ffd34d' : '#ff7b7b';
      g.save(); g.globalAlpha = clamp(this.fbT / 0.3, 0, 1);
      Art.text(g, this.fb, cx, y - 62 - (0.55 - this.fbT) * 30, 34, col, 'center', 900, true); g.restore();
    }
  }
}

// 선수 바로 옆에 붙는 작은 리듬 게이지 (캐릭터와 한눈에 보이도록)
Stride.prototype.drawNear = function (g, cx, y, w = 190) {
  cx = clamp(cx, w / 2 + 16, W - w / 2 - 16);
  const x = cx - w / 2, h = 16;
  g.save();
  Art.round(g, x - 5, y - 5, w + 10, h + 10, 13); g.fillStyle = 'rgba(8,18,40,0.62)'; g.fill();
  Art.round(g, x, y, w, h, 8); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill();
  g.save(); Art.round(g, x, y, w, h, 8); g.clip();
  g.fillStyle = 'rgba(255,210,80,0.6)'; g.fillRect(x + w * this.good[0], y, w * (this.good[1] - this.good[0]), h);
  g.fillStyle = '#2fe08a'; g.fillRect(x + w * this.perfect[0], y, w * (this.perfect[1] - this.perfect[0]), h);
  g.restore();
  g.shadowColor = '#fff'; g.shadowBlur = 10; g.fillStyle = this.used ? 'rgba(255,255,255,0.45)' : '#fff';
  Art.round(g, x + w * this.t - 3, y - 5, 6, h + 10, 3); g.fill();
  g.restore();
  if (this.combo >= 3) Art.text(g, this.combo + '콤보', x + w + 12, y + h / 2, 16, '#ffd34d', 'left', 900, true);
  if (this.fbT > 0) {
    const col = this.fb === 'PERFECT' ? '#6dffb0' : this.fb === 'GOOD' ? '#ffd34d' : '#ff7b7b';
    g.save(); g.globalAlpha = clamp(this.fbT / 0.3, 0, 1);
    Art.text(g, this.fb, cx, y - 18 - (0.55 - this.fbT) * 24, 24, col, 'center', 900, true); g.restore();
  }
};

// ---------- 기록 저장 ----------
const Store = {
  key: 'winter_champ_v1',
  load() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
  save(d) { try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {} },
};
