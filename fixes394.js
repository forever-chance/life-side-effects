'use strict';
// 394 «Сверка №25» — стыки 382 × 386 × 385 × 377. Под navigator.webdriver — только с window.__fix394On.
//  1. Запись о предложении близкого (275.75: «Можно согласиться, отказаться или поговорить — решать вам, само ничего
//     не изменится») при «Самостоятельности», на которой герой отвечает сам (382), говорит правду: к сроку решите сами (кроме развода и расставания —
//     их 382 не решает).
//  2. 386 не зовёт на свидание, не предлагает встречаться и не идёт на встречу из поиска с тем, чьё предложение
//     (initiative68) ещё ждёт ответа — его решит 382 или вы, — или которое вы отклонили меньше cfg394.decl месяцев назад
//     (382 говорил «Не сейчас», а 386 в тот же месяц звал того же человека).
//  3. 386 не зовёт партнёра жить к себе, пока идёт уведомление о выезде из этого жилья (275.76, любое «куда») или
//     ждёт переезд к партнёру из окна питомцев (377 wait): партнёр въезжал в жильё, из которого вы уезжаете.
// Отрисовка не пишет, случайные числа игры не тратятся, состояния нет.
const B394={};
for(const k of ['log','elig386','together386'])B394[k]=typeof window[k]==='function'?window[k]:null;
function on394(){
 if(!s||s.dead||!s.clock)return false;
 try{if(navigator.webdriver&&!window.__fix394On)return false;}catch(e){}
 return true;
}
function t394(){return s?.clock?.ticks??0;}
// 1.
const RE394=/— (решать вам, )?само ничего не изменится\.$/;
if(B394.log)log=function(title,text,...r){
 try{
  if(on394()&&typeof text==='string'&&RE394.test(text)&&!/хочет обсудить (развод|расставание)/.test(String(title))&&typeof on382==='function'&&on382())text=text.replace(RE394,T394.ini382);
 }catch(e){}
 return B394.log.call(this,title,text,...r);
};
// 2.
function iniBusy394(p){
 if(!p)return false;
 const t=t394();
 let L=[];try{L=s.initiatives68?.offers||[];}catch(e){}
 return L.some(q=>q&&q.person===p.id&&(q.status==='offered'||q.status==='declined'&&t-Number(q.created??-1e9)<cfg394.decl));
}
if(B394.elig386)elig386=function(p){
 if(on394()&&iniBusy394(p))return false;
 return B394.elig386(p);
};
// 3.
if(B394.together386)together386=function(P){
 if(on394()&&(s.lease27576||s.move377?.wait))return false;
 return B394.together386(P);
};
