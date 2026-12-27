// 집 바깥 색. 미니룸의 room.house = { roof, out }에 이름을 적어 두고, 산 것은 room.owned['roof:…'], ['out:…']에 적는다 [이름, 색, 💎]
export const ROOFS = { red: ['빨강', 0xe5484d, 0], blue: ['파랑', 0x3f8fd6, 60], green: ['초록', 0x3fae5a, 60], yellow: ['노랑', 0xffb21a, 60], purple: ['보라', 0xa35be0, 60], pink: ['분홍', 0xff7fb6, 60], mint: ['민트', 0x4fc9b0, 60], choco: ['초콜릿', 0x6b4028, 80], black: ['밤하늘', 0x2b3358, 80], gold: ['황금', 0xf2b705, 300] };
export const OUTS = { cream: ['크림', 0xfff2d8, 0], white: ['하양', 0xffffff, 50], pink: ['분홍', 0xffd3e4, 50], sky: ['하늘', 0xc4e6fb, 50], mint: ['민트', 0xc8f0dc, 50], lemon: ['레몬', 0xfff09a, 50], lilac: ['연보라', 0xe0d0fa, 50], brick: ['벽돌', 0xc97a5a, 80], wood: ['통나무', 0xb98550, 80] };
const pick = (list, k) => (typeof k === 'string' && Object.hasOwn(list, k) ? list[k][1] : null);
export const houseOf = (room, roof = ROOFS.red[1]) => ({ roof: pick(ROOFS, room?.house?.roof) ?? roof, out: pick(OUTS, room?.house?.out) ?? OUTS.cream[1] });
