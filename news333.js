'use strict';
// Сборка 333 «Новости страны» (просьба владелицы 14). Данные и тексты — news333-data.js, окна очереди — news333-win.js.
//
//  • Новости страны — одна чистая функция news333(cc, год): прошлое (до 2026) — настоящие события (шаги таблиц законов,
//    которые уже есть в игре, и список news333Real), будущее — по зерну мира (s.inf294.seed — хеш личности, его же
//    переносит продолжение 274): 1–2 новости на страну за десятилетие, тяжёлые — не чаще раза в 8 лет; экономика — шоки
//    рядов инфляции 294 (shocks294 — те же числа, что в «Финансах»).
//  • Будущий шаг закона — шаг в таблице, читается прежними функциями: law27580 (браки), law27519 (усыновление, донорское
//    ЭКО), poly27588, embryoMax287, lawTeen289 (табак), retireAge283, norm331 ('draft', 'who', 'work.h', нормы),
//    citizenshipRules231[cc].dual (геттер по году). Новость сдвигает норму страны (norm331 → norm2772) за 5 лет;
//    normPull2772 — ещё и тяга нормы своего поколения (старшие держат нормы молодости), герой понемногу перенимает
//    нормы страны, где живёт (s.news333.nv, дрейф s.norms2772).
//  • «Помощь» → «Настройки» → «Будущее · случайное / как в жизни»: в «как в жизни» новостей по зерну нет (законы после 2026
//    стоят); уже случившееся остаётся. Мир — отрезками s.news333.runs [[с года, по год]]: старое сохранение начинает
//    будущее со следующего года после открытия, задним числом ничего не меняется; настоящие шаги, которых игра раньше не
//    знала (двойное гражданство Германии 2024, Норвегии 2020), у старого сохранения — с года после открытия (s.news333.pin).
//  • Показ: новость страны, где живёт герой (с 12 лет), — строка в «Истории» (тег «Новости», обязательная) с датой
//    вступления; городская — только своего города. Окно «Новости страны» — «Найти действие» и «Как здесь принято».
//  • Призыв героя (norm331 'draft' и 'who', news333Draft): в 18 — повестка окном через шлюз и пункт «Ожидают ответа»:
//    служить (работа — как отпуск за свой счёт 302, учёба — академический отпуск, неделя 276 — служба, довольствие —
//    строка «Финансов»), отсрочка учёбой, заплатить (Турция), уехать (за границей не призывают). Без ответа — служба.
//  • Китай: при переезде (18+, не гражданин) — окно «Гражданство Китая»: готовиться к китайскому (прежние паспорта
//    придётся сдать) или жить по виду на жительство (натурализация в Китае закрыта).
// Случайные числа игры не тратятся (u294 по зерну мира), отрисовка и окна не пишут.

const B333={};
for(const k of ['law27580','law27519','poly27588','embryoMax287','lawTeen289','retireAge283','norm331','normPull2772',
 'autonomousMonth','advanceMonth','monthlyFinance','monthlyBudget','lines27514','forecast27514','schedule23','week276',
 'leaveNow302','leaveAt302','heroAt278','heroBlock278','heroAway278','jobHours27516','start','loadCharacter',
 'transformLife274','settings277','actionCatalog24','decisionItems24','decisionRecord24','decisionActive24','openDecision24',
 'dismissKind59','topic270','mustFree277','commuteFor16','layoffRisk231','housingQuote97','naturalizationQuote45',
 'countryMenu331','countryRows331','at27514','idleNow305','jobEligibility16','backgroundJobSearch78','businessPresent263','startJob16','acceptJob16'])B333[k]=typeof globalThis[k]==='function'?globalThis[k]:null;
const C333=news333Cfg,T333=news333T;

// ---------- Помощники ----------
function fin333(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function U333(...k){return typeof u294==='function'?u294(seed333()+'|333|'+k.join('|')):.5;}
function seed333(){return s?.inf294?.seed!=null?String(s.inf294.seed):'294';}
let phase333=0; // внутри хода месяца тик уже новый, а месяц на экране ещё прежний
function nowYM333(){return s?.clock?fin333(s.year)*12+fin333(s.clock.month)+(phase333?1:0):2026*12;}
function tickYM333(t){return nowYM333()+(fin333(t)-fin333(s?.clock?.ticks));}
function ymTick333(ym){return fin333(s?.clock?.ticks)+(ym-nowYM333());}
const prep333=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const gen333m=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function ymLabel333(ym,f){const y=Math.floor(ym/12),m=((ym%12)+12)%12;return (f==='in'?prep333[m]:f==='since'?gen333m[m]:String(months?.[m]||'').toLowerCase())+' '+y;}
function inC333(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}
function capW333(cc){const w=inC333(cc);return w.charAt(0).toUpperCase()+w.slice(1);}
function fill333(str,o={}){
 return String(str??'').replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a).replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
}
function ageWord333(a){
 const n=Math.round(fin333(a)*12),y=Math.floor(n/12),m=n%12;
 const yw=typeof years==='function'?years(y):y+' лет';
 return m?yw+' '+m+' мес.':yw;
}
function fromAge333(a){a=Math.round(a);return 'с '+a+' '+(a%10===1&&a%100!==11?'года':'лет');}
function hoursWord333(h){h=Math.round(h);const t=h%10,c=h%100;return h+' '+(t===1&&c!==11?'час':t>=2&&t<=4&&(c<12||c>14)?'часа':'часов');}
function step333(v,y){if(!Array.isArray(v))return v;if(!v.length)return null;let r=v[0][1];for(const [a,x] of v)if(y>=a)r=x;return r;}
function wd333(){try{return !!navigator.webdriver;}catch(e){return false;}}

// ---------- Состояние ----------
// s.news333 {v, mode 'rand'|'life', runs [[с, по]], pin (год открытия старого сохранения), lym, lcc (что уже записано),
//  young (герою было меньше 18 при начале), dr (призыв), cn (Китай), nv (нормы героя)}.
function st333r(){return s?.news333&&s.news333.v===333?s.news333:null;}
function defMode333(){return wd333()&&!window.__news333Def?'life':window.__news333Def||'rand';}
function runsFor333(mode,from){return mode==='rand'?[[Math.max(C333.fut,from),9999]]:[];}
function ensure333(kind){
 if(!s||!s.country||!s.clock)return null;
 if(st333r())return s.news333;
 const mode=defMode333(),y=fin333(s.year,2026);
 const st={v:333,mode,runs:runsFor333(mode,kind==='new'?C333.fut:y+1),pin:kind==='new'?null:y,lym:nowYM333(),lcc:s.country,
  young:fin333(s.age)<C333.draft.age,quiet:wd333()&&!window.__news333Def?1:0,dr:{},cn:null};
 s.news333=st;
 // Уже живёте в Китае не гражданином (старое сохранение) — выбор задним числом не спрашиваем: «готовиться» (ничего не закрыто).
 if(kind!=='new')cnSilent333(st);
 return st;
}
function st333(){return ensure333('open');}
function runs333(){const st=st333r();if(st)return st.runs;const mode=defMode333();return runsFor333(mode,fin333(s?.year,2026)+1);}
function pin333(){const st=st333r();return st?st.pin:fin333(s?.year,2026);}

// ---------- Прошлое: шаги таблиц и список ----------
const realCache333={};
function confOf333(c){return c==='A'||c==='h'?'A':c==='B'||c==='m'?'B':'C';}
function real333(cc){
 if(realCache333[cc])return realCache333[cc];
 const out=[],F=C333.from,LAST=2026;
 const add=(kind,y,v,c,extra={})=>{if(y>=F&&y<=LAST)out.push({id:'d|'+cc+'|'+kind+'|'+y,src:'real',cc,kind,v,ay:y,am:0,ey:y,em:0,yo:1/* 275.95: месяц таблицы неизвестен — показывать только год */,c:confOf333(c),...extra});};
 try{for(const [y,v] of (typeof marriageLaw27580!=='undefined'&&marriageLaw27580[cc]?.s)||[])add('marry',y,v,marriageLaw27580[cc].c);}catch(e){}
 try{const P=polygamy27588?.[cc];for(const [y,v] of P?.s||[])if(T333.poly[v])add('poly',y,v,P.c);}catch(e){}
 try{const L=parentLaw27519?.[cc];
  for(const [y,v] of L?.adopt?.pair||[])if(v)add('adopt',y,true,'B');
  const d=L?.donor?.f||[];d.forEach(([y,v],i)=>{if(i>0||y>F)add('donor',y,!!v,'B');});}catch(e){}
 try{const E=embryoLaw287?.[cc];(E?.max||[]).forEach(([y,v],i)=>{if(i>0)add('ivf',y,v,E.c);});}catch(e){}
 try{const tb=teenLaw289?.[cc]?.tob||[];tb.forEach(([y,v],i)=>{if(i>0||y>F)add('tob',y,v,'B');});}catch(e){}
 try{const P=country331?.[cc],dr=P?.draft;
  if(Array.isArray(dr))for(let i=1;i<dr.length;i++){const [y,m]=dr[i],pm=dr[i-1][1];add('draft',y,{m,from:pm},P.c);}}catch(e){}
 for(const r of news333Real)if(r.cc===cc){const a=r.a||[r.y,r.m];out.push({id:'r|'+r.id,src:'real',cc,kind:'hand',ay:a[0],am:a[1],ey:r.y,em:r.m,c:r.c,t:r.t,x:r.x,fx:r.fx||null});}
 out.sort((a,b)=>(a.ay*12+a.am)-(b.ay*12+b.am));
 return realCache333[cc]=out;
}
// Шаги двойного гражданства из списка (Германия 2024, Норвегия 2020).
function realDual333(cc){return news333Real.filter(r=>r.cc===cc&&r.fx&&r.fx.dual!=null);}

