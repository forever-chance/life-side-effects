'use strict';
// Сборка 303 «Жизнь у родителей» (просьбы владелицы 85 — жизнь у родителей не строго, и 73 — отношения с родителями
// должны влиять; тексты приняты 02.12 — docs/plans/childhood2/texts-parents-0212.md, разделы 0–4). Страны, числа и
// тексты — parents303-data.js, классы окон, записей и мыслей, частота — строками в director277-data.js, окна открывает
// звено parents303-win.js (до шлюза).
//
// Своей экономики и своего поля напряжения нет — всё встаёт на то, что игра уже хранит:
// • жизнь у родителей — s.housing.mode 'parents' (occupant), съезд и возвращение — любые прежние пути (rentHouse41,
//   enterDorm68, moveHome, «Вернуться к родителям» family17/family270): сборка замечает их в месяце по снимку адреса;
// • напряжение — прежнее rel(strain) с родителем (у подростка 16–17 — p.tension289 из 289 читается, второго поля нет);
// • деньги — прежние: плата за комнату — доля «Вклада в родительский дом» (s.family17.household.share — homeCost family17,
//   прогноз и monthlyBudget читают её сами), первый взнос — деньги родителя (privateCash) на ваш счёт или заём родителя
//   (долг type 'friend', как «Попросить взаймы»), «в общий котёл» — ваши деньги родителю; кнопки ведут в прежние окна
//   («Деньги семьи», «Вклад в родительский дом», объявления аренды, «Экономить максимально», «Уход за детьми»).
// 1. Состояние героя у родителей (st-0…st-7) — state303(): чистая функция по возрасту ухода страны, чертам героя и
//    родителя (277.2), партнёру, заработку, деньгам и возрасту родителя; строка «Сейчас» в карточке жилья.
// 2. Сцены жизни у родителей (hp), линия сепарации (съезд, «Первая ночь», возвращение, звонки — sp), сторона
//    героя-родителя (взрослый ребёнок дома, съезд, бумеранг — spp), отношения с родителями во взрослой жизни (rp, pt,
//    hol, gc), мысли 277.1.
// Случайные числа игры не тратятся: шансы и выбор — h2752; где игра зовёт случайность (rel) — под calm303. Отрисовка
// ничего не пишет (строка «Сейчас» и state303 только читают). Старое сохранение — состояние заводит первый месяц, событий
// задним числом нет; продолжение 274 начинает заново.

const B303={autonomousMonth,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 housingBuild2734:typeof housingBuild2734==='function'?housingBuild2734:null};

