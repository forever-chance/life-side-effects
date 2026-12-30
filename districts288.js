'use strict';
// Сборка 288 «Районы, городки и деревни» (CHANGES-288.txt; просьба владелицы — owner-requests-2511.md, пункт 84).
// • Было: в каждом городе два «района» — «Центр» и «Пригород» (housing.js districts), цена жилья ×1,12 / ×0,87 (economy97).
// • Стало: у жилья — настоящий район города (districts288-data.js: 180 городов, 928 районов, 10 типов) или городок / деревня
//   в окрестностях (884 места: км до города, цена, работа, вуз, больница, театр, машина, школьный автобус). Город игры
//   (s.housing.city, city18 людей, работа, друзья) прежний: место внутри окрестностей — это id в прежнем поле area —
//   «Город|номер» (район) и «Город~номер» (городок или деревня). Номера не сдвигать: они лежат в сохранениях.
// • Каждый id записан в прежнюю таблицу districts (неперечисляемым свойством: старые меню, которые перебирают
//   Object.entries(districts), видят только «Центр» и «Пригород»), поэтому districts[area].name по всей игре называет
//   район. rent/price у записи — прежние ставки центра или пригорода (по классу района): старый расчёт без объявления
//   (housing.js homeCost) после перевода старого «центра» в район платит столько же.
// • Цена жилья района = прежняя цена города × множитель района (housingQuote97: вместо ×1,12 / ×0,87). Множители
//   относительные: сборка «Инфляция, цены и содержание» меняет базу города, не их.
// • Последствия района — одна функция areaFx288(): сон и настроение (шум, красота, зелень, чистота), немного здоровье
//   (зелень и чистота: форма 259 +0,25 или здоровье −0,1 в месяц), кражи и происшествия (криминал: theftFactor112 и шанс происшествия
//   incidents56), дорога (commuteFor16 — часы в неделе 276; из городка — по км, без машины там, где она почти
//   обязательна, — дольше), предпочтения 277.2 (homeNow2772: центр/пригород по типу района, городок — «город поменьше»;
//   климат — по городу, cityGeo), мысли 277.1 (район шумный, случаются кражи, детям негде гулять, далеко ездить).
//   «Смешанность» (языки, кухни, диаспоры) ни в одной формуле не участвует и рядом с кражами не пишется.
// • Городки и деревни: дешевле жильё (множитель места), дорога до работы в городе по км (машина=3 — без машины ×1,35),
//   школьный автобус у детей (childWeek27526 и школа героя), дорога на учёбу в вуз (schedule23), работы рядом мало
//   (вакансии «рядом с домом» — в самом месте только у части, остальные — в городе), подсказки: вуз, больница, театр.
//   Переезд туда и обратно — обычное объявление того же города (rentHouse41 / buyHouse41): город, дети, питомцы и
//   друзья остаются; «Важное» пишет «Переезд за город» / «Переезд в город» (classify27518).
// • Старые сохранения: «центр» и «пригород» переводятся в район того же класса по зерну жизни (h2752) — у жилья вместе
//   с объявлением, у своей недвижимости вместе с её объявлением; цена договора и купленного жилья не меняется.
//   Продолжение жизни 274: район — у дома (property.area), у живущих с родителями в том же городе — район умершего.
// Случайные числа игры не тратятся: выбор района — h2752, объявления в городках и деревнях — под calm282.
// Школы по районам (буквы школ в данных, schoolSys288) — в 288.1, здесь не используются.

const districtsBase288={
 housingQuote97:typeof housingQuote97==='function'?housingQuote97:null,makeHouse41,market41,ensureHome,
 commuteFor16:vehicleBase56.commuteFor16,theftFactor112,autonomousMonth,schedule23,
 childWeek27526:typeof childWeek27526==='function'?childWeek27526:null,
 makeVacancies16,jobChance:typeof jobChance==='function'?jobChance:null,
 jobFormatNow270:typeof jobFormatNow270==='function'?jobFormatNow270:null,rentHouse41,
 queueCashBuy2759:typeof queueCashBuy2759==='function'?queueCashBuy2759:null,
 mortgageBuy43:typeof mortgageBuy43==='function'?mortgageBuy43:null,
 housingOfferDetails41:typeof housingOfferDetails41==='function'?housingOfferDetails41:null,classify27518:typeof classify27518==='function'?classify27518:null,
 areaName27518:typeof areaName27518==='function'?areaName27518:null,
 homeNow2772:typeof homeNow2772==='function'?homeNow2772:null,
 defaults27525:typeof defaults27525==='function'?defaults27525:null,
 offerHint27525:typeof offerHint27525==='function'?offerHint27525:null,
 housingBuild2734:typeof housingBuild2734==='function'?housingBuild2734:null,
 offerBuild2734:typeof offerBuild2734==='function'?offerBuild2734:null,
 finishTransform274:typeof finishTransform274==='function'?finishTransform274:null
};

// ---------- данные ----------

// Класс района для прежних проверок «центр / пригород» (предпочтения 277.2, машина в центре, парковка).
const coarseTypes288={hist:'center',biz:'center',tour:'center',wf:'center',stud:'center',prest:'center',sleep:'suburb',gsub:'suburb',ind:'suburb',out:'suburb'};
// Сколько минут добавляет район к дороге до работы в центре (дальние окраины — дальше).
const roadTypes288={hist:0,biz:0,tour:3,wf:5,stud:5,prest:7,sleep:12,gsub:15,ind:10,out:22};
// Большие агломерации: внутри города дорога дольше.
const bigCities288={'Москва':1.25,'Токио':1.25,'Лондон':1.2,'Париж':1.2,'Нью-Йорк':1.2,'Лос-Анджелес':1.2,'Сан-Паулу':1.3,'Мехико':1.3,
 'Стамбул':1.3,'Мумбаи':1.3,'Джакарта':1.3,'Каир':1.3,'Шанхай':1.25,'Пекин':1.25,'Сеул':1.2,'Бангкок':1.25,'Нью-Дели':1.25,
 'Рио-де-Жанейро':1.2,'Гуанчжоу':1.2,'Шэньчжэнь':1.15,'Санкт-Петербург':1.1,'Берлин':1.1,'Мадрид':1.1,'Чикаго':1.1,'Найроби':1.2,'Буэнос-Айрес':1.25,'Дубай':1.2,'Манила':1.3,'Лима':1.3,'Лагос':1.3,'Кингстон':1.15,'Улан-Батор':1.25,'Сингапур':1.2,'Дар-эс-Салам':1.25,'Катманду':1.2}; /* 570: Лима — пробки на Виа-Экспреса и Панамерикане, агломерация 11 млн */ /* 569: Лагос — пробки на мостах, агломерация 15 млн */ /* 572: Кингстон — агломерация с Портмором и Спаниш-Тауном */ /* 397: Манила — пробки EDSA, агломерация 13 млн */ /* 384: Дубай — пробки на трассе Шейх-Зайед и до Шарджи */ /* 370: Кения — пробки Найроби (С); 374: Буэнос-Айрес — агломерация 15 млн (С) */ /* 573: Улан-Батор — половина страны, пробки по номерам (C) */ /* 580: Сингапур — город-государство, пробок меньше благодаря COE и ERP */