// ---------- Будущее по зерну ----------
let genCache333={k:null,m:{}};
function cities333(cc){return (typeof cities!=='undefined'&&cities[cc])||[countries[cc]?.city].filter(Boolean);}
function kindW333(K,cc){const w=K.w[cc];return Number.isFinite(w)?w:fin333(K.w._);}
// Значения законов на год y — прежними функциями (до обёрток 333) и уже сгенерированные шаги (st).
function base333(cc,y,st){
 const mar=st.marry!=null?st.marry:B333.law27580?B333.law27580(cc,y):'none';
 const L=B333.law27519?B333.law27519(cc,y):{};
 const P=B333.poly27588?B333.poly27588(cc,y):{need:'no'};
 const emb=st.emb!=null?st.emb:B333.embryoMax287?B333.embryoMax287(cc,y):3;
 const tob=st.tob!=null?st.tob:B333.lawTeen289?fin333(B333.lawTeen289(cc,y).tob):18;
 const h=st.h!=null?st.h:fin333(B333.norm331?B333.norm331(cc,'work.h',y):40,40);
 const dm=st.draft!=null?st.draft:fin333(B333.norm331?B333.norm331(cc,'draft',y):0);
 const who=st.who||(B333.norm331?B333.norm331(cc,'who',y):'m')||'m';
 const dual=st.dual!=null?st.dual:dualBase333(cc,y);
 return {mar,adopt:st.adopt!=null?st.adopt:!!L.adoptPair,donor:st.donor!=null?st.donor:!!L.donorF,poly:st.poly||P.need,emb,tob,h,dm,who,dual};
}
function lawYM333(ay,am,lag){
 const e=ay*12+am+lag;
 return e%12===0?e:(Math.floor(e/12)+1)*12; // законы — с января
}
function make333(kind,cc,sl,st,seed){
 const K=news333Kinds[kind],u=(...k)=>U333(cc,kind,sl.y,sl.m,sl.i,...k);
 const ay=sl.y,am=sl.m,A=ay*12+am;
 const ev=(v,eym,extra={})=>({id:'g|'+cc+'|'+kind+'|'+ay+'|'+am,src:'gen',cc,kind,v,ay,am,ey:Math.floor(eym/12),em:eym%12,c:'C',heavy:!!K.heavy,...extra});
 const lag=(r)=>Math.round(r[0]+(r[1]-r[0])*u('lag'));
 const law=()=>lawYM333(ay,am,lag(C333.lag.law));
 const b=base333(cc,ay+1,st);
 if(kind==='marry'){
  if(!['none','cert','union'].includes(b.mar))return null;
  const v=b.mar==='union'?'marry':b.mar==='cert'?(u('v')<.6?'marry':'union'):(u('v')<.3?'marry':'union');
  return ev(v,law());
 }
 if(kind==='adopt')return !b.adopt&&['marry','union'].includes(b.mar)?ev(true,law()):null;
 if(kind==='donor')return !b.donor?ev(true,law()):null;
 if(kind==='poly'){
  if(!b.poly||b.poly==='no')return null;
  return ev(b.poly==='court+consent'||u('v')<.5?'no':'court+consent',law());
 }
 if(kind==='ivf')return b.emb>=2?ev(b.emb-1,law()):null;
 if(kind==='tob')return b.tob>0&&b.tob<21?ev(21,law()):null;
 if(kind==='retire'){
  const e=lawYM333(ay,am,lag(C333.lag.retire)),Y=Math.floor(e/12);
  const m0=fin333(B333.retireAge283?B333.retireAge283(cc,Y,'m'):65,65)+fin333(st.rd),f0=fin333(B333.retireAge283?B333.retireAge283(cc,Y,'f'):65,65)+fin333(st.rd);
  let d;
  if(m0<68)d=u('v')<.75?1:2;
  else if(m0<70)d=u('v')<.15?-1:1;
  else return null;
  return ev(d,e,{m:m0+d,f:f0+d});
 }
 if(kind==='dual')return !b.dual&&cc!=='cn'&&cc!=='nl'?ev(true,law()):null;
 if(kind==='week')return b.h>=37?ev(u('v')<.6?32:35,law()):null;
 if(kind==='draftBack'){
  if(b.dm>0)return null;
  return ev({m:[6,9,12][Math.floor(u('m')*3)%3],sel:[.1,.2,.3][Math.floor(u('s')*3)%3]},law());
 }
 if(kind==='draftEnd')return b.dm>0?ev({m:0},law()):null;
 if(kind==='draftWomen')return cc==='kr'&&b.dm>0&&b.who!=='all'?ev({who:'all'},law()):null;
 if(K.city){
  const list=cities333(cc);if(!list.length)return null;
  let city=list[Math.floor(u('c')*list.length)%list.length];
  if(kind==='games'){
   const big=list.filter(c=>typeof bigCities288!=='undefined'&&bigCities288[c]);
   city=(big.length?big:[countries[cc]?.city||list[0]])[0];
   const e=A+lag(C333.lag.games);
   return ev(u('v')<.5?'olympics':'cup',e,{city});
  }
  if(kind==='metro')return ev(true,A+lag(C333.lag.metro),{city});
  return ev(true,A,{city});
 }
 if(kind==='holiday'){const free=news333Holidays.filter(h=>!(st.hol||[]).includes(h));if(!free.length)return null;return ev(free[Math.floor(u('h')*free.length)%free.length],A);}
 return ev(true,A);
}
function apply333(ev,st){
 const k=ev.kind,v=ev.v;
 if(k==='marry')st.marry=v;else if(k==='adopt')st.adopt=true;else if(k==='donor')st.donor=true;else if(k==='poly')st.poly=v;
 else if(k==='ivf')st.emb=v;else if(k==='tob')st.tob=v;else if(k==='retire')st.rd=fin333(st.rd)+v;else if(k==='dual')st.dual=true;
 else if(k==='holiday')(st.hol??=[]).push(v);
 else if(k==='week')st.h=v;else if(k==='draftBack')st.draft=v.m;else if(k==='draftEnd')st.draft=0;else if(k==='draftWomen')st.who='all';
}
function inRuns333(ev,runs){return runs.some(([a,b])=>ev.ay>=a&&ev.ay<=b);} // по году объявления: объявленное остаётся при любом переключении
function build333(cc,runs){
 const out=[];if(!runs.length||!countries[cc])return out;
 const slots=[],P=C333.perDecade;
 for(let D=Math.floor(C333.fut/10)*10;D<=C333.last;D+=10){
  const u=U333(cc,'n',D),n=u<P[0]?0:u<P[0]+P[1]?1:2;
  for(let i=0;i<n;i++){
   const y=D+Math.floor(U333(cc,'y',D,i)*10),m=Math.floor(U333(cc,'m',D,i)*12)%12;
   if(y>=C333.fut&&y<=C333.last)slots.push({y,m,i,D});
  }
 }
 slots.sort((a,b)=>(a.y*12+a.m)-(b.y*12+b.m)||a.i-b.i);
 const st={},last={};let heavy=-999;
 for(const sl of slots){
  const cands=[];let sum=0;
  for(const [kind,K] of Object.entries(news333Kinds)){
   const w=kindW333(K,cc);if(!(w>0))continue;
   if(K.heavy&&sl.y-heavy<C333.heavyGap)continue;
   if(K.once&&last[kind]!=null)continue;
   if(K.gap&&last[kind]!=null&&sl.y-last[kind]<K.gap)continue;
   let ev=null;try{ev=make333(kind,cc,sl,st);}catch(e){ev=null;}
   if(!ev||!inRuns333(ev,runs))continue;
   cands.push([w,ev]);sum+=w;
  }
  if(!cands.length)continue;
  let r=U333(cc,'k',sl.y,sl.m,sl.i)*sum,pick=cands[cands.length-1][1];
  for(const [w,ev] of cands){r-=w;if(r<0){pick=ev;break;}}
  apply333(pick,st);last[pick.kind]=sl.y;if(pick.heavy)heavy=sl.y;
  out.push(pick);
 }
 return out;
}
function gen333(cc){
 const runs=runs333(),k=seed333()+'|'+JSON.stringify(runs);
 if(genCache333.k!==k)genCache333={k,m:{}};
 return genCache333.m[cc]||(genCache333.m[cc]=build333(cc,runs));
}
// Шоки экономики 294 (рецессия, девальвация) и восстановление — объявление тех же чисел.
let shockCache333={k:null,m:{}};
function shocks333(cc){
 const I=s?.inf294||{},k=seed333()+'|'+I.b2942+'|'+I.b2943+'|'+I.b429/* 429 */+'|'+I.b566+'|'+JSON.stringify(s?.news333?.runs||null)/* 566: год правил перехода на евро и «Будущее» 333 (год перехода — по нему) — шоки после перехода другие (кэш не должен пережить отметку при открытии и смену «Будущего») */;
 if(shockCache333.k!==k)shockCache333={k,m:{}};
 if(shockCache333.m[cc])return shockCache333.m[cc];
 const out=[];
 try{
  if(typeof shocks294==='function'){
   const list=shocks294(cc).filter(x=>x.y>=2026),ys=new Set(list.map(x=>x.y));
   const euro=typeof inflation294Scenario!=='undefined'&&inflation294Scenario.euro.includes(cc);
   for(const x of list){
    const kind=x.kind==='deval'&&!euro?'deval':'recession';
    let pi=null;
    if(kind==='deval'){try{const S=rawSer294(null,cc);pi=Math.round(S.pi[yi294(x.y)]);}catch(e){pi=null;}}
    out.push({id:'x|'+cc+'|'+kind+'|'+x.y,src:'shock',cc,kind,v:pi,ay:x.y,am:kind==='deval'?1:2,ey:x.y,em:kind==='deval'?1:2,c:'B',heavy:true});
    if(kind==='recession'&&!ys.has(x.y+1))out.push({id:'x|'+cc+'|recovery|'+(x.y+1),src:'shock',cc,kind:'recovery',v:true,ay:x.y+1,am:4,ey:x.y+1,em:4,c:'B'});
   }
  }
 }catch(e){console.error(e);}
 return shockCache333.m[cc]=out;
}
// Все новости страны (без отбора по времени), по объявлению.
function all333(cc){
 const list=[...real333(cc),...gen333(cc),...shocks333(cc)];
 return list.sort((a,b)=>(a.ay*12+a.am)-(b.ay*12+b.am)||String(a.id).localeCompare(String(b.id)));
}
// Новости страны к году Y (объявленные не позже декабря Y) — чистая, без записи в s.
function news333(cc,Y){
 const lim=Number.isFinite(Y)?Y*12+11:nowYM333();
 return all333(cc).filter(e=>e.ay*12+e.am<=lim);
}
window.news333=news333;
// Последний шаг «по зерну» вида kinds, действующий на год y.
function lastGen333(cc,kinds,y){
 if(!s||!countries[cc])return null;
 let r=null;
 for(const e of gen333(cc))if(kinds.includes(e.kind)&&e.ey<=y)r=e;
 return r;
}

