'use strict';
// Сборка 275.25 «Выбор жилья» (CHANGES-275.txt, раздел «275.25»).
// • Было: «Снять» / «Купить» → тип (комната, квартира, дом) → город → четыре объявления: центр и пригород, дешевле и
//   дороже. Одиночке выпадал викторианский дом на 9 комнат, а квартиры на 1–2 комнаты не было вовсе.
// • Стало: одно окно объявлений по городу. Наверху три фильтра — тип (что есть в каталоге страны: комната, квартира,
//   таунхаус, дом), комнат (вилки 1–2, 2–3, 3–4, 4–5, 5+) и бюджет («по карману», «до N», любая цена); в «Ещё
//   фильтрах» — район (центр, пригород) и город. По умолчанию — подборка по семье: столько комнат, сколько нужно
//   (спальни: вы с партнёром — одна, каждому ребёнку в вашем городе — по одной; вилка «нужно … нужно + 1»), и «по
//   карману»: аренда — хватает на переезд и месяц сходится (monthlyBudget, как в 275.14), покупка — хватает на цену
//   с оформлением или банк одобрит ипотеку (mortgageBest2759, 275.9). Выдача — 8–12 объявлений; если ровно под фильтр
//   их меньше восьми, добираем ближайшими по числу комнат (на карточке так и написано).
// • Объявления — из каталога house-catalog41 той же функцией makeHouse41 (цена, площадь, состояние — прежняя формула);
//   новое только то, что доля размера задаётся под нужное число комнат (housing41.js, параметр opt.size). На рынок
//   города — до 16 квартир, до 16 домов и до 10 комнат: каждая вилка комнат в центре и в пригороде, разные здания.
// • Числа на карточке — те, что потом спишут: цена объявления (q.purchase / q.rent), «с оформлением» — q.purchase × 1,03
//   (buyHouse41), «при переезде» — houseMoveQuote41 (rentHouse41), ипотека — mortgageQuote43(q) (вариант, который
//   проходит; mortgageBuy43 с ним спишет «сразу»).
// • Старые сохранения: прежние рынки (4 объявления, ключ без «27525») лежат в s.housingMarket41 как лежали и живут свои
//   три месяца — validListing41 их принимает, запланированная покупка проходит. Новые рынки — под своим ключом.
//   Фильтры в сохранение не пишутся.
// Подписи «Снять и переехать», «Запланировать покупку», «Рассчитать ипотеку», «К предложениям» и окна объявления не
// меняются: окно одного объявления то же (money2734, fixes2759).

const fixes27525Base={market41,housingSearch41,housingOffers41};
const sizes27525={flat:16,house:16,room:10};
const types27525={room:'Комната',flat:'Квартира',townhouse:'Таунхаус',house:'Дом'};
const roomSpans27525=[[1,2],[2,3],[3,4],[4,5],[5,99]];
let view27525=null,more27525=false,keep27525=false;

// ---------- рынок ----------