// По проверке 288 (калибровка overrest): надбавка большого города — половина таблицы (×1,05…1,15, не ×1,1…1,3).
const bigShare288=.5;
function bigBonus288(city){return 1+((bigCities288[city]||1)-1)*bigShare288;}
// Городок и деревня: параметры места, которых нет в данных (туристов больше, где работа — туризм).
const placeLook288={t:{n:30,c:65,g:55,b:55,t:12,tt:55,k:20,m:25},v:{n:12,c:75,g:85,b:65,t:8,tt:45,k:12,m:15}};
// Работы в самом месте: доля вакансий «рядом с домом», которые остаются в городке или деревне (остальные — в городе).
const placeJobs288={t:.35,v:.12};
// Последствия района (одна таблица, всё умеренно).
const areaFx288Table={
 noisy:65,quiet:25,          // шум от 65 — хуже спится: настроение −1 раз в квартал (через 2 года на месте — раз в полгода); усталость не трогаем
 nice:70,                     // красота или зелень от 70 (или зелень от 65) — настроение +1 раз в квартал
 dirty:35,                    // чистота до 35 — настроение −1 раз в квартал
 healthy:70,unhealthy:30,     // (зелень + чистота) / 2: от 70 — форма +fit в месяц, до 30 — здоровье ill в месяц
 fit:.25,ill:-.1,              // по проверке 288 (calibrate_death random): было +0,4 и −0,15 — средний возраст смерти сдвигался больше шума
 moodFloor:35,                // ниже этого настроение район не опускает (как фон черт 277.2)
 crime:[.6,.015,.75,1.5],     // множитель краж и происшествий: 0,6 + криминал × 0,015, в пределах 0,75…1,5
 carNeed:1.35                 // машина почти обязательна (3), а её нет — дорога из городка ×1,35
};

// Как называть тип района в тексте (строчными; «престижный жилой» из справочника — «престижный район»).
const typeWords288={hist:'исторический центр',biz:'деловой район',sleep:'спальный район',stud:'студенческий район',tour:'туристический район',
 ind:'рабочий район у промзоны',gsub:'зелёный пригород',wf:'набережная',prest:'престижный район',out:'дальняя окраина'};
const area288Cache=new Map();
function districtRow288(city,i){const c=typeof districtCities288!=='undefined'&&districtCities288[city];return c&&c[2][i]?{c,r:c[2][i]}:null;}
// Запись района или места по id; прежние 'center' / 'suburb' и чужие строки — null.
function area288(id){
 if(typeof id!=='string')return null;
 if(area288Cache.has(id))return area288Cache.get(id);
 let a=null;
 const m=/^(.+)([|~])(\d+)$/.exec(id);
 if(m&&m[2]==='|'){
  const x=districtRow288(m[1],+m[3]);
  if(x){const [name,type,price,water,sch,n,c,g,b,t,k,mx]=x.r,T=districtTypes288[type]||{};
   a={id,kind:'district',city:m[1],cc:x.c[0],name,type,typeName:typeWords288[type]||(T.name||'').toLowerCase(),price,water,schools:sch,noise:n,clean:c,green:g,beauty:b,tourists:t,crime:k,mixed:mx,
    coarse:coarseTypes288[type]||'suburb',road:roadTypes288[type]??12};}
 }else if(m&&m[2]==='~'){
  const list=typeof smallPlaces288!=='undefined'&&smallPlaces288[m[1]],row=list&&list[+m[3]],cc=districtCities288?.[m[1]]?.[0];
  if(row){const [name,kind,km,pop,price,work,uni,hosp,theatre,car,bus]=row,L=placeLook288[kind]||placeLook288.t,tour=/tour/.test(work);
   a={id,kind:kind==='v'?'village':'town',city:m[1],cc,name,type:kind==='v'?'village':'town',typeName:kind==='v'?'деревня':'городок',price,km,pop,work:work.split(','),
    uni,hosp,theatre,car,bus,noise:L.n,clean:L.c,green:L.g,beauty:L.b,tourists:tour?L.tt:L.t,crime:L.k,mixed:L.m,coarse:'suburb',road:null};}
 }
 area288Cache.set(id,a);return a;
}
function cityAreas288(city){const c=typeof districtCities288!=='undefined'&&districtCities288[city];return c?c[2].map((r,i)=>area288(city+'|'+i)).filter(Boolean):[];}
function cityPlaces288(city){const l=typeof smallPlaces288!=='undefined'&&smallPlaces288[city];return l?l.map((r,i)=>area288(city+'~'+i)).filter(Boolean):[];}
function isPlace288(id){const a=area288(id);return !!a&&a.kind!=='district';}
function coarse288(id){if(id==='center'||id==='suburb')return id;return area288(id)?.coarse||id;}
// Подходит ли id к городу (id чужого города после переезда — нет).
function areaOk288(id,city){const a=area288(id);return !!a&&a.city===city;}

// Записи в прежней таблице districts — неперечисляемые (registerDistricts288 из districts288-data.js; housing.js зовёт её
// сразу после объявления таблицы — здесь на случай, если не позвал).
if(typeof districts!=='undefined'&&typeof registerDistricts288==='function')registerDistricts288(districts);

// Выбор района по зерну: класс (центр / пригород) прежний, внутри класса — вес типа; у дома семьи — по достатку
// (s.background: «center:low» — скорее студенческий и исторический, «center:high» — престижный). Нет районов класса —
// любые районы города.
const pickWeights288={
 center:{hist:2,biz:1,tour:1,wf:1,stud:1,prest:1},
 suburb:{sleep:3,gsub:2,ind:1,out:1},
 'center:low':{stud:2,hist:1,tour:1,wf:1},
 'center:mid':{hist:2,stud:1,wf:1,tour:1,biz:1,prest:1},
 'center:high':{prest:3,hist:1,wf:1,biz:1},
 'suburb:low':{sleep:3,ind:2,out:2},
 'suburb:mid':{sleep:3,gsub:2,ind:1},
 'suburb:high':{gsub:3,sleep:1}
};
function hash288(key){return typeof h2752==='function'?h2752('288|'+key):(typeof visualHash49==='function'?visualHash49('288|'+key):.5);}
function pickArea288(city,how,key){
 const list=cityAreas288(city);if(!list.length)return null;
 const cls=String(how).startsWith('center')?'center':'suburb',W=pickWeights288[how]||pickWeights288[cls];
 let pool=list.filter(a=>W[a.type]);if(!pool.length)pool=list.filter(a=>a.coarse===cls);if(!pool.length)pool=list;
 const total=pool.reduce((n,a)=>n+(W[a.type]||1),0);let x=hash288(key+'|'+city)*total;
 for(const a of pool){x-=W[a.type]||1;if(x<0)return a.id;}
 return pool[pool.length-1].id;
}

