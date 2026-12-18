'use strict';
// 364 «Сверка №20» — находки после открытия 26-й страны (Казахстан, 360–363). Данные и тексты — fixes364-data.js.
//
//  1. Ближние перелёты: пары стран разных регионов поездок из near364 (Россия — Казахстан) — как внутри региона:
//     «запасной» перелёт travelFare86 250 € (не 850 €), поездка от 3 дней (travelDays52, groupDays53). Своя машина
//     Россия — Казахстан и так можно (дорожные зоны 275.9 у kz — europe). Остальные пары — как были.
//  2. 275.47: причина напряжения партнёра «дети в сводной семье» — свой ключ 'step' (order27547, реплика partnerWhy27547,
//     вес 275.84); его пишет 363 (step363.js, точечно «364») вместо 'kids': разговор о расставании больше не говорит
//     «мы хотим разной семьи», а ссора 275.86 о «детях» (о том, заводить ли их) из-за падчерицы не начинается.
// Случайные числа игры не тратятся, отрисовка и окна не пишут, в сохранение ничего не добавляется.
const B364={travelFare86,travelDays52,
 groupDays53:typeof groupDays53==='function'?groupDays53:null};

// ---------- 1. Ближние перелёты ----------
function near364pair(a,b){
 if(!a||!b||a===b||typeof near364==='undefined')return false;
 return near364.some(([x,y])=>x===a&&y===b||x===b&&y===a);
}
function sameZone364(a,b){return a===b||travelRegions52[a]===travelRegions52[b]||near364pair(a,b);}
travelFare86=function(country,city){
 const base=B364.travelFare86.apply(this,arguments);
 try{
  if(!near364pair(s?.country,country))return base;
  const quote=typeof tourFare103==='function'?tourFare103(country,city):null;
  if(quote!==null&&quote!==undefined)return base;
  return 250;
 }catch(e){return base;}
};
travelDays52=function(country){
 try{if(near364pair(s?.country,country))return [3,7,14];}catch(e){}
 return B364.travelDays52.apply(this,arguments);
};
if(B364.groupDays53)groupDays53=function(d){
 try{
  const ids=partyIds53(d),origins=[s.country,...ids.map(id=>living(id)?.country).filter(Boolean)];
  if(!origins.some(c=>near364pair(c,d.country)))return B364.groupDays53.apply(this,arguments);
  return travelDays52(d.country).filter(days=>origins.every(c=>sameZone364(c,d.country)||days>=7));
 }catch(e){return B364.groupDays53.apply(this,arguments);}
};

// ---------- 2. Сводная семья — своя причина 275.47 ----------
try{
 if(typeof order27547!=='undefined'&&Array.isArray(order27547)&&!order27547.includes('step'))order27547.splice(Math.max(0,order27547.indexOf('kids')+1),0,'step');
 if(typeof partnerWhy27547==='object'&&partnerWhy27547&&typeof step364==='object')partnerWhy27547.step??=step364.why;
 if(typeof cfg27584==='object'&&cfg27584?.back?.cause&&typeof step364==='object')cfg27584.back.cause.step??=step364.back;
}catch(e){console.error(e);}
