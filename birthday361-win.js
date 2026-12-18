'use strict';
// 361 «Дни рождения детей и подарки»: окно очереди 'ask361' («Скоро день рождения» — герой-ребёнок просит, чего хочется),
// поле q.n — возраст, который исполнится. Подключается до gate277b.js: шлюз решает, когда придёт окно, это звено его
// открывает. Окно строит birthday361.js; устаревшее (день рождения прошёл, переехали от родителей) — тихо снимается.
{
 const base=resolvePending;
 resolvePending=function(...args){
  const q=s?.pending?.[0];
  if(q&&q.type==='ask361'){
   if(!(typeof askValid361==='function'&&askValid361(q))){s.pending.shift();return resolvePending(...args);}
   return askMenu361(q);
  }
  return base.apply(this,args);
 };
}
