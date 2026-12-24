'use strict';
// 476 «Мечты и переломы II»: окно очереди пересмотра детской мечты (q.type dream476 — поле q.k, номер пересмотра, не id).
// Подключается до gate277b.js (после work457-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а это
// звено его открывает. Само окно строит dreams476.js (openWin476) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='dream476'&&typeof openWin476==='function')return openWin476(q);
  return base.apply(this,args);
 };
}