// ---------- старые сохранения и ensureHome ----------

// Зерно жизни для выбора района (по проверке 288): не saveId — он от Date.now и меняется при импорте, и не одно имя —
// при старте saveId ещё нет, и все «Анны» одного города попадали в один район. Один раз из того, с чем жизнь родилась
// (имя, фамилия, пол, страна, год и месяц рождения, имена родителей; при сеяных случайных числах — воспроизводимо), и
// хранится: смена фамилии или продолжение жизни его не меняют.
function seed288(){
 if(!s)return 'life';
 if(typeof s.seed288==='string'&&s.seed288)return s.seed288;
 const kin=(s.people||[]).filter(p=>p&&['Мать','Отец'].includes(p.role)).map(p=>p.name+' '+(p.surname||'')).sort().join(',');
 const id=[s.birthCountry||s.country,s.name,s.surname,s.gender,s.birthYear??((s.year||0)-(s.age||0)),s.birthMonth??'',kin].join('|');
 if(!s.name)return id;
 s.seed288=id;
 return id;
}
function bgHow288(cls){return cls+':'+(s?.background==='high'?'high':s?.background==='low'?'low':'mid');}
const legacyCls288=a=>a==='suburb'?'suburb':a==='center'?'center':coarse288(a)==='suburb'?'suburb':'center';
// Район дома близкого (родители, у кого живёте): его объявление (home59) получает район один раз и хранит.
function npcArea288(p,city){
 if(!p)return null;
 const l=p.home59?.listing;
 if(l&&l.city===city){
  if(!areaOk288(l.area,city)){const id=pickArea288(city,['Мать','Отец'].includes(p.role)?bgHow288(legacyCls288(l.area)):legacyCls288(l.area),'npc|'+p.id);if(id)l.area=id;}
  if(areaOk288(l.area,city))return l.area;
 }
 const cls=legacyCls288(s?.housing?.area);
 return pickArea288(city,['Мать','Отец'].includes(p.role)?bgHow288(cls):cls,'npc|'+p.id);
}
// Смена района у адреса — не переезд (по проверке 288): действующий договор (временное проживание у близкого 42,
// общежитие, долги по аренде и выселение привязаны к нему) и картинка «Дома» (display59) остаются прежними. Подпись
// договора (leaseSignature40) включает район — договору с прежней подписью переписывается новая.
function keepLease288(fn){
 const h=s.housing;
 let L=null,sig0=null,key0=null;
 try{
  if(s.finance40&&typeof leaseSignature40==='function'){sig0=leaseSignature40();L=(s.finance40.leases||[]).find(q=>q.id===h.lease40&&q.status==='active'&&q.signature===sig0)||null;}
  key0=[s.country,h.city,h.area,h.mode,h.lease40||'legacy'].join(':');
 }catch(e){L=null;}
 fn();
 try{
  if(L)L.signature=leaseSignature40();
  if(h.display59&&h.display59.key===key0)h.display59.key=[s.country,h.city,h.area,h.mode,h.lease40||'legacy'].join(':');
 }catch(e){console.error(e);}
}
function normalizeHome288(){
 const h=s?.housing;if(!h||!h.city||typeof districtCities288==='undefined'||!districtCities288[h.city])return;
 // Своё жильё: район — у объекта (купленное по объявлению и унаследованное — район объявления, estates58 пишет 'suburb').
 for(const p of s.properties||[]){
  if(!p||!p.city||areaOk288(p.area,p.city)||!districtCities288[p.city])continue;
  const id=p.listing41&&areaOk288(p.listing41.area,p.city)?p.listing41.area:pickArea288(p.city,p.area==='center'?'center':'suburb','legacy|'+seed288());if(!id)continue;
  if(p.listing41&&p.listing41.area===p.area)p.listing41.area=id;
  p.area=id;
 }
 if(areaOk288(h.area,h.city)){
  // Живёте у близкого: его дом (home59) — в том же районе, что ваш адрес.
  if(['parents','host'].includes(h.mode)&&h.occupant&&typeof living==='function'){const l=living(h.occupant)?.home59?.listing;if(l&&l.city===h.city&&!areaOk288(l.area,h.city))l.area=h.area;}
  return;
 }
 let id=null;
 if(h.mode==='own'){const p=(s.properties||[]).find(p=>p.id===h.propertyId);if(p&&areaOk288(p.area,h.city))id=p.area;}
 if(!id&&['parents','host'].includes(h.mode)&&h.occupant&&typeof living==='function'){try{id=npcArea288(living(h.occupant),h.city);}catch(e){id=null;}}
 if(!id){
  // Класс прежний (новая жизнь начинается с «центра», как раньше: дорога до работы та же); дом семьи — по достатку.
  // Ключ — жизнь, а не объявление: прежний «пригород» этой жизни — всегда один и тот же район (своя квартира и аренда там же).
  const cls=legacyCls288(h.area),how=['parents','host'].includes(h.mode)||!h.active?bgHow288(cls):cls;
  id=pickArea288(h.city,how,'legacy|'+seed288());
 }
 if(!id)return;
 keepLease288(()=>{
  if(h.listing41&&h.listing41.area===h.area&&h.listing41.city===h.city)h.listing41.area=id;
  if(h.display59?.listing&&h.display59.listing.area===h.area)h.display59.listing.area=id;
  h.area=id;
 });
}
if(typeof npcHome59==='function'){
 const base=npcHome59;
 // Дом близкого: прежний «центр»/«пригород» — в район (у того, у кого вы живёте, — ваш район).
 npcHome59=function(p,...rest){
  const r=base.call(this,p,...rest);
  try{
   const l=r?.listing;
   if(l&&l.city&&!areaOk288(l.area,l.city)&&typeof districtCities288!=='undefined'&&districtCities288[l.city]){
    const h=s.housing,mine=h&&['parents','host'].includes(h.mode)&&h.occupant===p?.id&&h.city===l.city&&areaOk288(h.area,l.city);
    l.area=mine?h.area:npcArea288(p,l.city)||l.area;
   }
  }catch(e){console.error(e);}
  return r;
 };
}
ensureHome=function(...args){
 const out=districtsBase288.ensureHome.apply(this,args);
 try{normalizeHome288();}catch(e){console.error(e);}
 return out;
};

