'use strict';
// 354 «Айдол: Корея»: окна очереди 'idol354' (цепочка — класс «ответ») и 'idolx354' (зарисовки — «обычное»); сцена —
// q.kind, человек — q.n (не id: pendingValid05 читает q.id как человека). Подключается до gate277b.js (после
// mirror342-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено его открывает. Само окно
// строит idol354.js (openWin354) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='idol354'||q.type==='idolx354')&&typeof openWin354==='function')return openWin354(q);
  return base.apply(this,args);
 };
}
