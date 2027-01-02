// escape.js — 블록 마당 계정과 '무인도 탈출'(island)·'블록 감옥 대탈출'(prison)을 잇는 다리 (story/store.js와 같은 방식)
// 게임(game.js)은 예전처럼 localStorage를 읽고 쓴다. 이 파일이 먼저 로그인을 확인하고, 계정의 저장(bm_saves)을
// localStorage에 깔아 둔 다음 게임을 불러온다. 그다음 10초마다, 그리고 나갈 때 바뀐 저장을 계정에 올린다.
const Escape = (() => {
  let G, KEYS, LEVEL, prof = null, row = { trophies: 0, level: 1 }, gemsPending = 0, trophyPending = 0, pushing = null;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; };
  const local = () => KEYS.map((k) => localStorage.getItem(k) || null);
  const sum = (list) => hash(JSON.stringify(list));
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' 불러오기 실패')); document.body.appendChild(s); });
  const home = () => { location.href = '../index.html'; };
  const level = () => { try { return Math.min(30, Math.max(row.level, LEVEL(JSON.parse(local()[0])))); } catch { return row.level; } };

  // game: DB의 game 값, keys: 게임이 쓰는 localStorage 칸 (첫 칸이 본 저장), level: 저장 → 순위의 Lv
  async function boot({ game, keys, level: lv, scripts }) {
    G = game; KEYS = keys; LEVEL = lv;
    try { prof = await API.restore(); } catch { prof = null; }
    if (!prof) return home();
    const OWN = G + '.owner', PUSHED = G + '.pushed';
    try {
      const r = await API.loadGame(G), there = KEYS.map((k) => r.data?.[k] || null);
      row = { trophies: r.trophies, level: r.level };
      // 계정 저장이 이 브라우저가 마지막으로 본 그대로일 때만 아직 못 올린 내 저장을 쓴다 (다른 기기에서 더 했으면 계정 것을 쓴다)
      const mine = localStorage.getItem(OWN) === prof.id && local()[0] && sum(there) === localStorage.getItem(PUSHED);
      if (!mine) {
        KEYS.forEach((k, i) => (there[i] ? localStorage.setItem(k, there[i]) : localStorage.removeItem(k)));
        localStorage.setItem(PUSHED, sum(there));
      }
      localStorage.setItem(OWN, prof.id);
    } catch (e) {
      console.warn('저장 불러오기 실패', e);
      if (localStorage.getItem(OWN) !== prof.id) { alert('저장을 불러오지 못했어요. 잠시 뒤에 다시 들어와 주세요.'); return home(); }
    }
    for (const src of scripts) await load(src);
    showGems();
    setInterval(() => push().catch((e) => console.warn('저장 올리기 실패', e)), 10000);
    addEventListener('pagehide', () => { api.save?.(); push().catch(() => {}); });
  }

  // 바뀐 저장·에메랄드·트로피를 한 번에 올린다 (지갑은 새로 읽어서 더한다: 다른 놀이가 바꾼 값을 덮어쓰지 않게)
  function push() {
    if (pushing) return pushing.then(() => push());
    const now = local(), h = sum(now), lv = level(), g = gemsPending, t = trophyPending;
    if (!now[0]) return Promise.resolve(); // 빈 저장으로 계정을 덮어쓰지 않게
    if (h === localStorage.getItem(G + '.pushed') && !g && !t && lv === row.level) return Promise.resolve();
    pushing = (async () => {
      const p = await API.restore();
      if (p?.id !== prof.id) throw new Error('다른 아이디로 바뀌었어요. 새로고침해 주세요.'); // 다른 창에서 아이디를 바꾼 경우
      const got = await API.save(G, { points: p.points + g, character: p.character, chars: p.chars,
        trophies: row.trophies + Math.min(t, 1), level: lv, data: Object.fromEntries(KEYS.map((k, i) => [k, now[i]])) });
      gemsPending -= g;
      trophyPending -= got.trophies - row.trophies; // 서버는 트로피를 1분에 1개만 받아요. 못 받은 건 다음에 다시
      row = { trophies: got.trophies, level: got.level };
      prof = { ...p, points: p.points + g };
      localStorage.setItem(G + '.pushed', h);
      showGems();
    })().finally(() => { pushing = null; });
    return pushing;
  }

  // 탈출 보상. 게임이 저장을 마친 다음에 부른다. 화면에 보여 줄 말을 돌려준다
  function reward(gems, trophy) {
    gemsPending += gems; if (trophy) trophyPending++;
    showGems(); push().catch(() => {});
    return `💎 에메랄드 +${gems.toLocaleString('ko-KR')}${trophy ? ' 🏆 트로피 +1' : ''} (블록 마당)`;
  }
  function showGems() {
    const el = document.getElementById('gems');
    if (el && prof) el.textContent = '💎 ' + (prof.points + gemsPending).toLocaleString('ko-KR');
  }

  // 다 올리고 블록 마당으로
  async function go() {
    api.save?.();
    try { await push(); } catch {
      if (!confirm('계정에 저장하지 못했어요 (인터넷 확인). 이 컴퓨터에는 저장돼 있어서 다음에 들어오면 다시 올려요. 그래도 나갈까요?')) return;
    }
    home();
  }

  const api = { boot, push, reward, go, save: null }; // save: 게임이 지금 상태를 바로 저장하는 함수 (있으면 나갈 때 부른다)
  return api;
})();
