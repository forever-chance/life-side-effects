'use strict';
// 499 «Приёмный ребёнок как фон»: окно очереди 'adopt499' (q.k — tell / found / dna: как герой узнаёт, что его
// усыновили). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Окно строит
// adopt499.js (openWin499a); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='adopt499'&&typeof openWin499a==='function')return openWin499a(q);
  return base.apply(this,args);
 };
}
