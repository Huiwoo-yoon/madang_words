// 캐릭터 꾸미기 고르기 목록. 차림은 [모자, 안경, 옷 색, 바지 색, 등] 번호로 저장하고 친구에게도 보낸다.
// price가 있는 것은 블록 마을 옷 가게에서 💎로 산다. 산 것은 'ppung.closet'에 '부분:번호'로 적는다. 번호가 저장에 남으니 새 물건은 꼭 줄 끝에 넣는다
const COLORS = [['빨강', 0xe5383b], ['주황', 0xff8a1f], ['노랑', 0xffd02e], ['초록', 0x3aa655], ['파랑', 0x2f6fe0], ['분홍', 0xff7fb6], ['검정', 0x2b2d33], ['보라', 0x9a5be0, 40], ['하늘', 0x6cc7f5, 40], ['민트', 0x5fd3b4, 40], ['하양', 0xf6f6f2, 40], ['초콜릿', 0x7a4a2c, 40], ['황금', 0xf2b705, 150]].map(([name, color, price]) => ({ name, color, price }));
export const PARTS = [
  { name: '모자', items: [['🚫', '없음'], ['🧢', '야구 모자'], ['👑', '왕관'], ['🎩', '마술사 모자'], ['🎀', '리본'], ['🎉', '고깔모자'], ['🌼', '꽃'], ['😇', '천사 고리'], ['🎅', '산타 모자', 100], ['👨‍🍳', '요리사 모자', 80], ['🧙', '마법사 모자', 120], ['🤠', '카우보이 모자', 100], ['🦖', '공룡 모자', 150], ['👩‍🚀', '우주 헬멧', 200], ['🌱', '새싹', 50], ['🌟', '별 머리띠', 80]].map(([icon, name, price]) => ({ icon, name, price })) },
  { name: '안경', items: [['🚫', '없음'], ['👓', '안경'], ['🕶️', '선글라스'], ['🥽', '물안경'], ['💗', '하트 안경', 80], ['⭐', '별 안경', 80]].map(([icon, name, price]) => ({ icon, name, price })) },
  { name: '옷 색', items: [{ icon: '↺', name: '원래 색' }, ...COLORS] },
  { name: '바지 색', items: [{ icon: '↺', name: '원래 색' }, ...COLORS] },
  { name: '등에 메기', items: [['🚫', '없음'], ['🎒', '책가방', 80], ['🪽', '천사 날개', 250], ['🦋', '나비 날개', 200], ['🦸', '망토', 120], ['🐢', '거북 등딱지', 150], ['🚀', '로켓 가방', 300]].map(([icon, name, price]) => ({ icon, name, price })) },
];
// 저장이 깨졌거나 친구가 이상한 값을 보내도 늘 쓸 수 있는 차림으로
export const cleanLook = (v) => PARTS.map((p, i) => (Array.isArray(v) && p.items[v[i]] && Number.isInteger(v[i]) ? v[i] : 0));
export function savedLook() { try { return cleanLook(JSON.parse(localStorage.getItem('ppung.look'))); } catch { return cleanLook(); } }

const closet = () => { try { const v = JSON.parse(localStorage.getItem('ppung.closet')); return Array.isArray(v) ? v : []; } catch { return []; } };
export const mine = (k, i) => !PARTS[k].items[i].price || closet().includes(`${k}:${i}`);
export const keep = (list) => localStorage.setItem('ppung.closet', JSON.stringify([...new Set([...closet(), ...list])]));
