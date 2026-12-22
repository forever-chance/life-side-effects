'use strict';
// 400 «Сверка №26» — стыки 389–409 после сверки №25 (394). Точечно, по одному стыку на пункт.
//  1. 402 × 399: Филиппины открылись после 402 — в таблице разрешений по найму abroad402Permit строки ph не было (брался
//     запасной срок и шанс). Строка ph — из cfg400.permit (дописывается при загрузке, если её нет).
//  2. 382 × 402: предложение работы с переездом в другую страну (v.abroad402.how 'move') герой сам не принимает — переезд
//     решаете вы; причина в «Вы решили сами» была «выйти на это место сейчас нельзя» (canStart382 — другая страна, нет
//     права работать), хотя разрешение оформляет работодатель. Теперь — «это в другой стране, а переезд — ваше решение».
//     Выбор героя не меняется (тот же отказ), меняется только причина.
//  3. 359 × 382: годовщина и день рождения партнёра и родителей — каждый год та же запись («{N}: подарок со смыслом…» по
//     15 раз за жизнь, решает ли игрок или герой 382). Текст записи — вариант по человеку и году (h2752), тот же, что в
//     прошлом году, подряд не выпадает; первый вариант — прежний. Заголовок, деньги и отношения прежние.
//  4. 275 × 393: на телефоне «Масло» прячет «Сохранить» со статусом в «…» (393.3) — и статус «Не удалось сохранить —
//     скачайте копию» тоже: о том, что запись не проходит, телефон не говорил вовсе. Не сохранилось — статус в шапке
//     виден и при свёрнутом «…» (без кнопки «Сохранить», та остаётся в «…»). Только CSS.
//  5. 382: запись тихой развилки с часами (встреча, праздник, прощание) — «На это теперь уходит N ч в неделю», как будто
//     навсегда; дело разовое — «В расписании на это — N ч в неделю, пока дело не пройдёт».
// Откат (прежняя сборка из офлайн-кэша) — подписи статусов 'withdrawn402' и 'lapsed388' — в fixes27590-q.js (блок 400).
// Отрисовка не пишет, случайные числа игры не тратятся, состояния нет, верхних let/var нет.
const B400={};
for(const k of ['yesWhy382','pdDo359'])B400[k]=typeof window[k]==='function'?window[k]:null;

// 1.
try{
 if(typeof abroad402Permit==='object'&&abroad402Permit){
  for(const [cc,row] of Object.entries(cfg400.permit))if(!Object.prototype.hasOwnProperty.call(abroad402Permit,cc))abroad402Permit[cc]=row;
 }
}catch(e){}

// 2.
try{if(typeof char382T==='object'&&char382T&&char382T.why)Object.assign(char382T.why,T400.why382);}catch(e){}
// 5.
try{if(typeof char382T==='object'&&char382T&&T400.quietHours382)char382T.quietHours=T400.quietHours382;}catch(e){}
function move402_400(v){return !!(v&&v.abroad402&&v.abroad402.how==='move'&&s&&v.country!==s.country);}
if(B400.yesWhy382)yesWhy382=function(K,it,...r){
 const w=B400.yesWhy382.call(this,K,it,...r);
 try{if(w==='x.cant'&&K&&K.ctx==='job'&&move402_400(it?.q?.vacancy))return 'x.move402';}catch(e){}
 return w;
};

// 3.
function pdPick400(how,key,y){
 const arr=T400.pd[how];if(!arr||!arr.length)return null;
 const n=arr.length,ix=yy=>Math.min(n-1,Math.floor((typeof h2752==='function'?h2752('400|pd|'+how+'|'+key+'|'+yy):0)*n));
 // Цепочка от одного года для всех (1900): вариант года сравнивается с настоящим вариантом прошлого — подряд не повторяется.
 let a=-1;for(let yy=Math.min(1900,y);yy<=y;yy++){let b=ix(yy);if(b===a)b=(b+1)%n;a=b;}
 return arr[a];
}
if(B400.pdDo359)pdDo359=function(key,how,v,...r){
 const T=typeof T359==='object'&&T359?T359.pd:null;
 let x=null;try{x=typeof pdNow359==='function'?pdNow359().find(y=>y&&y.key===key):null;}catch(e){}
 const f={gift:'textGift',call:'textCall',party:'textParty',dinner:'textDinner'};
 const k=!T||!x||how==='skip'?null:how==='gift'||how==='call'?how:x.kind==='pb'&&how==='dinner'?'party':how;
 const fld=k&&f[k],old=fld?T[fld]:null,txt=fld?pdPick400(k,(x.p&&x.p.id)+'|'+x.kind,Number(s.year)||0):null;
 if(fld&&txt)T[fld]=txt;
 try{return B400.pdDo359.call(this,key,how,v,...r);}
 finally{if(fld&&txt)T[fld]=old;}
};

// 4.
try{
 const st=document.createElement('style');st.id='fixes400css';
 st.textContent='@media(max-width:700px){html.oil393 .toplinks:not(.open393) .save-box275:has(.failed275){display:flex!important;align-items:center;min-width:0}'
  +'html.oil393 .toplinks:not(.open393) .save-box275:has(.failed275)>button{display:none!important}'
  +'html.oil393 .toplinks:not(.open393) .save-status275.failed275 button{white-space:nowrap}}';
 (document.head||document.documentElement).appendChild(st);
}catch(e){}