// ---------- Законы: прежние функции видят шаг новости ----------
function yr333(y){return Number.isFinite(Number(y))?Number(y):fin333(s?.year,2026);}
if(B333.law27580)law27580=function(cc=s?.country,year=s?.year,...a){const v=B333.law27580.call(this,cc,year,...a);const e=lastGen333(cc,['marry'],yr333(year));return e?e.v:v;};
if(B333.law27519)law27519=function(cc=s?.country,year=s?.year,...a){
 const L=B333.law27519.call(this,cc,year,...a),y=yr333(year);
 const ad=lastGen333(cc,['adopt'],y),dn=lastGen333(cc,['donor'],y);
 if(!ad&&!dn)return L;
 return {...L,...(ad?{adoptPair:true}:{}),...(dn?{donorF:true}:{})};
};
if(B333.poly27588){poly27588=function(cc=s?.country,year=s?.year,...a){const R=B333.poly27588.call(this,cc,year,...a);const e=lastGen333(cc,['poly'],yr333(year));return e?{...R,need:e.v}:R;};window.poly27588=poly27588;}
if(B333.embryoMax287)embryoMax287=function(cc=s?.country,year=s?.year,...a){const v=B333.embryoMax287.call(this,cc,year,...a);const e=lastGen333(cc,['ivf'],yr333(year));return e?Math.max(1,Math.min(v,e.v)):v;};
if(B333.lawTeen289)lawTeen289=function(cc,year,...a){const L=B333.lawTeen289.call(this,cc,year,...a);const e=lastGen333(cc,['tob'],yr333(year));return e&&fin333(L.tob)<e.v?{...L,tob:e.v}:L;};
function retireDelta333(cc,y){if(!s)return 0;let d=0;for(const e of gen333(cc))if(e.kind==='retire'&&e.ey<=y)d+=e.v;return d;}
if(B333.retireAge283)retireAge283=function(cc,year,gender,...a){const v=B333.retireAge283.call(this,cc,year,gender,...a);const d=retireDelta333(cc,yr333(year));return d?v+d:v;};
// Нормы и служба — norm331.
function shift333(cc,key,y){
 if(!s)return 0;let d=0;const N=C333.norm.years;
 const add=e=>{const n=news333Kinds[e.kind]?.norm;if(!n||!n[key])return;const k=Math.max(0,Math.min(1,(y-e.ey+1)/N));d+=n[key]*k;};
 for(const e of gen333(cc))if(e.ey<=y)add(e); // прошлое уже в цифрах профиля 331
 return d;
}
function clamp333(v,a,b){return Math.max(a,Math.min(b,Math.round(v*100)/100));}
if(B333.norm331)norm331=function(cc,key,year,...a){
 const v=B333.norm331.call(this,cc,key,year,...a);
 try{
  if(v==null||!s)return v;
  const y=yr333(year);
  if(key==='draft'){const e=lastGen333(cc,['draftBack','draftEnd'],y);return e?e.v.m:v;}
  if(key==='who'){const e=lastGen333(cc,['draftWomen'],y);return e?'all':v;}
  if(key==='work.h'){const e=lastGen333(cc,['week'],y);return e?e.v:v;}
  if(key==='work.ot'||key==='fam.press'||key==='fam.div'){const d=shift333(cc,key,y);return d?clamp333(fin333(v)+d,0,1):v;}
  const m=/^axis\.(\w+)$/.exec(String(key));
  if(m){
   const ax=m[1],d=ax==='work'?2*shift333(cc,'work.ot',y):ax==='family'?2*shift333(cc,'fam.press',y):['faith','roles','eco'].includes(ax)?shift333(cc,'ax.'+ax,y):0;
   return d?clamp333(fin333(v)+d,-1,1):v;
  }
 }catch(e){console.error(e);}
 return v;
};
// Двойное гражданство по году: геттер у citizenshipRules231[cc].dual (таблица 231 не правится).
const dualOrig333={};
function dualBase333(cc,y){
 const orig=dualOrig333[cc];
 const R=realDual333(cc);
 if(!R.length)return orig;
 const pin=s?pin333():null;
 if(pin!=null&&y<=pin)return orig;
 let v=null;for(const r of R)if(y>=r.y)v=r.fx.dual;
 if(v==null)return !R[0].fx.dual; // до первого шага — наоборот
 return v;
}
function dual333(cc,y){
 if(!s)return dualOrig333[cc];
 y=yr333(y);
 if(lastGen333(cc,['dual'],y))return true;
 return dualBase333(cc,y);
}
try{
 if(typeof citizenshipRules231==='object')for(const cc of Object.keys(citizenshipRules231)){
  const R=citizenshipRules231[cc];if(!R||Object.getOwnPropertyDescriptor(R,'dual')?.get)continue;
  dualOrig333[cc]=!!R.dual;
  Object.defineProperty(R,'dual',{get(){try{return !!dual333(cc,s?.year);}catch(e){return dualOrig333[cc];}},set(v){dualOrig333[cc]=!!v;},enumerable:true,configurable:true});
 }
}catch(e){console.error(e);}