// Район дома героя (или того, у кого он живёт); прежний «центр»/«пригород», которого ещё не перевели, — по зерну.
function homeArea288(){
 const h=s?.housing;if(!h)return null;
 const city=h.city||(typeof residenceCity==='function'?residenceCity():null);
 if(areaOk288(h.area,city))return area288(h.area);
 const id=city&&pickArea288(city,h.area==='center'?'center':'suburb','legacy|'+seed288());
 return id?area288(id):null;
}

// ---------- цена ----------

if(districtsBase288.housingQuote97){
 housingQuote97=function(country,city,area,areaM2,quality,...rest){
  const a=area288(area);
  if(!a||a.city!==city)return districtsBase288.housingQuote97.call(this,country,city,area,areaM2,quality,...rest);
  // База — прежняя формула с множителем центра (1,12); множитель района — относительный, к средней цене города.
  const r=districtsBase288.housingQuote97.call(this,country,city,'center',areaM2,quality,...rest);
  if(!r)return r;
  const k=a.price/1.12;
  return {purchase:roundHouse41(r.purchase*k,100),rent:roundHouse41(r.rent*k),roomRent:roundHouse41(r.roomRent*k)};
 };
}

// ---------- объявления ----------

// Объявление «центр» / «пригород» получает район того же класса (по зерну и номеру объявления — без случайных чисел).
makeHouse41=function(r,city,area,...rest){
 if((area==='center'||area==='suburb')&&typeof districtCities288!=='undefined'&&districtCities288[city]){
  const next=housingState41().serial+1;
  const id=pickArea288(city,area,'lst|'+seed288()+'|'+next);
  if(id)area=id;
 }
 return districtsBase288.makeHouse41.call(this,r,city,area,...rest);
};
// Сколько объявлений в городках и деревнях добавить к рынку города (сверх 275.25).
const placeOffers288={flat:{t:2,v:0},house:{t:1,v:1},room:{t:1,v:0}};
function placeListings288(operation,kind,city){
 const out=[],pool=housePool41(s.country,kind,'suburb');if(!pool.length)return out;
 const need=typeof household27525==='function'?household27525().need:1;
 for(const a of cityPlaces288(city)){
  const n=placeOffers288[kind]?.[a.kind==='village'?'v':'t']||0;
  for(let i=0;i<n;i++){
   const key='plc|'+seed288()+'|'+s.clock.ticks+'|'+a.id+'|'+kind+'|'+operation+'|'+i;
   const r=pool[Math.floor(hash288(key+'|r')*pool.length)%pool.length];
   const tier=hash288(key+'|t')<.55?'low':'high';
   let opt=null;
   if(kind!=='room'){const k=Math.max(r.rooms[0],Math.min(r.rooms[1],need+(i%2)));opt={size:typeof sizeFor27525==='function'?sizeFor27525(r,k):.5};}
   out.push(districtsBase288.makeHouse41.call(this,r,city,a.id,tier,kind,operation,opt));
  }
 }
 return out;
}
market41=function(operation,kind,city,...rest){
 const m=districtsBase288.market41.call(this,operation,kind,city,...rest);
 try{
  if(m&&m.v27525&&!m.v288&&m.created===s.clock.ticks&&Array.isArray(m.listings)){
   m.v288=1;
   const add=typeof calm282==='function'?calm282(()=>placeListings288(operation,kind,m.city)):placeListings288(operation,kind,m.city);
   m.listings.push(...add);
  }
 }catch(e){console.error(e);}
 return m;
};

// ---------- описание района словами ----------

// Без ярлыка «опасный район»: спокойно / шумно / случаются кражи. «Смешанность» — отдельной фразой и только там, где
// краж не пишем (чтобы её не читали как причину).
function areaWords288(a){
 if(!a)return [];
 const w=[];
 if(a.noise>=areaFx288Table.noisy)w.push('шумно');else if(a.noise<=30)w.push('тихо');
 if(a.crime>=45)w.push('случаются кражи');else if(a.crime<=20&&a.noise<areaFx288Table.noisy)w.push('спокойно');
 if(a.green>=65)w.push('много зелени');else if(a.green<=20)w.push('мало зелени');
 if(a.clean<=35)w.push('не очень чисто');
 if(a.tourists>=75)w.push('много туристов');
 if(a.beauty>=80)w.push('красиво');
 if(a.mixed>=72&&a.crime<45)w.push('слышно много языков, кухни со всего света');
 return w;
}
function kmText288(km){return Math.round(km)+' км';}
// «Йордан — исторический центр: шумно, много туристов» / «Медемблик — городок в 50 км от Амстердама: тихо».
function areaLine288(a){
 if(!a)return '';
 const w=areaWords288(a).slice(0,3);
 const what=a.kind==='district'?a.typeName:(a.kind==='village'?'деревня':'городок')+' в '+kmText288(a.km)+' от города';
 return a.name+' — '+what+(w.length?': '+w.join(', '):'');
}
// Что рядом и как ехать (городок и деревня).
function placeNear288(a){
 if(!a||a.kind==='district')return '';
 const far=(km,what,own)=>km>0?what+' — '+kmText288(km):own;
 return [far(a.uni,'вуз','есть свой вуз'),far(a.hosp,'больница','есть своя больница'),far(a.theatre,'театр','есть свой театр'),
  a.car>=3?'машина почти обязательна':a.car===2?'с машиной удобнее':'',a.kind==='village'?(a.bus?'в школу — на автобусе':'школа в соседнем посёлке'):''].filter(Boolean).join(', ');
}

// ---------- последствия: одна функция ----------

