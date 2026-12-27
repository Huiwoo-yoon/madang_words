// node roblox/stamp.mjs — 게임을 고친 뒤 실행한다. js·css 주소의 ?v=를 새로 붙여서 브라우저가 기억한 옛 파일과 섞이지 않게 한다.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url)), plain = (f) => readFileSync(join(DIR, f), 'utf8').replace(/\?v=[0-9a-f]{8}/g, '');
const files = readdirSync(DIR, { recursive: true }).map(String).filter((f) => /\.(js|css|html|mjs)$/.test(f) && f !== 'stamp.mjs').sort();
const hash = createHash('sha256'); for (const f of [...files.filter((f) => !f.endsWith('.mjs')), '../api.js', '../config.js', '../games.js', '../pixel.js', ...['fapi', 'costume', 'isoroom', 'items'].map((f) => `../friends/${f}.js`)]) hash.update(plain(f));
const v = '?v=' + hash.digest('hex').slice(0, 8);
for (const f of files) {
  let t = plain(f);
  if (/js$/.test(f)) t = t.replace(/((?:from|import)\s*\(?')(\.[^']+\.js)'/g, `$1$2${v}'`);
  if (f.endsWith('.html')) t = t.replace(/(href|src)="([^":]+\.(?:css|js))"/g, `$1="$2${v}"`).replace("Roblox.boot('main.js'", `Roblox.boot('main.js${v}'`);
  if (t !== readFileSync(join(DIR, f), 'utf8')) writeFileSync(join(DIR, f), t);
}
console.log(`${files.length}개 파일 ${v}`);
