'use strict';
// 475 «Питомцы II»: окно очереди 'old475' («Кличка стареет»; поле petId — живой питомец). Подключается до gate277b.js
// (после custody446-win.js): шлюз решает, когда придёт окно, а это звено его открывает (openOld475 — pets475.js).
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='old475'&&typeof openOld475==='function')return openOld475(q);
  return base.apply(this,args);
 };
}
