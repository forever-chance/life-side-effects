'use strict';
// Сборка 338 «Забота о пожилых II» (бэклог Д12; план — docs/plans/elder/plan-338.md; опора — docs/plans/research/elder-inlaws.md,
// часть 1). Числа, страны и тексты — elder338-data.js; классы окна и записей — строками в director277-data.js; окна открывает
// звено elder338-win.js (до шлюза 277b).
//
// Своей второй системы ухода нет — всё встаёт на то, что игра уже делает:
// • цена ухода — одна функция по стране (careHome338 / carePlace338) вместо «cost × 0,004 × часы»: aging58 elderCareFee58,
//   275.61 feeAt27561, 275.63 carePaid27561, 311 fee311 и «Найти место» (helperOpt311 — по цене места, пометка care.place338);
//   действующие договорённости не переоцениваются (сумма записана в a.care.fee), кроме «всегда оплачивать» (правило 275.63);
// • круг заботы: нужно всего = прежняя потребность (возраст, здоровье, диагноз 275.78) + своя (тяжёлая деменция, болезнь
//   партнёра); из неё вычитаются второй родитель (супруг человека — spouseCover338) и смены родни (p.care338.kin) — остаток и
//   есть прежняя a.need (updateAging58 и need27561 — одна чистая функция layers338: прогноз = факт);
// • деньги на помощницу пополам с роднёй — доля родственника из его кошелька (308), ваша — в a.care.fee (строка «Уход за
//   родными», monthlyBudget и списание aging58 — прежние);
// • сцены через шлюз (q.type 'el338', поле q.n): второй родитель устал, партнёр заболел, просьба партнёра о его родителе,
//   тяжёлая стадия деменции. Окно «Круг заботы · Имя» — из «Возраст и помощь».
// Шанс на кнопке = исход (h2752), случайные числа игры не тратятся (rel — под calm338), отрисовка не пишет. Старое сохранение —
// первый месяц только снимок (у кого договорённость уже действует — слои выключены, пока она жива); продолжение 274 —
// s.elder338 заново. Под navigator.webdriver без window.__elder338On выключено целиком (тесты прежних сборок).

