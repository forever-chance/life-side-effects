'use strict';
// 497 «Карьера после перерыва II»: окна очереди 'fam497' (давление семьи; q.n — человек, q.k — work/home, q.from — начало
// перерыва) и 'half497' (полставки после перерыва; q.jk — работа). Не id: pendingValid05 читает q.id как человека.
// Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, когда придёт окно, а это звено открывает его.
// Само окно строит career497.js (openWin497) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 const kinds=['fam497','half497'];
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&kinds.includes(q.type)&&typeof openWin497==='function')return openWin497(q);
  return base.apply(this,args);
 };
}
