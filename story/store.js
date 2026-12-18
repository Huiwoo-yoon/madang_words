// store.js — 블록 마당 계정과 '블록 이야기 대모험'을 잇는 다리 (수학 50단계의 m50store.js와 같은 방식)
// 게임(game.js)은 예전처럼 localStorage의 'blockStory.v2'를 읽고 쓴다. 이 파일이 먼저 일해요:
//   1) 블록 마당에 로그인했는지 확인 (아니면 첫 화면으로)
//   2) 계정의 저장(bm_saves 'story')을 localStorage에 깔아 둔다
//      - 이 브라우저에 아직 계정에 못 올린 내 저장이 있으면 그것을 쓴다
//      - 계정에 저장이 없고 이 브라우저에 주인 없는 예전 저장이 있으면 그것을 가져온다
//   3) game.js를 불러온다. 그다음 5초마다, 그리고 나갈 때 바뀐 저장을 계정에 올린다.
// 💎 단계를 이기면 블록 마당 지갑에 에메랄드, 🏆 작가 한태서를 이기면 종합 순위 트로피 +1
// 순위의 Lv = 모든 이야기에서 가장 멀리 간 단계 (1~20)
const Story = (() => {
  const KEY = 'blockStory.v2', OWN = 'story.owner', PUSHED = 'story.pushed';
  let prof = null, row = { trophies: 0, level: 1 }, gemsPending = 0, trophyPending = 0, pushing = null;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; };
  const local = () => localStorage.getItem(KEY) || '';
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' 불러오기 실패')); document.body.appendChild(s); });

  function level() {
    try {
      const r = JSON.parse(local());
      return Math.max(1, ...r.players.flatMap((p) => Object.values(p.prog || {}).map((x) => x.best || 0)));
    } catch { return 1; }
  }

  async function boot(scripts) {
    try { prof = await API.restore(); } catch { prof = null; }
    if (!prof) { location.href = '../index.html'; return; }
    try {
      const r = await API.loadGame('story');
      row = { trophies: r.trophies, level: r.level };
      const d = r.data || {}, owner = localStorage.getItem(OWN);
      const unsynced = owner === prof.id && hash(local()) !== localStorage.getItem(PUSHED);
      const adoptOld = !owner && !d.r && local();
      if (!unsynced && !adoptOld) { // 계정에 있는 저장을 깐다 (다른 아이디가 남긴 저장은 덮어쓴다)
        if (d.r) localStorage.setItem(KEY, d.r); else localStorage.removeItem(KEY);
        localStorage.setItem(PUSHED, hash(local()));
      }
      localStorage.setItem(OWN, prof.id);
    } catch (e) {
      console.warn('블록 이야기 저장 불러오기 실패', e);
      if (localStorage.getItem(OWN) !== prof.id) { alert('저장을 불러오지 못했어요. 잠시 뒤에 다시 들어와 주세요.'); location.href = '../index.html'; return; }
    }
    for (const src of scripts) await load(src);
    showGems();
    setInterval(() => push().catch((e) => console.warn('블록 이야기 저장 올리기 실패', e)), 5000);
    addEventListener('pagehide', () => { push().catch(() => {}); });
  }

  // 바뀐 저장·에메랄드·트로피를 한 번에 계정에 올린다 (지갑은 새로 읽어서 더한다: 다른 놀이가 바꾼 값을 덮어쓰지 않게)
  function push() {
    if (pushing) return pushing.then(() => push());
    const r = local(), h = hash(r), lv = Math.min(30, level());
    if (!r) return Promise.resolve(); // 저장이 아직 없으면 (빈 저장으로 계정을 덮어쓰지 않게)
    if (h ===localStorage.getItem(PUSHED) && !gemsPending && !trophyPending && lv === row.level) return Promise.resolve();
    const g = gemsPending, t = trophyPending;
    pushing = (async () => {
      const p = await API.restore();
      const got = await API.save('story', { points: p.points + g, character: p.character, chars: p.chars,
        trophies: row.trophies + Math.min(t, 1), level: lv, data: { r } });
      gemsPending -= g;
      trophyPending -= got.trophies - row.trophies; // 서버는 트로피를 1분에 1개만 받아요. 못 받은 건 다음에 다시
      row = { trophies: got.trophies, level: got.level };
      prof = { ...p, points: p.points + g };
      localStorage.setItem(PUSHED, h);
      showGems();
    })().finally(() => { pushing = null; });
    return pushing;
  }

  function gems(n) { gemsPending += n; showGems(); }
  function trophy() { trophyPending++; push().catch(() => {}); }
  function showGems() {
    const el = document.getElementById('gems');
    if (el && prof) el.textContent = (prof.points + gemsPending).toLocaleString('ko-KR');
  }

  // 다 올리고 블록 마당으로
  async function go(url) {
    try { await push(); } catch {
      if (!confirm('계정에 저장하지 못했어요 (인터넷 확인). 이 컴퓨터에는 저장돼 있어서 다음에 들어오면 다시 올려요. 그래도 나갈까요?')) return false;
    }
    location.href = url;
    return false;
  }

  return { boot, push, gems, trophy, go };
})();
