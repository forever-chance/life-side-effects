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
 function held(q) {
  try { var g = s.director277 && s.director277.g, h = g && g.held; if (!h || !h.length) return false; for (var i = 0; i < h.length; i++) if (h[i] === q || h[i] && h[i].q === q) return true; } catch (e) {}
  return false;
 }
 function drop(q, t0) {
  try {
   if (typeof s === 'undefined' || !s || s.dead || !Array.isArray(s.pending) || s.pending[0] !== q || modalOpen()) return;
   // 275.92: за это время прошёл месяц (синхронный прогон: стенд, тест) или окно побывало у шлюза — его вернули, а не забыли.
   if (s.clock && t0 != null && s.clock.ticks !== t0 || held(q)) return;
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
  var q = null, open0 = true, t0 = null;
  try { q = typeof s !== 'undefined' && s && Array.isArray(s.pending) ? s.pending[0] || null : null; open0 = modalOpen(); t0 = s && s.clock ? s.clock.ticks : null; } catch (e) { q = null; }
  depth++;
  try { return base.apply(this, arguments); }
  finally {
   depth--;
   // Только внешний вызов: вложенные (окно сняло устаревшее и позвало следующее) проверяет он же.
   if (!depth && q && !open0) later(function () { drop(q, t0); });
  }
 };
})();
// 330: событие дела, которого сборка не знает (откат после 330: дело с id события 330 в b.cases254). Прежний код читает
// businessIndex254[q.event].title (пункты «Ожидают ответа», отрисовка, «Дела предприятия») и падал. Незнакомый id —
// общая запись «Событие дела» без вариантов; дело с таким id, которое ждёт ответа или в работе, в начале месяца тихо
// закрывается (без денег и последствий).
(function () {
 'use strict';
 if (typeof window === 'undefined' || window.__q330 || typeof businessIndex254 === 'undefined' || !businessIndex254) return;
 window.__q330 = 1;
 var own = Object.prototype.hasOwnProperty;
 function stub(id) { return { id: id, title: 'Событие дела', text: '', kind: 'unknown330', businesses: [], p: 0, cooldown: 0, choices: [], stub330: true }; }
 function known(id) { return own.call(businessIndex254, id); }
 try {
  var proto = Object.getPrototypeOf(businessIndex254);
  if (typeof Proxy === 'function') Object.setPrototypeOf(businessIndex254, new Proxy(proto || Object.prototype, {
   get: function (target, key, recv) { if (typeof key === 'string' && /^E\d{4,}$/.test(key)) return stub(key); return Reflect.get(target, key, recv); }
  }));
 } catch (e) {}
 function sweep() {
  try {
   if (typeof s === 'undefined' || !s || typeof ownedEnterprises168 !== 'function') return;
   var list = ownedEnterprises168();
   for (var i = 0; i < list.length; i++) {
    var cs = list[i] && list[i].cases254 && list[i].cases254.cases;
    if (!cs) continue;
    for (var j = 0; j < cs.length; j++) {
     var q = cs[j];
     if (!q || known(q.event) || ['offered', 'proposal', 'saleProposal', 'scheduled'].indexOf(q.status) < 0) continue;
     q.status = 'cancelled'; if (q.entity) q.entity.status = 'cancelled'; q.result = 'Дело закрыто без последствий.';
    }
   }
  } catch (e) {}
 }
 if (typeof businessMonth254 === 'function') {
  var bm = businessMonth254;
  businessMonth254 = function () { sweep(); return bm.apply(this, arguments); };
 }
})();
