'use strict';
// 333 «Новости страны»: окна «Повестка» (q.type 'draft333') и «Гражданство Китая» (q.type 'cn333'), поле q.k — номер
// повестки или отметка приезда, не id. Подключается до gate277b.js: шлюз встаёт перед resolvePending и решает, когда
// придёт окно, а это звено его открывает. Само окно строит news333.js (openWin333) — к первому ходу времени он загружен.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='draft333'||q.type==='cn333')&&typeof openWin333==='function')return openWin333(q);
  return base.apply(this,args);
 };
}
