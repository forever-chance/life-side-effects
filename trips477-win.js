'use strict';
// 477 «Поездка как глава и права»: окно очереди 'trip477' (q.k — сцена поездки bag/rain/fight/meet/local/stay, 'bike' —
// научиться кататься, 'bikeKid' — научить своего ребёнка; q.tr — поездка, q.n — человек, не id: pendingValid05 читает
// q.id как человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Окно строит
// trips477.js (openWin477); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='trip477'&&typeof openWin477==='function')return openWin477(q);
  return base.apply(this,args);
 };
}
