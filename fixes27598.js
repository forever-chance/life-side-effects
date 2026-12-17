'use strict';
// 275.98 «Год не крутится по кругу» — жалоба владелицы 13.12: после 39 лет «История» — одни «Умер/Умерла …»,
// все в «Январь 2319», а возраст в записях растёт 39 → 59, «Итогов прожитого года» нет.
//
// Как это выходило. Пульс часов (clock.js, раз в 250 мс): `if(s.clock.yearDue){transact('year',rollYear);return}`.
// rollYear зовёт timeBase.nextYear(s.year) — год календаря тот же, — и только ПОТОМ снимает yearDue. Если что-то
// внутри годового пересчёта бросает исключение после s.age++ и смертей людей, yearDue остаётся, transact в finally
// сохраняет и рисует, и через 250 мс — снова rollYear: ещё год, ещё смерти, тот же календарный год. Режиссёр 277
// пускает в «Историю» только обязательные записи сверх лимита года — поэтому видны одни смерти родни.
//
// Защита:
//  1. Исключение в годовом пересчёте (timeBase.nextYear): yearDue снимается — год не пересчитывается второй раз,
//     время останавливается, console.error с путём, тост игроку; под navigator.webdriver — счётчик
//     window.__year27598 {n, err} (tools/harness.js считает его ошибкой). Исключение идёт дальше: прежние обёртки
//     rollYear после базы на недоделанном годе не работают.
//     Исключение в обёртке rollYear до базы (без s.age++) — тоже: yearDue снят, время стоит, возраст не тронут.
//  2. Второй годовой пересчёт в тот же тик часов при висящем yearDue (возраст уже вырос в этом тике) — отказ:
//     yearDue снимается, время стоит, ничего не пересчитывается (s.clock.y27598 — тик и возраст последнего дня рождения).
//  Ветка «очередь не пуста» в nextYear (возвращается без s.age++) не тронута: туда ход часов не попадает — пульс
//  и advanceMonth сначала разбирают очередь, день рождения ждёт её с yearDue.
// Случайные числа игры не тратятся, отрисовка не пишет.

const B27598={nextYear:timeBase.nextYear,rollYear:typeof rollYear==='function'?rollYear:null};
const T27598={
 toast:'Сбой при смене года — время остановлено. Скачайте «Копию всех жизней» в «Персонажах» и пришлите её разработчику.'
};
function web27598(){try{return !!(navigator&&navigator.webdriver);}catch(e){return false;}}
function note27598(kind,e){
 const err=String(e&&e.stack||e||kind).slice(0,2000);
 try{console.error('275.98: '+kind,e);}catch(x){}
 if(web27598()){const W=window.__year27598||(window.__year27598={n:0,err:[]});W.n++;if(W.err.length<10)W.err.push(kind+': '+err);}
}
function stop27598(){
 if(!s||!s.clock)return;
 const x=s.clock;x.yearDue=false;x.running=false;x.resumeAfterChoice=false;
 // как toggleClock: списки, которые сами возвращают ход (275.63, 275.67), и «До следующего важного» (277b) — сняты
 delete x.stop27563;delete x.gone27567;
 try{if(typeof clockCarry!=='undefined')clockCarry=0;}catch(e){}
 try{if(typeof skip277!=='undefined')skip277=null;}catch(e){}
}
function toast27598(){try{if(typeof toast==='function')toast(T27598.toast);}catch(e){}}

// 1. Исключение внутри годового пересчёта.
timeBase.nextYear=function(...a){
 if(!s||!s.clock)return B27598.nextYear.apply(this,a);
 const x=s.clock,age0=s.age;
 try{
  const r=B27598.nextYear.apply(this,a);
  if(s&&s.clock&&s.age!==age0)s.clock.y27598={t:s.clock.ticks,age:s.age};
  return r;
 }catch(e){
  if(s&&s.clock){
   if(s.age!==age0)s.clock.y27598={t:s.clock.ticks,age:s.age};
   stop27598();
  }
  note27598('исключение при смене года (возраст '+age0+' → '+(s&&s.age)+')',e);
  toast27598();
  throw e;
 }
};

// 2. Повтор в тот же тик при висящем yearDue.
if(B27598.rollYear)rollYear=function(...a){
 if(s&&s.clock){
  const x=s.clock,y=x.y27598;
  if(x.yearDue&&y&&y.t===x.ticks&&y.age===s.age&&!s.dead){
   stop27598();
   note27598('повторный пересчёт года в тот же месяц',new Error('yearDue без нового месяца, тик '+x.ticks+', возраст '+s.age));
   toast27598();
   return;
  }
 }
 // Исключение в обёртке rollYear до базы (без s.age++): если yearDue ещё висит — снять, иначе повтор каждые 250 мс.
 try{return B27598.rollYear.apply(this,a);}
 catch(e){
  if(s&&s.clock&&s.clock.yearDue){stop27598();note27598('исключение в обёртке смены года (возраст '+s.age+')',e);toast27598();}
  throw e;
 }
};