// ---------- Нормы тянут людей (277.2) ----------
const axes333=()=>typeof normAxes2772!=='undefined'?normAxes2772:['work','family','faith','roles','eco','habits'];
function norm333(cc,ax,y){return typeof norm2772==='function'?fin333(norm2772(cc,ax,y)):0;}
// Норма, по которой живёт человек: своего поколения (как было, когда ему было 20). Герой — по нынешней норме (своего
// дрейфа у героя нет: его тягу к нормам игра пока не читает).
function personNorm333(p,ax){
 if(!p||!s)return 0;
 if(p===s||p.id==='player')return norm333(s.country,ax,s.year);
 const cc=p.country||s.country,y=Math.min(fin333(s.year),fin333(s.year)-fin333(p.age)+20);
 return norm333(cc,ax,y);
}
if(B333.normPull2772)normPull2772=function(p,ax,...a){
 const v=B333.normPull2772.call(this,p,ax,...a);
 try{
  if(!p||!s||!axes333().includes(ax))return v;
  const now=norm333(p===s||p.id==='player'?s.country:(p.country||s.country),ax,s.year);
  const d=personNorm333(p,ax)-now;
  return Math.abs(d)<.005?v:clamp333(fin333(v)+C333.norm.k*d,-1,1);
 }catch(e){return v;}
};
// ---------- Город: метро, завод, Олимпиада, туристы ----------
function cityEvents333(cc,city,kinds){return gen333(cc).filter(e=>e.city===city&&kinds.includes(e.kind));}
function curYM333(){return s?.clock?fin333(s.year)*12+fin333(s.clock.month):0;}
function metroMul333(cc,city){
 if(!s||!city)return 1;
 const ym=curYM333();let n=0;
 for(const e of cityEvents333(cc,city,['metro']))if(e.ey*12+e.em<=ym)n++;
 return Math.pow(1-C333.metro,Math.min(2,n));
}
if(B333.commuteFor16)commuteFor16=function(v,...a){
 const r=B333.commuteFor16.call(this,v,...a);
 try{
  if(!s||!v||!(r>0)||v.format==='remote'||v.country!==s.country)return r;
  const city=typeof residenceCity==='function'?residenceCity():'';
  if(v.city!==city)return r;
  let car=false;try{const veh=s.transport56&&typeof selectedVehicle56==='function'?selectedVehicle56():null;car=!!veh&&['car','bike'].includes(veh.kind);}catch(e){}
  if(car)return r;
  const m=metroMul333(s.country,city);
  return m<1?Math.round(r*m):r;
 }catch(e){return r;}
};
function plantMul333(cc,city){
 if(!s||!city)return 1;
 const ym=curYM333();
 return cityEvents333(cc,city,['plant']).some(e=>ym>=e.ay*12+e.am&&ym<e.ay*12+e.am+C333.plant.months)?C333.plant.mul:1;
}
if(B333.layoffRisk231)layoffRisk231=function(...a){
 const r=B333.layoffRisk231.apply(this,a);
 try{const w=s?.job?.workplace;if(w&&r>0){const m=plantMul333(w.country||s.country,w.city);if(m!==1)return r*m;}}catch(e){}
 return r;
};
function rentMul333(cc,city){
 if(!s||!city)return 1;
 const ym=curYM333(),R=C333.rent;let m=1;
 for(const e of cityEvents333(cc,city,['games','tourism'])){
  const a=e.ay*12+e.am;
  if(e.kind==='games'&&ym>=a&&ym<=e.ey*12+e.em+R.gamesAfter)m*=1+R.games;
  if(e.kind==='tourism'&&ym>=a&&ym<a+R.tourismMonths)m*=1+R.tourism;
 }
 return m;
}
if(B333.housingQuote97)housingQuote97=function(country,city,...a){
 const q=B333.housingQuote97.call(this,country,city,...a);
 try{
  if(!q||typeof q!=='object')return q;
  const m=rentMul333(country,city);if(m===1)return q;
  const o={...q};
  for(const k of ['rent','roomRent'])if(Number.isFinite(o[k]))o[k]=o[k]*m;
  if(Number.isFinite(o.purchase))o.purchase=o.purchase*(1+(m-1)/2);
  return o;
 }catch(e){return q;}
};

// ---------- Тексты новостей ----------
function ttl333(e){
 const k=e.kind,T=T333,cc=e.cc;
 let p=null;
 if(e.kind==='hand')return [e.t,e.x];
 if(k==='marry')p=T.marry[e.v];
 else if(k==='donor')p=T.donor[String(!!e.v)];
 else if(k==='poly')p=T.poly[e.v];
 else if(k==='retire')p=T.retire[e.v>0?'up':'down'];
 else if(k==='draft'){p=e.v.m===0?T.draft.end:e.v.from===0?T.draft.back:T.draft.len;}
 else if(k==='draftBack')p=T.draft.back;else if(k==='draftEnd')p=T.draft.end;else if(k==='draftWomen')p=T.draft.women;
 else if(k==='games')p=T.games[e.v]||T.games.cup;
 else p=T[k];
 if(!Array.isArray(p))return ['',''];
 const o={W:capW333(cc),w:inC333(cc),C:e.city||'',G:(typeof migr332Gen!=='undefined'&&migr332Gen[cc])||countries[cc]?.name||''};
 if(k==='ivf')o.X=T.ivfN[e.v]||e.v;
 if(k==='tob')o.X=fromAge333(e.v);
 if(k==='retire'){o.X=ageWord333(Math.abs(e.v)).replace(/^1 год$/,'год');o.M=ageWord333(e.m);o.F=ageWord333(e.f);}
 if(k==='week')o.H=hoursWord333(e.v);
 if(k==='draft'||k==='draftBack')o.M=e.v.m;
 if(k==='games')o.X=e.ey;
 if(k==='holiday')o.X=e.v;
 if(k==='deval')o.X=e.v!=null?e.v:'';
 let text=fill333(p[1],o);
 if(k==='deval'&&e.v==null)text=text.replace(/; за год цены могут вырасти примерно на %\./,'.');
 if(k==='retire'&&o.M===o.F)text=text.replace('мужчины — с '+o.M+', женщины — с '+o.F,'для всех — с '+o.M);
 return [fill333(p[0],o),text];
}
function full333(e){
 const [t,x]=ttl333(e),eym=e.ey*12+e.em,aym=e.ay*12+e.am;
 let tail='';
 if(eym>aym){
  const W=T333.when,k=e.kind==='retire'?'retire':e.kind==='metro'?'metro':news333Kinds[e.kind]?.law||['marry','adopt','donor','poly','ivf','tob','draft','hand'].includes(e.kind)?'law':'';
  if(k)tail=fill333(W[k],{D:ymLabel333(eym,k==='metro'?'in':'since')});
 }
 return [t,x+tail];
}

// ---------- Ход месяца: записи, призыв, Китай, нормы ----------
function quiet333(){return !!st333r()?.quiet;}
function newsMonth333(st){
 const now=nowYM333();
 if(st.lcc!==s.country){st.lcc=s.country;st.lym=now;return;}
 const from=fin333(st.lym,now);
 if(now<=from)return;
 st.lym=now;
 if(quiet333()||fin333(s.age)<C333.kidAge||s.dead)return;
 if(now-from>C333.gap)return; // пропущенные месяцы (откат на прежнюю сборку) — тихо, без пачки записей
 const city=typeof residenceCity==='function'?residenceCity():'';
 for(const e of all333(s.country)){
  const a=e.ay*12+e.am;if(a<=from||a>now)continue;
  if(e.city&&e.kind!=='games'&&e.city!==city)continue;
  const [t,x]=full333(e);if(!t)continue;
  log(t,x,T333.tag,true);
 }
}
autonomousMonth=function(...args){
 const out=B333.autonomousMonth.apply(this,args);
 try{month333();}catch(e){window.__err333=String(e&&e.stack||e);console.error(e);}
 return out;
};
function month333(){
 if(!s||s.dead||!s.clock)return;
 const st=st333();if(!st)return;
 const T=s.clock.ticks;
 if(st.mt===T)return;st.mt=T;
 newsMonth333(st);
 if(!st.quiet){draftMonth333(st,T);cnMonth333(st,T);}
}
advanceMonth=function(...args){
 const keep=phase333;phase333=1;
 try{return B333.advanceMonth.apply(this,args);}finally{phase333=keep;}
};

