// ===== 화면 흐름: 타이틀 → 종목 선택/챔피언십 → 설명 → 경기 → 결과 → 시상식 =====
const cv = document.getElementById('cv'), g = cv.getContext('2d');
cv.width = W; cv.height = H;
const stage = document.getElementById('stage'), screenEl = document.getElementById('screen'), padEl = document.getElementById('pad');

function fit() { stage.style.setProperty('--s', Math.min(innerWidth / W, innerHeight / H)); }
addEventListener('resize', fit); fit();

// 터치 버튼
padEl.querySelectorAll('button').forEach(b => {
  const k = b.dataset.k;
  const on = e => { e.preventDefault(); Sfx.init(); Input.press(k); b.classList.add('on'); };
  const off = e => { e.preventDefault(); Input.release(k); b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off);
  b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
});

const MEDAL = ['🥇', '🥈', '🥉'];
const S = {
  name: localStorage.getItem('winter_champ_name') || '',
  mode: 'single', queue: [], idx: 0,
  tally: {},            // 챔피언십 메달 집계 {code:[금,은,동]}
  last: null,           // 마지막 경기 결과
};
let cur = null, curEv = null, endTimer = 0;

// ---------- 화면 그리기 도우미 ----------
function show(html) { screenEl.innerHTML = html; }
function hide() { screenEl.innerHTML = ''; }
function bindPrimary() {
  // 스페이스/엔터로 기본 버튼 누르기
  const b = screenEl.querySelector('[data-primary]');
  if (b && Input.tap('A')) { Input.reset(); b.click(); }
}
function recText(ev) {
  const r = Store.load()[ev.id];
  return r ? '최고 ' + ev.fmt(r.value) + (r.medal != null ? ' ' + MEDAL[r.medal] : '') : '기록 없음';
}

