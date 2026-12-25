'use strict';
// 531 «Сверка №32»: окно очереди 'kids531' — «Забрать детей · Имя» после срока 513 (q.e — второй родитель, не id:
// pendingValid05 читает q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено
// его открывает. Окно строит fixes531.js (openWin531); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='kids531'&&typeof openWin531==='function')return openWin531(q);
  return base.apply(this,args);
 };
}