function crimeMul288(crime){const [a,b,lo,hi]=areaFx288Table.crime;return Math.max(lo,Math.min(hi,a+crime*b));}
// Всё, что даёт район: настроение раз в квартал (шумно — хуже спится), форма или здоровье в месяц; кражи — множитель.
// Усталость район не трогает: её, отдых и границу отдыха считает неделя 276 (fatigueFloor276) — прибавка района ломала
// эту границу и восстановление в поездке. «Сон» — в настроении: шум −1 раз в квартал, через два года — раз в полгода.
function areaFx288(a=homeArea288(),since=0){
 const T=areaFx288Table;
 if(!a)return {area:null,sleep:0,mood:0,fit:0,health:0,theft:1};
 const sleep=a.noise>=T.noisy?1:0;
 const habit=sleep>0&&since>=24; // к шуму привыкают
 let mood=((a.beauty>=T.nice||a.green>=65)?1:0)-(a.noise>=T.noisy?1:0)-(a.clean<=T.dirty?1:0);
 mood=Math.max(-1,Math.min(1,mood));
 const env=(a.green+a.clean)/2;
 return {area:a,sleep,habit,mood,fit:env>=T.healthy?T.fit:0,health:env<=T.unhealthy?T.ill:0,theft:crimeMul288(a.crime),env};
}
function districtState288(){return s.districts288??={t:-1,area:null,since:0};}
function areaMonth288(){
 if(!s||s.dead||!s.clock)return;
 const st=districtState288(),t=s.clock.ticks;
 if(st.t===t)return;st.t=t;
 const a=homeArea288();if(!a)return;
 if(st.area!==a.id){st.area=a.id;st.since=t;}
 const fx=areaFx288(a,t-st.since);
 const every=fx.mood<0&&fx.habit?6:3;
 if(fx.mood&&t%every===1&&!(fx.mood<0&&s.mood<=areaFx288Table.moodFloor))s.mood=clamp(s.mood+fx.mood);
 if(fx.fit&&typeof addFitness259==='function')addFitness259(fx.fit);
 if(fx.health&&Number.isFinite(s.health)&&s.health>30)s.health=Math.max(30,s.health+fx.health);
}
autonomousMonth=function(...args){
 const out=districtsBase288.autonomousMonth.apply(this,args);
 try{areaMonth288();}catch(e){console.error(e);}
 return out;
};

// Кражи: выбор происшествия (pickIncident112) и его шанс в месяц (incidents56) — по криминалу района.
theftFactor112=function(country,city,...rest){
 const base=districtsBase288.theftFactor112.call(this,country,city,...rest);
 const here=(country===undefined||country===s?.country)&&(city===undefined||city===(typeof residenceCity==='function'?residenceCity():city));
 return here?base*areaFx288().theft:base;
};
function incidentRate288(){try{return s&&!s.dead?areaFx288().theft:1;}catch(e){return 1;}}

// ---------- дорога ----------

function areaRoad288(id){if(id==='center')return 0;if(id==='suburb')return 12;const a=area288(id);return a&&a.kind==='district'?a.road:12;}
// Сколько минут в одну сторону от дома до работы в одном городе (без вида транспорта — его добавляет transportRoute56).
// Место работы почти всегда прежнее — «центр» или «пригород» (вакансии, workplace): к ним дорога — как раньше (20 мин
// в своём классе районов, 55 — через весь город), с поправкой района: в своём классе 20–30 (студенческий 25, дальняя
// окраина 30), через весь город 55–63 (спальный и у промзоны 55, престижный 57, исторический центр 60, дальняя
// окраина 63). Работа «рядом с домом» (area = район дома) — 20 мин, как раньше; в своём городке — 10. Из городка и
// деревни — по км.
function cityRoad288(work,home,city){
 if(work===home)return isPlace288(home)?10:20; // работа в своём районе — как раньше в своём «районе» (20), в своём городке — 10
 const H=area288(home),W=area288(work);
 const out=a=>a&&a.kind!=='district'?a:null,ph=out(H),pw=out(W);
 const big=bigBonus288(city);
 if(ph||pw){
  // По проверке 288: множитель большого города — и к городской части дороги из городка (16 мин + район в городе).
  const p=ph||pw,other=ph?work:home;
  const inner=out(area288(other))?16+out(area288(other)).km*1.1:(16+areaRoad288(other))*big;
  return Math.round((out(area288(other))?16:0)+inner+p.km*1.1+(p.kind==='village'?8:4));
 }
 if(work==='center'||work==='suburb'){
  const d=areaRoad288(home),cls=coarse288(home);
  if(work===cls)return Math.round((20+(cls==='center'?d:Math.abs(d-12)))*big);
  return Math.round((55+(cls==='center'?(12-d)*.4:Math.max(0,d-12)*.8))*big); // не меньше прежних 55
 }
 return Math.round((16+areaRoad288(home)+areaRoad288(work))*big);
}
// Машина из городка: почти обязательна, а её нет — дольше; есть — немного быстрее.
function placeCar288(id){
 const a=area288(id);if(!a||a.kind==='district')return 1;
 let car=false;try{car=!!s.transport56&&typeof selectedVehicle56==='function'&&selectedVehicle56()?.kind==='car';}catch(e){car=false;}
 return car?.85:a.car>=3?areaFx288Table.carNeed:1;
}
vehicleBase56.commuteFor16=function(v,...rest){
 const old=districtsBase288.commuteFor16.call(this,v,...rest);
 try{
  if(!v||v.format==='remote'||v.country!==s.country||v.city!==residenceCity())return old;
  const home=s.housing?.area,work=v.area;
  if(!area288(home)&&!area288(work))return old;
  const raw=cityRoad288(work,home,v.city)*(isPlace288(home)?placeCar288(home):isPlace288(work)?placeCar288(work):1);
  return v.format==='hybrid'?Math.round(raw*.4):Math.round(raw);
 }catch(e){console.error(e);return old;}
};
// Дорога до работы при другом адресе — той же функцией, по которой считает неделя (на время расчёта — другой район).
function roadFrom288(area){
 if(!s?.job)return 0;
 const h=s.housing,keep=h.area,l=h.listing41,lk=l?.area;
 try{h.area=area;if(l&&lk===keep)l.area=area;const w=s.job.workplace||{};return commuteFor16({...s.job,country:w.country??s.country,city:w.city??residenceCity(),area:w.area??keep});}
 catch(e){return 0;}
 finally{h.area=keep;if(l)l.area=lk;}
}

// Школа и вуз из городка или деревни: часы дороги в неделю.
function schoolBus288(a=homeArea288()){if(!a||a.kind!=='village')return 0;return a.bus?3:4;}
function uniRoad288(a=homeArea288()){if(!a||a.kind==='district'||!(a.uni>0))return 0;return Math.round((10+a.uni*1.1)*placeCar288(a.id)*10/60*10)/10;}
function studyRoad288(){
 if(!s||s.dead)return 0;
 const a=homeArea288();if(!a||a.kind==='district')return 0;
 const t=typeof path16==='function'?path16().study:null;
 const p=t&&t.status!=='paused'&&!t.blocked&&typeof prog16==='function'?prog16(t.program):null;
 if(p&&(p.country===undefined||p.country===s.country)&&(!p.city||p.city===residenceCity())){
  if(p.level==='school')return schoolBus288(a);
  return Math.round(uniRoad288(a)*(t.partTime276?.3:1)*10)/10;
 }
 if(!p&&!s.study&&s.age>=6&&s.age<18)return schoolBus288(a);
 return 0;
}
schedule23=function(...args){
 const q=districtsBase288.schedule23.apply(this,args);
 try{const r=studyRoad288();if(r>0&&q&&q.study>0){q.study+=r;q.total+=r;q.road288=r;}}catch(e){console.error(e);}
 return q;
};
if(districtsBase288.childWeek27526){
 childWeek27526=function(p,opt={},...rest){
  let extra=0;
  try{if(p&&typeof childLocal55==='function'&&childLocal55(p)&&p.age>=6)extra=schoolBus288();}catch(e){extra=0;}
  if(!extra)return districtsBase288.childWeek27526.call(this,p,opt,...rest);
  const W=week27526,keep=W.road;
  W.road=keep.map((v,i)=>v>0?v+extra:v);
  try{return districtsBase288.childWeek27526.call(this,p,opt,...rest);}finally{W.road=keep;}
 };
}

