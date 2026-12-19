'use strict';
// 379 «Возрастные переломы»: окно очереди (q.type turn379 — поле q.k, вид перелома, не id). Подключается до gate277b.js
// (после step363-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено его открывает. Само окно
// строит turn379.js (openWin379) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='turn379'&&typeof openWin379==='function')return openWin379(q);
  return base.apply(this,args);
 };
}
