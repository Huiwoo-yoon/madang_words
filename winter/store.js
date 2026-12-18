// store.js — 블록 마당 계정과 '윈터 챔피언'을 잇는 다리 (블록 이야기 대모험의 story/store.js와 같은 방식)
//   1) 블록 마당에 로그인했는지 확인 (아니면 첫 화면으로)
//   2) 로그인한 닉네임을 선수 이름으로 쓴다 → 역대 기록(winter_records)이 닉네임별로 쌓인다
//   3) 게임(game.js)을 불러온다. 게임은 window.HOST가 있으면 아래 함수를 부른다.
// 💎 메달마다 에메랄드 (금 100 · 은 60 · 동 30)
// 🏆 전 종목 챔피언십에서 대한민국이 종합 1위를 하면 트로피 +1 → 종합 순위
// 순위의 Lv = 금메달을 딴 종목 수 (1~6)
const Winter = (() => {
  const GEMS = [100, 60, 30];
  let prof = null, row = { trophies: 0, level: 1, data: {} }, gemsPending = 0, trophyPending = 0, dirty = false, pushing = null;
  const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' 불러오기 실패')); document.body.appendChild(s); });
  const level = () => Math.max(1, Object.keys(row.data.golds || {}).length);

  async function boot(scripts) {
    try { prof = await API.restore(); } catch { prof = null; }
    if (!prof) { location.href = '../index.html'; return; }
    try {
      const r = await API.loadGame('winter');
      row = { trophies: r.trophies, level: r.level, data: r.data || {} };
    } catch (e) { console.warn('윈터 챔피언 저장 불러오기 실패', e); }
    window.HOST = {
      name: prof.nickname,
      gems: () => prof.points + gemsPending,
      onMedal(ev, rank) {
        if (rank > 2) return;
        gemsPending += GEMS[rank];
        if (rank === 0 && !(row.data.golds || {})[ev.id]) { row.data = { ...row.data, golds: { ...(row.data.golds || {}), [ev.id]: true } }; dirty = true; }
        push().catch((e) => console.warn('윈터 챔피언 저장 올리기 실패', e));
      },
      onChampion(korRank) {
        if (korRank !== 0) return;
        trophyPending++;
        push().catch((e) => console.warn('윈터 챔피언 저장 올리기 실패', e));
      },
      leave: () => go('../index.html'),
    };
    for (const src of scripts) await load(src);
    setInterval(() => push().catch(() => {}), 5000);
    addEventListener('pagehide', () => { push().catch(() => {}); });
  }

  // 에메랄드·트로피·금메달 종목을 한 번에 계정에 올린다 (지갑은 새로 읽어서 더한다: 다른 놀이가 바꾼 값을 덮어쓰지 않게)
  function push() {
    if (pushing) return pushing.then(() => push());
    if (!gemsPending && !trophyPending && !dirty) return Promise.resolve();
    const g = gemsPending, t = trophyPending;
    pushing = (async () => {
      const p = await API.restore();
      const got = await API.save('winter', { points: p.points + g, character: p.character, chars: p.chars,
        trophies: row.trophies + Math.min(t, 1), level: level(), data: row.data });
      gemsPending -= g;
      trophyPending -= got.trophies - row.trophies;   // 서버는 트로피를 1분에 1개만 받아요. 못 받은 건 다음에 다시
      row = { ...row, trophies: got.trophies, level: got.level };
      prof = { ...p, points: p.points + g };
      dirty = false;
      const el = document.getElementById('gems');
      if (el) el.textContent = window.HOST.gems().toLocaleString('ko-KR');
    })().finally(() => { pushing = null; });
    return pushing;
  }

  // 다 올리고 블록 마당으로
  async function go(url) {
    try { await push(); } catch {
      if (!confirm('계정에 저장하지 못했어요 (인터넷 확인). 그래도 나갈까요? 아직 못 올린 에메랄드는 사라질 수 있어요.')) return;
    }
    location.href = url;
  }

  return { boot };
})();
