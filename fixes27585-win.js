'use strict';
// 275.85 «Тайное и последствия»: окна очереди (виды q.type с окончанием 27585 и прежнее unexpectedPregnancy) —
// fixes27585.js (openWin27585). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли
// окно, а это звено открывает его. Само окно строит fixes27585.js — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&(/27585$/.test(q.type)||q.type==='unexpectedPregnancy')&&typeof openWin27585==='function')return openWin27585(q);
  return base.apply(this,args);
 };
}
