'use strict';
// 447 «Цена ухода для героя»: окна очереди 'care447' (новая ступень потребности героя в помощи по дому) и 'fair447'
// (брат или сестра заводит разговор об уходе за родителем; q.n — родитель, q.m — он; не id: pendingValid05 читает q.id как
// человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Окно строит care447.js
// (openWin447); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&(q.type==='care447'||q.type==='fair447')&&typeof openWin447==='function')return openWin447(q);
  return base.apply(this,args);
 };
}
