'use strict';
// 291 «Питомцы и семья»: окна очереди питомцев (ребёнок принёс животное, подросток принёс родителям, родитель принёс
// сам, кто забирает общего питомца, уговор об оценках). Подключается до gate277b.js, как traits2772-win.js: шлюз
// встаёт перед resolvePending и решает, придёт ли окно, а это звено его открывает. Само окно строит pets291.js
// (openPet291) — к первому ходу времени он уже загружен.
{
 const base=resolvePending;
 const kinds=new Set(['petBring291','petTeen291','petParent291','petSplit291','petPromise291']);
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&kinds.has(q.type)&&typeof openPet291==='function')return openPet291(q);
  return base.apply(this,args);
 };
}
