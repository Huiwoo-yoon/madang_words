import { KINDS, DOGS, SEX, NEEDS, load, save, catchUp, tend, brood, eggOf, retire, flock, add, snug, newDog, paused, troubles, needsOf, stageOf, kindOf, grown } from './pet.js?v=015fdb33';
import { initDates } from './date.js?v=015fdb33';
import { View } from './view.js?v=015fdb33';
import { sfx, unlock, setMuted, muted } from '../sound.js?v=015fdb33';

const $ = (id) => document.getElementById(id), hex = (n) => '#' + n.toString(16).padStart(6, '0'), NAMES = { hen: ['삐약이', '콩이', '몽실이', '꼬꼬', '별이', '보들이'], dog: ['초코', '몽이', '바둑이', '두부', '해피', '구름이'] };
const f = load(localStorage, Date.now()), away = { gap: Math.max(...f.list.map((p) => catchUp(p, Date.now()).gap)) }, view = new View($('c')); let s = f.list[f.cur], playing = false, last = {}, said = ''; // s: 지금 돌보는 아이. 강아지가 없을 때 맨 끝 빈 마당에서는 null
const nameOf = (p = s) => (p.stage ? p.name || kindOf(p).name : '달걀'), keep = () => save(localStorage, f), cry = (p = s) => (p.sp === 'dog' ? sfx.bark(p.stage > 1) : sfx.chirp(p.stage > 1)), FACE = (p) => (p.sp === 'dog' ? (p.stage > 2 ? '🐕' : '🐶') : ['🥚', '🐤', '🐥', '🐔'][p.stage]);
const put = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
const span = (sec) => { const m = Math.ceil(sec / 60); return m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}`; };

// ---------- 메뉴 ----------
function menu() {
  playing = false; $('hud').hidden = true; $('menu').hidden = false; $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; keep(); const p = f.list.find((q) => q.ready) || f.list.find(paused) || s || f.list[0];
  $('now').textContent = p.ready ? (p.stage ? '🥚 알을 낳으려고 해요!' : '🐣 달걀이 곧 깨질 것 같아요!') : paused(p) ? `⏸ ${nameOf(p)}: "${troubles(p)[0].say}"` : f.list.length > 1 ? f.list.map(FACE).join(' ') : p.stage ? `🐥 ${nameOf(p)} · ${stageOf(p).name}` : '🥚 달걀을 품고 있어요';
}
$('start').onclick = () => { unlock(); playing = true; $('menu').hidden = true; $('hud').hidden = false; last = {}; if (away.gap > 600 && s?.stage) { toast(`${nameOf()}가 기다렸어요! 반가워요!`.replace(/([가-힣])가 /, (_, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '이 ' : '가 ')), 2600); if (!paused(s) && !s.asleep) view.play('happy'); away.gap = 0; } if (s?.stage && !s.asleep) cry(); dates.fetchPups(); };
$('quit').onclick = menu; $('mute').onclick = () => { setMuted(!muted); $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; };

// ---------- 다음 동물 보기 (밀기, ◀ ▶, 방향키) ----------
const pages = () => f.list.length + (flock(f, 'dog').length ? 0 : 1); // 강아지가 없으면 맨 끝에 빈 마당
function look(i, dir = 0) {
  const n = pages(), was = s?.sp || 'dog'; i = ((i % n) + n) % n; s = f.list[i] || null; if (s) f.cur = i; last = {}; said = ''; const c = $('c'); c.classList.remove('slideL', 'slideR'); if (dir && was !== (s?.sp || 'dog')) { void c.offsetWidth; c.classList.add(dir > 0 ? 'slideL' : 'slideR'); }
  if (s?.stage && !s.asleep && !paused(s)) cry(); hud();
}
const at = () => (s ? f.list.indexOf(s) : f.list.length), turn = (d) => { sfx.tick(); look(at() + d, d); };
$('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1); addEventListener('keydown', (e) => { if (playing && !dates.on && !document.querySelector('.over:not([hidden])')) { if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1); } });

// ---------- 돌보기 ----------
let toastT = 0;
function toast(t, ms = 1700) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
function act(id, i) {
  const stage = s.stage, r = tend(f, s, id, i); if (!r.ok) { if (r.say) toast(r.say); sfx.no(); return; } if (r.say) toast(r.say); keep();
  if (id === 'water') { view.play('drink'); sfx.plop(); } else if (id === 'food') { view.play('eat'); sfx.eat(); } else if (id === 'clean') { sfx.cp(); view.spark('✨', 5); }
  else if (id === 'love') { if (stage) { view.play('happy'); view.spark('💗'); cry(); } else { view.play('wiggle'); sfx.tick(); } } else if (id === 'sleep') { sfx.potion(); if (!s.asleep) view.play('happy'); } else if (id === 'warm' || id === 'cool') sfx.tick();
  else if (id === 'open') { view.hatch(r.what === 'lay' ? 0xffe7a8 : undefined); sfx.done(); globalThis.HOST?.award('pet', r.first ? 1 : 0); if (r.what === 'hatch') setTimeout(() => naming(true), 1500); else if (r.first) setTimeout(book, 1800); } // 💎200과 🏆는 닭마다 처음 낳은 알에만
  if (r.up === 'grow') grew(); hud();
}
function grew() { toast(`${stageOf(s).name}로 자랐어요!`.replace('닭로', '닭으로'), 3000); sfx.done(); view.spark('✨', 14); view.play('happy'); keep(); }
for (const b of document.querySelectorAll('[data-do]')) b.onclick = () => act(b.dataset.do); $('open').onclick = () => act('open');
let down = null; // 짧게 누르면 쓰다듬기·치우기, 옆으로 밀면 다음 동물
$('c').onpointerdown = (e) => { if (playing && !down) { down = { id: e.pointerId, x: e.clientX, y: e.clientY }; $('c').setPointerCapture(e.pointerId); } }; $('c').onpointercancel = () => { down = null; };
$('c').onpointerup = (e) => {
  if (down?.id !== e.pointerId) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null; if (!playing || dates.on) return; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) return turn(dx < 0 ? 1 : -1); if (Math.hypot(dx, dy) > 24 || !s) return;
  const t = view.tap(e.clientX, e.clientY); if (t?.poop !== undefined) act('clean', t.poop); else if (t?.id === s.id) act(s.ready ? 'open' : 'love'); else if (t) { sfx.tick(); look(f.list.findIndex((p) => p.id === t.id)); }
};
$('extra').onclick = () => { if (s.sp === 'dog') return dates.list(s); const r = brood(f, s); toast(r.say); (r.ok ? sfx.potion : sfx.no)(); keep(); last = {}; hud(); };

// ---------- 강아지 데려오기 ----------
let sex = 'f', breed = 0; const picked = () => { for (const b of $('sexes').children) b.setAttribute('aria-pressed', b.dataset.sex === sex); [...$('breeds').children].forEach((b, i) => b.setAttribute('aria-pressed', i === breed)); };
DOGS.forEach((k, i) => { const b = document.createElement('button'), dot = document.createElement('i'); dot.style.background = hex(k.color); b.append(dot, k.name); b.onclick = () => { breed = i; sfx.tick(); picked(); }; $('breeds').append(b); }); for (const b of $('sexes').children) b.onclick = () => { sex = b.dataset.sex; sfx.tick(); picked(); };
$('adopt').onclick = () => { picked(); $('pick').hidden = false; }; $('closePick').onclick = () => { $('pick').hidden = true; };
$('take').onclick = () => { const i = add(f, newDog(Date.now(), breed, sex)); $('pick').hidden = true; keep(); look(i); view.spark('✨', 10); sfx.done(); dates.publish(); setTimeout(() => naming(true), 900); };
const dates = initDates({ f, view, toast, keep, sfx, nameOf, onPup(pup) { look(f.list.indexOf(pup)); naming(true); }, onBack() { last = {}; $('hud').hidden = false; hud(); } });

// ---------- 이름, 앨범 ----------
function naming(first) { $('nameTitle').textContent = first ? (s.sp === 'dog' ? '반가워요!' : '태어났어요!') : '이름 바꾸기'; $('kindSay').textContent = s.sp === 'dog' ? `${kindOf(s).name} ${SEX[s.sex]}이에요. 이름을 지어 주세요!` : `${KINDS[s.kind].name} 병아리예요. 이름을 지어 주세요!`.replace('병아리', stageOf(s).name).replace('닭예요', '닭이에요'); $('retire').hidden = first || s.stage < 3 || flock(f, s.sp).length < 2; $('retire').textContent = '🚜 넓은 농장으로 보내기'; $('nameIn').value = s.name || NAMES[s.sp].filter((n) => !f.list.some((p) => p.name === n)).sort(() => Math.random() - 0.5)[0]; $('naming').hidden = false; }
$('naming').firstElementChild.onsubmit = (e) => { e.preventDefault(); s.name = $('nameIn').value.trim().slice(0, 8); keep(); $('naming').hidden = true; hud(); cry(); };
$('retire').onclick = () => { if ($('retire').textContent[0] !== '정') { $('retire').textContent = '정말 보낼까요? 앨범에서 볼 수 있어요'; return; } const n = nameOf(); if (retire(f, s)) { $('naming').hidden = true; keep(); dates.publish(); look(0); toast(`${n}, 농장에서 잘 지내!`, 2600); } };
$('name').onclick = () => (!s ? 0 : s.stage ? naming(false) : toast('태어나면 이름을 지어요!'));
function book() {
  const hens = f.album.filter((a) => a.sp !== 'dog'), got = new Set(hens.map((a) => a.kind)); $('bookSay').textContent = hens.length ? `닭으로 키운 친구 ${hens.length}마리 · ${got.size}/${KINDS.length}종류` : '닭으로 키워서 첫 알을 낳으면 여기에 남아요';
  $('kinds').replaceChildren(...KINDS.map((k, i) => { const d = document.createElement('div'), dot = document.createElement('i'); d.className = got.has(i) ? '' : 'no'; dot.style.background = got.has(i) ? hex(k.chick) : '#c5d0d9'; d.append(dot, got.has(i) ? k.name : '???'); return d; }));
  $('list').replaceChildren(...[...f.album].reverse().map((a) => { const li = document.createElement('li'), d = new Date(a.day); li.textContent = `${a.sp === 'dog' ? '🐕' : '🐔'} ${a.name || kindOf(a).name} (${kindOf(a).name}) · ${d.getMonth() + 1}월 ${d.getDate()}일`; return li; })); $('book').hidden = false;
}
$('album').onclick = book; $('closeBook').onclick = () => { $('book').hidden = true; };

// ---------- 화면 표시 ----------
for (const n of NEEDS) { const d = document.createElement('div'); d.id = 'n-' + n.id; d.innerHTML = `${n.icon} <span>${n.name}</span><i><u></u></i>`; d.setAttribute('role', 'progressbar'); d.setAttribute('aria-label', n.name); $('needs').append(d); }
const DO = { water: ['water'], food: ['food'], clean: ['clean'], love: ['love'], energy: ['sleep'], warm: [] };
function hud() {
  put('dots', f.list.map((p) => FACE(p) + (troubles(p).length || p.ready ? '!' : '')).join() + at(), () => { $('dots').replaceChildren(...Array.from({ length: pages() }, (_, i) => { const d = document.createElement('span'), p = f.list[i]; d.textContent = p ? FACE(p) : '➕'; d.className = (i === at() ? 'on' : '') + (p && (troubles(p).length || p.ready) ? ' bad' : ''); return d; })); });
  put('empty', !s, (v) => { $('needs').hidden = $('grow').hidden = v; $('adopt').hidden = !v; if (v) { $('help').hidden = $('temp').hidden = $('acts').hidden = $('open').hidden = $('extra').hidden = true; $('name').textContent = '강아지 마당'; document.body.classList.remove('halt'); } }); if (!s) return;
  const st = stageOf(s), bad = troubles(s), [lo, hi] = st.zone, deg = Math.round(s.temp * 2) / 2, cold = s.temp < lo, hot = s.temp > hi;
  put('name', s.stage ? `${s.sp === 'dog' ? (s.sex === 'm' ? '♂ ' : '♀ ') : ''}${nameOf()} ✏️` : '달걀', (v) => ($('name').textContent = v)); const pc = Math.floor(grown(s) * 100); put('grow', `${s.stage} ${pc} ${s.ready} ${Math.ceil((st.time - s.grow) / 60)}`, () => { $('grow').firstElementChild.style.width = pc + '%'; $('grow').lastElementChild.textContent = s.ready || st.time === Infinity ? (s.sp === 'dog' ? `${st.name} · 다 컸어요!` : '다 자랐어요!') : `${st.name} · ${span(st.time - s.grow)} 남음`; $('grow').setAttribute('aria-valuenow', pc); });
  const list = needsOf(s); for (const n of NEEDS) { const at = list.find((q) => q.id === n.id), v = at ? Math.round(at.v) : -1; put('n' + n.id, v, () => { const d = $('n-' + n.id); d.hidden = !at; d.className = v < 35 ? 'low' : v < 70 ? 'mid' : ''; d.querySelector('u').style.width = v + '%'; d.setAttribute('aria-valuenow', v); }); }
  put('temp', `${deg} ${s.stage} ${s.cozy}`, () => { const x = (t) => Math.min(100, Math.max(0, ((t - lo + 8) / (hi - lo + 16)) * 100)); $('deg').textContent = `🌡️ ${deg}°`; $('zone').style.left = x(lo) + '%'; $('zone').style.width = x(hi) - x(lo) + '%'; $('pin').style.left = x(s.temp) + '%'; $('degSay').textContent = cold ? `추워요 (${lo}~${hi}°)` : hot ? `더워요 (${lo}~${hi}°)` : s.cozy ? (s.sp === 'dog' ? '가족이 있어 따뜻해요' : '엄마 품이 따뜻해요') : '딱 좋아요!'; });
  put('help', bad.map((n) => n.say).join(' · '), (v) => { $('help').hidden = !v; $('helpSay').textContent = v; document.body.classList.toggle('halt', !!v); if (v && v !== said) sfx.no(); said = v; });
  const want = new Set(list.filter((n) => n.v < (bad.length ? 20 : 45) && !(n.id === 'energy' && s.asleep)).flatMap((n) => (n.id === 'warm' ? [cold ? 'warm' : 'cool'] : DO[n.id]))); if (s.ready) want.clear(); put('want', [...want].join(), () => { for (const b of document.querySelectorAll('[data-do]')) b.classList.toggle('want', want.has(b.dataset.do)); });
  put('ready', `${s.ready} ${s.stage} ${s.asleep} ${eggOf(f, s)?.id} ${eggOf(f, s)?.brood} ${flock(f, 'hen').some((h) => h.stage === 3)}`, () => { const e = eggOf(f, s), x = $('extra'); x.hidden = s.ready || (s.sp === 'dog' ? false : !e || !flock(f, 'hen').some((h) => h.stage === 3)); x.textContent = s.sp === 'dog' ? '🏠 다른 집에 놀러 가기' : e?.brood ? '🪹 그만 품기' : '🪹 알 품어 주기'; $('open').hidden = !s.ready; $('open').textContent = s.stage ? '🥚 알 낳기' : '🐣 톡! 깨워 주기'; $('temp').hidden = s.ready; $('acts').hidden = s.ready || !s.stage; const z = document.querySelector('[data-do=sleep]'); z.innerHTML = s.asleep ? '☀️<small>깨우기</small>' : '💤<small>재우기</small>'; });
}
let prev = performance.now(), kept = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
  for (const p of f.list) for (const e of catchUp(p, Date.now()).events) { // 다른 아이들도 같이 자란다
    if (e === 'grow' && p.sp === 'dog') dates.publish(); if (!playing || dates.on) continue; if (e === 'ready') { sfx.boost(); toast(p.stage ? '알을 낳으려고 해요!' : '달걀이 흔들려요!', 2600); } if (p !== s) { if (e === 'grow') toast(`${nameOf(p)}: ${stageOf(p).name}${stageOf(p).id === 'hen' ? '이' : '가'} 됐어요!`, 2600); continue; }
    if (e === 'poop') { sfx.plop(); toast('앗, 똥을 눴어요!'); } if (e === 'wake') { toast('푹 자고 일어났어요!'); view.play('happy'); cry(); } if (e === 'grow') grew();
  }
  snug(f); if ((kept += dt) > 5) { kept = 0; keep(); if (playing && s?.stage && !s.asleep && !paused(s) && Math.random() < 0.3) cry(); }
  const g = dates.on; view.draw(g ? g.mine : s, flock(f, s?.sp || 'dog'), dt, g?.pal); if (playing && !g) hud();
}
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
await document.fonts.load('40px Jua', '동물').catch(() => {}); menu(); requestAnimationFrame(frame);
