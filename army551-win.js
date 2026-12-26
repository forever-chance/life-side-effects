'use strict';
// 551 «Служба II»: окно очереди army551 (q.k — сцена главы службы или 'dembel', q.sv — какая служба). Подключается до
// gate277b.js: шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено открывает его. Само окно строит
// army551.js (openWin551) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='army551'&&typeof openWin551==='function')return openWin551(q);
  return base.apply(this,args);
 };
}
