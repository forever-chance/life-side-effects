'use strict';
// 546 «Деньги и работа II»: окно очереди 'mc546' — «Мастер-класс за границей · Город» (данные — q.mc, не id:
// pendingValid05 читает q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено
// его открывает. Окно строит money546.js (mcOpen546); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='mc546'&&typeof mcOpen546==='function')return mcOpen546(q);
  return base.apply(this,args);
 };
}
