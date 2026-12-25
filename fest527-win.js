'use strict';
// 527 «Праздники мигрантской семьи»: окно очереди fest527 (q.k: kid — герой-ребёнок, g1 — взрослый, который сам
// приехал, g2 — взрослый, который вырос здесь; q.o — происхождение, q.y — год, q.sc — сцена ребёнка). Подключается до
// gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит
// fest527.js (openWin527) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='fest527'&&typeof openWin527==='function')return openWin527(q);
  return base.apply(this,args);
 };
}
