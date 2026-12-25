'use strict';
// 523 «Отношения: без обязательств, привязанность, к семье партнёра»: окно очереди rel523 (q.k: offer — человек
// предлагает «без обязательств», loveP — он влюбился, loveH — вы влюбились, mil — сцена под одной крышей с родителями
// партнёра). Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено
// открывает его. Само окно строит rel523.js (openWin523) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='rel523'&&typeof openWin523==='function')return openWin523(q);
  return base.apply(this,args);
 };
}