// ---------- 타이틀 ----------
function titleScreen() {
  cur = null; padEl.classList.add('hidden');
  show(`
  <div class="card" style="width:820px">
    <div class="sub"><span class="taeguk"></span><b>TEAM KOREA</b></div>
    <h1 class="logo" style="margin-top:14px">윈터 챔피언</h1>
    <div class="sub">겨울 스포츠 6종목 대회</div>
    <div class="row" style="margin-top:30px">
      ${window.HOST   // 블록 마당 안에서는 로그인한 닉네임으로 기록한다
        ? `<div class="hostwho">선수 <b>${esc(HOST.name)}</b> · 💎 <b id="gems">${HOST.gems().toLocaleString('ko-KR')}</b></div>`
        : `<input class="name" id="nm" maxlength="10" placeholder="선수 이름" value="${S.name.replace(/"/g, '')}">`}
    </div>
    <div class="row">
      <button class="btn red" id="champ" data-primary>🏅 전 종목 챔피언십</button>
      <button class="btn primary" id="pick">🎯 종목 골라서 하기</button>
      <button class="btn" id="hist">📊 내 기록</button>
      ${window.HOST ? '<button class="btn" id="home">🏠 블록 마당</button>' : ''}
    </div>
    <div class="hint">대한민국 국가대표가 되어 세계 선수들과 겨뤄요 · 키보드 <span class="kbd">←</span><span class="kbd">→</span><span class="kbd">↑</span><span class="kbd">↓</span> <span class="kbd">SPACE</span> 또는 터치</div>
  </div>`);
  const nm = document.getElementById('nm');
  const getName = () => {
    S.name = window.HOST ? HOST.name : (nm.value.trim() || '태극전사');
    if (!window.HOST) localStorage.setItem('winter_champ_name', S.name);
    Sfx.init();
  };
  if (nm) nm.addEventListener('keydown', e => { if (e.key === 'Enter') { nm.blur(); } });
  if (window.HOST) document.getElementById('home').onclick = () => HOST.leave();
  document.getElementById('champ').onclick = () => {
    getName(); S.mode = 'champ'; S.queue = EVENTS.map(e => e.id); S.idx = 0; S.tally = {};
    introScreen(EVENTS[0]);
  };
  document.getElementById('pick').onclick = () => { getName(); S.mode = 'single'; selectScreen(); };
  document.getElementById('hist').onclick = () => { getName(); historyScreen(EVENTS[0].id); };
}

// ---------- 종목 선택 ----------
function selectScreen() {
  cur = null; padEl.classList.add('hidden');
  const rec = Store.load();
  show(`
  <div class="card">
    <h2 style="font-size:34px;font-weight:900">종목을 골라요</h2>
    <div class="grid">
      ${EVENTS.map(e => `<div class="ev" data-id="${e.id}">
        ${rec[e.id] && rec[e.id].medal != null ? `<div class="md">${MEDAL[rec[e.id].medal]}</div>` : ''}
        <div class="ic">${e.icon}</div><div class="nm">${e.name}</div><div class="rec">${recText(e)}</div></div>`).join('')}
    </div>
    <div class="row"><button class="btn small" id="back">← 처음으로</button><button class="btn small" id="hist">📊 내 기록</button></div>
  </div>`);
  document.getElementById('hist').onclick = () => historyScreen(EVENTS[0].id);
  screenEl.querySelectorAll('.ev').forEach(d => d.onclick = () => introScreen(EVENTS.find(e => e.id === d.dataset.id)));
  document.getElementById('back').onclick = titleScreen;
}

// ---------- 종목 설명 ----------
function introScreen(ev) {
  cur = null; curEv = ev; padEl.classList.add('hidden');
  const prog = S.mode === 'champ' ? `<div class="prog">챔피언십 ${S.idx + 1} / ${S.queue.length} 종목</div>` : '';
  show(`
  <div class="card intro">
    ${prog}
    <div class="ic">${ev.icon}</div>
    <h2>${ev.name}</h2>
    <p class="d">${ev.desc}</p>
    <div class="ctl">${ev.controls.map(c => `<div><span class="k">${c[0]}</span><span>${c[1]}</span></div>`).join('')}</div>
    <div class="row">
      ${S.mode === 'single' ? '<button class="btn small" id="back">← 종목 선택</button>' : '<button class="btn small" id="quit">그만하기</button>'}
      <button class="btn red" id="go" data-primary>시작! (SPACE)</button>
    </div>
  </div>`);
  document.getElementById('go').onclick = () => startEvent(ev);
  const b = document.getElementById('back'); if (b) b.onclick = selectScreen;
  const q = document.getElementById('quit'); if (q) q.onclick = titleScreen;
}

// ---------- 경기 ----------
function startEvent(ev) {
  hide(); Sfx.init(); Input.reset();
  const opponents = pickOpponents();
  cur = ev.create({ player: { code: 'KOR', nat: NATIONS.KOR, name: S.name }, opponents });
  cur.opponents = opponents; curEv = ev; endTimer = 0;
  padEl.classList.remove('hidden');
  padEl.querySelectorAll('button').forEach(b => b.classList.toggle('hidden', !ev.pad.includes(b.dataset.k)));
}

// 경기가 끝나면: 경기에 나오지 않은 나라는 ev.sim(실력)으로 기록을 채워 순위를 만든다
function finishEvent() {
  const ev = curEv, res = cur.result;
  const entries = res.map(r => r.player
    ? { code: 'KOR', who: S.name, value: r.value, me: true, note: r.note }
    : { code: r.opp.code, who: NATIONS[r.opp.code].name, value: r.value, note: r.note });
  const used = new Set(res.filter(r => r.opp).map(r => r.opp.code));
  if (!ev.noFill) for (const o of cur.opponents) if (!used.has(o.code)) entries.push({ code: o.code, who: NATIONS[o.code].name, value: ev.sim(o.str) });
  entries.sort((a, b) => ev.lower ? a.value - b.value : b.value - a.value);
  const rank = entries.findIndex(e => e.me);
  // 기록 저장
  const st = Store.load(), old = st[ev.id];
  const better = !old || (ev.lower ? entries[rank].value < old.value : entries[rank].value > old.value);
  const medal = rank < 3 ? rank : null;
  if (better) st[ev.id] = { value: entries[rank].value, medal: medal ?? old?.medal ?? null };
  else if (medal != null && (old.medal == null || medal < old.medal)) old.medal = medal;
  Store.save(st);
  if (window.HOST) HOST.onMedal(ev, rank);   // 블록 마당: 메달 보상
  // 역대 기록 DB에 한 줄 저장 (선수 이름별)
  const saving = DB.add({ player: S.name, event: ev.id, value: entries[rank].value, place: rank + 1, medal, note: entries[rank].note });
  // 챔피언십 집계
  if (S.mode === 'champ') entries.slice(0, 3).forEach((e, i) => { (S.tally[e.code] ||= [0, 0, 0])[i]++; });
  resultScreen(ev, entries, rank, saving);
}

function resultScreen(ev, entries, rank, saving) {
  cur = null; padEl.classList.add('hidden');
  if (rank < 3) Sfx.fanfare();
  const me = entries[rank];
  const msg = rank === 0 ? '금메달! 대한민국 만세!' : rank === 1 ? '은메달! 정말 잘했어요!' : rank === 2 ? '동메달! 시상대에 올랐어요!' : `${rank + 1}위 — 다시 도전해 봐요!`;
  const last = S.mode === 'champ' && S.idx >= S.queue.length - 1;
  show(`
  <div class="card res wide">
    ${rank < 3 ? `<div class="big-medal">${MEDAL[rank]}</div>` : '<div class="big-medal">💪</div>'}
    <h2>${msg}</h2>
    <div class="mine">${ev.name} · 내 기록 <b>${ev.fmt(me.value)}</b>${me.note ? ' · ' + me.note : ''}<span id="newrec"></span></div>
    <div class="two">
      <table class="rank">
        ${entries.map((e, i) => `<tr class="${e.me ? 'me' : ''}"><td>${i < 3 ? MEDAL[i] : i + 1}</td>
          <td>${NATIONS[e.code].flag} ${NATIONS[e.code].name}${e.me ? ' · ' + esc(e.who) : ''}</td><td>${ev.fmt(e.value)}</td></tr>`).join('')}
      </table>
      <div class="mybox" id="mybox"><div class="hint">내 기록 불러오는 중…</div></div>
    </div>
    <div class="row">
      ${S.mode === 'champ'
        ? `<button class="btn small" id="retry">다시 하기</button><button class="btn red" id="next" data-primary>${last ? '🏆 시상식 보기' : '다음 종목 →'}</button>`
        : `<button class="btn small" id="sel">종목 선택</button><button class="btn red" id="retry" data-primary>다시 하기 (SPACE)</button>`}
    </div>
  </div>`);
  document.getElementById('retry').onclick = () => {
    // 챔피언십에서 다시 하면 이번 종목 메달은 빼고 다시 집계
    if (S.mode === 'champ') entries.slice(0, 3).forEach((e, i) => { S.tally[e.code][i]--; });
    introScreen(ev);
  };
  const n = document.getElementById('next');
  if (n) n.onclick = () => { S.idx++; if (S.idx >= S.queue.length) ceremonyScreen(); else introScreen(EVENTS.find(e => e.id === S.queue[S.idx])); };
  const s = document.getElementById('sel'); if (s) s.onclick = selectScreen;
  fillMyRank(ev, me.value, saving);
}

// ---------- 역대 기록 (DB) ----------
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = iso => { const d = new Date(iso), p = n => String(n).padStart(2, '0'); return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const statusLine = () => { const st = DB.status(); return `<div class="dbstat">${st.icon} ${st.text}</div>`; };

// 결과 화면 오른쪽: 이번 기록이 내 역대·오늘·이번 주·이번 달 기록 중 몇 등인지
async function fillMyRank(ev, value, saving) {
  await saving;
  const recs = await DB.list(S.name, ev.id);
  const box = document.getElementById('mybox');
  if (!box) return;   // 그 사이 다른 화면으로 넘어감
  const st = DB.stats(recs, ev.lower, { value });
  const row = (label, k) => `<tr><td>${label}</td><td><b>${st.rank[k]}등</b> <small>/ ${st[k].count}번</small></td><td>${st[k].best ? ev.fmt(st[k].best.value) : '-'}</td></tr>`;
  box.innerHTML = `
    <div class="mytitle">📊 ${esc(S.name)}의 기록 중에서</div>
    <table class="rank my"><tr class="hd"><td></td><td>이번 기록</td><td>최고</td></tr>
      ${row('역대', 'all')}${row('오늘', 'today')}${row('이번 주', 'week')}${row('이번 달', 'month')}</table>
    ${statusLine()}`;
  const nr = document.getElementById('newrec');
  if (nr) nr.innerHTML = st.total === 1 ? '<span class="newrec">첫 기록!</span>'
    : st.rank.all === 1 ? '<span class="newrec">역대 최고!</span>'
    : st.rank.today === 1 && st.today.count > 1 ? '<span class="newrec">오늘 최고!</span>' : '';
}

// 내 기록 화면: 종목별 역대·오늘·이번 주·이번 달 최고, 역대 TOP 10, 최근 10번
async function historyScreen(evId) {
  cur = null; padEl.classList.add('hidden');
  const ev = EVENTS.find(e => e.id === evId);
  show(`
  <div class="card hist">
    <h2>📊 ${esc(S.name)}의 기록</h2>
    <div class="tabs">${EVENTS.map(e => `<button class="tab ${e.id === evId ? 'on' : ''}" data-id="${e.id}">${e.icon} ${e.name}</button>`).join('')}</div>
    <div id="hbody"><div class="hint">불러오는 중…</div></div>
    <div class="row"><button class="btn small" id="home">← 처음으로</button><button class="btn small" id="sel">🎯 종목 고르기</button></div>
  </div>`);
  screenEl.querySelectorAll('.tab').forEach(b => b.onclick = () => historyScreen(b.dataset.id));
  document.getElementById('home').onclick = titleScreen;
  document.getElementById('sel').onclick = () => { S.mode = 'single'; selectScreen(); };
  const recs = await DB.list(S.name, ev.id);
  const body = document.getElementById('hbody');
  if (!body || !screenEl.querySelector(`.tab.on[data-id="${evId}"]`)) return;
  const st = DB.stats(recs, ev.lower);
  const box = (label, p) => `<div class="sbox"><div class="l">${label}</div><div class="v">${p.best ? ev.fmt(p.best.value) : '-'}</div><div class="c">${p.count}번 플레이</div></div>`;
  const line = (r, i) => `<tr><td>${i + 1}</td><td>${ev.fmt(r.value)}${r.note ? ` <small>${esc(r.note)}</small>` : ''}</td><td>${r.medal != null ? MEDAL[r.medal] : r.place ? r.place + '위' : ''}</td><td><small>${fmtDate(r.played_at)}</small></td></tr>`;
  const top = recs.slice().sort((a, b) => ev.lower ? a.value - b.value : b.value - a.value).slice(0, 10);
  const recent = recs.slice().sort((a, b) => new Date(b.played_at) - new Date(a.played_at)).slice(0, 10);
  body.innerHTML = recs.length ? `
    <div class="sboxes">${box('🏆 역대 최고', st.all)}${box('☀️ 오늘', st.today)}${box('📅 이번 주', st.week)}${box('🗓️ 이번 달', st.month)}</div>
    <div class="two">
      <div><div class="mytitle">🏆 역대 TOP 10</div><table class="rank my">${top.map(line).join('')}</table></div>
      <div><div class="mytitle">🕒 최근 10번</div><table class="rank my">${recent.map(line).join('')}</table></div>
    </div>${statusLine()}`
    : `<div class="hint" style="margin:40px 0">아직 ${ev.name} 기록이 없어요. 한 판 해 볼까요?</div>${statusLine()}`;
}

// ---------- 시상식 (최종 메달 순위) ----------
function ceremonyScreen() {
  cur = null; padEl.classList.add('hidden'); Sfx.fanfare(); Sfx.cheer();
  const rows = Object.entries(S.tally).map(([code, m]) => ({ code, m }))
    .filter(r => r.m.some(v => v > 0))
    .sort((a, b) => b.m[0] - a.m[0] || b.m[1] - a.m[1] || b.m[2] - a.m[2]);
  const top = rows.slice(0, 3);
  const korRank = rows.findIndex(r => r.code === 'KOR');
  const kor = S.tally.KOR || [0, 0, 0];
  if (window.HOST) HOST.onChampion(korRank);   // 블록 마당: 종합 우승 트로피
  const pod = (r, i, h, col) => r ? `<div class="p"><div class="f">${NATIONS[r.code].flag}</div><div class="n">${NATIONS[r.code].name}</div>
      <div class="blk" style="height:${h}px;background:${col}">${i}</div></div>` : '<div class="p"></div>';
  show(`
  <div class="card res">
    <h2>🏆 최종 메달 순위</h2>
    <div class="podium">${pod(top[1], 2, 90, 'linear-gradient(#e6edf5,#a9b6c4)')}${pod(top[0], 1, 130, 'linear-gradient(#ffe68a,#d9a520)')}${pod(top[2], 3, 66, 'linear-gradient(#f0b98a,#b3703a)')}</div>
    <div class="mine">대한민국 · ${S.name} : 🥇${kor[0]} 🥈${kor[1]} 🥉${kor[2]} ${korRank === 0 ? '— <b>종합 우승!</b>' : korRank > 0 ? `— 종합 ${korRank + 1}위` : ''}</div>
    <table class="rank">
      ${rows.map((r, i) => `<tr class="${r.code === 'KOR' ? 'me' : ''}"><td>${i + 1}</td><td>${NATIONS[r.code].flag} ${NATIONS[r.code].name}</td>
        <td>🥇${r.m[0]} &nbsp;🥈${r.m[1]} &nbsp;🥉${r.m[2]}</td></tr>`).join('')}
    </table>
    <div class="row"><button class="btn red" id="home" data-primary>처음으로</button></div>
  </div>`);
  document.getElementById('home').onclick = titleScreen;
}

// ---------- 메뉴 배경 ----------
let bgOff = 0;
function drawBackdrop(dt) {
  bgOff += dt * 18;
  Art.sky(g, '#081a3d', '#2f6bb0', '#bcdcf7');
  Art.sun(g, 940, 210, 320);
  Art.mountains(g, bgOff * 0.2, 470, 300, 1.3, '#5a7fae');
  Art.mountains(g, bgOff * 0.45, 560, 230, 4.1, '#3d5f8c');
  Art.forest(g, bgOff, 640, 1.1, '#1f4a44', 52, 3);
  const gr = g.createLinearGradient(0, 640, 0, H); gr.addColorStop(0, '#eef6ff'); gr.addColorStop(1, '#b9d4ef');
  g.fillStyle = gr; g.fillRect(0, 640, W, 80);
  Art.snow(g, dt, 20);
  Art.vignette(g);
}

// ---------- 메인 루프 ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (cur) {
    cur.update(dt);
    cur.draw(g, dt);
    if (cur.result) { endTimer += dt; if (endTimer > 1.8) finishEvent(); }
  } else {
    drawBackdrop(dt);
    bindPrimary();
  }
  Input.endFrame();
  requestAnimationFrame(loop);
}
titleScreen();
requestAnimationFrame(loop);
