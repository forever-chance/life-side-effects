// 454: одно правило для проверок «кэш поднят» и «?v у director277-data.js» в тестах — «не меньше своего номера».
// Раньше каждый тест писал свою регулярку (317\.(2[2-9]|[3-9]\d|…)), и у части потолок кончался на 317.299 или 3xx.
//   cache(текст, 156)  — в тексте (обычно offline-worker.js) имя кэша life-offline-317.N с N ≥ 156 (или старше 317);
//   dv(текст, 156)     — в тексте (обычно index.html) director277-data.js?v=317.N с N ≥ 156 (или старше 317).
'use strict';
function num(text, prefix) {
  const m = new RegExp(prefix.replace(/[.?]/g, '\\$&') + '(\\d+)\\.(\\d+)').exec(String(text || ''));
  return m ? [+m[1], +m[2]] : null;
}
function atLeast(v, min) { return !!v && (v[0] > 317 || v[0] === 317 && v[1] >= min); }
const cache = (text, min) => atLeast(num(text, 'life-offline-'), min);
const dv = (text, min) => atLeast(num(text, 'director277-data.js?v='), min);
// 523: ?v файла с номером сборки (fixes27590-q.js?v=502) — не меньше min по целой части.
const fv = (text, name, min) => { const m = new RegExp(String(name).replace(/[.?]/g, '\\$&') + '\\?v=(\\d+)').exec(String(text || '')); return !!m && +m[1] >= min; };
// 524: ?v у файла сборки — «не меньше своего номера»: номер сборки (409, 489, 275.74) или номер кэша 317.N (N ≥ minCache).
//   fileV(index.html, 'health409.js', 409, 237) — у файла ?v=409 и новее (489, 317.240…); пятизначное 27595 — это 275.95.
function fileV(text, file, build, minCache) {
  const m = new RegExp('(?:^|["\'/])' + String(file).replace(/[.?]/g, '\\$&') + '\\?v=(\\d+)(?:\\.(\\d+))?').exec(String(text || ''));
  if (!m) return false;
  const a = +m[1], b = m[2] == null ? null : +m[2];
  if (a === 317 && b != null) return minCache == null || b >= minCache;
  return (a >= 10000 ? a / 100 : a) >= build;
}
module.exports = { cache, dv, num, fv, fileV };