// «Рядом с домом» для места работы (по проверке 288): то же место — да; прежние «центр»/«пригород» работы рядом с
// районом города — если класс района тот же (дорога 20–30 мин, как раньше «в своём районе»); из городка и деревни —
// только работа в самом месте.
function nearHome288(work,home){
 if(!work||!home)return false;
 if(work===home)return true;
 const a=area288(home);
 if(a&&a.kind==='district'&&(work==='center'||work==='suburb'))return work===a.coarse;
 return false;
}
// Работа рядом: в городке или деревне — только часть вакансий «рядом с домом», остальные — в городе (формат — «другой
// конец города», не «рядом с домом» при часе дороги). «Другой конец города» у жителя района — противоположный класс
// (trajectory16 сравнивал район с 'center' и давал жителю любого района 'center' — 20 мин вместо 55).
function jobKey288(v){return String(v?.id||'').replace(/-fte[\d.]+$/,'');}
makeVacancies16=function(...args){
 const out=districtsBase288.makeVacancies16.apply(this,args);
 try{
  const a=homeArea288(),home=s.housing?.area;
  if(a)for(const v of path16().vacancies||[]){
   if(v.country!==s.country||v.city!==residenceCity())continue;
   if(v.format==='far'&&v.far288===undefined&&a.kind==='district'&&home===a.id){v.far288=1;v.area=a.coarse==='center'?'suburb':'center';continue;}
   if(a.kind==='district'||v.format!=='near'||v.area!==home||v.local288!==undefined)continue;
   v.local288=hash288('job|'+jobKey288(v))<(placeJobs288[a.kind==='village'?'v':'t']);
   if(!v.local288){v.area='center';v.format='far';}
  }
 }catch(e){console.error(e);}
 return out;
};
// «Искать работу ближе к дому» из городка или деревни: работы рядом мало — шанс предложения за серию × доля работ в
// самом месте (бросок тот же, случайных чисел не больше).
if(districtsBase288.jobChance){
 jobChance=function(near=false,...rest){
  const p=districtsBase288.jobChance.call(this,near,...rest);
  try{if(near){const a=homeArea288();if(a&&a.kind!=='district')return p*placeJobs288[a.kind==='village'?'v':'t'];}}catch(e){}
  return p;
 };
}
// Формат текущей работы: «рядом с домом» — по nearHome288; из городка или деревни в город — «в городе».
if(districtsBase288.jobFormatNow270){
 jobFormatNow270=function(j,...rest){
  const r=districtsBase288.jobFormatNow270.call(this,j,...rest);
  try{
   const w=j?.workplace,home=s.housing?.area;
   if(!w||!w.area||!home||j.format==='remote'||j.format==='hybrid'||(w.country&&w.country!==s.country)||w.city!==residenceCity())return r;
   if(!area288(home)&&!area288(w.area))return r;
   if(nearHome288(w.area,home))return jobFormats270.near;
   return isPlace288(home)?'Офис · в городе':jobFormats270.far;
  }catch(e){return r;}
 };
}
// Дорога до работы из предложения (jobComparison в relationships.js) — та же функция, что считает неделя.
function districts288Road(j){const w=j?.workplace||{};return commuteFor16({...j,country:w.country??s.country,city:w.city??residenceCity(),area:w.area??'center'});}
// Дорога словами для мыслей 277.1: «почти час», «больше часа», «полтора часа»…
function roadWords288(m){
 m=Math.round(Number(m)||0);
 if(m>=180)return 'три часа';
 if(m>=150)return 'два с половиной часа';
 if(m>=120)return 'два часа';
 if(m>=100)return 'почти два часа';
 if(m>=80)return 'полтора часа';
 if(m>60)return 'больше часа';
 if(m===60)return 'целый час';
 if(m>=50)return 'почти час';
 const n=m%100,d=m%10,w=n>=11&&n<=14?'минут':d===1?'минуту':d>=2&&d<=4?'минуты':'минут';
 return m+' '+w;
}

// ---------- предпочтения 277.2 и климат ----------

if(districtsBase288.homeNow2772){
 homeNow2772=function(...args){
  const r=districtsBase288.homeNow2772.apply(this,args);
  try{if(r){const a=area288(s.housing?.area);if(a){r.area=a.coarse;if(a.kind!=='district')r.city='small';}}}catch(e){}
  return r;
 };
}
function cityGeo288(city){const g=typeof districtCities288!=='undefined'&&districtCities288[city]?.[1];return g?{sea:g[0],mountains:g[1],river:!!g[2],koppen:g[3],climate:g[4],jan:g[5],jul:g[6]}:null;}
// Климат — по городу (cityGeo), нет города в таблице — по стране (climateCountry2772).
function climateOf288(cc,city){
 const g=city&&cityGeo288(city);
 if(g&&districtCities288[city][0]===cc)return g.climate;
 return typeof climateCountry2772!=='undefined'?climateCountry2772[cc]:null;
}

// ---------- мысли 277.1 ----------

// Чем не нравится район (thoughts2771 candidates, источник 'district'): null — не жалуемся.
function districtThought288(road,kids,stay){
 const a=homeArea288();if(!a)return undefined;
 const far=road>=55;
 let kind=null;
 if(far)kind=a.kind==='district'?'districtRoad':'districtFar';
 else if(kids&&a.green<35)kind='districtKids';
 else if(stay>=24&&s.mood<50){
  if(a.noise>=areaFx288Table.noisy)kind='districtNoise';
  else if(a.crime>=45)kind='districtTheft';
  else if(a.clean<=areaFx288Table.dirty||a.beauty<=25)kind='district';
 }
 return kind?{kind,area:'other288'}:null;
}

// ---------- окно объявлений (275.25): фильтр «Район» ----------

