// 마을의 하루와 계절 (화면 없이 계산만). 시계로 정하니 같이 있는 친구에게도 똑같이 보인다
export const DAY = 20 * 60000; // 마을의 하루는 20분: 낮 12분, 노을 2분, 밤 4분 반, 새벽 1분 반
export const SEASON = { spring: ['🌸', '봄'], summer: ['🌻', '여름'], fall: ['🍁', '가을'], winter: ['❄️', '겨울'] };
export const seasonAt = (date) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][date.getMonth()]; // 진짜 달력을 따른다
const ease = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// night: 0 낮 ~ 1 밤, glow: 노을과 새벽의 붉은빛 0~1
export function dayAt(ms) {
  const p = (((ms % DAY) + DAY) % DAY) / DAY, night = p < 0.8 ? ease(0.62, 0.71, p) : 1 - ease(0.92, 0.99, p), glow = Math.max(0, 1 - Math.abs(p - 0.65) / 0.06, 1 - Math.abs(p - 0.96) / 0.04);
  return { p, night, glow, icon: night > 0.6 ? '🌙' : glow > 0.2 ? '🌇' : '☀️', name: night > 0.6 ? '밤' : glow > 0.2 ? (p < 0.8 ? '저녁' : '새벽') : '낮' };
}
