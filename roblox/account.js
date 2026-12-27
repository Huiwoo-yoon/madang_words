// account.js — 블록 마당 계정과 로블록스 게임들(뿡뿡 튜브·바다 싸움터·낚시터·숨바꼭질·꼬꼬 키우기·거울 미로·거울 라이벌)을 잇는 다리
// 이 폴더의 게임은 여기서 바로 고친다. 고친 뒤 `node roblox/stamp.mjs`로 ?v=를 새로 붙인다.
//   1) 블록 마당에 로그인했는지 확인 (아니면 첫 화면으로)
//   2) 게임이 쓰는 localStorage의 'ppung.…', 'mirror.…'를 아이디마다 다른 칸(roblox.<아이디>.…)으로 돌린다
//      → 한 컴퓨터를 여럿이 써도 섞이지 않고, 따로 있는 뿡뿡 튜브 사이트의 저장도 건드리지 않는다
//   3) 그 칸을 계정(bm_saves 'roblox')과 맞춘 뒤 게임(main.js)을 불러온다. 게임은 window.HOST.award()로 잘한 일을 알린다.
// 게임 안의 코인은 알바로 끝없이 불어나서 에메랄드로 바꾸지 않는다. 💎는 잘한 일에만 주고, 양은 다른 놀이와 비슷하게 맞췄다.
const ROBLOX = {
  GEMS: { // 윈터 챔피언 금메달 100, 블록 이야기 단계×20과 견준 값
    stage: () => 20, finish: () => 200, ko: () => 10, sea: () => 200, rivals: () => 200, hide: (n) => 5 * n /* 모두 찾은 판에 내가 잡은 사람 수 */, pet: (n) => (n ? 200 : 20) /* 새 달걀까지 한 바퀴, 병아리 태어남 */, maze: (n) => 20 * n, fish: (k) => (k < 5 ? [5, 10, 15, 20, 50][k] : k < 21 ? [5, 10, 20, 50][(k - 5) % 4] : [5, 10, 20, 50][[8, 14, 18, 20].findIndex((n) => (k - 21) % 20 < n)]) || 0, // 번호는 fishing.js FISH의 순서
  },
  // 🏆는 놀이마다 하루에 하나: 코스 완주, 바다 싸움터·라이벌 승리, 거울 미로 10단계 이상, 숨바꼭질에서 모두 찾기, 꼬꼬를 닭으로 키워 새 달걀 낳기, 낚시하는 곳마다 제일 귀한 생선(4, 8, 12, 16, 20번, 21번부터는 20마리마다 마지막 둘)
  trophyOf(what, n) { return { finish: 'tube', sea: 'sea', rivals: 'rivals', hide: 'hide', pet: n > 0 && 'pet', maze: n >= 10 && 'maze', fish: (n < 21 ? n > 0 && n % 4 === 0 : (n - 21) % 20 > 17) && 'fish' }[what] || null; },
  // marks: { days: {놀이: 날짜}, maze: 깬 가장 높은 단계, river, sled, sea, rivals, fish: true } → 이번에 받을 것
  award(marks, what, n, today) {
    const gems = this.GEMS[what](n), t = this.trophyOf(what, n), trophy = t && marks.days?.[t] !== today ? 1 : 0, next = { ...marks, days: { ...marks.days } };
    if (trophy) next.days[t] = today;
    if (what === 'maze') next.maze = Math.max(next.maze || 0, n); else if (what === 'finish') next[n ? 'sled' : 'river'] = true; else if (t) next[t] = true;
    return { gems, trophy, marks: next };
  },
  // Lv 1~30 = 깬 거울 미로 단계(20) + 처음 해낸 큰일 5가지 × 2
  level(marks, open = 0) { return Math.max(1, Math.min(20, Math.max(marks.maze || 0, open)) + 2 * ['river', 'sled', 'sea', 'rivals', 'fish'].filter((k) => marks[k]).length); },
};