// ---------- Общее ----------
function tick303(){return s?.clock?.ticks??0;}
function h303(key){return typeof h2752==='function'?h2752('303|'+key):.5;}
function pick303(list,key){return list?.length?list[Math.floor(h303(key)*list.length)%list.length]:undefined;}
function calm303(fn){
 const t=tick303(),life=Math.floor(h303('rng|'+t)*4294967296)>>>0;
 const keep=Math.random;let a=(((t*2654435761)^0x3030303)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel303(p,d){if(p&&p.alive!==false&&d)calm303(()=>rel(p,d));}
function fin303(v){return Number.isFinite(v)?v:0;}
function she303(){return s?.gender==='f';}
function mood303(d){if(s&&Number.isFinite(d)&&d)s.mood=clamp(s.mood+d);}
function nm303(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
// 303 по проверке: родитель под стражей (custody145) не живёт с вами и не ваш сосед по городу.
function jailed303(p){try{return !!p&&typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
function local303(p){return !!p&&p.alive&&p.country===s.country&&(!p.city18||p.city18===residenceCity())&&!jailed303(p);}
function cost303(){return fin303(c()?.cost);}
function freq303(){try{return typeof freq277==='function'?freq277('parents303'):1;}catch(e){return 1;}}
function sketchOk303(){try{return typeof sketchOpen277!=='function'||sketchOpen277();}catch(e){return true;}}
const cases303={
 'Мать':{R:'Мама',r:'мама',G:'мамы',D:'маме',T:'мамой',A:'маму'},
 'Отец':{R:'Папа',r:'папа',G:'папы',D:'папе',T:'папой',A:'папу'}
};
function forms303(p){return p?cases303[p.role]||cases303[p.gender==='f'?'Мать':'Отец']:{};}
// [м|ж] — герой; <м|ж> — o.p (человек окна); {м|ж} — o.par (родитель героя); {N} {C} {Y} {X}; роль родителя — o.par.
function fill303(text,o={}){
 const p=o.p||null,par=o.par||null,F=o.F||forms303(par);
 const fp=o.fem!=null?!!o.fem:p?.gender==='f',fq=par?.gender==='f';
 const tok={N:o.N??nm303(p),C:o.C??(p?(p.gender==='f'?'дочь':'сын'):''),Y:o.Y??'',X:o.X??'',
  R:F.R,r:F.r,G:F.G,D:F.D,T:F.T,A:F.A};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she303()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fp?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>fq?f:m)
  .replace(/\{(N|C|Y|X|R|r|G|D|T|A)\}/g,(_,k)=>tok[k]??'');
}
// Запись «Истории» (тег «Родители»): true — запись попала в «Историю» (метки ставим только тогда).
function rec303(id,o={},v){
 let r=records303[id];if(r&&!Array.isArray(r))r=r[v];if(!Array.isArray(r))return false;
 const before=s.log?.[0];
 log(fill303(r[0],o),fill303(r[1],o),'Родители',false);
 return !!s.log?.length&&s.log[0]!==before;
}
// Окно 289/291/298/300/303 уже ждёт (в очереди или у шлюза) — новое не ставим.
function busy303(){
 const re=/(289|291|298|300|303)$/;
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}

// ---------- Страна, черты ----------
function cc303(cc){return parents303Country[cc||s?.country]||parents303Country.nl;}
function norm303(cc){return cc303(cc).norm;}
function leave303(cc,g){const C=cc303(cc),v=g==='f'?C.f:C.m;return Number.isFinite(v)?v:99;}
// Черты — только чтение (отрисовка не заводит character43). «Характер · только подписи» — черт для сцен нет.
function ids303(p){
 if(!p)return [];
 try{if(typeof traitsOn2772==='function'&&!traitsOn2772())return [];}catch(e){}
 return Array.isArray(p.character43?.ids)?p.character43.ids:[];
}
function ptype303(P){
 for(const id of ids303(P))for(const k of ['hold','push','give','calm','strict'])if(parentTypes303[k].includes(id))return k;
 return 'calm';
}
function strict303(P){return ids303(P).some(id=>parentTypes303.strict.includes(id));}
function calc303(P){return ids303(P).some(id=>['trait-06','trait-10','trait-39'].includes(id));}
function htype303(){
 for(const id of ids303(s))for(const k of ['brave','stay','count','tied'])if(heroTypes303[k].includes(id))return k;
 return null;
}
function otherParent303(P){return (s.people||[]).find(x=>x!==P&&x.id!==P?.id&&['Мать','Отец'].includes(x.role))||null;}
function widowed303(P){const o=otherParent303(P);return !!o&&o.alive===false;}
// Месяц главного семейного праздника (Ид аль-Фитр сдвигается на 11 дней в год).
function holidayM303(cc=s.country,y=s.year){
 const v=holiday303[cc];
 if(typeof v==='number')return v;
 if(v?.eid!=null)return (((v.eid-Math.floor((fin303(y)-2026)*11/30.44))%12)+12)%12;
 return 11;
}

// ---------- Герой у родителей ----------
function homeP303(){
 if(!s||s.dead||!Number.isFinite(s.age)||s.age<18)return null;
 const h=s.housing;if(!h||h.mode!=='parents'||h.active===false)return null;
 const p=h.occupant!=null?living(h.occupant):null;
 if(p&&!['Мать','Отец'].includes(p.role))return null;
 if(p&&!jailed303(p))return p;
 return (typeof parents17==='function'?parents17():[]).find(x=>local303(x))||null;
}
// Кто живёт с вами (303 по проверке, как homeWith300): хозяин жилья и родитель в вашем городе, пока вы у родителей.
function homeWith303(p){
 if(!p||!p.alive)return false;
 const h=s.housing||{};
 if(h.mode!=='parents'||h.active===false)return false;
 if(h.occupant===p.id)return true;
 if(typeof homeWith300==='function'){try{return homeWith300(p);}catch(e){}}
 return ['Мать','Отец'].includes(p.role)&&local303(p);
}
// Адрес героя и место родителя — для снимка: съезд — только переезд самого героя.
function heroKey303(){const h=s.housing||{};return [s.country,residenceCity(),h.mode,h.listing41?.id||'',h.propertyId||''].join('|');}
function placeKey303(p){return p?[p.country,p.city18||''].join('|'):'';}
// Своё жильё: аренда или собственное, не общежитие, не у близкого, не временно.
function ownHome303(){const h=s.housing||{};if(!h.active||!['rent','own'].includes(h.mode))return false;return !(h.listing41?.dorm68||s.students68?.dorm?.status==='active'&&h.mode==='rent');}
function rentM303(){const d=(typeof districts!=='undefined'&&(districts.suburb||districts.center))||{rent:.36};return cost303()*fin303(d.rent||.36)/12;}
function can303(){
 const K=parents303Cfg.can,r=rentM303();
 if(!s.job||!(r>0))return false;
 return fin303(s.job.salary)/12>=r*K.income&&fin303(s.cash)>=r*K.cash+cost303()*K.move;
}
function agreeHouse303(P){return (s.family17?.longTerm21?.agreements||[]).some(a=>a.type==='household'&&a.parentId===P?.id&&['active','paused','review'].includes(a.status));}
// Платите за комнату: договорились в сцене «Счёт за комнату» или считающий родитель берёт долю; или договорённость
// «Вклад в родительский дом» (agreements21).
function pays303(P){
 const d=s.family17?.household,st=s.parents303;
 const share=d&&d.parentId===P.id?fin303(d.share):0;
 if(share>=parents303Cfg.share.less-1e-9&&(st?.pay!=null||calc303(P)))return true;
 return agreeHouse303(P);
}
function need303(P){
 const K=parents303Cfg.need,a=fin303(P.age);
 if(a>=K.old)return true;
 if(widowed303(P)&&a>=K.alone)return true;
 if(fin303(P.aging58?.need)>0)return true;
 const cash=typeof parentAvailable17==='function'?parentAvailable17(P):0;
 if(cash<cost303()*K.poor&&fin303(P.finance17?.incomeRatio)<K.inc)return true;
 if(norm303()!=='early'&&a>=K.late)return true;
 return false;
}
function want303(P,x){
 const K=parents303Cfg.want,a=s.age,n=x.norm,mate=typeof currentPartner==='function'?currentPartner():null,married=!!mate?.married;
 let v=(a-x.L)/K.per;
 if(n==='marriage'||n==='patri'){if(married)v+=K.married;else if(!mate)v=Math.min(v,K.unmarried);}
 else if(married)v+=K.married;
 if(mate&&!mate.cohabit&&fin303(mate.age)>=18)v+=K.partner;
 v+=x.htype==='brave'?K.brave:x.htype==='stay'?K.stay:x.htype==='count'?K.count:x.htype==='tied'?K.tied:0;
 const str=fin303(P.inner?.strain);v+=str>=70?K.strain70:str>=50?K.strain50:0;
 if(fin303(P.tension289)>=50)v+=K.tension;
 const st=s.path16?.study;if(st&&st.status!=='paused')v+=K.study;
 v+=(h303('want|'+s.year)-.5)*K.noise;
 return v;
}
function hold303(P,x){
 if(x.freed)return false;
 if(x.ptype==='hold')return true;
 return she303()&&alone303.has(s.country)&&!currentPartner()?.married&&(x.strict||x.norm!=='early');
}
function push303(P,x){
 const K=parents303Cfg.push,a=s.age,L=x.L;
 if(x.grace||x.search)return false;
 if(fin303(P.inner?.strain)>=K.strain)return true;
 if(x.ptype==='hold')return false;
 if(x.ptype==='push')return a>=L+K.push;
 if(x.strict)return a>=L+K.strict;
 if(x.norm==='marriage'||x.norm==='patri')return false;
 return a>=L+(x.norm==='early'?K.calm.early:K.calm.late);
}
// Состояние (0.1): чистая функция на текущем тике. st-0 — всех устраивает … st-7 — нужен дому.
function state303(){
 const P=homeP303();if(!P)return null;
 const st=s.parents303||{},t=tick303();
 const x={P,t,norm:norm303(),L:leave303(s.country,s.gender),ptype:ptype303(P),strict:strict303(P),htype:htype303()};
 x.grace=fin303(st.grace)>t;x.search=fin303(st.search)>t;x.freed=fin303(st.freed)>t;
 x.score=want303(P,x);x.want=x.search||(!x.grace&&x.score>0);
 x.can=can303();x.hold=x.want&&hold303(P,x);x.push=!x.want&&push303(P,x);
 x.pays=pays303(P);x.need=need303(P);
 // «Застрял» (st-5) — после возраста ухода; где уходят через брак, без брака и пары — это норма (st-0, раздел 0.1).
 const mate=currentPartner(),wed=x.norm==='marriage'||x.norm==='patri'?!!mate:true;
 x.k=x.want?(x.can?(x.hold?3:1):2):x.push?4:x.pays?6:x.need?7:wed&&s.age>=x.L+parents303Cfg.overdue?5:0;
 return x;
}
// Отношения с родителем (раздел 4): warm / even / tense / broken — по близости, напряжению и прошлому (289).
function tie303(P){
 if(!P)return 'even';
 const K=parents303Cfg.tie4,str=fin303(P.inner?.strain),b=fin303(P.bond),r=s.child289?.recon;
 const open=r&&r.pid===P.id&&r.state==='open',thrown=open&&s.child289?.run?.thrown;
 if(str>=K.brokenStrain||b<K.brokenBond||thrown)return 'broken';
 if(str>=K.tenseStrain||b<K.tenseBond||fin303(P.tension289)>=K.tension||open)return 'tense';
 if(b>=K.warmBond&&str<K.warmStrain)return 'warm';
 return 'even';
}
// Строка «Сейчас» в карточке жилья.
function line303(){
 const x=state303();if(!x)return '';
 const two=(typeof parents17==='function'?parents17():[]).filter(local303).length>1;
 const raw=(!two&&nowOne303[x.k])||now303[x.k]||now303[0];
 return fill303(raw,{par:x.P});
}

// ---------- Состояние сборки ----------
function st303(){
 if(!s)return null;
 const t=tick303();
 if(!s.parents303||typeof s.parents303!=='object')s.parents303={v:1,since:t,mt:null,home:null,seen:{},cnt:{},last:{},kids:{},left:null,back:null,first:null,rec:{}};
 const st=s.parents303;
 st.seen??={};st.cnt??={};st.last??={};st.kids??={};st.rec??={};
 return st;
}
function sceneOk303(st,id,t,again){return t-(st.seen[id]??-999)>=again;}
function pickW303(list,key){
 const cnt=s.parents303?.cnt||{},H=parents303Cfg.home;
 list=list.filter(x=>(cnt[x[0]]||0)<H.maxShow).map(x=>{const y=x.slice();y[1]=x[1]*Math.pow(H.repeat,cnt[x[0]]||0);return y;});
 if(!list.length)return null;
 const sum=list.reduce((n,x)=>n+x[1],0);let r=h303(key)*sum,x=list[list.length-1];
 for(const y of list){r-=y[1];if(r<0){x=y;break;}}
 return x;
}
function queue303(type,kind,t,extra={}){s.pending.push({type,kind,t,...extra});return true;}

// ---------- Сцены жизни у родителей (раздел 1) ----------
function sister303(){
 return (s.people||[]).find(p=>p.alive&&p.role==='Сестра'&&fin303(p.age)>=20&&local303(p)&&(s.people||[]).some(k=>k.alive&&k.bio27?.parents?.includes(p.id)))||null;
}
function relative303(){return (s.people||[]).find(p=>p.alive&&['Тетя','Тётя','Бабушка'].includes(p.role)&&local303(p))||null;}
function homeScenes303(x,st,t){
 const out=[],H=parents303Cfg.home,ok=id=>sceneOk303(st,id,t,H.again),k=x.k,P=x.P,n=x.norm,cc=s.country;
 const mate=currentPartner();
 if(k===4&&ok('hp-01'))out.push(['hp-01',1.4]);
 if(k===1&&st.tell==null&&ok('sp-01'))out.push(['sp-01',1.2]);
 if(k===3&&ok('hp-02'))out.push(['hp-02',1.4]);
 if(s.job&&calc303(P)&&!agreeHouse303(P)&&fin303(s.family17?.household?.share)<parents303Cfg.share.less&&st.pay==null&&ok('hp-03'))out.push(['hp-03',1.2]);
 if((k===4||k===5)&&(st.back||s.age>=x.L+4)&&ok('hp-04'))out.push(['hp-04',.8]);
 if(k===5&&ok('hp-05'))out.push(['hp-05',1]);
 if(k===2&&ok('hp-06'))out.push(['hp-06',1.2]);
 if((k===1||k===2)&&deposit303.has(cc)&&parentAvailable17(P)>=cost303()*parents303Cfg.money.giftNeed&&ok('hp-07'))out.push(['hp-07',x.ptype==='give'?2:1]);
 if((k===0||k===7)&&n!=='early'&&ok('hp-08'))out.push(['hp-08',.8]);
 if((k===0||k===7)&&pot303.has(cc)&&s.job&&ok('hp-09'))out.push(['hp-09',1]);
 if(k===7&&parentAvailable17(P)<cost303()*parents303Cfg.money.poor&&!elderAsk303(P)&&ok('hp-10'))out.push(['hp-10',1]);
 if(mate&&!mate.cohabit&&fin303(mate.age)>=18&&!noNight303.has(cc)&&ok('hp-11'))out.push(['hp-11',.8,mate]);
 if(x.want&&she303()&&alone303.has(cc)&&!mate?.married&&ok('hp-12'))out.push(['hp-12',1.2]);
 return out;
}
// Просьба о помощи в быту 58 (aging58) уже висит — «Деньги до пенсии» не приходит (решение раздела 8, п. 7).
function elderAsk303(P){return (s.generations58?.requests||[]).some(q=>q.person===P.id&&q.status==='offered');}
function homeValid303(q,x){
 const k=x.k;
 switch(q.kind){
  case 'hp-01':return k===4;
  case 'hp-02':return k===3;
  case 'hp-03':return !!s.job&&fin303(s.family17?.household?.share)<parents303Cfg.share.less&&!agreeHouse303(x.P);
  case 'hp-04':return k===4||k===5;
  case 'hp-05':return k===5;
  case 'hp-06':return k===2;
  case 'sp-01':return k===1;
  case 'hp-07':return (k===1||k===2)&&parentAvailable17(x.P)>=cost303()*parents303Cfg.money.giftNeed;
  case 'hp-08':case 'hp-09':return k===0||k===7;
  case 'hp-10':return k===7;
  case 'hp-11':{const m=currentPartner();return !!m&&!m.cohabit&&m.id===q.personId;}
  case 'hp-12':return x.want;
 }
 return false;
}

// ---------- Ход месяца ----------
function month303(){
 if(!s||s.dead||!s.clock)return;
 const st=st303(),t=tick303();
 if(st.mt===t)return;
 st.mt=t;
 const P=homeP303(),prev=st.home,key=heroKey303();
 st.home={at:!!P,pid:P?.id??null,t,key,pk:placeKey303(P)};
 // Партнёр: с какого месяца он с вами (мысль «Похож на отца»); в первый месяц (старое сохранение, продолжение 274) —
 // давний, без мысли.
 const mate=currentPartner();
 if(mate&&st.mate?.id!==mate.id)st.mate={id:mate.id,t:prev?t:-999};
 if(!mate)st.mate=null;
 if(t<=st.since||!prev)return; // мягкий вход: первый месяц — только снимок
 let queued=busy303();
 const moved=prev.key==null||prev.key!==key;
 // Съезд и возвращение — по снимку адреса. Съезд — только переезд самого героя: родитель сменил город или страну
 // (переезд семьи 17), попал под стражу, адрес героя не менялся — не съезд (метка byFamily, без записей и окон).
 if(prev.at&&!P&&s.age>=18){
  const PP=prev.pid!=null?living(prev.pid):null;
  if(PP){
   const own=moved&&(prev.pk==null||placeKey303(PP)===prev.pk)&&!jailed303(PP);
   if(own)queued=leftNow303(st,t,PP,queued)||queued;
   else{st.left={t,pid:PP.id,byFamily:true,rec:{}};st.back=null;}
  }
 }else if(!prev.at&&P&&st.left&&s.age>=18){
  if(st.left.byFamily){st.left=null;st.back=null;}
  else queued=backNow303(st,t,P,queued)||queued;
 }
 if(P){
  const x=state303();
  if(x)queued=homeMonth303(st,t,x,queued)||queued;
 }else if(st.left){
  queued=awayMonth303(st,t,queued)||queued;
 }
 queued=kidsMonth303(st,t,queued,moved)||queued;
 tieMonth303(st,t,queued);
}
// Месяц у родителей: напряжение и настроение по состоянию, записи, сцена.
function homeMonth303(st,t,x,queued){
 const P=x.P,K=parents303Cfg,grp=x.norm==='early'?'early':'other';
 if(st.k?.k!==x.k)st.k={k:x.k,t};
 const ds=K.strain[grp][x.k];
 if(ds&&fin303(P.inner?.strain)<K.strain.cap)rel303(P,{strain:ds});
 mood303(K.mood[x.k]||0);
 if(queued)return false;
 if(t-(st.last.home??-99)>=K.home.gap&&h303('home|'+t)<K.home.chance*freq303()){
  const c=pickW303(homeScenes303(x,st,t),'homePick|'+t);
  if(c)return queue303('home303',c[0],t,c[2]?{personId:c[2].id}:{pid:P.id});
 }
 return false;
}
// Съехали: окно «Решение» (держат или вы — «застревает»), иначе «Ключи»; записи «Вы съехали» и «Первая ночь».
// Съехали (сами): «Вы съехали»; в своё жильё (аренда, собственное) — окно «Ключи», в первый раз — «Первая ночь». Записи
// пишутся при показе «Ключей» (не раньше окна), окна нет — сразу; шлюз окно не пустил — в следующем месяце.
function leftNow303(st,t,P,queued){
 const first=!st.first,home=ownHome303();
 st.left={t,pid:P.id,first,home,calls:null,hard:null,rec:{}};st.back=null;st.grace=null;st.search=null;
 if(first&&home)st.first=t;
 // Сказали после переезда / позвали на новоселье (сцена «Решение» до съезда).
 if(st.tell&&t-st.tell.t<=12){rel303(P,st.tell.how==='late'?{strain:4,affection:-2}:h303('party|'+t)<.6?{affection:2}:{strain:2});}
 st.tell=null;
 st.left.recs=['sp-06'].concat(first&&home?['sp-03']:[]);
 if(queued||!home){leftRecs303(st);return false;}
 return queue303('sep303','sp-02',t,{pid:P.id});
}
function leftRecs303(st){
 const L=st.left,P=L?living(L.pid):null;if(!L||!P||!L.recs?.length)return;
 for(const id of L.recs.splice(0))rec303(id,{par:P},id==='sp-03'?(htype303()||pick303(['brave','stay','count','tied'],'night|'+L.t)):undefined);
}
function waits303(type,kind){return (s.pending||[]).some(q=>q?.type===type&&q.kind===kind)||(s.director277?.g?.held||[]).some(h=>h?.q?.type===type&&h.q.kind===kind);}
// Вернулись к родителям после съезда: окно «Домой» и одна запись по типу героя или родителя.
function backNow303(st,t,P,queued){
 const L=st.left;st.left=null;st.back={t,pid:P.id,from:L?.t??null};
 const ht=htype303(),pt=ptype303(P),ids=ids303(s),list=[];
 if(ht==='brave')list.push('sp-09');
 if(ht==='stay')list.push('sp-10');
 if(ids.includes('trait-01'))list.push('sp-11');
 if(pt==='hold')list.push('sp-12');
 if(calc303(P))list.push('sp-13');
 if(pt==='give')list.push('sp-14');
 if(ids303(P).some(id=>['trait-17','trait-42'].includes(id)))list.push('sp-15');
 if(!list.length)list.push(pick303(['sp-10','sp-12','sp-14'],'backAny|'+t));
 rec303(pick303(list,'back|'+t),{par:P});
 if(queued)return false;
 return queue303('sep303','sp-08',t,{pid:P.id});
}
// Живёте отдельно после съезда: записи первых месяцев, звонки, «Не получается».
function awayMonth303(st,t,queued){
 const L=st.left,P=living(L.pid),d=t-L.t;
 if(!P){st.left=null;return false;}
 if(L.byFamily)return false;
 L.rec??={};
 if(L.recs?.length&&!waits303('sep303','sp-02'))leftRecs303(st);
 if(L.first&&L.home&&d===1&&!L.rec.fridge&&rec303('sp-04',{par:P}))L.rec.fridge=t;
 if(L.first&&L.home&&d===2&&!L.rec.bill&&ownHome303()&&rec303('sp-05',{par:P}))L.rec.bill=t;
 if(L.calls==='daily'&&!L.rec.daily&&d>=(L.callsT??0)+1&&sketchOk303()&&rec303('sp-19',{par:P}))L.rec.daily=t;
 if(L.calls==='weekend'&&!L.rec.less&&d>=(L.callsT??0)+1&&rec303('sp-20',{par:P}))L.rec.less=t;
 if(queued)return false;
 const K=parents303Cfg;
 if(!L.calls&&d>=K.calls[0]&&d<=K.calls[1]&&callType303(P))return queue303('sep303','sp-16',t,{pid:P.id});
 if(!L.hard&&d>=K.hard[0]&&d<=K.hard[1]&&hard303())return queue303('sep303','sp-07',t,{pid:P.id});
 return false;
}
// Звонки каждый день: тревожный, одинокий (овдовел), осторожный, подозрительный родитель.
function callType303(P){
 if(widowed303(P))return 'lonely';
 for(const id of ids303(P)){
  if(['trait-21','trait-43','trait-28','trait-45','trait-37'].includes(id))return 'anxious';
  if(id==='trait-02')return 'careful';
  if(id==='trait-14')return 'suspicious';
 }
 return null;
}
// Не получается: платите больше, чем зарабатываете (ступень героя-родителя 298 — та же сводка «Финансов»), без
// работы и без учёбы при малом запасе.
function hard303(){
 if(['parents','host'].includes(s.housing?.mode))return false;
 let step=0;try{step=typeof povp298==='function'?(povp298().step||0):0;}catch(e){step=0;}
 if(step>=2)return true;
 const st=s.path16?.study;
 return !s.job&&!(st&&st.status!=='paused')&&fin303(s.cash)<rentM303()*3;
}

// ---------- Сторона героя-родителя: взрослый ребёнок дома (2.5) ----------
function adultKids303(){
 if(!s||s.age<36)return [];
 return (s.people||[]).filter(p=>p.alive&&typeof ownChild53==='function'&&ownChild53(p)&&fin303(p.age)>=18);
}
function kidLeave303(p){
 const L=leave303(s.country,p.gender);
 if(L>=99)return 99;
 return L+(h303('kidL|'+p.id)-.5)*parents303Cfg.kid.spread;
}
function heroHolds303(){return ids303(s).some(id=>['trait-21','trait-43'].includes(id));}
function heroPushes303(){return ids303(s).some(id=>['trait-06','trait-42','trait-10','trait-39'].includes(id));}
function boom303(p){
 const K=parents303Cfg.kid,n=norm303();
 return s.country==='us'?K.us:(K.boom[n]??K.boom.late);
}
function heroHasHome303(){return !['parents','host'].includes(s.housing?.mode)&&s.housing?.mode!=='unstable42';}
// 303 по проверке: дети съезжают только по своему плану; переехали вы, переехал(а) сам(а) в другой город — тихо «уже
// отдельно» (без записи и окна).
function kidsMonth303(st,t,queued,moved){
 const kids=adultKids303();if(!kids.length)return false;
 let win=null;
 for(const p of kids){
  const local=local303(p);
  let r=st.kids[p.id];
  if(!r){
   // Впервые видим взрослого ребёнка: старше своего возраста ухода или не в вашем городе — уже живёт отдельно (тихо).
   const L=kidLeave303(p);
   if(!local||fin303(p.age)>L||!heroHasHome303())r=st.kids[p.id]={out:'old'};
   else r=st.kids[p.id]={out:null,plan:t+Math.max(1,Math.round((L-fin303(p.age))*12)),seen:t};
   continue;
  }
  if(r.out==null){
   // Дома: съезд — в свой месяц или когда переехал(а) сам(а) в другой город.
   if(moved||!local||!heroHasHome303()){r.out='old';continue;}
   if(t>=r.plan){kidLeft303(st,t,p,r);if(!win){win=['spp-01',p];r.recs=['spp-07'];}else rec303('spp-07',{p});continue;}
   if(!win&&!r.held&&heroHolds303()&&r.plan-t===1)win=['spp-03',p];
   else if(!win&&!r.pushed&&heroPushes303()&&fin303(p.age)>=leave303('nl',p.gender)+2&&r.plan-t>6)win=['spp-04',p];
   if(!r.sk&&norm303()!=='early'&&fin303(p.age)>=20&&t-(st.rec.spp06??-99)>=36&&h303('spp06|'+p.id+'|'+t)<.08&&sketchOk303()&&rec303('spp-06',{p})){r.sk=t;st.rec.spp06=t;}
   continue;
  }
  if(r.out==='old')continue;
  if(r.recs?.length&&!waits303('kid303','spp-01')){r.recs=null;rec303('spp-07',{p});}
  if(r.call&&t===r.call&&rec303('spp-09',{p}))r.call=null;
  if(r.out===t-1&&!r.called&&!win)win=['spp-02',p];
  if(r.boom&&t>=r.boom){
   if(local&&heroHasHome303()&&!win)win=['spp-05',p];
   else if(t>r.boom+3)r.boom=null;
  }
 }
 if(queued||!win)return false;
 return queue303('kid303',win[0],t,{personId:win[1].id});
}
function kidLeft303(st,t,p,r){
 r.out=t;r.back=null;
 // Бумеранг: вернётся ли — решается при съезде (по зерну), в свой месяц — если живёт в вашем городе.
 r.boom=h303('boom|'+p.id+'|'+t)<boom303(p)?t+parents303Cfg.kid.boomFrom+Math.floor(h303('boomT|'+p.id)*parents303Cfg.kid.boomSpan):null;
}

// ---------- Отношения с родителями во взрослой жизни (раздел 4) ----------
function allParents303(){return (s.people||[]).filter(p=>['Мать','Отец'].includes(p.role));}
function kidsHere303(){return typeof ownChildren55==='function'?ownChildren55().filter(p=>typeof childLocal55!=='function'||childLocal55(p)):[];}
function tieMonth303(st,t,queued){
 if(!s||s.age<18)return false;
 const K=parents303Cfg.tie,alive=allParents303().filter(p=>p.alive&&!jailed303(p)),all=allParents303(),kids=kidsHere303();
 const mate=currentPartner(),m=s.clock.month,hol=holidayM303();
 st.rec.tie??={};const R=st.rec.tie;
 const ok=(id,again)=>t-(R[id]??-999)>=again;
 // Праздник: раз в год, родителю, с которым не живёте.
 if(m===hol&&st.hol!==s.year){
  st.hol=s.year;
  const far=alive.filter(p=>!homeWith303(p)).sort((a,b)=>fin303(b.bond)-fin303(a.bond));
  const P=far[0];
  if(P){
   const tie=tie303(P);
   if(tie==='broken'){if(ok('hol-03',36)&&(st.cnt['hol-03']||0)<K.maxHol&&rec303('hol-03',{par:P})){R['hol-03']=t;st.cnt['hol-03']=(st.cnt['hol-03']||0)+1;}} /* 275.92: как hol-01/02 — не каждый год */
   else if(tie==='warm'&&fin303(P.age)>=70&&(R['hol-01']??-99)>t-13&&sketchOk303()){if(rec303('hol-04',{par:P}))R['hol-04']=t;}
   else if(!queued&&(tie==='warm'||tie==='tense')&&ok(tie==='warm'?'hol-01':'hol-02',20)&&(st.cnt[tie==='warm'?'hol-01':'hol-02']||0)<K.maxHol&&h303('hol|'+t)<K.hol*freq303()){return queue303('tie303',tie==='warm'?'hol-01':'hol-02',t,{pid:P.id,personId:mate?.id});}
  }
 }
 // Внуки: родитель в вашем городе.
 const young=kids.filter(p=>fin303(p.age)<=10);
 if(young.length){
  const G=alive.filter(p=>local303(p)&&!homeWith303(p)&&fin303(p.age)<80).sort((a,b)=>fin303(b.bond)-fin303(a.bond))[0];
  if(G){
   const tie=tie303(G),indep=ids303(G).includes('trait-17');
   if(tie==='warm'&&ok('gc-01',36)&&h303('gc01|'+t)<.04&&sketchOk303()){if(rec303('gc-01',{par:G}))R['gc-01']=t;}
   const k59=young.find(p=>fin303(p.age)>=5&&fin303(p.age)<=9);
   if(tie==='warm'&&k59&&!R['gc-04']&&h303('gc04|'+t)<.04&&sketchOk303()){if(rec303('gc-04',{par:G,p:k59}))R['gc-04']=t;}
   if((tie==='tense'||indep&&tie!=='warm')&&ok('gc-03',36)&&h303('gc03|'+t)<.05){if(rec303('gc-03',{par:G}))R['gc-03']=t;}
   if(!queued&&tie==='even'&&ok('gc-02',K.again)&&t-(R.win??-99)>=K.gap&&h303('gc02|'+t)<K.chance*.25*freq303()){return queue303('tie303','gc-02',t,{pid:G.id});}
  }
 }
 // Каким родителем вы становитесь: худшие отношения с родителем (в том числе с умершим — память).
 if(kids.length){
  const W=all.slice().sort((a,b)=>tieRank303(tie303(b))-tieRank303(tie303(a)))[0];
  if(W){
   const tie=tie303(W);
   if(tie==='warm'){const k=kids.find(p=>fin303(p.age)>=3&&fin303(p.age)<=12);if(k&&ok('rp-03',36)&&h303('rp03|'+t)<.03&&sketchOk303()&&rec303('rp-03',{par:W}))R['rp-03']=t;}
   if(!queued&&t-(R.win??-99)>=K.gap&&(tie==='tense'||tie==='broken')&&h303('rp|'+t)<K.chance*.25*freq303()){
    const k1=kids.filter(p=>fin303(p.age)>=7&&fin303(p.age)<=17),k2=kids.filter(p=>fin303(p.age)>=4&&fin303(p.age)<=17);
    if(tie==='broken'&&k2.length&&ok('rp-02',36)){return queue303('tie303','rp-02',t,{pid:W.id,personId:pick303(k2,'rp02|'+t).id});}
    if(k1.length&&ok('rp-01',K.again)){return queue303('tie303','rp-01',t,{pid:W.id,personId:pick303(k1,'rp01|'+t).id});}
   }
  }
 }
 // Партнёр.
 if(mate&&all.length){
  const W=all.slice().sort((a,b)=>tieRank303(tie303(b))-tieRank303(tie303(a)))[0],M=all.find(p=>p.role==='Мать')||all[0];
  // 275.67: зарисовка pt-02 — один раз на партнёра (R['pt-02:'+id]), а не раз в 5 лет.
  const pt02=R['pt-02:'+mate.id]??(R['pt-02']!=null&&!Object.keys(R).some(k=>k.startsWith('pt-02:'))?R['pt-02']:null); /* 275.67: до 275.67 показанная — у нынешнего партнёра */
  if(pt02==null&&ok('pt-02',60)&&h303('pt02|'+t)<.015&&sketchOk303()&&rec303('pt-02',{par:M,p:mate})){R['pt-02']=t;R['pt-02:'+mate.id]=t;}
  if(!queued&&W&&tie303(W)==='tense'&&fin303(mate.inner?.strain)>=45&&ok('pt-01',K.again)&&t-(R.win??-99)>=K.gap&&h303('pt01|'+t)<K.chance*.4*freq303()){return queue303('tie303','pt-01',t,{pid:W.id,personId:mate.id});}
 }
 return false;
}
function tieRank303(x){return x==='broken'?3:x==='tense'?2:x==='even'?1:0;}

// ---------- Окна ----------
// Показ ставит лимиты (окно, которое шлюз не пропустил, не считается).
function shown303(q){
 const st=st303(),t=tick303();
 if(q.shown303!=null)return;
 q.shown303=t;st.seen[q.kind]=t;st.cnt[q.kind]=(st.cnt[q.kind]||0)+1;
 if(q.type==='home303')st.last.home=t;
 if(q.type==='tie303'){st.rec.tie??={};st.rec.tie[q.kind]=t;st.rec.tie.win=t;}
 if(q.type==='sep303'&&st.left){if(q.kind==='sp-16')st.left.calls='asked';if(q.kind==='sp-07')st.left.hard=t;}
 if(q.type==='kid303'){const r=st.kids[q.personId];if(r){if(q.kind==='spp-02')r.called=t;if(q.kind==='spp-03')r.held=t;if(q.kind==='spp-04')r.pushed=t;if(q.kind==='spp-05')r.boom=null;}}
}
function opt303(row,o,fn,extra={}){
 const [l,h,why]=row||[];
 const dis=!!extra.disabled;
 return {label:fill303(extra.label??l,o),hint:dis?(fill303(extra.why??why??'',o)||undefined):(fill303(extra.hint??h,o)||undefined),disabled:dis,fn};
}
// Реплика героя по черте (3.2) — перед подсказкой кнопки нужной стороны.
function say303(side){
 for(const id of ids303(s)){const L=heroLines303[id];if(L&&L.side===side)return fill303(L.say);}
 return '';
}
function withSay303(row,side){const w=say303(side);if(!w)return row;return [row[0],w+(row[1]?'; '+row[1]:''),row[2]];}
// Реплика родителя по черте (3.1) — отдельной строкой к тексту сцены (только тех, что подходят сцене).
function reply303(P,allowed){
 for(const id of ids303(P))if(parentReplies303[id]&&(!allowed||allowed.includes(id)))return fill303(parentReplies303[id],{par:P});
 return '';
}
function joinText303(text,extra){return extra?text+'\n\n'+extra:text;}
function moneyTo303(P,amount){
 const a=Math.min(fin303(amount),Math.max(0,fin303(s.cash)));if(!(a>0)||!P)return 0;
 s.cash-=a;P.privateCash=fin303(P.privateCash)+a/fin303(fxRate86(P.country)||1);return a;
}
function moneyFrom303(P,amount){
 const have=typeof parentAvailable17==='function'?parentAvailable17(P):0,a=Math.min(fin303(amount),have);if(!(a>0))return 0;
 P.privateCash=Math.max(0,fin303(P.privateCash)-a/fin303(fxRate86(P.country)||1));s.cash+=a;return a;
}
function setShare303(v){
 const d=s.family17?.household;if(!d||agreeHouse303(living(d.parentId)))return false;
 d.share=Math.max(fin303(d.share),v);return true;
}
function searchHome303(){try{if(typeof housingSearch41==='function')return housingSearch41('rent');}catch(e){console.error(e);}}
function frugal303(){try{if(typeof setStrategy40==='function'&&typeof finance40==='function'&&finance40().strategy!=='frugal')setStrategy40('frugal');}catch(e){console.error(e);}}
function winHome303(q){
 const x=state303();if(!x)return null;
 if(!homeValid303(q,x))return null;
 const T=texts303[q.kind];if(!T)return null;
 const P=x.P,st=st303(),t=tick303(),o={par:P,Y:years(s.age)},R=(row,fn,ex)=>opt303(row,o,fn,ex),K=parents303Cfg;
 const grace=m=>{st.grace=t+m;st.search=null;},search=m=>{st.search=t+m;st.grace=null;};
 let title=T.title,text=T.text,opts=[];
 switch(q.kind){
  case 'hp-01':{
   const ids=ids303(P),v=calc303(P)?'calc':ids.some(id=>['trait-42','trait-17','trait-19'].includes(id))?'ego':x.strict?'strict':'calm';
   text=joinText303(T.text[v],v==='calm'?'':reply303(P,['trait-10','trait-42']));
   opts=[R(withSay303(T.opts[0],'go'),()=>{search(6);rel303(P,{trust:2,strain:-3});}),
    R(withSay303(T.opts[1],'stay'),()=>{grace(6);rel303(P,{strain:1});rec303('hp-17',{par:P});}),
    R(withSay303(T.opts[2],'count'),()=>{if(x.ptype==='calm'||h303('cant|'+t)<.4){grace(6);rel303(P,{strain:-3});}else rel303(P,{strain:2});}),
    R(T.opts[3],()=>{grace(3);rel303(P,{strain:4});mood303(-2);rec303('hp-18',{par:P});})];
   break;}
  case 'hp-02':
   text=joinText303(T.text,reply303(P,['trait-21','trait-43','trait-02','trait-37']));
   opts=[R(withSay303(T.opts[0],'go'),()=>{st.freed=t+12;st.told=t;rel303(P,{strain:3,affection:-1});rec303('hp-15',{par:P});}),
    R(withSay303(T.opts[1],'stay'),()=>{grace(6);rel303(P,{affection:2});mood303(-1);rec303('hp-17',{par:P});}),
    R(T.opts[2],()=>{if(h303('ad|'+t)<.5){st.freed=t+12;rel303(P,{trust:1});}else{rel303(P,{strain:1});mood303(-1);}}),
    R(withSay303(T.opts[3],'tied'),()=>{st.freed=t+12;st.promise=t;rel303(P,{affection:2});})];
   break;
  case 'hp-03':
   text=joinText303(T.text,reply303(P,['trait-06']));
   opts=[R(T.opts[0],()=>{if(setShare303(K.share.full)){st.pay=t;rec303('hp-16',{par:P});}rel303(P,{trust:2});}),
    R(withSay303(T.opts[1],'count'),()=>{const yes=h303('less|'+t)<(x.ptype==='calm'||x.ptype==='give'?.7:.45);if(setShare303(yes?K.share.less:K.share.full))st.pay=t;if(!yes)rel303(P,{strain:1});}),
    R(T.opts[2],()=>{st.pay=t;rel303(P,{affection:1});}),
    R(withSay303(T.opts[3],'go'),()=>{if(x.can){search(6);rel303(P,{strain:2});}else{rel303(P,{strain:3});mood303(-1);}})];
   break;
  case 'hp-04':
   opts=[R(T.opts[0],()=>{rel303(P,{strain:1});mood303(1);}),R(T.opts[1],()=>{mood303(-1);grace(6);}),R(T.opts[2],()=>{search(6);searchHome303();})];
   break;
  case 'hp-05':
   text=joinText303(T.text,reply303(P,['trait-17']));
   opts=[R(T.opts[0],()=>rel303(P,{affection:1})),R(T.opts[1],()=>rel303(P,{trust:1})),R(T.opts[2],()=>mood303(1))];
   break;
  case 'hp-06':
   opts=[R(T.opts[0],()=>{frugal303();mood303(-1);}),
    R(T.opts[1],()=>{if(typeof familyFinance17==='function')familyFinance17();},{disabled:typeof familyFinance17!=='function'}),
    R(T.opts[2],()=>searchHome303()),
    R(T.opts[3],()=>{grace(6);mood303(-1);})];
   break;
  // «Решение» (sp-01) — до съезда, когда вы готовы: сказать сейчас, после переезда или на новоселье.
  case 'sp-01':
   opts=[R(T.opts[0],()=>{st.told=t;st.tell={t,how:'now'};st.search=t+6;rel303(P,{affection:1});}),
    R(T.opts[1],()=>{st.tell={t,how:'late'};st.search=t+6;}),
    R(T.opts[2],()=>{st.tell={t,how:'party'};st.search=t+6;})];
   break;
  case 'hp-07':{
   const two=(typeof parents17==='function'?parents17():[]).filter(local303).length>1,M=K.money;
   text=joinText303(two?T.text.two:T.text.one,reply303(P,['trait-41']));
   const amount=Math.min(parentAvailable17(P)*M.gift,cost303()*M.giftCap),owe=(s.debts||[]).some(d=>d.type==='friend'&&d.personId===P.id&&d.balance>.01);
   opts=[R(T.opts[0],()=>{moneyFrom303(P,amount);rel303(P,{affection:2});search(6);},{hint:fill303(T.opts[0][1],o)+' · '+money(amount)}),
    R(T.opts[1],()=>{const a=moneyFrom303(P,amount);if(a>0){s.debts.push({id:id16('family-loan'),type:'friend',personId:P.id,country:s.country,balance:a,principal:a,paid:0,rate:0,missed:0,due:t+M.loanDue,started:t});rec303('loan',{par:P,X:money(a)});}search(6);},{hint:fill303(T.opts[1][1],o)+' · '+money(amount),disabled:owe,why:fill303(T.opts[1][2],o)}),
    R(T.opts[2],()=>{mood303(1);rel303(P,{trust:1});})];
   break;}
  case 'hp-08':{
   const sis=sister303();
   text=joinText303(sis?T.text.sister:T.text.kin,reply303(P,['trait-09','trait-29']));
   opts=[R(T.opts[0],()=>mood303(2)),R(T.opts[1],()=>rel303(P,{affection:2}))];
   break;}
  case 'hp-09':{
   const M=K.money,m=fin303(s.job?.salary)/12,a1=m*M.pot,a2=m*M.potMore;
   opts=[R(T.opts[0],()=>{moneyTo303(P,a1);rel303(P,{affection:1});},{hint:money(a1),disabled:fin303(s.cash)<a1,why:'На счёте нет этих денег'}),
    R(T.opts[1],()=>{moneyTo303(P,a2);rel303(P,{affection:3});},{hint:money(a2),disabled:fin303(s.cash)<a2,why:'На счёте нет этих денег'}),
    R(T.opts[2],()=>rel303(P,{strain:2}))];
   break;}
  case 'hp-10':{
   const M=K.money,a1=cost303()*M.lend,a2=cost303()*M.lendLess,cash=fin303(s.cash);
   opts=[R(T.opts[0],()=>{moneyTo303(P,a1);rel303(P,{affection:2});},{hint:money(a1),disabled:cash<a1}),
    R(T.opts[1],()=>{moneyTo303(P,a2);rel303(P,{affection:1});},{hint:money(a2),disabled:cash<a2}),
    R(T.opts[2],()=>{if(typeof supportOptions21==='function')supportOptions21(P.id,'household');},{disabled:agreeHouse303(P)||typeof supportOptions21!=='function'}),
    R(T.opts[3],()=>rel303(P,{affection:-2}))];
   break;}
  case 'hp-11':{
   const N=living(q.personId);if(!N)return null;
   o.p=N;text=x.strict?T.text.strict:T.text.calm;
   opts=[R(T.opts[0],()=>{rel303(N,{affection:2});rel303(P,x.strict?{strain:1}:{affection:1});}),
    R(T.opts[1],()=>{rel303(N,{affection:1});rel303(P,{strain:1});}),
    R(T.opts[2],()=>rel303(P,{trust:1}))];
   break;}
  case 'hp-12':{
   const Rel=relative303();
   opts=[R(T.opts[0],()=>rel303(P,{trust:1})),
    R(T.opts[1],()=>{if(h303('aunt|'+t)<.4){st.freed=t+12;rel303(P,{trust:1});}else rel303(P,{strain:1});},{disabled:!Rel}),
    R(T.opts[2],()=>{grace(12);mood303(-1);}),
    R(T.opts[3],()=>{st.saving=t;mood303(1);})];
   break;}
  default:return null;
 }
 shown303(q);
 return {title:fill303(title,o),text:fill303(text,o),opts};
}
function winSep303(q){
 const P=q.pid!=null?living(q.pid):null;if(!P)return null;
 const T=texts303[q.kind];if(!T)return null;
 const st=st303(),t=tick303(),o={par:P},R=(row,fn,ex)=>opt303(row,o,fn,ex),home=homeP303();
 let title=T.title,text=T.text,opts=[];
 switch(q.kind){
  case 'sp-02':
   if(home||!st.left||st.left.byFamily)return null;
   leftRecs303(st);
   opts=[R(T.opts[0],()=>mood303(1)),R(T.opts[1],()=>mood303(2)),R(T.opts[2],()=>rel303(P,{affection:2}))];
   break;
  case 'sp-07':{
   if(home||!st.left)return null;
   const trust=fin303(P.inner?.trust);
   opts=[R(T.opts[0],()=>{if(typeof returnParentsMenu==='function')returnParentsMenu();},{disabled:trust<40||typeof returnParentsMenu!=='function'}),
    R(T.opts[1],()=>{if(typeof familyFinance17==='function')familyFinance17();}),
    R(T.opts[2],()=>searchHome303()),
    R(T.opts[3],()=>{frugal303();mood303(-1);})];
   break;}
  case 'sp-08':
   if(!home||home.id!==P.id)return null;
   opts=[R(T.opts[0],()=>rel303(P,{affection:1})),R(T.opts[1],()=>{st.search=t+6;}),R(T.opts[2],()=>rel303(P,{affection:2,trust:1}))];
   break;
  case 'sp-16':{
   if(home||!st.left)return null;
   const v=callType303(P);if(!v)return null;
   text=T.text[v];
   const L=st.left,d=()=>t-L.t;
   opts=[R(T.opts[0],()=>{L.calls='daily';L.callsT=d();rel303(P,{affection:1});}),
    R(T.opts[1],()=>{L.calls='days';rel303(P,{strain:1});rec303('sp-17',{par:P});}),
    R(T.opts[2],()=>{L.calls='silent';rel303(P,{strain:4});rec303('sp-18',{par:P});}),
    R(T.opts[3],()=>{L.calls='weekend';L.callsT=d();rel303(P,{affection:2});})];
   break;}
  default:return null;
 }
 shown303(q);
 return {title:fill303(title,o),text:fill303(text,o),opts};
}
function winKid303(q){
 const K=q.personId!=null?living(q.personId):null;if(!K||s.age<18)return null;
 const T=texts303[q.kind];if(!T)return null;
 const st=st303(),r=st.kids[K.id],t=tick303();if(!r)return null;
 const o={p:K},R=(row,fn,ex)=>opt303(row,o,fn,ex);
 let opts=[];
 switch(q.kind){
  case 'spp-01':
   if(r.out==null||r.out==='old')return null;
   if(r.recs?.length){r.recs=null;rec303('spp-07',{p:K});}
   opts=[R(T.opts[0],()=>rel303(K,{affection:2})),R(T.opts[1],()=>rel303(K,{affection:1,trust:1})),R(T.opts[2],()=>rel303(K,{trust:1}))];
   break;
  case 'spp-02':
   if(r.out==null||r.out==='old')return null;
   opts=[R(T.opts[0],()=>rel303(K,h303('call|'+K.id)<.5?{affection:1}:{strain:1})),R(T.opts[1],()=>rel303(K,{affection:1})),
    R(T.opts[2],()=>{r.call=t+1;})];
   break;
  case 'spp-03':
   if(r.out!=null)return null;
   opts=[R(T.opts[0],()=>rel303(K,{affection:2})),
    R(T.opts[1],()=>{rel303(K,{affection:1});if(h303('scared|'+K.id)<.4)r.plan+=6;}),
    R(T.opts[2],()=>{rel303(K,{strain:2});if(h303('money|'+K.id)<.5)r.plan+=12;})];
   break;
  case 'spp-04':
   if(r.out!=null)return null;
   opts=[R(T.opts[0],()=>{r.plan=Math.min(r.plan,t+3);rel303(K,{strain:3});}),R(T.opts[1],()=>{r.plan=Math.min(r.plan,t+6);rel303(K,{strain:1});}),R(T.opts[2],()=>{})];
   break;
  case 'spp-05':
   if(r.out==null||r.out==='old'||!local303(K)||!heroHasHome303())return null;
   opts=[R(T.opts[0],()=>{kidBack303(r,t,K);rel303(K,{affection:2});}),
    R(T.opts[1],()=>{kidBack303(r,t,K);rel303(K,{strain:2});}),
    R(T.opts[2],()=>rel303(K,{affection:-3}))];
   break;
  default:return null;
 }
 shown303(q);
 return {title:fill303(T.title,o),text:fill303(T.text,o),opts};
}
function kidBack303(r,t,K){
 r.out=null;r.back=t;r.boom=null;r.called=null;
 r.plan=t+12+Math.floor(h303('again|'+K.id+'|'+t)*24);
 rec303('spp-08',{p:K});
}
function winTie303(q){
 const P=q.pid!=null?(s.people||[]).find(p=>p.id===q.pid):null;if(!P||s.age<18)return null;
 const T=texts303[q.kind];if(!T)return null;
 const o={par:P},R=(row,fn,ex)=>opt303(row,o,fn,ex),t=tick303();
 let opts=[],text=T.text;
 switch(q.kind){
  case 'rp-01':case 'rp-02':{
   const Kd=living(q.personId);if(!Kd||!kidsHere303().includes(Kd))return null;
   o.p=Kd;
   opts=q.kind==='rp-01'
    ?[R(T.opts[0],()=>rel303(Kd,{affection:2,trust:1})),R(T.opts[1],()=>{rel303(Kd,{trust:2});mood303(-1);}),R(T.opts[2],()=>rel303(Kd,{strain:3}))]
    :[R(T.opts[0],()=>rel303(Kd,{trust:3})),R(T.opts[1],()=>rel303(Kd,{affection:2})),R(T.opts[2],()=>{mood303(1);rel303(Kd,{strain:1});})];
   break;}
  case 'pt-01':{
   const M=living(q.personId);if(!M||currentPartner()!==M)return null;
   o.p=M;
   opts=[R(T.opts[0],()=>rel303(M,{strain:-4})),R(T.opts[1],()=>rel303(M,{strain:1})),R(T.opts[2],()=>rel303(M,{strain:-3,trust:2}))];
   break;}
  case 'hol-01':case 'hol-02':{
   if(!P.alive)return null;
   const M=currentPartner();o.p=M||null;
   opts=q.kind==='hol-01'
    ?[R(T.opts[0],()=>{rel303(P,{affection:3});mood303(2);}),
      R(T.opts[1],()=>{rel303(P,{affection:3});rel303(M,{affection:1});mood303(2);},{disabled:!M,label:M?undefined:'Ехать вдвоём'}),
      R(T.opts[2],()=>rel303(P,{affection:1})),R(T.opts[3],()=>rel303(P,{affection:-2}))]
    :[R(T.opts[0],()=>{rel303(P,{strain:-3});mood303(-1);}),R(T.opts[1],()=>rel303(P,{strain:-1})),R(T.opts[2],()=>rel303(P,{strain:1}))];
   break;}
  case 'gc-02':{
   if(!P.alive)return null;
   const young=kidsHere303().filter(p=>fin303(p.age)<=10);if(!young.length)return null;
   o.X=young.length>1?gcWho303.many:young[0].gender==='f'?gcWho303.f:gcWho303.m;
   opts=[R(T.opts[0],()=>rel303(P,{affection:2})),
    R(T.opts[1],()=>{if(typeof childcareMenu54==='function')childcareMenu54();},{disabled:typeof childcareMenu54!=='function'}),
    R(T.opts[2],()=>{rel303(P,{affection:-1});mood303(-1);})];
   break;}
  default:return null;
 }
 shown303(q);
 return {title:fill303(T.title,o),text:fill303(text,o),opts};
}
const win303={home303:winHome303,sep303:winSep303,kid303:winKid303,tie303:winTie303};
// Карточка 273: текст — подписью сверху, все варианты — главными кнопками (серые — с причиной).
function show303(title,text,opts){
 const vis=(opts||[]).filter(o=>o&&!o.hidden).map(o=>o.label);
 if(typeof nextCard273!=='undefined'&&vis.length){
  nextCard273={kind:'parents303',area:'Семья',build:()=>({rows:[],need:[],more:[],main:vis.slice(),foot:[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function openWin303(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{st303();v=win303[q.type]?.(q)||null;}catch(e){window.__err303=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err303=String(e&&e.stack||e);console.error(e);}}}));
 return show303(v.title,v.text,opts);
}

// ---------- Прогноз денег родителя: возврат займа ----------
// 303 по проверке: долг родителю (type 'friend' — первый взнос в долг, «Попросить взаймы») возвращается ему на счёт
// (payDebt → privateCash) в месяц срока, после его доли за ваше жильё. Прогноз денег родителя 275.63 (fcPar27563) этого
// не видел: в следующем месяце его деньги — с возвратом, как в настоящем месяце.
function repay303(st,t){
 const p=st?.p;if(!p)return 0;
 const t0=Math.min(...Object.keys(st.cash).map(Number));
 let v=0;
 for(const d of s.debts||[])if(d.type==='friend'&&d.personId===p.id&&d.balance>.01&&t===Math.max(fin303(d.due),t0))
  v+=d.balance*fin303(typeof fxRate86==='function'?fxRate86(d.country,p.country):1);
 return v;
}
if(typeof household27514==='function'){
 const base=household27514;
 household27514=function(...args){
  const st=typeof fcPar27563!=='undefined'?fcPar27563:null,t=s?.clock?.ticks;
  const had=!!st&&Object.prototype.hasOwnProperty.call(st.cash,t+1);
  const out=base.apply(this,args);
  try{if(st&&!had&&Object.prototype.hasOwnProperty.call(st.cash,t+1)){const v=repay303(st,t);if(v>0)st.cash[t+1]+=v;}}catch(e){console.error(e);}
  return out;
 };
}

// ---------- Карточка жилья: строка «Сейчас» ----------
if(B303.housingBuild2734){
 housingBuild2734=function(ctx,...rest){
  const card=B303.housingBuild2734.call(this,ctx,...rest);
  try{
   const line=card&&Array.isArray(card.rows)?line303():'';
   if(line){
    const r=card.rows.find(x=>x.label==='Сейчас');
    if(r){const was=String(r.value||'').replace(/(^| · )у родителей$/,'').replace(/^у родителей$/,'');r.value=line;if(was)r.note=was;}
    else card.rows.unshift({label:'Сейчас',value:line});
   }
  }catch(e){console.error(e);}
  return card;
 };
}

// ---------- Мысли (277.1) ----------
const srcs303=['home303','sep303','tie303'];
function th303(id,o){return fill303(thoughts303[id],o);}
function thoughtCands303(){
 const st=s.parents303,t=tick303(),out=[];if(!st||s.age<18)return out;
 const add=(src,sub,w,make,key=sub)=>out.push({src,key:src+':'+key,w,make:()=>({...make(),sub})});
 const x=state303();
 if(x){
  const P=x.P,k=x.k,id={1:'th-01',2:'th-02',3:'th-03',4:'th-04',5:'th-05',6:'th-06',7:'th-07'}[k];
  // Мысль по черте героя (3.2), если она к месту в этом состоянии, — вместо мысли состояния (по зерну года).
  const tl=ids303(s).map(i=>heroLines303[i]).find(L=>L&&L.st.includes(k));
  if(tl&&h303('trait|'+s.year)<.5)add('home303','trait',1,()=>({text:fill303(tl.th),pid:P.id,k}),'trait:'+k);
  else if(id)add('home303',id,1,()=>({text:th303(id,{par:P}),pid:P.id,k}));
  if((k===1||k===3)&&st.k?.k===k&&t-st.k.t>=3&&st.told==null)add('home303','th-08',1,()=>({text:th303('th-08'),pid:P.id}));
  const mate=currentPartner();
  if(k===0&&x.norm!=='early'&&mate&&!mate.married&&fin303(mate.bond)>=60)add('home303','th-12',.8,()=>({text:th303('th-12'),pid:mate.id}));
 }else if(st.left&&!st.left.byFamily){
  const P=living(st.left.pid),d=t-st.left.t,mate=currentPartner(),alone=!(mate?.cohabit);
  if(P&&alone&&st.left.first&&d>=1&&d<=3)add('sep303','th-09',1,()=>({text:th303('th-09'),pid:P.id}));
  if(P&&alone&&d>=3&&d<=12)add('sep303','th-10',1,()=>({text:th303('th-10'),pid:P.id}));
 }
 if(st.back&&homeP303()){const d=t-st.back.t;if(d>=1&&d<=6)add('sep303','th-11',1,()=>({text:th303('th-11'),pid:st.back.pid}));}
 // Новый партнёр напоминает родителя того же пола (тёплые или натянутые отношения).
 const mate=currentPartner();
 if(mate&&st.mate?.id===mate.id&&t-st.mate.t<=12){
  const P=allParents303().find(p=>p.role===(mate.gender==='f'?'Мать':'Отец'));
  const tie=P?tie303(P):null;
  if(P&&(tie==='warm'||tie==='tense'))add('tie303','pt-03',.6,()=>({text:thoughts303['pt-03'][mate.gender==='f'?'f':'m'],pid:mate.id}));
 }
 return out;
}
function acts303(cur){
 const B=thoughts303.btn,out=[];
 try{
  const p=cur.pid!=null?living(cur.pid):null,F={par:p};
  const meet=(q,label)=>{if(q&&typeof meetingsMenu53==='function')out.push({label,fn:()=>meetingsMenu53(q.id)});};
  const ads=()=>{if(typeof housingSearch41==='function')out.push({label:B.ads,fn:()=>housingSearch41('rent')});};
  switch(cur.sub){
   case 'th-01':case 'th-06':ads();break;
   case 'th-02':if(typeof financeMenu==='function')out.push({label:B.budget,fn:()=>financeMenu()});break;
   case 'th-03':case 'th-04':case 'th-11':meet(p,B.talk);break;
   case 'th-05':if(typeof housingSearch41==='function')out.push({label:B.think,fn:()=>housingSearch41('rent')});break;
   case 'th-07':meet(p,fill303(B.talkT,F));break;
   case 'th-08':if(p)out.push({label:B.now,fn:()=>{const st=st303();st.told=tick303();rel303(p,{strain:2});rec303('hp-15',{par:p});save();render();}});break;
   case 'th-09':meet(p,fill303(B.call,F));break;
   case 'th-10':meet(p,fill303(B.call,F));if(p&&!local303(p)&&typeof visitPersonMenu62==='function')out.push({label:B.visit,fn:()=>visitPersonMenu62(p.id)});break;
   case 'th-12':meet(p,fill303(B.talkN,{p}));break;
   case 'pt-03':if(p&&typeof personDetail==='function')out.push({label:B.thinkP,fn:()=>personDetail(p.id)});break;
   case 'trait':{
    const k=cur.k;
    if(k===1||k===2||k===6)ads();else if(k===7)meet(p,fill303(B.talkT,F));else meet(p,B.talk);
    break;}
  }
 }catch(e){console.error(e);}
 return out;
}
function still303(cur){
 const st=s?.parents303,t=tick303();if(!st||s.age<18)return false;
 if(cur.src==='home303'){
  const x=state303();if(!x)return false;
  if(cur.sub==='th-08')return (x.k===1||x.k===3)&&st.told==null;
  if(cur.sub==='th-12'){const m=currentPartner();return x.k===0&&!!m&&!m.married;}
  return cur.k==null||x.k===cur.k;
 }
 if(cur.src==='sep303'){
  if(cur.sub==='th-11')return !!homeP303()&&!!st.back;
  return !homeP303()&&!!st.left&&!st.left.byFamily;
 }
 if(cur.sub==='pt-03'){const m=currentPartner();return !!m&&m.id===cur.pid;}
 return true;
}
if(B303.candidateList2771){
 candidateList2771=function(...args){
  const out=B303.candidateList2771.apply(this,args);
  try{if(Array.isArray(out)&&s&&!s.dead&&s.parents303)out.push(...thoughtCands303().filter(c=>{try{return acts303({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){window.__err303=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
if(B303.still2771){
 still2771=function(cur,...a){
  if(!srcs303.includes(cur?.src))return B303.still2771.call(this,cur,...a);
  try{return still303(cur);}catch(e){return true;}
 };
}
if(B303.acts2771){
 acts2771=function(cur,...a){
  if(!srcs303.includes(cur?.src))return B303.acts2771.call(this,cur,...a);
  return acts303(cur);
 };
}

// ---------- Месяц ----------
autonomousMonth=function(...args){
 const out=B303.autonomousMonth.apply(this,args);
 try{month303();}catch(e){window.__err303=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение жизни (274) ----------
// Новый герой — с чистого листа: состояние заведёт первый месяц (снимок адреса без событий задним числом).
if(B303.transformLife274){
 transformLife274=function(F,...rest){
  const out=B303.transformLife274.call(this,F,...rest);
  try{if(F)delete F.parents303;}catch(e){console.error(e);}
  return out;
 };
}
