'use strict';
// 555 «Лечение при языке — по стране». Числа и слова — care555-data.js.
// Надбавка 547 к цене лечения при языке быта ниже B1 — по стране: treatK547 (её читают price284 — окно болезни 284,
// счёт, платная клиника, «Диагноз» 281, стабилизация в прогнозе) отдаёт 1 + care555Country[страна].k; где k 0 —
// надбавки нет, а в окнах 284 и 281 строка «Язык» говорит, что переводчик бесплатный. «Жизнь в стране» 391 — строка о
// переводчике в разделе «Здоровье и пенсия». Сумма на кнопке = списание (та же price284), прогноз = факт.
// Под navigator.webdriver — только с window.__care555On (без флага — как 547). Отрисовка и окна не пишут в s,
// Math.random не тратится, верхних let/var нет.

const B555={};
for(const k of ['treatK547','langCard547','facts391'])if(typeof window[k]==='function')B555[k]=window[k];
const T555=care555T;

function on555(){try{return !navigator.webdriver||!!window.__care555On;}catch(e){return true;}}
function k555(cc){
 const r=typeof care555Country!=='undefined'&&cc?care555Country[cc]:null;
 if(r&&Number.isFinite(Number(r.k)))return Math.max(0,Number(r.k));
 return typeof lang547Cfg!=='undefined'?Number(lang547Cfg.treat.k)||0:0;
}
window.careK555=k555;
// Язык быта ниже B1 (по правилу 547) — без надбавки страны.
function low555(cc){try{return !!B555.treatK547&&B555.treatK547(cc)>1;}catch(e){return false;}}

if(B555.treatK547){
 treatK547=function(cc){
  if(!on555())return B555.treatK547.call(this,cc);
  const c0=cc||(s&&s.country);
  if(!low555(c0))return 1;
  return 1+k555(c0);
 };
 window.treatK547=treatK547;
}

if(B555.langCard547){
 langCard547=function(card){
  if(!on555()||!s||!low555(s.country)||k555(s.country)>0)return B555.langCard547.call(this,card);
  try{
   if(!card||typeof card.build!=='function')return;
   const b0=card.build,L=typeof treatLang547==='function'?treatLang547():'';
   card.build=function(...x){
    const c=b0.apply(this,x);
    try{
     (c.rows=c.rows||[]).push({label:lang547T.treatRow,value:String(T555.freeVal).replace('{L}',L),note:T555.freeNote});
     (c.more=c.more||[]).push({title:lang547T.treatRow,text:T555.freeMore});
    }catch(e){console.error(e);}
    return c;
   };
  }catch(e){console.error(e);}
 };
 window.langCard547=langCard547;
}

if(B555.facts391){
 facts391=function(cc,...r){
  const F=B555.facts391.call(this,cc,...r);
  try{
   if(!on555()||!F||!F.cc||typeof treatK547!=='function')return F;
   const k=k555(F.cc),line=k>0?String(T555.lifePay).replace('{N}',Math.round(k*100)):T555.lifeFree;
   const sec=(F.secs||[]).find(x=>x.key==='health');
   if(sec)sec.text=(sec.text?sec.text+'\n':'')+line;
  }catch(e){console.error(e);}
  return F;
 };
 window.facts391=facts391;
}