// Таунхаус — дом в ряду или на две семьи (по названию типа в каталоге); в игре это по-прежнему «дом» (q.kind 'house').
function townhouse27525(r){return !!r&&r.kind==='house'&&/таунхаус|террасный|рядовой застройке|на две семьи|браунстоун/i.test(r.name||'');}
function type27525(q){return q.kind==='house'&&townhouse27525(houseType41(q.catalogId))?'townhouse':q.kind;}
// Доля размера, при которой makeHouse41 даёт ровно k комнат (rooms = round(от r.rooms[0] до r.rooms[1])).
function sizeFor27525(r,k){
 const [a,b]=r.rooms;if(!(b>a))return .5;
 const lo=Math.max(0,(k-.5-a)/(b-a)),hi=Math.min(1,(k+.5-a)/(b-a));
 return lo+(hi-lo)*(.15+.7*Math.random());
}
// Какие объявления выставить: каждая вилка «район × комнаты» по очереди, внутри — разные здания, сначала поменьше.
function plan27525(country,kind){
 const specs=[];
 for(const area of ['center','suburb']){
  for(const r of housePool41(country,kind,area)){
   if(kind==='room'){for(const tier of ['low','high'])specs.push({r,area,tier,k:1});continue;}
   for(let k=r.rooms[0];k<=r.rooms[1];k++)for(const tier of ['low','high'])specs.push({r,area,tier,k});
  }
 }
 for(let i=specs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[specs[i],specs[j]]=[specs[j],specs[i]];}
 const key=x=>kind==='room'?x.area+':'+x.tier:x.area+':'+Math.min(6,x.k);
 const rank=x=>(kind==='room'?(x.tier==='low'?0:1):Math.min(6,x.k))*2+(x.area==='center'?0:1);
 const keys=[...new Set(specs.map(key))].sort((a,b)=>rank(specs.find(x=>key(x)===a))-rank(specs.find(x=>key(x)===b)));
 // Маленьких квартир на рынке больше: вилки до двух комнат идут в каждом круге дважды.
 const turn=keys.flatMap(k=>{const x=specs.find(x=>key(x)===k);return kind!=='room'&&x.k<=2?[k,k]:[k];});
 const picked=[],seen={},cap=sizes27525[kind]||12;
 for(let pass=0;picked.length<cap&&pass<12;pass++){
  let added=false;
  for(const k of turn){
   if(picked.length>=cap)break;
   const rest=specs.filter(x=>key(x)===k&&!picked.includes(x));if(!rest.length)continue;
   const s0=seen[k]??=new Set(),x=rest.find(x=>!s0.has(x.r.id+':'+x.tier))||rest.find(x=>!s0.has(x.r.id))||rest[0];
   picked.push(x);s0.add(x.r.id+':'+x.tier);s0.add(x.r.id);added=true;
  }
  if(!added)break;
 }
 return picked;
}
market41=function(operation,kind,city=residenceCity()){
 ensureHome();if(!['rent','buy'].includes(operation)||!homeKinds41[kind]||operation==='buy'&&kind==='room'||!cities[s.country]?.includes(city))return null;
 const f=housingState41(),key=[s.country,city,kind,operation,'27525'].join('|');let m=f.markets[key];if(m&&m.expires>s.clock.ticks)return m;
 const listings=plan27525(s.country,kind).map(x=>makeHouse41(x.r,city,x.area,x.tier,kind,operation,kind==='room'?null:{size:sizeFor27525(x.r,x.k)}));
 const price=q=>operation==='buy'?q.purchase:q.rent;
 const cls=a=>typeof coarse288==='function'?coarse288(a.area):a.area; /* 288: центр — по классу района */
 listings.sort((a,b)=>(cls(a)===cls(b)?0:cls(a)==='center'?-1:1)||price(a)-price(b));
 if(f.markets[key])delete f.markets[key]; // свежий рынок — в конец списка (обрезка идёт с начала)
 m={key,country:s.country,city,kind,operation,created:s.clock.ticks,expires:s.clock.ticks+3,listings,v27525:1};f.markets[key]=m;
 // Убираем только истёкшие рынки (любой сборки — их объявления уже не действуют). Действующие не трогаем: на их
 // объявление может стоять запланированная покупка (validListing41 ищет объявление в рынках). Прежний потолок в 40 рынков
 // удалял и действующие — с большими рынками 275.25 это срывало покупку («Покупка не состоялась»).
 for(const k of Object.keys(f.markets))if(k!==key&&!(f.markets[k]?.expires>s.clock.ticks))delete f.markets[k];
 return m;
};

// ---------- семья и бюджет ----------

