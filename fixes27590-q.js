// 275.90 «Сверка №13»: окно очереди, которое никто не открыл, не останавливает жизнь.
// Новый вид окна (q.type) прежняя сборка не знает: pendingValid05 его пропускает, resolvePending ничего не открывает,
// а advanceMonth при непустой очереди месяц не начинает — жизнь стоит навсегда (откат сайта, офлайн-копия прежней
// сборки, импорт копии из новой). Здесь — последняя обёртка resolvePending: после всей цепочки (и после того, как
// синхронный вызов закончился, — микрозадачей) окно не открылось, а то же окно всё ещё первое в очереди — оно снимается
// (console.warn), очередь идёт дальше. Обёртки, которые открывают окно, или сами снимают устаревшее, — не задеты.
// Этот файл самостоятельный: сервис-воркер (offline-worker.js, inject27590) подставляет его в index.html прежних сборок
// из офлайн-кэша перед bootstrap61.js. Поэтому — только то, что есть во всех сборках с 61: s, $, resolvePending.
(function () {
 'use strict';
 if (typeof window === 'undefined' || window.__q27590 || typeof resolvePending !== 'function') return;
 window.__q27590 = 1;
 var base = resolvePending, depth = 0;
 function modalOpen() { try { var d = document.getElementById('modal'); return !!(d && d.open); } catch (e) { return true; } }
 function later(f) { if (typeof queueMicrotask === 'function') queueMicrotask(f); else Promise.resolve().then(f); }
 function drop(q) {
  try {
   if (typeof s === 'undefined' || !s || s.dead || !Array.isArray(s.pending) || s.pending[0] !== q || modalOpen()) return;
   console.warn('275.90: окно очереди «' + String(q && q.type) + '» не открылось — снято');
   try { if (navigator.webdriver) (window.__drop27590 = window.__drop27590 || []).push(String(q && q.type)); } catch (e) {}
   s.pending.shift();
   try { if (typeof save === 'function') save(); } catch (e) {}
   if (s.pending.length) return resolvePending();
   // Очередь пуста: ход, который ждал ответа, возвращается (как у устаревших окон 298/300/303/311).
   if (!modalOpen() && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
   if (typeof render === 'function') render();
  } catch (e) { console.error(e); }
 }
 resolvePending = function () {
  var q = null, open0 = true;
  try { q = typeof s !== 'undefined' && s && Array.isArray(s.pending) ? s.pending[0] || null : null; open0 = modalOpen(); } catch (e) { q = null; }
  depth++;
  try { return base.apply(this, arguments); }
  finally {
   depth--;
   // Только внешний вызов: вложенные (окно сняло устаревшее и позвало следующее) проверяет он же.
   if (!depth && q && !open0) later(function () { drop(q); });
  }
 };
})();
