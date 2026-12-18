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
/* 365: запасной перелёт за границу к месту без своих координат в cityCoordinates173 (туристические места tourDestinations102)
   больше не 850 € для всех пар разных регионов поездок (кроме ближних near364 и России — Америки, 1200 €): цена — по расстоянию до самого места (tourPoints2759 [широта, долгота]), а если его нет —
   до ближайшего к вам города страны назначения (cityCoordinates173), той же формулой (только когда место названо — без города, как в verify356, прежние 850 €), что residentialFare173 за границу.
   Внутри страны (50 €) и места, которые считает tourFare103, — как были. */
function coordFare365(country,city){
 try{
  if(!s||!country||country===s.country||typeof cityCoordinates173!=='object')return null;
  const o=cityCoordinates173[s.country]?.[residenceCity()];if(!o)return null;
  const p=typeof tourPoints2759==='object'?tourPoints2759[country]?.[city]:null;
  const rad=Math.PI/180,km=(lat,lon)=>{const h=Math.sin((lat-o[1])*rad/2)**2+Math.cos(o[1]*rad)*Math.cos(lat*rad)*Math.sin((lon-o[0])*rad/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,h)));};
  let d=null;
  if(Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))d=km(p[0],p[1]);
  else for(const c of Object.values(cityCoordinates173[country]||{}))if(Array.isArray(c)){const x=km(c[1],c[0]);if(d===null||x<d)d=x;}
  if(d===null||!Number.isFinite(d))return null;
  return Math.max(5,Math.round((65+d*.078)/5)*5);
 }catch(e){return null;}
}
travelFare86=function(country,city){
 const base=B364.travelFare86.apply(this,arguments);
 try{
  if(city&&country!==s?.country&&travelRegions52[country]!==travelRegions52[s.country]&&!near364pair(s.country,country)&&!(s.country==='ru'&&inGroup(country,'americas')||country==='ru'&&inGroup(s.country,'americas'))&&(typeof cityCoordinates173!=='object'||!cityCoordinates173[country]?.[city])){const quote=typeof tourFare103==='function'?tourFare103(country,city):null;if(quote===null||quote===undefined){const f=coordFare365(country,city);if(f!==null)return f;}} /* 365 */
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