// Кто живёт с вами: партнёр, с которым живёте, и ваши несовершеннолетние дети в вашем городе.
function household27525(){
 let mate=null;try{mate=typeof familyCohabitant270==='function'?familyCohabitant270():(currentPartner()?.cohabit?currentPartner():null);}catch(e){}
 let kids=0;try{kids=typeof ownChildren55==='function'?ownChildren55().filter(childLocal55).length:0;}catch(e){}
 const adults=1+(mate&&mate.age>=18?1:0),need=1+kids; // спальня на вас (с партнёром — одна) и по одной на ребёнка
 return {adults,kids,need,span:need>=5?[5,99]:[need,need+1]};
}
function kidsWord27525(n){return n===1?'ребёнок':n===2?'двое детей':n===3?'трое детей':n===4?'четверо детей':n+' '+plural27525(n,'ребёнок','ребёнка','детей');}
function plural27525(n,one,few,many){const a=Math.abs(n)%100,b=a%10;return a>10&&a<20?many:b===1?one:b>=2&&b<=4?few:many;}
function whoText27525(h){
 if(h.adults===1&&!h.kids)return s.gender==='f'?'вы одна':'вы один';
 if(h.adults===1)return 'вы и '+kidsWord27525(h.kids);
 if(!h.kids)return 'вы вдвоём';
 return '2 взрослых и '+kidsWord27525(h.kids);
}
function spanText27525(sp){return sp[1]>=99?sp[0]+'+ комн.':sp[0]+'–'+sp[1]+' комн.';}
function price27525(q){return q.operation==='buy'?q.purchase:q.rent;}
// По карману ли объявление — те же функции, по которым потом спишут и проверит банк.
// Одному банк не одобрит, а с партнёром, с которым ведёте общее хозяйство, — да: «в ипотеку вдвоём» с числами заявки
// вдвоём (mortgageBuy43 с joint спишет столько же).
function buyHow27525(q){
 if(s.age<18)return null;
 if(s.properties.length<5&&s.cash+.001>=q.purchase*1.03)return {cash:true,total:q.purchase*1.03};
 if(typeof mortgageBest2759!=='function'){const x=mortgageQuote43(q);return x&&!x.reasons.length?{mortgage:x}:null;}
 const best=mortgageBest2759(q,true,null);if(best)return {mortgage:best.x,down:best.down,years:best.years};
 const p=typeof mortgagePartner2759==='function'?mortgagePartner2759():null;
 const two=p?mortgageBest2759(q,true,p.id):null;
 return two?{mortgage:two.x,down:two.down,years:two.years,joint:p}:null;
}
// Покупка: и «хватает целиком», и «банк одобрит» с ценой только хуже (взнос, оформление, платёж растут с ценой), поэтому
// внутри одного вида жилья ищем делением пополам самую дорогую, что проходит, — а не 21 расчёт ипотеки на объявление.
function buyLimit27525(kind,ctx){
 if(ctx.limit[kind]!==undefined)return ctx.limit[kind];
 const list=ctx.all.filter(q=>q.kind===kind).sort((a,b)=>a.purchase-b.purchase);
 let lo=0,hi=list.length; // первые lo — проходят
 while(lo<hi){const mid=(lo+hi)>>1,how=buyHow27525(list[mid]);ctx.how.set(list[mid].id,how);if(how)lo=mid+1;else hi=mid;}
 return ctx.limit[kind]=lo?list[lo-1].purchase:-1;
}
function fit27525(q,ctx){
 if(ctx.fit.has(q.id))return ctx.fit.get(q.id);
 let ok=false;
 try{
  if(s.age<18)ok=false; // снять или купить — с 18 лет
  else if(q.operation==='buy')ok=q.purchase<=buyLimit27525(q.kind,ctx);
  else ok=s.cash+.001>=houseMoveQuote41(q).needed&&q.rent<=ctx.rentCap+.001;
 }catch(e){console.error(e);}
 ctx.fit.set(q.id,{ok});return {ok};
}
// Как именно по карману (для подсказки на карточке): целиком или какая ипотека; не по карману — null.
function how27525(q,ctx){
 if(q.operation!=='buy')return {move:houseMoveQuote41(q)};
 if(!fit27525(q,ctx).ok)return null;
 if(!ctx.how.has(q.id))ctx.how.set(q.id,buyHow27525(q));
 return ctx.how.get(q.id);
}
// Сколько в месяц можно отдать за аренду, чтобы месяц сошёлся. Считаем месяц на том жилье, какое будет после переезда:
// вы снимаете сами (rentHouse41: без соседа, без родителей и близкого, своё жильё — не адрес), — свободные деньги этого
// месяца плюс его плата за жильё. Так уходит помощь родителей, которая есть, пока живёте у них (family17), и доля
// партнёра в общих расходах (rentHouse41 переезжает без него: householdDeal54 требует cohabit); содержание своего жилья
// остаётся. Поля жилья, отметка партнёра и записи, которые расчёт мог тронуть, возвращаются.
const capKeys27525=['housing','finance40','housing42','family17','family54'];
function rentCap27525(){
 const h=s.housing;if(!h)return 0;
 const saved={};for(const k of capKeys27525)if(s[k]!==undefined)saved[k]=JSON.stringify(s[k]);
 const mate=currentPartner(),had=!!mate&&Object.prototype.hasOwnProperty.call(mate,'cohabit'),was=mate?.cohabit;
 try{
  Object.assign(h,{mode:'rent',occupant:null,propertyId:null,room40:false,active:true});delete h.listing41;delete h.maintenance41;
  if(mate)mate.cohabit=false;
  const free=monthlyBudget().free,home=homeCost();
  return Math.max(0,(Number.isFinite(free)?free:0)+(Number.isFinite(home)?home:0));
 }catch(e){console.error(e);return 0;}
 finally{
  if(mate){if(had)mate.cohabit=was;else delete mate.cohabit;}
  for(const k of capKeys27525){
   if(!(k in saved)){if(s[k]!==undefined)delete s[k];continue;}
   if(JSON.stringify(s[k])===saved[k])continue;
   const back=JSON.parse(saved[k]),o=s[k];
   if(o&&typeof o==='object'&&!Array.isArray(o)){for(const x of Object.keys(o))delete o[x];Object.assign(o,back);}else s[k]=back;
  }
 }
}
// «до 350 тыс.», «до 1,2 млн» — коротко для списка; полностью — в строке под фильтрами.
function short27525(n){
 if(n>=1e6)return String(+(n/1e6).toFixed(n>=1e7?0:1)).replace('.',',')+' млн';
 if(n>=1e4)return Math.round(n/1e3)+' тыс.';
 return Math.round(n).toLocaleString('ru-RU');
}
function nice27525(n){if(!(n>0))return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(n))-1));return Math.ceil(n/p)*p;}

