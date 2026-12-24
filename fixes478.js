'use strict';
// 478 «Сверка №30» — точечные правки после 445–461 (CHANGES-478.txt):
//   1. Семейные окна 445–452 ждут друг друга и старых семейных окон (busy298…339, busyRe446, waitsRe452/461).
//   2. Ключ записи 445, 446, 452, 461 — весь заголовок (как обещано в их разделах), а не начало до « · ».
// Под navigator.webdriver ход жизни меняется только с window.__fix478On.
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.

const C478 = cfg478;
function on478() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix478On; } catch (e) { return true; } }
function famWait478() {
 try {
  if (!s) return false;
  return (s.pending || []).some(q => C478.fam.test(String(q?.type || ''))) || (s.director277?.g?.held || []).some(h => C478.fam.test(String(h?.q?.type || '')));
 } catch (e) { return false; }
}

// ---------- 1. Семейные окна ждут друг друга ----------
// Старые семейные окна (298, 300, 303, 311, 324, 338, 339) — ещё и окна 445, 446, 447 (452 они уже видят).
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const b = typeof window[k] === 'function' ? window[k] : null;
  if (!b) continue;
  const w = function (...a) { return b.apply(this, a) || (on478() && famWait478()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
// «Опека» 446: смотрела на 289…363, но не на 445, 447, 452.
try {
 if (typeof busyRe446 === 'function') {
  const b = busyRe446;
  busyRe446 = function () { const re = b(); if (!on478()) return re; return new RegExp(re.source.replace(/\)\$$/, '|views445|care447|fair447|kids452)$')); };
 }
} catch (e) { console.error(e); }
// «Дети» 452 и «Дружба» 461: семейные окна, отложенные шлюзом, — и 446, 447 (в очереди они и так видны: очередь пуста).
try {
 if (typeof waitsRe452 === 'function' && typeof famRe452 !== 'undefined') {
  const b = waitsRe452;
  waitsRe452 = function (re) { return b(re) || (re === famRe452 && on478() && famWait478()); };
 }
 if (typeof waitsRe461 === 'function' && typeof famRe461 !== 'undefined') {
  const b = waitsRe461;
  waitsRe461 = function (re) { return b(re) || (re === famRe461 && on478() && famWait478()); };
 }
} catch (e) { console.error(e); }

// ---------- 2. Ключ записи — весь заголовок ----------
try {
 if (typeof titleKey277 === 'function') {
  const b = titleKey277;
  titleKey277 = function (title, text = '') {
   try {
    if (on478() && typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.some(x => C478.key.includes(x)) && String(title ?? '').includes(' · '))
     return String(title).slice(0, 120);
   } catch (e) {}
   return b(title, text);
  };
 }
} catch (e) { console.error(e); }

