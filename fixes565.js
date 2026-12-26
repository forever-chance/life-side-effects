'use strict';
// 565 «Сверка №34» — точечные правки по сверке стыков сборок 533–561 (отчёт — CHANGES-565.txt).
//  • Огород 558: на срочной службе 417 и под стражей завести огород нельзя — причина у серой кнопки (зимой окно
//    «Неделя не сходится» не открывалось: часов у огорода нет, и он заводился прямо в части).
// Под navigator.webdriver — только с window.__fix565On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.
const B565={};
for(const k of ['gardenWhy558'])B565[k]=typeof window[k]==='function'?window[k]:null;
function on565(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix565On;}catch(e){return false;}}
function live565(){return on565()&&typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock;}

if(B565.gardenWhy558)gardenWhy558=function(...a){
 const w=B565.gardenWhy558.apply(this,a);
 if(w||!live565())return w;
 try{
  if(typeof dutyAt417==='function'&&typeof why417==='function'){const D=dutyAt417();if(D)return why417(D);}
  const A=typeof heroAway416==='function'?heroAway416(s.clock.ticks):null;
  if(A&&A.why==='jail')return T565.gardenJail;
 }catch(e){console.error(e);}
 return w;
};
// Огород 558, заведённый не в сезон (часов сейчас нет), обходил окно «Неделя не сходится», а весной 4 ч в неделю
// появлялись сами. Теперь неделя проверяется и не в сезон — на те же часы, что придут весной.
if(typeof gardenStart558==='function'){
 B565.gardenStart558=gardenStart558;
 gardenStart558=function(...a){
  try{
   if(live565()&&typeof gate276==='function'&&typeof gardenHours558==='function'&&typeof nowYM558==='function'&&
    !gardenWhy558()&&s.cash>=gardenCost558()&&gardenHours558(nowYM558(),{on:true,cc:s.country,ym0:nowYM558()})===0){
    const self=this;
    if(!gate276({label:T558.garden.week,hours:cfg558.garden.hours,area:'plans',go:()=>{B565.gardenStart558.apply(self,a);},after:()=>gardenMenu558()}))return false;
   }
  }catch(e){console.error(e);}
  return B565.gardenStart558.apply(this,a);
 };
}
