// ===== 🔐 방탈출 5단계 (3D 블록 세상) =====
// 방을 하나씩 풀고 나가서 초록 도착 블록을 밟으면 탈출!
// 퍼즐: 📦 상자 속 열쇠·쪽지 · 🔒 같은 색 열쇠로 여는 문 · 🕹️ 레버 맞추기 · 🔢 번호 자물쇠 · ⛏️ 금 간 벽(숨은 길) · 🪜 사다리(지하실·탑)
// 좌표: x = 옆, y = 위, z = 앞 (시작할 때 +z 쪽을 본다). 벽 속에 붙은 표지판·레버·자물쇠는 눈높이(바닥 + 2칸)
const Escape = (() => {
  const LEVELS = [
    { icon: '🏠', name: '나무 오두막', desc: '상자·레버·금 간 벽' },
    { icon: '⛓️', name: '지하 감옥', desc: '번호 자물쇠·지하실 사다리·좀비' },
    { icon: '📚', name: '도서관', desc: '숨은 책장·높은 곳의 열쇠' },
    { icon: '🏜️', name: '피라미드', desc: '용암 징검다리·화살·셈 문제' },
    { icon: '🧙', name: '마법사의 탑', desc: '4층 탑·고스트 블록·해골' },
  ];

  function make(W, H, D) {
    const data = new Uint8Array(W * H * D);
    const M = { size: [W, H, D], data, actions: {}, puzzles: [], items: [], mobs: [] };
    const k = (x, y, z) => `${x},${y},${z}`;
    M.set = (x, y, z, id) => { if (x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D) data[x + W * (z + D * y)] = id ? Blocks.BY_ID[id].num : 0; };
    M.fill = (x0, y0, z0, x1, y1, z1, id) => {
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++)
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) M.set(x, y, z, id);
    };
    // 방: 바닥(y0)·천장(y0+h+1)·네 벽. 안쪽은 비어 있다
    M.room = (x0, z0, x1, z1, y0, h, wall, floor) => {
      M.fill(x0, y0, z0, x1, y0, z1, floor);
      M.fill(x0, y0 + h + 1, z0, x1, y0 + h + 1, z1, wall);
      M.fill(x0, y0 + 1, z0, x1, y0 + h, z0, wall); M.fill(x0, y0 + 1, z1, x1, y0 + h, z1, wall);
      M.fill(x0, y0 + 1, z0, x0, y0 + h, z1, wall); M.fill(x1, y0 + 1, z0, x1, y0 + h, z1, wall);
    };
    M.door = (x, y, z, id) => { M.set(x, y, z, id); M.set(x, y + 1, z, id); return [[x, y, z], [x, y + 1, z]]; }; // 1칸 넓이, 2칸 높이
    M.sign = (x, y, z, text) => { M.set(x, y, z, 'sign'); M.actions[k(x, y, z)] = { type: 'sign', text }; };
    M.chest = (x, y, z, give, text) => { M.set(x, y, z, 'chest'); M.actions[k(x, y, z)] = { type: 'chest', give, text }; };
    M.code = (x, y, z, code, opens) => { M.set(x, y, z, 'codelock'); M.actions[k(x, y, z)] = { type: 'code', code, opens }; };
    M.levers = (list, want, opens) => { list.forEach(([x, y, z]) => M.set(x, y, z, 'lever_off')); M.puzzles.push({ levers: list.map((p) => p.join(',')), want, opens }); };
    M.key = (color, x, y, z) => M.items.push({ type: 'key_' + color, x, y, z });
    M.mob = (type, x, y, z) => M.mobs.push({ type, x, y, z });
    M.done = (spawn, sky, extra = {}) => ({ size: M.size, data, spawn, yaw: Math.PI, sky, timer: true,
      actions: M.actions, puzzles: M.puzzles, items: M.items, mobs: M.mobs, ...extra });
    return M;
  }

  // 1. 🏠 나무 오두막: 방 3개 (바닥 y=1, 방 높이 4)
  function cabin() {
    const M = make(9, 8, 29), y = 1;
    M.room(0, 0, 8, 8, y, 4, 'planks', 'log');
    M.room(0, 8, 8, 16, y, 4, 'planks', 'log');
    M.room(0, 16, 8, 24, y, 4, 'planks', 'log');
    M.room(0, 24, 8, 28, y, 4, 'planks', 'log');
    // 방 1: 상자 속 빨간 열쇠 → 빨간 문
    M.sign(0, 3, 3, '방탈출에 온 걸 환영해요!\n🔑 열쇠는 상자 안에 있어요.\n상자를 바라보고 오른쪽 클릭해서 열어 봐요.');
    M.chest(2, 2, 6, 'apple', '사과가 들어 있었어요. 열쇠는 다른 상자에 있나 봐요!');
    M.chest(6, 2, 6, 'key_red', '빨간 열쇠! 🟥 빨간 자물쇠 문을 바라보고 오른쪽 클릭해요.');
    M.door(4, 2, 8, 'lock_red');
    // 방 2: 레버 세 개 맞추기 → 철창
    M.sign(0, 3, 12, '철창을 열려면 레버를 맞춰요.\n🟢 양쪽 끝 레버는 켜고, 🔴 가운데 레버는 꺼요.\n(레버를 오른쪽 클릭하면 켜졌다 꺼졌다 해요)');
    M.levers([[8, 3, 10], [8, 3, 12], [8, 3, 14]], [1, 0, 1], M.door(4, 2, 16, 'gate'));
    M.fill(1, 2, 15, 2, 4, 15, 'bookshelf');
    // 방 3: 나가는 문이 없다 → 금 간 벽
    M.sign(0, 3, 20, '나가는 문이 없네…\n그런데 벽 어딘가에 ⛏️ 금이 갔대요!\n금 간 벽은 왼쪽 클릭으로 부술 수 있어요.');
    M.door(6, 2, 24, 'cracked');
    M.fill(5, 1, 25, 7, 1, 27, 'goal');
    return M.done([4.5, 2, 2.5], '#8ec8ff');
  }

  // 2. ⛓️ 지하 감옥: 땅 위 바닥 y=5, 지하실 바닥 y=1
  function prison() {
    const M = make(11, 12, 33), y = 5;
    M.room(0, 0, 10, 6, y, 4, 'cobble', 'stone');
    M.room(0, 6, 10, 18, y, 4, 'cobble', 'stone');
    M.room(0, 18, 10, 28, y, 4, 'cobble', 'stone');
    M.room(0, 28, 10, 32, y, 4, 'cobble', 'stone');
    // 방 1 (감옥): 번호 자물쇠 — 앞 두 자리는 상자 쪽지, 뒤 두 자리는 벽 글씨
    M.chest(8, 6, 2, null, '쪽지: 자물쇠 번호는 네 자리.\n앞의 두 자리는 3 7\n뒤의 두 자리는… 벽에 긁어 놓았어.');
    M.sign(0, 7, 3, '벽에 긁힌 글씨: …번호 끝 두 자리는 5 1');
    M.code(6, 7, 6, '3751', M.door(5, 6, 6, 'gate'));
    // 방 2 (복도): 사다리로 지하실에 내려가서 파란 열쇠
    M.sign(10, 7, 9, '🟦 파란 열쇠는 지하실에!\n구석의 사다리 구멍으로 내려가요.\n🪜 W·스페이스로 오르고, 시프트로 내려가요.');
    M.fill(2, 2, 16, 2, 6, 16, 'ladder');
    M.door(5, 6, 18, 'lock_blue');
    // 지하실 (복도 밑): 짧은 미로 끝에 열쇠
    M.room(0, 6, 10, 18, 1, 3, 'cobble', 'stone');
    M.fill(2, 2, 16, 2, 6, 16, 'ladder'); // 지하 방 천장(=복도 바닥)을 뚫는 사다리
    M.fill(1, 2, 13, 7, 4, 13, 'cobble');
    M.fill(3, 2, 10, 9, 4, 10, 'cobble');
    M.key('blue', 8.5, 2, 8.5);
    M.items.push({ type: 'apple', x: 5.5, y: 2, z: 11.5 });
    M.mob('slime', 4.5, 2, 8.5);                 // 열쇠 지키는 슬라임
    // 방 3: 좀비 보초, 레버 하나로 나가는 철창
    M.sign(0, 7, 21, '🧟 좀비를 조심해요! (왼쪽 클릭으로 때려요)\n레버를 당기면 나가는 철창이 열려요.');
    M.levers([[10, 7, 24]], [1], M.door(5, 6, 28, 'gate'));
    M.mob('zombie', 5.5, 6, 25.5);
    M.fill(4, 5, 29, 6, 5, 31, 'goal');
    return M.done([3.5, 6, 2.5], '#202030', { dark: 5.5 });
  }

  // 3. 📚 도서관: 바닥 y=1, 방 높이 7 (높은 다락까지 뛰어오를 수 있게)
  function library() {
    const M = make(13, 11, 31), y = 1;
    M.room(0, 0, 12, 10, y, 7, 'planks', 'planks');
    M.room(0, 10, 12, 20, y, 7, 'planks', 'planks');
    M.room(0, 20, 12, 26, y, 7, 'planks', 'planks');
    M.room(0, 26, 12, 30, y, 7, 'planks', 'planks');
    // 방 1: 번호 네 자리가 방 곳곳에 (🟥🟦🟨🟩 순서)
    M.sign(0, 3, 3, '도서관의 출구는 책장 뒤에 숨어 있대요.\n번호 자물쇠의 네 자리는 이 방 곳곳에!\n🟥 → 🟦 → 🟨 → 🟩 순서로 넣어요.');
    M.chest(2, 2, 6, null, '🟥 첫째 숫자는 2');
    M.sign(12, 3, 6, '🟦 둘째 숫자는 8');
    M.fill(1, 2, 8, 11, 4, 8, 'bookshelf');     // 책장 줄 (뒤에 숨은 통로)
    M.door(3, 2, 8, 'cracked');                 // 책장 사이 금 간 곳
    M.sign(6, 3, 10, '🟨 셋째 숫자는 6');        // 숨은 통로 안 벽
    M.fill(4, 2, 1, 4, 2, 1, 'bookshelf'); M.fill(5, 2, 1, 5, 3, 1, 'bookshelf'); M.fill(6, 2, 1, 6, 4, 1, 'bookshelf'); // 책장 계단
    M.fill(7, 5, 1, 11, 5, 4, 'planks');        // 높은 다락
    M.chest(11, 6, 1, null, '🟩 넷째 숫자는 5');
    M.code(9, 3, 10, '2865', M.door(10, 2, 10, 'gate'));
    // 방 2: 레버 네 개 + 높은 기둥 위 노란 열쇠
    M.chest(11, 2, 12, null, '레버 비밀 쪽지:\n🔴 양쪽 끝 레버는 끄고\n🟢 가운데 두 레버만 켜요.');
    M.levers([[0, 3, 12], [0, 3, 14], [0, 3, 16], [0, 3, 18]], [0, 1, 1, 0], M.door(6, 2, 20, 'gate'));
    M.sign(12, 3, 15, '🟨 노란 열쇠는 높은 곳에!\n나무 기둥을 하나씩 밟고 올라가요.');
    M.fill(8, 2, 13, 8, 2, 13, 'planks'); M.fill(8, 2, 15, 8, 3, 15, 'planks'); M.fill(10, 2, 16, 10, 4, 16, 'planks');
    M.fill(10, 2, 18, 11, 5, 19, 'planks');
    M.key('yellow', 11, 6, 19);
    // 방 3: 노란 문
    M.sign(0, 3, 23, '마지막 문이에요! 🟨 노란 열쇠로 열어요.');
    M.door(6, 2, 26, 'lock_yellow');
    M.fill(5, 1, 27, 7, 1, 29, 'goal');
    return M.done([2.5, 2, 2.5], '#3a2a1a');
  }

  // 4. 🏜️ 피라미드: 바닥 y=1, 방 높이 5
  function pyramid() {
    const M = make(13, 9, 37), y = 1;
    M.room(0, 0, 12, 14, y, 5, 'sand', 'sand');
    M.room(0, 14, 12, 24, y, 5, 'sand', 'sand');
    M.room(0, 24, 12, 32, y, 5, 'sand', 'sand');
    M.room(0, 32, 12, 36, y, 5, 'gold', 'sand');
    // 방 1: 바닥이 용암, 모래 징검다리를 건너 레버
    M.sign(0, 3, 2, '🔥 바닥의 용암을 조심해요!\n모래 징검다리를 건너가서 레버를 당겨요.');
    M.fill(1, 0, 4, 11, 0, 11, 'sand');           // 용암 밑바닥
    M.fill(1, 1, 4, 11, 1, 11, 'lava');
    [[6, 5], [6, 7], [4, 8], [4, 10], [6, 11]].forEach(([x, z]) => M.set(x, 1, z, 'sand'));
    M.levers([[3, 3, 14]], [1], M.door(9, 2, 14, 'gate'));
    // 방 2: 상자 셋 중 하나에 빨간 열쇠, 양쪽 벽에서 화살
    M.sign(6, 3, 14, '보물 상자 셋 중 하나에 🟥 빨간 열쇠가!\n🏹 벽의 발사기가 화살을 쏘니 서둘러요.');
    M.chest(2, 2, 17, 'bread', '꽝! 대신 빵이에요.');
    M.chest(10, 2, 17, 'apple', '꽝! 대신 사과예요.');
    M.chest(6, 2, 22, 'key_red', '찾았다! 🟥 빨간 열쇠!');
    M.set(0, 3, 20, 'dispenser'); M.set(12, 3, 20, 'dispenser');
    M.door(6, 2, 24, 'lock_red');
    // 방 3: 셈 문제로 번호 자물쇠
    M.sign(0, 3, 26, '🟥 첫째 숫자 = 2 + 3');
    M.sign(0, 3, 30, '🟦 둘째 숫자 = 9 - 8');
    M.sign(12, 3, 26, '🟨 셋째 숫자 = 4 × 2');
    M.sign(12, 3, 30, '🟩 넷째 숫자 = 10 - 3');
    M.code(5, 3, 32, '5187', M.door(6, 2, 32, 'gate'));
    M.mob('slime', 3.5, 2, 29.5); M.mob('slime', 9.5, 2, 29.5);
    M.fill(5, 1, 33, 7, 1, 35, 'goal');
    return M.done([6.5, 2, 1.5], '#ffd9a0', { fireEvery: 2.8 });
  }

  // 5. 🧙 마법사의 탑: 4층 (층 바닥 y = 1, 7, 13, 19), 사다리로 올라간다
  function tower() {
    const M = make(11, 27, 11), F = [1, 7, 13, 19];
    M.fill(0, 0, 0, 10, 0, 10, 'stone');
    F.forEach((yb) => M.fill(0, yb, 0, 10, yb, 10, 'stone'));
    M.fill(0, 1, 0, 10, 25, 0, 'lapis'); M.fill(0, 1, 10, 10, 25, 10, 'lapis');
    M.fill(0, 1, 0, 0, 25, 10, 'lapis'); M.fill(10, 1, 0, 10, 25, 10, 'lapis');
    M.fill(0, 25, 0, 10, 25, 10, 'lapis');
    // 1층: 고스트 블록을 타고 파란 열쇠 → 파란 문 안의 사다리
    M.sign(0, 3, 2, '마법사의 탑에 갇혔어요! 꼭대기까지 올라가요.\n👻 고스트 블록은 나타났다 사라져요.\n박자 맞춰 뛰어서 🟦 파란 열쇠를 가져와요!');
    M.set(5, 2, 5, 'planks');
    M.set(5, 3, 7, 'ghost1');
    M.set(3, 3, 7, 'ghost2');
    M.fill(1, 2, 7, 1, 3, 9, 'lapis');            // 열쇠가 있는 선반
    M.key('blue', 1.5, 4, 8.5);
    M.fill(8, 2, 8, 8, 8, 8, 'ladder');           // 1층 → 2층 사다리
    M.fill(7, 2, 7, 7, 4, 9, 'stone'); M.fill(9, 2, 7, 9, 4, 9, 'stone'); M.fill(8, 2, 9, 8, 4, 9, 'stone'); M.set(8, 4, 7, 'stone');
    M.door(8, 2, 7, 'lock_blue');
    // 2층: 레버 다섯 개, 구석의 해골
    M.sign(5, 9, 10, '레버 다섯 개를 맞추면 위층 사다리의 철창이 열려요.\n🟢 양쪽 끝과 한가운데만 켜요!');
    M.levers([[0, 9, 2], [0, 9, 3], [0, 9, 4], [0, 9, 5], [0, 9, 6]], [1, 0, 1, 0, 1], M.door(2, 8, 7, 'gate'));
    M.fill(2, 8, 8, 2, 14, 8, 'ladder');          // 2층 → 3층 사다리
    M.fill(1, 8, 7, 1, 10, 9, 'stone'); M.fill(3, 8, 7, 3, 10, 9, 'stone'); M.fill(2, 8, 9, 2, 10, 9, 'stone'); M.set(2, 10, 7, 'stone');
    M.mob('skeleton', 8.5, 8, 1.5);
    M.items.push({ type: 'bread', x: 5.5, y: 8, z: 5.5 });
    // 3층: 번호 네 자리 (표지판·상자·숨은 벽장·화살 맞으며)
    M.sign(0, 15, 5, '🟥 첫째 숫자는 7\n(나머지 숫자도 이 층 어딘가에! 벽장도 살펴봐요)');
    M.chest(8, 14, 2, null, '🟦 둘째 숫자는 0');
    M.fill(7, 14, 7, 9, 16, 7, 'stone'); M.fill(7, 14, 8, 7, 16, 9, 'stone'); // 벽장
    M.door(7, 14, 8, 'cracked');
    M.sign(10, 15, 9, '🟨 셋째 숫자는 4');
    M.sign(5, 15, 10, '🟩 넷째 숫자는 9');
    M.set(10, 15, 3, 'dispenser');
    M.fill(5, 14, 4, 5, 20, 4, 'ladder');         // 3층 → 꼭대기 사다리
    M.fill(4, 14, 3, 4, 16, 5, 'stone'); M.fill(6, 14, 3, 6, 16, 5, 'stone'); M.fill(5, 14, 3, 5, 16, 3, 'stone'); M.set(5, 16, 5, 'stone');
    M.code(4, 15, 5, '7049', M.door(5, 14, 5, 'gate'));
    // 꼭대기: 좀비를 피해 도착 블록
    M.sign(0, 21, 5, '🎉 꼭대기예요! 초록 도착 블록을 밟으면 탈출!');
    M.mob('zombie', 3.5, 20, 8.5);
    M.fill(7, 19, 7, 8, 19, 8, 'goal');
    return M.done([2.5, 2, 2.5], '#2a2060');
  }

  const BUILD = [cabin, prison, library, pyramid, tower];
  const build = (lv) => BUILD[lv - 1]();
  return { LEVELS, build };
})();
