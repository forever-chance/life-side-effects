'use strict';
// 447 «Цена ухода для героя» (числа и тексты — care447-data.js).
// 1. Пожилому герою нужна помощь в быту — need447(): возраст и здоровье по формуле людей aging58 (need27561), паллиатив 281
//    — 8 ч. Слои, как 338, только в обратную сторону — layers447(): дома (партнёр, с которым живёте, и взрослый ребёнок,
//    который живёт с вами), смены детей (s.care447.kin — просьба кнопкой, число = исход chance436), договорённость за ваши
//    деньги (s.care447.a: помощница на дому на a.h ч или место с уходом — цены страны careHome338/carePlace338, доля
//    государства уже вычтена; дети могут скинуться — a.split, как 338). Плата — одна функция due447() на тике, который
//    спишет месяц: строка «Помощь по дому» / «Дом с уходом» в lifestyleBase282.lines27514 (образ жизни 282 видит её
//    обязательной), monthlyBudget — at27514(1, due447), списание charge447 сразу после месяца; «хватит ли» — решение конца
//    прошлого месяца (a.ok, decide447), в прогнозе дальше первого месяца — по at27514Cash (как благотворительность 275.82):
//    прогноз = факт. Непокрытые часы (s.care447.u — пишет месяц) — потолок здоровья 259 ниже, настроение, запись, мысль.
//    Окно «Помощь в быту» — на каждую новую ступень потребности (очередь 'care447') и из «Найти действие».
// 2. Справедливость в уходе за родителем 338 — fair447(): кто сколько даёт (часы ухода «сам», смены 338, договорённость
//    родственника; деньги — в часах помощницы без доли государства). Раз в cfg447.fair.every мес.: тянете больше вы —
//    обида, запись, мысль и окно «Кто сколько делает» (уговор persuade27586, число = исход); тянет брат или сестра —
//    у него копится напряжение, и он заводит разговор (окно очереди 'fair447').
// Под navigator.webdriver всё выключено без window.__care447On. Отрисовка не пишет в s, Math.random игры не тратится
// (h2752, chance436, rel — под calm338), верхних let/var нет. Продолжение 274 снимает s.care447.
const B447={};
for(const k of ['moodBase27545','moodParts351','autonomousMonth','advanceMonth','rollYear','monthlyBudget','healthCeiling259','candidateList2771','still2771','acts2771','actionCatalog24','transformLife274','circleOpts338','lines27514','monthlyFinance'])if(typeof window[k]==='function')B447[k]=window[k];
function wd447(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on447(){return !!s&&!s.dead&&(!wd447()||!!window.__care447On);}
function fin447(v,d=0){return Number.isFinite(v)?v:d;}
function cl447(x,a,b){return Math.max(a,Math.min(b,x));}
function tick447(){return s?.clock?.ticks??0;}
function h447(key){return typeof h2752==='function'?h2752('447|'+key):.5;}
function st447r(){return s&&s.care447&&typeof s.care447==='object'?s.care447:null;}
function st447(){
 if(!s)return null;
 if(!s.care447||typeof s.care447!=='object')s.care447={v:447,t0:null,mt:null,lvl:0,a:null,kin:[],sp:null,u:0,um:0,hard:0,last:-99,n:{},no:{},fair:{},unpaid:0};
 const z=s.care447;z.kin??=[];z.n??={};z.no??={};z.fair??={};z.last??=-99;
 return z;
}
function nm447(p){try{const g=typeof given27536==='function'?given27536(p):'';return g||String(p?.name||'').split(' ')[0]||'';}catch(e){return p?.name||'';}}
function she447(){return s?.gender==='f';}
function forms447(p){const c=p&&typeof cases338==='object'?cases338[p.role]:null;if(c)return c;const n=nm447(p);return {R:n,r:n,G:n,D:n,A:n,T:n};}
function fill447(text,o={}){
 const q=o.q||null,P=o.P||null,F=forms447(P);
 const tok={N:o.N??nm447(q),P:F.R,p:F.r,G:F.G,D:F.D,A:F.A,T:F.T,H:o.H??'',X:o.X??'',Y:o.Y??'',W:o.W??'',Z:o.Z??''};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she447()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>q?.gender==='f'?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>P?.gender==='f'?f:m)
  .replace(/\{(N|P|p|G|D|A|T|H|X|Y|W|Z)\}/g,(_,x)=>tok[x]??'');
}
function pick447(list,key){if(!Array.isArray(list)||!list.length)return '';return list[Math.min(list.length-1,Math.floor(h447(key)*list.length))];}
function pct447(p){return String(Math.round(cl447(fin447(p),0,1)*100));}
function money447(v){return typeof money==='function'?money(v):String(Math.round(v));}
function date447(t){try{return typeof since436==='function'?since436(t):(typeof sinceMonth273==='function'?sinceMonth273(t):'');}catch(e){return '';}}
function jailed447(p){try{return typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
function hereCity447(){try{return residenceCity();}catch(e){return '';}}
function sameCity447(q){return !!q&&q.country===s.country&&(!q.city18||q.city18===hereCity447());}
function rec447(key,o={}){
 const r=T447.rec[key];if(!Array.isArray(r))return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('care447');
 try{log(fill447(r[0],o),fill447(r[1],o),T447.area,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('care447');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function rel447(p,d){if(!p||p.alive===false||!d)return;if(typeof calm338==='function')calm338(()=>rel(p,d),'447|'+p.id);else rel(p,d);}

// ======================= 1. Помощь в быту для героя =======================
// Потребность: та же формула, что у людей (aging58 / need27561), по здоровью героя; паллиатив 281 — помощь каждый день.
function need447(){
 if(!s||s.dead||!(fin447(s.age)>=cfg447.age))return 0;
 const hl=fin447(s.health,70),ind=Math.round(cl447(100-Math.max(0,s.age-65)*1.7-Math.max(0,70-hl)*.45,15,100));
 let n=ind<40?8:ind<60?5:ind<78?2:0;
 try{const P=s.ill281?.plan;if(P&&P.st==='pal')n=Math.max(n,8);}catch(e){}
 return n;
}
function level447(n){let L=0;for(const x of cfg447.levels)if(n>=x)L=x;return L;}
function ownNeed447(q){try{return typeof base338==='function'?base338(q):0;}catch(e){return 0;}}
function healthOf447(q){return fin447(q?.bio27?.health,90);}
// Партнёр, с которым живёте.
function partner447(){
 try{const P=typeof currentPartner==='function'?currentPartner():null;if(P&&P.alive&&typeof livesWith75==='function'&&livesWith75(P))return P;}catch(e){}
 return null;
}
function partnerCover447(P,gross,noTired=false){
 const K=cfg447.home;
 if(!P||jailed447(P)||fin447(P.age)>=K.age)return 0;
 const own=ownNeed447(P),hl=healthOf447(P);
 if(own>=K.own||hl<K.healthWeak)return 0;
 let cap=own===0&&hl>=K.health?K.partner:K.partnerWeak;
 const z=st447r()?.sp;
 if(!noTired&&z&&z.id===P.id&&z.tired)cap=Math.max(0,cap-K.tiredCut);
 return Math.max(0,Math.min(gross,cap));
}
// Взрослый ребёнок, который живёт с вами.
function ownKid447(q){try{return typeof ownChild53==='function'&&ownChild53(q);}catch(e){return false;}}
function homeKid447(){
 const h=s.housing||{};
 const L=(s.people||[]).filter(q=>q&&q.alive&&fin447(q.age)>=18&&ownKid447(q)&&!jailed447(q)&&(h.occupant===q.id&&h.active!==false||(typeof withMe324==='function'?withMe324(q):false)));
 L.sort((a,b)=>fin447(b.bond)-fin447(a.bond));
 return L[0]||null;
}
// Смены детей живут, пока ребёнок рядом и в силах.
function kinOk447(x){
 const q=(s.people||[]).find(r=>r&&r.id===x?.id&&r.alive);
 return !!q&&!jailed447(q)&&sameCity447(q)&&fin447(q.age)>=18&&fin447(q.age)<80&&healthOf447(q)>=45&&ownNeed447(q)<cfg447.home.own;
}
function kin447(){return (st447r()?.kin||[]).filter(kinOk447);}
// Договорённость за ваши деньги: действует ли в этой стране и покрыла ли этот месяц.
function arr447(){const a=st447r()?.a;return a&&a.cc===s.country?a:null;}
function full447(a){if(!a)return 0;const P={country:a.cc};return a.mode==='place'?fin447(carePlace338(P)):fin447(careHome338(P,a.h));}
function share447(a){return (a?.split||[]).reduce((n,x)=>n+fin447(x.share),0);}
function heroPart447(a){return full447(a)*(1-share447(a));}
function reserve447(){return fin447(c().cost)/12*cfg447.reserve;}
// Слои: сколько всего нужно и кто что закрывает (только чтение).
function layers447(gross=need447(),noArr=false){
 const out={gross,home:0,P:null,pc:0,K:null,kc:0,kin:0,paid:0,net:gross};
 if(!(gross>0))return out;
 const a=noArr?null:arr447();
 if(a&&a.mode==='place'){out.paid=gross;out.net=0;return out;}
 out.P=partner447();out.pc=partnerCover447(out.P,gross);
 out.K=homeKid447();out.kc=out.K?Math.min(cfg447.home.kid,Math.max(0,gross-out.pc)):0;
 out.home=out.pc+out.kc;
 out.kin=Math.max(0,Math.min(gross-out.home,kin447().reduce((n,x)=>n+fin447(x.h),0)));
 const left=Math.max(0,gross-out.home-out.kin);
 out.paid=a&&a.mode==='home'?Math.min(left,fin447(a.h)):0;
 out.net=Math.max(0,left-out.paid);
 return out;
}
// Сколько часов остаётся без вашей договорённости (то, на что нанимать помощницу).
function open447(){const L=layers447();return Math.max(0,L.gross-L.home-L.kin);}

// ---------- Деньги: строка, прогноз, списание ----------
// Плата месяца на тике, который спишет месяц (как lines27514); «хватит ли» — решение конца прошлого месяца (a.ok),
// в прогнозе дальше первого месяца — по прогнозному остатку на начало месяца (at27514Cash).
function due447(){
 const a=st447r()?.a;if(!a||!on447()||s.dead||a.cc!==s.country)return 0;
 const t=tick447();if(t<=fin447(a.t0)||a.paid===t)return 0;
 const v=heroPart447(a);if(!(v>0))return 0;
 if(typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash))return at27514Cash>=v+reserve447()?v:0;
 return a.ok===false?0:v;
}
function lines447(L){
 try{
  if(L&&!L.minor){const v=due447();if(v>=.5){const a=st447r().a;L.out.push({id:'care447',label:a.mode==='place'?T447.line.place:T447.line.home,v,note:T447.line.note});}}
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines447(b.apply(this,a));};
}else if(B447.lines27514)lines27514=function(...a){return lines447(B447.lines27514.apply(this,a));};
if(B447.monthlyBudget)monthlyBudget=function(...a){
 const b=B447.monthlyBudget.apply(this,a);
 try{
  if(b&&st447r()?.a&&typeof at27514==='function'){
   const v=at27514(1,due447);
   if(v>=.5){b.cost=fin447(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.care447=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
// Списание — сразу после месяца; дети платят свою долю из своих денег (два месяца не смогли — выходят со следующего).
function charge447(){
 const z=st447r(),a=z?.a;if(!a||!on447()||s.dead)return;
 const t=tick447();if(a.cc!==s.country||t<=fin447(a.t0)||a.paid===t)return;
 const v=due447();
 if(v>=.5){
  const pay=Math.min(v,Math.max(0,fin447(s.cash)));
  if(pay>0){s.cash-=pay;s.clock.spent=fin447(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;}
  a.paid=t;a.miss=0;z.unpaid=0;
  const full=full447(a),keep=[];let drop=false;
  for(const x of a.split||[]){
   const q=(s.people||[]).find(r=>r&&r.id===x.id&&r.alive);
   if(!q){drop=true;continue;}
   const amt=full*fin447(x.share)*(typeof fxRate86==='function'?fin447(fxRate86(a.cc,q.country),1):1);
   if(fin447(q.privateCash)>=amt){q.privateCash=fin447(q.privateCash)-amt;x.miss=0;keep.push(x);continue;}
   x.miss=fin447(x.miss)+1;
   if(x.miss>=cfg447.money.short){drop=true;rec447('moneyEnd',{q});continue;}
   keep.push(x);
  }
  if(drop)a.split=keep;
 }else{
  a.miss=fin447(a.miss)+1;
  if(!z.unpaid){z.unpaid=1;rec447('unpaid');}
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge447();}catch(e){console.error(e);}return out;};
}else if(B447.monthlyFinance)monthlyFinance=function(...a){const r=B447.monthlyFinance.apply(this,a);try{charge447();}catch(e){console.error(e);}return r;};
// Хватит ли на следующий месяц — после всего хода, по остатку и ценам следующего месяца (как 275.82). Переезд в другую
// страну заканчивает договорённость.
function decide447(){
 const z=st447r(),a=z?.a;if(!a||!on447()||s.dead)return;
 if(a.cc!==s.country){z.a=null;rec447(a.mode==='place'?'abroadPlace':'abroad');return;}
 // Потребность упала (партнёр окреп, дети взяли смены) — помощница на часы, которые остались (как shrinkCare338).
 if(a.mode==='home'&&need447()>0){const left=open447();if(left>0&&left<fin447(a.h))a.h=left;}
 a.ok=cashOk447(()=>heroPart447(a));
}
// Одно правило «хватит ли» для кнопки и решения месяца: к началу следующего месяца на счёте — плата и небольшой запас
// (cfg447.reserve месяца расходов), по ценам следующего месяца.
function needCash447(price){return fin447(typeof at27514==='function'?at27514(1,()=>fin447(price())+reserve447()):fin447(price())+reserve447());}
function cashOk447(price){return fin447(s.cash)>=needCash447(price);}
if(B447.advanceMonth)advanceMonth=function(...a){const r=B447.advanceMonth.apply(this,a);try{decide447();}catch(e){console.error(e);}return r;};
if(B447.rollYear)rollYear=function(...a){const r=B447.rollYear.apply(this,a);try{decide447();}catch(e){console.error(e);}return r;};

// ---------- Потолок здоровья: непокрытые часы (пишет месяц) ----------
function ceilCut447(){
 const z=st447r();if(!z||!on447())return 0;
 const u=fin447(z.u),K=cfg447.uncov;
 return u>=K.min?Math.min(K.ceilMax,u*K.ceil):0;
}
if(B447.healthCeiling259)healthCeiling259=function(...a){
 const v=B447.healthCeiling259.apply(this,a);
 if(!s||a.length&&a[0]&&a[0]!==s)return v;
 const d=ceilCut447();return d&&Number.isFinite(v)?Math.max(5,v-d):v;
};

// ---------- Настроение: слагаемое обычного уровня (275.45) и строка «Почему настроение такое» 351 ----------
const M447={mute:false};
function moodPart447(){
 if(M447.mute||!on447())return 0;
 const z=st447r();if(!z)return 0;
 const u=fin447(z.u),K=cfg447.uncov;
 return u>=K.moodAt?-K.mood[1]:u>=K.min?-K.mood[0]:0;
}
if(B447.moodBase27545)moodBase27545=function(...a){
 const T=B447.moodBase27545.apply(this,a);
 try{return T+moodPart447();}catch(e){console.error(e);return T;}
};
if(B447.moodParts351)moodParts351=function(...a){
 const R1=B447.moodParts351.apply(this,a);
 try{
  const v=moodPart447();if(!R1||!v)return R1;
  M447.mute=true;let R0;try{R0=B447.moodParts351.apply(this,a);}finally{M447.mute=false;}
  if(!R0||!Array.isArray(R0.rows))return R1;
  const rows=R0.rows.filter(r=>r.k!=='rest');rows.push({k:'care447',label:T447.mood,v});
  const rest=fin447(R1.T)-rows.reduce((n,r)=>n+r.v,0);
  if(Math.abs(rest)>1e-9)rows.push({k:'rest',label:(R0.rows.find(r=>r.k==='rest')||{}).label||'Прочее',v:rest});
  return {T:R1.T,rows};
 }catch(e){console.error(e);return R1;}
};

// ---------- Действия окна ----------
function kids447(){return (s.people||[]).filter(q=>q&&q.alive&&fin447(q.age)>=18&&ownKid447(q)&&!jailed447(q));}
function kinOdds447(q){
 const K=cfg447.kin;
 let p=K.base+(fin447(q.inner?.trust,50)-50)*K.trust+(fin447(q.bond,50)-50)*K.bond-fin447(q.inner?.strain)*K.strain;
 try{if(typeof youngKids338==='function'&&youngKids338(q))p-=K.kids;}catch(e){}
 if(q.bio27?.job||q.agency55?.job)p-=K.job;
 if(healthOf447(q)<60)p-=K.weak;
 try{if(typeof elder311Country==='object'&&elder311Country[s.country]?.multi)p+=K.custom;}catch(e){}
 return cl447(p,K.min,K.max);
}
function shiftH447(){return Math.min(cfg447.kin.maxH,Math.max(1,Math.ceil(open447()/2)));}
function shiftWhy447(q){
 const B=T447.btn,z=st447r();
 if(!sameCity447(q))return fill447(B.shiftFar,{q});
 const no=z?.no?.['kin|'+q.id];
 if(Number.isFinite(no)&&no>tick447())return fill447(B.shiftNo,{q,X:date447(no)});
 if(!(open447()>0))return T447.row.netNo;
 if(fin447(q.age)>=80||healthOf447(q)<45||ownNeed447(q)>=cfg447.home.own)return fill447(B.shiftBusy,{q});
 return '';
}
function askShift447(q){
 if(shiftWhy447(q))return false;
 const z=st447(),t=tick447(),key='kin|'+q.id,n=fin447(z.n[key]),h=shiftH447();
 const ok=chance436('447|'+key+'|'+n,kinOdds447(q)).ok;
 z.n[key]=n+1;
 if(!ok){z.no[key]=t+cfg447.kin.retry;rec447('shiftNo',{q});rel447(q,{strain:1});return false;}
 z.kin=(z.kin||[]).filter(x=>x.id!==q.id);z.kin.push({id:q.id,h,t});
 rec447('shiftYes',{q,H:h});rel447(q,{trust:1});
 // Помощница — на часы, которые остались (меньше часов — меньше денег).
 const a=z.a;if(a&&a.mode==='home'){const left=open447();if(left<fin447(a.h)){if(left>0)a.h=left;else z.a=null;}}
 return true;
}
function moneyAmt447(a,q){return full447(a)*cfg447.money.share*(1-share447(a))*(typeof fxRate86==='function'?fin447(fxRate86(a.cc,q.country),1):1);}
function moneyOdds447(a,q){
 const K=cfg447.money,amt=moneyAmt447(a,q),cash=fin447(q.privateCash);
 if(!(amt>0)||cash<amt*3)return K.min;
 return cl447(K.base+(fin447(q.inner?.trust,50)-50)*K.trust+Math.min(K.money,cash/(amt*12)*K.money),K.min,K.max);
}
function moneyWhy447(q){
 const B=T447.btn,z=st447r(),a=arr447();
 if(!a||a.mode!=='home')return B.moneyNoCare;
 if((a.split||[]).some(x=>x.id===q.id))return '';
 if((a.split||[]).length>=cfg447.money.max)return B.moneyFull;
 const no=z?.no?.['money|'+q.id];
 if(Number.isFinite(no)&&no>tick447())return fill447(B.moneyNo,{q,X:date447(no)});
 return '';
}
function askMoney447(q){
 const a=arr447();if(!a||moneyWhy447(q))return false;
 const z=st447(),t=tick447(),key='money|'+q.id,n=fin447(z.n[key]);
 const ok=chance436('447|'+key+'|'+n,moneyOdds447(a,q)).ok;
 z.n[key]=n+1;
 if(!ok){z.no[key]=t+cfg447.money.retry;rec447('moneyNo',{q});return false;}
 const share=cfg447.money.share*(1-share447(a));
 a.split=[...(a.split||[]),{id:q.id,share,t,miss:0}];
 rec447('moneyYes',{q,X:money447(full447(a)*share)});
 decide447();
 return true;
}
function placeWhy447(){
 const B=T447.btn,a=arr447();
 if(a&&a.mode==='place')return B.placeSame;
 try{if(typeof elder311Country==='object'&&elder311Country[s.country]?.place===0)return B.placeCustom;}catch(e){}
 if(s.housing?.mode==='rent')return B.placeRent;
 if(partner447())return B.placeMate;
 if(!cashOk447(()=>carePlace338({country:s.country})))return B.placeMoney;
 return '';
}
function homeWhy447(h){
 const B=T447.btn,a=arr447();
 if(a&&a.mode==='home'&&fin447(a.h)===h)return B.homeSame;
 const sh=a&&a.mode==='home'?share447(a):0;
 if(!cashOk447(()=>careHome338({country:s.country},h)*(1-sh)))return B.homeMoney;
 return '';
}
function setArr447(mode,h){
 const z=st447(),t=tick447(),old=z.a;
 z.a={mode,h:mode==='place'?0:h,cc:s.country,t0:t,ok:true,paid:null,miss:0,split:old&&old.mode==='home'&&mode==='home'?(old.split||[]):[]};
 z.unpaid=0;z.self=null;
 decide447();
 rec447(mode==='place'?'placeOn':'homeOn',{H:h,X:money447(heroPart447(z.a))});
 if(mode==='place'&&['own','owned'].includes(s.housing?.mode))try{const e=s.log?.[0];if(e&&e.title===T447.rec.placeOn[0])e.text+=T447.rec.placeOwn;}catch(e){}
 return true;
}
function stopArr447(){const z=st447(),a=z.a;if(!a)return false;z.a=null;rec447(a.mode==='place'?'stopPlace':'stop');return true;}
function self447(){const z=st447();if(z.self===level447(need447()))return false;z.self=level447(need447());rec447('self');return true;}

// ---------- Окно «Помощь в быту» ----------
function rows447(){
 const R=T447.row,g=need447(),L=layers447(g),z=st447r(),a=arr447(),out=[];
 out.push({label:R.need,value:g>0?fill447(R.needV,{H:g}):R.needNo});
 if(g>0){
  const hp=[];
  if(L.pc>0)hp.push(fill447(R.homeP,{q:L.P,H:L.pc}));
  if(L.kc>0)hp.push(fill447(R.homeP,{q:L.K,H:L.kc}));
  out.push({label:R.home,value:hp.length?hp.join('; '):R.homeNo,note:L.P&&z?.sp?.id===L.P.id&&z.sp.tired?fill447(R.homeTired,{q:L.P}):''});
  const kn=kin447();
  out.push({label:R.kin,value:kn.length?kn.map(x=>fill447(R.kinV,{q:living(x.id),H:x.h})).join('; '):R.kinNo});
  out.push({label:R.net,value:L.net>0?fill447(R.netV,{H:L.net}):R.netNo});
 }
 let now=z?.self!=null&&!a?R.nowSelf:R.nowNone,note='';
 if(a)now=a.mode==='place'?fill447(R.nowPlace,{X:money447(full447(a))}):fill447(R.nowHome,{H:a.h,X:money447(full447(a))});
 if(a&&share447(a)>0)note=fill447(R.nowSplit,{X:money447(heroPart447(a))});
 if(a&&tick447()>fin447(a.t0)&&a.paid!==tick447())note=R.nowPaused;
 out.push({label:R.now,value:now,note});
 if(a&&(a.split||[]).length)out.push({label:R.money,value:a.split.map(x=>fill447(R.moneyV,{q:living(x.id),X:money447(full447(a)*fin447(x.share))})).join('; ')});
 const S=typeof cc338==='function'?cc338(s.country):{st:0};
 out.push({label:R.state,value:S.st>=.75?fill447(R.stateMost,{Y:pct447(1-S.st)}):S.st>=.05?fill447(R.stateV,{Y:pct447(S.st)}):R.stateNo});
 const op=open447();
 if(op>0)out.push({label:R.price,value:fill447(R.priceV,{X:money447(careHome338({country:s.country},op)),H:op})});
 out.push({label:R.place,value:fill447(R.placeV,{X:money447(carePlace338({country:s.country}))})});
 if(fin447(z?.u)>=cfg447.uncov.min)out.push({label:R.uncov,value:fill447(R.uncovV,{H:z.u})});
 return out;
}
function opts447(again){
 const B=T447.btn,out=[],a=arr447(),op=open447();
 if(op>0||a&&a.mode==='home'){
  const h=op>0?op:fin447(a.h),why=homeWhy447(h);
  out.push({label:fill447(B.home,{X:money447(careHome338({country:s.country},h))}),hint:why?undefined:fill447(B.homeHint,{H:h}),disabled:!!why,why,fn:()=>{setArr447('home',h);save();again();}});
 }
 if(need447()>0){
  const pw=placeWhy447();
  out.push({label:fill447(B.place,{X:money447(carePlace338({country:s.country}))}),hint:pw?undefined:B.placeHint,disabled:!!pw,why:pw,fn:()=>{setArr447('place',0);save();again();}});
 }
 const kids=kids447().sort((x,y)=>fin447(y.bond)-fin447(x.bond));
 if(op>0&&!(a&&a.mode==='place'))for(const q of kids.slice(0,3)){
  if(kin447().some(x=>x.id===q.id))continue;
  const why=shiftWhy447(q),key='kin|'+q.id,n=fin447(st447r()?.n?.[key]);
  out.push(chanceOpt436(fill447(B.shift,{q,H:shiftH447()}),'447|'+key+'|'+n,kinOdds447(q),()=>{askShift447(q);save();again();},{word:B.shiftWord,why:why||undefined}));
 }
 if(a&&a.mode==='home')for(const q of kids.slice(0,3)){
  if((a.split||[]).some(x=>x.id===q.id))continue;
  const why=moneyWhy447(q),key='money|'+q.id,n=fin447(st447r()?.n?.[key]);
  out.push(chanceOpt436(fill447(B.money,{q,X:money447(full447(a)*cfg447.money.share*(1-share447(a)))}),'447|'+key+'|'+n,moneyOdds447(a,q),()=>{askMoney447(q);save();again();},{word:B.moneyWord,why:why||undefined}));
 }
 if(a)out.push({label:a.mode==='place'?B.stopPlace:B.stop,fn:()=>{stopArr447();save();again();}});
 else if(op>0)out.push({label:B.self,hint:B.selfHint,fn:()=>{self447();save();}});
 out.push({label:B.close,fn:()=>{}});
 return out;
}
function main447(opts,skip){
 const norm=l=>String(l??'').replace(/\s+/g,' ').trim(),sk=new Set((skip||[]).map(norm));
 return (opts||[]).filter(o=>o&&!o.hidden&&!o.disabled&&typeof o.label==='string'&&!sk.has(norm(o.label))).map(o=>norm(o.label));
}
function show447(kind,title,sub,rows,opts,foot){
 const vis=main447(opts,foot);
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind,area:T447.area,build:()=>({rows,need:[],more:[],main:vis.slice(0,2),foot:foot||[],text:false,sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,sub,opts);
}
function careText447(){const L=level447(need447());return T447.text[L]??T447.text[0];}
function heroCareMenu447(){
 if(!on447())return;
 const again=()=>heroCareMenu447();
 return show447('care447',T447.title,careText447(),rows447(),opts447(again),[T447.btn.close]);
}
window.heroCareMenu447=heroCareMenu447;

// ======================= 2. Справедливость в уходе за родителем 338 =======================
function hourFull447(P){
 try{return fin447(careHome338(P,1));}catch(e){return 0;}
}
function sibs447(P){
 if(!P||typeof parent338!=='function'||!parent338(P))return [];
 return (s.people||[]).filter(q=>q&&q.alive&&q.id!==P.id&&q.id!=='player'&&fin447(q.age)>=18&&!jailed447(q)&&!ownKid447(q)&&((q.bio27?.parents||[]).includes(P.id)||['Брат','Сестра'].includes(q.role)));
}
// Кто сколько даёт: часы и деньги (в валюте страны родителя), eq — часы с деньгами в часах помощницы.
function give447(P,who){
 const c=P.aging58?.care,hf=hourFull447(P);let h=0,m=0;
 if(who==='player'){
  if(c&&c.status==='active'){if(c.mode==='self')h+=fin447(c.hours);else if(c.mode==='servicePlayer')m+=fin447(c.fee);}
 }else{
  try{for(const x of (typeof shifts338==='function'?shifts338(P):[]))if(x.id===who)h+=fin447(x.h);}catch(e){}
  if(c&&c.status==='active'){
   if(c.mode==='relative'&&c.helper===who)h+=fin447(c.hours);
   if(Array.isArray(c.split338))for(const x of c.split338)if(x.id===who)m+=fin447(c.full338)*fin447(x.share);
  }
 }
 return {h,m,eq:Math.round((h+(hf>0?m/hf:0))*10)/10};
}
function grossP447(P){try{return typeof base338==='function'?base338(P):fin447(P.aging58?.need);}catch(e){return 0;}}
function fairKey447(P,q){return P.id+'|'+q.id;}
function fairMonth447(z,t){
 const K=cfg447.fair;
 if(t%K.every!==0||s.age<18)return;
 for(const P of s.people||[]){
  if(!P||!P.alive||typeof parent338!=='function'||!parent338(P)||!(grossP447(P)>0))continue;
  const sibs=sibs447(P);if(!sibs.length)continue;
  const H=give447(P,'player'),G=sibs.map(q=>({q,g:give447(P,q.id)}));
  // Тянете вы: вы даёте не меньше min и в ratio раз больше любого из братьев и сестёр — одна обида на родителя.
  const hk='P|'+P.id,hf=z.fair[hk]??={h:0,rec:-999,t:null};
  if(hf.t!==t){
   hf.t=t;
   const heroMore=H.eq>=K.min&&G.every(x=>H.eq>=K.ratio*x.g.eq);
   hf.h=heroMore?hf.h+1:0;
   if(heroMore&&hf.h>=K.need&&t-hf.rec>=K.rec){
    // С кем говорить: кто ближе (в одном городе с родителем), потом по близости.
    const near=G.map(x=>x.q).sort((a,b)=>((b.city18===P.city18)-(a.city18===P.city18))||fin447(b.bond)-fin447(a.bond))[0];
    hf.rec=t;hf.th=t;hf.q=near.id;
    rec447('heroMore',{q:near,P});
    s.mood=Math.max(0,fin447(s.mood)-1);
   }
   if(!heroMore&&hf.h===0)hf.th=null;
  }
  // Тянет брат или сестра — у него копится напряжение, потом он сам заводит разговор.
  for(const {q,g:Q} of G){
   const k=fairKey447(P,q),f=z.fair[k]??={s:0,st:0,win:-999,pause:-999,t:null};
   if(f.t===t)continue;f.t=t;
   const sibMore=Q.eq>=K.min&&Q.eq>=K.ratio*H.eq;
   f.s=sibMore?f.s+1:0;
   if(sibMore){
    if(f.st<K.cap&&t>=f.pause){rel447(q,{strain:K.strain});f.st+=K.strain;}
    if(f.s>=K.need&&t>=f.pause&&t-f.win>=K.rec&&!(s.pending||[]).length&&!(s.director277?.g?.held||[]).some(x=>/^(care447|fair447)$/.test(String(x?.q?.type||'')))){
     f.win=t;s.pending.push({type:'fair447',kind:'sib',t,n:P.id,m:q.id});
    }
   }else if(f.st>0)f.st=Math.max(0,f.st-K.strain);
  }
 }
}
function fairRows447(P){
 const T=T447.fair,out=[],cc=P.country;
 const val=g=>g.h>0&&g.m>0?fill447(T.valM,{H:g.h,X:money447(typeof localAmount16==='function'?localAmount16(g.m,cc):g.m)}):g.h>0?fill447(T.val,{H:g.h}):g.m>0?fill447(T.valMoney,{X:money447(typeof localAmount16==='function'?localAmount16(g.m,cc):g.m)}):T.none;
 out.push({label:T.you,value:val(give447(P,'player'))});
 for(const q of sibs447(P))out.push({label:fill447(T.sib,{q}),value:val(give447(P,q.id))});
 return out;
}
function persuadeOdds447(q,what){
 const r=typeof persuade27586==='function'?persuade27586(q,what,{key:what}):null;
 if(!r)return null;
 const y=Math.round(r.yes*100),w=Math.max(0,Math.round(r.comp*100));
 return {r,Y:String(y),W:String(w),Z:String(Math.max(0,100-y-w))};
}
function fairAskWhy447(P,q,kind){
 const T=T447.fair,z=st447r(),no=z?.no?.['fair'+kind+'|'+P.id+'|'+q.id];
 if(Number.isFinite(no)&&no>tick447())return fill447(T.askAgain,{X:date447(no)});
 if(kind==='ask'){
  if(!(typeof netNow338==='function'?netNow338(P)>0:fin447(P.aging58?.need)>0))return fill447(T.askNoNeed,{P});
  // Та же проверка, что у смен 338: город, нагрузка, своя нужда, возраст и силы.
  try{const w=typeof shiftWhy338==='function'?shiftWhy338(P,q):'';if(w)return w;}catch(e){}
  try{if(typeof shiftOk338==='function'&&!shiftOk338(P,{id:q.id}))return fill447(T447.btn.shiftBusy,{q});}catch(e){}
 }else{
  const c=typeof splitCare338==='function'?splitCare338(P):null;
  if(!c)return T.askNoCare;
  if((c.split338||[]).some(x=>x.id===q.id))return fill447(T.payHas,{q});
  try{const w=splitWhy338(P,q);if(w)return w;}catch(e){}
 }
 return '';
}
function fairAsk447(P,q,kind){
 if(fairAskWhy447(P,q,kind))return false;
 const z=st447(),t=tick447(),what='fair447',o=persuadeOdds447(q,what);if(!o)return false;
 const res=o.r;
 try{commitPersuade27586(q,res,null);}catch(e){console.error(e);}
 z.no['fair'+kind+'|'+P.id+'|'+q.id]=t+cfg447.fair.again;
 if(kind==='ask'){
  if(res.out==='no'){rec447('askNo',{q,P});rel447(q,{strain:1});return false;}
  const full=typeof shiftHours338==='function'?shiftHours338(P):2,h=res.out==='yes'?full:Math.max(1,Math.floor(full/2));
  P.care338??={};P.care338.kin=(P.care338.kin||[]).filter(x=>x.id!==q.id);delete P.care338.legacy;P.care338.kin.push({id:q.id,h,t});
  try{if(typeof shrinkCare338==='function')shrinkCare338(P);if(typeof closeReqs338==='function')closeReqs338(P);}catch(e){console.error(e);}
  if(typeof shiftOk338!=='function'||shiftOk338(P,{id:q.id}))rec447(res.out==='yes'?'askYes':'askComp',{q,P,H:h});
 }else{
  if(res.out==='no'){rec447('payNo',{q,P});rel447(q,{strain:1});return false;}
  const c=splitCare338(P);if(!c)return false;
  const share=splitShare338(c)*(res.out==='yes'?1:.5);
  applySplit338(c,[...(c.split338||[]),{id:q.id,share,t,miss:0}]);
  rec447(res.out==='yes'?'payYes':'payComp',{q,P,X:money447(typeof localAmount16==='function'?localAmount16(fin447(c.full338)*share,P.country):fin447(c.full338)*share)});
 }
 const f=z.fair['P|'+P.id];if(f){f.h=0;f.th=null;}
 return true;
}
function heardOdds447(q){const K=cfg447.fair.sorry;return cl447(K.base+(fin447(q.inner?.trust,50)-50)*K.trust-fin447(q.inner?.strain)*K.strain,K.min,K.max);}
function heard447(P,q,key,fromSib){
 const z=st447(),t=tick447(),n=fin447(z.n['heard|'+q.id]),ok=chance436(key,heardOdds447(q)).ok;
 z.n['heard|'+q.id]=n+1;z.no['fairheard|'+P.id+'|'+q.id]=t+cfg447.fair.again;
 const f=z.fair[fairKey447(P,q)]??={s:0,st:0,win:-999,pause:-999,t:null},hf=z.fair['P|'+P.id];
 if(ok){rel447(q,{strain:-3,trust:1});s.mood=Math.min(100,fin447(s.mood)+1);f.pause=t+cfg447.fair.pause;if(hf){hf.th=null;hf.h=0;}rec447('heardYes',{q,P});}
 else{rel447(q,{strain:2});rec447('heardNo',{q,P});}
 return ok;
}
function fairOpts447(P,again){
 const T=T447.fair,out=[],c=typeof splitCare338==='function'?splitCare338(P):null,z=st447r();
 // Сначала те, кто живёт рядом с родителем, потом по близости.
 const near=q=>q.country===P.country&&(q.city18||'')===(P.city18||'')?1:0;
 for(const q of sibs447(P).sort((a,b)=>near(b)-near(a)||fin447(b.bond)-fin447(a.bond)).slice(0,3)){
  const w1=fairAskWhy447(P,q,'ask'),o1=persuadeOdds447(q,'fair447'),h=typeof shiftHours338==='function'?shiftHours338(P):2;
  out.push({label:fill447(T.ask,{q,H:h}),hint:w1?w1:o1?fill447(T.odds,o1):undefined,disabled:!!w1,why:w1,noTry351:true,fn:()=>{fairAsk447(P,q,'ask');save();again();}});
  if(c&&!(c.split338||[]).some(x=>x.id===q.id)){
   const w2=fairAskWhy447(P,q,'pay'),amt=fin447(c.full338??c.fee)*splitShare338(c);
   out.push({label:fill447(T.pay,{q,X:money447(typeof localAmount16==='function'?localAmount16(amt,P.country):amt)}),hint:w2?w2:o1?fill447(T.odds,o1):undefined,disabled:!!w2,why:w2,noTry351:true,fn:()=>{fairAsk447(P,q,'pay');save();again();}});
  }
  const n=fin447(z?.n?.['heard|'+q.id]),hn=z?.no?.['fairheard|'+P.id+'|'+q.id],hw=Number.isFinite(hn)&&hn>tick447()?fill447(T.heardAgain,{X:date447(hn)}):'';
  out.push(chanceOpt436(fill447(T.heard,{q}),'447|heard|'+q.id+'|'+n,heardOdds447(q),()=>{heard447(P,q,'447|heard|'+q.id+'|'+n);save();again();},{word:T.heardWord,why:hw||undefined}));
 }
 out.push({label:T.back,fn:()=>{if(typeof circleMenu338==='function'&&on447())circleMenu338(P.id);else if(typeof elderMenu58==='function')elderMenu58(P.id);}});
 return out;
}
function fairMenu447(id){
 const P=living(id);if(!P||!on447())return;
 const again=()=>fairMenu447(id);
 return show447('fair447',fill447(T447.fair.title,{P}),fill447(T447.fair.text,{P}),fairRows447(P),fairOpts447(P,again),[T447.fair.back]);
}
window.fairMenu447=fairMenu447;
// «Круг заботы» 338 — кнопка «Кто сколько делает», когда у родителя есть братья или сёстры героя.
if(B447.circleOpts338)circleOpts338=function(P,...rest){
 const out=B447.circleOpts338.call(this,P,...rest);
 try{
  if(on447()&&Array.isArray(out)&&P&&sibs447(P).length){
   const i=Math.max(0,out.length-1);
   out.splice(i,0,{label:T447.circle,fn:()=>fairMenu447(P.id)});
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= Окна очереди =======================
// 'care447' — новая ступень потребности героя (kind 'need'); 'fair447' — брат или сестра заводит разговор (n — родитель, m — он).
function winCare447(q){
 const g=need447();if(!(g>0)||level447(g)<fin447(q.lvl))return null;
 const again=()=>heroCareMenu447();
 return {kind:'care447',title:T447.title,text:careText447(),rows:rows447(),opts:opts447(again),foot:[T447.btn.close]};
}
function winFair447(q){
 const P=living(q.n),Q=living(q.m);
 if(!P||!Q||!(grossP447(P)>0)||s.age<18)return null;
 const T=T447.sib,z=st447(),key='447|sib|'+Q.id+'|'+q.t,o={q:Q,P};
 const opts=[
  {label:T.take,hint:T.takeHint,fn:()=>{rec447('sibTake',o);rel447(Q,{strain:-1});const f=z.fair[fairKey447(P,Q)];if(f)f.pause=tick447()+cfg447.fair.pause;if(typeof circleMenu338==='function')circleMenu338(P.id);else if(typeof elderMenu58==='function')elderMenu58(P.id);}},
  chanceOpt436(T.explain,key,heardOdds447(Q),()=>{heard447(P,Q,key,true);},{word:T.explainWord}),
  {label:fill447(T.push,o),hint:T.pushHint,fn:()=>{rel447(Q,{strain:4});rec447('sibPush',o);}}
 ];
 return {kind:'fair447',title:fill447(T.title,o),text:fill447(T.text,o),rows:[],opts,foot:[]};
}
function openWin447(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead||!on447())return skip();
 let v=null;
 try{st447();v=q.type==='care447'?winCare447(q):winFair447(q);}catch(e){console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){console.error(e);}}}));
 return show447(v.kind,v.title,v.text,v.rows,opts,v.foot);
}
window.openWin447=openWin447;

// ======================= Месяц =======================
function partnerMonth447(z,L,t){
 const K=cfg447.home,P=L.P,cov=L.pc;
 let w=z.sp;
 if(!P||!(cov>0)&&!(w&&w.id===P?.id&&partnerCover447(P,L.gross,true)>0)){if(w&&(!P||w.id!==P.id))z.sp=null;return;}
 if(!w||w.id!==P.id)w=z.sp={id:P.id,m:0,tired:0,t0:t};
 if(cov>0&&P.bio27&&Number.isFinite(P.bio27.health))P.bio27.health=Math.max(10,P.bio27.health-K.drain*cov);
 w.m=cov>=K.heavyH?w.m+1:Math.max(0,w.m-1);
 if(w.tired&&w.m===0&&t-w.tired>=K.rest)w.tired=0;
 if(!w.tired&&w.m>=K.tireM){w.tired=t;rec447('tired',{q:P});}
}
function kinMonth447(z){
 const keep=[];
 for(const x of z.kin||[]){
  if(kinOk447(x)){keep.push(x);continue;}
  const q=(s.people||[]).find(r=>r&&r.id===x.id);
  if(q&&q.alive!==false)rec447('shiftEnd',{q});
 }
 z.kin=keep;
}
function month447(){
 if(!on447()||!s.clock)return;
 const t=tick447(),g=need447(),old=st447r();
 // Состояние заводим, только когда есть о чём: потребность, договорённость или родитель с уходом.
 const parentCare=(s.people||[]).some(P=>P&&P.alive&&typeof parent338==='function'&&parent338(P)&&P.aging58?.need>0);
 if(!old&&!(g>0)&&!parentCare)return;
 const z=st447();if(z.mt===t)return;z.mt=t;
 if(z.t0==null){z.t0=t;z.lvl=0;}
 kinMonth447(z);
 // Помощница покрыла этот месяц, только если плата прошла (a.paid — этим тиком); не прошла — как без неё.
 const a=z.a,unpaid=!!a&&a.cc===s.country&&a.paid!==t&&t>fin447(a.t0);
 const L=layers447(g),net=unpaid?layers447(g,true).net:L.net;
 z.u=g>0?net:0;
 const K=cfg447.uncov;
 if(z.u>=K.min){
  z.um=fin447(z.um)+1;
  if(z.um>=K.rec&&!z.hard){z.hard=t;const P=L.pc>0?L.P:null;if(P)rec447('hardMate',{q:P});else rec447('hard');}
 }else{z.um=0;z.hard=0;}
 try{partnerMonth447(z,L,t);}catch(e){console.error(e);}
 // Новая ступень потребности — окно (если есть кому и чему помочь и очередь свободна).
 const lv=level447(g);
 if(lv<fin447(z.lvl))z.lvl=lv;
 else if(lv>fin447(z.lvl)&&open447()>0&&!(a&&a.mode==='place'&&a.cc===s.country)&&!(s.pending||[]).length&&t-fin447(z.last,-99)>=cfg447.gap){
  z.lvl=lv;z.last=t;s.pending.push({type:'care447',kind:'need',lvl:lv,t});
 }
 try{fairMonth447(z,t);}catch(e){console.error(e);}
}
if(B447.autonomousMonth)autonomousMonth=function(...a){
 const r=B447.autonomousMonth.apply(this,a);
 try{if(s&&!s.dead)month447();}catch(e){console.error(e);}
 return r;
};

// ---------- Мысли 277.1 ----------
function cands447(){
 const out=[],z=st447r();if(!z||!on447()||s.age<18)return out;
 const t=tick447();
 if(fin447(z.um)>=cfg447.uncov.thought&&!z.a)out.push({src:'care447',key:'care447',w:1,make:()=>({text:pick447(T447.th.care,'th|'+t),pid:null})});
 for(const k of Object.keys(z.fair||{})){
  const f=z.fair[k];if(!/^P\|/.test(k)||!f||f.th==null||t-f.th>12)continue;
  const pid=k.slice(2),qid=f.q,P=living(pid),Q=living(qid);if(!P||!Q)continue;
  out.push({src:'fair447',key:'fair447:'+pid,w:1,make:()=>({text:fill447(pick447(T447.th.fair,'tf|'+k+'|'+t),{q:Q,P}),pid,qid})});
 }
 return out;
}
if(B447.candidateList2771)candidateList2771=function(...a){
 const out=B447.candidateList2771.apply(this,a);
 try{if(Array.isArray(out)&&on447()&&s&&!s.dead)out.push(...cands447());}catch(e){console.error(e);}
 return out;
};
if(B447.still2771)still2771=function(cur,...a){
 if(cur?.src==='care447'){const z=st447r();return !!z&&fin447(z.um)>=1&&!z.a;}
 if(cur?.src==='fair447'){const z=st447r(),f=z?.fair?.['P|'+cur.pid];return !!f&&f.th!=null&&!!living(cur.pid)&&!!living(cur.qid);}
 return B447.still2771?B447.still2771.call(this,cur,...a):true;
};
if(B447.acts2771)acts2771=function(cur,...a){
 const done=()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}};
 if(cur?.src==='care447')return [{label:T447.th.careBtn,fn:()=>{done();heroCareMenu447();}}];
 if(cur?.src==='fair447'){const P=living(cur.pid);if(!P)return [];return [{label:fill447(T447.th.fairBtn,{P}),fn:()=>{done();fairMenu447(P.id);}}];}
 return B447.acts2771.call(this,cur,...a);
};

// ---------- «Найти действие» ----------
if(B447.actionCatalog24)actionCatalog24=function(...a){
 const list=B447.actionCatalog24.apply(this,a);
 try{
  if(on447()&&s&&!s.dead&&Array.isArray(list)){
   const ok=need447()>0||!!st447r()?.a;
   list.push({id:'care447',group:'Семья',label:T447.action.label,keywords:T447.action.kw,reason:ok?'':T447.action.no,fn:()=>heroCareMenu447()});
  }
 }catch(e){console.error(e);}
 return list;
};
// «Что изменилось» 351 — подпись источника.
try{if(typeof src351!=='undefined'&&Array.isArray(src351)&&!src351.some(x=>x&&x[0]==='care447'))src351.unshift(['care447',T447.src]);}catch(e){}
// Уговор 275.86: важность «возьми часть ухода на себя».
try{if(typeof cfg27586==='object'&&cfg27586?.persuade){cfg27586.persuade.imp.fair447??=cfg447.fair.imp;cfg27586.persuade.comp.fair447??=cfg447.fair.comp;}}catch(e){}

// Продолжение 274: s.care447 о прежнем герое не переносится.
if(B447.transformLife274)transformLife274=function(...a){
 const r=B447.transformLife274.apply(this,a);
 try{const F=a&&a[0];if(F&&typeof F==='object'&&F.care447)delete F.care447;}catch(e){}
 return r;
};
