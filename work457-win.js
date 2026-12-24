'use strict';
// 457 «Работа: из поездки, переезд творца, сам на заработках»: окно очереди 'work457' (q.k — 'ask' «Деньги домой»,
// 'call' «Видеозвонок · Имя», 'more' «Просьба · Имя»; q.n — человек, не id: pendingValid05 читает q.id как человека).
// Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Окно строит work457.js
// (openWin457); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='work457'&&typeof openWin457==='function')return openWin457(q);
  return base.apply(this,args);
 };
}
