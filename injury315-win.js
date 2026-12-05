'use strict';
// 315 «Травма, которая закрывает карьеру»: окно «Карьера под вопросом» (q.type 'career315' — injury315.js).
// Подключается до gate277b.js (после elder311-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а это
// звено открывает его. Само окно строит injury315.js (openWin315) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='career315'&&typeof openWin315==='function')return openWin315(q);
  return base.apply(this,args);
 };
}
