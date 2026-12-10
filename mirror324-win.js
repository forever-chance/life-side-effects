'use strict';
// 324 «Зеркальность: одна сцена с двух сторон»: окна сцен (виды q.type kid324 и old324 — mirror324.js).
// Подключается до gate277b.js (после where2781-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а
// это звено открывает его. Само окно строит mirror324.js (openWin324) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='kid324'||q.type==='old324')&&typeof openWin324==='function')return openWin324(q);
  return base.apply(this,args);
 };
}
