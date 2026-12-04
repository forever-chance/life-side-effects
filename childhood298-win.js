'use strict';
// 298 «Детство, часть 2»: окна бедности и большой семьи (виды q.type с окончанием 298 — childhood298.js).
// Подключается до gate277b.js (после pets291-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а
// это звено открывает его. Само окно строит childhood298.js (openWin298) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/298$/.test(q.type)&&typeof openWin298==='function')return openWin298(q);
  return base.apply(this,args);
 };
}
