'use strict';
// 498 «Опека и развод II»: окно очереди 'cust498' — подросток просится жить к другому родителю (q.k 'go' / 'back'),
// предупреждение о переезде второго родителя ('pre') и сцены вашего ребёнка с вашим партнёром ('st'); q.n — ребёнок или
// второй родитель (не id: pendingValid05 читает q.id как человека). Подключается до gate277b.js; окно строит custody498.js
// (openWin498); устаревшее — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='cust498'&&typeof openWin498==='function')return openWin498(q);
  return base.apply(this,args);
 };
}