// ---------- Призыв ----------
function citizen333(cc=s.country){return (s.citizenships||[]).includes(cc);}
function draftInfo333(cc=s.country,y=s.year){
 const m=fin333(norm331(cc,'draft',y)),who=norm331(cc,'who',y)||'m',D=news333Draft[cc]||{};
 const back=lastGen333(cc,['draftBack'],y);
 return {m,who,sel:back?back.v.sel:fin333(D.sel,.2),pay:fin333(D.pay,.2),max:fin333(step333(D.max,y),25),buy:fin333(D.buy),part:fin333(D.part)};
}
// Призывают ли этого героя в стране cc по закону года (служба есть, пол, гражданство).
function drLaw333(cc=s.country){
 const d=draftInfo333(cc);
 return d.m>0&&(d.who==='all'||s.gender==='m')&&citizen333(cc);
}
function drEligible333(){
 if(!s||s.dead||fin333(s.age)<C333.draft.age)return false;
 return drLaw333()&&fin333(s.age)<=draftInfo333().max;
}
function studying333(){
 try{
  const x=typeof path16==='function'?path16():null,t=x?.study;
  if(t&&t.status!=='paused')return true;
  if((x?.applications||[]).some(a=>a&&['offered','accepted','enrolled'].includes(a.status)))return true; // учёба принята, ещё не началась
 }catch(e){}
 return !!(s.studyTrack&&!s.studyTrack.userPaused);
}
// Служба на тике t: идёт (serve) или назначена и начнётся (plan) — та же функция для месяца, строк и прогноза. План
// действует, если к его началу вы в стране и призыв по закону есть; служба — пока вы в стране.
function svc333(t){
 const dr=st333r()?.dr;if(!dr)return null;
 const S=dr.serve||dr.plan;if(!S)return null;
 if(t<S.t0||t>=S.t0+S.m)return null;
 if(S.cc!==s.country)return null;
 if(!dr.serve&&!drLaw333(S.cc))return null;
 return S;
}
function full333svc(t){const S=svc333(t);return S&&!S.part?S:null;}
// Идёт служба сейчас (не по выходным): отклики, поиск, своё дело — не на месте.
function svcNow333(){try{return !!full333svc(fin333(s?.clock?.ticks));}catch(e){return false;}}
function svcWhy333(){const S=full333svc(fin333(s?.clock?.ticks));return S?fill333(T333.dr.why,{D:ymLabel333(tickYM333(S.t0+S.m)+(typeof draftShift408==='function'?draftShift408():0),'since')}) /* 408 */:'';}
function pay333(t){const S=svc333(t);if(!S||!(S.pay>0)||S.part)return 0;try{return fin333(c().cost)/12*S.pay;}catch(e){return 0;}}
// Учёба на паузе — прямо, как pauseStudy16 без окна подтверждения (crisis29) и без счёта tuition44 посреди месяца.
function studyHold333(on){
 try{
  const t=path16().study;if(!t)return false;
  if(on&&t.status==='paused'||!on&&(t.status!=='paused'||!t.draft333))return false;
  t.status=on?'paused':'active';
  if(on)t.draft333=1;else delete t.draft333;
  for(const q of s.clock.tasks.filter(q=>q.kind==='pathResearch'&&q.studyId===t.id)){
   if(on&&q.state!=='paused'){q.studyPause=true;q.state='paused';}else if(!on&&q.studyPause){q.studyPause=false;q.state='running';}
  }
  return true;
 }catch(e){console.error(e);return false;}
}
// Работа на службе — как отпуск за свой счёт 302: его пути проверяют s.hours302, заводим заранее.
function hold302_333(){try{const dr=st333r()?.dr;if(s.job&&dr&&(dr.plan||dr.serve)&&!s.hours302&&typeof st302==='function')st302();}catch(e){}}
function draftMonth333(st,T){
 const dr=st.dr??={};
 if(!st.young)return;
 const C=C333.draft;
 hold302_333();
 if(dr.serve){
  const S=dr.serve;
  if(s.country!==S.cc){ // уехали из страны — служба прервана, довольствия нет
   studyHold333(false);dr.serve=null;dr.done={how:'left',t:T,cc:S.cc};rec333(T333.dr.rec.left);return;
  }
  if(T>=S.t0+S.m){endSvc333(st,T);return;}
  if(!S.part&&studyHold333(true))S.study=1; // учёба, начатая на службе, — тоже на паузе
  return;
 }
 if(dr.plan){
  const P=dr.plan;
  if(T<P.t0)return;
  dropQ333('draft333');dr.plan=null;
  if(P.cc!==s.country||!citizen333(P.cc)){dr.away=T;rec333(T333.dr.rec.abroad);return;}
  if(!drLaw333(P.cc)){rec333(T333.dr.rec.off);return;} // призыв отменили, пока ждали
  if(T>=P.t0+P.m){dr.done={how:'served',t:T,cc:P.cc,m:P.m,late:1};return;} // пропущено (откат) — без пары записей подряд
  dr.serve={...P};
  if(!P.part&&studyHold333(true))dr.serve.study=1;
  rec333(P.part?T333.dr.rec.startPart:T333.dr.rec.start,{M:P.m});
  return;
 }
 if(dr.done||!drEligible333())return;
 const cc=s.country;
 if(dr.free&&dr.free.includes(cc))return;
 if(dr.defer){if(studying333())return;dr.defer=null;}
 const d=draftInfo333();
 const n=fin333(dr.n)+1;
 if(U333('sel',cc,n,s.year)>=d.sel){(dr.free??=[]).push(cc);rec333(T333.dr.rec.sel);return;}
 dr.n=n;
 dr.plan={k:n,t0:T+C.ask+1,m:d.m,cc,pay:d.pay,part:d.part,buy:d.buy,ask:T,until:T+C.ask};
 hold302_333();
 if(!s.pending.some(q=>q?.type==='draft333'&&q.k===n))s.pending.push({type:'draft333',k:n,since:T});
}
function endSvc333(st,T){
 const dr=st.dr,S=dr.serve;
 if(S.study)studyHold333(false);
 dr.serve=null;dr.done={how:'served',t:T,cc:S.cc,m:S.m};
 rec333(T333.dr.rec.end);
 if(typeof s.mood==='number')s.mood=Math.max(0,Math.min(100,s.mood+2));
}
function rec333(p,o={}){if(!p)return;return log(fill333(p[0],o),fill333(p[1],o),'Служба',true);}
function dropQ333(type){const i=(s.pending||[]).findIndex(q=>q?.type===type);if(i>=0)s.pending.splice(i,1);}
// Работа — как отпуск за свой счёт 302: место держат, зарплаты, дороги и больничного нет (все пути 302).
if(B333.leaveNow302)leaveNow302=function(t,...a){try{if(s?.job&&full333svc(t))return true;}catch(e){}return B333.leaveNow302.call(this,t,...a);};
if(B333.leaveAt302)leaveAt302=function(t,...a){try{if(s?.job&&full333svc(t))return true;}catch(e){}return B333.leaveAt302.call(this,t,...a);};
// Работа взята мимо startJob16 и s.hours302 ещё нет (заведёт ближайший месяц) — строка и прогноз всё равно без зарплаты
// на службе, как сделает отпуск 302 (own27514 × payMul302).
if(typeof own27514==='function'){const b=own27514;own27514=function(...a){const v=b.apply(this,a);try{if(v>0&&s&&s.age>=18&&s.job&&!s.hours302&&full333svc(s.clock.ticks))return 0;}catch(e){}return v;};}
for(const k of ['startJob16','acceptJob16'])if(B333[k])globalThis[k]=function(...a){const r=B333[k].apply(this,a);hold302_333();return r;};
// На службе не ищут работу и не стоят за прилавком своего дела.
if(B333.idleNow305)idleNow305=function(...a){/* повестка или служба — «первую работу» сами не ищем */try{if(svcNow333()||st333r()?.dr?.plan)return false;}catch(e){}return B333.idleNow305.apply(this,a);};
if(B333.backgroundJobSearch78)backgroundJobSearch78=function(...a){try{if(svcNow333())return;}catch(e){}return B333.backgroundJobSearch78.apply(this,a);};
if(B333.businessPresent263)businessPresent263=function(...a){try{if(svcNow333())return false;}catch(e){}return B333.businessPresent263.apply(this,a);};
if(B333.jobEligibility16)jobEligibility16=function(...a){
 const r=B333.jobEligibility16.apply(this,a);
 try{if(r&&Array.isArray(r.why)&&svcNow333()){const w=svcWhy333();if(!r.why.includes(w))r.why.push(w);}}catch(e){}
 return r;
};
function shown333(){return typeof shownTick284==='function'?shownTick284():fin333(s?.clock?.ticks)+1;}
if(B333.schedule23)schedule23=function(...a){
 const q=B333.schedule23.apply(this,a);
 try{
  const S=s&&!s.dead?svc333(shown333()):null;
  if(q&&S){
   const h=S.part?S.part:C333.draft.hours;
   if(!S.part&&s.job&&!q.leave302){const cut=fin333(q.work)+fin333(q.road)+fin333(q.resp27524);q.work=0;q.road=0;if(q.resp27524)q.resp27524=0;if(Number.isFinite(q.total))q.total-=cut;}
   q.draft333=h;if(Number.isFinite(q.total))q.total+=h;
  }
 }catch(e){console.error(e);}
 return q;
};
if(B333.week276)week276=function(...a){
 const w=B333.week276.apply(this,a);
 try{
  const S=s?svc333(shown333()):null;
  if(w&&Array.isArray(w.lines)&&S){
   const h=S.part?S.part:C333.draft.hours,i=w.lines.findIndex(l=>l.key==='other');
   if(i>=0){const rest=fin333(w.lines[i].hours)-h;if(Math.abs(rest)<.05)w.lines.splice(i,1);else w.lines[i].hours=rest;}
   const j=w.lines.findIndex(l=>l.kind==='commitment'&&l.key!=='work'&&l.key!=='study');
   w.lines.splice(j<0?w.lines.length:j,0,{key:'draft333',label:T333.dr.week,hours:h,kind:'commitment',lighten:'',area:'work'});
  }
 }catch(e){console.error(e);}
 return w;
};
function svcText333(S){return fill333(T333.dr.hours,{D:ymLabel333(tickYM333(S.t0+S.m)+(typeof draftShift408==='function'?draftShift408():0),'since')}) /* 408 */;}
if(B333.heroAt278)heroAt278=function(tick,...a){
 try{const t=tick==null?(typeof now278==='function'?now278():s?.clock?.ticks):tick;const S=s&&!s.dead?full333svc(t):null;if(S&&(st333r()?.dr?.serve))return {at:'service',until:S.t0+S.m,text:svcText333(S)};}catch(e){}
 return B333.heroAt278.call(this,tick,...a);
};
if(B333.heroBlock278)heroBlock278=function(tick,...a){const h=heroAt278(tick);return h&&h.at==='service'?h.text:B333.heroBlock278.call(this,tick,...a);};
if(B333.heroAway278)heroAway278=function(tick,...a){const h=heroAt278(tick);return h&&h.at==='service'?h.text:B333.heroAway278.call(this,tick,...a);};
if(B333.jobHours27516)jobHours27516=function(...a){try{const S=s?.job?full333svc(shown333()):null;if(S)return svcText333(S);}catch(e){}return B333.jobHours27516.apply(this,a);};
// Деньги: довольствие — строка «Финансов», monthlyBudget и зачисление после месяца (одна pay333 на тике).
// 275.95: зачисление — в начале расчёта месяца (внутри lifestyleBase282.monthlyFinance, как пенсия 283.1): образ жизни 282
// (charge282) и его предел видят довольствие, как прогноз. Без 282 — после месяца, как было.
function credit333(){
 try{
  const dr=st333r()?.dr,t=s?.clock?.ticks;
  if(dr&&dr.paid!==t){const a=pay333(t);if(a>0){dr.paid=t;s.cash+=a;s.clock.income=fin333(s.clock.income)+a;s.clock.receiptFinance=fin333(s.clock.receiptFinance)+a;}}
 }catch(e){window.__err333=String(e&&e.stack||e);console.error(e);}
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){credit333();return b.apply(this,a);};
}
monthlyFinance=function(...args){
 hold302_333(); // работа, найденная после повестки, — тоже на паузе с первого месяца службы
 const out=B333.monthlyFinance.apply(this,args);
 credit333(); // без 282 (или если внутри не дошло) — dr.paid не даст зачислить дважды
 return out;
};
if(B333.lines27514)lines27514=function(...a){
 const L=B333.lines27514.apply(this,a);
 try{const v=s&&!s.dead?pay333(s.clock.ticks):0;if(L&&Array.isArray(L.inc)&&v>=.5)L.inc.push({id:'draft333',label:T333.dr.line,v,note:''});}catch(e){console.error(e);}
 return L;
};
if(B333.monthlyBudget)monthlyBudget=function(...a){
 const b=B333.monthlyBudget.apply(this,a);
 try{
  if(b&&s&&!s.dead&&st333r()?.dr&&typeof at27514==='function'){const v=at27514(1,()=>pay333(s.clock.ticks));if(v>0){b.income=fin333(b.income)+v;b.free=fin333(b.free)+v;}}
 }catch(e){console.error(e);}
 return b;
};
if(B333.forecast27514)forecast27514=function(n=6,...rest){
 const out=B333.forecast27514.call(this,n,...rest);
 try{
  const dr=st333r()?.dr,S=dr?.plan||dr?.serve;
  if(S&&Array.isArray(out)){const T=s.clock.ticks;for(const row of out){if(!Array.isArray(row?.notes))continue;const t=T+row.k;if(t===S.t0&&dr.plan&&svc333(t))row.notes.push('служба');if(t===S.t0+S.m&&svc333(t-1))row.notes.push('конец службы');}}
 }catch(e){console.error(e);}
 return out;
};
// Прогноз: работа кончается по возрасту в день рождения (game.js: возраст = workEndAge283 года этого дня рождения). Прежний
// at27514 сверяет возраст с законом года последнего месяца окна — если закон сдвинул возраст внутри окна (новость о
// пенсии), прогноз возвращал работу. Здесь — по году каждого дня рождения в окне.
if(B333.at27514)at27514=function(k,fn,...rest){
 try{
  if(s&&s.job&&s.clock&&k>1&&typeof workEndAge283==='function'){
   const x=s.clock,m0=x.month,y0=s.year,bm=s.birthMonth??0,a0=s.age;let age=a0,cut=false;
   for(let j=1;j<k;j++)if((m0+j)%12===bm){
    const was=age;age++;
    const ky=s.year,ka=s.age;s.year=y0+Math.floor((m0+j)/12);s.age=age;let end;
    try{end=workEndAge283();}finally{s.year=ky;s.age=ka;}
    if(!cut&&Number.isInteger(end)&&was<end&&age>=end)cut=true;
   }
   if(cut){
    // прежний at27514 и сам снимет работу (закон года окна тот же) — не вмешиваемся
    let endK=null;const ky=s.year,ka=s.age;s.year=y0+Math.floor((m0+k-1)/12);s.age=age;
    try{endK=workEndAge283();}finally{s.year=ky;s.age=ka;}
    if(a0<endK&&age>=endK)return B333.at27514.call(this,k,fn,...rest);
    const job=s.job,last=s.flags.lastSalary;s.flags.lastSalary=job.salary;s.job=null;
    try{return B333.at27514.call(this,k,fn,...rest);}finally{s.job=job;s.flags.lastSalary=last;}
   }
  }
 }catch(e){console.error(e);}
 return B333.at27514.call(this,k,fn,...rest);
};