// ---------- выдача ----------

function defaults27525(op,city){
 const h=household27525();
 return {op,city,type:'any',rooms:h.span.join('-'),budget:'auto',area:'any'};
}
function spanOf27525(v){if(v==='any')return null;const [a,b]=String(v).split('-').map(Number);return Number.isFinite(a)&&Number.isFinite(b)?[a,b]:null;}
// 288: районы, группы районов, городки и деревни; уровни «Бюджета», «По карману» и «до …» — по объявлениям этого района.
function byArea27525(v){return q=>v.area==='any'||q.area===v.area||typeof areaIn288==='function'&&areaIn288(q.area,v.area);}
function areaAll27525(v,ctx){return v.area==='any'?ctx.all:ctx.all.filter(byArea27525(v));}
function select27525(v,ctx){
 const all=ctx.all,sp=spanOf27525(v.rooms);
 const byType=q=>v.type==='any'||type27525(q)===v.type;
 const byArea=byArea27525(v);
 const byBudget=q=>v.budget==='any'||(v.budget==='fit'?fit27525(q,ctx).ok:price27525(q)<=Number(v.budget)+.001);
 const byRooms=q=>!sp||q.rooms>=sp[0]&&q.rooms<=sp[1];
 const base=all.filter(q=>byType(q)&&byArea(q)&&byBudget(q));
 let exact=base.filter(byRooms).sort((a,b)=>price27525(a)-price27525(b));
 const total=exact.length;
 // Больше 12 — поровну по видам жилья (иначе одиночке в аренду — одни комнаты, самые дешёвые), потом по цене.
 if(exact.length>12){
  const groups={};for(const q of exact)(groups[type27525(q)]??=[]).push(q);
  const order=Object.values(groups),out=[];
  for(let i=0;out.length<12;i++){let any=false;for(const g of order)if(g[i]&&out.length<12){out.push(g[i]);any=true;}if(!any)break;}
  exact=out.sort((a,b)=>price27525(a)-price27525(b));
 }
 // Ровно под фильтр меньше восьми — добираем: сначала ближайшие по комнатам (на одну больше или меньше) в бюджете,
 // потом ближайшие по цене сверх бюджета (самые дешёвые из тех, что дороже). На карточке написано, чем не подходит.
 const dist=q=>!sp?0:q.rooms<sp[0]?sp[0]-q.rooms:q.rooms>sp[1]?q.rooms-sp[1]:0;
 let near=[],over=[];
 if(sp&&exact.length<8)near=base.filter(q=>!byRooms(q)&&dist(q)<=1).sort((a,b)=>dist(a)-dist(b)||price27525(a)-price27525(b)).slice(0,8-exact.length);
 if(v.budget!=='any'&&exact.length+near.length<8)over=all.filter(q=>byType(q)&&byArea(q)&&!byBudget(q)&&dist(q)<=1)
  .sort((a,b)=>dist(a)-dist(b)||price27525(a)-price27525(b)).slice(0,8-exact.length-near.length);
 return {exact,near,over,total};
}
function context27525(op,city){
 const kinds=op==='rent'?['room','flat','house']:['flat','house'];
 const used=housingState41().used;
 const all=kinds.flatMap(k=>market41(op,k,city)?.listings||[]).filter(q=>!used.includes(q.id));
 return {op,city,all,fit:new Map(),how:new Map(),limit:{},rentCap:op==='rent'?rentCap27525():0,house:household27525()};
}
function resolve27525(v,ctx){
 // «По карману» — только когда что-то по карману (и с 18 лет); после смены города или денег — снова «любая».
 const anyFit=areaAll27525(v,ctx).some(q=>fit27525(q,ctx).ok); /* 288: в выбранном районе */
 if(v.budget==='auto'||v.budget==='fit'&&!anyFit)v.budget=anyFit?'fit':'any';
 const types=new Set(ctx.all.map(type27525));if(v.type!=='any'&&!types.has(v.type))v.type='any';
 return v;
}

