'use strict';
// 342 «Зеркальность II»: окна очереди (q.type ask342, board342, back342, help342, visit342 — поле q.n, не id). Подключается
// до gate277b.js (после kin339-win.js): шлюз встаёт перед resolvePending и решает, придёт ли окно, а это звено его открывает.
// Само окно строит mirror342.js (openWin342) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&/^(ask|board|back|help|visit)342$/.test(String(q.type||''))&&typeof openWin342==='function')return openWin342(q);
  return base.apply(this,args);
 };
}
