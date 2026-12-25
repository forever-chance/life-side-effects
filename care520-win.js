'use strict';
// 520 «Цена ухода за родителями для героя»: окно очереди 'care520' — сцена «Ты всё время там · Имя» (партнёр, с которым
// живёте, устал от вашего долгого ухода «сам»; q.n — партнёр, q.m — кому помогаете; не id: pendingValid05 читает q.id как
// человека). Подключается до gate277b.js: шлюз решает, когда придёт окно, а это звено его открывает. Окно строит care520.js
// (openWin520); повод проверяется при показе, устаревшее окно тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='care520'&&typeof openWin520==='function')return openWin520(q);
  return base.apply(this,args);
 };
}