// ---------- Китай: гражданство или вид на жительство ----------
function cnKey333(){
 try{const h=(path16().residenceHistory||[]).filter(x=>x.country==='cn').at(-1);return h?fin333(h.from):0;}catch(e){return 0;}
}
function cnFits333(){return s&&s.country==='cn'&&fin333(s.age)>=18&&!citizen333('cn')&&(s.citizenships||[]).length>0;}
// Уже живёте в Китае не гражданином при открытии старого сохранения или при продолжении — без окна, «готовиться».
function cnSilent333(st){try{if(cnFits333())st.cn={k:cnKey333(),ask:fin333(s.clock.ticks),until:fin333(s.clock.ticks),pick:'cit',silent:1};}catch(e){}}
function cnMonth333(st,T){
 if(!cnFits333())return;
 const k=cnKey333();
 if(st.cn&&st.cn.k===k){
  if(st.cn.pick==null&&T>=st.cn.until){st.cn.pick='cit';st.cn.late=1;dropQ333('cn333');} // без ответа — ничего не закрыто
  return;
 }
 st.cn={k,ask:T,until:T+C333.cn.ask,pick:null};
 if(!s.pending.some(q=>q?.type==='cn333'))s.pending.push({type:'cn333',k,since:T});
}
function cnRec333(pick){const p=T333.cn.rec[pick];if(p)log(fill333(p[0]),fill333(p[1]),'Гражданство',true);}
function cnPick333(pick){
 const st=st333r();if(!st?.cn)return;
 const was=st.cn.pick;
 st.cn.pick=pick;st.cn.t=s.clock.ticks;delete st.cn.silent;dropQ333('cn333');
 if(was!==pick)cnRec333(pick);
 save();
}
// Сколько ещё жить в Китае до заявления: срок 231 минус прожитое (учёт 231, иначе история проживания).
function cnLeft333(){
 const need=typeof citizenshipRules231==='object'?fin333(citizenshipRules231.cn?.months,120):120;
 let lived=0;
 try{lived=typeof livedHere332==='function'?fin333(livedHere332('cn')):Math.max(0,fin333(s.clock.ticks)-cnKey333());}catch(e){lived=0;}
 return Math.max(0,need-lived);
}
function cnWin333(){
 const st=st333r(),P=st?.cn;if(!P)return null;
 const left=cnLeft333(),Y=Math.ceil(left/12);
 const D=ymLabel333(tickYM333(P.until),'since'),K=T333.cn;
 const N=left<=0?K.now:typeof years==='function'?'через '+years(Y):'через '+Y+' лет';
 const opts=[{label:K.cit,hint:fill333(K.hCit,{N}),fn:()=>cnPick333('cit')},{label:K.res,hint:K.hRes,fn:()=>cnPick333('res')}];
 if(P.pick==null)opts.push({label:K.later,hint:fill333(K.hLater,{D}),fn:()=>{}});
 const card={kind:'cn333',area:'Гражданство',title:K.title,h2:'hide',build:()=>({rows:[],need:[],more:[],main:[K.cit,K.res],settings:[],foot:[],text:false,sub:K.text})};
 return {title:K.title,text:K.text,opts,card};
}
if(B333.naturalizationQuote45)naturalizationQuote45=function(...a){
 const q=B333.naturalizationQuote45.apply(this,a);
 try{if(q&&q.country==='cn'&&st333r()?.cn?.pick==='res'&&Array.isArray(q.reasons)&&!q.reasons.includes(T333.cn.why))q.reasons.push(T333.cn.why);}catch(e){}
 return q;
};
// «Путь к гражданству» 332 и окно «Гражданства»: строка о прежнем гражданстве — по закону этого года (геттер), а не текст
// таблицы 332, если новость его поменяла.
try{
 if(typeof migr332Cit==='object')for(const cc of Object.keys(migr332Cit)){
  const I=migr332Cit[cc];if(!I||Object.getOwnPropertyDescriptor(I,'dual')?.get)continue;
  let txt=I.dual;
  Object.defineProperty(I,'dual',{get(){try{if(s&&dualOrig333[cc]!=null){const now=!!dual333(cc,s.year);if(now!==dualOrig333[cc])return now?T333.dualYes:T333.dualNo;}}catch(e){}return txt;},set(v){txt=v;},enumerable:true,configurable:true});
 }
}catch(e){console.error(e);}
// ---------- Окна очереди (открывает news333-win.js) ----------
function show333(v){
 if(typeof nextCard273!=='undefined'&&v.card){nextCard273=v.card;try{return show(v.title,v.text,v.opts);}finally{nextCard273=null;}}
 return show(v.title,v.text,v.opts);
}
function skip333(){
 s.pending.shift();save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function drWin333(){
 const dr=st333r()?.dr,P=dr?.plan;if(!P)return null;
 const sh408=typeof draftShift408==='function'?draftShift408():0; /* 408: месяц явки — месяц записи «Служба началась» */
 const K=T333.dr,start=ymLabel333(tickYM333(P.t0)+sh408,'in'),since=ymLabel333(tickYM333(P.t0)+sh408,'since');
 const D=ymLabel333(tickYM333(P.until),'since');
 let money0='';try{money0=P.pay>0?money(fin333(c().cost)/12*P.pay):'';}catch(e){}
 const text=fill333(P.part?K.textPart:K.text,{w:inC333(P.cc),M:P.m,D:start,A:typeof years==='function'?years(fin333(s.age)):fin333(s.age)});
 const opts=[];
 opts.push({label:fill333(K.serve,{M:P.m}),hint:P.part?fill333(K.hPart,{H:P.part,D:since}):fill333(money0?K.hServe:K.hServe0,{D:since,P:money0}),fn:()=>drPick333('serve')});
 const st=studying333();
 opts.push({label:K.defer,hint:st?K.hDefer:undefined,disabled:!st,why:st?undefined:K.noDefer,fn:()=>drPick333('defer')});
 if(P.buy>0){let fee=0;try{fee=fin333(c().cost)*P.buy;}catch(e){}const short=fin333(s.cash)+1e-6<fee;
  opts.push({label:fill333(K.buy,{K:money(fee)}),hint:short?undefined:K.hBuy,disabled:short,why:short?K.noBuy:undefined,fn:()=>drPick333('buy')});}
 opts.push({label:K.away,hint:K.hAway,fn:()=>drPick333('away')});
 if(!P.ok&&!P.away)opts.push({label:K.later,hint:fill333(K.hLater,{D}),fn:()=>{}});
 const Cd=K.card,rows=[{label:Cd.term,value:P.m+' мес.'},{label:Cd.start,value:ymLabel333(tickYM333(P.t0)+sh408,'nom') /* 408 */}];
 if(P.part)rows.push({label:Cd.hours,value:hoursWord333(P.part)});
 else{
  if(money0)rows.push({label:Cd.pay,value:money0+'/мес.'});
  if(s.job)rows.push({label:Cd.job,value:Cd.jobV});
  if(st)rows.push({label:Cd.study,value:Cd.studyV});
 }
 // 275.95: вторая главная — рабочая «Заплатить вместо службы» (Турция) или «Отсрочка · учёба»; подписи — как optLabel273
 const nm=l=>String(l).replace(/\s+/g,' ').trim(),alt=opts.slice(1).find(o=>!o.disabled&&(o.fn&&String(o.label).indexOf(K.away)<0)&&o.label!==K.later);
 const card={kind:'draft333',area:Cd.area,title:K.title,h2:'hide',build:()=>({rows,need:[],more:[],main:[nm(opts[0].label),...(alt?[nm(alt.label)]:[])],settings:[],foot:[],text:false,sub:text})};
 return {title:K.title,text,opts,card};
}
function drPick333(how){
 const st=st333r(),dr=st?.dr,P=dr?.plan;if(!P)return;
 const K=T333.dr.rec;
 if(how==='serve'){P.ok=1;rec333(K.ok,{M:P.m,D:ymLabel333(tickYM333(P.t0)+(typeof draftShift408==='function'?draftShift408():0),'in')});}
 else if(how==='defer'){if(!studying333())return;dr.plan=null;dr.defer={t:s.clock.ticks};rec333(K.defer);}
 else if(how==='buy'){let fee=0;try{fee=fin333(c().cost)*P.buy;}catch(e){}if(fin333(s.cash)+1e-6<fee)return;spend231(fee,T333.dr.rec.buy[0]);dr.plan=null;dr.done={how:'buy',t:s.clock.ticks};rec333(K.buy,{K:money(fee)});}
 else if(how==='away'){P.away=1;rec333(K.away,{D:ymLabel333(tickYM333(P.t0)+(typeof draftShift408==='function'?draftShift408():0),'in')});}
 dropQ333('draft333');save();
 if(how==='away'&&typeof openPath16==='function')setTimeout(()=>{try{openPath16('mobility');}catch(e){}},0);
}
function openWin333(q){
 if(!s||s.dead)return skip333();
 const v=q.type==='draft333'?(st333r()?.dr?.plan?.k===q.k&&s.clock.ticks<=st333r().dr.plan.until&&!st333r().dr.plan.ok?drWin333():null):q.type==='cn333'?(st333r()?.cn&&st333r().cn.pick==null?cnWin333():null):null;
 if(!v)return skip333();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]===q)s.pending.shift();try{return o.fn?.();}catch(e){console.error(e);}}}));
 return show333({...v,opts});
}
// Пункты «Ожидают ответа» — до срока ответа.
function items333(){
 const st=st333r();if(!s||s.dead||!st)return [];
 const out=[],P=st.dr?.plan;
 if(P&&!P.ok&&!P.away&&s.clock.ticks<=P.until){
  const D=ymLabel333(tickYM333(P.until),'since');
  out.push({ref:{kind:'draft333',id:'dr:'+P.k},q:{status:'offered'},title:T333.dr.item,note:fill333(T333.dr.itemNote,{D}),expires:P.until});
 }
 const N=st.cn;
 if(N&&N.pick==null&&s.country==='cn'){
  const D=ymLabel333(tickYM333(N.until),'since');
  out.push({ref:{kind:'cn333',id:'cn:'+N.k},q:{status:'offered'},title:T333.cn.item,note:fill333(T333.cn.itemNote,{D}),expires:N.until});
 }
 return out;
}
const kinds333=['draft333','cn333'];
if(B333.decisionItems24)decisionItems24=function(...a){
 const list=B333.decisionItems24.apply(this,a);
 try{const add=items333();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B333.decisionRecord24)decisionRecord24=function(ref,...a){return kinds333.includes(ref?.kind)?{status:'offered'}:B333.decisionRecord24.call(this,ref,...a);};
if(B333.decisionActive24)decisionActive24=function(ref,...a){return kinds333.includes(ref?.kind)?items333().some(i=>i.ref.id===ref.id):B333.decisionActive24.call(this,ref,...a);};
if(B333.openDecision24)openDecision24=function(kind,id,...a){
 if(kind==='draft333'){const v=drWin333();return v?show333(v):undefined;}
 if(kind==='cn333'){const v=cnWin333();return v?show333(v):undefined;}
 return B333.openDecision24.call(this,kind,id,...a);
};
if(B333.dismissKind59)dismissKind59=function(ref,...a){return kinds333.includes(ref?.kind)?(decisionActive24(ref)?'snooze':null):B333.dismissKind59.call(this,ref,...a);};
if(B333.topic270)topic270=function(ref,q,...a){return kinds333.includes(ref?.kind)?ref.kind:B333.topic270.call(this,ref,q,...a);};
if(B333.mustFree277)mustFree277=function(title,tag,...a){return tag===T333.tag||B333.mustFree277.call(this,title,tag,...a);};

// ---------- Окно «Новости страны» ----------
// Страны, чьи новости видны: где живёте, где живёт близкий, где вы жили или бывали.
function countries333(){
 const out=[s.country];
 const add=cc=>{if(cc&&countries[cc]&&!out.includes(cc))out.push(cc);};
 try{for(const p of s.people||[])if(p&&p.alive!==false&&p.country&&(p.role==='Партнер'||(typeof kinTree27590==='function'?kinTree27590(p):false)||fin333(p.bond)>=60))add(p.country);}catch(e){}
 try{for(const h of path16().residenceHistory||[])add(h.country);}catch(e){}
 try{for(const t of s.travel52?.trips||[])if(t&&['completed','interrupted'].includes(t.status))add(t.country);}catch(e){}
 add(s.birthCountry);
 return out;
}
function newsRows333(cc){
 const now=nowYM333(),city=typeof residenceCity==='function'?residenceCity():'';
 const ann=[],was=[];
 for(const e of all333(cc)){
  const a=e.ay*12+e.am,ef=e.ey*12+e.em;
  if(a>now)continue;
  (ef>now?ann:was).push(e);
 }
 ann.sort((a,b)=>(a.ey*12+a.em)-(b.ey*12+b.em));
 was.sort((a,b)=>(b.ey*12+b.em)-(a.ey*12+a.em));
 return {ann,was};
}
function newsMenu333(cc){
 if(!s)return;
 cc=cc&&countries[cc]?cc:s.country;
 const W=T333.win,{ann,was}=newsRows333(cc),rows=[],more=[];
 const row=(e,soon)=>{const [t,x]=full333(e);return {label:e.yo?String(e.ey):soon?fill333(W.from,{D:ymLabel333(e.ey*12+e.em,'since')}):ymLabel333(e.ey*12+e.em,'nom'),value:t,note:x};}; // 275.95: yo — только год
 const cnt=n=>{const t=n%10,h=n%100;return n+' '+(t===1&&h!==11?'новость':t>=2&&t<=4&&(h<12||h>14)?'новости':'новостей');};
 if(ann.length)rows.push({label:W.ann,value:cnt(ann.length)},...ann.map(e=>row(e,true)));
 const shown=was.slice(0,12);
 if(shown.length)rows.push({label:W.was,value:cnt(was.length)},...shown.map(e=>row(e,false)));
 if(!ann.length&&!shown.length)rows.push({label:'',value:W.none});
 if(was.length>12)more.push({title:W.more,text:was.slice(12).map(e=>{const [t]=full333(e);return ymLabel333(e.ey*12+e.em,'nom')+' — '+t;}).join('\n')});
 const st=st333r(),mode=st?st.mode:defMode333();
 more.push({title:W.rule,text:W.ruleV[mode]||''});
 const sub=fill333(W.sub,{W:capW333(cc)});
 const opts=[];
 for(const o of countries333())if(o!==cc)opts.push({label:fill333(W.other,{X:countries[o]?.name||o}),fn:()=>setTimeout(()=>newsMenu333(o),0)});
 if(typeof countryMenu331==='function')opts.push({label:W.country,fn:()=>setTimeout(()=>countryMenu331(cc),0)});
 opts.push({label:W.close,fn:()=>{if(typeof closeModal==='function')closeModal();}});
 const card={kind:'news333',area:W.area,title:W.title,h2:'hide',build:()=>({rows,need:[],more,moreHint:W.rule.toLowerCase(),main:[],settings:[],foot:[],text:false,sub})};
 const text=sub+'\n'+rows.map(r=>(r.label?r.label+': ':'')+r.value).join('\n');
 return show333({title:W.title,text,opts,card});
}
window.newsMenu333=newsMenu333;
// «Как здесь принято» (331): кнопка «Новости страны»; строка службы — по новости, если призыв вернули или отменили.
if(B333.countryMenu331)countryMenu331=function(cc,...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  if(Array.isArray(opts)&&s){const i=opts.findIndex(o=>o?.label==='Закрыть'),o={label:T333.action,fn:()=>setTimeout(()=>newsMenu333(cc||s.country),0)};opts=i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o];}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B333.countryMenu331.call(this,cc,...a);}finally{show=sh;}
};
if(B333.countryRows331)countryRows331=function(cc,...a){
 const rows=B333.countryRows331.call(this,cc,...a);
 try{
  const e=lastGen333(cc,['draftBack','draftEnd','draftWomen'],fin333(s?.year,2026));
  if(e&&Array.isArray(rows)){const r=rows.find(r=>r.label===country331T?.cc?.draft);if(r)r.note=full333(e)[0]+' ('+e.ey+')';}
 }catch(e){}
 return rows;
};
// «Найти действие».
if(B333.actionCatalog24)actionCatalog24=function(...a){
 const list=B333.actionCatalog24.apply(this,a);
 try{
  list.push({id:'news333',group:'Переезды',label:T333.action,keywords:'новости страны законы закон события пенсия призыв армия служба браки гражданство метро рецессия праздник',reason:'',fn:()=>newsMenu333()});
  if(s&&s.country==='cn'&&!citizen333('cn')&&s.age>=18)list.push({id:'cn333',group:'Переезды',label:T333.cn.action,keywords:'китай гражданство вид на жительство паспорт',reason:'',fn:()=>{const st=st333();if(st&&!st.cn)st.cn={k:cnKey333(),ask:s.clock.ticks,until:s.clock.ticks,pick:'res'};const v=cnWin333();if(v)show333(v);}});
 }catch(e){console.error(e);}
 return list;
};