const B338={autonomousMonth,
 updateAging58:typeof updateAging58==='function'?updateAging58:null,
 need27561:typeof need27561==='function'?need27561:null,
 elderCareFee58:typeof elderCareFee58==='function'?elderCareFee58:null,
 feeAt27561:typeof feeAt27561==='function'?feeAt27561:null,
 carePaid27561:typeof carePaid27561==='function'?carePaid27561:null,
 fee311:typeof fee311==='function'?fee311:null,
 helperOpt311:typeof helperOpt311==='function'?helperOpt311:null,
 setElderCare58:typeof setElderCare58==='function'?setElderCare58:null,
 elderMenu58:typeof elderMenu58==='function'?elderMenu58:null,
 elderHelpers58:typeof elderHelpers58==='function'?elderHelpers58:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

// ---------- Общее ----------
function wd338(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on338(){return !!s&&!s.dead&&(!wd338()||!!window.__elder338On);}
function tick338(){return s?.clock?.ticks??0;}
function h338(key){return typeof h2752==='function'?h2752('338|'+key):.5;}
function fin338(v){return Number.isFinite(v)?v:0;}
function calm338(fn,key=''){
 const t=tick338(),life=Math.floor(h338('rng|'+t+'|'+key)*4294967296)>>>0;
 const keep=Math.random;let a=(((t*2654435761)^0x3380338)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let x=a;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel338(p,d){if(p&&p.alive!==false&&d)calm338(()=>rel(p,d),'rel|'+p.id);}
function jailed338(p){try{return !!p&&typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
function cc338(cc){return elder338Country[cc]||elder338Country.nl;}
function she338(){return s?.gender==='f';}
function nm338(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
function loc338(amt,cc){return typeof localAmount16==='function'?localAmount16(amt,cc):amt;}
function cash338(){try{return typeof expenseAvailable231==='function'?expenseAvailable231():fin338(s.cash);}catch(e){return 0;}}
function pct338(x){return Math.round(Math.max(0,Math.min(1,x))*100);}
function dateAt338(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'';}catch(e){return '';}}
// Роль в падеже: родитель героя — «мама», «папа»; остальные — имя (именительный) или подпись.
function forms338(p){
 const c=p&&cases338[p.role];
 if(c)return c;
 const n=nm338(p);return {R:n,r:n,G:n,D:n,A:n,T:n};
}
// [м|ж] — герой; <м|ж> — o.p ({N}); {м|ж} — o.k ({K}).
function fill338(text,o={}){
 const p=o.p||null,k=o.k||null,F=forms338(p);
 // Родителя героя зовём «мама», «папа» (в начале фразы — с заглавной: {N}/{K}, посреди — {n}/{k}), остальных — по имени.
 const who=(x,big)=>{const c=x&&cases338[x.role];return c?(big?c.R:c.r):nm338(x);};
 const tok={N:o.N??who(p,true),n:o.N??who(p,false),K:o.K??who(k,true),k:o.K??who(k,false),X:o.X??'',Y:o.Y??'',H:o.H??'',R:F.R,r:F.r,G:F.G,D:F.D,A:F.A,T:F.T};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she338()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>p?.gender==='f'?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>k?.gender==='f'?f:m)
  .replace(/\{(N|n|K|k|X|Y|H|R|r|G|D|A|T)\}/g,(_,x)=>tok[x]??'');
}
// Запись «Истории»: true — запись попала (метки ставим только тогда).
function rec338(key,o={}){
 const r=T338.rec[key];if(!Array.isArray(r))return false;
 const before=s.log?.[0];
 try{log(fill338(r[0],o),fill338(r[1],o),'Семья',false);}catch(e){console.error(e);return false;}
 return !!s.log?.length&&s.log[0]!==before;
}

// ---------- Цена ухода ----------
function wageM338(cc){return fin338(countries[cc]?.wage)/12;}
// Помощница на дому: часы в неделю → месяц, в валюте страны человека; что остаётся семье после государства.
function careHome338(p,h){
 if(!p||!(h>0))return 0;
 const C=cc338(p.country);
 return h*52/12*C.hr*wageM338(p.country)/elder338Cfg.hoursMonth*(1-C.st);
}
// Место в доме ухода: доплата семьи в месяц.
function carePlace338(p){return p?cc338(p.country).pl*wageM338(p.country):0;}
const ctx338={place:null,part:null};
// Доля родни в помощнице (договорённость «за ваш счёт» со складчиной или «пополам» в окне) — ваша часть = 1 − доли.
function partOf338(p){
 if(ctx338.part&&ctx338.part.id===p?.id)return ctx338.part.list.reduce((n,x)=>n+fin338(x.share),0);
 const c=p?.aging58?.care;
 if(!c||c.mode!=='servicePlayer'||c.status!=='active'||c.place338||p.elder27561||!Array.isArray(c.split338))return 0;
 return c.split338.reduce((n,x)=>n+fin338(x.share),0);
}
function heroFee338(p,h){return careHome338(p,h)*(1-partOf338(p));}
// aging58 «Нанять помощника · X» и его проверка денег, 311, отъезд 275.77 — ваша часть (то, что спишется).
if(B338.elderCareFee58)elderCareFee58=function(p,...rest){
 if(!on338()||!p)return B338.elderCareFee58.call(this,p,...rest);
 if(ctx338.place===p.id)return carePlace338(p);
 return heroFee338(p,fin338(agingPerson58(p).need));
};
if(B338.feeAt27561)feeAt27561=function(p,need,...rest){return on338()&&p?careHome338(p,need):B338.feeAt27561.call(this,p,need,...rest);};
if(B338.fee311)fee311=function(P,h,...rest){return on338()&&P?loc338(heroFee338(P,h),P.country):B338.fee311.call(this,P,h,...rest);};
// 275.63 сверяет договорённость «всегда оплачивать» с ценой «cost × 0,004» — теперь с ценой страны.
if(B338.carePaid27561)carePaid27561=function(p,a,need=a?.need,...rest){
 if(!on338()||typeof B27563==='undefined'||!B27563?.carePaid27561)return B338.carePaid27561.call(this,p,a,need,...rest);
 if(!B27563.carePaid27561.call(this,p,a,need,...rest))return false;
 try{const fee=careHome338(p,need),c=a.care;return Math.abs((+c.fee||0)-fee)<=Math.max(.01,fee*1e-6);}catch(e){return true;}
};

// ---------- Слои круга заботы ----------
function st338r(){return s?.elder338||null;}
function st338(){
 if(!s)return null;
 if(!s.elder338||typeof s.elder338!=='object')s.elder338={v:1,init:null,mt:null,sp:{},dem:{},n:{},no:{},req:{},hv:{},last:-99};
 const z=s.elder338;z.sp??={};z.dem??={};z.n??={};z.no??={};z.req??={};z.hv??={};z.last??=-99;
 return z;
}
// Своя потребность сверх прежней: тяжёлая стадия деменции (80+, два года с диагнозом) и болезнь партнёра.
function heavy338(p){
 const H=p?.parentHealth143,z=st338r();
 if(!H||H.status!=='active'||H.name!=='Деменция')return 0;
 const t0=z?.dem?.[p.id],K=elder338Cfg.heavy;
 return t0!=null&&fin338(p.age)>=K.age&&tick338()-t0>=K.months?K.need:0;
}
function ill338(p){
 const I=p?.ill338;if(!I||!p.alive||p.role!=='Партнер')return 0; // расстались — уход за бывшим не на вас
 if(I.st==='active'){
  if(I.end!=='forever'&&Number.isFinite(I.due)&&I.due<=tick338())return I.end==='stable'?fin338(I.stable):0;
  return fin338(I.need);
 }
 return I.st==='stable'?fin338(I.stable):0;
}
function extra338(p){return Math.max(heavy338(p),ill338(p));}
// Прежняя потребность без слоёв (возраст, здоровье, диагноз 275.78) — для супруга (своя нужда) и «нужно всего».
function base338(p){
 if(!p)return 0;
 let n=0;
 try{if(B338.need27561)n=fin338(B338.need27561(p));else{const hl=p.bio27?.health??90,ind=Math.round(bounded(100-Math.max(0,p.age-65)*1.7-Math.max(0,70-hl)*.45,15,100));n=p.age<65?0:ind<40?8:ind<60?5:ind<78?2:0;}}catch(e){n=0;}
 return Math.max(n,extra338(p));
}
function spouseOf338(p){
 let id=null;try{id=typeof spouse58==='function'?spouse58(p.id):null;}catch(e){id=null;}
 if(!id||id==='player')return null;
 return (s.people||[]).find(q=>q.id===id&&q.alive)||null;
}
// Город человека: без city18 — живёт с вами (как elderLocal58).
function cityOf338(p){return p?.city18||(p?.country===s.country&&typeof residenceCity==='function'?residenceCity():(typeof cities==='object'&&cities[p?.country]?cities[p.country][0]:''));}
function sameCity338(a,b){return !!a&&!!b&&a.country===b.country&&cityOf338(a)===cityOf338(b);}
// Второй родитель (супруг человека) ухаживает сам: живёт там же, сам не нуждается, здоров.
function spouseCover338(p,gross,noTired=false){
 if(!close338(p)||p.role==='Партнер')return 0; // слой — у родителей героя и родителей партнёра
 const q=spouseOf338(p),K=elder338Cfg.spouse;
 if(!q||jailed338(q)||!sameCity338(p,q)||fin338(q.age)>=K.age)return 0;
 const own=base338(q),hl=q.bio27?.health??90;
 if(own>=K.ownNeed||hl<K.healthWeak)return 0;
 let cap=own===0&&hl>=K.health?K.cap:K.capWeak;
 const sp=st338r()?.sp?.[p.id];
 if(!noTired&&sp?.tired&&sp.sid===q.id)cap=Math.max(0,cap-K.tiredCut);
 return Math.max(0,Math.min(gross,cap));
}
// Смены родни: договорённость живёт, пока человек рядом и в силах.
function shiftOk338(p,x){
 const q=(s.people||[]).find(r=>r.id===x?.id&&r.alive);
 return !!q&&!jailed338(q)&&sameCity338(p,q)&&fin338(q.age)>=18&&fin338(q.age)<80&&(q.bio27?.health??90)>=45&&base338(q)<elder338Cfg.spouse.ownNeed;
}
function shifts338(p){return (p?.care338?.kin||[]).filter(x=>shiftOk338(p,x));}
function shiftLoad338(q,except){
 let n=0;for(const p of s.people||[]){if(!p.alive||p.id===except)continue;for(const x of p.care338?.kin||[])if(x.id===q.id&&shiftOk338(p,x))n+=fin338(x.h);}
 return n;
}
// Старое сохранение: договорённость, что действовала при снимке, — подпись (вид, часы, сумма, помощник). Пока она та же —
// слоёв нет; кончилась или сменилась — слои действуют (пометку снимает месяц).
function careSig338(c){return c?[c.mode,c.hours,Math.round(fin338(c.fee)*100),c.helper||''].join('|'):'';}
function legacyOn338(p){const L=p?.care338?.legacy,c=p?.aging58?.care;return !!L&&!!c&&c.status==='active'&&(L===1||careSig338(c)===L);}
function layers338(p,gross){
 const out={gross,sp:0,kin:0,net:gross};
 if(!on338()||!p||!(gross>0))return out;
 // Мягкий вход: до снимка первого месяца (старое сохранение, новая жизнь) слоёв нет — как было.
 if(st338r()?.init==null)return out;
 const c=p.aging58?.care;
 if(c&&c.place338&&c.status==='active')return out;
 if(legacyOn338(p))return out;
 out.sp=spouseCover338(p,gross);
 out.kin=Math.max(0,Math.min(gross-out.sp,shifts338(p).reduce((n,x)=>n+fin338(x.h),0)));
 out.net=Math.max(0,gross-out.sp-out.kin);
 return out;
}
function netNow338(p){return layers338(p,base338(p)).net;}
if(B338.need27561)need27561=function(p,...rest){
 const n=B338.need27561.call(this,p,...rest);
 if(!on338()||!p)return n;
 try{return layers338(p,Math.max(fin338(n),extra338(p))).net;}catch(e){console.error(e);return n;}
};
if(B338.updateAging58)updateAging58=function(p,...rest){
 const a=B338.updateAging58.call(this,p,...rest);
 if(!on338()||!a||!p)return a;
 try{const g=Math.max(fin338(a.need),extra338(p)),L=layers338(p,g);a.gross338=g;a.sp338=L.sp;a.kin338=L.kin;a.need=L.net;}catch(e){console.error(e);}
 return a;
};
// Родственник со своими сменами не берёт сверх своей меры и чужую помощь целиком (aging58: «Договориться с родственником»).
if(B338.elderHelpers58)elderHelpers58=function(p,...rest){
 const out=B338.elderHelpers58.call(this,p,...rest);
 if(!on338()||!Array.isArray(out))return out;
 try{const need=fin338(p?.aging58?.need);return out.filter(q=>shiftLoad338(q,p.id)+need<=elder338Cfg.kin.ownLoad);}catch(e){return out;}
};

// ---------- Кто в круге ----------
function parent338(p){return !!p&&['Мать','Отец'].includes(p.role);}
// Родитель партнёра (свёкор, свекровь, тесть, тёща) — по древу; via — ваш партнёр.
function inlaw338(p){
 if(!p||parent338(p))return null;
 let rel=null;try{rel=typeof kinRelation2757==='function'?kinRelation2757(p):null;}catch(e){rel=null;}
 if(rel?.kind!=='spouseKin'||!['Свёкор','Свекровь','Тесть','Тёща'].includes(rel.label))return null;
 const P=typeof currentPartner==='function'?currentPartner():null;
 return P&&P.id===rel.via?P:null;
}
function partner338(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P?.alive||jailed338(P)||!(P.cohabit||P.married))return null;
 return P.country===s.country&&cityOf338(P)===(typeof residenceCity==='function'?residenceCity():cityOf338(P))?P:null;
}
// Кто может взять смены или скинуться: дети человека, ваши братья и сёстры (если это ваш родитель), ваши взрослые дети
// (родителю и партнёру), ваш партнёр (его родителю).
function kinCands338(P){
 const out=[];if(!P)return out;
 const isPar=parent338(P),isPart=P.role==='Партнер',via=inlaw338(P);
 for(const q of s.people||[]){
  if(!q.alive||q.id===P.id||q.id==='player'||fin338(q.age)<18||jailed338(q))continue;
  const child=(q.bio27?.parents||[]).includes(P.id);
  const sib=isPar&&['Брат','Сестра'].includes(q.role);
  const mine=(isPar||isPart)&&typeof ownChild53==='function'&&ownChild53(q);
  const part=!!via&&q.id===via.id;
  if(child||sib||mine||part)out.push(q);
 }
 return out;
}
function childOf338(P,q){return (q?.bio27?.parents||[]).includes(P?.id)||parent338(P)&&['Брат','Сестра'].includes(q?.role);}
function youngKids338(q){return (s.people||[]).some(x=>x.alive&&fin338(x.age)<12&&(x.bio27?.parents||[]).includes(q.id));}
function kinOdds338(P,q){
 const K=elder338Cfg.kin;
 let p=K.base+(fin338(q.inner?.trust??50)-50)*K.trust+(fin338(q.bond??50)-50)*K.bond-fin338(q.inner?.strain)*K.strain;
 if(childOf338(P,q))p+=K.child;
 if(youngKids338(q))p-=K.kids;
 if(q.bio27?.job||q.agency55?.job)p-=K.job; // только чтение: adultJob55 заводит agency55
 if((q.bio27?.health??90)<60)p-=K.weak;
 try{if(typeof elder311Country==='object'&&elder311Country[P.country]?.multi)p+=K.custom;}catch(e){}
 return Math.max(K.min,Math.min(K.max,p));
}
function shiftHours338(P){return Math.min(elder338Cfg.kin.maxH,Math.max(1,Math.ceil(netNow338(P)/2)));}
function shiftWhy338(P,q){
 const C=T338.circle,z=st338r(),key='kin|'+P.id+'|'+q.id;
 if(s.age<18)return T338.sc.why.age;
 if(!sameCity338(P,q))return T338.sc.why.far;
 if((P.care338?.kin||[]).some(x=>x.id===q.id))return '';
 if((z?.no?.[key]??-1)>tick338())return fill338(C.shiftNo,{k:q,X:dateAt338(z.no[key])});
 if(!(netNow338(P)>0))return T338.circle.youNo;
 if(shiftLoad338(q,P.id)+shiftHours338(P)>elder338Cfg.kin.ownLoad||base338(q)>=elder338Cfg.spouse.ownNeed)return T338.sc.why.noKin;
 return '';
}
// Спросить о сменах: число на кнопке = исход (h2752 по человеку и номеру попытки).
function askShift338(P,q){
 const z=st338(),t=tick338(),key='kin|'+P.id+'|'+q.id;
 if(shiftWhy338(P,q))return false;
 const n=fin338(z.n[key]),odds=kinOdds338(P,q),ok=chance436('338|'+key+'|'+n,odds).ok/* 436: тот же бросок h2752('338|'+ключ) */,h=shiftHours338(P);
 z.n[key]=n+1;
 if(!ok){z.no[key]=t+elder338Cfg.kin.retry;rec338('shiftNo',{p:P,k:q});rel338(q,{strain:1});return false;}
 P.care338??={};P.care338.kin=(P.care338.kin||[]).filter(x=>x.id!==q.id);
 delete P.care338.legacy; // новая договорённость семьи — слои действуют и у старого сохранения
 P.care338.kin.push({id:q.id,h,t});
 rec338('shift',{p:P,k:q,H:h});
 closeReqs338(P);
 rel338(q,{trust:1});
 shrinkCare338(P);
 return true;
}
// После новых смен: ваша договорённость — на новые часы (меньше часов — меньше денег и времени).
// Просьба aging58 «нужна помощь в быту» висит, а помощь от вас уже не нужна (смены, второй родитель, «пусть решает») — закрыть.
function closeReqs338(P,force=false){
 if(!P)return;
 let z=null;try{z=generations58();}catch(e){return;}
 if(!force&&netNow338(P)>0)return;
 for(const q of z.requests||[])if(q.person===P.id&&q.status==='offered')q.status='answered';
}
function shrinkCare338(P){
 const a=updateAging58(P),c=a.care,net=fin338(a.need);
 if(!c||c.status!=='active'||c.place338||!(net>0)||!(fin338(c.hours)>net))return;
 if(c.mode==='self')c.hours=net;
 else if(c.mode==='servicePlayer'&&!P.elder27561){
  const full=careHome338(P,net);c.hours=net;
  if(Array.isArray(c.split338)&&c.split338.length){c.full338=full;c.fee=full*(1-c.split338.reduce((n,x)=>n+fin338(x.share),0));}
  else c.fee=full;
 }
}
// Деньги на помощницу пополам.
function splitShare338(c){return elder338Cfg.split.share*(1-(c?.split338||[]).reduce((n,x)=>n+fin338(x.share),0));}
function splitAmt338(P,q,c){
 const amt=fin338(c?.full338??c?.fee)*splitShare338(c);
 return amt*(typeof fxRate86==='function'?fxRate86(P.country,q.country):1);
}
function splitOdds338(P,q,c){
 const K=elder338Cfg.split,amt=splitAmt338(P,q,c),cash=fin338(q.privateCash);
 if(!(amt>0)||cash<amt*3)return K.min;
 let p=K.base+(fin338(q.inner?.trust??50)-50)*K.trust+Math.min(K.money,cash/(amt*12)*K.money);
 if(childOf338(P,q))p+=elder338Cfg.kin.child;
 return Math.max(K.min,Math.min(K.max,p));
}
function splitCare338(P){const c=P?.aging58?.care;return c&&c.mode==='servicePlayer'&&c.status==='active'&&!c.place338&&!P.elder27561?c:null;}
function splitWhy338(P,q){
 const C=T338.circle,z=st338r(),key='split|'+P.id+'|'+q.id,c=splitCare338(P);
 if(!c)return P.elder27561?C.pay27561:C.moneyNoCare;
 if((c.split338||[]).some(x=>x.id===q.id))return '';
 if((c.split338||[]).length>=2)return T338.sc.why.noKin;
 if((z?.no?.[key]??-1)>tick338())return fill338(C.moneyNo,{k:q,X:dateAt338(z.no[key])});
 return '';
}
function applySplit338(c,list){
 const full=fin338(c.full338??c.fee);
 c.full338=full;c.split338=list;
 c.fee=full*(1-list.reduce((n,x)=>n+fin338(x.share),0));
}
function askSplit338(P,q){
 const z=st338(),t=tick338(),key='split|'+P.id+'|'+q.id,c=splitCare338(P);
 if(!c||splitWhy338(P,q))return false;
 const n=fin338(z.n[key]),ok=chance436('338|'+key+'|'+n,splitOdds338(P,q,c)).ok/* 436 */,share=splitShare338(c);
 z.n[key]=n+1;
 if(!ok){z.no[key]=t+elder338Cfg.split.retry;rec338('moneyNo',{p:P,k:q});return false;}
 applySplit338(c,[...(c.split338||[]),{id:q.id,share,t,miss:0}]);
 rec338('money',{p:P,k:q,X:money(loc338(c.full338*share,P.country)),Y:money(loc338(c.fee,P.country))});
 return true;
}
// «Найти место» 311 и «Место с уходом» — по цене места; пометка care.place338 (договорённость закрывает потребность целиком).
function placeWhy338(P){
 const C=T338.circle,c=P?.aging58?.care;
 if(c&&c.place338&&c.status==='active')return C.placeHas;
 if(P?.elder27561)return C.pay27561;
 // Обычай страны (311 place:0 — cn mx za th in id eg ma): родных берут к себе, мест с уходом почти нет.
 try{if(typeof elder311Country==='object'&&elder311Country[P.country]&&!elder311Country[P.country].place)return C.placeNone;}catch(e){}
 // Партнёр, с которым живёте вместе, — место с уходом не предлагаем (пара не разъезжается из-за ухода).
 if(P?.role==='Партнер'&&(P.cohabit||P.married&&sameCity338(P,{country:s.country,city18:typeof residenceCity==='function'?residenceCity():''})))return C.placeTogether;
 try{if(typeof livesWith311==='function'&&livesWith311(P))return C.placeTogether;}catch(e){}
 if(cash338()<loc338(carePlace338(P),P.country))return C.placeNoMoney;
 return '';
}
function placeDo338(P){
 if(placeWhy338(P))return false;
 ctx338.place=P.id;
 let ok=false;
 try{ok=setElderCare58(P.id,'servicePlayer');}catch(e){console.error(e);}finally{ctx338.place=null;}
 if(ok)rec338('place',{p:P,X:money(loc338(carePlace338(P),P.country))});
 return ok;
}
if(B338.setElderCare58)setElderCare58=function(id,mode,...rest){
 if(!on338())return B338.setElderCare58.call(this,id,mode,...rest);
 const P=(s.people||[]).find(p=>p.id===id&&p.alive),old=P?.aging58?.care;
 const split=old&&old.mode==='servicePlayer'&&old.status==='active'&&!old.place338&&Array.isArray(old.split338)&&old.split338.length?old.split338.map(x=>({...x})):null;
 const place=ctx338.place===id,part=ctx338.part&&ctx338.part.id===id?ctx338.part.list.map(x=>({...x})):null;
 // Складчина (прежняя или «пополам»): базовая проверка денег и сумма — ваша часть.
 if(!place&&mode==='servicePlayer'&&split&&!part&&!P?.elder27561)ctx338.part={id,list:split};
 let ok=false;
 try{ok=B338.setElderCare58.call(this,id,mode,...rest);}finally{if(!part)ctx338.part=null;}
 try{
  const c=ok&&P?.aging58?.care;
  if(c&&mode==='servicePlayer'){
   if(place){c.place338=1;c.hours=elder338Cfg.placeHours;}
   else if((part||split)&&!P.elder27561){c.full338=careHome338(P,fin338(c.hours));applySplit338(c,part||split);}
  }
 }catch(e){console.error(e);}
 return ok;
};
if(B338.helperOpt311)helperOpt311=function(P,row,o,R,place,...rest){
 if(!on338()||!place||!P)return B338.helperOpt311.call(this,P,row,o,R,place,...rest);
 const fee=loc338(carePlace338(P),P.country),short=cash338()<fee;
 const notHere=(!cc311(P.country).place||custom311(P,'multi')&&!cc311(s.country).place),together=livesWith311(P);
 return R(row,()=>{
  ctx338.place=P.id;
  let ok=false;try{ok=care311(P,'servicePlayer');}finally{ctx338.place=null;}
  if(ok){P.elder311=Object.assign(P.elder311||{},{place:tick311()});mem311(P,'place');rec311('el-07p',{par:P});}
 },{disabled:notHere||together||short,why:notHere?why311.place:together?why311.together:why311.money,hint:fill311(row[1],{par:P,X:money(fee)})});
};

// ---------- Окно «Круг заботы» ----------
function careNow338(P){
 const c=P?.aging58?.care;if(!c)return '';
 if(c.place338)return T338.circle.place;
 try{if(typeof careText27578==='function')return careText27578(P)||'';}catch(e){}
 return '';
}
function circleRows338(P){
 const C=T338.circle,a=P.aging58||{},g=base338(P),L=layers338(P,g),out=[];
 out.push({label:C.need,value:g>0?fill338(C.needV,{H:g}):C.needNo});
 const q=spouseOf338(P);
 if(q){const z=st338r()?.sp?.[P.id];out.push({label:C.spouse,value:L.sp>0?fill338(C.spouseV,{k:q,H:L.sp}):fill338(C.spouseNo,{k:q}),note:z?.tired&&z.sid===q.id?fill338(C.spouseTired,{k:q}):''});}
 const sh=shifts338(P);
 out.push({label:C.kin,value:sh.length?sh.map(x=>fill338(C.kinV,{k:living(x.id),H:x.h})).join('; '):C.kinNo});
 out.push({label:C.you,value:L.net>0?fill338(C.youV,{H:L.net}):C.youNo,note:careNow338(P)});
 const c=P.aging58?.care;
 if(c&&Array.isArray(c.split338)&&c.split338.length)out.push({label:C.split,value:c.split338.map(x=>fill338(C.splitV,{k:living(x.id),X:money(loc338(fin338(c.full338)*fin338(x.share),P.country))})).join('; ')});
 const S=cc338(P.country);
 out.push({label:C.state,value:S.st>=.75?fill338(C.stateMost,{X:pct338(1-S.st)}):S.st>=.05?fill338(C.stateV,{X:pct338(S.st)}):C.stateNo});
 if(L.net>0)out.push({label:C.home,value:fill338(C.homeV,{X:money(loc338(careHome338(P,L.net),P.country)),H:L.net}),note:partOf338(P)>0?fill338(C.homePart,{X:money(loc338(heroFee338(P,L.net),P.country))}):''});
 out.push({label:C.place,value:fill338(C.placeV,{X:money(loc338(carePlace338(P),P.country))})});
 return out;
}
function circleOpts338(P){
 const C=T338.circle,out=[],again=()=>circleMenu338(P.id);
 for(const q of kinCands338(P).slice(0,4)){
  const why=shiftWhy338(P,q),has=(P.care338?.kin||[]).some(x=>x.id===q.id);
  if(has)continue;
  out.push({label:fill338(C.shift[0],{k:q,H:shiftHours338(P)}),hint:why?undefined:fill338(C.shift[1],{X:pct338(kinOdds338(P,q))}),disabled:!!why,why,fn:()=>{askShift338(P,q);save();again();}});
 }
 const c=splitCare338(P);
 if(c)for(const q of kinCands338(P).slice(0,4)){
  if((c.split338||[]).some(x=>x.id===q.id))continue;
  const why=splitWhy338(P,q),amt=fin338(c.full338??c.fee)*splitShare338(c);
  out.push({label:fill338(C.money[0],{k:q,X:money(loc338(amt,P.country))}),hint:why?undefined:fill338(C.money[1],{Y:pct338(splitOdds338(P,q,c))}),disabled:!!why,why,fn:()=>{askSplit338(P,q);save();again();}});
 }
 const pw=placeWhy338(P);
 if(!(P.aging58?.care?.place338))out.push({label:fill338(C.placeBtn[0],{X:money(loc338(carePlace338(P),P.country))}),hint:pw?undefined:C.placeBtn[1],disabled:!!pw,why:pw,fn:()=>{placeDo338(P);save();again();}});
 const sq=spouseOf338(P),z=st338r()?.sp?.[P.id];
 if(sq&&z?.tired&&z.sid===sq.id){
  const cost=loc338(carePlace338(P)*elder338Cfg.respite,P.country),short=cash338()<cost;
  out.push({label:fill338(C.respite[0],{k:sq,X:money(cost)}),hint:short?undefined:C.respite[1],disabled:short,why:short?C.respiteNoMoney:'',fn:()=>{respite338(P,sq);save();again();}});
 }
 out.push({label:C.back,fn:()=>elderMenu58(P.id)});
 return out;
}
function circleMenu338(id){
 const P=living(id);if(!P||!on338())return;
 const C=T338.circle,rows=circleRows338(P),opts=circleOpts338(P),vis=main95_338(opts,[C.back]); // 275.95: главные — только рабочие, подписи как optLabel273
 const title=fill338(C.title,{p:P});
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'circle338',area:T338.area,build:()=>({rows,need:[],more:[],main:vis.slice(0,2),foot:[C.back],text:false,sub:C.text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,C.text,opts);
}
// Передышка второму родителю: неделя места с уходом за ваш счёт — сбрасывает усталость.
function respite338(P,q){
 const z=st338(),t=tick338(),sp=z.sp[P.id];
 if(!sp||!sp.tired||sp.sid!==q.id)return false;
 const cost=loc338(carePlace338(P)*elder338Cfg.respite,P.country);
 if(!(typeof payExpense23==='function'&&payExpense23(cost,'Передышка для близкого','respite338:'+P.id+':'+t)))return false;
 sp.tired=0;sp.m=0;sp.rt=t;
 rec338('respite',{p:P,k:q});rel338(q,{trust:2,strain:-2});
 return true;
}
// «Возраст и помощь» (aging58, 275.61): кнопка «Круг заботы» перед «Семья и поколения».
if(B338.elderMenu58)elderMenu58=function(id,...rest){
 if(!on338())return B338.elderMenu58.call(this,id,...rest);
 const P=living(id),old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  try{
   const w=P&&whoTook338(P),sec=w&&nextDetail20?.sections?.[0];
   const f=sec&&(sec.rows||[]).find(r=>r.label==='Помощь в быту');
   if(f)f.value=fill338(T338.took.fact,{X:w.text});
  }catch(e){}
  if(!done&&P&&Array.isArray(opts)&&base338(P)>0&&s.age>=18){
   done=true;opts=opts.slice();
   const add={label:T338.circle.open,hint:T338.circle.openHint,fn:()=>circleMenu338(id)};
   const i=opts.findIndex(o=>o&&o.label==='Семья и поколения');
   if(i>=0)opts.splice(i,0,add);else opts.push(add);
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B338.elderMenu58.call(this,id,...rest);}finally{if(show===tmp)show=old;}
};

// ---------- Помощь от вас больше не нужна: кто взял уход ----------
function whoTook338(P){
 const g=base338(P),L=layers338(P,g),q=L.sp>0?spouseOf338(P):null,sh=shifts338(P);
 if(!(g>0)||L.net>0)return null;
 const parts=[];
 if(q)parts.push(fill338(T338.took.spouse,{k:q,H:L.sp}));
 for(const x of sh){const r=living(x.id);if(r)parts.push(fill338(T338.took.kin,{k:r,H:x.h}));}
 return parts.length?{q,sh,text:parts.join(', ')}:null;
}
if(typeof dropCare27578==='function'){
 const B=dropCare27578;
 dropCare27578=function(p,month,...rest){
  try{
   const w=on338()&&month&&p?.aging58?.care?whoTook338(p):null;
   if(w){
    const c=p.aging58.care;p.aging58.care=null;
    try{ageNote58(p,fill338(T338.took.note,{X:w.text}));}catch(e){}
    log(fill338(T338.took.title,{p,k:w.q||living(w.sh[0]?.id)}),fill338(T338.took.text,{p,X:w.text}),'Семья',true);
    return;
   }
  }catch(e){console.error(e);}
  return B.call(this,p,month,...rest);
 };
}

// ---------- Ход месяца ----------
const busyRe338=/(289|291|298|300|303|307|311|324|338)$|^(kid|move)2781$/;
function waits338(){return (s.pending||[]).some(q=>/338$/.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>/338$/.test(String(h?.q?.type||'')));}
function busy338(){return (s.pending||[]).some(q=>busyRe338.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>busyRe338.test(String(h?.q?.type||'')));}
for(const k of ['busy298','busy300','busy303','busy311','busy324']){
 try{
  const f=globalThis[k];if(typeof f!=='function')continue;
  const w=function(...a){return f.apply(this,a)||(!!s&&on338()&&waits338());};
  if(k==='busy298')busy298=w;else if(k==='busy300')busy300=w;else if(k==='busy303')busy303=w;else if(k==='busy311')busy311=w;else busy324=w;
 }catch(e){console.error(e);}
}
function close338(P){return parent338(P)||!!inlaw338(P)||P?.role==='Партнер';}
// Окно ставим, когда есть место (не ждёт другое окно сцен, прошла пауза); нет места — ждёт в z.want до полугода.
function queue338(kind,t,extra){
 const z=st338();
 z.want=(z.want||[]).filter(w=>!(w.kind===kind&&w.n===extra.n));
 if(busy338()||t-z.last<elder338Cfg.sceneGap){z.want.push({kind,t,...extra});return false;}
 s.pending.push({type:'el338',kind,t,...extra});z.last=t;return true;
}
function wantMonth338(z,t){
 z.want=(z.want||[]).filter(w=>t-w.t<=6);
 if(!z.want.length||busy338()||t-z.last<elder338Cfg.sceneGap)return;
 const w=z.want.shift(),{kind,...extra}=w;
 s.pending.push({type:'el338',kind,...extra,t});z.last=t;
}
function month338(){
 if(!on338()||!s.clock)return;
 const z=st338(),t=tick338();
 if(z.mt===t)return;
 z.mt=t;
 for(const p of s.people||[])if(p.alive&&p.parentHealth143?.status==='active'&&p.parentHealth143.name==='Деменция')z.dem[p.id]??=t;
 // Мягкий вход: первый месяц — только снимок; у кого договорённость уже действует — слои выключены, пока она жива.
 if(z.init==null){
  for(const p of s.people||[]){
   if(!p.alive)continue;
   if(p.aging58?.care?.status==='active'){p.care338??={};p.care338.legacy=careSig338(p.aging58.care);}
   if(heavy338(p)>0)z.hv[p.id]=t;
  }
  try{for(const q of generations58().requests||[])z.req[q.id]??=-1;}catch(e){}
  z.init=t;return;
 }
 if(s.age<18)return;
 for(const p of s.people||[]){
  if(!p.alive)continue;
  if(p.care338?.legacy&&!legacyOn338(p))delete p.care338.legacy;
  try{spouseMonth338(z,p,t);}catch(e){console.error(e);}
  try{closeReqs338(p);}catch(e){console.error(e);}
  try{shiftMonth338(p);}catch(e){console.error(e);}
  try{splitMonth338(p,t);}catch(e){console.error(e);}
 }
 try{partnerMonth338(z,t);}catch(e){console.error(e);}
 try{inlawMonth338(z,t);}catch(e){console.error(e);}
 try{heavyMonth338(z,t);}catch(e){console.error(e);}
 try{wantMonth338(z,t);}catch(e){console.error(e);}
}
// Второй родитель: здоровье понемногу уходит; полтора года тяжёлой нагрузки — устал (берёт меньше до передышки).
function spouseMonth338(z,p,t){
 const a=p.aging58;if(!a)return;
 const sp=fin338(a.sp338),K=elder338Cfg.spouse;
 let w=z.sp[p.id];
 // Второй родитель мог бы ухаживать и без усталости (жив, рядом, в силах)? Нет — запись уходит (умер, уехал, ослаб).
 const q0=spouseOf338(p),can=w&&q0&&w.sid===q0.id&&spouseCover338(p,fin338(a.gross338),true)>0,q=sp>0?q0:(can?q0:null);
 if(!q){if(w)delete z.sp[p.id];return;}
 if(!w||w.sid!==q.id){
  if(!(sp>0))return;
  w=z.sp[p.id]={sid:q.id,m:0,tired:0,t0:t};
  if(close338(p))rec338('spouse',{p,k:q});
 }
 if(sp>0&&q.bio27&&Number.isFinite(q.bio27.health))q.bio27.health=Math.max(10,q.bio27.health-K.drain*sp);
 w.m=sp>=K.heavyH?w.m+1:Math.max(0,w.m-1);
 // Год с лишним без тяжёлой нагрузки — отдохнул сам (снова берёт, сколько может).
 if(w.tired&&w.m===0&&t-w.tired>=K.rest)w.tired=0;
 if(!w.tired&&w.m>=K.tireM){
  w.tired=t;
  if(close338(p)){rec338('tired',{p,k:q});if(netNow338(p)>0)queue338('tired',t,{n:p.id,sid:q.id});}
 }
}
// Смены: человек уехал, ослаб, умер — смена кончается (запись).
function shiftMonth338(p){
 const list=p.care338?.kin;if(!Array.isArray(list)||!list.length)return;
 const keep=[];
 for(const x of list){
  if(shiftOk338(p,x)){keep.push(x);continue;}
  const q=(s.people||[]).find(r=>r.id===x.id);
  if(close338(p)&&q)rec338('shiftEnd',{p,k:q});
 }
 p.care338.kin=keep;
}
// Родня платит свою долю помощницы из своего кошелька; два месяца не смогли — выходят (ваша часть — со следующего месяца).
function splitMonth338(p,t){
 const c=p.aging58?.care;
 if(!c||!Array.isArray(c.split338)||!c.split338.length)return;
 if(c.mode!=='servicePlayer'||c.status!=='active'||c.lastPaid!==t)return;
 const keep=[];let drop=false;
 for(const x of c.split338){
  const q=(s.people||[]).find(r=>r.id===x.id&&r.alive);
  if(!q){drop=true;continue;}
  const amt=fin338(c.full338)*fin338(x.share)*(typeof fxRate86==='function'?fxRate86(p.country,q.country):1);
  if(fin338(q.privateCash)>=amt){q.privateCash=fin338(q.privateCash)-amt;x.miss=0;keep.push(x);continue;}
  x.miss=fin338(x.miss)+1;
  if(x.miss>=elder338Cfg.split.short){drop=true;rec338('moneyEnd',{p,k:q});continue;}
  keep.push(x);
 }
 if(drop){c.split338=keep;c.fee=fin338(c.full338)*(1-keep.reduce((n,x)=>n+fin338(x.share),0));}
}
// Болезнь партнёра: раз в год в «свой» месяц шанс по возрасту; часы помощи на время болезни (или навсегда — деменция).
function partnerMonth338(z,t){
 const P=partner338();
 for(const p of s.people||[]){
  const I=p.ill338;if(!I||I.st!=='active'||I.end==='forever'||!Number.isFinite(I.due)||I.due>t)continue;
  I.st=I.end==='stable'?'stable':'done';I.done=t;
  if(p.alive&&p.role==='Партнер')rec338(I.end==='stable'?'partnerStable':'partnerOk',{p});
 }
 if(!P)return;
 const K=elder338Cfg.partner,I=P.ill338;
 if(I&&(I.st==='active'||I.st==='stable'||t-fin338(I.done??I.t0)<K.gap))return;
 if(t%12!==Math.floor(h338('pm|'+P.id)*12))return;
 const age=fin338(P.age),rate=(K.rates.find(r=>age<r[0])||K.rates.at(-1))[1];
 let fq=1;try{fq=typeof freq277==='function'?freq277('elder338'):1;}catch(e){fq=1;}
 if(!(h338('pi|'+P.id+'|'+t)<rate*fq))return;
 // Потолок ударов 334 («два за десять лет»): при полном — тяжёлые (инсульт, онкология, деменция) не случаются.
 let full=false;try{full=typeof full334==='function'&&full334(t);}catch(e){full=false;}
 const list=K.ills.filter(x=>(!x.min||age>=x.min)&&!(full&&x.heavy)),sum=list.reduce((n,x)=>n+x.w,0);
 if(!list.length||!(sum>0))return;
 let r=h338('pk|'+P.id+'|'+t)*sum,ill=list.at(-1);
 for(const x of list){if((r-=x.w)<0){ill=x;break;}}
 const m=ill.m[0]+Math.floor(h338('pd|'+P.id+'|'+t)*(ill.m[1]-ill.m[0]+1));
 P.ill338={name:ill.name,need:ill.need,stable:ill.stable||0,end:ill.end,t0:t,due:ill.end==='forever'?null:t+Math.max(1,m),st:'active',heavy:ill.heavy?1:0};
 rec338('partnerIll',{p:P,X:ill.name});
 try{agingPerson58(P).lastRequest=t;}catch(e){}
 queue338('partner',t,{n:P.id});
}
// Родителю партнёра нужна помощь (свежая просьба aging58) — партнёр просит вас.
function inlawMonth338(z,t){
 let reqs=[];try{reqs=generations58().requests||[];}catch(e){reqs=[];}
 for(const r of reqs){
  if(r.status!=='offered'||z.req[r.id]!=null)continue;
  const P=living(r.person);if(!P){z.req[r.id]=t;continue;}
  const via=inlaw338(P);
  if(!via){z.req[r.id]=t;continue;}
  if(P.elder27561||!(netNow338(P)>0)){z.req[r.id]=t;continue;}
  queue338('inlaw',t,{n:P.id,k:via.id,req:r.id});z.req[r.id]=t;
  return;
 }
}
// Тяжёлая стадия деменции — одно окно на человека.
function heavyMonth338(z,t){
 for(const p of s.people||[]){
  if(!p.alive||z.hv[p.id]!=null||!(heavy338(p)>0))continue;
  z.hv[p.id]=t;
  if(!close338(p))continue;
  rec338('heavy',{p,H:heavy338(p)});
  const c=p.aging58?.care;
  if(!(c&&c.place338))queue338('heavy',t,{n:p.id});
  return;
 }
}
autonomousMonth=function(...args){
 const r=B338.autonomousMonth.apply(this,args);
 try{month338();}catch(e){window.__err338=String(e&&e.stack||e);console.error(e);}
 return r;
};

// ---------- Окна сцен ----------
function opt338(label,fn,ex={}){
 const dis=!!ex.disabled;
 return {label,hint:dis?(ex.why||undefined):(ex.hint||undefined),disabled:dis,why:dis?ex.why||'':'',fn};
}
function away338(){try{return typeof travelActive52==='function'&&travelActive52()?.status==='away'||typeof languageStayActive53==='function'&&!!languageStayActive53();}catch(e){return false;}}
function selfOpt338(P,label){
 const W=T338.sc.why,far=!(typeof elderLocal58==='function'?elderLocal58(P):P.country===s.country),aw=away338();
 return opt338(label,()=>{try{setElderCare58(P.id,'self');}catch(e){console.error(e);}},{disabled:far||aw,why:far?W.far:W.away});
}
function helperOpt338(P,label,h){
 const fee=loc338(heroFee338(P,h),P.country),short=cash338()<fee,W=T338.sc.why;
 return opt338(label,()=>{try{setElderCare58(P.id,'servicePlayer');}catch(e){console.error(e);}},{disabled:short||!!P.elder27561,why:P.elder27561?W.pay:W.money});
}
function kinOpt338(P,tpl){
 const list=kinCands338(P).filter(q=>!(P.care338?.kin||[]).some(x=>x.id===q.id)),q=list.find(q=>!shiftWhy338(P,q))||list[0];
 if(!q)return opt338(fill338(tpl,{K:'…'}).replace(' · …',''),()=>{},{disabled:true,why:T338.sc.why.noKin});
 const why=shiftWhy338(P,q);
 return opt338(fill338(tpl,{k:q}),()=>askShift338(P,q),{disabled:!!why,why,hint:fill338(T338.circle.shift[1],{X:pct338(kinOdds338(P,q))})});
}
function winTired338(q){
 const P=living(q.n),K=living(q.sid),z=st338r()?.sp?.[q.n];
 if(!P||!K||!z?.tired||z.sid!==K.id)return null;
 const net=netNow338(P);if(!(net>0))return null;
 const S=T338.sc.tired,o={p:P,k:K,Y:parent338(P)?forms338(P).T:P.gender==='f'?'женой':'мужем'},cost=loc338(carePlace338(P)*elder338Cfg.respite,P.country),short=cash338()<cost;
 return {title:fill338(S.title,o),text:fill338(S.text,o),opts:[
  selfOpt338(P,fill338(S.opts.self,{H:net})),
  helperOpt338(P,fill338(S.opts.helper,{X:money(loc338(heroFee338(P,net),P.country))}),net),
  kinOpt338(P,S.opts.kin),
  opt338(fill338(S.opts.respite,{X:money(cost)}),()=>respite338(P,K),{disabled:short,why:T338.circle.respiteNoMoney,hint:T338.circle.respite[1]}),
  opt338(S.opts.none,()=>{})]};
}
function winPartner338(q){
 const P=living(q.n),I=P?.ill338;if(!P||P.role!=='Партнер'||!I||I.st!=='active')return null;
 const net=netNow338(P);if(!(net>0))return null;
 const S=T338.sc.partner,o={p:P,X:I.name,H:net};
 const kids=kinCands338(P).filter(x=>typeof ownChild53==='function'&&ownChild53(x));
 const kid=kids.find(x=>!shiftWhy338(P,x))||kids[0];
 return {title:fill338(S.title,o),text:fill338(I.end==='forever'?S.textForever:S.text,o),opts:[
  selfOpt338(P,fill338(S.opts.self,{H:net})),
  helperOpt338(P,fill338(S.opts.helper,{X:money(loc338(heroFee338(P,net),P.country))}),net),
  kid?opt338(fill338(S.opts.kids,{k:kid}),()=>askShift338(P,kid),{disabled:!!shiftWhy338(P,kid),why:shiftWhy338(P,kid),hint:fill338(T338.circle.shift[1],{X:pct338(kinOdds338(P,kid))})})
   :opt338(fill338(S.opts.kids,{K:''}).replace(/ · $/,''),()=>{},{disabled:true,why:T338.sc.why.noKids}),
  opt338(S.opts.none,()=>{rel338(P,{strain:2});})]};
}
function winInlaw338(q){
 const P=living(q.n),K=living(q.k);if(!P||!K||inlaw338(P)?.id!==K.id)return null;
 const r=(generations58().requests||[]).find(x=>x.id===q.req);if(!r||r.status!=='offered')return null;
 const net=netNow338(P);if(!(net>0))return null;
 const S=T338.sc.inlaw,role=P.gender==='f'?'мамой':'папой',half=loc338(careHome338(P,net)*.5,P.country),short=cash338()<half;
 const o={p:P,k:K,X:role,H:net};
 const halfDo=()=>{
  // Помощница пополам: базовая проверка денег и сумма договорённости — ваша половина (то, что спишется).
  ctx338.part={id:P.id,list:[{id:K.id,share:.5,t:tick338(),miss:0}]};
  try{setElderCare58(P.id,'servicePlayer');}catch(e){console.error(e);}finally{ctx338.part=null;}
 };
 const partnerDo=()=>{
  P.care338??={};P.care338.kin=(P.care338.kin||[]).filter(x=>x.id!==K.id);
  delete P.care338.legacy;
  P.care338.kin.push({id:K.id,h:net,t:tick338()});rec338('inlawPartner',{p:P,k:K});closeReqs338(P,true);
  rel338(K,{strain:2});
 };
 return {title:fill338(S.title,o),text:fill338(S.text,o),opts:[
  selfOpt338(P,fill338(S.opts.self,{H:net})),
  opt338(fill338(S.opts.half,{X:money(half)}),halfDo,{disabled:short,why:T338.sc.why.money}),
  opt338(fill338(S.opts.partner,{k:K}),partnerDo,{disabled:!sameCity338(P,K),why:T338.sc.why.far}),
  opt338(S.opts.no,()=>{rec338('inlawNo',{p:P,k:K});closeReqs338(P,true);try{if(typeof withCause27547==='function')withCause27547('home',()=>rel338(K,{strain:4}),this,[]);else rel338(K,{strain:4});}catch(e){rel338(K,{strain:4});}})]};
}
function winHeavy338(q){
 const P=living(q.n);if(!P||!(heavy338(P)>0)||P.aging58?.care?.place338)return null;
 const net=netNow338(P);if(!(net>0))return null;
 const S=T338.sc.heavy,o={p:P,H:net},pw=placeWhy338(P);
 return {title:fill338(S.title,o),text:fill338(S.text,o),opts:[
  opt338(fill338(S.opts.place,{X:money(loc338(carePlace338(P),P.country))}),()=>placeDo338(P),{disabled:!!pw,why:pw,hint:T338.circle.placeBtn[1]}),
  helperOpt338(P,fill338(S.opts.helper,{X:money(loc338(heroFee338(P,net),P.country))}),net),
  selfOpt338(P,fill338(S.opts.self,{H:net})),
  kinOpt338(P,S.opts.kin),
  opt338(S.opts.none,()=>{})]};
}
const win338={tired:winTired338,partner:winPartner338,inlaw:winInlaw338,heavy:winHeavy338};
// 275.95: главные кнопки карточки — только рабочие (не серые, не «Назад»), подписи без неразрывных пробелов (как
// optLabel273): иначе mainFound273 карточку не узнавал и окно шло без текста сцены.
function main95_338(opts,skip){
 const norm=l=>String(l??'').replace(/\s+/g,' ').trim(),sk=new Set((skip||[]).map(norm));
 return (opts||[]).filter(o=>o&&!o.hidden&&!o.disabled&&typeof o.label==='string'&&!sk.has(norm(o.label))).map(o=>norm(o.label));
}
function show338(title,text,opts){
 const vis=main95_338(opts);
 if(typeof nextCard273!=='undefined'&&(opts||[]).some(o=>o&&!o.hidden)){
  nextCard273={kind:'el338',area:T338.area,build:()=>({rows:[],need:[],more:[],main:vis.slice(0,2),foot:[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function openWin338(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead||!on338()||s.age<18)return skip();
 let v=null;
 try{st338();v=win338[q.kind]?.(q)||null;}catch(e){window.__err338=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 // 311 не ставит своё окно о той же ступени: мы уже спросили.
 try{const P=living(q.n),st=s.elder311;if(P&&st&&parent338(P)){st.lvl??={};st.lvl[P.id]={need:fin338(P.aging58?.need),t:tick338()};}}catch(e){}
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err338=String(e&&e.stack||e);console.error(e);}}}));
 return show338(v.title,v.text,opts);
}

// ---------- Удары 334: тяжёлая болезнь партнёра — в общем счёте (без своей арки) ----------
if(typeof majors334==='function'){
 const B=majors334;
 majors334=function(S=s,...rest){
  const out=B.call(this,S,...rest);
  try{
   if(Array.isArray(out)&&S&&(!wd338()||window.__elder338On))for(const p of S.people||[]){
    const I=p?.ill338;
    if(I&&I.heavy&&Number.isFinite(I.t0)&&!out.some(x=>x.key==='pill:'+p.id+':'+I.t0))out.push({key:'pill:'+p.id+':'+I.t0,t:I.t0,g:'family',src:'pill',who:p.id,own:true});
   }
   out.sort((a,b)=>a.t-b.t);
  }catch(e){console.error(e);}
  return out;
 };
}
// ---------- Прогноз: деньги родни, которая скидывается на помощницу (как splitMonth338) ----------
// Сколько человек q отдаст в месяц t за помощниц (в своей валюте), если на счёте cash.
function splitDue338(q,cash,t){
 let v=fin338(cash),paid=0;
 if(!on338()||!q)return 0;
 for(const p of s.people||[]){
  const c=p.alive&&p.aging58?.care;
  if(!c||c.mode!=='servicePlayer'||c.status!=='active'||!Array.isArray(c.split338))continue;
  for(const x of c.split338){
   if(x.id!==q.id)continue;
   const amt=fin338(c.full338)*fin338(x.share)*(typeof fxRate86==='function'?fxRate86(p.country,q.country):1);
   if(v>=amt){v-=amt;paid+=amt;}
  }
 }
 return paid;
}
if(typeof partnerStep27514==='function'){
 const B=partnerStep27514;
 partnerStep27514=function(...args){
  const r=B.apply(this,args);
  try{
   if(r&&on338()){const P=currentPartner(),t=(s.clock?.ticks??0)+1,d=splitDue338(P,r.after,t);if(d>0)return {...r,after:Math.max(0,r.after-d),split338:d};}
  }catch(e){console.error(e);}
  return r;
 };
}
if(typeof postMonth301==='function'){
 const B=postMonth301;
 postMonth301=function(p,cash,t,...rest){
  const v=B.call(this,p,cash,t,...rest);
  try{if(on338()&&p){const d=splitDue338(p,v,t);if(d>0)return Math.max(0,v-d);}}catch(e){console.error(e);}
  return v;
 };
}

// ---------- Продолжение 274 ----------
if(B338.transformLife274)transformLife274=function(F,...rest){
 try{return B338.transformLife274.call(this,F,...rest);}
 finally{try{if(F)delete F.elder338;}catch(e){console.error(e);}}
};