// ---------- окно ----------

function roomsWord27525(q){return q.kind==='room'?'комната':q.rooms===1&&q.bedrooms===0?'студия':q.rooms+' комн.';}
function offerLabel27525(q){
 const rent=q.operation==='rent';
 return types27525[type27525(q)]+' · '+(q.kind==='room'?'':roomsWord27525(q)+' · ')+q.areaM2+' м² · '+houseMoney41(price27525(q))+(rent?'/мес.':'');
}
function offerHint27525(q,ctx,mark){
 const r=houseType41(q.catalogId),lines=[];
 // Внутри строки — запятые: readability20 превращает « · » в подсказке в перенос строки.
 const name=r?.name?r.name[0].toLowerCase()+r.name.slice(1):'';
 lines.push([districts[q.area]?.name,q.year+' г.'].filter(Boolean).join(', ')+(name?' — '+name:'')+(q.kind==='room'&&q.hostRooms?', в квартире '+q.hostRooms+' комн.':''));
 const how=how27525(q,ctx);
 if(q.operation==='buy'){
  const parts=['с оформлением '+houseMoney41(q.purchase*1.03)];
  if(how?.cash)parts.push('хватает целиком');
  else if(how?.mortgage)parts.push('в ипотеку'+(how.joint?' вдвоём':'')+': сразу '+houseMoney41(how.mortgage.upfront)+', '+houseMoney41(how.mortgage.payment)+'/мес.');
  else if(s.age>=18&&!mark?.over&&s.cash+.001<q.purchase*1.03)parts.push('банк сейчас откажет');
  lines.push(parts.join('; '));
 }else{
  const x=how.move;
  lines.push(['при переезде '+(x.needed>=.5?houseMoney41(x.needed):'хватит прежнего залога'),s.age>=18&&s.cash+.001<x.needed?'не хватает '+houseMoney41(x.needed-Math.max(0,s.cash)):''].filter(Boolean).join('; '));
 }
 if(mark?.near)lines.push('не по фильтру комнат: '+roomsWord27525(q));
 if(mark?.over)lines.push(view27525?.budget==='fit'?'не по карману — ближайшее по цене':'дороже бюджета — ближайшее по цене');
 return lines.join('\n');
}
function option27525(list,cur){return list.map(([v,t])=>'<option value="'+esc(String(v))+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(t)+'</option>').join('');}
function filtersHTML27525(v,ctx,res){
 const h=ctx.house;
 const present=new Set(ctx.all.map(type27525));
 const types=[['any','Любое'],...['room','flat','townhouse','house'].filter(t=>present.has(t)).map(t=>[t,types27525[t]])];
 const rooms=[...roomSpans27525.map(sp=>[sp.join('-'),(sp[1]>=99?sp[0]+'+':sp[0]+'–'+sp[1])]),['any','Любое']];
 if(!roomSpans27525.some(sp=>sp.join('-')===v.rooms)&&v.rooms!=='any')rooms.unshift([v.rooms,spanText27525(spanOf27525(v.rooms)).replace(' комн.','')]);
 const pool=areaAll27525(v,ctx); /* 288: цены и «По карману» — в выбранном районе, без городков, если выбран город */
 const prices=pool.map(price27525).sort((a,b)=>a-b),q=p=>prices[Math.min(prices.length-1,Math.floor(prices.length*p))];
 const levels=[...new Set([.25,.5,.75].map(p=>nice27525(q(p))).filter(n=>n>0))];
 if(Number(v.budget)>0&&!levels.includes(Number(v.budget)))levels.push(Number(v.budget));levels.sort((a,b)=>a-b);
 const fitAny=pool.some(q=>fit27525(q,ctx).ok);
 const per=ctx.op==='rent'?'/мес.':'';
 const budget=[...(fitAny?[['fit','По карману']]:[]),...levels.map(n=>[n,'до '+short27525(n)+per]),['any','Любая']];
 const sel=(key,label,list,cur)=>'<label><span>'+esc(label)+'</span><select aria-label="'+esc(label)+'" onchange="housingFilter27525(\''+key+'\',this.value)">'+option27525(list,cur)+'</select></label>';
 const areas=typeof areaOptions288==='function'?areaOptions288(v.city):[['any','Центр и пригород'],['center',districts.center.name],['suburb',districts.suburb.name]]; // 288: районы города, городки и деревни
 if(!areas.some(a=>a[0]===v.area))areas.push([v.area,typeof areaName288==='function'?areaName288(v.area)||v.area:v.area]); // 288: выбранное из другого окна
 const towns=cities[s.country].map(c=>[c,c+(c===residenceCity()?' · ваш город':'')]);
 const moreWords=[v.area!=='any'?(typeof areaName288==='function'?areaName288(v.area):districts[v.area]?.name):'',/* 288 */v.city!==residenceCity()?v.city:''].filter(Boolean);
 // Что значит «по карману» — числами, по которым считали.
 let budgetLine='';
 if(s.age<18)budgetLine='Снять или купить жильё — с 18 лет.';
 else if(v.budget==='fit'){
  if(ctx.op==='rent')budgetLine='По карману: месяц сходится при аренде до '+houseMoney41(ctx.rentCap)+'/мес., на переезд у вас '+houseMoney41(Math.max(0,s.cash))+'.';
  else{
   const ok=pool.filter(q=>fit27525(q,ctx).ok),top=ok.reduce((n,q)=>Math.max(n,q.purchase),0);
   const two=ok.some(q=>how27525(q,ctx)?.joint);
   if(top>0)budgetLine='По карману — до '+houseMoney41(top)+': целиком или в ипотеку, которую банк одобрит при нынешнем доходе'+(two?' (дороже — только заявкой вдвоём)':'')+'.';
  }
 }else if(!fitAny)budgetLine=ctx.op==='rent'?'По карману сейчас ничего: '+(ctx.rentCap<1?'месяц и без новой аренды не сходится.':'не хватает на переезд или месяц не сойдётся.'):'По карману сейчас ничего: на покупку целиком не хватает, а ипотеку банк не одобрит.';
 const n=res.exact.length+res.near.length+res.over.length;
 const extra=[res.near.length?'ещё '+res.near.length+' — на комнату больше или меньше':'',res.over.length?'ещё '+res.over.length+' — ближайшие по цене, '+(v.budget==='fit'?'не по карману':'дороже бюджета'):''].filter(Boolean);
 const count=n?(n+' '+plural27525(n,'объявление','объявления','объявлений')+(res.total>res.exact.length?' · показаны '+res.exact.length+' из '+res.total+', уточните фильтры':'')+(extra.length?' · ровно под фильтр — '+res.exact.length+'; '+extra.join('; '):'')):'Под эти фильтры объявлений нет.';
 return '<div class="list27525" data-op="'+ctx.op+'">'+
  '<p class="fit27525">Подходит для вас: '+esc(whoText27525(h))+' — '+esc(spanText27525(h.span))+'</p>'+
  '<div class="main27525">'+sel('type','Тип',types,v.type)+sel('rooms','Комнат',rooms,v.rooms)+sel('budget','Бюджет',budget,v.budget)+'</div>'+
  '<details class="more27525" ontoggle="housingMore27525(this)"'+(more27525?' open':'')+'><summary>Ещё фильтры'+(moreWords.length?'<small>'+esc(moreWords.join(' · '))+'</small>':'')+'</summary>'+
  '<div class="body27525">'+sel('area','Район',areas,v.area)+sel('city','Город',towns,v.city)+'</div></details>'+
  (budgetLine?'<p class="budget27525">'+esc(budgetLine)+'</p>':'')+
  '<p class="count27525">'+esc(count)+'</p></div>';
}
function render27525(){
 const v=view27525;if(!v)return;
 const ctx=context27525(v.op,v.city);resolve27525(v,ctx);
 const res=select27525(v,ctx),shown=[...res.exact.map(q=>({q})),...res.near.map(q=>({q,near:true})),...res.over.map(q=>({q,over:true}))];
 // «В ипотеку вдвоём» на карточке — объявление открывается с той же заявкой вдвоём (mortgageJoint2759 — только на время игры).
 const open=q=>()=>{const how=q.operation==='buy'&&ctx.how.get(q.id);if(how?.joint&&typeof mortgageJoint2759==='object'&&!Object.prototype.hasOwnProperty.call(mortgageJoint2759,q.id))mortgageJoint2759[q.id]=how.joint.id;return housingOfferDetails41(q);};
 const offers=shown.map(x=>({label:offerLabel27525(x.q),hint:offerHint27525(x.q,ctx,x),fn:open(x.q),offer27525:x.q.id}));
 const extra=shown.length?[]:[{label:'Показать все объявления',fn:()=>{Object.assign(view27525,{type:'any',rooms:'any',budget:'any',area:'any'});reopen27525();}}];
 show((v.op==='rent'?'Аренда':'Покупка')+' · '+v.city,'',[...offers,...extra],{title:'Жильё и дорога',open:housingMenu});
 const d=$('#modal');if(!d)return;
 const html=filtersHTML27525(v,ctx,res);
 const p=[...d.querySelectorAll(':scope > p')].find(p=>!p.textContent.trim());
 if(p)p.outerHTML=html;else d.querySelector('h2')?.insertAdjacentHTML('afterend',html);
 // Кнопки объявлений — по подписи, по порядку: обёртки окна (общежитие у студента) могут поставить свои варианты выше.
 const left=shown.map(x=>({x,label:offerLabel27525(x.q)}));
 for(const b of d.querySelectorAll('.options > button')){
  const text=[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
  const i=left.findIndex(o=>o.label===text);
  if(i<0){b.classList.add('other27525');continue;}
  const {x}=left.splice(i,1)[0],r=houseType41(x.q.catalogId);
  b.classList.add('offer27525');if(x.near)b.classList.add('near27525');if(x.over)b.classList.add('over27525');
  b.dataset.listing=x.q.id;
  if(r?.image)b.insertAdjacentHTML('afterbegin','<img class="thumb27525" src="'+esc(r.image)+'" alt="" width="84" height="96" loading="lazy">');
 }
 const cityInfo=typeof placeReference190==='function'?placeReference190(s.country,v.city,'Подробнее',false,true):'';
 if(cityInfo)d.querySelector('.options')?.insertAdjacentHTML('afterend','<details class="place-reference190 housing-city-reference41"><summary>О городе · '+esc(v.city)+'</summary>'+cityInfo+'</details>');
}
// Перерисовать через вход в окно (rentalMenu / purchaseMenu): обёртки входа (общежитие у студента) остаются на месте.
function reopen27525(){
 const v=view27525;if(!v)return;
 keep27525=true;
 try{(v.op==='rent'?rentalMenu:purchaseMenu)();}finally{keep27525=false;}
}
function housingMore27525(el){more27525=!!el?.open;}
function housingFilter27525(key,value){
 const v=view27525;if(!v||!['type','rooms','budget','area','city'].includes(key))return;
 if(key==='city'&&!cities[s.country].includes(value))return;
 v[key]=value;
 reopen27525();
}
housingSearch41=function(operation){
 ensureHome();
 const op=operation==='rent'?'rent':'buy';
 if(!keep27525||!view27525||view27525.op!==op||!cities[s.country].includes(view27525.city))view27525=defaults27525(op,residenceCity());
 return render27525();
};
// «К предложениям» из объявления и прежние вызовы с видом и городом: тот же список с прежними фильтрами (другой город
// или аренда вместо покупки — подборка по семье заново).
housingOffers41=function(operation,kind,city){
 const op=operation==='rent'?'rent':'buy';
 if(!cities[s.country]?.includes(city))city=residenceCity();
 if(!view27525||view27525.op!==op||view27525.city!==city)view27525=defaults27525(op,city);
 reopen27525();
};

// ---------- стили ----------

(function style27525(){
 if(typeof document==='undefined'||document.getElementById('fixes27525-style'))return;
 const st=document.createElement('style');st.id='fixes27525-style';
 st.textContent=[
  '#modal:has(.list27525){width:min(1080px,calc(100vw - 32px));max-width:1080px}',
  '#modal .list27525{margin:4px 0 8px}',
  '#modal .list27525 .fit27525{margin:0 0 8px;font-size:13.5px;color:var(--muted,#73635f)}',
  '#modal .main27525{display:flex;flex-wrap:wrap;gap:6px}#modal .main27525>label{flex:1 1 auto}',
  '#modal .list27525 label{display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--muted,#73635f)}',
  '#modal .list27525 select{width:100%;min-height:40px;font-size:14px;padding:0 4px}',
  '@media(max-width:620px){#modal .list27525 select{font-size:13px}}',
  '#modal details.more27525{margin:6px 0 0}',
  '#modal details.more27525>summary{cursor:pointer;min-height:36px;display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:500}',
  '#modal details.more27525>summary small{font-weight:400;color:var(--muted,#73635f);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
  '#modal .body27525{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 6px}#modal .body27525>label{flex:1 1 auto;max-width:100%}#modal .body27525 select{max-width:100%}',
  '#modal .list27525 .budget27525,#modal .list27525 .count27525{margin:6px 0 0;font-size:12.5px;line-height:1.45;color:var(--muted,#73635f)}',
  '#modal:has(.list27525) .options{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}',
  '#modal:has(.list27525) .options>button.offer27525{order:1;display:grid;grid-template-columns:84px minmax(0,1fr);column-gap:12px;align-items:start;text-align:left;white-space:normal;padding:10px 12px;min-width:0;margin:0;line-height:1.4}',
  '#modal:has(.list27525) .options>button.offer27525 .thumb27525{grid-row:1 / span 2;width:84px;height:96px;object-fit:contain;object-position:center bottom}',
  '#modal:has(.list27525) .options>button.offer27525 small{display:block;margin-top:4px;white-space:pre-line;font-size:12px;line-height:1.45}',
  '#modal:has(.list27525) .options>button.near27525,#modal:has(.list27525) .options>button.over27525{border-style:dashed}',
  '#modal:has(.list27525) .options>button.other27525{order:2;margin:0}',
  '#modal:has(.list27525) .options>details,#modal:has(.list27525) .options>*:not(button){order:3}',
  '@media(min-width:700px){#modal:has(.list27525) .options{grid-template-columns:repeat(2,minmax(0,1fr))}#modal:has(.list27525) .options>button.other27525{grid-column:1/-1}}',
  '@media(min-width:1000px){#modal:has(.list27525) .options{grid-template-columns:repeat(3,minmax(0,1fr))}}'
 ].join('\n');
 document.head.appendChild(st);
})();
