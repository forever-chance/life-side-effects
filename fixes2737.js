'use strict';
/* Сборка 273.7 «Транспорт: окна, машина при переезде, ремонт по классу» (CHANGES-273.txt, раздел 273.7; план backlog-0512,
   пункт 9). Подключается последним перед forks306.js (после fixes27310.js); слова и числа — fixes2737-data.js. Тест —
   tools/verify2737_transport.js (BASE=1 — без файлов). Отрисовка ничего не пишет; случайные числа игры не тратятся.
   1. Окна транспорта — карточки 273: «Транспорт домохозяйства», карточка машины и велосипеда, покупка и каталог, «Продать …?»,
      «нужен ремонт», поломка в дороге, «в другом городе» и «стоит без дела», «Как добираться». Подписи вариантов, их порядок
      и choose(i) прежние; числа — из тех функций, что потом списывают: цена и кредит (vehiclePurchaseMenu56 / buyVehicle56),
      содержание (vehicleCost56 и его части costParts2737: страховка и налог, стоянка, бензин), остаточная стоимость
      (vehicleValue56 и valueAt2737 — та же функция с возрастом, сдвинутым вперёд), ремонт (vehicleRepairQuote56).
   2. Машина при переезде. Раньше при переезде в другой город или страну транспорт оставался на прежнем адресе: «Транспорт
      остался по прежнему адресу» и пункт «Ожидают ответа» — уже после, а плата за стоянку шла дальше. Теперь решение — ДО
      переезда: в окне переезда (rentHouse41, moveHome, enterDorm68, queueMove68 — «Подтвердить переезд») про каждую свою
      машину и каждый велосипед, который не окажется на новом месте, спрашивается: «Перегнать · цена» (по правилам страны
      назначения: пошлина, возраст, переоборудование), «Продать перед переездом · за N», «Оставить у близкого · Имя» (родственник
      в городе транспорта: вы владелец, стоянка не списывается) или «Оставить как есть». Выбор хранится планом
      transport56.plan2737 {dest, items, expires} и исполняется сразу после переезда любым путём (finishMove16,
      relocateWithFamily, completeFamilyMove17, finishReturn29, rentHouse41, moveHome, enterDorm68) в applying2737; пути без
      окна (месяц, очередь команд, семейный переезд) решения не просят — работает прежний пункт «Ожидают ответа», в него добавлен
      вариант «Оставить у близкого».
   3. Ремонт по классу машины: класс — цена такой же новой машины к расходам страны за год (carNewPrice2759), велосипеда — цена
      модели каталога; vehicleRepairQuote56 и эвакуатор умножаются на коэффициент класса (repair2737Cfg).
   В сохранении: transport56.plan2737; у транспорта keeper2737 {id, tick} (родственник держит) — vehicleCost56 не списывает стоянку. */

const B2737={};
for(const k of ['vehicleCard56','transportMenu56','vehiclePurchaseMenu56','vehicleMarket56','sellConfirm27371','repairMenu27371','incidentMenu56',
 'leftOne27371','leftMenu27371','idleMenu27371','commuteMenu27371','trapMenu27371','vehicleRepairQuote56','vehicleCost56','transportMoveQuote56',
 'bringVehicle56','bringOpt27371','transportMonth56','observeTransportMove56','rentHouse41','moveHome','enterDorm68','queueMove68','finishMove16',
 'relocateWithFamily','completeFamilyMove17','finishReturn29','advanceMonth','sellVehicle56','keepLeft27371'])
 B2737[k]=typeof window[k]==='function'?window[k]:null;
const T2737=fixes2737T,card2737on=typeof nextCard273!=='undefined';