// ---------- «Помощь» → «Настройки» → «Будущее» ----------
function setMode333(m){
 const st=st333();if(!st||st.mode===m)return;
 const Y=fin333(s.year,2026);
 if(m==='life'){for(const r of st.runs)if(r[1]>Y)r[1]=Math.max(r[0]-1,Y);st.runs=st.runs.filter(r=>r[1]>=r[0]);}
 else st.runs.push([Math.max(C333.fut,Y+1),9999]);
 st.mode=m;st.quiet=0;
 save();
}
function futureMenu333(){
 if(!s)return;
 const S=T333.set,cur=st333r()?.mode||defMode333();
 show(S.title,S.text,[['rand',S.rand,S.hRand],['life',S.life,S.hLife]].map(([k,l,h])=>({label:(cur===k?'✓ ':'')+l,hint:h,fn:()=>{setMode333(k);setTimeout(settings277,0);}})));
}
window.futureMenu333=futureMenu333;
if(B333.settings277)settings277=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  if(title==='Настройки'&&Array.isArray(opts)&&s){
   const cur=st333r()?.mode||defMode333(),i=opts.findIndex(o=>o?.label==='Закрыть');
   const o={label:fill333(T333.set.row,{X:T333.set.names[cur]}),fn:()=>setTimeout(futureMenu333,0)};
   opts=i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o];
  }
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B333.settings277.apply(this,a);}finally{show=sh;}
};
try{if(typeof searchWords27536==='object'&&searchWords27536.settings27536&&!/будущее/.test(searchWords27536.settings27536))searchWords27536.settings27536+=' будущее новости законы';}catch(e){}

