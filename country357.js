'use strict';
// 357 «Казахстан, К0»: визы новой страны. Данные — country357-data.js (passport357 — выезд с паспортом kz,
// entry357 — въезд в kz). Казахстан ещё не выбирается (countries-registry.js: ready:false), поэтому для жизней 25 стран
// ничего не меняется: матрица visaRule86 25×25 — прежняя (verify357_kz сверяет со снимком origin/main).
// • Въезд в kz — строка entry349.kz (дописывается здесь при загрузке; файл и проверки 349 не меняются): для страны
//   въезда без своих правил прежняя visaRule86 отдаёт «visa» всем, обёртка 349 читает entry349.
// • Выезд с паспортом kz — обёртка visaRule86 (последняя): правила по стране въезда из passport357.kz; если таблица
//   въезда 349 сама называет этот паспорт — её правило важнее. Паспорт без строки в passport357 — как раньше.
// Новая страна с паспортом: строка в passport357 и, если въезд в неё по своим правилам, в entry357.
if (typeof entry349 === 'object' && typeof entry357 === 'object') for (const cc of Object.keys(entry357)) if (!entry349[cc]) entry349[cc] = entry357[cc];

// Вид документа для паспорта из passport357: null — у паспорта своих правил нет (прежняя visaRule86).
function passportKind357(passport, target, date){
 const t = typeof passport357 === 'object' ? passport357[passport] : null;
 if (!t || passport === target) return null;
 const e = typeof entry349 === 'object' ? entry349[target] : null;
 if (e && typeof entryKind349 === 'function' && e.rules.some(r => r[1].includes(passport))) return entryKind349(passport, target, date);
 const mo = typeof entryMonth349 === 'function' ? entryMonth349(date) : null;
 for (const [kind, list, when] of t.rules) {
  if (!list.includes(target)) continue;
  if (when && mo != null && (when.from != null && mo < when.from || when.until != null && mo >= when.until)) continue;
  return kind;
 }
 // 358: своего правила у паспорта нет, а у страны въезда есть строка 349 — её правило для всех прочих паспортов
 // (Индонезия — виза по прилёте), а не «виза» паспорта.
 if (e && typeof entryKind349 === 'function') return entryKind349(passport, target, date);
 return t.def || 'visa';
}
const B357 = { visaRule86: typeof visaRule86 === 'function' ? visaRule86 : null };
if (B357.visaRule86) visaRule86 = function(passport, target, ...a){
 const r = B357.visaRule86.call(this, passport, target, ...a);
 if (passport === target || typeof passport357 !== 'object' || !passport357[passport]) return r;
 try {
  const date = a[1] != null ? a[1] : (typeof travelDate86 === 'function' && typeof s !== 'undefined' && s && s.clock ? travelDate86(s.clock.ticks) : null);
  return passportKind357(passport, target, date) || r;
 } catch (e) { console.error(e); return r; }
};
