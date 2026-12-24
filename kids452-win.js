'use strict';
// 452 «Дети: своя воля»: окно очереди 'kids452' — q.k 'ask' (просьба подростка, q.r — вид), 'caught' («Тайком»),
// 'back' («Обратно домой»), 'meet' («Знакомство с парой», q.pt — пара), 'hdrop' и 'kdrop' (ранний выход из школы);
// человек — q.n (не id: pendingValid05 читает q.id как человека и выбрасывает событие). Подключается до gate277b.js:
// шлюз решает, когда придёт окно, а это звено его открывает. Само окно строит kids452.js (openWin452); устаревшее —
// тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='kids452'&&typeof openWin452==='function')return openWin452(q);
  return base.apply(this,args);
 };
}