const areaGroups288={any:'Город и окрестности',city288:'Только город',center:'Центральные районы',suburb:'Спальные районы и пригороды',away288:'Городки и деревни рядом',other288:'Кроме вашего района'};
function areaIn288(area,want){
 if(want==='any'||want===area)return true;
 const a=area288(area);
 if(want==='city288')return !a||a.kind==='district';
 if(want==='away288')return !!a&&a.kind!=='district';
 if(want==='center')return coarse288(area)==='center';
 if(want==='suburb')return coarse288(area)==='suburb';
 if(want==='other288')return area!==s?.housing?.area;
 return false;
}
function areaOptions288(city){
 const here=s?.housing?.city===city&&area288(s.housing.area);
 const out=[['any',areaGroups288.any],['city288',areaGroups288.city288],['center',areaGroups288.center],['suburb',areaGroups288.suburb]];
 const places=cityPlaces288(city);
 if(places.length)out.push(['away288',areaGroups288.away288]);
 if(here)out.push(['other288',areaGroups288.other288]);
 for(const a of cityAreas288(city))out.push([a.id,a.name+' · '+a.typeName]);
 for(const a of places)out.push([a.id,a.name+' · '+(a.kind==='village'?'деревня':'городок')+', '+kmText288(a.km)]);
 return out;
}
function areaName288(want){return areaGroups288[want]||districts[want]?.name||'';}
if(districtsBase288.defaults27525){
 defaults27525=function(op,city,...rest){
  const v=districtsBase288.defaults27525.call(this,op,city,...rest);
  try{
   // По умолчанию — только город, если вы живёте в городе; из городка — всё вместе. Вкус 277.2 («в центре», «в пригороде»)
   // остаётся как выбрал prefs2772; «город поменьше» — городки и деревни рядом.
   if(v&&v.area==='any'){
    const here=s.housing?.city===city&&isPlace288(s.housing.area);
    let small=false;try{small=s.age>=18&&typeof traitsOn2772==='function'&&traitsOn2772()&&prefs2772(s)?.home?.city==='small';}catch(e){small=false;}
    v.area=here?'any':small&&cityPlaces288(city).length?'away288':'city288';
    // Вкус «где угодно» (и по типу, и по району) — не вкус: мягкого отката с подсказкой «по вашему вкусу мало» нет
    // (по проверке 288). «Город поменьше» — вкус: при малой выдаче откатится ко всем объявлениям, как другие вкусы.
    if(small&&v.area==='away288')v.pref2772={type:v.type,area:'away288'};
    else if(v.pref2772&&v.pref2772.area==='any'){if(v.pref2772.type==='any')v.pref2772=null;else v.pref2772.area=v.area;}
   }
  }catch(e){console.error(e);}
  return v;
 };
}
if(typeof housingFilter27525==='function'){
 const base=housingFilter27525;
 // Другой город: район прежнего города к нему не подходит — снова «Только город».
 housingFilter27525=function(key,value,...rest){
  try{if(key==='city'&&typeof view27525!=='undefined'&&view27525&&area288(view27525.area)&&area288(view27525.area).city!==value)view27525.area='city288';}catch(e){}
  return base.call(this,key,value,...rest);
 };
}
if(districtsBase288.offerHint27525){
 offerHint27525=function(q,ctx,mark,...rest){
  let h=districtsBase288.offerHint27525.call(this,q,ctx,mark,...rest);
  try{
   const a=area288(q?.area);
   if(a&&typeof h==='string'){
    const w=areaWords288(a).slice(0,3);
    let line=a.kind==='district'?a.typeName+(w.length?': '+w.join(', '):''):(a.kind==='village'?'деревня':'городок')+' в '+kmText288(a.km)+(w.length?': '+w.join(', '):'')+(a.car>=3?'; без машины трудно':'');
    if(s.job&&q.city===residenceCity()&&(s.job.workplace?.city??residenceCity())===q.city&&s.job.format!=='remote'){const m=roadFrom288(q.area);if(m>0)line+='; до работы '+m+' мин';}
    const parts=h.split('\n');parts.splice(1,0,line[0].toUpperCase()+line.slice(1));h=parts.join('\n');
   }
  }catch(e){console.error(e);}
  return h;
 };
}

// ---------- карточки 273: «Жильё и дорога» и объявление ----------

function areaCard288(card,area,road){
 const a=area288(area);if(!a||!card)return card;
 const row={label:a.kind==='district'?'Район':'Где',value:areaLine288(a)};
 const i=Math.max(0,card.rows.findIndex(r=>r.label==='Сейчас'||r.label==='В месяц'||r.label==='Цена'));
 card.rows.splice(card.rows[i]?.label==='Сейчас'?i+1:i,0,row);
 const more=[];
 if(a.kind!=='district'){
  more.push({title:'Рядом',text:placeNear288(a)[0].toUpperCase()+placeNear288(a).slice(1)+'.'});
  more.push({title:'Работа',text:'Рядом работы немного'+(a.work.includes('com')?': многие ездят в город':'')+'. Из вакансий «рядом с домом» '+(a.kind==='village'?'в самой деревне':'в самом городке')+' — только часть, остальные — в городе.'});
 }else{
  const all=areaWords288(a);
  if(all.length)more.push({title:'Район',text:a.name+': '+all.join(', ')+'.'});
 }
 if(road>0)more.push({title:'Дорога',text:'До работы '+road+' мин в одну сторону.'});
 card.more=[...more,...(card.more||[])];
 return card;
}
if(districtsBase288.housingBuild2734){
 housingBuild2734=function(ctx,...rest){
  const card=districtsBase288.housingBuild2734.call(this,ctx,...rest);
  try{if(s.housing?.mode!=='unstable42')areaCard288(card,s.housing?.area,0);}catch(e){console.error(e);}
  return card;
 };
}
if(districtsBase288.offerBuild2734){
 offerBuild2734=function(q,ctx,...rest){
  const card=districtsBase288.offerBuild2734.call(this,q,ctx,...rest);
  try{
   const job=s.job&&q.city===residenceCity()&&(s.job.workplace?.city??residenceCity())===q.city&&s.job.format!=='remote';
   areaCard288(card,q.area,job?roadFrom288(q.area):0);
  }catch(e){console.error(e);}
  return card;
 };
}

// ---------- «Важное» (275.18): переезд за город и в город ----------

if(districtsBase288.areaName27518){
 // Название района — как есть («Йордан»), прежние «центр» и «пригород» — строчными, как раньше.
 areaName27518=function(a){const x=area288(a);return x?x.name:districtsBase288.areaName27518(a);};
}
if(districtsBase288.classify27518){
 classify27518=function(o,n,...rest){
  const r=districtsBase288.classify27518.call(this,o,n,...rest);
  try{
   if(r&&o&&n&&o.country===n.country&&o.city===n.city&&o.area!==n.area&&['area','flat','own','own2','rent','found'].includes(r.key)){
    const po=isPlace288(o.area),pn=isPlace288(n.area);
    if(pn&&!po){r.key='away288';r.title=r.title==='Переехали вместе'?'Переехали за город вместе':'Переезд за город';}
    else if(po&&!pn){r.key='town288';r.title=r.title==='Переехали вместе'?'Переехали в город вместе':'Переезд в город';}
    else if(po&&pn){r.key='place288';r.title='Переезд в другой городок';if(area288(n.area)?.kind==='village')r.title='Переезд в другую деревню';}
   }
  }catch(e){console.error(e);}
  return r;
 };
}

