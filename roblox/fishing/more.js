// 나중에 더한 물고기 100종. 다섯 곳에 20종씩, 뒤로 갈수록 귀하다. 힘·시간·값은 순서로 정한다
// [이름, 몸 색, 배 색, 모양]. 모양: nose 뾰족한 코, fin 큰 등지느러미, glow 빛남, stripe 줄무늬 색, long 길쭉한 정도, size 크기
const LISTS = [
  { price: [120, 50000], fish: [ // 호수
    ['통통 붕어', 0x8a8f5a, 0xe8e2c0, { size: 0.8 }], ['졸린 잉어', 0x7a6a4a, 0xd9c9a0], ['꼬마 미꾸라지', 0x6b5a3a, 0xc9b98a, { long: 1.4, size: 0.7 }], ['수염 메기', 0x4a5048, 0xc4c8b4, { long: 1.2 }], ['초록 배스', 0x4f8a4a, 0xe4ecc8, { stripe: 0x2f5a30 }],
    ['파란 블루길', 0x3f78b8, 0xf0b04a, { size: 0.8 }], ['줄무늬 동자개', 0xb8953a, 0xf0e2a8, { stripe: 0x4a3a1a }], ['얌전한 누치', 0xa8b0a8, 0xf2f4ee], ['물방울 금붕어', 0xf08a3a, 0xffffff, { fin: true, size: 0.8 }], ['딸기 금붕어', 0xe5484d, 0xffd0d8, { fin: true, size: 0.85 }],
    ['거울 잉어', 0xb8c8d8, 0xf4f8ff, { stripe: 0x8aa0b8 }], ['진흙 가물치', 0x4a3f30, 0x9a8a6a, { long: 1.3, stripe: 0x2a2218 }], ['나뭇잎 붕어', 0x5fae4a, 0xd8f0a0, { stripe: 0x3a7a30 }], ['달빛 잉어', 0xe8e4b8, 0xffffff, { glow: true }], ['사탕 붕어', 0xff8fc4, 0xffffff, { stripe: 0xe5484d }],
    ['벚꽃 잉어', 0xffc0d8, 0xfff4f8, { fin: true }], ['은하수 메기', 0x3a2f7a, 0xb0a0ff, { glow: true, long: 1.2 }], ['크리스탈 붕어', 0x8fe8f0, 0xf0ffff, { glow: true }], ['임금님 잉어', 0xd6303a, 0xffd84a, { fin: true, size: 1.2, stripe: 0xffd84a }], ['호수의 수호신', 0x2fae8a, 0xf0fff0, { fin: true, glow: true, size: 1.35 }]] },
  { price: [250, 100000], fish: [ // 강
    ['꼬마 은어', 0xa8b890, 0xf6f8e8, { size: 0.7 }], ['모래무지', 0xc8b080, 0xf4ecd0, { size: 0.8 }], ['얼룩 돌고기', 0x6a5a48, 0xd8c8a8, { stripe: 0x3a3028 }], ['버들치', 0x7a8a50, 0xe8ecc8, { size: 0.75 }], ['날쌘 갈겨니', 0x5a90a0, 0xffd0a0, { stripe: 0x2a5a78 }],
    ['빨간 산천어', 0xc85a4a, 0xf8e0d0, { stripe: 0x7a3a50 }], ['자갈 꺽지', 0x5a6048, 0xb0b898, { fin: true }], ['톡쏘는 퉁가리', 0xd08a30, 0xf8e0a0, { size: 0.8 }], ['물살 열목어', 0x9a7a98, 0xf0e4f0], ['얼룩 황쏘가리', 0xe8b830, 0xfff0b0, { stripe: 0x8a6a10, fin: true }],
    ['강철 철갑상어', 0x708090, 0xd8e0e8, { nose: 2, long: 1.3 }], ['단풍 송어', 0xe0702a, 0xffd070, { stripe: 0xb03020 }], ['이끼 메기', 0x4a7a3a, 0xa8c880, { long: 1.2 }], ['조약돌 장어', 0x7a8088, 0xc8ccd0, { long: 1.7, stripe: 0x50565c }], ['폭포 연어', 0x4aa8d8, 0xffffff, { stripe: 0xffffff }],
    ['별무늬 송어', 0x3a4a8a, 0xffe880, { stripe: 0xffe14d }], ['이빨 피라냐', 0x3a4a50, 0xe5484d, { size: 0.9, fin: true }], ['황금 쏘가리', 0xffc21a, 0xfff2b0, { fin: true, glow: true }], ['무지개 연어', 0xff6f91, 0x5fe0b8, { stripe: 0xffd84a, glow: true }], ['강의 용왕', 0x1f9e8a, 0xffd84a, { nose: 1, fin: true, glow: true, long: 1.4, size: 1.2 }]] },
  { price: [400, 200000], fish: [ // 북극
    ['눈송이 빙어', 0xe0f0ff, 0xffffff, { size: 0.7 }], ['은빛 청어', 0xa0b4c8, 0xf4f8fc, { size: 0.8 }], ['북극 곤들매기', 0x5a7a80, 0xf0a080, { stripe: 0x3a5058 }], ['차가운 가자미', 0x9a9080, 0xf0ece0, { size: 0.9 }], ['눈사람 복어', 0xf8fcff, 0xffffff, { size: 0.9, stripe: 0xe5484d }],
    ['고드름 꽁치', 0x70b0e0, 0xf0faff, { nose: 2, long: 1.3, size: 0.8 }], ['하얀 명태', 0xd0d4d0, 0xffffff, { long: 1.2 }], ['얼음땡 대구', 0x88a8b8, 0xe8f4f8], ['솜털 연어', 0xffd8d0, 0xffffff], ['서리 홍어', 0xb0b8d8, 0xf0f0ff, { fin: true }],
    ['파란 임연수어', 0x3a70b0, 0xd0e4f8, { stripe: 0x204878 }], ['펭귄 물고기', 0x2f4678, 0xffffff, { size: 0.95 }], ['눈보라 연어', 0xc0d8f0, 0xffb3a1, { stripe: 0xffffff }], ['빙하 넙치', 0x60a0b8, 0xd8f4ff, { size: 1.1 }], ['유리 물고기', 0xc8f4ff, 0xf8ffff, { glow: true }],
    ['오로라 송어', 0x4df0a8, 0xb98bff, { glow: true, stripe: 0x5fd4ff }], ['북극 철갑상어', 0x506888, 0xe0e8f8, { nose: 3, long: 1.3, fin: true }], ['다이아 빙어', 0x5fe0ee, 0xeaffff, { glow: true, size: 1.05 }], ['얼음 여왕 물고기', 0x9ad0ff, 0xffffff, { fin: true, glow: true, nose: 1, size: 1.15 }], ['북극의 전설', 0x4a6ad0, 0xe8f0ff, { fin: true, glow: true, nose: 4, size: 1.35 }]] },
  { price: [600, 500000], fish: [ // 보트
    ['반짝 멸치', 0x90a8c0, 0xffffff, { size: 0.6 }], ['통통 전갱이', 0x5a8a9a, 0xf0f4e8, { size: 0.8 }], ['줄무늬 고등어', 0x2f6f90, 0xf0f8ff, { stripe: 0x103a50 }], ['노란 방어', 0x5a80a0, 0xffe070, { stripe: 0xffd84a }], ['빨간 참돔', 0xe86a60, 0xffe0d8, { fin: true }],
    ['우럭 아저씨', 0x4a4a48, 0x9a9890, { fin: true }], ['넓적 광어', 0x8a7a50, 0xf4f0e0], ['가시 복어', 0xe0c060, 0xffffff, { fin: true, size: 0.9 }], ['주황 흰동가리', 0xff8020, 0xffb060, { stripe: 0xffffff, size: 0.8 }], ['나비고기', 0xffe14d, 0xffffff, { stripe: 0x222222, size: 0.8 }],
    ['앵무고기', 0x30c0a0, 0xff80b0, { stripe: 0x3080e0 }], ['해마 대장', 0xf0a040, 0xffe8b0, { nose: 2, fin: true, size: 0.9 }], ['검은 다랑어', 0x202838, 0xa0a8b8, { size: 1.15 }], ['꼬리 긴 만새기', 0x40b870, 0xffe14d, { long: 1.4 }], ['망치 상어', 0x7a8a98, 0xf0f4f8, { fin: true, size: 1.15 }],
    ['톱 상어', 0x8a8070, 0xe8e4d8, { nose: 5, fin: true }], ['개복치 할아버지', 0x9aa4b0, 0xe0e4ea, { size: 1.3, fin: true }], ['황금 돛새치', 0xffc21a, 0xfff2b0, { nose: 4, fin: true, glow: true }], ['고래 상어', 0x3a5878, 0xf0f4f8, { size: 1.45, stripe: 0xc8d8e8 }], ['바다의 왕', 0x2040b0, 0xffd84a, { nose: 2, fin: true, glow: true, size: 1.4 }]] },
  { price: [1200, 2000000], fish: [ // 폭풍
    ['젖은 정어리', 0x607890, 0xc8d4e0, { size: 0.7 }], ['바람 날치', 0x80a0c0, 0xf0f4ff, { fin: true, size: 0.8 }], ['천둥 볼락', 0x504038, 0xc0a080, { fin: true }], ['먹물 농어', 0x202028, 0x606070], ['회오리 고등어', 0x406880, 0xd0e0e8, { stripe: 0xffffff }],
    ['소용돌이 장어', 0x305060, 0x80b0c0, { long: 1.7, stripe: 0x80d0e0 }], ['우박 복어', 0xc0c8d0, 0xffffff, { size: 0.95 }], ['번쩍 갈치', 0xe0e8f0, 0xffffff, { long: 1.9, size: 0.85, glow: true }], ['구름 넙치', 0x9098a8, 0xe0e4ec, { size: 1.1 }], ['그림자 아귀', 0x282028, 0x584858, { size: 1.1, fin: true }],
    ['파도 방어', 0x2878b0, 0xe0f4ff, { stripe: 0xffffff }], ['비바람 연어', 0x7a6aa0, 0xd8d0f0], ['천둥 참치', 0x30385a, 0xffe14d, { stripe: 0xffe14d, size: 1.15 }], ['검은 곰치', 0x181c20, 0x505860, { long: 1.6, size: 1.1 }], ['벼락 농어', 0x5a50c0, 0xfff7c0, { stripe: 0xfff7c0, glow: true }],
    ['태풍 상어', 0x486070, 0xe0e8f0, { fin: true, size: 1.3 }], ['심해 초롱아귀', 0x201838, 0x60ffd0, { nose: 1, glow: true, size: 1.2 }], ['유령 청새치', 0xc0b8e8, 0xffffff, { nose: 4, fin: true, glow: true }], ['불꽃 회오리 용', 0xff5020, 0xffd84a, { nose: 1, fin: true, glow: true, long: 1.4, size: 1.25 }], ['태풍의 왕', 0x6030d0, 0x60f0ff, { nose: 3, fin: true, glow: true, long: 1.2, size: 1.5 }]] },
];
const two = (v) => { const u = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / u) * u; }; // 앞 두 자리만 남긴다
export const MORE = LISTS.flatMap(({ price: [lo, hi], fish }) => fish.map(([name, body, belly, look], i) => {
  const k = i / (fish.length - 1), n = 1 + Math.floor(k * 2.99); return { name, body, belly, ...look, hp: Math.round(8 + 30 * k), time: 6 + 4 * k, gifts: n, food: n, price: two(lo * (hi / lo) ** k) };
}));