const Roblox = (() => {
  const GAME = 'roblox', MINE = /^(ppung|mirror)\./, raw = { get: Storage.prototype.getItem, set: Storage.prototype.setItem, del: Storage.prototype.removeItem }, LS = window.localStorage;
  const get = (k) => raw.get.call(LS, k), set = (k, v) => raw.set.call(LS, k, v), del = (k) => raw.del.call(LS, k), json = (k) => { try { return JSON.parse(get(k)) || {}; } catch { return {}; } };
  let prof = null, row = { trophies: 0, level: 1 }, box = '', home = '', pushing = null, pill = null, pop = null, popT = 0;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

  const keysOf = (pre) => Array.from({ length: LS.length }, (_, i) => LS.key(i)).filter((k) => k.startsWith(pre) && MINE.test(k.slice(pre.length))).sort();
  const pack = (pre) => Object.fromEntries(keysOf(pre).map((k) => [k.slice(pre.length), get(k)]));
  function lay(keys) { keysOf(box).forEach(del); for (const [k, v] of Object.entries(keys)) if (MINE.test(k)) set(box + k, String(v)); }
  const marks = () => json(box + 'ppung.awards'), owed = () => ({ gems: 0, trophies: 0, ...json(box + 'owed') }); // owed: 아직 계정에 못 올린 💎와 🏆
  const owe = (g, t) => { const o = owed(); set(box + 'owed', JSON.stringify({ gems: Math.max(0, o.gems + g), trophies: Math.max(0, o.trophies + t) })); };
  const level = () => ROBLOX.level(marks(), +get(box + 'mirror.open') || 0);

  async function boot(main, up) {
    home = up + 'index.html';
    try { prof = await API.restore(); } catch { prof = null; }
    if (!prof) { location.replace(home); return; }
    box = `roblox.${prof.id}.`;
    try {
      const r = await API.loadGame(GAME), d = r.data || {}, base = json(box + 'sync').rev || 0; row = { trophies: r.trophies, level: r.level };
      if (d.keys && d.rev > base) { lay(d.keys); set(box + 'sync', JSON.stringify({ rev: d.rev, last: JSON.stringify(pack(box)) })); } // 다른 기기에서 더 한 것이 있다
      else if (!d.keys && !keysOf(box).length && !get('roblox.claimed') && keysOf('').length) { lay(pack('')); set('roblox.claimed', prof.id); } // 뿡뿡 튜브 사이트에서 모은 것을 처음 한 번 가져온다
    } catch (e) {
      console.warn('로블록스 게임 저장 불러오기 실패', e);
      if (!keysOf(box).length) { alert('저장을 불러오지 못했어요. 잠시 뒤에 다시 들어와 주세요.'); location.replace(home); return; }
    }
    const later = () => push().catch((e) => console.warn('로블록스 게임 저장 올리기 실패', e));
    // 여기부터 게임이 쓰는 칸을 돌린다
    const at = (s, k) => (s === LS && MINE.test(k) ? box + k : k);
    Storage.prototype.getItem = function (k) { return raw.get.call(this, at(this, String(k))); };
    Storage.prototype.setItem = function (k, v) { return raw.set.call(this, at(this, String(k)), v); };
    Storage.prototype.removeItem = function (k) { return raw.del.call(this, at(this, String(k))); };
    window.HOST = { award, pay, gems: () => prof.points + owed().gems, sync: later };
    bar(); const s = document.createElement('script'); s.type = 'module'; s.src = main; document.body.append(s);
    later(); setInterval(later, 20000); addEventListener('pagehide', later); document.addEventListener('visibilitychange', () => { if (document.hidden) later(); });
  }

  function award(what, n) {
    const a = ROBLOX.award(marks(), what, n, today()); set(box + 'ppung.awards', JSON.stringify(a.marks)); owe(a.gems, a.trophy); show();
    pop.textContent = `💎 +${a.gems}${a.trophy ? '  🏆 +1' : ''}`; pop.style.opacity = 1; clearTimeout(popT); popT = setTimeout(() => (pop.style.opacity = 0), 2200);
    if (what !== 'ko' && what !== 'stage') push().catch(() => {}); // 자잘한 것은 모아서 올린다
  }

  // 저장·💎·🏆를 한 번에 올린다 (지갑은 새로 읽어서 더한다: 다른 놀이가 바꾼 값을 덮어쓰지 않게)
  function push() {
    if (pushing) return pushing;
    const o = owed(), keys = pack(box), now = JSON.stringify(keys), sync = json(box + 'sync'), lv = level();
    if (!keysOf(box).length || (now === sync.last && !o.gems && !o.trophies && lv === row.level)) return Promise.resolve();
    pushing = (async () => {
      const p = await API.restore(); if (p?.id !== prof.id) throw new Error('다른 아이디로 바뀌었어요');
      const rev = (sync.rev || 0) + 1, got = await API.save(GAME, { points: p.points + o.gems, character: p.character, chars: p.chars, trophies: row.trophies + Math.min(o.trophies, 1), level: lv, data: { rev, keys } });
      owe(-o.gems, -Math.max(0, got.trophies - row.trophies)); // 서버는 트로피를 1분에 1개만 받는다. 못 받은 건 다음에 다시
      row = { trophies: got.trophies, level: got.level }; prof = { ...p, points: p.points + o.gems }; set(box + 'sync', JSON.stringify({ rev, last: now })); show();
    })().finally(() => { pushing = null; });
    return pushing;
  }

  // 마을 가게에서 💎 쓰기. 모자라면 false, 빼면 true (n이 음수면 돌려준다). push와 겹치지 않게 같은 줄에 선다
  async function pay(n) {
    await pushing?.catch(() => {}); await push().catch(() => {}); while (pushing) await pushing.catch(() => {}); // 아직 못 올린 💎부터 올린다
    const run = (async () => {
      const p = await API.restore(); if (p?.id !== prof.id) throw new Error('다른 아이디로 바뀌었어요'); if (p.points < n) { prof = p; show(); return false; }
      const next = { ...p, points: p.points - n }; await API.saveProfile(next); prof = next; show(); return true;
    })(); pushing = run; try { return await run; } finally { pushing = null; }
  }

  // 메뉴 맨 위의 '블록 마당' 줄과, 💎를 받을 때 잠깐 뜨는 글자
  function bar() {
    const st = document.createElement('style'); st.textContent = `#bmBar{display:flex;justify-content:space-between;align-items:center;margin:0 0 10px;font-size:17px}#bmBar a{color:#fff;background:#8b5e3c;padding:7px 12px;border-radius:10px;text-decoration:none}#bmBar a:focus-visible{outline:3px solid #17324d;outline-offset:2px}
#bmPop{position:fixed;right:12px;top:42%;z-index:30;padding:8px 14px;border-radius:12px;background:#0b6b4f;color:#fff;font:22px Jua,sans-serif;opacity:0;transition:opacity .3s;pointer-events:none;white-space:pre}`; document.head.append(st);
    const el = document.createElement('div'); el.id = 'bmBar'; const a = document.createElement('a'); a.href = home + '#roblox'; a.textContent = '⛏ 블록 마당'; pill = document.createElement('b'); el.append(a, pill); document.querySelector('#menu .card').prepend(el);
    a.onclick = (e) => { e.preventDefault(); Promise.race([push().catch(() => {}), new Promise((ok) => setTimeout(ok, 4000))]).then(() => { location.href = a.href; }); }; // 못 올린 것은 이 브라우저에 남아 다음에 올라간다
    pop = document.createElement('div'); pop.id = 'bmPop'; pop.setAttribute('role', 'status'); document.body.append(pop); show();
  }
  function show() { pill.textContent = `💎 ${(prof.points + owed().gems).toLocaleString('ko-KR')}`; }
  return { boot };
})();
