// costume.js — 우리 마당 도트 그림: 나 꾸미기 아이템 + 미니룸 가구·인형
// 글자 그림(rows): 글자 하나 = 점 하나 ('.'는 빈칸). 가구는 네모 그리기(rects: [x, y, 너비, 높이, 색]).
// Costume.url('mariocap') → 그림 주소
const Costume = (() => {
  const K = '#2a1a1f', W = '#ffffff';
  const ART = {
    // ===== 🎩 모자·머리 =====
    mariocap: { pal: { R: '#e52521', r: '#a8140f' }, rows: [
      '.....KKKKK......', '...KKRRRRRKK....', '..KRRRWWWRRRK...', '.KRRRWRKRWRRRK..', '.KRRRWKWKWRRRK..',
      'KRRRRRWWWRRRRRK.', 'KrrrrrrrrrrrrrrK', '.KKKKKKKKKrrrrrK', '..........KKKKK.'] },
    luigicap: { pal: { R: '#2fa84a', r: '#1c7a33' }, rows: [
      '.....KKKKK......', '...KKRRRRRKK....', '..KRRRWWWRRRK...', '.KRRRWKWWWRRRK..', '.KRRRWKKKWRRRK..',
      'KRRRRRWWWRRRRRK.', 'KrrrrrrrrrrrrrrK', '.KKKKKKKKKrrrrrK', '..........KKKKK.'] },
    toadcap: { pal: { R: '#e52521' }, rows: [
      '....KKKKKKKK....', '..KKWWRRRRWWKK..', '.KWWWRRRRRRWWWK.', 'KRRWWWRRRRWWWRRK',
      'KRRRWWWWWWWWRRRK', 'KRRWWWWWWWWWWRRK', 'KWWWWWWWWWWWWWWK', '.KKKKKKKKKKKKKK.'] },
    diahelm: { pal: { D: '#5fe0d8', d: '#2aa3a0' }, rows: [
      '.KKKKKKKKKKKKKK.', 'KDDDDDDDDDDDDDDK', 'KDdDDDDDDDDDDdDK', 'KDDDDDDDDDDDDDDK', 'KDDKKKKKKKKKKDDK',
      'KDDK........KDDK', 'KDdK........KdDK', 'KDDK........KDDK', 'KKKK........KKKK'] },
    goldhelm: { pal: { D: '#ffd43b', d: '#d9a400' }, base: 'diahelm' },
    netherhelm: { pal: { D: '#4a4248', d: '#2c262b' }, base: 'diahelm' },
    pumpkin: { pal: { O: '#f08a1c', o: '#c4650b', Y: '#ffe066' }, rows: [
      'KKKKKKKKKKKKKKKK', 'KOOOOoOOOOoOOOOK', 'KOOOOoOOOOoOOOOK', 'KOOKKKoOOoKKKOOK', 'KOOKYKoOOoKYKOOK',
      'KOOOOoOOOOoOOOOK', 'KOOOOoKKKKoOOOOK', 'KOOOKKYYYYKKOOOK', 'KOOOKYYYYYYKOOOK', 'KOOOOoKKKKoOOOOK',
      'KOOOOoOOOOoOOOOK', 'KKKKKKKKKKKKKKKK'] },
    creeperhead: { pal: { G: '#5fbf4a', g: '#3e8f2f' }, rows: [
      'GGgGGGgG', 'GKKGgKKG', 'GKKgGKKG', 'gGGKKGGg', 'GGKKKKGG', 'GgKKKKgG', 'GGKGgKGG', 'gGGGGGgG'] },
    kittybow: { pal: { R: '#e8202a', Y: '#ffd43b' }, rows: [
      '.KKK....KKK.', 'KRRRK..KRRRK', 'KRRRRKKRRRRK', 'KRRRKYYKRRRK', 'KRRRRKKRRRRK', 'KRRRK..KRRRK', '.KKK....KKK.'] },
    kuromihood: { pal: { K: '#111111', B: '#3a3a3a', P: '#ff8fc7' }, rows: [
      'KK............KK', 'KBK..........KBK', 'KBBK........KBBK', 'KBBBKKKKKKKKBBBK', 'KBBBBBBBBBBBBBBK',
      'KBBBBBBPPBBBBBBK', 'KBBBBBPKKPBBBBBK', 'KBBBBBBPPBBBBBBK', 'KBBK........KBBK', 'KBBK........KBBK',
      'KBBK........KBBK', '.KK..........KK.'] },
    melodyhood: { pal: { P: '#ffb3d1', p: '#ff7fae', Y: '#ffd43b' }, rows: [
      '..KK........KK..', '.KPPK......KPPK.', '.KPpK......KpPK.', '.KPpPKKKKKKPpPK.', 'KPPPPPPPPPPPPPPK',
      'KPPPPPPPPPPPWYWK', 'KPPPPPPPPPPPPWPK', 'KPPK........KPPK', 'KPPK........KPPK', 'KPPK........KPPK', '.KK..........KK.'] },
    cinnaears: { pal: { K: '#7fb8e0', b: '#d6efff' }, rows: [
      '....KKKKKKKK....', '..KKWWWWWWWWKK..', 'KKWWK......KWWKK', 'KWWK........KWWK', 'KWWK........KWWK',
      'KWWK........KWWK', 'KWbK........KbWK', '.KK..........KK.'] },
    purinberet: { pal: { B: '#8b5a2b', b: '#6b4420' }, rows: [
      '......KK.....', '...KKKBBKKK..', '..KBBBBBBBBK.', '.KBBBBBBBBBBK', '.KbbbbbbbbbbK', '.KKKKKKKKKKKK'] },
    gat: { pal: { G: '#2b2b33', g: '#22222288', B: '#c9a227' }, rows: [
      '.....KKKKKK.....', '.....KGGGGK.....', '.....KGGGGK.....', '.....KGGGGK.....', '.....KBBBBK.....',
      'KKKKKKKKKKKKKKKK', '.KggggggggggggK.', '..KKKKKKKKKKKK..', '..B..........B..', '..B..........B..', '..B..........B..'] },
    honmoon: { pal: { Y: '#ffd43b', P: '#ff5fd2', V: '#9b5de5' }, rows: [
      '.......K........', '......KPK.......', '..K...KYK...K...', '.KPK.KYYYK.KPK..', '.KYYKYYPYYKYYK..',
      'KYYYYYVYVYYYYYK.', 'KYYYYYYYYYYYYYYK', '.KKKKKKKKKKKKKK.'] },
    beeband: { pal: { Y: '#ffd43b' }, rows: [
      '.K..........K.', 'KYK........KYK', '.K..........K.', '..K........K..', '...K......K...', '..KYYYYYYYYK..', '..KKKKKKKKKK..'] },

    // ===== 👓 얼굴 꾸미기 =====
    mustache: { pal: { M: '#3a1f0a' }, rows: [
      '..KKK....KKK..', '.KMMMK..KMMMK.', 'KMMMMMKKMMMMMK', 'KMMMMMMMMMMMMK', '.KKMMMKKMMMKK.', '...KKK..KKK...'] },
    pxshades: { rows: [
      'KKKKKKKKKKKKKKKK', '.KWKKKK..KWKKKK.', '.KKWKKK..KKWKKK.', '..KKKK....KKKK..'] },
    heartgl: { pal: { P: '#ff4f9a' }, rows: [
      '.PP.PP...PP.PP.', 'PWPPPPPKPWPPPPP', 'PPPPPPP.PPPPPPP', '.PPPPP...PPPPP.', '..PPP.....PPP..', '...P.......P...'] },
    endereyes: { pal: { E: '#e079fa', e: '#b300e6' }, rows: [
      'eeeEEE....EEEeee', 'eeeEEE....EEEeee'] },
    blush: { pal: { P: '#ff9cc2cc' }, rows: [
      '.PP..........PP.', 'PPPP........PPPP', '.PP..........PP.'] },

    // ===== ✋ 손에 들기 =====
    diasword: { pal: { D: '#5fe0d8', L: '#c8fffb', d: '#2aa3a0', B: '#6b4423' }, rows: [
      '.........KKK', '........KLDK', '.......KLDK.', '......KLDK..', '.KK..KLDK...', '.KdKKLDK....',
      '..KdBDK.....', '...KBdK.....', '..KBKKdK....', '.KBK..KK....', 'KBK.........', 'KK..........'] },
    diapick: { pal: { D: '#5fe0d8', B: '#6b4423' }, rows: [
      '...KKKKKK...', '..KDDDDDDK..', '.KDDKKKKDDK.', '.KDK.KBK.KDK', '.KK..KBK..KK', '.....KBK....',
      '.....KBK....', '.....KBK....', '.....KBK....', '.....KKK....'] },
    torch: { pal: { Y: '#ffe066', O: '#ff9a1f', B: '#6b4423' }, rows: [
      '.KKK.', 'KYOYK', 'KOWOK', '.KBK.', '.KBK.', '.KBK.', '.KBK.', '.KBK.', '.KKK.'] },
    mushroom: { pal: { R: '#e52521', S: '#ffe9c4' }, rows: [
      '....KKKK....', '..KKRRWWKK..', '.KWWRRRWWWK.', '.KWWRRRRRRK.', 'KRRRRWWRRRRK', 'KRRRWWWWRRRK',
      'KRRRWWWWRRRK', '.KKKKKKKKKK.', '..KSSKKSSK..', '..KSSKKSSK..', '..KSSSSSSK..', '...KKKKKK...'] },
    fireflower: { pal: { O: '#ff9a1f', R: '#e52521', Y: '#ffe066', G: '#2fa84a' }, rows: [
      '...KKKKKK...', '..KOOOOOOK..', '.KORRRRRROK.', '.KORYYYYROK.', '.KORRRRRROK.', '..KOOOOOOK..',
      '...KKKKKK...', '.KK..KG..KK.', 'KGGK.KG.KGGK', '.KGGKKGKGGK.', '..KKGGGGKK..', '....KKKK....'] },
    superstar: { pal: { Y: '#ffd43b' }, rows: [
      '.....KK.....', '....KYYK....', '....KYYK....', 'KKKKYYYYKKKK', 'KYYYKYYKYYYK', '.KYYKYYKYYK.',
      '..KYYYYYYK..', '..KYYYYYYK..', '.KYYYKKYYYK.', '.KYYK..KYYK.', 'KYK......KYK', 'KK........KK'] },
    mic: { pal: { V: '#c0c6d0', Y: '#ffd43b' }, rows: [
      '..KKKK..', '.KVVVVK.', '.KVWVVK.', '.KVVVVK.', '..KKKK..', '...KYK..', '...KYK..', '...KYK..', '...KYK..', '...KKK..'] },
    lightstick: { pal: { P: '#ff5fd2', B: '#444' }, rows: [
      '...KKK...', '..KPWPK..', '.KPPWPPK.', '..KPPPK..', '...KKK...', '...KBK...', '...KBK...', '...KBK...', '...KKK...'] },

    // ===== 🐾 단짝·인형 =====
    kitty: { pal: { R: '#e8202a', Y: '#ffd43b' }, rows: [
      '.KK......RRR..', 'KWWK...KRRYRR.', 'KWWWKKKKRRRRK.', 'KWWWWWWWWRRWK.', 'KWWWWWWWWWWWWK', 'KWWKWWWWWWKWWK',
      'KWWKWWWWWWKWWK', 'KKWWWWYYWWWWKK', 'KWWWWWWWWWWWWK', '.KWWWWWWWWWWK.', '..KKKKKKKKKK..'] },
    melody: { pal: { P: '#ffb3d1', Y: '#ffd43b' }, rows: [
      '..KK......KK..', '.KPPK....KPPK.', '.KPPK....KPPK.', '.KPPPKKKKPPPK.', 'KPPPPPPPPPPYWK', 'KPPKKKKKKKKPPK',
      'KPKWWWWWWWWKPK', 'KPKWKWWWWKWKPK', 'KPKWWWYYWWWKPK', 'KPKWWWWWWWWKPK', '.KKKWWWWWWKKK.', '...KKKKKKKK...'] },
    kuromi: { pal: { K: '#111111', B: '#3a3a3a', P: '#ff8fc7' }, rows: [
      '.KK........KK.', 'KBBK......KBBK', 'KBBBKKKKKKBBBK', 'KBBBBBPPBBBBBK', 'KBBBBPKKPBBBBK', 'KBBBBBPPBBBBBK',
      'KBBKKKKKKKKBBK', 'KBKWWWWWWWWKBK', 'KBKWKWWWWKWKBK', 'KBKWWWPPWWWKBK', '.KKKWWWWWWKKK.', '...KKKKKKKK...'] },
    cinna: { pal: { K: '#7fb8e0', E: '#2b4a7a', P: '#ffb3d1' }, rows: [
      '....KKKKKK....', '...KWWWWWWK...', '.KKWWWWWWWWKK.', 'KWWWWWWWWWWWWK', 'KWWWEWWWWEWWWK', 'KWWPWWWWWWPWWK',
      'KWWWWWEEWWWWWK', '.KWWWWWWWWWWK.', 'KWWK.KKKK.KWWK', 'KWWK......KWWK', 'KWWK......KWWK', '.KK........KK.'] },
    purin: { pal: { Y: '#ffe066', B: '#8b5a2b', E: '#3a2a1a' }, rows: [
      '.....KBBK.....', '....KBBBBK....', '..KKKKKKKKKK..', '.KYYYYYYYYYYK.', 'KYYYYYYYYYYYYK', 'KYYYEYYYYEYYYK',
      'KYYYYYYYYYYYYK', 'KYYYYYBBYYYYYK', 'KYYYYYYYYYYYYK', '.KYYYYYYYYYYK.', '..KKKKKKKKKK..'] },
    slime: { pal: { G: '#7fd36a', g: '#5cb84a', L: '#b4f0a0' }, rows: [
      'KKKKKKKKKKKK', 'KLLGGGGGGGLK', 'KLggggggggGK', 'KGgKKggKKgGK', 'KGgKKggKKgGK', 'KGggggggggGK',
      'KGgggKKgggGK', 'KGggggggggGK', 'KLGGGGGGGGLK', 'KKKKKKKKKKKK'] },
    bee: { pal: { Y: '#ffd43b', B: '#3a2a1a', w: '#d6f0ffcc' }, rows: [
      '..ww..ww....', '.wwwwwwww...', 'KKKKKKKKKKK.', 'KYYBBYYBBYK.', 'KWKBBYYBBYKK', 'KYYBBYYBBYKB',
      'KYYBBYYBBYK.', 'KKKKKKKKKKK.'] },
    axolotl: { pal: { P: '#ffb3d1', R: '#ff5f8f' }, rows: [
      'R.KKKKKKKK.R', 'RRKPPPPPPKRR', '.KPPPPPPPPK.', 'RKPKPPPPKPKR', '.KPPPPPPPPK.', 'RKPPPKKPPPKR', '.KPPPPPPPPK.', '..KKKKKKKK..'] },
    boo: { pal: { R: '#e8202a' }, rows: [
      '...KKKKK...', '.KKWWWWWKK.', 'KWWWWWWWWWK', 'KWKWWWKWWWK', 'KWKWWWKWWWK', 'KWWWWWWWWWK',
      'KWWKKKKKWWK', 'KWWKRRRKWWK', 'KWWWKKKWWWK', '.KWWWWWWWK.', 'KWWKWWWKWWK', '.KK.KKK.KK.'] },
    magpie: { pal: { B: '#1b1b2a', L: '#3a6fd8', Y: '#f5b700' }, rows: [
      '....KKK.....', '...KBBBK....', '..KBBWBBK...', '..KBBBBBKYY.', '..KBBBBBK...', '.KBWWWBBK...',
      'KBWWWWWBBK..', 'KBWWWWBLLBK.', '.KBBWBLLLBK.', '..KKKBBLLLK.', '...KK.KKKKK.'] },
  };

  // ===== 🛏 가구 (네모로 그려요) =====
  const WD = '#a0673a', wd = '#7a4a2a', WL = '#c8955a';
  const FURN = {
    bed2: [32, 16, [[0, 0, 4, 16, wd], [1, 1, 2, 2, WL], [4, 9, 28, 3, WD], [28, 12, 3, 4, wd], [4, 12, 2, 4, wd], [4, 6, 28, 3, W],
      [11, 4, 21, 6, '#ff8fb8'], [11, 4, 21, 1, '#ff5f9a'], [15, 6, 2, 2, '#fff3'], [23, 6, 2, 2, '#fff3'], [5, 3, 6, 3, W], [5, 5, 6, 1, '#dcdcdc']]],
    desk2: [32, 16, [[0, 6, 32, 2, WD], [0, 6, 32, 1, WL], [1, 8, 2, 8, wd], [29, 8, 2, 8, wd], [19, 8, 10, 6, WL], [19, 10, 10, 1, wd], [23, 11, 2, 1, '#ffd43b'],
      [3, 0, 1, 1, '#ffe066'], [2, 1, 4, 2, '#ffd43b'], [3, 3, 1, 3, '#555'], [2, 5, 3, 1, '#555'],
      [9, 3, 6, 1, '#e63946'], [9, 4, 6, 1, '#4361ee'], [10, 5, 5, 1, '#2a9d8f'], [22, 2, 6, 4, '#555'], [23, 3, 4, 2, '#9fd3f0'], [24, 6, 2, 0.01, '#555']]],
    bookshelf: [16, 16, [[0, 0, 16, 16, wd], [1, 1, 14, 14, '#5a3520'], [1, 5, 14, 1, WD], [1, 10, 14, 1, WD],
      [2, 1, 2, 4, '#e63946'], [4, 2, 2, 3, '#4361ee'], [6, 1, 1, 4, '#ffd43b'], [8, 2, 2, 3, '#2a9d8f'], [11, 1, 2, 4, '#9b5de5'],
      [2, 6, 1, 4, '#f4a261'], [3, 7, 2, 3, '#90be6d'], [6, 6, 2, 4, '#f15bb5'], [9, 7, 3, 3, '#4361ee'], [13, 6, 1, 4, '#e63946'],
      [2, 11, 3, 4, '#ffd43b'], [5, 12, 2, 3, '#e63946'], [9, 11, 2, 4, '#2a9d8f'], [11, 12, 3, 3, '#9b5de5']]],
    wardrobe: [16, 16, [[1, 0, 14, 15, WD], [2, 1, 12, 13, WL], [7.5, 1, 1, 13, wd], [6, 6, 1, 2, '#ffd43b'], [9, 6, 1, 2, '#ffd43b'], [2, 15, 2, 1, wd], [12, 15, 2, 1, wd]]],
    dresser: [16, 16, [[1, 4, 14, 11, WD], [2, 5, 12, 3, WL], [2, 9, 12, 3, WL], [7, 6, 2, 1, '#ffd43b'], [7, 10, 2, 1, '#ffd43b'], [2, 15, 2, 1, wd], [12, 15, 2, 1, wd],
      [10, 1, 3, 3, '#9fd3f0'], [11, 0, 1, 1, '#e63946'], [3, 2, 3, 2, '#f15bb5']]],
    lamp: [16, 16, [[4, 1, 8, 1, '#ffd43b'], [3, 2, 10, 2, '#ffe066'], [2, 4, 12, 2, '#ffd43b'], [7, 6, 2, 8, '#666'], [4, 14, 8, 2, '#555'], [5, 6, 6, 1, '#fff7c2']]],
    chest: [16, 16, [[1, 2, 14, 13, '#a8723c'], [1, 2, 14, 1, '#5a3520'], [1, 7, 14, 1, '#5a3520'], [1, 14, 14, 1, '#5a3520'], [1, 2, 1, 13, '#5a3520'], [14, 2, 1, 13, '#5a3520'],
      [7, 6, 2, 3, '#cfd6dd'], [7, 8, 2, 1, '#555'], [3, 4, 10, 2, '#b98448']]],
    craft: [16, 16, [[0, 0, 16, 4, '#c8955a'], [1, 1, 14, 2, '#a0673a'], [3, 1, 1, 2, '#7a4a2a'], [7, 1, 1, 2, '#7a4a2a'], [11, 1, 1, 2, '#7a4a2a'],
      [0, 4, 16, 12, '#8b5a2b'], [2, 6, 3, 7, '#6b4423'], [3, 6, 1, 4, '#aaa'], [10, 6, 4, 2, '#aaa'], [11, 8, 1, 5, '#6b4423'], [0, 15, 16, 1, '#5a3520']]],
    furnace: [16, 16, [[0, 0, 16, 16, '#8a8a8a'], [0, 0, 16, 1, '#a8a8a8'], [2, 2, 3, 2, '#6f6f6f'], [10, 3, 4, 2, '#6f6f6f'], [3, 7, 10, 7, '#3a3a3a'], [4, 10, 8, 4, '#ff9a1f'], [6, 9, 4, 3, '#ffe066'], [3, 6, 10, 1, '#555']]],
    tnt: [16, 16, [[0, 0, 16, 16, '#d63a2a'], [0, 0, 16, 1, '#ff6b5a'], [0, 5, 16, 6, W], [3, 6, 3, 1, K], [4, 7, 1, 3, K], [7, 6, 1, 4, K], [8, 7, 1, 1, K], [9, 6, 1, 4, K], [11, 6, 3, 1, K], [12, 7, 1, 3, K],
      [2, 0, 1, 16, '#a82a1d'], [7, 0, 1, 5, '#a82a1d'], [7, 11, 1, 5, '#a82a1d'], [13, 0, 1, 5, '#a82a1d'], [13, 11, 1, 5, '#a82a1d']]],
    qblock: [16, 16, [[0, 0, 16, 16, '#c46a10'], [1, 1, 14, 14, '#f8b52c'], [2, 2, 1, 1, '#c46a10'], [13, 2, 1, 1, '#c46a10'], [2, 13, 1, 1, '#c46a10'], [13, 13, 1, 1, '#c46a10'],
      [6, 3, 4, 1, W], [5, 4, 2, 2, W], [9, 4, 2, 3, W], [8, 7, 2, 2, W], [7, 9, 2, 1, W], [7, 11, 2, 2, W], [10, 5, 1, 2, '#c46a10'], [9, 9, 1, 1, '#c46a10'], [9, 12, 1, 1, '#c46a10']]],
    brick: [16, 16, [[0, 0, 16, 16, '#3a1a0a'], [0, 0, 7, 3, '#c84c0c'], [8, 0, 8, 3, '#c84c0c'], [0, 4, 3, 3, '#c84c0c'], [4, 4, 8, 3, '#c84c0c'], [13, 4, 3, 3, '#c84c0c'],
      [0, 8, 7, 3, '#c84c0c'], [8, 8, 8, 3, '#c84c0c'], [0, 12, 3, 4, '#c84c0c'], [4, 12, 8, 4, '#c84c0c'], [13, 12, 3, 4, '#c84c0c']]],
    pipe: [16, 16, [[0, 0, 16, 5, '#1f8a2a'], [1, 1, 14, 3, '#3fc850'], [2, 1, 2, 3, '#a6f0a6'], [1, 5, 14, 11, '#1f8a2a'], [2, 5, 12, 11, '#3fc850'], [3, 5, 2, 11, '#a6f0a6'], [11, 5, 2, 11, '#1f8a2a']]],
    heart: [16, 16, [[2, 3, 5, 2, '#ff5f9a'], [9, 3, 5, 2, '#ff5f9a'], [1, 5, 14, 4, '#ff5f9a'], [2, 9, 12, 2, '#ff5f9a'], [4, 11, 8, 2, '#ff5f9a'], [6, 13, 4, 1, '#ff5f9a'], [7, 14, 2, 1, '#ff5f9a'], [3, 5, 2, 2, '#ffc2da']]],
    rug2: [32, 16, [[0, 10, 32, 6, '#9b5de5'], [1, 11, 30, 4, '#c7a6ff'], [3, 12, 26, 2, '#9b5de5'], [6, 12, 2, 2, '#ffd43b'], [15, 12, 2, 2, '#ffd43b'], [24, 12, 2, 2, '#ffd43b']]],
    // 벽
    shelf2: [32, 16, [[0, 10, 32, 2, WD], [2, 12, 2, 3, wd], [28, 12, 2, 3, wd], [2, 4, 2, 6, '#e63946'], [4, 5, 2, 5, '#4361ee'], [6, 3, 2, 7, '#ffd43b'], [8, 6, 3, 4, '#2a9d8f'],
      [14, 6, 5, 4, '#c8553d'], [13, 4, 7, 2, '#5cb84a'], [15, 2, 3, 2, '#7fd36a'], [23, 4, 5, 6, '#ffd43b'], [24, 5, 3, 3, '#fff7c2'], [25, 3, 1, 1, '#ffd43b']]],
    window2: [32, 16, [[0, 0, 32, 16, W], [1, 1, 30, 14, '#7fc8f8'], [1, 10, 30, 5, '#a8dcff'], [4, 3, 6, 2, W], [3, 4, 9, 2, W], [20, 6, 7, 2, W], [19, 7, 9, 1, W], [26, 2, 3, 3, '#ffe066'],
      [15.5, 1, 1, 14, W], [1, 7.5, 30, 1, W], [0, 0, 3, 16, '#ff8fb8'], [29, 0, 3, 16, '#ff8fb8']]],
    poster: [16, 16, [[0, 0, 16, 16, '#2b1a4a'], [1, 1, 14, 14, '#4b2a7a'], [1, 1, 14, 2, '#ffd43b'], [3, 4, 3, 3, '#9b5de5'], [3, 7, 3, 5, '#ff5fd2'], [7, 4, 2, 3, '#111'], [6, 7, 4, 5, '#ffd43b'],
      [11, 4, 3, 3, '#ff8fc7'], [11, 7, 3, 5, '#5fe0d8'], [1, 13, 14, 1, '#ff5fd2'], [2, 2, 1, 1, '#fff'], [13, 2, 1, 1, '#fff']]],
    mcpaint: [16, 16, [[0, 0, 16, 16, '#7a4a2a'], [1, 1, 14, 14, '#7fc8f8'], [1, 9, 14, 6, '#5cb84a'], [1, 12, 14, 3, '#8b5a2b'], [3, 3, 3, 3, '#ffe066'], [9, 5, 4, 4, '#2f8a3a'], [10, 9, 2, 3, '#6b4423']]],
    coin: [16, 16, [[5, 1, 6, 1, '#c46a10'], [3, 2, 10, 12, '#f8b52c'], [5, 14, 6, 1, '#c46a10'], [2, 4, 1, 8, '#c46a10'], [13, 4, 1, 8, '#c46a10'], [7, 4, 2, 8, '#ffe066'], [8, 4, 1, 8, '#c46a10']]],
  };

  const cache = {};
  function rowsOf(a) { return a.base ? ART[a.base].rows : a.rows; }
  function url(id) {
    if (cache[id]) return cache[id];
    const c = document.createElement('canvas'), g = c.getContext('2d');
    if (FURN[id]) {
      const [w, h, rects] = FURN[id];
      c.width = w; c.height = h;
      rects.forEach(([x, y, rw, rh, col]) => { g.fillStyle = col; g.fillRect(x, y, rw, rh); });
    } else {
      const a = ART[id]; if (!a) return '';
      const rows = rowsOf(a), w = Math.max(...rows.map((r) => r.length)), pal = { K, W, ...a.pal };
      c.width = w; c.height = rows.length;
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.' || !pal[ch]) return; g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); }));
    }
    return (cache[id] = c.toDataURL());
  }
  return { url, has: (id) => !!(ART[id] || FURN[id]) };
})();
