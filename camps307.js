'use strict';
// Сборка 307 «Лагеря» (просьба владелицы 97, ROADMAP «Не хочет в лагерь», «Просьбы растут из прошлого»).
// Таблицы и тексты — camps307-data.js, окна очереди открывает camps307-win.js (до шлюза), классы окон, записей и
// пункта «Ожидают ответа» — строками в director277-data.js.
//
// 1. Смены. По стране (camps307Country): летние месяцы и другие каникулы, виды смен (спортивный, языковой,
//    творческий, научный, морской и походный, скаутский) и форматы (дневной, с проживанием, за границей). Смена —
//    чистая функция месяца (shiftsAt307): название, город, страна — по зерну жизни (h2752), цена — доля cost страны
//    (price307). В сохранении — только записанная смена: объект в прежнем family54().camps с полем v307 (вид,
//    формат, название, исход). Прежние поля (kind local/domestic/abroad, departure, status, ends) — те же, поэтому
//    уход за детьми (careLoad54), секции (campAway54), поездки (social270), неделя ребёнка 27526 видят смену как раньше.
// 2. Выбор смены — окно-карточка 273 «Выбрать лагерь» (campChildMenu54 заменена): смены на год вперёд по интересам
//    ребёнка; карточка смены — когда, где, цена (= списание), хочет ли ребёнок; против — «Настоять», «Договориться:
//    дневной вместо смены с проживанием», «Поехать вместе с другом».
// 3. Просьба ребёнка (children55, kind 'camp'): у новой просьбы — смена (q.shift307), подписи кнопок прежние;
//    отправить нельзя — «Пообещать на ближайшую смену · месяц» (четвёртым вариантом: choose(0…2) прежние). Обещание —
//    пункт «Ожидают ответа» camp307 со сроком; поехал — запись «Обещание выполнено»; смена прошла — «Обещание не
//    сдержали», доверие и открытость ниже, ребёнок помнит (p.camps307).
// 4. Смена идёт: стоимость — payExpense23 в месяц отъезда (прогноз: строка «Лагерь · Имя» в lines27514 и
//    monthlyBudget на том же тике), ребёнок на смене с проживанием — не в еде дома (childBudget150). «Забери меня» —
//    окно call307 посреди смены. По возвращении — запись «Из лагеря · Имя»: исход по интересу, чертам 277.2, другу,
//    возрасту, прошлой смене и зерну; новый друг (человек в игре), навык (интересы ребёнка), просьба снова или «больше
//    не поеду».
// 5. Герой-ребёнок (7–15, живёт с родителями): родители отправляют на летнюю смену по деньгам семьи (pov298,
//    expenseAvailable231 — деньги родителей), окно «Лагерь» за два месяца (поехать, попроситься остаться, поехать
//    с другом), платят родители (payExpense23), звонок домой посреди смены, рассказ-итог от вашего лица.
// Случайные числа игры не тратятся (h2752; новый человек — под calm307). Отрисовка ничего не пишет. Старое
// сохранение: смена без v307 доигрывается прежним campBegin54.

