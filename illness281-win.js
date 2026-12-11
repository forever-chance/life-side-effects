'use strict';
// 281 «Болезнь с предупреждением»: окно «Диагноз · …» (q.type 'dx281' — illness281.js, поле q.n — номер плана, не id).
// Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, когда придёт окно, а это звено открывает его.
// Само окно строит illness281.js (openWin281) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='dx281'&&typeof openWin281==='function')return openWin281(q);
  return base.apply(this,args);
 };
}
