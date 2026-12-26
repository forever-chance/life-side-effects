'use strict';
// 544 «Дети и семья»: окно очереди fam544 (q.k 'adv' — «Куда после школы», q.n — ребёнок, не id). Подключается до
// gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит
// family544.js (openWin544) — к первому ходу времени он загружен.
{
 const base = resolvePending;
 resolvePending = function (...args) {
  const q = s?.pending?.[0];
  if (q && q.type === 'fam544' && typeof openWin544 === 'function') return openWin544(q);
  return base.apply(this, args);
 };
}
