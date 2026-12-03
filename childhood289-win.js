'use strict';
// 289 «Детство»: окна подростковых проб, беременности и побега (виды q.type с окончанием 289 — childhood289.js).
// Подключается до gate277b.js (сразу после traits2772-win.js): шлюз встаёт перед resolvePending и решает, придёт ли
// окно, а это звено открывает его. Само окно строит childhood289.js (openWin289) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/289$/.test(q.type)&&typeof openWin289==='function')return openWin289(q);
  return base.apply(this,args);
 };
}
