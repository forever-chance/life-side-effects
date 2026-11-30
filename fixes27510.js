'use strict';
// Сборка 275.10 — три находки 275.9 (owner-requests-2511, пункт 49 a–c). Подключается сразу после fixes2759.js.
// a) Турция и Египет: расходы на жизнь в 3–4 раза больше зарплат. Причина — profile стран (expansion95.js) записан по
//    курсу 2025 года, а зарплаты, аренда, цены и курс игры — по курсу 2021-го (economy97). Правка — в конце
//    expansion95.js (строка «275.10»): tuition читают при загрузке catalog16.js и unis2791.js, раньше этого файла.
// b) Покупка жилья с переездом в своём городе: партнёр, с которым вы живёте, переезжает с вами (как созаёмщик в 275.9,
//    moveTogether2759). Покупка в другом городе — как раньше: вместе едете только по заявке вдвоём.
//    Пути: mortgageBuy43 (ипотека, в том числе запланированная) и команда house2759 («Купить целиком · без банка»).
//    Строка «Семья» в окне ипотеки (familyLine2759) пишет то же, что произойдёт.
// c) Снятые с производства модели (2CV, Lada 2107, Fiat 126p, Tofaş Şahin…) — только с пробегом: «новое» предложение
//    такой модели — то же, что с пробегом, возраст не меньше лет с конца выпуска. Купленные машины не меняются.

// ---------- b) Партнёр переезжает с вами при покупке в своём городе ----------

// Партнёр, с которым вы живёте, если объявление — в вашем городе и вы в него переезжаете.
function buyTogether27510(q,live){
 if(typeof partnerHere2759!=='function')return null;
 if(!live||!q||!s||s.dead||q.country!==s.country||q.city!==residenceCity())return null;
 const p=typeof currentPartner==='function'?currentPartner():null;
 return p?partnerHere2759(p.id)?.id||null:null;
}

// Без fixes2759.js (moveTogether2759, familyLine2759, augmentCard2759) эта часть не включается.
if(typeof moveTogether2759==='function'&&typeof familyLine2759==='function'&&typeof augmentCard2759==='function'){
const mortgageBuyBase27510=mortgageBuy43;
mortgageBuy43=function(q,down,years,live,...rest){
 const id=buyTogether27510(q,live),run=()=>mortgageBuyBase27510.call(this,q,down,years,live,...rest);
 return id?moveTogether2759(id,run):run();
};

// «Купить целиком · без банка» с переездом: команда house2759 переезжает вместе с payload.together.
const executeBase27510=executeCommand05;
executeCommand05=function(t,...rest){
 try{
  if(t?.action==='house2759'&&t.payload?.live&&!t.payload.together&&t.country===s.country){
   const id=buyTogether27510(t.payload.listing,true);
   if(id)t={...t,payload:{...t.payload,together:id}};
  }
 }catch(e){console.error(e);}
 return executeBase27510.call(this,t,...rest);
};

// Строка «Семья» в окне и на карточке ипотеки: в своём городе — «Переезжаете вдвоём: …» и без заявки вдвоём.
let listing27510=null;
const withListing27510=function(q,run){const prev=listing27510;listing27510=q||null;try{return run();}finally{listing27510=prev;}};
const familyLineBase27510=familyLine2759;
familyLine2759=function(live,joint,...rest){
 if(live&&!joint&&listing27510){try{const id=buyTogether27510(listing27510,true);if(id)joint=id;}catch(e){console.error(e);}}
 return familyLineBase27510.call(this,live,joint,...rest);
};
const mortgageOptionsBase27510=mortgageOptions43;
mortgageOptions43=function(q,...rest){return withListing27510(q,()=>mortgageOptionsBase27510.call(this,q,...rest));};
const augmentBase27510=augmentCard2759;
augmentCard2759=function(card,q,...rest){return withListing27510(q,()=>augmentBase27510.call(this,card,q,...rest));};
}

// ---------- c) Снятые с производства модели — только с пробегом ----------

