'use strict';
// 303 «Жизнь у родителей»: окна сцен (виды q.type с окончанием 303 — parents303.js).
// Подключается до gate277b.js (после childhood300-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а
// это звено открывает его. Само окно строит parents303.js (openWin303) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/303$/.test(q.type)&&typeof openWin303==='function')return openWin303(q);
  return base.apply(this,args);
 };
}
