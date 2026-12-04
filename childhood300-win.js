'use strict';
// 300 «Детство, часть 2б»: окна опеки, приёмной семьи, смерти и тюрьмы родителя (виды q.type с окончанием 300 —
// childhood300.js). Подключается до gate277b.js (после childhood298-win.js): шлюз встаёт перед resolvePending и решает,
// придёт ли окно, а это звено открывает его. Само окно строит childhood300.js (openWin300) — к первому ходу он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/300$/.test(q.type)&&typeof openWin300==='function')return openWin300(q);
  return base.apply(this,args);
 };
}