// ---------- Новая жизнь, открытие, продолжение ----------
if(B333.start)start=function(...args){
 const out=B333.start.apply(this,args);
 try{if(s&&!s.dead){delete s.news333;ensure333('new');}}catch(e){console.error(e);}
 return out;
};
if(B333.loadCharacter)loadCharacter=function(...args){
 const out=B333.loadCharacter.apply(this,args);
 try{if(s)ensure333('open');}catch(e){console.error(e);}
 return out;
};
// Продолжение 274: мир тот же (отрезки, режим, нормы страны); призыв и Китай — заново, взрослому повестки нет.
if(B333.transformLife274)transformLife274=function(F,O,...rest){
 const out=B333.transformLife274.call(this,F,O,...rest);
 try{
  const src=O?.news333;
  if(F&&src&&src.v===333){
   const n=JSON.parse(JSON.stringify(src));
   n.dr={};n.cn=null;n.mt=null;n.young=fin333(F.age)<C333.draft.age;n.lcc=null;delete n.nv;
   F.news333=n;
   if(F===s)cnSilent333(n); // наследник уже живёт в Китае — без окна
  }
 }catch(e){console.error(e);}
 return out;
};
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['news333.js',()=>ensure333('open')]);
 }
}catch(e){console.error(e);}
// Режим 'ls' (жизнь открыта saves.js раньше этого файла).
try{if(typeof s!=='undefined'&&s&&s.country&&s.clock)ensure333('open');}catch(e){console.error(e);}