const B307={campBegin54,campChildMenu54,autonomousMonth,monthlyBudget,schedule23,familyBeginMonth54,
 childOffer55:typeof childOffer55==='function'?childOffer55:null,
 childKinds55:typeof childKinds55==='function'?childKinds55:null,
 childRequestMenu55:typeof childRequestMenu55==='function'?childRequestMenu55:null,
 childRequestWhy55:typeof childRequestWhy55==='function'?childRequestWhy55:null,
 respondChild55:typeof respondChild55==='function'?respondChild55:null,
 campWhy54,campQuote54,bookCamp54,
 lines27514:typeof lines27514==='function'?lines27514:null,
 childBudget150:typeof childBudget150==='function'?childBudget150:null,
 decisionItems24,decisionRecord24,decisionActive24,openDecision24,
 topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

// ---------- Общее ----------
function tick307(){return s?.clock?.ticks??0;}
function h307(key){return typeof h2752==='function'?h2752('307|'+key):.5;}
function pick307(list,key){return list?.length?list[Math.floor(h307(key)*list.length)%list.length]:undefined;}
function fin307(v){return Number.isFinite(v)?v:0;}
function calm307(fn,key=''){
 const t=tick307(),life=Math.floor(h307('rng|'+t+'|'+key)*4294967296)>>>0;
 const keep=Math.random;let a=(((t*2654435761)^0x3070307)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let x=a;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel307(p,d){if(p&&p.alive!==false&&d)calm307(()=>rel(p,d),'rel|'+p.id);}
function she307(){return s?.gender==='f';}
function nm307(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
function money307(v){return typeof money==='function'?money(v):String(Math.round(v));}
const months307=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const monthsIn307=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const monthsOf307=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const roles307={'Мать':{R:'Мама',r:'мама'},'Отец':{R:'Папа',r:'папа'},'Бабушка':{R:'Бабушка',r:'бабушка'},'Дедушка':{R:'Дедушка',r:'дедушка'}};

// Календарь. Внутри хода месяца (clock.js advanceMonth) тик уже новый, а месяц — ещё прежний: отметка ставится
// обёрткой familyBeginMonth54 и сама гаснет, когда месяц сменится.
let mark307=null;
function inMonth307(){return !!mark307&&!!s?.clock&&s.clock.ticks===mark307.t&&s.clock.month===mark307.m&&s.year===mark307.y;}
function abs307(t){return s.year*12+s.clock.month+(t-s.clock.ticks)+(inMonth307()?1:0);}
function cal307(t){return ((abs307(t)%12)+12)%12;}
function yr307(t){return Math.floor(abs307(t)/12);}
function mo307(t){const m=cal307(t),y=yr307(t);return {n:months307[m].toLowerCase(),i:'в '+monthsIn307[m],g:monthsOf307[m]+' '+y,y,m,label:months307[m].toLowerCase()+' '+y};}

// Подстановки. [м|ж] — герой; <м|ж> — o.p; {м|ж} — o.par.
function fill307(text,o={}){
 const p=o.p||null,par=o.par||null,fp=o.fem!=null?!!o.fem:p?.gender==='f',fq=par?.gender==='f';
 const R=par?(roles307[par.role]||{R:nm307(par),r:nm307(par)}):{R:'',r:''};
 const tok={N:o.N??nm307(p),F:o.F??'',Fw:o.Fw??'',X:o.X??'',K:o.K??'',Mi:o.Mi??'',Mg:o.Mg??'',Mn:o.Mn??'',Ml:o.Ml??'',Z:o.Z??'',P:o.P??'',S:o.S??'',Y:o.Y??'',I:o.I??'',R:R.R,r:R.r};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she307()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fp?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>fq?f:m)
  .replace(/\{(N|F|Fw|X|K|Mi|Mg|Mn|Ml|Z|P|S|Y|I|R|r)\}/g,(_,k)=>tok[k]??'');
}
// Запись «Истории» (тег «Лагерь»): true — запись попала в «Историю».
function rec307(pair,o,text){
 if(!Array.isArray(pair))return false;
 const before=s.log?.[0];
 log(fill307(pair[0],o),text!=null?text:fill307(pair[1],o),'Лагерь',false);
 return !!s.log?.length&&s.log[0]!==before;
}

// ---------- Состояние ----------
function st307(){
 if(!s)return null;
 if(!s.camps307||typeof s.camps307!=='object')s.camps307={v:1,since:tick307(),promises:[],hero:{plans:[],year:null,last:null}};
 const st=s.camps307;st.promises??=[];st.hero??={plans:[],year:null,last:null};st.hero.plans??=[];
 return st;
}
function stRead307(){return s?.camps307||{promises:[],hero:{plans:[]}};}
// Память ребёнка героя-родителя: обещания, прошлая смена, «больше не поеду», «хочу снова».
function mem307(p){
 if(!p)return {};
 p.camps307??={broken:0,kept:0,last:null,no:null,again:null};
 return p.camps307;
}
function memRead307(p){return p?.camps307||{broken:0,kept:0,last:null,no:null,again:null};}

// ---------- Страна и смены ----------
function cc307(cc){return camps307Country[cc]||camps307Country.nl;}
function kinds307(cc){return String(cc307(cc).k||'').split(' ').filter(k=>camps307Kinds[k]);}
function season307(cc,m){const C=cc307(cc);if((C.sm||[]).includes(m))return {key:'summer',f:'dsa'};const f=C.ex?.[m];return f?{key:'other',f}:null;}
const fmtOf307={d:'day',s:'stay',a:'abroad'};
function abroadList307(cc,kind){
 const list=(camps307Abroad[kind]||[]).filter(x=>x!==cc&&countries[x]);
 if(kind!=='lang')return list;
 const L=typeof country16!=='undefined'?country16[cc]?.[0]:null;
 const other=list.filter(x=>!(typeof country16!=='undefined'&&L&&country16[x]?.[0]===L));
 return other.length?other:list;
}
function mkShift307(cc,kind,fmt,t,a,season){
 const id=[cc,kind,fmt,a].join('|'),K=camps307Kinds[kind];
 let dest=cc;
 if(fmt==='abroad'){const list=abroadList307(cc,kind);if(!list.length)return null;dest=pick307(list,'dest|'+id);}
 const own=(typeof cities!=='undefined'&&cities[dest])||[];
 let city=null;
 if(fmt==='stay'){const list=own.filter(c=>c!==residenceCity());city=pick307(list.length?list:own,'city|'+id)||null;}
 if(fmt==='abroad')city=pick307(own,'city|'+id)||null;
 return {id,cc,kind,fmt,t,a,dest,season,name:pick307(K.names,'name|'+id),city};
}
// Смены, которые уезжают на тике t (по стране cc).
function shiftsAt307(cc,t){
 const S=season307(cc,cal307(t));if(!S)return [];
 const a=abs307(t),out=[];
 for(const fl of S.f){
  const fmt=fmtOf307[fl];if(!fmt)continue;
  for(const kind of kinds307(cc)){
   if(kind==='sea'&&S.key!=='summer')continue;
   const sh=mkShift307(cc,kind,fmt,t,a,S.key);if(sh)out.push(sh);
  }
 }
 return out;
}
function upcoming307(cc=s.country,from=tick307()+1,n=camps307Cfg.horizon){
 const out=[];for(let t=from;t<from+n;t++)out.push(...shiftsAt307(cc,t));return out;
}
function shiftById307(id,cc=s.country){
 const [c0,kind,fmt,a]=String(id||'').split('|');if(c0!==cc)return null;
 const t=tick307()+(+a-abs307(tick307()));if(!Number.isFinite(t))return null;
 return shiftsAt307(cc,t).find(x=>x.id===id)||null;
}
// Цена смены — то, что спишет месяц отъезда (payExpense23): доля cost страны × формат × вид × курс (за границей).
function price307(sh){
 if(!sh)return Infinity;
 const F=camps307Formats[sh.fmt],K=camps307Kinds[sh.kind],C=cc307(sh.cc);
 const mul=sh.fmt==='day'?C.d:sh.fmt==='stay'?C.st:C.ab;
 const fx=sh.fmt==='abroad'?Math.max(.7,Math.min(1.6,fin307(typeof fxRate86==='function'?fxRate86(s.country,sh.dest):1)||1)):1;
 return Math.round(fin307(c()?.cost)*F.share*fin307(mul||1)*K.price*fx);
}
function kWord307(sh){
 const K=camps307Kinds[sh.kind];
 if(sh.fmt==='abroad')return K.adj+' лагерь '+(typeof inCountry27536==='function'?inCountry27536(sh.dest):'за границей');
 return K.adj+' лагерь, '+camps307Formats[sh.fmt].name;
}
function o307(sh,p,extra={}){
 const M=mo307(sh.t);
 return {p,X:sh.name,K:kWord307(sh),Mi:M.i,Mg:M.g,Mn:M.n,Ml:M.label,P:money307(price307(sh)),...extra};
}

// ---------- Дети героя-родителя ----------
function kids307(){try{return typeof ownChildren55==='function'?ownChildren55().filter(p=>p.age>=6&&p.age<18):[];}catch(e){return [];}}
function interests307(p){try{return (typeof childState55==='function'?(p.child55||childState55(p)).interests:null)||[];}catch(e){return [];}}
function knownFriends307(p){
 const a=p.child55||{};
 return (s.people||[]).filter(x=>x.alive&&(a.friends?.includes(x.id)||x.childFriend54===p.id||x.childFriend55===p.id)&&x.country===p.country&&Math.abs((x.age||0)-p.age)<=2&&x.age<18);
}
// После смены следующая — не раньше чем через camps307Cfg.gap месяцев (по любой смене ребёнка, и прежней тоже).
function nextAfter307(id){
 const ends=camps307Of(id).filter(t=>t.status==='completed'&&Number.isFinite(t.ended)).map(t=>t.ended);
 return ends.length?Math.max(...ends)+camps307Cfg.gap:null;
}
function camps307Of(id){return (s.family54?.camps||[]).filter(t=>t.child===id);}
function liveCamp307(id){return camps307Of(id).find(t=>['documents','planned','away'].includes(t.status))||null;}
function traitsOn307(){try{return typeof traitsOn2772!=='function'||traitsOn2772();}catch(e){return true;}}
// Хочет ли ребёнок эту смену: оценка и главная причина. Чистая функция.
function fit307(p,sh,o={}){
 const why=[];let v=0;
 const ints=interests307(p),K=camps307Kinds[sh.kind];
 const idx=Math.min(...(K.interest||[]).map(x=>{const i=ints.indexOf(x);return i<0?9:i;}));
 const iw=idx===0?.25:idx===1?.12:idx===2?0:-.1;v+=iw;
 if(iw>0)why.push(['interest',iw,{I:camps307Interest[ints[idx]]||''}]);else if(iw<0)why.push(['other',iw]);
 if(sh.fmt!=='day'&&p.age<8){v-=.25;why.push(['young',-.25]);}else if(sh.fmt!=='day'&&p.age<10){v-=.1;why.push(['young',-.1]);}
 if(sh.fmt==='day'&&p.age>=14){v-=.15;why.push(['teenDay',-.15]);}
 if(traitsOn307()&&typeof trait2772==='function'){
  const so=fin307(trait2772(p,'social.mood'))*.05;v+=so;if(so<=-.05)why.push(['shy',so]);else if(so>=.05)why.push(['social',so]);
  v+=(fin307(trait2772(p,'trip.mood'))-1)*.3;
 }
 const M=memRead307(p),L=M.last;
 if(M.no!=null&&M.no>tick307()){v-=.45;why.push(['bad',-.45,{X:L?.name||''}]);}
 else if(L&&L.out==='bad'){v-=.25;why.push(['bad',-.25,{X:L.name}]);}
 else if(L&&L.out==='early'){v-=.15;why.push(['bad',-.15,{X:L.name}]);}
 if(L&&L.out==='best'&&L.kind===sh.kind){v+=.15;why.push(['again',.15]);}
 if(o.friend){v+=.15;why.push(['friend',.15]);}
 if(M.broken>0)v+=.05; // обещанную смену ждут
 const wish=v>=.1?'yes':v>=-.15?'meh':'no';
 why.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 const top=wish==='yes'?why.find(w=>w[1]>0):wish==='no'?why.find(w=>w[1]<0):why[0];
 return {v,wish,why:top?fill307(camps307T.why[top[0]],{p,Y:years(p.age),...(top[2]||{})}):camps307T.why.none};
}
// Почему записать нельзя (коды и тексты). Чистая функция.
function why307(child,sh){
 const p=kids307().find(x=>x.id===child)||(typeof living==='function'?living(child):null),out=[];
 const add=(code,text)=>out.push({code,text});
 if(!p||!p.alive||p.age<6||p.age>=18||s.age<18||s.dead||!(typeof ownChild53==='function'&&ownChild53(p))){add('kid','Нужен свой ребёнок 6–17 лет');return out;}
 if(!sh){add('gone','Смена уже прошла');return out;}
 const F=camps307Formats[sh.fmt],K=camps307Kinds[sh.kind],min=Math.max(F.min,K.min);
 if(p.age<min)add('age','С '+years(min));
 if(sh.t<tick307()+F.lead)add('lead',sh.fmt==='abroad'?'Документы за границу — за два месяца до смены':'Смена уже прошла');
 if(typeof childLocal55==='function'&&!childLocal55(p))add('far','Ребёнок живёт не с вами');
 const live=liveCamp307(child);
 if(live)add('busy','Смена уже запланирована: отъезд — '+mo307(live.departure).n);
 const next=nextAfter307(child);
 if(!live&&next!=null&&sh.t<next)add('gap','Следующая смена — с '+mo307(next).g);
 try{if(typeof tripTicksSoc270==='function'&&tripTicksSoc270(child).includes(sh.t))add('trip','В месяц смены ребёнок едет в семейную поездку');}catch(e){}
 const fee=price307(sh),free=Math.max(0,fin307(typeof expenseAvailable231==='function'?expenseAvailable231():s.cash));
 if(free<fee)add('money','Не хватает на смену и дорогу: нужно '+money307(fee)+', свободно '+money307(free));
 return out;
}
// Записать на смену (кнопка окна, просьба ребёнка, обещание). Деньги — в месяц отъезда.
function book307(child,sh,o={}){
 if(!sh||why307(child,sh).length)return null;
 const p=living(child),F=camps307Formats[sh.fmt],fee=price307(sh);
 const camp={id:id16('camp'),child,kind:F.kind,country:sh.dest,home:s.country,city:residenceCity(),fee,
  status:sh.fmt==='abroad'?'documents':'planned',departure:sh.t,roll:.5,
  v307:{sid:sh.id,kind:sh.kind,fmt:sh.fmt,name:sh.name,place:sh.city,a:sh.a,season:sh.season,cc:sh.cc,
   forced:!!o.forced,friend:o.friend||null,promise:null,booked:tick307()}};
 family54().camps.push(camp);
 // Обещание этому ребёнку: смена в пределах трёх месяцев от обещанной — выполняется ею.
 const pr=stRead307().promises.find(x=>x.child===child&&x.status==='open'&&sh.t<=x.due+3);
 if(pr){pr.status='booked';pr.camp=camp.id;camp.v307.promise=pr.id;}
 rec307(camps307T.rec.booked,o307(sh,p));
 if(typeof save==='function')save();
 return camp;
}

// Дневной лагерь ребёнка до 12 лет — ваши часы дороги: не помещаются в неделю — окно «Неделя не сходится» (gate276).
function dayGate307(p,sh,go,back){
 if(sh&&sh.fmt==='day'&&p&&p.age<12&&typeof gate276==='function'&&!gate276({label:'Дневной лагерь · отвозить',hours:camps307Cfg.dayRoad,area:'family',go,back}))return false;
 return go();
}

// ---------- Окно выбора смены (вместо campChildMenu54) ----------
let draft307={fmt:'all'}; // фильтр окна: в сохранение не пишется
function choices307(p){
 const all=upcoming307(s.country);
 const f=draft307.fmt;
 return all.filter(sh=>f==='all'||sh.fmt===f).map(sh=>({sh,fit:fit307(p,sh),why:why307(p.id,sh)}))
  .sort((a,b)=>(!!a.why.length)-(!!b.why.length)||(b.fit.v-a.fit.v)||(a.sh.t-b.sh.t));
}
function shiftLabel307(sh){
 const M=mo307(sh.t);
 return M.label.charAt(0).toUpperCase()+M.label.slice(1)+' · «'+sh.name+'» · '+kWord307(sh)+' · '+money307(price307(sh));
}
// Подписи в списках карточки — с обычными пробелами: карточка сравнивает их так (в цене — неразрывный пробел).
function norm307(l){return l instanceof RegExp?l:String(l??'').replace(/\s+/g,' ').trim();}
function card307(kind,title,build){return typeof nextCard273!=='undefined'?{kind,area:'Семья',title,h2:'hide',build:ctx=>{const c=build(ctx);for(const k of ['main','settings','foot'])if(Array.isArray(c[k]))c[k]=c[k].map(norm307);return c;}}:null;}
function show307(card,title,text,opts){
 if(card)nextCard273=card;
 try{return show(title,card?'':text,opts);}finally{if(card)nextCard273=null;}
}
function campChildMenu307(child){
 const p=kids307().find(x=>x.id===child);
 if(!p)return B307.campChildMenu54(child);
 const list=choices307(p),C=camps307Cfg.show,top=list.slice(0,C.main+C.more);
 const ints=interests307(p).slice(0,2).map(x=>camps307Interest[x]).filter(Boolean);
 const sub=fill307(ints.length?camps307T.pickSub:camps307T.pickSubNo,{p,Y:years(p.age),I:ints.join(', ')});
 const opts=top.map(x=>({label:shiftLabel307(x.sh),hint:x.why.length?x.why[0].text:fill307('{N}: ',{p})+camps307T.wish[x.fit.wish]+' — '+x.fit.why,fn:()=>shiftMenu307(child,x.sh.id)}));
 const filters=Object.entries(camps307T.filters).map(([k,l])=>({label:l,disabled:draft307.fmt===k,why:draft307.fmt===k?'Уже показаны':'',fn:()=>{draft307.fmt=k;campChildMenu307(child);}}));
 const all=[...opts,...filters];
 const M=memRead307(p),last=M.last,pr=stRead307().promises.find(x=>x.child===child&&['open','booked'].includes(x.status));
 const main=top.filter(x=>!x.why.length).slice(0,C.main).map(x=>shiftLabel307(x.sh));
 const card=card307('camp307',camps307T.pickTitle,()=>{
  const c={rows:[],need:[],more:[],main,settings:Object.values(camps307T.filters),settingsTitle:'Какие смены',foot:[],text:false,sub};
  const live=liveCamp307(child);
  if(live)c.rows.push({label:'Уже записаны',value:'«'+(live.v307?.name||countries[live.country]?.name||'смена')+'» — '+mo307(live.departure).label});
  if(pr)c.rows.push({label:'Обещано',value:'«'+pr.name+'» — '+mo307(pr.due).label});
  if(last)c.rows.push({label:'Прошлая смена',value:'«'+last.name+'»',note:({best:'лучшее, что было',ok:'нормально',bad:'больше не хочет',early:'забрали раньше'})[last.out]||''});
  if(!list.length)c.need.push({text:camps307T.noShifts});
  c.more.push({title:'Как устроено',text:'Смена — месяц. Дневной лагерь снимает половину ухода за ребёнком, смена с проживанием — весь месяц. За границу документы оформляют за два месяца. Деньги списываются в месяц отъезда, до этого отменить можно бесплатно.'});
  return c;
 });
 return show307(card,camps307T.pickTitle,sub,all.length?all:[{label:'Закрыть',fn:()=>{}}]);
}
function shiftMenu307(child,sid){
 const p=kids307().find(x=>x.id===child),sh=shiftById307(sid);
 if(!p||!sh)return campChildMenu307(child);
 const fit=fit307(p,sh),why=why307(child,sh),fee=price307(sh),o=o307(sh,p),M=mo307(sh.t);
 const friends=sh.fmt!=='day'?knownFriends307(p):[],F=friends[0]||null;
 const dayAlt=sh.fmt==='stay'?shiftsAt307(s.country,sh.t).find(x=>x.fmt==='day'&&x.kind===sh.kind):null;
 const go=(o2,x=sh)=>dayGate307(p,x,()=>{const cmp=book307(child,x,o2);if(cmp&&typeof campsMenu54==='function')campsMenu54();},()=>shiftMenu307(child,sid));
 const opts=[];
 const bookL=fill307(fit.wish==='no'?camps307T.insist:camps307T.book,o);
 opts.push({label:bookL,disabled:!!why.length,why:why[0]?.text,fn:()=>go({forced:fit.wish==='no'})});
 if(fit.wish!=='yes'&&dayAlt){const w2=why307(child,dayAlt);opts.push({label:camps307T.dayInstead,disabled:!!w2.length,why:w2[0]?.text,hint:w2.length?'':'«'+dayAlt.name+'» · '+money307(price307(dayAlt)),fn:()=>go({},dayAlt)});}
 if(fit.wish!=='yes'&&F){const L=fill307(camps307T.withFriend,{F:nm307(F)});opts.push({label:L,disabled:!!why.length,why:why[0]?.text,hint:why.length?'':'вдвоём не страшно',fn:()=>go({friend:F.id})});}
 opts.push({label:camps307T.back,fn:()=>campChildMenu307(child)});
 const place=sh.fmt==='day'?'в вашем городе':(sh.city?sh.city+(sh.fmt==='abroad'?', '+(countries[sh.dest]?.name||''):''):(sh.fmt==='abroad'?countries[sh.dest]?.name:'за городом'));
 const title='Смена «'+sh.name+'»';
 const card=card307('camp307s',title,()=>{
  const c={rows:[],need:[],more:[],main:opts.filter(x=>x.label!==camps307T.back).map(x=>x.label),foot:[camps307T.back],text:false};
  c.sub=camps307Kinds[sh.kind].name+' · '+camps307Formats[sh.fmt].name;
  c.rows.push({label:'Когда',value:M.label.charAt(0).toUpperCase()+M.label.slice(1),note:'месяц'});
  c.rows.push({label:'Где',value:place||''});
  c.rows.push({label:'Цена',value:money307(fee),note:'с дорогой и питанием · спишется '+M.i+' '+M.y});
  c.rows.push({label:'Получите',value:camps307T.care[sh.fmt]});
  c.rows.push({label:fill307('{N}',{p}),value:camps307T.wish[fit.wish],note:fit.why});
  if(sh.fmt==='abroad')c.chance={label:'Документы',p:1-camps307Cfg.docFail,note:'согласуют за месяц до смены'};
  for(const w of why)c.need.push({text:w.text,short:w.text});
  c.more.push({title:'Как устроено',text:'Оплата — в месяц отъезда, до этого отменить можно бесплатно. Если ребёнок против, смена может пройти тяжело — посреди неё бывает звонок «заберите меня».'});
  return c;
 });
 return show307(card,title,o.K+', '+o.Mg+'. '+money307(fee)+'.',opts);
}
campChildMenu54=function(child,...rest){
 try{return campChildMenu307(child);}catch(e){window.__err307=String(e&&e.stack||e);console.error(e);return B307.campChildMenu54.call(this,child,...rest);}
};

// ---------- Просьба ребёнка (children55) ----------
let ctx307=null; // смена просьбы, пока работают campWhy54 / campQuote54 / bookCamp54
function reqShift307(q){
 const sh=q?.shift307;if(!sh)return null;
 const x=shiftById307(sh.id,sh.cc); // смена прошла или другая страна — прежний объект (why307 скажет почему)
 return x?{...x,name:sh.name||x.name}:sh;
}
function withCtx307(q,fn){
 const prev=ctx307;ctx307=q?.v307?{q,sh:reqShift307(q)}:null;
 try{return fn();}finally{ctx307=prev;}
}
campWhy54=function(child,kind,country,...rest){
 if(ctx307&&ctx307.q.person===child){
  // Коды → прежние строки, которые знают обёртки (fixes27526: «Не хватает на смену и дорогу» + суммы).
  return why307(child,ctx307.sh).map(w=>w.code==='money'?'Не хватает на смену и дорогу':w.code==='busy'?'Смена уже запланирована':w.text);
 }
 return B307.campWhy54.call(this,child,kind,country,...rest);
};
campQuote54=function(kind,country,...rest){
 if(ctx307)return price307(ctx307.sh);
 return B307.campQuote54.call(this,kind,country,...rest);
};
bookCamp54=function(child,kind,country,...rest){
 if(ctx307&&ctx307.q.person===child)return !!book307(child,ctx307.sh,{friend:ctx307.q.friend307||null});
 return B307.bookCamp54.call(this,child,kind,country,...rest);
};
// Новая просьба о лагере: смена по интересу и возрасту (или «снова туда же»), текст — реплика ребёнка.
function reqPick307(p,again){
 const from=tick307()+2,list=upcoming307(s.country,from,8).filter(sh=>{const F=camps307Formats[sh.fmt],K=camps307Kinds[sh.kind];return p.age>=Math.max(F.min,K.min);});
 if(!list.length)return null;
 if(again?.sh)return again.sh;
 const want=p.age>=12&&h307('abroad|'+p.id+'|'+tick307())<.2?'abroad':p.age>=9?'stay':'day';
 const pool=list.filter(sh=>sh.fmt===want);
 const use=pool.length?pool:list.filter(sh=>sh.fmt!=='abroad');
 return use.map(sh=>({sh,v:fit307(p,sh).v+h307('req|'+p.id+'|'+sh.id)*.2})).sort((a,b)=>b.v-a.v)[0]?.sh||null;
}
let again307=null; // { kind, fmt, friend } — просьба «снова»
if(B307.childOffer55)childOffer55=function(p,kind,...rest){
 const q=B307.childOffer55.call(this,p,kind,...rest);
 try{
  if(q?.kind==='camp'&&p&&!s.dead){
   const ag=again307&&again307.child===p.id?again307:null;
   const sh=reqPick307(p,ag);
   if(sh){
    const old=q.text,M=memRead307(p),fr=ag?.friend?living(ag.friend):null;
    q.v307=1;q.shift307=sh;q.campKind=camps307Formats[sh.fmt].kind;q.country=sh.dest;
    if(fr&&fr.alive)q.friend307=fr.id;
    const o=o307(sh,p,{F:fr?nm307(fr):''});
    const said=ag?(fr?camps307T.req.againF:camps307T.req.again):camps307T.req.base;
    q.text=(M.broken>0&&!ag?fill307(camps307T.req.broken,o):'')+fill307(said,o)+fill307(camps307T.req.facts,o);
    const e=(s.log||[]).find(x=>x?.ref?.id===q.id);if(e&&e.text===old)e.text=q.text;
   }
  }
 }catch(e){window.__err307=String(e&&e.stack||e);console.error(e);}
 return q;
};
// Лагерь не просят: пока смена записана, обещание висит, после плохой смены («больше не поеду»).
if(B307.childKinds55)childKinds55=function(p,...rest){
 const k=B307.childKinds55.call(this,p,...rest);
 try{
  if(Array.isArray(k)&&k.includes('camp')&&p){
   const M=memRead307(p),t=tick307();
   const block=M.no!=null&&M.no>t||!!liveCamp307(p.id)||stRead307().promises.some(x=>x.child===p.id&&['open','booked'].includes(x.status));
   if(block)return k.filter(x=>x!=='camp');
  }
 }catch(e){console.error(e);}
 return k;
};
if(B307.childRequestWhy55)childRequestWhy55=function(q,...rest){
 return q?.kind==='camp'&&q.v307?withCtx307(q,()=>B307.childRequestWhy55.call(this,q,...rest)):B307.childRequestWhy55.call(this,q,...rest);
};
if(B307.respondChild55)respondChild55=function(id,choice,...rest){
 const q=typeof childhood55==='function'?childhood55().requests.find(x=>x.id===id):null;
 return q?.kind==='camp'&&q.v307?withCtx307(q,()=>B307.respondChild55.call(this,id,choice,...rest)):B307.respondChild55.call(this,id,choice,...rest);
};
// Ближайшая смена для обещания: тот же вид и формат (иначе тот же формат, иначе дневной), не раньше чем через два
// месяца, не раньше смены, о которой просили, и не раньше чем через полгода после прошлой (и записанной) смены.
function promiseShift307(p,want){
 const live=liveCamp307(p.id),from=Math.max(tick307()+2,live?(live.departure+camps307Cfg.gap):0,nextAfter307(p.id)??0,Number.isFinite(want?.t)&&want.t>tick307()?want.t:0);
 const list=upcoming307(s.country,from,camps307Cfg.horizon).filter(sh=>{const F=camps307Formats[sh.fmt],K=camps307Kinds[sh.kind];return p.age+Math.floor((sh.t-tick307())/12)>=Math.max(F.min,K.min);});
 return list.find(sh=>sh.kind===want?.kind&&sh.fmt===want?.fmt)||list.find(sh=>sh.fmt===want?.fmt)||list.find(sh=>sh.fmt==='day')||list[0]||null;
}
function promiseWhy307(p){
 if(stRead307().promises.some(x=>x.child===p.id&&['open','booked'].includes(x.status)))return camps307T.promiseOpen;
 return '';
}
function makePromise307(q){
 const p=living(q.person);if(!p)return false;
 const sh=promiseShift307(p,q.shift307);if(!sh)return false;
 const st=st307(),pr={id:id16('camp-promise'),child:p.id,sid:sh.id,kind:sh.kind,fmt:sh.fmt,name:sh.name,dest:sh.dest,cc:s.country,due:sh.t,made:tick307(),status:'open',req:q.id};
 st.promises.push(pr);st.promises=st.promises.slice(-40);
 q.status='answered';q.choice='promise307';q.answered=tick307();q.promise307=pr.id;
 rel307(p,{trust:1,strain:-1});
 try{if(typeof childNote55==='function')childNote55(p,'Родитель пообещал лагерь: «'+sh.name+'», '+mo307(sh.t).label);}catch(e){}
 if(typeof save==='function')save();
 return true;
}
if(B307.childRequestMenu55)childRequestMenu55=function(id,...args){
 const q=typeof childhood55==='function'?childhood55().requests.find(x=>x.id===id):null;
 if(!(q?.kind==='camp'&&q.v307&&typeof childRequestActive55==='function'&&childRequestActive55(q)))return B307.childRequestMenu55.call(this,id,...args);
 return withCtx307(q,()=>{
  const old=show;let done=false;
  show=function(title,text,opts,...rest){
   if(!done&&title===q.title&&Array.isArray(opts)){
    done=true;
    try{
     const p=living(q.person),sup=opts.find(o=>o?.label==='Разрешить и организовать');
     if(sup&&!sup.disabled){sup.hint=sup.hint||'«'+q.shift307.name+'» · '+mo307(q.shift307.t).label+' · '+money307(price307(ctx307.sh));const f0=sup.fn,sh=ctx307.sh;sup.fn=()=>dayGate307(p,sh,()=>f0(),()=>childRequestMenu55(id));}
     if(sup?.disabled&&p){
      const sh=promiseShift307(p,q.shift307),pw=promiseWhy307(p);
      const L=sh?fill307(camps307T.promiseOpt,o307(sh,p)):camps307T.promiseOpt.replace(' · {Ml}','');
      opts=[...opts,{label:L,disabled:!sh||!!pw,why:!sh?camps307T.promiseNone:pw,hint:!sh||pw?'':fill307(camps307T.promiseHint,o307(sh,p)),
       fn:()=>{if(makePromise307(q)&&typeof childLifeMenu55==='function')childLifeMenu55();}}];
     }
    }catch(e){console.error(e);}
   }
   return old.call(this,title,text,opts,...rest);
  };
  try{return B307.childRequestMenu55.call(this,id,...args);}finally{show=old;}
 });
};

// ---------- Обещание: «Ожидают ответа» ----------
function promiseItem307(pr){
 const p=living(pr.child);if(!p||!p.alive||pr.status!=='open'||s.dead||s.age<18)return null;
 const it={ref:{kind:'camp307',id:pr.id},q:pr,title:fill307(camps307T.item,{p}),note:fill307(camps307T.itemNote,{X:pr.name,Mg:mo307(pr.due).g,Ml:mo307(pr.due).label}),expires:pr.due};
 if(typeof snoozed270==='function'&&snoozed270(it.ref,pr))return null;
 return it;
}
decisionItems24=function(...args){
 const list=B307.decisionItems24.apply(this,args);
 try{
  if(!Array.isArray(list)||!s?.camps307)return list;
  const add=s.camps307.promises.map(promiseItem307).filter(Boolean);
  if(!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){return ref?.kind==='camp307'?(stRead307().promises.find(x=>x.id===ref.id)||null):B307.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='camp307'?!!stRead307().promises.find(x=>x.id===ref.id&&x.status==='open'&&promiseItem307(x)):B307.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){return kind==='camp307'?promiseMenu307(id):B307.openDecision24.call(this,kind,id,...a);};
if(B307.topic270)topic270=function(ref,q,...a){return ref?.kind==='camp307'?'camp307:'+(q?.child||ref.id):B307.topic270.call(this,ref,q,...a);};
function promiseMenu307(id){
 const pr=stRead307().promises.find(x=>x.id===id),p=pr&&living(pr.child);
 if(!pr||!p)return;
 if(pr.status==='open'&&pr.cc&&pr.cc!==s.country){movePromise307(pr);if(pr.status!=='open'){if(typeof render==='function')render();return;}}
 const sh0=shiftById307(pr.sid),sh=sh0?{...sh0,name:pr.name}:null;
 const o=sh?o307(sh,p):{p,X:pr.name,Mg:mo307(pr.due).g,Ml:mo307(pr.due).label,K:kWord307({kind:pr.kind,fmt:pr.fmt,dest:pr.dest||s.country}),P:''};
 const open=pr.status==='open';
 const why=!open?[{code:'booked',text:'Смена уже записана — её видно в «Детских лагерях»'}]:sh?why307(p.id,sh):[{code:'gone',text:'Смена уже прошла'}];
 const bookTo=()=>{const k=book307(p.id,sh,{});if(k&&typeof campsMenu54==='function')campsMenu54();};
 const opts=[
  {label:sh?fill307(camps307T.promiseBook,o):camps307T.promiseBook.replace(' · {P}',''),disabled:!!why.length,why:why[0]?.text,fn:()=>dayGate307(p,sh,bookTo,()=>promiseMenu307(id))},
  {label:camps307T.promiseOther,fn:()=>campChildMenu307(p.id)},
  {label:camps307T.promiseBreak,disabled:!open,why:open?'':'Смена уже записана: отменить её можно в «Детских лагерях»',hint:open?'доверие упадёт':'',fn:()=>{breakPromise307(pr,'told');if(typeof render==='function')render();}}
 ];
 const title=fill307(camps307T.promiseTitle,{p}),sub=fill307(camps307T.promiseSub,o);
 const card=card307('camp307p',title,()=>{
  const c={rows:[],need:[],more:[],main:[opts[0].label],settings:[camps307T.promiseOther],settingsTitle:'Ещё',foot:[camps307T.promiseBreak],text:false,sub};
  if(sh){c.rows.push({label:'Цена',value:money307(price307(sh)),note:'спишется в месяц отъезда'});}
  c.rows.push({label:'Записать',value:'до конца '+mo307(pr.due-(pr.fmt==='abroad'?2:1)).g});
  for(const w of why)c.need.push({text:w.text,short:w.text});
  return c;
 });
 return show307(card,title,sub,opts);
}
function breakPromise307(pr,how){
 if(!pr||pr.status!=='open')return; // записанное обещание не нарушают: смену отменяют в «Детских лагерях»
 const p=living(pr.child);pr.status='broken';pr.ended=tick307();
 if(!p||!p.alive)return;
 const P=camps307Cfg.promise,M=mem307(p);
 M.broken=(M.broken||0)+1;
 rel307(p,{trust:P.trust,strain:P.strain});
 try{const a=p.child55;if(a)a.openness=Math.max(.05,fin307(a.openness)-P.openness);}catch(e){}
 try{remember(p,'обещали лагерь «'+pr.name+'» — не поехал'+(p.gender==='f'?'а':''));}catch(e){}
 rec307(how==='told'?camps307T.rec.told:camps307T.rec.broken,{p,X:pr.name});
}

// ---------- Ход месяца: отъезд, возвращение, документы (до денег месяца) ----------
familyBeginMonth54=function(...args){
 if(s?.clock)mark307={t:s.clock.ticks,m:s.clock.month,y:s.year};
 return B307.familyBeginMonth54.apply(this,args);
};
campBegin54=function(...args){
 try{campsMonth307();}catch(e){window.__err307=String(e&&e.stack||e);console.error(e);}
 const z=typeof family54==='function'?family54():null;
 if(!z||!z.camps.some(t=>t.v307))return B307.campBegin54.apply(this,args);
 const all=z.camps;z.camps=all.filter(t=>!t.v307); // смены 307 прежний код не видит
 try{return B307.campBegin54.apply(this,args);}finally{z.camps=all;}
};
function campsMonth307(){
 const z=family54(),t=tick307(),st=st307();
 if(st.lastBegin===t)return;
 st.lastBegin=t;
 for(const cp of z.camps){
  if(!cp.v307||!['planned','documents','away'].includes(cp.status))continue;
  const V=cp.v307,p=living(cp.child),o={p,X:V.name,K:kWordCamp307(cp),Mg:mo307(cp.departure).g,Mn:mo307(cp.departure).n};
  if(cp.status==='away'){if(t>=cp.ends)finishCamp307(cp,p);continue;}
  if(!p||!p.alive||p.age>=18||p.country!==cp.home||s.country!==cp.home||residenceCity()!==cp.city||s.dead){cp.status='cancelled';cp.reason='move';continue;}
  // Документы за границу — за месяц до отъезда.
  if(cp.status==='documents'&&t>=cp.departure-1){
   if(h307('doc|'+cp.id)<camps307Cfg.docFail){cp.status='refused';rec307(camps307T.rec.docs,o);continue;}
   cp.status='planned';
  }
  if(t<cp.departure)continue;
  if(p.child55?.illness?.status==='active'){cp.status='cancelled';cp.reason='Болезнь ребёнка перед отъездом';rec307(camps307T.rec.ill,o);continue;}
  if(!payExpense23(cp.fee,'Детский лагерь · '+p.name,cp.id)){cp.status='cancelled';cp.reason='money';rec307(camps307T.rec.noMoney,o);continue;}
  cp.paid=true;cp.status='away';cp.departed=t;cp.ends=t+1;
  V.out=outcome307(cp,p);
  const pr=V.promise?st.promises.find(x=>x.id===V.promise):null;
  if(pr&&pr.status==='booked'){pr.status='kept';pr.ended=t;const M=mem307(p);M.kept=(M.kept||0)+1;rel307(p,{trust:camps307Cfg.promise.kept});rec307(camps307T.rec.kept,o);}
  rec307(V.fmt==='day'?camps307T.rec.awayDay:camps307T.rec.away,o);
  // «Заберите меня» — посреди смены с проживанием, если смена не задалась.
  if(V.out==='bad'&&V.fmt!=='day'&&(p.age<=camps307Cfg.call.age||h307('call|'+cp.id)<camps307Cfg.call.share))s.pending.push({type:'call307',personId:p.id,campId:cp.id,t});
 }
 heroBegin307(st,t);
}
function kWordCamp307(cp){const V=cp.v307;return kWord307({kind:V.kind,fmt:V.fmt,dest:cp.country});}
// Исход смены: лучшее / нормально / плохо — по оценке ребёнка (fit307) на момент отъезда и зерну.
function outcome307(cp,p){
 const V=cp.v307,sh={kind:V.kind,fmt:V.fmt,t:cp.departure,cc:V.cc||cp.home,id:V.sid};
 let v=.55+fit307(p,sh,{friend:!!V.friend}).v+(h307('out|'+cp.id)-.5)*.6;
 if(V.forced)v-=.2;
 return v>=camps307Cfg.out.best?'best':v>=camps307Cfg.out.ok?'ok':'bad';
}
function finishCamp307(cp,p){
 const V=cp.v307,t=tick307();
 cp.status='completed';cp.ended=t;
 if(!p||!p.alive)return;
 const out=V.out||'ok',eff=V.call==='calmed'?'ok':out,season=V.season==='summer'?'summer':'other';
 const o={p,X:V.name,S:camps307T.season[season]};
 try{remember(p,'побывал'+(p.gender==='f'?'а':'')+' в лагере «'+V.name+'»');}catch(e){}
 p.campHistory54??=[];p.campHistory54.push({country:cp.country,tick:t,v307:V.kind,out:eff});
 if(cp.kind==='abroad'){try{p.languages54??={};const lang=country16[cp.country][0];p.languages54[lang]=Math.min(6,(p.languages54[lang]||0)+(V.kind==='lang'?.15:.08));}catch(e){}}
 let story=pick307(camps307T.story[V.call==='calmed'?'calmed':V.call==='sulk'?'sulk':out]||camps307T.story.ok,'story|'+cp.id);
 // Друг из смены — человек в игре (как прежний лагерь: childFriend54).
 let friend=V.friend?living(V.friend):null;
 if(!friend&&h307('friend|'+cp.id)<(camps307Cfg.friend[eff]??0)){
  friend=calm307(()=>{const f=person('Друг ребёнка',p.age,undefined,cp.country);f.city18=V.fmt==='day'?cp.city:cp.country===cp.home?(V.place||cp.city):(cities[cp.country]?.[0]||null);f.childFriend54=p.id;s.people.push(f);try{enrichPerson(f);}catch(e){}return f;},'friend|'+p.id+'|'+cp.id);
  cp.friend=friend.id;
  try{remember(p,'лагерное знакомство: '+friend.name);}catch(e){}
  story+=fill307(camps307T.friendLine,{p,F:nm307(friend),Fw:friend.gender==='f'?'подруга':'друг'});
 }
 // Навык: интерес смены — ближе к первым (как секции).
 if(eff==='best'||eff==='ok'&&h307('skill|'+cp.id)<.5){
  try{const a=p.child55;const want=(camps307Kinds[V.kind].interest||[])[0];if(a&&Array.isArray(a.interests)&&want){a.interests=[want,...a.interests.filter(x=>x!==want)];}}catch(e){}
  story+=fill307(camps307T.skill[V.kind]||'',{p});
 }
 const M=mem307(p);
 M.last={t,kind:V.kind,fmt:V.fmt,name:V.name,out:eff,friend:friend?.id||null,forced:!!V.forced};
 rel307(p,{trust:(camps307Cfg.trust[eff]??0)+(V.forced&&eff==='bad'?camps307Cfg.trust.forced:0),strain:eff==='bad'?2:-1});
 if(eff==='bad'){M.no=t+camps307Cfg.no;M.again=null;story+=fill307(camps307T.noLine,{p});}
 else if(eff==='best'||h307('again|'+cp.id)<camps307Cfg.again.ok){
  M.again={kind:V.kind,fmt:V.fmt,name:V.name,friend:friend?.id||null,t};
  story+=friend?fill307(camps307T.againF,{F:nm307(friend)}):camps307T.againLine;
 }
 try{if(typeof childNote55==='function')childNote55(p,'Вернул'+(p.gender==='f'?'ась':'ся')+' из лагеря «'+V.name+'»');}catch(e){}
 rec307(camps307T.rec.back,o,fill307(story,o));
}
// Взяли домой посреди смены.
function takeHome307(cp,p){
 const V=cp.v307,t=tick307();
 V.out='early';V.call='took';cp.status='completed';cp.ended=t;cp.ends=t;
 if(!p)return;
 const M=mem307(p);M.last={t,kind:V.kind,fmt:V.fmt,name:V.name,out:'early',friend:null,forced:!!V.forced};M.no=t+Math.round(camps307Cfg.no/2);
 p.campHistory54??=[];p.campHistory54.push({country:cp.country,tick:t,v307:V.kind,out:'early'});
 rel307(p,{trust:2,strain:-1});
 rec307(camps307T.rec.early,{p,X:V.name});
}

// ---------- Окна очереди (их открывает camps307-win.js) ----------
function callWin307(q){
 const cp=(s.family54?.camps||[]).find(x=>x.id===q.campId),p=q.personId!=null?living(q.personId):null;
 if(!cp||!cp.v307||!p||cp.status!=='away'||tick307()>=cp.ends)return null;
 const T=camps307T.call,V=cp.v307,abroad=V.fmt==='abroad',o={p,X:V.name};
 return {title:T.title,text:fill307(T.text,o),opts:[
  {label:T.take,disabled:abroad,why:abroad?T.takeAbroad:'',hint:abroad?'':T.takeHint,fn:()=>takeHome307(cp,p)},
  {label:T.staff,hint:fill307(T.staffHint,o),fn:()=>{V.call=h307('call2|'+cp.id)<camps307Cfg.stayAfterCall+.15?'calmed':'sulk';}},
  {label:T.stay,hint:T.stayHint,fn:()=>{V.call=h307('call2|'+cp.id)<camps307Cfg.stayAfterCall?'calmed':'sulk';if(V.call==='sulk')rel307(p,{trust:-2});}}
 ]};
}
const win307={call307:callWin307,hero307:q=>heroWin307(q),heroCall307:q=>heroCallWin307(q)};
function openWin307(q){
 const skip=()=>{
  s.pending.shift();if(typeof save==='function')save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  if(typeof render==='function')render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{st307();v=win307[q.type]?.(q)||null;}catch(e){window.__err307=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err307=String(e&&e.stack||e);console.error(e);}}}));
 const vis=opts.map(o=>norm307(o.label));
 const card=typeof nextCard273!=='undefined'?{kind:'camp307w',area:'Семья',build:()=>({rows:[],need:[],more:[],main:vis.slice(),foot:[],text:false,sub:v.text,mainSecondary:true,moreHint:''})}:null;
 return show307(card,v.title,v.text,opts);
}

// ---------- Деньги: строка «Лагерь · Имя», monthlyBudget, еда дома ----------
// Смены, которые спишет месяц на тике t (запланированные к отъезду, или уже уехавшие в этот месяц).
function due307(t=tick307()){
 return (s?.family54?.camps||[]).filter(cp=>cp.v307&&cp.departure===t&&(['planned','documents'].includes(cp.status)||cp.status==='away'&&cp.departed===t&&cp.paid));
}
function dueSum307(t=tick307()){return due307(t).reduce((n,cp)=>n+fin307(cp.fee),0);}
if(B307.lines27514)lines27514=function(...args){
 const L=B307.lines27514.apply(this,args);
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&s.age>=18)for(const cp of due307()){
   const v=fin307(cp.fee);if(v>=.5)L.out.push({id:'camp307:'+cp.id,label:'Лагерь · '+(living(cp.child)?.name||'ребёнок'),v,note:'«'+cp.v307.name+'», '+camps307Formats[cp.v307.fmt].name});
  }
 }catch(e){console.error(e);}
 return L;
};
monthlyBudget=function(...args){
 const b=B307.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&s.age>=18&&!s.dead&&typeof at27514==='function'){
   const v=at27514(1,()=>dueSum307(tick307()));
   if(v>0){b.cost+=v;b.free-=v;b.camps307=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
// Смена с проживанием: месяц ребёнок ест не дома (еда — как в childBudget150; пособие остаётся). На тике расчёта —
// прогноз (at27514) и месяц видят одно.
function awayAt307(p,t){
 return (s?.family54?.camps||[]).some(cp=>cp.v307&&cp.child===p.id&&cp.v307.fmt!=='day'&&cp.departure<=t&&t<cp.departure+1&&
  (['planned','documents'].includes(cp.status)||cp.status==='away'));
}
if(B307.childBudget150)childBudget150=function(...args){
 const r=B307.childBudget150.apply(this,args);
 try{
  if(!r||!s?.family54?.camps?.some(cp=>cp.v307))return r;
  const t=tick307(),away=s.people.filter(p=>p.alive&&p.age<18&&(typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок')&&p.country===s.country&&(!p.city18||p.city18===residenceCity())&&awayAt307(p,t)&&!(typeof awayLong289==='function'&&awayLong289(p)));
  if(!away.length)return r;
  const unit=c().cost/12,cost=away.reduce((n,p)=>n+unit*(p.age<3?.21:p.age<6?.17:p.age<12?.18:.23),0);
  return {...r,count:Math.max(0,r.count-away.length),cost:r.cost-cost,adjustment:r.adjustment-cost};
 }catch(e){console.error(e);}
 return r;
};
// Секции не платятся за ребёнка на смене (childClubMonth55 по campAway54). В прогнозе на месяц отъезда смена ещё
// 'planned' — вычитаем её по тику, как еду (kidClubs27514: строки «Финансов», прогноз, monthlyBudget).
function campAt307(p,t){
 return (s?.family54?.camps||[]).some(cp=>cp.v307&&cp.child===p.id&&cp.departure<=t&&t<cp.departure+1&&['planned','documents','away'].includes(cp.status));
}
if(typeof kidClubs27514==='function'){
 const base=kidClubs27514;
 kidClubs27514=function(...args){
  const n=base.apply(this,args);
  try{
   if(!s?.family54?.camps?.some(cp=>cp.v307)||typeof ownChildren55!=='function')return n;
   const t=tick307();let off=0;
   for(const p of ownChildren55()){
    const a=p.child55;if(!a||!childLocal55(p)||campAway54(p.id)||a.illness?.status==='active'||!campAt307(p,t))continue;
    off+=a.clubs.filter(m=>m.status==='active'&&m.lastPaid!==t&&!(m.joined>=t)&&(typeof clubAgeForChild55!=='function'||clubAgeForChild55(p,m.type))&&p.country===m.country&&(p.city18||residenceCity())===m.city).reduce((x,m)=>x+c().cost*clubsCatalog19[m.type].fee,0);
   }
   return n-off;
  }catch(e){console.error(e);return n;}
 };
}
// Дневной лагерь ребёнка до 12 лет — ваша дорога (неделя 276, строка «Дети · секции и дорога»).
schedule23=function(...args){
 const q=B307.schedule23.apply(this,args);
 try{
  if(q&&s?.family54?.camps?.length&&s.age>=18){
   const t=tick307(),n=(s.family54.camps||[]).filter(cp=>cp.v307&&cp.v307.fmt==='day'&&cp.status==='away'&&cp.departed<=t&&t<cp.ends&&(living(cp.child)?.age??99)<12).length;
   if(n){const h=n*camps307Cfg.dayRoad;q.childTransport55=(q.childTransport55||0)+h;q.total=(q.total||0)+h;q.camp307=h;}
  }
 }catch(e){console.error(e);}
 return q;
};

// ---------- Обещания и «снова» — в конце месяца ----------
// Обещание переходит на ближайшую смену (того же вида и формата, иначе ближайшую подходящую): смену по обещанию
// отменили не вы (болезнь, документы, деньги, переезд) или вы переехали в другую страну. Подходящей смены нет —
// снимается без штрафа, с записью.
function movePromise307(pr){
 const p=living(pr.child);if(!p)return;
 const old=pr.name,sh=promiseShift307(p,{kind:pr.kind,fmt:pr.fmt,t:tick307()+1});
 if(!sh){pr.status='dropped';pr.ended=tick307();pr.camp=null;rec307(camps307T.rec.promiseDrop,{p,X:old});return;}
 Object.assign(pr,{status:'open',camp:null,sid:sh.id,kind:sh.kind,fmt:sh.fmt,name:sh.name,dest:sh.dest,cc:s.country,due:sh.t,moved:(pr.moved||0)+1});
 rec307(camps307T.rec.promiseMove,{...o307(sh,p),Z:old});
}
function promisesMonth307(st,t){
 for(const pr of st.promises){
  if(!['open','booked'].includes(pr.status))continue;
  const p=living(pr.child);
  if(!p||!p.alive||p.age>=18||s.age<18){pr.status='dropped';continue;}
  if(pr.status==='booked'){
   const cp=(s.family54?.camps||[]).find(x=>x.id===pr.camp);
   if(cp&&!['cancelled','refused'].includes(cp.status))continue;
   if(cp?.v307)cp.v307.promise=null;
   // Вы сами отменили смену («Детские лагеря») — обещание снова открыто с прежним сроком; иначе — перенос.
   if(cp&&cp.status==='cancelled'&&!cp.reason){pr.status='open';pr.camp=null;}
   else{movePromise307(pr);continue;}
  }
  if(pr.cc&&pr.cc!==s.country){movePromise307(pr);continue;}
  if(t>=pr.due)breakPromise307(pr,'late');
 }
}
function againMonth307(st,t){
 if(s.age<18||s.dead||typeof childOffer55!=='function')return;
 for(const p of kids307()){
  const M=p.camps307;if(!M?.again)continue;
  if(t-M.again.t<3)continue; // через несколько месяцев после смены
  if(M.no!=null&&M.no>t){M.again=null;continue;}
  if((typeof childhood55==='function'?childhood55().requests:[]).some(q=>q.person===p.id&&q.status==='offered'))continue;
  if(liveCamp307(p.id)){M.again=null;continue;}
  // Просится в тот же лагерь (вид, формат, название), когда до смены 2–5 месяцев; нет такой больше 15 месяцев — забыл.
  const near=upcoming307(s.country,t+2,4).filter(sh=>sh.kind===M.again.kind&&sh.fmt===M.again.fmt&&!why307(p.id,sh).some(w=>['age','far','lead','gap'].includes(w.code)));
  const sh0=near[0];
  if(!sh0){if(t-M.again.t>15)M.again=null;continue;}
  const sh={...sh0,name:M.again.name||sh0.name};
  const ag={...M.again,child:p.id,sh};M.again=null;
  again307=ag;
  try{calm307(()=>childOffer55(p,'camp'),'again|'+p.id);}finally{again307=null;}
 }
}

// ---------- Герой-ребёнок: родители отправляют в лагерь ----------
function heroParents307(){
 if(!s||s.age>=18)return [];
 try{if(typeof homeParents298==='function')return homeParents298();}catch(e){}
 if(s.housing?.mode!=='parents')return [];
 return (typeof parents17==='function'?parents17():[]).filter(p=>p.alive&&p.country===s.country);
}
function heroOk307(){const H=camps307Cfg.hero;return !!s&&!s.dead&&s.age>=H.from&&s.age<=H.to&&heroParents307().length>0;}
function heroKind307(){
 const ms=(s.clubs19?.memberships||[]).filter(m=>m.status==='active').map(m=>m.type);
 const ks=kinds307(s.country);
 const liked=ks.filter(k=>(camps307Kinds[k].interest||[]).some(x=>ms.includes(x)));
 return pick307(liked.length?liked:ks,'heroKind|'+yr307(tick307()));
}
function heroPlan307(){return stRead307().hero.plans.find(x=>['planned','away'].includes(x.status))||null;}
// Решают за lead месяцев до первого летнего месяца: смена — по деньгам семьи и доле страны.
function heroDecide307(st,t){
 const H=camps307Cfg.hero,C=cc307(s.country),first=(C.sm||[])[0];
 if(first==null||!heroOk307()||heroPlan307())return;
 if(cal307(t+H.lead)!==first)return;
 const y=yr307(t+H.lead);
 if(st.hero.year===y)return;
 st.hero.year=y;
 const pov=typeof pov298==='function'?(pov298().step||0):0;
 if(pov>=2)return;
 const bg=s.background==='high'?1.3:s.background==='low'?.7:1,last=st.hero.last;
 const chance=fin307(C.go)*bg*(pov===1?.4:1)*(last?.out==='bad'?.6:1);
 if(h307('heroGo|'+y)>=chance)return;
 const free=Math.max(0,fin307(typeof expenseAvailable231==='function'?expenseAvailable231():0));
 const months=(C.sm||[]).map(m=>t+H.lead+((m-first+12)%12)).filter(x=>x>t);
 const dep=pick307(months,'heroM|'+y);
 const kind=heroKind307(),all=shiftsAt307(s.country,dep).filter(x=>x.kind===kind);
 const f=(fmt)=>all.find(x=>x.fmt===fmt);
 let sh=null;
 if(s.background==='high'&&s.age>=12&&pov===0&&f('abroad')&&free>=4*price307(f('abroad'))&&h307('heroAb|'+y)<.2)sh=f('abroad');
 else if(s.age>=8&&pov===0&&f('stay')&&free>=3*price307(f('stay')))sh=f('stay');
 else if(f('day')&&free>=2*price307(f('day')))sh=f('day');
 if(!sh)return;
 const P=heroParents307()[0];
 const plan={id:'hero307-'+t,sid:sh.id,kind:sh.kind,fmt:sh.fmt,name:sh.name,dest:sh.dest,season:sh.season,dep:sh.t,fee:price307(sh),status:'planned',made:t,par:P?.id||null,forced:false,friend:null};
 st.hero.plans.push(plan);st.hero.plans=st.hero.plans.slice(-12);
 s.pending.push({type:'hero307',plan:plan.id,t});
}
function heroBegin307(st,t){
 for(const pl of st.hero.plans){
  if(pl.status==='planned'&&t>=pl.dep){
   // Решённая смена едет и после 16 (до 18), если вы живёте с родителями.
   if(!s||s.dead||s.age>=18||!heroParents307().length){pl.status='cancelled';continue;}
   const P=living(pl.par)||heroParents307()[0],o=heroO307(pl,P);
   if(!payExpense23(pl.fee,'Лагерь · «'+pl.name+'»','camp307h:'+pl.id)){pl.status='cancelled';rec307(camps307T.heroRec.noMoney,o);continue;}
   pl.status='away';pl.departed=t;pl.ends=t+1;
   pl.out=heroOutcome307(pl);
   rec307(camps307T.heroRec.away,o);
   if(pl.out==='bad'&&pl.fmt!=='day')s.pending.push({type:'heroCall307',plan:pl.id,t});
  }else if(pl.status==='away'&&t>=pl.ends)heroFinish307(st,pl);
 }
}
function heroO307(pl,P){const M=mo307(pl.dep);return {par:P||null,X:pl.name,K:kWord307({kind:pl.kind,fmt:pl.fmt,dest:pl.dest}),Mi:M.i,Mg:M.g,Mn:M.n,Ml:M.label,P:money307(pl.fee)};}
function heroOutcome307(pl){
 const K=camps307Kinds[pl.kind],ms=(s.clubs19?.memberships||[]).filter(m=>m.status==='active').map(m=>m.type);
 let v=.55+((K.interest||[]).some(x=>ms.includes(x))?.15:0)+(pl.friend?.15:0)-(pl.forced?.2:0)-(pl.fmt!=='day'&&s.age<9?.2:0);
 if(traitsOn307()&&typeof trait2772==='function'){v+=fin307(trait2772(s,'social.mood'))*.05+(fin307(trait2772(s,'trip.mood'))-1)*.3;}
 if(stRead307().hero.last?.out==='bad')v-=.15;
 v+=(h307('heroOut|'+pl.id)-.5)*.6;
 return v>=camps307Cfg.out.best?'best':v>=camps307Cfg.out.ok?'ok':'bad';
}
function heroFinish307(st,pl){
 const t=tick307();pl.status='done';pl.ended=t;
 const out=pl.call==='calmed'?'calmed':pl.out||'ok',season=pl.season==='summer'?'summer':'other';
 const P=living(pl.par),o={...heroO307(pl,P),S:camps307T.heroSeason[season]};
 let text=fill307(camps307T.heroStory[out]||camps307T.heroStory.ok,o);
 const fr=pl.friend?living(pl.friend):null;
 if(!fr&&h307('heroFriend|'+pl.id)<(camps307Cfg.friend[out==='calmed'?'ok':out]??0)){
  const f=calm307(()=>{const x=person('Друг',Math.max(6,s.age+Math.round((h307('fa|'+pl.id)-.5)*2)),undefined,pl.dest);x.city18=pl.fmt==='day'?residenceCity():(pl.dest===s.country?(cities[pl.dest]||[])[Math.floor(h307('fc|'+pl.id)*(cities[pl.dest]||[1]).length)]||residenceCity():(cities[pl.dest]?.[0]||null));x.bond=45;x.camp307=pl.id;s.people.push(x);try{enrichPerson(x);}catch(e){}x.role='Друг';x.bond=45;return x;},'hero|'+pl.id);
  pl.newFriend=f.id;
  text+=fill307(camps307T.heroFriend,{F:nm307(f),Fw:f.gender==='f'?'подруга':'друг'});
 }
 if(out==='best'||out==='calmed')text+=camps307T.heroSkill[pl.kind]||'';
 const md=camps307Cfg.mood[out==='calmed'?'ok':out]??0;if(md)s.mood=clamp(s.mood+md);
 st.hero.last={t,kind:pl.kind,name:pl.name,out:out==='calmed'?'ok':out};
 rec307(camps307T.heroRec.back,o,text);
}
function heroWin307(q){
 const st=st307(),pl=st.hero.plans.find(x=>x.id===q.plan);
 if(!pl||pl.status!=='planned'||tick307()>=pl.dep||pl.answered||!heroOk307())return null;
 const P=living(pl.par)||heroParents307()[0];if(!P)return null;
 const T=camps307T.hero,o=heroO307(pl,P),F=heroFriend307();
 const text=fill307(st.hero.last?.out==='bad'?T.textBad:T.text,o);
 return {title:T.title,text,opts:[
  {label:T.go,hint:fill307(T.goHint,o),fn:()=>{pl.answered='go';}},
  {label:T.stay,hint:T.stayHint,fn:()=>{
   pl.answered='stay';
   const ty=typeof ptype303==='function'?ptype303(P):'calm';
   const p=camps307Cfg.hero.agree+(st.hero.last?.out==='bad'?.25:0)+(ty==='give'||ty==='calm'?.15:ty==='strict'||ty==='push'?-.25:0);
   if(h307('heroAgree|'+pl.id)<p){pl.status='cancelled';rec307(camps307T.heroRec.stayed,o);}
   else{pl.forced=true;s.mood=clamp(s.mood-2);rec307(camps307T.heroRec.forced,o);}
  }},
  {label:F?fill307(T.friend,{F:nm307(F)}):'Поехать с другом',disabled:!F,why:F?'':T.friendNo,hint:F?T.friendHint:'',fn:()=>{
   pl.answered='friend';
   if(F&&h307('heroFr|'+pl.id)<camps307Cfg.hero.friendYes){pl.friend=F.id;rec307(camps307T.heroRec.friendYes,{...o,F:nm307(F)});}
   else rec307(camps307T.heroRec.friendNo,{...o,F:F?nm307(F):''});
  }}
 ]};
}
function heroFriend307(){
 try{if(typeof friend298==='function'){const f=friend298();if(f)return f;}}catch(e){}
 return (s.people||[]).filter(p=>p.alive&&['Друг','Знакомый'].includes(p.role)&&Math.abs((p.age||0)-s.age)<=2&&p.age<18&&p.country===s.country).sort((a,b)=>(b.bond||0)-(a.bond||0))[0]||null;
}
function heroCallWin307(q){
 const st=st307(),pl=st.hero.plans.find(x=>x.id===q.plan);
 if(!pl||pl.status!=='away'||tick307()>=pl.ends)return null;
 const T=camps307T.hero,P=living(pl.par)||heroParents307()[0],o=heroO307(pl,P);
 return {title:T.callTitle,text:fill307(T.callText,o),opts:[
  {label:T.callAsk,disabled:pl.fmt==='abroad',why:pl.fmt==='abroad'?T.callAbroad:'',hint:pl.fmt==='abroad'?'':T.callAskHint,fn:()=>{
   const ty=P&&typeof ptype303==='function'?ptype303(P):'calm';
   const p=.55+(ty==='hold'||ty==='give'?.2:ty==='strict'||ty==='push'?-.25:0);
   if(h307('heroCall|'+pl.id)<p){pl.call='took';pl.out='bad';pl.status='done';pl.ended=tick307();pl.ends=tick307();st.hero.last={t:tick307(),kind:pl.kind,name:pl.name,out:'early'};s.mood=clamp(s.mood+camps307Cfg.mood.early);rec307(camps307T.heroRec.early,o);}
   else{pl.call='sulk';s.mood=clamp(s.mood-1);rec307(camps307T.heroRec.refused,o);}
  }},
  {label:T.callWait,hint:T.callWaitHint,fn:()=>{pl.call=h307('heroWait|'+pl.id)<camps307Cfg.stayAfterCall?'calmed':'sulk';}}
 ]};
}

// ---------- Месяц ----------
autonomousMonth=function(...args){
 const out=B307.autonomousMonth.apply(this,args);
 try{
  if(s&&!s.dead&&s.clock){
   const st=st307(),t=tick307();
   if(st.lastMonth!==t){st.lastMonth=t;promisesMonth307(st,t);againMonth307(st,t);heroDecide307(st,t);}
  }
 }catch(e){window.__err307=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение жизни (274): своё заново ----------
if(B307.transformLife274)transformLife274=function(F,...rest){
 const out=B307.transformLife274.call(this,F,...rest);
 try{if(F)delete F.camps307;}catch(e){console.error(e);}
 return out;
};