// ---------- 0. Помощники ----------
function fill2737(text,o={}){
 let t=String(text??'');
 for(const [k,v] of Object.entries(o))if(v!=null)t=t.split('{'+k+'}').join(String(v));
 return t;
}
function cap2737(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function low2737(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}
function tick2737(){return s?.clock?.ticks??0;}
function on2737(){return !!s&&!s.dead&&!!s.transport56;}
function given2737(p){return typeof given27536==='function'?given27536(p):String(p?.name||'').split(' ')[0];}
// Карточка 273 для первого show() внутри fn: nextCard273 забирает самая внешняя обёртка show (windows273.js).
function cardOn2737(spec,fn){
 if(!card2737on||nextCard273)return fn();
 nextCard273={area:T2737.area,...spec};
 try{return fn();}finally{nextCard273=null;}
}
function labelOf2737(o){return String(o?.label||'').replace(/\s+/g,' ').trim();}
function find2737(opts,label){return (opts||[]).find(o=>o&&labelOf2737(o)===label);}
function findRe2737(opts,re){return (opts||[]).find(o=>o&&re.test(labelOf2737(o)));}
function cash2737(){return typeof expenseAvailable231==='function'?expenseAvailable231():s.cash;}
function whereText2737(v){
 if(vehicleLocal56(v))return T2737.card.whereHere;
 return 'в городе '+v.city+(v.country!==s.country?' ('+(countries[v.country]?.name||'')+')':'');
}
function figure2737(){
 // vehicle-art74 вставляет рисунок сразу после <h2>; карточка унесла бы его в «Все условия» — он идёт под подпись.
 try{
  const d=document.getElementById('modal'),fig=d?.querySelector(':scope > .vehicle-figure74'),box=d?.querySelector('.sub273');
  if(fig&&box)box.prepend(fig);
 }catch(e){console.error(e);}
}

// ---------- 1. Класс машины и ремонт ----------
function ratio2737(v){
 const m=vehicleModel56(v?.model);if(!m)return null;
 if(v.kind==='bike')return m.price;
 const cc=countries[v.priceCountry]?v.priceCountry:v.country;
 let n=0;try{n=carNewPrice2759(m,cc);}catch(e){n=0;}
 const cost=countries[cc]?.cost;
 return n>0&&cost>0?n/cost:(m.price||1);
}
function vehClass2737(v){
 const cfg=repair2737Cfg[v?.kind==='bike'?'bike':'car'],r=ratio2737(v)??1,keys=Object.keys(cfg);
 let key=keys.find(k=>r<cfg[k].upTo)||keys.at(-1);
 // Ряд каталога страны: бюджетная машина — не дороже средней, премиальная — не дешевле дорогой.
 if(v?.kind==='car'){
  const m=vehicleModel56(v.model),cc=countries[v.priceCountry]?v.priceCountry:v.country,role=m?.roles?.[cc];
  if(role===0&&keys.indexOf(key)>keys.indexOf('mid'))key='mid';
  else if(role===3&&keys.indexOf(key)<keys.indexOf('high'))key='high';
 }
 return {key,...cfg[key],ratio:r};
}
function classLabel2737(v){const c=vehClass2737(v);return v?.kind==='bike'?(T2737.classBike[c.key==='exotic'?'high':c.key]||c.label):(T2737.classLabel[c.key==='exotic'?'high':c.key]||c.label);}
function towMul2737(v){try{return v?vehClass2737(v).tow:1;}catch(e){return 1;}}
vehicleRepairQuote56=function(v,...rest){
 const base=B2737.vehicleRepairQuote56.call(this,v,...rest);
 try{return v&&v.model&&vehicleModel56(v.model)?base*vehClass2737(v).mul:base;}catch(e){console.error(e);return base;}
};

// ---------- 2. Содержание: части, стоянка у близкого, цена через время ----------
// Те же формулы, что в vehicleCost56 (vehicles56.js): страховка и налог — доля цены покупки, стоянка — по стране и району.
function parts2737(v){
 const m=vehicleModel56(v.model),local=localAmount16(countries[v.country].cost,v.country),r=mobilityRules56[v.country];
 if(v.kind!=='car')return {ins:local*(m.id.includes('electric')?.004:.0015)/12,park:0};
 const ins=(typeof carPrice98==='function'?(v.paidPrice??v.price)*fxRate86(v.priceCountry||v.country)*.034/12:local*(.025+m.price*.009)/12),
  park=local*r.parking*((typeof coarse288==='function'?coarse288(v.area):v.area)==='center'?1:.35)/12;
 return {ins,park};
}
function keeperOf2737(v){
 const id=v?.keeper2737?.id;if(!id)return null;
 const p=living(id);return p&&p.alive?p:null;
}
vehicleCost56=function(v,...rest){
 const b=B2737.vehicleCost56.call(this,v,...rest);
 try{
  if(v?.keeper2737&&v.kind==='car'&&keeperOf2737(v)){const p=parts2737(v).park;return {fixed:b.fixed-p,variable:b.variable,total:b.total-p};}
 }catch(e){console.error(e);}
 return b;
};
// Цена транспорта через months месяцев: та же vehicleValue56 с возрастом, сдвинутым вперёд (цены и курс — как сейчас).
function valueAt2737(v,months){
 if(!months)return vehicleValue56(v);
 const year=v.year,acquired=v.acquired;
 try{
  if(Number.isFinite(v.year))v.year=v.year-months/12;
  if(Number.isFinite(v.acquired))v.acquired=v.acquired-months;
  return vehicleValue56(v);
 }finally{v.year=year;v.acquired=acquired;}
}
function debt2737(v){const d=vehicleDebt56(v);return d?{d,balance:d.balance*debtRatio(d),pay:d.payment*debtRatio(d)}:null;}

// ---------- 3. Правила ввоза и перевозка ----------
function ageOf2737(v){return typeof vehicleAge2759==='function'?vehicleAge2759(v):Math.max(0,s.year-(v.year||s.year));}
// Что стоит перевезти транспорт v в страну dest (и в её расходах за год): перевозка, пошлина, переоборудование. Суммы — в
// валюте страны, где вы сейчас живёте; после переезда та же сумма считается в новой валюте по курсу (fxRate86).
function importQuote2737(v,destCc,destCity){
 const car=v.kind==='car',same=v.country===destCc,cfg=bring2737Cfg,R=import2737[destCc]||{mode:'free',duty:0,duty2:0,side:'R'},O=import2737[v.country]||{};
 const destCost=(countries[destCc]?.cost||c().cost)*fxRate86(destCc);
 const ship=destCost*(car?(same?cfg.carSame:cfg.carAbroad):(same?cfg.bikeSame:cfg.bikeAbroad));
 let ok=true,why='',duty=0,conv=0;
 if(car&&!same){
  const ally=!!R.union&&O.union===R.union,age=ageOf2737(v),value=vehicleValue56(v);
  if(!ally){
   if(R.mode==='ban'){ok=false;why=fill2737(T2737.move.whyBan,{C:countries[destCc]?.name||''});}
   else if(R.mode==='max'&&age>R.years){ok=false;why=fill2737(T2737.move.whyMax,{C:countries[destCc]?.name||'',Y:R.years});}
   else if(R.mode==='min'&&age<R.years){ok=false;why=fill2737(T2737.move.whyMin,{C:countries[destCc]?.name||'',Y:R.years});}
  }
  duty=(ally?R.duty2:R.duty)*value;
  if((O.side||'R')!==(R.side||'R'))conv=cfg.conv*value;
 }
 return {ok,why,ship,duty,conv,total:ship+duty+conv,same,car};
}
transportMoveQuote56=function(v,...rest){
 try{if(v&&v.model&&s?.transport56&&vehicleModel56(v.model))return importQuote2737(v,s.country).total;}catch(e){console.error(e);}
 return B2737.transportMoveQuote56.call(this,v,...rest);
};
bringVehicle56=function(id,...rest){
 const v=on2737()?vehicle56(id):null;
 if(v&&v.owner==='player'&&v.status==='owned'&&!vehicleLocal56(v)){
  const q=importQuote2737(v,s.country);
  if(!q.ok){toast(cap2737(q.why)+'.');return false;}
  const keeper=v.keeper2737;
  const ok=B2737.bringVehicle56.call(this,id,...rest);
  if(ok&&keeper)delete v.keeper2737;
  if(ok)delete v.left27371;
  return ok;
 }
 return B2737.bringVehicle56.call(this,id,...rest);
};
bringOpt27371=function(v,...rest){
 const o=B2737.bringOpt27371.call(this,v,...rest);
 try{
  const q=importQuote2737(v,s.country);
  if(!q.ok)return {...o,disabled:true,why:cap2737(q.why),hint:''};
  const fee=q.total;
  return {...o,hint:q.same?'':importHint2737(q)};
 }catch(e){console.error(e);return o;}
};
function car2737(v){return v?.kind==='car';}
function importHint2737(q){
 const parts=[];
 if(q.duty>0.5)parts.push(T2737.rules.duty+' '+money(q.duty));
 if(q.conv>0.5)parts.push(T2737.rules.conv+' '+money(q.conv));
 if(q.ship>0.5)parts.push(T2737.rules.ship+' '+money(q.ship));
 return parts.join(' · ');
}

// ---------- 4. Родственник держит машину ----------
function keeperCands2737(v){
 if(!v||v.owner!=='player')return [];
 const h=s.housing||{};
 const list=(s.people||[]).filter(p=>p&&p.alive&&p.id!=='player'&&p.age>=18&&(p.inner?.trust??0)>=40&&p.country===v.country&&!p.cohabit&&h.occupant!==p.id&&
  typeof relative2757==='function'&&relative2757(p));
 const here=[];
 for(const p of list){let city='';try{city=personCity62(p);}catch(e){}if(city===v.city)here.push(p);}
 return here.sort((a,b)=>(b.inner?.trust??0)-(a.inner?.trust??0)).slice(0,3);
}
// «Отец — Богдан Гаврилович» (именительный, как в окнах) и «папы — Богдан Гаврилович» (роль в родительном, имя не склоняется).
function keeperLabel2737(p){
 try{return cap2737(typeof kinLabel2757==='function'?kinLabel2757(p):p.role)+' — '+p.name;}catch(e){return p?.name||'';}
}
function keeperAt2737(p){
 try{return (typeof roleGenitive268==='function'?roleGenitive268(p):'близкого')+' — '+p.name;}catch(e){return p?.name||'';}
}

// ---------- 5. Решение до переезда ----------
let depth2737=0,month2737=0;
function ensurePlan2737(dest){
 const z=transportState56(),key=dest.country+'|'+dest.city;
 if(!z.plan2737||z.plan2737.key!==key||z.plan2737.expires<tick2737())z.plan2737={key,dest:{country:dest.country,city:dest.city},items:{},tick:tick2737(),expires:tick2737()+9};
 return z.plan2737;
}
function planFor2737(dest){
 const p=s?.transport56?.plan2737;
 return p&&p.key===dest.country+'|'+dest.city&&p.expires>=tick2737()?p:null;
}
function eligible2737(){
 return on2737()&&s.age>=16&&!depth2737&&!month2737&&!(typeof executingCommand05!=='undefined'&&executingCommand05);
}
// Что окажется не на месте: свой транспорт, который стоит здесь и не будет стоять там.
function leaving2737(dest){
 if(!on2737())return [];
 return ownedVehicles56().filter(v=>vehicleLocal56(v)&&(v.country!==dest.country||v.city!==dest.city)&&(v.kind==='bike'?s.age>=12:s.age>=16));
}
// Цена шага в валюте, где вы живёте сейчас: перевозка в страну назначения считается по её расходам.
function bringQuote2737(v,dest){return importQuote2737(v,dest.country,dest.city);}
function sellQuote2737(v){
 const price=vehicleValue56(v),d=vehicleDebt56(v),debt=d?d.balance*debtRatio(d):0,short=Math.max(0,s.cash)+price+.001<debt;
 return {price,debt,short,why:short?fill2737(T2737.move.whySellLoan,{D:money(debt)}):''};
}
function choiceText2737(v,item,dest){
 if(!item)return '';
 const T=T2737.move;
 if(item.k==='bring'){return fill2737(T.dBring,{X:money(bringQuote2737(v,dest).total)});}
 if(item.k==='sell')return fill2737(T.dSell,{X:money(vehicleValue56(v))});
 if(item.k==='keeper'){const p=living(item.pid);return fill2737(T.dKeeper,{P:p?keeperAt2737(p):''});}
 return T.dKeep;
}
function chooseFor2737(v,dest,item){const plan=ensurePlan2737(dest);plan.items[v.id]=item;save();}
function moveMenu2737(dest,go){
 const rows=leaving2737(dest);
 if(!rows.length)return go();
 const plan=ensurePlan2737(dest);
 if(rows.length===1)return fateMenu2737(rows[0],{mode:'pre',dest,go,single:true});
 const T=T2737.move,undecided=rows.filter(v=>!plan.items[v.id]);
 const place=dest.city+(dest.country!==s.country?' ('+(countries[dest.country]?.name||'')+')':'');
 const marks=typeof marks27371==='function'?marks27371(rows):new Map();
 const lab=v=>vname27371(v)+(marks.get(v.id)?' · '+marks.get(v.id):'');
 const opts=rows.map(v=>({label:lab(v),hint:plan.items[v.id]?choiceText2737(v,plan.items[v.id],dest):T.needFix,fn:()=>fateMenu2737(v,{mode:'pre',dest,go,single:false})}));
 opts.push({label:T.mainGo,disabled:!!undecided.length,why:undecided.length?T.mainGoWhy:'',fn:()=>{delete plan.items.__asked;save();go();}});
 opts.push({label:T.allKeep,hint:T.allKeepHint,fn:()=>{for(const v of rows)plan.items[v.id]={k:'keep'};save();moveMenu2737(dest,go);}});
 opts.push({label:T.cancel,hint:T.cancelHint,fn:()=>{}});
 const card={kind:'move2737',area:T.area,title:T.titleMany,h2:'hide',sub:fill2737(T.subTo,{W:place}),
  rows:rows.map(v=>({label:lab(v),value:plan.items[v.id]?choiceText2737(v,plan.items[v.id],dest):'',note:''})).filter(r=>r.value),
  need:undecided.map(v=>({text:fill2737(T.needOne,{N:lab(v),O:car2737(v)?'ней':'ним'}),short:T.mainGoWhy,fix:{label:T.needFix,hint:'стоит '+money(vehicleValue56(v)),fn:()=>fateMenu2737(v,{mode:'pre',dest,go,single:false})}})),
  needTitle:'Осталось решить',main:[T.mainGo],side:[T.cancel],settings:[T.allKeep],foot:[T.cancel],text:false};
 return cardOn2737(card,()=>show(T.titleMany,fill2737(T.subTo,{W:place}),opts));
}
// Окно одного транспорта: до переезда (mode 'pre', выбор уходит в план) или после, когда транспорт уже остался (mode 'post').
function fateMenu2737(v,ctx){
 const T=T2737.move,F=T2737,pre=ctx.mode==='pre',dest=pre?ctx.dest:{country:s.country,city:residenceCity()},car=car2737(v),name=vname27371(v);
 const k=vehicleCost56(v),sale=vehicleValue56(v),sq=sellQuote2737(v),bq=bringQuote2737(v,dest),keepers=keeperCands2737(v),debt=debt2737(v);
 const cash=cash2737();
 const bringWhy=!bq.ok?cap2737(bq.why):cash+.001<bq.total&&!pre?fill2737(T.whyCash,{X:money(bq.total-Math.max(0,cash))}):'';
 const place=dest.city+(dest.country!==s.country?' ('+(countries[dest.country]?.name||'')+')':'');
 const act=(item,run)=>()=>{
  if(pre){
   chooseFor2737(v,dest,item);
   if(ctx.single)return ctx.go();
   return moveMenu2737(ctx.dest,ctx.go);
  }
  return run();
 };
 const opts=[];
 // До переезда — «Перегнать · цена»; когда транспорт уже остался, подписи прежние (273.7.1): «Перевезти к себе», «Продать», «Пусть стоит там».
 const bringLabel=pre?(car?T.oBring:T.oBringBike).replace('{X}',money(bq.total)):'Перевезти к себе · '+money(bq.total);
 opts.push({label:bringLabel,hint:bq.same?'':importHint2737(bq),disabled:!!bringWhy,why:bringWhy,
  fn:act({k:'bring'},()=>{if(bringVehicle56(v.id))toast('Перевезли: '+name+' · теперь в городе '+v.city+'.');})});
 opts.push({label:pre?fill2737(T.oSell,{X:money(sale)}):'Продать · '+money(sale),hidden:s.age<18,disabled:sq.short,why:sq.why,hint:debt?fill2737(T.fateSellNote,{D:money(debt.balance)}):'',
  fn:act({k:'sell'},()=>sellConfirm27371(v.id))});
 if(keepers.length){
  for(const p of keepers)opts.push({label:fill2737(T.oKeeper,{N:keeperLabel2737(p)}),hint:T.oKeeperHint,fn:act({k:'keeper',pid:p.id},()=>keepAt2737(v,p))});
 }else opts.push({label:fill2737(T.oKeeper,{N:'нет родственника'}).replace(' · нет родственника',''),disabled:true,why:fill2737(T.whyKeeper,{C:v.city}),fn:()=>{}});
 opts.push({label:pre?T.oKeep:'Пусть стоит там',hint:T.oKeepHint,fn:act({k:'keep'},()=>keepLeft27371([v.id]))});
 if(pre&&!ctx.single)opts.push({label:T.oBack,fn:()=>moveMenu2737(ctx.dest,ctx.go)});
 else if(!pre)opts.push({label:car?'Карточка машины':'Карточка велосипеда',fn:()=>vehicleCard56(v.id)});
 const rows=[{label:T.fateRowWorth,value:money(sale),note:debt?fill2737(T.fateSellNote,{D:money(debt.balance)}):''},
  {label:T.fateRowMonth,value:money(k.total)+'/мес.',note:car?'':''},
  {label:T.fateRowBring,value:bq.ok?money(bq.total):'нельзя',note:bq.ok?(bq.same?T.fateBringSame:fill2737(T.fateBringNote,{D:money(bq.duty),C:money(bq.conv),S:money(bq.ship)})):cap2737(bq.why)},
  {label:T.fateKeeperRow,value:keepers.length?keepers.map(keeperLabel2737).join(', '):fill2737(T.fateKeeperNone,{C:v.city}),note:''}];
 const title=fill2737(T.fateTitle,{N:name,O:car?'машиной':'велосипедом'});
 const card={kind:'fate2737',area:T.area,title:pre?fill2737(T.titleOne,{N:name}):title,h2:'hide',
  sub:pre?fill2737(T.subTo,{W:place}):fill2737(T.fateSub,{W:whereText2737(v),D:place}),
  rows,need:[],more:[{title:F.left.moreTitle,text:F.left.moreText}],main:[/^(Перегнать|Перевезти) · /,/^Перевезти к себе · /,/^Продать/],settings:[/^Оставить у близкого/,T.oKeep,'Пусть стоит там'],foot:[T.oBack,'Карточка машины','Карточка велосипеда'],text:false};
 return cardOn2737(card,()=>show(title,'',opts));
}
function keepAt2737(v,p){
 v.keeper2737={id:p.id,tick:tick2737()};
 v.left27371={place:place27371(s.country,residenceCity()),seq:seq27371(),tick:tick2737()};
 v.history.push({tick:tick2737(),text:'Оставлен у человека: '+p.name});
 log(T2737.move.logTitle,fill2737(T2737.move.logKeeper,{N:vname27371(v),P:keeperAt2737(p)}),'Транспорт',true);
 save();render();return true;
}
// Исполнение решения сразу после переезда: plan.items → перегнать, продать, оставить.
function applyPlan2737(before,rows){
 const z=transportState56(),plan=z.plan2737;
 if(!plan||plan.expires<tick2737())return;
 if(plan.dest.country!==s.country||plan.dest.city!==residenceCity())return;
 const lines=[],T=T2737.move;
 for(const id of rows){
  const v=vehicle56(id),item=plan.items[id];
  if(!item||!v||v.owner!=='player'||v.status!=='owned'||vehicleLocal56(v))continue;
  const name=vname27371(v);
  try{
   if(item.k==='bring'){
    const fee=importQuote2737(v,s.country).total;
    if(bringVehicle56(id))lines.push(fill2737(T.logBring,{N:name,X:money(fee)}));
    else lines.push(fill2737(T.logFail,{N:name,R:cash2737()+.001<fee?'не хватило денег':'ввоз не разрешён'}));
   }else if(item.k==='sell'){
    const price=vehicleValue56(v);
    if(sellVehicle56(id))lines.push(fill2737(T.logSell,{N:name,X:money(price)}));
    else lines.push(fill2737(T.logFail,{N:name,R:'денег не хватило закрыть кредит'}));
   }else if(item.k==='keeper'){
    const p=living(item.pid);
    if(p&&keeperCands2737(v).some(x=>x.id===p.id)){
     v.keeper2737={id:p.id,tick:tick2737()};v.left27371={place:place27371(s.country,residenceCity()),seq:seq27371(),tick:tick2737()};
     v.history.push({tick:tick2737(),text:'Оставлен у человека: '+p.name});
     lines.push(fill2737(T.logKeeper,{N:name,P:keeperAt2737(p)}));
    }else lines.push(fill2737(T.logFail,{N:name,R:'человек уже не может его держать'}));
   }else if(item.k==='keep'){
    v.left27371={place:place27371(s.country,residenceCity()),seq:seq27371(),tick:tick2737()};
    lines.push(fill2737(T.logKeep,{N:name,W:whereText2737(v)}));
   }
  }catch(e){console.error(e);}
 }
 z.plan2737=null;
 if(lines.length)log(T.logTitle,lines.join(' '),'Транспорт',true);
 save();
}
// Оболочка исполняющих переезд функций: что было здесь до, что осталось не на месте после.
function applying2737(run){
 if(!on2737()||depth2737)return run();
 const before={country:s.country,city:residenceCity()},ids=ownedVehicles56().filter(vehicleLocal56).map(v=>v.id);
 depth2737++;let r;
 try{r=run();}finally{depth2737--;}
 try{
  if(s&&!s.dead&&s.transport56&&(s.country!==before.country||residenceCity()!==before.city)){
   if(s.transport56.plan2737){observeTransportMove56();applyPlan2737(before,ids);}
  }
 }catch(e){console.error(e);}
 return r;
}
function gate2737(dest,go){
 if(!dest||!dest.country||!dest.city||!eligible2737())return applying2737(go);
 const rows=leaving2737(dest);
 if(!rows.length)return applying2737(go);
 const plan=planFor2737(dest);
 if(plan&&rows.every(v=>plan.items[v.id]))return applying2737(go);
 moveMenu2737(dest,()=>applying2737(go));
 return false;
}
rentHouse41=function(q,...rest){return gate2737(q?{country:q.country,city:q.city}:null,()=>B2737.rentHouse41.call(this,q,...rest));};
enterDorm68=function(program,...rest){
 let dest=null;try{const p=prog16(program);dest=p?{country:p.country,city:p.city}:null;}catch(e){}
 return gate2737(dest,()=>B2737.enterDorm68.call(this,program,...rest));
};
moveHome=function(mode,city,area,propertyId,personId,...rest){
 let dest=null;
 try{
  if(personId){const p=living(personId);dest=p?{country:p.country,city:personCity62(p)||city}:null;}
  else if(mode==='own'&&propertyId){const pr=s.properties.find(x=>x.id===propertyId);dest=pr?{country:pr.country||s.country,city:pr.city||city}:null;}
  else dest={country:s.country,city:city};
 }catch(e){dest=null;}
 return gate2737(dest,()=>B2737.moveHome.call(this,mode,city,area,propertyId,personId,...rest));
};
queueMove68=function(kind,id,...rest){
 let dest=null;try{const t=moveTarget68(kind,id);dest=t?{country:t.country,city:t.city}:null;}catch(e){}
 return gate2737(dest,()=>B2737.queueMove68.call(this,kind,id,...rest));
};
// Переезд по задаче или семейный — окно уже не спросить: прежний путь и пункт «Ожидают ответа».
for(const name of ['finishMove16','relocateWithFamily','completeFamilyMove17','finishReturn29']){
 if(!B2737[name])continue;
 window[name]=function(...args){return applying2737(()=>B2737[name].apply(this,args));};
}
advanceMonth=function(...args){month2737++;try{return B2737.advanceMonth.apply(this,args);}finally{month2737--;}};
// В плане, который уже сработал или устарел, ничего не держится; сообщение «Транспорт остался…» о решённом не пишется.
observeTransportMove56=function(...args){
 const z=s?.transport56,plan=z&&z.plan2737;
 if(!plan||plan.expires<tick2737()||plan.dest.country!==s.country||plan.dest.city!==residenceCity())return B2737.observeTransportMove56.apply(this,args);
 const keep=log;
 log=function(title,...rest){if(title==='Транспорт остался по прежнему адресу')return;return keep.call(this,title,...rest);};
 try{return B2737.observeTransportMove56.apply(this,args);}finally{log=keep;}
};
// Родственник перестал держать: уехал, умер или больше не живёт в том городе.
transportMonth56=function(...args){
 const out=B2737.transportMonth56.apply(this,args);
 try{
  for(const v of ownedVehicles56()){
   if(!v.keeper2737)continue;
   const p=living(v.keeper2737.id);let here=false;
   try{here=!!p&&p.country===v.country&&personCity62(p)===v.city;}catch(e){}
   if(here)continue;
   const who=p?.name||'Родственник',car=car2737(v);
   delete v.keeper2737;delete v.left27371;
   log(fill2737(T2737.move.keeperOut,{N:given2737(p)||who,T:car?'машину':'велосипед'}),fill2737(T2737.move.keeperOutText,{N:vname27371(v),R:p?'уже не живёт в городе транспорта':'больше не с нами'}),'Транспорт');
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 6. «Своё транспорт в другом городе» и «стоит без дела» ----------
leftOne27371=function(v,...rest){
 if(!on2737()||!mine27371(v))return B2737.leftOne27371.call(this,v,...rest);
 return fateMenu2737(v,{mode:'post'});
};
leftMenu27371=function(...args){
 if(!on2737())return B2737.leftMenu27371.apply(this,args);
 const left=leftRows27371();
 if(!left.length)return toast('Это решение уже не нужно.');
 if(left.length===1)return fateMenu2737(left[0],{mode:'post'});
 const T=T2737.left,cost=left.reduce((n,v)=>n+vehicleCost56(v).total,0),place=v=>vname27371(v)+' · '+v.city,marks=marks27371(left,place);
 const opts=[...left.map(v=>({label:label27371(v,marks,place),hint:money(vehicleCost56(v).total)+'/мес. · стоит '+money(vehicleValue56(v))+' · перевезти — '+money(transportMoveQuote56(v)),fn:()=>fateMenu2737(v,{mode:'post'})})),
  {label:'Пусть всё стоит там',hint:'содержание '+money(cost)+'/мес. продолжит списываться',fn:()=>keepLeft27371(left.map(v=>v.id))}];
 const title=fill2737(T.titleMany,{C:cap2737(count27371(left))});
 const card={kind:'left2737',area:T.area,title,h2:'hide',sub:'Свой транспорт остался там, где вы жили раньше',
  rows:[{label:'Вместе',value:money(cost)+'/мес.',note:'содержание списывается, пока транспорт ваш'}],need:[],
  more:[{title:T.moreTitle,text:T.moreText}],main:[],settings:[/^(?!Пусть всё стоит).+/],foot:['Пусть всё стоит там'],text:false,settingsTitle:'Что решить'};
 return cardOn2737(card,()=>show(title,'Свой транспорт остался там, где вы жили раньше.',opts));
};
idleMenu27371=function(...args){
 if(!on2737())return B2737.idleMenu27371.apply(this,args);
 const rows=idleRows27371();
 if(!rows.length)return toast('Это решение уже не нужно.');
 const now=rows[0].now,cur=current27371(),one=rows.length===1,v0=rows[0].v,marks=marks27371(rows.map(r=>r.v));
 const k=vehicleCost56(v0),best=rows[0];
 const card={kind:'idle2737',area:T2737.area,title:one?vname27371(v0)+' стоит без дела':cap2737(count27371(rows.map(r=>r.v)))+' стоят без дела',h2:'hide',
  sub:'Сейчас на работу — '+modeHow27371(cur)+': '+now.minutes+' мин в одну сторону',
  rows:[...rows.map(({v,o})=>({label:one?'Если ездить '+onIt27371(v):label27371(v,marks),value:o.minutes+' мин вместо '+now.minutes,
   note:hrs27371(o.road)+' вместо '+hrs27371(now.road).replace('≈ ','')+' · в месяц на транспорт '+money(o.money)+' вместо '+money(now.money)})),
   {label:'Содержание',value:money(rows.reduce((n,x)=>n+vehicleCost56(x.v).total,0))+'/мес.',note:'списывается, и когда транспорт стоит'}],
  need:[],main:[/^Ездить/],settings:[/^Продать/],foot:['Оставить как есть','Карточка машины','Карточка велосипеда'],text:false,settingsTitle:'Или'};
 return cardOn2737(card,()=>B2737.idleMenu27371.apply(this,args));
};
trapMenu27371=function(...args){
 if(!on2737())return B2737.trapMenu27371.apply(this,args);
 const tb=table27371(),cur=current27371(),o=tb.out[cur],w=s.job?.workplace;
 if(!o||!w)return commuteMenu27371();
 const card={kind:'trap2737',area:T2737.area,title:'Дорога съедает всю неделю',h2:'hide',
  sub:cap2737(modeName27371(cur))+' · '+o.minutes+' мин в одну сторону',
  status:{text:'свободных часов в неделе: 0',tone:'bad'},
  rows:[{label:'Дорога',value:'≈ '+Math.round(o.road)+' ч/нед.',note:'работа — в городе '+w.city+'; занятия стоят, усталость растёт'},{label:'Сейчас',value:money(o.money)+'/мес.',note:'на транспорт'}],
  need:[],main:[/^Ездить/],settings:[/^(?!Ездить)(?!Все способы).+/],foot:['Все способы дороги'],text:false,settingsTitle:'Другие способы'};
 return cardOn2737(card,()=>B2737.trapMenu27371.apply(this,args));
};
commuteMenu27371=function(...args){
 if(!on2737())return B2737.commuteMenu27371.apply(this,args);
 const tb=table27371(),cur=current27371(),o=tb.out[cur],pub=tb.out.public,counts=pub.minutes>0,w=s.job?.workplace;
 const rows=[];
 if(counts&&w)rows.push({label:'До работы',value:w.city+(w.country!==s.country?' ('+(countries[w.country]?.name||'')+')':''),
  note:w.country!==s.country?'другая страна':w.city!==residenceCity()?'другой город':(typeof nearHome288==='function'?nearHome288(w.area,s.housing.area):w.area===s.housing.area)?'рядом с домом':'другой район'});
 rows.push({label:'Сейчас',value:modeName27371(cur)+(o&&o.minutes>0?' · '+o.minutes+' мин':''),note:o&&o.minutes>0?hrs27371(o.road)+' · '+money(o.money)+'/мес.':''});
 const own=ownedVehicles56();
 if(own.length)rows.push({label:'Свой транспорт',value:money(pub.fixed)+'/мес.',note:'при любом выборе'+(own.some(car27371)?', бензин — только если ездить на машине':'')});
 const card={kind:'commute2737',area:T2737.area,title:'Как добираться',h2:'hide',sub:s.job?'':'Сейчас нет работы — дорога не считается',rows,need:[],main:[],settings:[/^.+$/],foot:[],text:false,settingsTitle:'Способ'};
 return cardOn2737(card,()=>B2737.commuteMenu27371.apply(this,args));
};

// ---------- 7. Карточка своего транспорта ----------
function vehicleBuild2737(v,ctx){
 const C=T2737.card,car=car2737(v),k=vehicleCost56(v),pt=parts2737(v),d=debt2737(v),sale=vehicleValue56(v),usable=vehicleUsable56(v),sel=selectedVehicle56()===v,
  local=vehicleLocal56(v),cls=classLabel2737(v),keeper=keeperOf2737(v),opts=ctx.opts||[];
 const card={rows:[],need:[],more:[],main:[],settings:[],foot:['Все машины и велосипеды','Транспорт'],text:false};
 card.sub=fill2737(C.subHere,{K:cap2737(cls),Y:v.year,W:whereText2737(v)});
 // состояние
 const soon=local&&!broken27371(v)&&v.condition<=soft27371;
 card.rows.push({label:C.rowState,value:cond27371(v)+'/100'+(v.damage?' · '+low27371(v.damage):''),
  note:broken27371(v)?C.stateBroken:soon?fill2737(C.stateSoon,{L:limit27371}):C.stateOk});
 // цена
 card.rows.push({label:C.rowWorth,value:money(sale),note:[fill2737(C.worthNote,{A:money(valueAt2737(v,12)),B:money(valueAt2737(v,36))}),d?fill2737(C.worthDebt,{X:money(Math.max(0,sale-d.balance))}):''].filter(Boolean).join(' · ')});
 // в месяц
 const bits=[];
 if(car){bits.push(fill2737(C.monthIns,{X:money(pt.ins)}));if(!keeper)bits.push(fill2737(C.monthPark,{X:money(k.fixed-pt.ins)}));}
 else bits.push(fill2737(C.monthMaint,{X:money(pt.ins)}));
 if(k.variable>.5)bits.push(fill2737(C.monthFuel,{X:money(k.variable)}));
 if(keeper)bits.push(fill2737(car?C.monthKeeper:C.monthKeeperBike,{P:keeperAt2737(keeper)}));
 card.rows.push({label:C.rowMonth,value:money(k.total),note:bits.join(' · ')+(car&&k.variable<=.5&&!keeper?'':'')});
 if(d)card.rows.push({label:C.rowLoan,value:fill2737(C.loanVal,{X:money(d.balance),P:money(d.pay)}),note:''});
 if(v.damage||v.condition<99){
  const rq=vehicleRepairQuote56(v);
  card.rows.push({label:C.rowRepair,value:money(rq),note:fill2737(car?C.repairNote:C.repairNoteBike,{K:cls})});
 }
 if(sel&&local){const o=option27371(v.id);if(o.minutes>0)card.rows.push({label:C.rowRoad,value:fill2737(C.roadVal,{M:o.minutes}),note:hrs27371(o.road)});}
 if(!local&&keeper)card.rows.push({label:'Где',value:fill2737(C.whereKeeper,{C:v.city,P:keeperAt2737(keeper)}),note:''});
 // что мешает ездить
 const why=unusableWhy27371(v);
 if(local&&why&&!usable){
  const rq=vehicleRepairQuote56(v),cash=cash2737();
  if(broken27371(v)){
   card.need.push({text:'Не ездит: '+(v.damage?low27371(v.damage):'состояние '+cond27371(v)+'/100'),short:'нужен ремонт',
    fix:cash+.001>=rq?{label:'Отремонтировать',hint:money(rq),fn:()=>repair27371(v.id)}:null,when:cash+.001>=rq?'':'не хватает '+money(rq-Math.max(0,cash))});
  }else if(car&&!transportState56().licenses.includes(s.country)&&s.age>=18){
   const fee=c().cost*.035;
   card.need.push({text:C.needLicense,short:'нужен допуск к вождению',fix:cash+.001>=fee&&!transportState56().licenseCourse?{label:C.needLicenseFix,hint:money(fee)+' · 3 месяца',fn:()=>{beginDriving56();vehicleCard56(v.id);}}:null,
    when:transportState56().licenseCourse?'обучение идёт':'нужно '+money(fee)});
  }else card.need.push({text:cap2737(why),short:why});
 }
 // главные действия
 const useO=find2737(opts,'Использовать для регулярных поездок'),bringO=findRe2737(opts,/^Перевезти к себе/),repO=findRe2737(opts,/^Ремонт \/ обслуживание/);
 if(!local&&bringO)card.main=[/^Перевезти к себе/];
 else if(broken27371(v)&&repO)card.main=[/^Ремонт \/ обслуживание/];
 else if(useO&&!sel)card.main=['Использовать для регулярных поездок'];
 else if(repO&&!repO.disabled&&(v.damage||v.condition<60))card.main=[/^Ремонт \/ обслуживание/];
 card.settings=[/^Ремонт \/ обслуживание/,/^Перевезти к себе/,'Продать','Передать близкому'];
 card.more.push({title:car?C.moreCostTitle:C.moreCostTitle,text:fill2737(car?C.moreCost:C.moreCostBike,{A:'машину'})});
 card.more.push({title:C.moreWorthTitle,text:fill2737(C.moreWorth,{A:car?'машина':'велосипед'})});
 return card;
}
// Перевозка по правилам страны: нельзя — серая кнопка с причиной; цена — та же, что спишет bringVehicle56 (подпись прежняя).
function vehOpts2737(v,list){
 return list.map(o=>{
  const l=labelOf2737(o);
  if(/^Перевезти к себе/.test(l)){const q=importQuote2737(v,s.country);if(!q.ok)return {...o,disabled:true,why:cap2737(q.why),hint:''};return {...o,hint:q.same?'':importHint2737(q)};}
  if(l==='Продать'&&o.disabled)return {...o,why:sellQuote2737(v).why};
  if(l==='Передать близкому'&&o.disabled){const d=debt2737(v);return {...o,why:d?fill2737(T2737.card.giveDebt,{D:money(d.balance)}):T2737.card.giveNone};}
  if(/^Ремонт \/ обслуживание/.test(l)&&o.disabled&&!v.damage&&v.condition>=99)return {...o,why:T2737.card.noRepair};
  return o;
 });
}
vehicleCard56=function(id,...rest){
 const v=on2737()?vehicle56(id):null;
 if(!mine27371(v))return B2737.vehicleCard56.call(this,id,...rest);
 const r=cardOn2737({kind:'vehicle2737',title:vname27371(v),h2:'hide',opts:list=>vehOpts2737(v,list),build:ctx=>vehicleBuild2737(v,ctx)},()=>B2737.vehicleCard56.call(this,id,...rest));
 figure2737();
 return r;
};

// ---------- 8. «Транспорт домохозяйства» ----------
function menuBuild2737(ctx){
 const M=T2737.menu,own=ownedVehicles56(),z=transportState56(),cur=current27371(),o=option27371(cur),opts=ctx.opts||[];
 const card={rows:[],need:[],more:[],main:[],settings:[],foot:['Архив транспорта'],text:false,settingsTitle:M.settingsTitle};
 card.sub=s.job&&o.minutes>0?'':'';
 card.rows.push({label:M.rowRoad,value:modeName27371(cur).replace(/^./,x=>x.toUpperCase())+(o.minutes>0?' · '+o.minutes+' мин':''),note:o.minutes>0?hrs27371(o.road)+' · '+money(o.money)+'/мес.':''});
 const cost=own.reduce((n,v)=>n+vehicleCost56(v).total,0);
 card.rows.push({label:M.rowUnits,value:own.length?fill2737(M.unitsVal,{C:count27371(own),M:money(cost)}):M.unitsNone,note:own.length?M.unitsNote:''});
 if(s.age>=18)card.rows.push({label:M.rowLicense,value:z.licenses.includes(s.country)?M.licenseYes:M.licenseNo,note:''});
 if(own.some(car27371)&&!z.licenses.includes(s.country)&&s.age>=18){
  const fee=c().cost*.035,lo=findRe2737(opts,/^Обучение и допуск к вождению/);
  card.need.push({text:M.needLicense,short:M.needLicenseShort,fix:lo&&!lo.disabled?{label:M.fixLicense,hint:money(fee)+' · 3 месяца',fn:()=>{beginDriving56();transportMenu56();}}:null,
   when:lo?.disabled?(z.licenseCourse?'обучение идёт':'нужно '+money(fee)):''});
 }
 card.main=s.age>=18?['Купить автомобиль','Купить велосипед']:['Купить велосипед'];
 // свои единицы — цепочки «Ваш транспорт»: подписи те же, что у вариантов
 const names=[...new Set(own.map(v=>vehicleModel56(v.model).name))];
 card.settings=names;
 return card;
}
// Серые варианты меню — с причиной: «Обучение и допуск к вождению» (допуск есть, обучение идёт, не хватает денег).
function menuOpts2737(list){
 const M=T2737.menu,z=transportState56();
 return list.map(o=>{
  const l=labelOf2737(o);
  if(/^Обучение и допуск к вождению/.test(l)&&o.disabled){
   const fee=c().cost*.035;
   return {...o,why:z.licenses.includes(s.country)?M.courseHave:z.licenseCourse?M.courseGoing:cash2737()+.001<fee?fill2737(M.courseCash,{X:money(fee-Math.max(0,cash2737()))}):''};
  }
  return o;
 });
}
transportMenu56=function(...args){
 if(!on2737())return B2737.transportMenu56.apply(this,args);
 return cardOn2737({kind:'transport2737',title:'Транспорт домохозяйства',h2:'hide',opts:menuOpts2737,build:ctx=>menuBuild2737(ctx)},()=>B2737.transportMenu56.apply(this,args));
};

// ---------- 9. Покупка и каталог ----------
function fake2737(q){
 return {id:'fake2737',model:q.model,kind:q.kind,owner:'player',country:q.country,city:q.city,area:s.housing.area,priceCountry:q.country,paidPrice:q.price,
  boughtCondition:q.condition,condition:q.condition,year:s.year-q.age,acquired:s.clock.ticks,status:'owned',history:[],damage:null,unfunded:false};
}
// Транспорт, который вы только собираетесь купить, на время fn стоит среди вашего — чтобы дорога и содержание считались теми же функциями.
function withFake2737(f,fn){
 const z=transportState56(),sel=z.selected;
 z.vehicles.push(f);
 try{return fn();}finally{z.vehicles=z.vehicles.filter(v=>v!==f);z.selected=sel;}
}
function purchaseBuild2737(q,ctx){
 const B=T2737.buy,m=vehicleModel56(q.model),car=q.kind==='car',rate=vehicleRate56(),term=car?48:24,payment=installment(q.price*.8,rate,term),f=fake2737(q);
 const cashWhy=purchaseWhy56(q),loanWhy=purchaseWhy56(q,true),cost=withFake2737(f,()=>vehicleCost56(f));
 const cls=classLabel2737(f),card={rows:[],need:[],more:[],main:['Купить целиком','Купить в кредит'],settings:[],foot:['Назад к каталогу'],text:false};
 card.sub=fill2737(B.sub,{K:cap2737(cls),Y:s.year-q.age,W:q.used?B.usedOne:B.newOne});
 card.rows.push({label:B.rowGet,value:fill2737(B.getVal,{N:m.name,C:q.condition}),note:car?'мест: '+m.seats:''});
 card.rows.push({label:B.rowPrice,value:fill2737(B.priceCash,{X:money(q.price)}),note:fill2737(B.priceLoan,{A:money(q.price*.2),P:money(payment),T:term})+' · '+fill2737(B.priceLoanNote,{R:Math.round(rate*100),X:money(q.price*.2+payment*term)})});
 card.rows.push({label:B.rowMonth,value:fill2737(B.monthVal,{X:money(cost.fixed)}),note:car?fill2737(T2737.card.monthIns,{X:money(parts2737(f).ins)})+' · '+fill2737(T2737.card.monthPark,{X:money(cost.fixed-parts2737(f).ins)})+' · бензин — только если ездить на работу':'обслуживание',
  });
 card.rows.push({label:B.rowWorth,value:fill2737(B.worthVal,{X:money(vehicleValue56(f))}),note:fill2737(B.worthNote,{A:money(valueAt2737(f,12))})});
 if(car&&!transportState56().licenses.includes(s.country))card.rows.push({label:'Допуск',value:'нет',note:B.noLicense});
 else if(s.job?.workplace){
  try{
   const now=option27371(current27371()),withIt=withFake2737(f,()=>{transportState56().selected=f.id;return option27371(f.id);});
   if(withIt.minutes>0&&withIt.minutes!==now.minutes)card.rows.push({label:B.rowRoad,value:fill2737(B.roadVal,{M:withIt.minutes,O:now.minutes}),note:''});
  }catch(e){console.error(e);}
 }
 if(cashWhy.length&&loanWhy.length){
  for(const w of loanWhy)card.need.push({text:w,short:w.length>60?'не получается купить':w,
   fix:/Не хватает/.test(w)?{label:B.fixFinance,hint:'свободные деньги',fn:()=>financeMenu()}:/пятью единицами/.test(w)?{label:B.fixMy,hint:'продать или передать',fn:()=>transportMenu56()}:null});
 }
 card.more.push({title:B.moreTitle,text:B.moreText});
 card.more.push({title:B.moreLoanTitle,text:B.moreLoan});
 return card;
}
vehiclePurchaseMenu56=function(id,...rest){
 const q=on2737()?transportState56().offers.find(q=>q.id===id):null;
 if(!q||!vehicleModel56(q.model))return B2737.vehiclePurchaseMenu56.call(this,id,...rest);
 const r=cardOn2737({kind:'buy2737',title:vehicleModel56(q.model).name,h2:'hide',build:ctx=>purchaseBuild2737(q,ctx)},()=>B2737.vehiclePurchaseMenu56.call(this,id,...rest));
 figure2737();
 return r;
};
function marketBuild2737(kind,used,all,ctx){
 const Mk=T2737.market,cash=cash2737();
 const card={rows:[],need:[],more:[],main:[],settings:[/^(?!Посмотреть|Международный|Мой транспорт).+/],foot:['Посмотреть новые','Посмотреть с пробегом','Международный каталог','Мой транспорт'],text:false,settingsTitle:Mk.settingsTitle,
  sub:''};
 card.rows.push({label:Mk.rowMode,value:used?Mk.modeUsed:Mk.modeNew,note:''});
 card.rows.push({label:Mk.rowCash,value:money(Math.max(0,cash)),note:Mk.cashNote});
 card.rows.push({label:Mk.rowRegion,value:all?Mk.regionAll:Mk.regionHere,note:''});
 return card;
}
function marketOpts2737(kind,used,list){
 const Mk=T2737.market,cash=cash2737();
 return list.map(o=>{
  if(!o||typeof o.label!=='string'||/^(Посмотреть|Международный|Мой транспорт)/.test(o.label))return o;
  const m=vehicleCatalog56.find(x=>x.name===o.label&&x.kind===kind);if(!m)return o;
  const q=transportState56().offers.find(q=>q.model===m.id&&q.used===used&&q.country===s.country&&q.city===residenceCity()&&q.expires>=tick2737()&&q.status==='available');
  if(!q)return o;
  const extra=cash+.001>=q.price?Mk.hintOk:cash+.001>=q.price*.2?'в кредит':fill2737(Mk.hintNo,{X:money(q.price*.2-Math.max(0,cash))});
  return {...o,hint:[o.hint,extra].filter(Boolean).join(' · ')};
 });
}
vehicleMarket56=function(kind,used=true,all=false,...rest){
 if(!on2737())return B2737.vehicleMarket56.call(this,kind,used,all,...rest);
 return cardOn2737({kind:'market2737',title:(kind==='car'?'Автомобили':'Велосипеды')+' · '+(used?'с пробегом':'новые'),h2:'hide',opts:list=>marketOpts2737(kind,used,list),build:ctx=>marketBuild2737(kind,used,all,ctx)},
  ()=>B2737.vehicleMarket56.call(this,kind,used,all,...rest));
};

// ---------- 10. Продажа, ремонт, поломка ----------
function sellBuild2737(v,ctx){
 const S=T2737.sell,sale=vehicleValue56(v),d=debt2737(v),k=vehicleCost56(v),sq=sellQuote2737(v);
 const card={rows:[],need:[],more:[{title:S.moreTitle,text:S.moreText}],main:['Подтвердить продажу'],settings:[],foot:['Назад'],text:false};
 card.sub=fill2737(S.sub,{K:cap2737(classLabel2737(v)),Y:v.year,C:cond27371(v)});
 card.rows.push({label:S.rowGet,value:fill2737(S.getVal,{X:money(Math.max(0,sale-(d?d.balance:0)))}),note:d?fill2737(S.getDebt,{D:money(d.balance)}):''});
 if(selectedVehicle56()===v){
  const a=option27371(v.id),b=option27371('public'),gone=withMode27371('public',()=>vehicleCost56(v).total);
  if(a.minutes>0)card.rows.push({label:S.rowRoad,value:fill2737(S.roadVal,{M:b.minutes,O:a.minutes}),note:fill2737(S.roadMoney,{X:money(b.money-gone),Y:money(a.money)})});
 }else card.rows.push({label:S.rowSave,value:fill2737(S.saveVal,{X:money(k.total)}),note:''});
 if(sq.short)card.need.push({text:fill2737(S.needShort,{D:money(sq.debt)}),short:'не закрыть кредит',fix:{label:S.needFix,hint:'кредиты',fn:()=>financeMenu()}});
 return card;
}
sellConfirm27371=function(id,after=null,...rest){
 const v=on2737()?vehicle56(id):null;
 if(!mine27371(v))return B2737.sellConfirm27371.call(this,id,after,...rest);
 return cardOn2737({kind:'sell2737',title:'Продать '+vname27371(v)+'?',h2:'hide',build:ctx=>sellBuild2737(v,ctx)},()=>B2737.sellConfirm27371.call(this,id,after,...rest));
};
function repairBuild2737(v,ctx){
 const R=T2737.repair,rq=vehicleRepairQuote56(v),sale=vehicleValue56(v),cash=cash2737(),car=car2737(v);
 const card={rows:[],need:[],more:[{title:R.moreTitle,text:R.moreText}],main:[/^Отремонтировать/],settings:[/^Продать как есть/,'Не чинить, ездить общественным','Пока не чинить'],foot:['Карточка машины','Карточка велосипеда','Все происшествия и поиски'],text:false,settingsTitle:'Или'};
 card.sub=fill2737(R.sub,{K:cap2737(classLabel2737(v)),C:cond27371(v)});
 card.rows.push({label:R.rowCost,value:money(rq),note:fill2737(R.costNote,{K:classLabel2737(v)})});
 const after=withMode27371(v.id,()=>vehicleValue56(v),v.id);
 card.rows.push({label:R.rowWorth,value:money(sale),note:after>sale+.5?fill2737(R.worthAfter,{X:money(after)}):''});
 const f=fallbackLine27371(v,false);
 card.rows.push({label:R.rowWait,value:f?f.replace(/^Пока не почините, /,'').replace(/\.$/,''):fill2737(R.waitFree,{X:money(vehicleCost56(v).total)}),note:''});
 if(cash+.001<rq)card.need.push({text:fill2737(R.needCash,{X:money(rq-Math.max(0,cash))}),short:'не хватает на ремонт',fix:{label:R.needFix,hint:'свободные деньги',fn:()=>financeMenu()}});
 return card;
}
repairMenu27371=function(id,...rest){
 const v=on2737()?vehicle56(id):null;
 if(!v||!broken27371(v))return B2737.repairMenu27371.call(this,id,...rest);
 return cardOn2737({kind:'repair2737',title:fill2737(T2737.repair.title,{N:vname27371(v)}),h2:'hide',build:ctx=>repairBuild2737(v,ctx)},()=>B2737.repairMenu27371.call(this,id,...rest));
};
incidentMenu56=function(id,...rest){
 const q=on2737()?s.incidents56?.events?.find(q=>q.id===id):null;
 if(q?.kind!=='breakdown')return B2737.incidentMenu56.call(this,id,...rest);
 const v=vehicle56(q.vehicle);
 if(!v)return B2737.incidentMenu56.call(this,id,...rest);
 const G=T2737.breakdown,R=T2737.repair;
 const build=ctx=>{
  const card={rows:[],need:[],more:[{title:R.moreTitle,text:R.moreText}],main:[],settings:[],foot:['Все происшествия и поиски','Карточка машины','Карточка велосипеда'],text:false};
  card.sub=q.text||'';
  if(q.tow27371)card.rows.push({label:G.rowTow,value:car2737(v)?money(q.tow27371):fill2737(G.towBike,{X:money(q.tow27371)}),note:car2737(v)?fill2737(G.towNote,{K:classLabel2737(v)}):''});
  if(broken27371(v)){
   const rq=vehicleRepairQuote56(v),cash=cash2737();
   card.rows.push({label:G.rowRepair,value:money(rq),note:fill2737(R.costNote,{K:classLabel2737(v)})});
   const f=fallbackLine27371(v,false);if(f)card.rows.push({label:G.rowRoad,value:f.replace(/^Пока не почините, /,'').replace(/\.$/,''),note:''});
   card.main=[/^Отремонтировать/];card.settings=['Пока не чинить',/^Продать как есть/];
   if(cash+.001<rq)card.need.push({text:fill2737(R.needCash,{X:money(rq-Math.max(0,cash))}),short:'не хватает на ремонт',fix:{label:R.needFix,hint:'свободные деньги',fn:()=>financeMenu()}});
  }else card.status={text:'Уже отремонтировано',tone:'ok'};
  return card;
 };
 return cardOn2737({kind:'breakdown2737',area:G.area,title:q.title,h2:'hide',build},()=>B2737.incidentMenu56.call(this,id,...rest));
};
