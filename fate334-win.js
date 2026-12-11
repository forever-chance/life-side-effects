'use strict';
// 334 «Удары судьбы и арки»: окна очереди 'arc334' (шаг арки, поле q.n — номер арки, q.i — номер шага) и 'fate334'
// (мошенники, иск, наследство; поле q.n — номер окна). Не id: pendingValid05 читает q.id как человека. Подключается до
// gate277b.js: шлюз встаёт перед resolvePending и решает, когда придёт окно, а это звено открывает его. Само окно строит
// fate334.js (openWin334) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='arc334'||q.type==='fate334')&&typeof openWin334==='function')return openWin334(q);
  return base.apply(this,args);
 };
}
