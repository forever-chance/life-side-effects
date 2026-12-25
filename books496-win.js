'use strict';
// 496 «Творчество II»: окно очереди 'readers496' — приглашение библиотеки или книжного на встречу с читателями
// (q.book — id книги, q.t — тик; не id: pendingValid05 читает q.id как человека). Подключается до gate277b.js: шлюз
// решает, когда придёт окно, а это звено его открывает. Окно строит books496.js (openWin496); повод проверяется при
// показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='readers496'&&typeof openWin496==='function')return openWin496(q);
  return base.apply(this,args);
 };
}