// ---------- продолжение жизни 274 ----------

if(districtsBase288.finishTransform274){
 // Район — у дома: своё жильё несёт его в property.area (continue274); живущий у родителя — район дома родителя.
 finishTransform274=function(F,O,...rest){
  const out=districtsBase288.finishTransform274.call(this,F,O,...rest);
  try{
   // По проверке 288: живущий у родителя (или у того, кто взял заботу) — в районе его дома. Район умершего — только если
   // этот человек жил с умершим в одном доме (партнёр вместе, умерший жил у него).
   const h=F?.housing,h0=O?.housing;
   if(h&&h0&&['parents','host'].includes(h.mode)&&h.occupant&&!areaOk288(h.area,h.city)){
    const prev=s;s=F;
    try{
     const host=typeof living==='function'?living(h.occupant):null;
     const old=(O.people||[]).find(p=>p&&p.id===h.occupant);
     const together=!!old&&(old.cohabit||h0.occupant===old.id)&&h0.city===h.city&&areaOk288(h0.area,h.city);
     const id=together?h0.area:host?npcArea288(host,h.city):null;
     if(id&&areaOk288(id,h.city))h.area=id;
    }finally{s=prev;}
   }
  }catch(e){console.error(e);}
  return out;
 };
}

// ---------- переезд: дорога в неделе и партнёр (по проверке 288) ----------

// Сколько часов в неделю прибавит переезд по адресу area в вашем городе: неделя (schedule23 — работа, учёба и их дорога)
// на время расчёта — с другим районом. Отрицательное — станет меньше.
function moveHours288(area){
 const h=s?.housing;if(!h||typeof schedule23!=='function')return 0;
 const keep=h.area,l=h.listing41,lk=l?.area;
 let now=0;
 try{now=schedule23().total;h.area=area;if(l&&lk===keep)l.area=area;return schedule23().total-now;}
 catch(e){return 0;}
 finally{h.area=keep;if(l)l.area=lk;}
}
// Переезд в городок или деревню по вашему решению — как новое обязательство: если дорога не помещается в неделю, окно
// «Неделя не сходится» (time276 gate276). Город не меняется, поэтому другие пути переезда здесь ни при чём.
function moveGate288(q,go,back){
 try{
  if(!q||typeof gate276!=='function'||q.country!==s.country||q.city!==residenceCity()||!isPlace288(q.area))return go();
  const add=moveHours288(q.area);
  if(!(add>=.5))return go();
  const a=area288(q.area);
  if(!gate276({label:'Дорога · '+a.name,hours:Math.round(add*10)/10,area:'work',go,back}))return false;
 }catch(e){console.error(e);}
 return go();
}
// Партнёр, с которым вы живёте, при аренде в своём городе переезжает с вами (как покупка 275.10 и «Переехать сюда»
// 275.12): leaveHome снимал «живёте вместе», и запись «Живёте раздельно» шла после каждой смены квартиры.
let rentMate288=null;
function rentMate288Of(q){
 if(!q||!s||s.dead||s.age<18||q.country!==s.country||q.city!==residenceCity()||typeof partnerHere2759!=='function')return null;
 const p=typeof currentPartner==='function'?currentPartner():null;
 return p?partnerHere2759(p.id)||null:null;
}
function rentTogether288(mate,run){
 if(!mate)return run();
 const go=()=>{
  const r=run();
  try{
   if(r&&mate.alive){
    mate.cohabit=true;mate.separateHome61=false;mate.city18=residenceCity();
    const z=typeof family54==='function'?family54():null,ag=z?.agreements?.[mate.id];
    if(ag){ag.country=s.country;ag.city=residenceCity();}else if(z&&typeof householdDefault54==='function')z.agreements[mate.id]=householdDefault54(mate);
   }
  }catch(e){console.error(e);}
  return r;
 };
 // familyWithMove270 снаружи: «Живёте раздельно» он пишет после хода — когда «живёте вместе» уже возвращено.
 return typeof familyWithMove270==='function'?familyWithMove270(go):go();
}
rentHouse41=function(q,...rest){
 const run=()=>rentTogether288(rentMate288Of(q),()=>districtsBase288.rentHouse41.call(this,q,...rest));
 return moveGate288(q,run,()=>{if(typeof housingOfferDetails41==='function')housingOfferDetails41(q);});
};
if(districtsBase288.queueCashBuy2759){
 queueCashBuy2759=function(q,live,...rest){
  const run=()=>districtsBase288.queueCashBuy2759.call(this,q,live,...rest);
  return live?moveGate288(q,run,()=>{if(typeof housingOfferDetails41==='function')housingOfferDetails41(q);}):run();
 };
}
if(districtsBase288.mortgageBuy43){
 mortgageBuy43=function(q,down,years,live,...rest){
  const run=()=>districtsBase288.mortgageBuy43.call(this,q,down,years,live,...rest);
  return live?moveGate288(q,run,()=>{if(typeof housingOfferDetails41==='function')housingOfferDetails41(q);}):run();
 };
}
// Окно объявления аренды: «Переезжаете вдвоём: имя.» вместо «… остаётся по прежнему адресу» (familyMoveParts270).
if(typeof familyMoveLabels270!=='undefined'&&typeof familyMoveParts270==='function'&&districtsBase288.housingOfferDetails41){
 const k0=familyMoveLabels270['Снять и переехать'];
 familyMoveLabels270['Снять и переехать']=()=>rentMate288?rentMate288.id:(typeof k0==='function'?k0():k0);
 const parts0=familyMoveParts270;
 familyMoveParts270=function(kind='',...rest){
  const parts=parts0.call(this,kind,...rest);
  if(rentMate288&&kind===rentMate288.id&&!parts.some(x=>/^Переезжаете вдвоём/.test(x)))parts.unshift('Переезжаете вдвоём: '+rentMate288.name+'.');
  return parts;
 };
 housingOfferDetails41=function(q,...rest){
  const prev=rentMate288;
  rentMate288=q?.operation==='rent'?rentMate288Of(q):null;
  try{return districtsBase288.housingOfferDetails41.call(this,q,...rest);}finally{rentMate288=prev;}
 };
}

// Старое сохранение, открытое сейчас: перевести адрес сразу (без записи — это только название).
if(typeof s!=='undefined'&&s&&s.housing){try{normalizeHome288();}catch(e){console.error(e);}}
