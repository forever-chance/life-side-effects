// 380 «Сверка №23»: стыки 374–379.
//  1. Пенсия 283: скользящее среднее нерегулярного дохода (s.pension283.irr — своё дело, гонорары, своя практика 343)
//     не пересчитывалось по курсу при переезде в другую страну (у lifestyle282 своё — пересчитывается). Средняя
//     в песо делилась на среднюю зарплату Нидерландов: стаж nl получал x в сотни средних зарплат в месяц, и с 67 лет
//     пенсия выходила ~950 тыс. € в месяц (длинная жизнь ar:0:3812 — практика 343 в Буэнос-Айресе, переезд в Утрехт).
//     Теперь среднее помнит свою страну (irr.cc) и при переезде пересчитывается по курсу перед стажем месяца
//     (обёртка end283); то же среднее читают больничное владельцу 284 и «работа» 299 (irrWork299).
//     Старое сохранение, где стаж уже записан так: доля стажа страны со средним заработком больше irrCap средних
//     зарплат в месяц (настоящих таких нет: у ar:0:3812 — 61) при открытии жизни (шаг open27569) получает заработок
//     irrFix средних зарплат — настоящий не восстановить, а пенсия в десятки средних зарплат хуже правдоподобной.
//     s не меняется, если чинить нечего.
'use strict';
const C380 = { irrCap: 15, irrFix: 2 };
const B380 = {};
for (const k of ['end283']) B380[k] = typeof window[k] === 'function' ? window[k] : null;
function fin380(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }

// ---------- 1. Среднее нерегулярного дохода — в валюте страны, где вы живёте ----------
function irrCc380(st) {
 const I = st && st.irr;
 if (!I || !s || !s.country) return;
 // Страну среднего пишем, только когда в нём что-то есть: у жизней без своего дела и гонораров s остаётся прежним
 // (тесты «побайтово как прежняя сборка» — 357/358/366/370/374, verify_newcountry).
 if (!I.cc) { if (fin380(I.rate) || fin380(I.acc)) I.cc = s.country; return; }
 if (I.cc === s.country) return;
 let r = 1;
 try { r = typeof fx283 === 'function' ? fx283(I.cc, s.country) : (typeof fxRate86 === 'function' ? fxRate86(I.cc, s.country) : 1); } catch (e) { r = 1; }
 if (!(Number.isFinite(r) && r > 0)) r = 1;
 I.rate = fin380(I.rate) * r; I.acc = fin380(I.acc) * r;
 // База налога 266 при переезде пересчитывается сама, итог практики 343 — нет: отсчёт — заново, с нынешней суммы.
 try { I.last = typeof irrNow283 === 'function' ? irrNow283() : I.last; } catch (e) {}
 I.cc = s.country;
}
if (B380.end283) end283 = function (st, ...rest) {
 try { if (st && st.irr) irrCc380(st); } catch (e) { console.error(e); }
 const out = B380.end283.call(this, st, ...rest);
 // Первый месяц с доходом: среднее — в деньгах страны этого месяца.
 try { const I = st && st.irr; if (I && !I.cc && (fin380(I.rate) || fin380(I.acc)) && s && s.country) I.cc = s.country; } catch (e) { console.error(e); }
 return out;
};

// ---------- 1б. Старое сохранение: невозможный заработок в стаже ----------
function capRec380(rec) {
 let n = 0;
 if (!rec || typeof rec !== 'object') return 0;
 for (const k of Object.keys(rec)) {
  const r = rec[k];
  if (!r || typeof r !== 'object') continue;
  const p = fin380(r.p), x = fin380(r.x);
  if (p > 0 && x > p * C380.irrCap) { r.x = p * C380.irrFix; n++; }
 }
 return n;
}
function penFix380() {
 try {
  const st = s && !s.dead ? s.pension283 : null;
  if (!st || typeof st !== 'object') return 0;
  let n = capRec380(st.rec);
  if (st.ret) { n += capRec380(st.ret.rec27563); n += capRec380(st.ret.frz2831); }
  // Снимок 294.3 (x2943) — только суммы долей по странам: тот же потолок по месяцам стажа страны.
  const X = st.x2943;
  if (X && typeof X === 'object') for (const k of Object.keys(X)) { const p = fin380(st.rec?.[k]?.p); if (p > 0 && fin380(X[k]) > p * C380.irrCap) { X[k] = p * C380.irrFix; n++; } }
  return n;
 } catch (e) { console.error(e); return 0; }
}
try {
 if (typeof open27569 !== 'undefined' && Array.isArray(open27569)) {
  const i = open27569.findIndex(x => x[0] === 'bootstrap61.js');
  open27569.splice(i < 0 ? open27569.length : i, 0, ['fixes380.js', () => penFix380()]);
 }
} catch (e) { console.error(e); }
try { if (typeof s !== 'undefined' && s && s.pension283) penFix380(); } catch (e) { console.error(e); }
