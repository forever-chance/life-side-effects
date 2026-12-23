'use strict';
// 432 «Питомцы: хвосты»: окна очереди 'petEnd432' (ветеринар в конце жизни), 'petNew432' (брать ли нового),
// 'petEx432' (сказать бывшему). Поля — petId, personId (не id: pendingValid05 читает q.id как человека). Подключается
// до gate277b.js (после ofw410-win.js): шлюз решает, когда придёт окно, а это звено его открывает (openWin432 — fixes432.js).
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&/^pet(End|New|Ex)432$/.test(q.type)&&typeof openWin432==='function')return openWin432(q);
  return base.apply(this,args);
 };
}
