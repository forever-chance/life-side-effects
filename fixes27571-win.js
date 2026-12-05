'use strict';
// 275.71 «Предложения — окном»: окна очереди (виды q.type с окончанием 27571 — fixes27571.js): «Приглашение с докладом».
// Подключается до gate277b.js (после injury315-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно,
// а это звено открывает его. Само окно строит fixes27571.js (openWin27571) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/27571$/.test(q.type)&&typeof openWin27571==='function')return openWin27571(q);
  return base.apply(this,args);
 };
}
