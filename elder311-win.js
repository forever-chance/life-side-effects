'use strict';
// 311 «Уход за родителями; конец, горе, вина»: окна сцен (виды q.type с окончанием 311 — elder311.js).
// Подключается до gate277b.js (после parents303-win.js и camps307-win.js): шлюз встаёт перед resolvePending и решает,
// придёт ли окно, а это звено открывает его. Само окно строит elder311.js (openWin311) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/311$/.test(q.type)&&typeof openWin311==='function')return openWin311(q);
  return base.apply(this,args);
 };
}
