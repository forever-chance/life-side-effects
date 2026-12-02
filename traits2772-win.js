'use strict';
// 277.2 «Характер»: окна сцен от черт близких (виды q.type с окончанием 2772 — сцены traits2772.js). Подключается до
// gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит
// traits2772.js (openScene2772) — к первому ходу времени он уже загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&typeof q.type==='string'&&/2772$/.test(q.type)&&typeof openScene2772==='function')return openScene2772(q);
  return base.apply(this,args);
 };
}