// Последний год выпуска (для рынка, где модель продаётся в игре). Модели, которые выпускают и сейчас, сюда не входят.
const carEnd27510={
 'Citroën 2CV':1990,'SEAT 600':1973,'Zastava Yugo':2008,'Lada 2107':2012,'VW Beetle / Vocho':2003,
 'Tofaş Şahin':2002,'Fiat 126p (Maluch)':2000,'FSO Polonez':2002,'Volkswagen Passat B5':2005,'Renault 4L':1992,
 'Volvo 240':1993,'Hindustan Ambassador':2014,'Nasr 128':2009,'Peugeot 206':2012,'Fiat Punto':2018,
 'Fiat Grande Punto':2018,'Ford Fiesta':2023,'Holden Commodore':2020,'Volkswagen Gol':2022,'Nissan GT-R':2025
};
function carEnded27510(m){
 const y=m&&m.kind==='car'?carEnd27510[m.name]:null;
 return Number.isFinite(y)&&s&&Number.isFinite(s.year)&&s.year>y?y:null;
}

const vehicleOfferBase27510=vehicleOffer56;
vehicleOffer56=function(modelId,used=true,...rest){
 const m=vehicleModel56(modelId),end=carEnded27510(m);
 if(end&&!used)return vehicleOffer56(modelId,true,...rest);
 const z=end&&s?transportState56():null,before=z?new Set(z.offers.map(q=>q.id)):null;
 const q=vehicleOfferBase27510.call(this,modelId,used,...rest);
 try{
  // Новое предложение с пробегом: машина выпущена не позже последнего года выпуска.
  if(end&&q&&before&&!before.has(q.id)&&q.used){
   const age=Math.max(Number(q.age)||0,s.year-end);
   if(age!==q.age){const price=carPrice98(m,q.country,true,q.condition,age);if(Number.isFinite(price)&&price>0){q.age=age;q.price=price;}}
  }
 }catch(e){console.error(e);}
 return q;
};

// Новое предложение такой модели, выставленное до обновления, не купить.
const purchaseWhyBase27510=purchaseWhy56;
purchaseWhy56=function(q,...rest){
 const why=purchaseWhyBase27510.call(this,q,...rest);
 try{
  const end=q&&!q.used?carEnded27510(vehicleModel56(q.model)):null;
  if(end&&Array.isArray(why))return [...why,'Снята с производства в '+end+' году — только с пробегом'];
 }catch(e){console.error(e);}
 return why;
};

// Список «Автомобили · новые»: у снятой модели — пометка «только с пробегом».
const vehicleMarketBase27510=vehicleMarket56;
vehicleMarket56=function(kind,used=true,...rest){
 if(kind!=='car'||used)return vehicleMarketBase27510.call(this,kind,used,...rest);
 const old=show;
 show=function(t,text,opts,...more){
  show=old;
  try{
   if(Array.isArray(opts))opts=opts.map(o=>{
    const m=o&&vehicleCatalog56.find(m=>m.kind==='car'&&m.name===o.label),end=carEnded27510(m);
    return end?{...o,hint:(o.hint?o.hint+' · ':'')+'только с пробегом: снята с производства в '+end}:o;
   });
  }catch(e){console.error(e);}
  return old.call(this,t,text,opts,...more);
 };
 try{return vehicleMarketBase27510.call(this,kind,used,...rest);}finally{show=old;}
};

// Машина родителя (vehicles56.js seedParentVehicle56) — первая бюджетная модель страны, 14 лет. Если модель снята с
// производства, машина не новее последнего года выпуска и стоит по рынку подержанных такого возраста (разницу родитель
// не тратит). Только новая машина родителя; сохранённые не трогаем.
const seedParentBase27510=seedParentVehicle56;
seedParentVehicle56=function(p,...rest){
 const z=s?transportState56():null,before=z?new Set(z.vehicles.map(v=>v.id)):null;
 const r=seedParentBase27510.call(this,p,...rest);
 try{
  const v=z&&p?z.vehicles.find(v=>!before.has(v.id)&&v.owner===p.id&&v.kind==='car'):null,m=v?vehicleModel56(v.model):null,end=carEnded27510(m);
  if(v&&end&&v.year>end){
   const price=carPrice98(m,v.country,true,v.condition,s.year-end);
   if(Number.isFinite(price)&&price>0){const back=v.paidPrice-price;v.year=end;v.paidPrice=price;if(Number.isFinite(back)&&back>0)p.privateCash=(p.privateCash||0)+back;}
  }
 }catch(e){console.error(e);}
 return r;
};
