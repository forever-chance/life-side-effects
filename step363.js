'use strict';
// 363 «Дети партнёра: отчим, мачеха, приёмная семья». Древо 274 давно умело назвать ребёнка партнёра «Падчерица» /
// «Пасынок», но таких детей игра не заводила, а если ребёнок был (продолжение 274), он жил немым: без дня рождения,
// просьб, отношений с отчимом или мачехой, без расставания.
// Теперь:
//  1. у нового партнёра (после первого месяца с 363) по возрасту бывает ребёнок от прошлых отношений — человек мира с
//     bio27 (родитель — партнёр), живёт с партнёром или со вторым родителем; подпись — по древу (kinLabel2757), в
//     «Людях» — в «Детях и потомках»; живёт с вами, когда партнёр живёт с вами;
//  2. деньги на ребёнка партнёра — по правилам 301: платит партнёр (payers301 — партнёр героя, его кошелёк в
//     partnerIncome54 — та же функция и в прогнозе partnerStep27514); ваших денег, часов ухода и бюджета это не трогает;
//  3. день рождения 361 — в «Ожидают ответа», как у своего ребёнка (kids361); просьбы — секция, лагерь 307, животное
//     291 — к вам и к партнёру: поддержать, оставить решение партнёру, оплатить самим, отговорить (число на кнопке = исход);
//  4. сцены отчима и мачехи через шлюз 277b (step363-win.js): «Ты мне не папа», первая поездка втроём, родительское
//     собрание, «Как вас звать», спор о воспитании — доверие и напряжение ребёнка, напряжение партнёра с причиной
//     «дети» 275.47; долгое напряжение с ребёнком тоже давит на пару;
//  5. расставание: ребёнок остаётся с партнёром, «Остаться на связи» — по желанию, дела 275.81 нет (вы не родитель);
//  6. приёмный ребёнок: день рождения — не в месяц, когда он появился в семье (bio27.born по зерну);
//  7. продолжение 274 — и за падчерицу или пасынка (роль и родня — по древу).
// Отрисовка и окна не пишут; случайные числа игры не тратятся (h2752, люди и rel — под calm363). Под navigator.webdriver
// без window.__step363On всё выключено (тест сверяет s побайтово). Старое сохранение — снимок в первом месяце.
const B363={};
for(const k of ['autonomousMonth','kids361','familyRelationGroups166','kinLabel2757','payers301','partnerIncome54',
 'partnerDue308','endPair27579','compatible','romanceEligible18','continueCandidatesFresh274','transformLife274',
 'decisionItems24','decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270'])
 B363[k]=typeof window[k]==='function'?window[k]:null;
const C363=step363Cfg;

// ---------- помощники ----------
function wd363(){try{return !!navigator.webdriver;}catch(e){return false;}}
function lab363(){try{return !wd363()||!!window.__step363On;}catch(e){return false;}}
function on363(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab363();}
function t363(){return s?.clock?.ticks??0;}
function fin363(x,d=0){const n=Number(x);return Number.isFinite(n)?n:d;}
function clamp363(x,a,b){return Math.max(a,Math.min(b,x));}
function h363(k){return typeof h2752==='function'?h2752('363|'+k):.5;}
// Случайные числа прежних функций (person, enrichPerson, rel, makePet291) — своим зерном на время вызова.
function calm363(key,fn){
 const keep=Math.random;let a=Math.floor(h363('calm|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rd363(){return s?.step363||null;}
function st363(){
 const z=s.step363??={v:363,t0:t363(),last:-99,chk:{},w:{},sc:{},rq:{},ro:null,kp:[],ad:{},pr:-99,prN:[]};
 for(const k of ['chk','w','sc','rq','ad'])z[k]??={};
 z.kp??=[];z.prN??=[];
 return z;
}
// Разметка: [м|ж] — герой, <м|ж> — ребёнок, {м|ж} — партнёр; потом подстановки {N}, {P}…
function fill363(t,o={},g={}){
 return String(t??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.n==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.m==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
}
function pickV363(v,key){if(!Array.isArray(v))return v;return v[Math.floor(h363(key)*v.length)%v.length];}
function yrs363(n){return typeof years==='function'?years(n):n+' лет';}
function money363(v){return typeof money==='function'?money(v):String(Math.round(v));}
function nice363(v){v=fin363(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
function cost363(){return fin363(typeof c==='function'?c()?.cost:0);}
// Запись с классом режиссёра 277 (a — ответ, s — зарисовка, o — обычное). true — запись попала в «Историю».
function rec363(c,title,text){
 const tok='step363'+c,head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(tok);
 try{log(title,text,'Семья',c==='a');}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(tok);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function mem363(p,t){try{if(p&&t)remember(p,t);}catch(e){}}
// Изменение отношений: ребёнок t/a/s, партнёр pt/pa/ps (рост напряжения партнёра — с причиной «дети» 275.47).
function fx363(k,P,e,key){
 if(!e)return;
 const d={};if(e.t)d.trust=e.t;if(e.a)d.affection=e.a;if(e.s)d.strain=e.s;
 if(k&&Object.keys(d).length)calm363('rel|'+key+'|'+k.id,()=>{try{rel(k,d);}catch(err){}});
 if(P){
  const q={};if(e.pt)q.trust=e.pt;if(e.pa)q.affection=e.pa;if(e.ps<0)q.strain=e.ps;
  if(Object.keys(q).length)calm363('relp|'+key+'|'+P.id,()=>{try{rel(P,q);}catch(err){}});
  if(e.ps>0)calm363('relps|'+key+'|'+P.id,()=>{try{if(typeof withCause27547==='function')withCause27547('step'/* 364: своя причина сводной семьи (было 'kids') */,rel,null,[P,{strain:e.ps}]);else rel(P,{strain:e.ps});}catch(err){}});
 }
 if(e.mood)s.mood=clamp363(fin363(s.mood,50)+e.mood,0,100);
}
function g363(k,P){return {n:k?.gender,m:P?.gender};}
function busyRe363(){return /(289|291|298|300|303|311|324|334|338|2781|339|342|361|363)$/;}
function busy363(){
 const re=busyRe363();
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
function heroHome363(){try{return typeof heroAt278!=='function'||heroAt278().at==='home';}catch(e){return true;}}
function freq363(){try{return typeof freq277==='function'?freq277('step363'):1;}catch(e){return 1;}}

// ---------- кто чей ----------
function partner363(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 return P&&P.alive!==false&&fin363(P.age)>=18?P:null;
}
function local363(x){return !!x&&x.country===s.country&&(!x.city18||x.city18===residenceCity());}
// Партнёр живёт с вами: вместе (cohabit) или супруг в вашем городе.
function cohab363(P){
 if(!P||!local363(P))return false;
 try{if(typeof livesWith75==='function')return !!livesWith75(P);}catch(e){}
 return !!P.cohabit;
}
function own363(k){try{return typeof ownChild53==='function'&&ownChild53(k);}catch(e){return false;}}
function parentOf363(k,P){
 if(!k||!P)return false;
 return k.parentId===P.id||(k.bio27?.parents||[]).includes(P.id)||(k.birth49?.parents||[]).includes(P.id);
}
// Ребёнок нынешнего партнёра (не ваш).
function isStep363(k,P=partner363()){
 return !!k&&!!P&&k.alive!==false&&k.id!=='player'&&k!==P&&!own363(k)&&!(k.bio27?.parents||[]).includes('player')&&parentOf363(k,P);
}
function stepKids363(P=partner363()){return P?(s.people||[]).filter(k=>isStep363(k,P)):[];}
function jailed363(p){try{return typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
// Живёт с вами: несовершеннолетний ребёнок партнёра, партнёр живёт с вами, ребёнок в вашем городе и не у второго
// родителя (step363.home 'x'), не у бабушки надолго (289), не под стражей.
function withUs363(k,P=partner363()){
 if(!isStep363(k,P)||!(fin363(k.age,99)<18)||!cohab363(P)||!local363(k))return false;
 if(k.step363?.home==='x')return false;
 try{if(typeof awayLong289==='function'&&awayLong289(k))return false;}catch(e){}
 return !jailed363(k);
}
function homeKids363(P=partner363()){return stepKids363(P).filter(k=>withUs363(k,P));}
function label363(p){try{return typeof kinLabel2757==='function'?kinLabel2757(p):String(p?.role||'');}catch(e){return String(p?.role||'');}}

// ---------- 1. Ребёнок партнёра от прошлых отношений ----------
function genOdds363(P){
 let p=0;for(const [a,v] of C363.gen.age)if(fin363(P.age)>=a)p=v;
 return p;
}
function makeKid363(P,i,age,gender,home){
 const t=t363(),key=P.id+'|'+i;
 return calm363('kid|'+key,()=>{
  const k=person('Родственник',age,gender,P.country);
  try{enrichPerson(k);}catch(e){}
  k.role='Родственник';k.age=age;k.gender=gender;k.alive=true;k.parentId=P.id;k.country=P.country;
  k.city18=P.city18||(P.country===s.country?residenceCity():(typeof cities!=='undefined'&&cities[P.country]?.[0])||null);
  k.birthYear=s.year-age;
  try{if(typeof childBirthIdentity166==='function')childBirthIdentity166(k,[P]);}catch(e){}
  const m=Math.floor(h363('born|'+key)*12)%12,S=C363.start;
  k.bio27={parents:[P.id],children:[],history:[],education:[],study:null,job:null,skill:30,ambition:Math.random(),
   educationWish:Math.random(),childrenWish:Math.random(),last:t,born:t-age*12-m,health:90};
  const r=(lo,hi,x)=>Math.round(lo+(hi-lo)*h363(x+'|'+key));
  const little=age<6?S.little:0;
  if(k.inner){k.inner.trust=r(...S.trust,'tr');k.inner.affection=r(...S.aff,'af')+little;k.inner.strain=Math.max(0,r(...S.strain,'st')-little);}
  k.bond=Math.round(fin363(k.inner?.affection,30)*.6+fin363(k.inner?.trust,30)*.4);k.lastBond=k.bond;
  k.step363={of:P.id,home,t};
  try{if(typeof assignPortrait33==='function')assignPortrait33(k);}catch(e){}
  s.people.push(k);
  for(const z of [s.events54?.known,s.generations58?.known])if(z)z[k.id]=true;
  return k;
 });
}
function gen363(P){
 const z=st363(),t=t363();
 if(z.chk[P.id]!=null)return;
 z.chk[P.id]=t;
 if(P.bio27||(s.people||[]).some(k=>k!==P&&parentOf363(k,P)))return;
 if(!(h363('gen|'+P.id)<genOdds363(P)))return;
 const G=C363.gen,n=1+(h363('gen2|'+P.id)<G.two?1:0),max=Math.min(G.kidMax,Math.floor(fin363(P.age)-G.parentMin));
 if(max<1)return;
 for(let i=0;i<n;i++){
  const age=max<1?1:1+Math.floor(h363('age|'+P.id+'|'+i)*max),gender=h363('sex|'+P.id+'|'+i)<.5?'f':'m';
  const home=age>=18?'adult':h363('home|'+P.id+'|'+i)<fin363(G.home[P.gender],.5)?'p':'x';
  const k=makeKid363(P,i,age,gender,home),T=T363.gen,gg=g363(k,P);
  const text=fill363(home==='adult'?T.adult:home==='p'?T.home:T.away,{N:k.name,A:yrs363(age)},gg);
  rec363('o',fill363(T.title,{N:k.name},gg),text);
 }
}
// Партнёр умер: его дети (заведённые здесь) уходят ко второму родителю — в другой город, роль «Знакомый» (не родня),
// отметка ex; кто жил с вами — запись и пункт «Остаться на связи». В продолжении 274 их в списке нет.
function orphan363(){
 const z=st363(),t=t363(),K=C363.keep,TG=T363.gone;
 for(const k of s.people||[]){
  const st=k?.step363;if(!st||k.alive===false||st.ex)continue;
  const P=(s.people||[]).find(p=>p.id===st.of);
  if(P&&P.alive!==false)continue;
  const lived=st.home==='p'&&z.w[k.id]!=null&&local363(k)&&fin363(k.age,99)<18;
  st.ex=st.of;st.end=t;st.gone=1;
  if(k.role==='Родственник')k.role='Знакомый';
  if(st.home==='p'&&fin363(k.age,99)<18){
   st.home='x';
   const list=(typeof cities!=='undefined'&&cities[k.country]||[]).filter(c0=>c0!==residenceCity());
   if(list.length)k.city18=list[Math.floor(h363('gone|'+k.id)*list.length)%list.length];
  }
  if(!lived)continue;
  const gg=g363(k,P),o={N:k.name,P:P?.name||''};
  rec363('a',fill363(TG.title,o,gg),fill363(TG.text,o,gg));
  if(fin363(k.age)>=K.minAge&&fin363(k.inner?.affection)>=K.minAff&&!z.kp.some(x=>x.id===k.id))z.kp.push({key:'k|'+k.id+'|'+t,id:k.id,pid:st.of,until:t+K.live,gone:1});
 }
}
// Ребёнок партнёра (заведённый здесь) живёт там же, где {его|её} родитель.
function sync363(){
 for(const k of s.people||[]){
  const st=k?.step363;if(!st||k.alive===false||st.home!=='p'||!(fin363(k.age,99)<18))continue;
  const P=(s.people||[]).find(p=>p.id===st.of);
  if(!P||P.alive===false)continue;
  const city=local363(P)?residenceCity():P.city18;
  if(k.country!==P.country)k.country=P.country;
  if(city&&k.city18!==city)k.city18=city;
 }
}
// Приёмный ребёнок: bio27.born ставит familyState27 в месяц, когда ребёнок появился, — день рождения 361 приходил
// каждый год в месяц усыновления. Новым приёмным детям месяц рождения — по зерну (возраст тот же).
function adopted363(k){return !!k&&(k.adopted49||k.bio27?.adopted||k.birth49?.method==='adoption');}
function adoptFix363(z){
 for(const k of s.people||[]){
  if(!k||k.alive===false||z.ad[k.id]||!own363(k)||!adopted363(k)||!Number.isFinite(k.bio27?.born))continue;
  z.ad[k.id]=1;
  if(fin363(k.age)<1)continue;
  k.bio27.born-=Math.floor(h363('ad|'+k.id)*12)%12;
 }
}

// ---------- 2. Деньги: платит партнёр (301) ----------
// Секция ребёнка партнёра — тоже его расход (доля годовых расходов, как взнос кружка).
function clubFee363(P){
 let n=0;
 for(const k of homeKids363(P)){
  const cl=k.step363?.club,cfg=cl&&typeof clubsCatalog19==='object'?clubsCatalog19[cl.type]:null;
  if(cfg&&fin363(k.age)<=fin363(cfg.maxAge,17))n+=cost363()*fin363(cfg.fee);
 }
 return n;
}
function kidsDue363(P){
 if(!on363()||!P||P!==partner363()||!cohab363(P))return 0;
 let k=0;try{k=typeof kidsCost301==='function'?fin363(kidsCost301(P)):0;}catch(e){k=0;}
 return k+clubFee363(P);
}
// Доля дохода партнёра для пола 301 (социальная помощь): как family54 partnerIncome54 — работа agency55 или занятие.
if(typeof ratio301==='function'){
 const R=ratio301;
 ratio301=function(p,...a){
  const r=R.call(this,p,...a);
  try{
   if(r||!on363()||!p||p.bio27||p.finance17||p!==partner363())return r;
   if(p.agency55?.job)return fin363(p.agency55.job.incomeRatio,.8);
   if(p.aging58?.retired)return fin363(p.aging58.pensionRatio);
   return p.occupation&&!/поиск|не работа|учится|пенсия/i.test(p.occupation)?.8:0;
  }catch(e){return r;}
 };
}
if(B363.payers301)payers301=function(X,...a){
 const out=B363.payers301.call(this,X,...a);
 try{
  if(!on363()||!X||(Array.isArray(out)&&out.length))return out;
  const P=partner363();
  if(!P||!isStep363(X,P)||P.bio27||!(fin363(X.age,99)<18)||jailed363(P)||X.step363?.home==='x')return out;
  if(typeof together301==='function'&&!together301(P,X))return out;
  const L=[P];L.n=1;L.all=[P];return L;
 }catch(e){console.error(e);return out;}
};
if(B363.partnerDue308)partnerDue308=function(p,deal,...a){
 const v=B363.partnerDue308.call(this,p,deal,...a);
 try{const k=kidsDue363(p);return k>0?fin363(v)+k:v;}catch(e){return v;}
};
if(B363.partnerIncome54)partnerIncome54=function(p,deal,...a){
 const before=deal?.lastIncome;
 const out=B363.partnerIncome54.call(this,p,deal,...a);
 try{
  if(deal&&p&&deal.lastIncome===t363()&&before!==t363()){
   const k=kidsDue363(p);
   if(k>0)p.privateCash=Math.max(0,fin363(p.privateCash)-k);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 3. День рождения 361 и «Люди» ----------
if(B363.kids361)kids361=function(...a){
 const list=B363.kids361.apply(this,a);
 try{
  if(!on363()||!Array.isArray(list))return list;
  const add=homeKids363().filter(k=>!list.includes(k)&&Number.isFinite(k.age));
  return add.length?[...list,...add]:list;
 }catch(e){console.error(e);return list;}
};
if(B363.familyRelationGroups166)familyRelationGroups166=function(...a){
 const gs=B363.familyRelationGroups166.apply(this,a);
 try{
  if(!lab363()||!s||!Array.isArray(gs))return gs;
  const P=partner363(),ids=new Set([...stepKids363(P).map(k=>k.id),...(s.people||[]).filter(k=>k.step363?.ex&&k.step363.keep).map(k=>k.id)]);
  if(!ids.size)return gs;
  const moved=[];
  const out=gs.map(g=>{const keep=[];for(const p of g.list||[])(ids.has(p.id)&&g.id!=='descendants'?moved:keep).push(p);return {...g,list:keep};});
  const d=out.find(g=>g.id==='descendants');
  if(d)d.list=[...d.list,...moved.filter(p=>!d.list.includes(p))];
  return out;
 }catch(e){console.error(e);return gs;}
};
if(B363.kinLabel2757)kinLabel2757=function(p,...a){
 const L=B363.kinLabel2757.call(this,p,...a);
 try{
  if(lab363()&&p?.step363?.ex&&!isStep363(p))return T363.label.ex[p.gender==='f'?1:0];
 }catch(e){}
 return L;
};
// Бывшая падчерица или пасынок — не родня: не помогают с уходом за родителями (aging58), relative2757 ложно (роль
// «Знакомый» — kinTree27590 тоже).
if(typeof relative2757==='function'){const R=relative2757;relative2757=function(p,...a){if(p?.step363?.ex&&lab363())return false;return R.call(this,p,...a);};}
if(typeof elderHelpers58==='function'){const E=elderHelpers58;elderHelpers58=function(...a){const l=E.apply(this,a);try{return lab363()&&Array.isArray(l)?l.filter(q=>!q?.step363?.ex):l;}catch(e){return l;}};}
// «Забыли» 361 у ребёнка партнёра: праздник был — у родителя; свой текст (имя и род партнёра подставлены заранее).
if(typeof kidHurt361==='function'){
 const H=kidHurt361;
 kidHurt361=function(e,...a){
  const p=e?.p,P=partner363();
  if(!on363()||!p||!isStep363(p,P)||typeof T361!=='object')return H.call(this,e,...a);
  const T=T361.kid,keep=[T.missText,T.missTextFar],f=x=>String(x).replace(/\{P\}/g,P.name).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,m,w)=>P.gender==='f'?w:m);
  T.missText=T363.miss.map(f);T.missTextFar=T363.miss.map(f);
  try{return H.call(this,e,...a);}finally{[T.missText,T.missTextFar]=keep;}
 };
}
// Бывшая падчерица или пасынок — не романтический кандидат.
if(B363.compatible)compatible=function(p,...a){if(p?.step363&&lab363())return false;return B363.compatible.call(this,p,...a);};
if(B363.romanceEligible18)romanceEligible18=function(p,...a){if(p?.step363&&lab363())return false;return B363.romanceEligible18.call(this,p,...a);};

// ---------- 4. Сцены отчима и мачехи ----------
function since363(k){const w=rd363()?.w?.[k.id];return Number.isFinite(w)?t363()-w:-1;}
function scOf363(k){const z=st363();return z.sc[k.id]??={};}
function sceneFor363(k,P){
 const S=C363.scene,a=fin363(k.age),sc=rd363()?.sc?.[k.id]||{},n=since363(k),T=t363();
 const inA=r=>a>=r[0]&&a<=r[1];
 const list=[];
 if(n>=S.after&&n<=S.no.within&&inA(S.no.age)&&sc.no==null)list.push(['no',S.no.p]);
 if(n>=S.trip.after&&n<=S.trip.within&&inA(S.trip.age)&&sc.trip==null&&fin363(s.cash)>=trip363Price()*2)list.push(['trip',S.trip.p]);
 if(n>=S.school.after&&inA(S.school.age)&&sc.school==null)list.push(['school',S.school.p]);
 if(n>=S.name.after&&inA(S.name.age)&&sc.name==null&&fin363(k.inner?.trust)>=S.name.trust)list.push(['name',S.name.p]);
 if(n>=S.rule.after&&inA(S.rule.age)&&(sc.rule==null||T-sc.rule>=S.rule.again)&&(fin363(k.inner?.strain)>=S.rule.strain||a>=13))list.push(['rule',S.rule.p]);
 const f=freq363();
 for(const [kind,p] of list)if(h363('sc|'+kind+'|'+k.id+'|'+T)<p*f)return kind;
 return null;
}
function trip363Price(){return nice363(cost363()*C363.scene.trip.price);}
// Шансы — чистые функции: то же число на кнопке и в исходе.
function odds363(kind,opt,k,P){
 const tr=fin363(k?.inner?.trust,40),af=fin363(k?.inner?.affection,40),sr=fin363(k?.inner?.strain,10),a=fin363(k?.age);
 const pt=fin363(P?.inner?.trust,60),ps=fin363(P?.inner?.strain,10);
 let x=.5;
 if(kind==='no'){
  if(opt==='calm')x=.35+(af-40)/150-(a>=12?.1:0);
  else if(opt==='talk')x=.3+(tr-40)/120-sr/200+(a>=10?.05:0);
  else x=.45+(pt-50)/150-ps/200;
 }else if(kind==='trip')x=.55+(af-40)/200-(a>=13?.15:0)-sr/300;
 else if(kind==='school')x=(a<12?.7:.45)+(tr-40)/200-sr/300;
 else if(kind==='name')x=opt==='free'?.1+(af-50)/100:.25+(af-40)/100;
 else if(kind==='rule')x=opt==='push'?.35+(pt-50)/150-ps/200:.5+(pt-50)/200-(sr-20)/250;
 return clamp363(x,.05,.92);
}
function pct363(x){return Math.round(x*100);}
function queueScene363(k,P,kind){
 const T=t363();
 s.pending.push({type:'step363',k:kind,n:k.id,pid:P.id,t:T});
}
function shown363(q){const z=st363();z.last=t363();scOf363({id:q.n})[q.k]=t363();}
function skip363(q){
 if(s.pending[0]===q)s.pending.shift();
 try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done363(q,fn){return ()=>{if(s.pending[0]===q)s.pending.shift();try{fn?.();}catch(e){console.error(e);}try{save();}catch(e){}try{render();}catch(e){}};}
function sceneValid363(q){
 if(!s||s.dead||!on363()||q?.type!=='step363')return false;
 const P=partner363(),k=(s.people||[]).find(p=>p.id===q.n);
 return !!P&&P.id===q.pid&&!!k&&withUs363(k,P);
}
function openWin363(q){
 if(!sceneValid363(q))return skip363(q);
 const P=partner363(),k=(s.people||[]).find(p=>p.id===q.n),S=T363.sc[q.k],F=C363.fx[q.k],gg=g363(k,P);
 if(!S||!F)return skip363(q);
 const key=q.k+'|'+q.n+'|'+q.t,o={N:k.name,P:P.name},f=x=>fill363(x,o,gg);
 const roll=opt=>h363('roll|'+key+'|'+opt);
 const text=f(pickV363(S.text,'txt|'+key));
 const rec=(t,tt)=>rec363('a',f(tt||S.rec),f(t));
 const bet=(opt,hintT,ok,no,go)=>{const x=odds363(q.k,opt,k,P);return {label:f(S[opt]),hint:fill363(S[hintT],{...o,X:pct363(x)},gg),noTry351:true,
  fn:done363(q,()=>{const yes=roll(opt)<x;if(go)go(yes);fx363(k,P,yes?F[opt].ok:F[opt].no,key+'|'+opt);rec(yes?ok:no);})};};
 let opts=[];
 if(q.k==='no')opts=[bet('calm','calmHint',S.calmOk,S.calmNo),bet('talk','talkHint',S.talkOk,S.talkNo),bet('pair','pairHint',S.pairOk,S.pairNo)];
 else if(q.k==='trip'){
  const v=trip363Price(),x=odds363('trip','go',k,P);
  opts=[{label:fill363(S.go,{...o,S:money363(v)},gg),hint:fill363(S.goHint,{...o,X:pct363(x)},gg),noTry351:true,disabled:!(fin363(s.cash)>=v),why:fin363(s.cash)>=v?undefined:T363.req.why.money,
   fn:done363(q,()=>{if(!spend231(v,'Выходные втроём'))return;const yes=roll('go')<x;fx363(k,P,yes?F.go.ok:F.go.no,key+'|go');if(yes)mem363(k,f(T363.mem.trip));rec(yes?S.ok:S.no);})},
   {label:f(S.two),hint:f(S.twoHint),fn:done363(q,()=>fx363(null,P,F.two,key+'|two'))},
   {label:S.later,fn:done363(q,()=>{delete scOf363(k).trip;})}];
 }
 else if(q.k==='school'){
  const x=odds363('school','go',k,P);
  opts=[{label:f(S.go),hint:fill363(S.goHint,{...o,X:pct363(x)},gg),noTry351:true,fn:done363(q,()=>{const yes=roll('go')<x;fx363(k,P,yes?F.go.ok:F.go.no,key+'|go');rec(yes?S.ok:S.no);})},
   {label:f(S.two),hint:f(S.twoHint),fn:done363(q,()=>fx363(k,P,F.two,key+'|two'))},
   {label:f(S.skip),hint:f(S.skipHint),fn:done363(q,()=>{fx363(k,P,F.skip,key+'|skip');rec(S.skipRec);})}];
 }
 else if(q.k==='name'){
  const call=(how)=>{(k.step363??={of:P.id,home:'p',t:t363()}).call=how;mem363(k,fill363(how==='par'?T363.mem.par:T363.mem.name,o,gg));rec(how==='par'?S.okPar:S.okName,how==='par'?S.recPar:S.recName);};
  const xf=odds363('name','free',k,P),xp=odds363('name','par',k,P);
  opts=[{label:S.free,hint:f(S.freeHint),noTry351:true,fn:done363(q,()=>{fx363(k,P,F.free,key+'|free');call(roll('free')<xf?'par':'name');})},
   {label:S.name,hint:S.nameHint,fn:done363(q,()=>{fx363(k,P,F.name,key+'|name');call('name');})},
   {label:fill363(S.par,o,gg),hint:fill363(S.parHint,{...o,X:pct363(xp)},gg),noTry351:true,fn:done363(q,()=>{const yes=roll('par')<xp;fx363(k,P,yes?F.par.ok:F.par.no,key+'|par');if(yes)call('par');else rec(S.no,S.recNo);})}];
 }
 else if(q.k==='rule'){
  opts=[{label:f(S.give),hint:S.giveHint,fn:done363(q,()=>{fx363(k,P,F.give,key+'|give');rec(S.giveRec);})},
   bet('push','pushHint',S.pushOk,S.pushNo),bet('deal','dealHint',S.dealOk,S.dealNo)];
 }
 shown363(q);
 const main=opts.filter(x=>!x.disabled).slice(0,2).map(x=>x.label);
 const spec={kind:'step363',area:'Семья',build:()=>({rows:[{label:label363(k),value:k.name+', '+yrs363(fin363(k.age))}],need:[],more:[],main,foot:opts.map(x=>x.label).filter(l=>!main.includes(l))})};
 if(typeof nextCard273!=='undefined')nextCard273=spec;
 try{return show(f(S.title),text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 5. Просьбы ребёнка партнёра ----------
function reqKinds363(k){
 const K=C363.req.kinds,a=fin363(k.age),out=[];
 for(const [kind,min] of Object.entries(K))if(a>=min)out.push(kind);
 return out;
}
function clubType363(k,key){
 if(typeof clubsCatalog19!=='object')return null;
 const list=Object.keys(clubsCatalog19).filter(x=>{const c0=clubsCatalog19[x];return c0&&fin363(c0.minAge,18)<=fin363(k.age)&&fin363(k.age)<=fin363(c0.maxAge,120)&&fin363(c0.minAge,18)<18&&x!==k.step363?.club?.type;}).sort();
 return list.length?list[Math.floor(h363('club|'+key)*list.length)%list.length]:null;
}
function campShift363(){
 try{return typeof upcoming307==='function'?(upcoming307(s.country)||[]).find(sh=>sh.fmt==='stay')||null:null;}catch(e){return null;}
}
function petWord363(kind,acc=true){try{return acc?pets291T.kindAcc[kind]:pets291T.kindNom[kind];}catch(e){return kind==='dog'?'собаку':'кошку';}}
function reqMake363(k,P,t){
 const kinds=reqKinds363(k);if(!kinds.length)return null;
 const key=k.id+'|'+t,kind=kinds[Math.floor(h363('rk|'+key)*kinds.length)%kinds.length];
 const r={key:'r|'+k.id+'|'+t,id:k.id,pid:P.id,kind,t,until:t+C363.req.live};
 if(kind==='club'){r.club=clubType363(k,key);if(!r.club)return null;}
 if(kind==='camp'){const sh=campShift363();if(!sh)return null;r.sh={id:sh.id,name:sh.name,t:sh.t};r.price=typeof price307==='function'?fin363(price307(sh)):0;if(!(r.price>0))return null;}
 if(kind==='pet'){r.pk=h363('pk|'+key)<.55?'dog':'cat';r.price=nice363(cost363()*fin363(typeof petKinds==='object'?petKinds[r.pk]?.adopt:.012,.012));}
 return r;
}
function reqP363(r){return (s.people||[]).find(p=>p.id===r.pid)||null;}
function reqK363(r){return (s.people||[]).find(p=>p.id===r.id)||null;}
function reqWhy363(r,P){
 if(r.kind!=='pet')return '';
 try{if(typeof petCapReason46==='function'){const w=petCapReason46(r.pk);if(w)return T363.req.why.cap;}}catch(e){}
 return '';
}
function reqOdds363(r,P,sup){
 const R=C363.req;
 let x=fin363(R.base[r.kind],.5);
 if(r.kind==='pet'){let v='silent';try{if(typeof petView291==='function')v=petView291(P,r.pk)||'silent';}catch(e){}x=fin363(R.pet[v],.5);if(v==='forbid')return 0;}
 if(r.price>0&&!(fin363(P?.privateCash)>=r.price))return 0;
 if(reqWhy363(r,P))return 0;
 if(sup)x+=R.sup;
 return clamp363(x,0,.95);
}
function reqVars363(r,k,P){
 const o={N:k.name,P:P?.name||''};
 if(r.kind==='club'){o.C=String(clubsCatalog19?.[r.club]?.name||'').toLowerCase();o.S=money363(nice363(cost363()*fin363(clubsCatalog19?.[r.club]?.fee)));}
 if(r.kind==='camp'){o.K=r.sh?.name||'';o.M=typeof month273==='function'&&typeof monthIn273!=='undefined'?'в '+month273(r.sh?.t,monthIn273):'';o.S=money363(r.price);}
 if(r.kind==='pet'){o.Y=petWord363(r.pk);o.S=money363(r.price);}
 return o;
}
function reqLive363(){
 const z=rd363(),r=z?.ro;if(!r||!on363())return null;
 const P=reqP363(r),k=reqK363(r);
 if(!P||P!==partner363()||!k||!withUs363(k,P))return null;
 return r;
}
// Исход просьбы. how: yes — платит партнёр, hero — платите вы, no — партнёр против, talked — вы отговорили.
function reqApply363(r,how,alone=false){
 const z=st363(),P=reqP363(r),k=reqK363(r);if(!P||!k)return;
 const R=C363.req,TR=T363.req,gg=g363(k,P),o=reqVars363(r,k,P),key=r.key;
 z.ro=null;z.rq[r.id]={next:t363()+R.gap[0]+Math.floor(h363('gap|'+key)*(R.gap[1]-R.gap[0]+1)),n:fin363(z.rq[r.id]?.n)+1};
 let text='';
 if(how==='yes'||how==='hero'){
  if(how==='yes'&&r.price>0)P.privateCash=Math.max(0,fin363(P.privateCash)-r.price);
  if(r.kind==='club')(k.step363??={of:P.id,home:'p',t:t363()}).club={type:r.club,t:t363()};
  if(r.kind==='pet'){
   let pet=null;try{if(typeof makePet291==='function')pet=makePet291({key:'363|'+key,kind:r.pk,owner:P.id,keeper:P.id,payer:P.id,source:'shelter',months:Math.round(6+h363('pm|'+key)*30)});}catch(e){console.error(e);}
   if(pet){pet.step363=k.id;o.Q=pet.name;}
   else o.Q=petWord363(r.pk,false);
  }
  fx363(k,how==='hero'?null:P,how==='hero'?R.fx.hero:R.fx.yes,key+'|'+how);
  text=fill363(how==='hero'?TR.hero[r.kind]:TR.yes[r.kind],o,gg);
 }else if(how==='no'){fx363(k,null,R.fx.no,key+'|no');text=fill363(TR.noRec,o,gg);}
 else{fx363(k,P,R.fx.talked,key+'|talked');text=fill363(TR.talked,o,gg);}
 if(alone)text=fill363(TR.alone,o,gg)+' '+text;
 rec363('a',fill363(TR.item,o,gg),text);
}
function reqMenu363(id){
 const r=reqLive363();if(!r||r.key!==id)return;
 const P=reqP363(r),k=reqK363(r),TR=T363.req,gg=g363(k,P),o=reqVars363(r,k,P);
 const roll=opt=>h363('rq|'+r.key+'|'+opt);
 const x1=reqOdds363(r,P,true),x0=reqOdds363(r,P,false),why=reqWhy363(r,P);
 const decide=(opt,x)=>()=>{if(!reqLive363())return;reqApply363(r,roll(opt)<x?'yes':'no');try{save();}catch(e){}try{render();}catch(e){}};
 const opts=[
  {label:TR.sup,hint:fill363(TR.supHint,{...o,X:pct363(x1)},gg),noTry351:true,fn:decide('sup',x1)},
  {label:fill363(TR.leave,o,gg),hint:fill363(TR.leaveHint,{...o,X:pct363(x0)},gg),noTry351:true,fn:decide('leave',x0)}
 ];
 if(r.kind!=='club'){
  const ok=fin363(s.cash)>=r.price&&!why;
  opts.push({label:fill363(TR.pay,o,gg),hint:fill363(TR.payHint,o,gg),disabled:!ok,why:ok?undefined:(why||TR.why.money),
   fn:()=>{if(!reqLive363()||!spend231(r.price,'Просьба ребёнка'))return;reqApply363(r,'hero');try{save();}catch(e){}try{render();}catch(e){}}});
 }
 opts.push({label:TR.no,hint:fill363(TR.noHint,o,gg),fn:()=>{if(!reqLive363())return;reqApply363(r,'talked');try{save();}catch(e){}try{render();}catch(e){}}});
 opts.push({label:TR.later,fn:()=>{}});
 const main=opts.filter(x=>!x.disabled).slice(0,2).map(x=>x.label);
 const spec={kind:'step363',area:'Семья',build:()=>({rows:[{label:label363(k),value:k.name+', '+yrs363(fin363(k.age))}],need:[],more:[],main,foot:opts.map(x=>x.label).filter(l=>!main.includes(l))})};
 if(typeof nextCard273!=='undefined')nextCard273=spec;
 try{return show(fill363(TR.title,o,gg),fill363(TR.text[r.kind],o,gg),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function reqMonth363(P,t){
 const z=st363(),R=C363.req;
 if(z.ro){
  const r=z.ro,k=reqK363(r);
  if(!k||!P||r.pid!==P.id||!withUs363(k,P)){z.ro=null;return;}
  // Без ответа партнёр без вас не соглашается: «нет» без денег — прогноз ничего не ждёт (правило 275.93).
  if(t>r.until)reqApply363(r,'no',true);
  return;
 }
 const f=freq363();
 for(const k of homeKids363(P)){
  if(fin363(k.age)<R.minAge)continue;
  const q=z.rq[k.id];
  if(q&&t<q.next)continue;
  if(!(h363('rq|'+k.id+'|'+t)<R.p*f))continue;
  const r=reqMake363(k,P,t);if(!r)continue;
  z.ro=r;return;
 }
}

// ---------- 6. Расставание ----------
if(B363.endPair27579)endPair27579=function(P,...a){
 let kids=[];
 try{if(on363()&&P)kids=(s.people||[]).filter(k=>isStep363(k,P));}catch(e){kids=[];}
 const out=B363.endPair27579.call(this,P,...a);
 try{
  if(kids.length&&partner363()!==P){
   const z=st363(),t=t363(),K=C363.keep;
   for(const k of kids){
    const st=k.step363??={of:P.id,home:'p',t};
    if(st.ex===P.id)continue;
    st.ex=P.id;st.end=t;if(st.home!=='x'&&st.home!=='adult')st.home=fin363(k.age,99)<18?'p':'adult';
    if(k.role==='Родственник')k.role='Знакомый';
    if(fin363(k.age)>=K.minAge&&fin363(k.inner?.affection)>=K.minAff&&!z.kp.some(x=>x.id===k.id))z.kp.push({key:'k|'+k.id+'|'+t,id:k.id,pid:P.id,until:t+K.live});
   }
  }
 }catch(e){console.error(e);}
 return out;
};
function keepLive363(){const z=rd363();if(!z||!on363())return [];return (z.kp||[]).filter(x=>x.until>=t363()&&(s.people||[]).some(p=>p.id===x.id&&p.alive!==false));}
function keepMenu363(id){
 const x=keepLive363().find(e=>e.key===id);if(!x)return;
 const k=(s.people||[]).find(p=>p.id===x.id),P=(s.people||[]).find(p=>p.id===x.pid),K=T363.keep,gg=g363(k,P),o={N:k.name,P:P?.name||''};
 const end=(keep)=>()=>{
  const z=st363();z.kp=z.kp.filter(e=>e!==x);
  if(keep){k.step363.keep=1;try{if(typeof touchContact27527==='function')touchContact27527(k,true);}catch(e){}mem363(k,K.mem);
   calm363('keep|'+k.id,()=>{try{rel(k,{trust:2,affection:2});}catch(e){}});}
  rec363('a',fill363(keep?K.recKeep:K.recBye,o,gg),fill363(keep?K.keepText:K.byeText,o,gg));
  try{save();}catch(e){}try{render();}catch(e){}
 };
 const opts=[{label:K.keep,hint:K.keepHint,fn:end(true)},{label:K.bye,hint:fill363(K.byeHint,o,gg),fn:end(false)}];
 const spec={kind:'step363',area:'Семья',build:()=>({rows:[{label:label363(k),value:k.name+', '+yrs363(fin363(k.age))}],need:[],more:[],main:opts.map(x=>x.label),foot:[]})};
 if(typeof nextCard273!=='undefined')nextCard273=spec;
 try{return show(fill363(K.title,o,gg),fill363(x.gone?T363.gone.keepText:fin363(k.age,99)<18?K.text:K.textAdult,o,gg),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- «Ожидают ответа» ----------
function items363(){
 if(!s||s.dead||!on363()||!rd363())return [];
 const out=[],z=rd363();
 const r=reqLive363();
 if(r){const k=reqK363(r),P=reqP363(r),gg=g363(k,P),o=reqVars363(r,k,P);
  out.push({ref:{kind:'st363',id:r.key},q:{person:k.id,kind:'st363',status:'offered'},title:fill363(T363.req.item,o,gg),note:fill363(T363.req.note[r.kind],o,gg),expires:r.until+1});}
 for(const x of keepLive363()){const k=(s.people||[]).find(p=>p.id===x.id);
  out.push({ref:{kind:'st363',id:x.key},q:{person:k.id,kind:'st363',status:'offered'},title:fill363(T363.keep.item,{N:k.name},g363(k,null)),note:T363.keep.note,expires:x.until+1});}
 return out.filter(it=>!(typeof snoozed270==='function'&&snoozed270(it.ref,it.q)));
}
if(B363.decisionItems24)decisionItems24=function(...a){
 const list=B363.decisionItems24.apply(this,a);
 try{
  const add=items363();
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
if(B363.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='st363'?{person:items363().find(i=>i.ref.id===ref.id)?.q.person??'player',kind:'st363',status:'offered'}:B363.decisionRecord24.call(this,ref,...a);};
if(B363.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='st363'?items363().some(i=>i.ref.id===ref.id):B363.decisionActive24.call(this,ref,...a);};
if(B363.openDecision24)openDecision24=function(kind,id,...a){
 if(kind!=='st363')return B363.openDecision24.call(this,kind,id,...a);
 return String(id).startsWith('r|')?reqMenu363(id):keepMenu363(id);
};
if(B363.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='st363'?(decisionActive24(ref)?'snooze':null):B363.dismissKind59.call(this,ref,...a);};
if(B363.topic270)topic270=function(ref,q,...a){return ref?.kind==='st363'?'st363:'+String(ref.id).split('|').slice(0,2).join('|'):B363.topic270.call(this,ref,q,...a);};

// ---------- 7. Месяц ----------
function month363(){
 if(!on363()||fin363(s.age)<18&&!s.step363)return;
 const first=!s.step363,z=st363(),t=t363(),P=partner363();
 if(first){
  for(const p of s.people||[])if(p.role==='Партнер'||p.married)z.chk[p.id]=t;
  for(const k of stepKids363(P))if(withUs363(k,P))z.w[k.id]=t-999;
  for(const k of s.people||[])if(own363(k)&&adopted363(k))z.ad[k.id]=1;
  return;
 }
 z.mt=t;
 adoptFix363(z);
 if(P&&fin363(s.age)>=18)gen363(P);
 orphan363();
 sync363();
 if(!P)return;
 for(const k of homeKids363(P))if(z.w[k.id]==null)z.w[k.id]=t;
 reqMonth363(P,t);
 // Долгое напряжение с ребёнком давит и на пару (причина «дети» 275.47).
 const PR=C363.press;
 z.prN=(z.prN||[]).filter(x=>t-x<12);
 if(t-fin363(z.pr,-99)>=PR.every&&z.prN.length<PR.cap&&homeKids363(P).some(k=>fin363(k.inner?.strain)>=PR.strain)){
  z.pr=t;z.prN.push(t);fx363(null,P,{ps:PR.d},'press|'+t);
 }
 if(busy363()||!heroHome363()||t-fin363(z.last,-99)<C363.scene.gap)return;
 for(const k of homeKids363(P)){
  const kind=sceneFor363(k,P);
  if(kind){queueScene363(k,P,kind);z.last=t;break;}
 }
}
if(B363.autonomousMonth)autonomousMonth=function(...a){
 const out=B363.autonomousMonth.apply(this,a);
 try{month363();}catch(e){console.error(e);}
 return out;
};

// ---------- 8. Продолжение 274 ----------
// Падчерица или пасынок умершего — ребёнок его партнёра (или вдовы, вдовца): по древу.
function stepCands363(){
 const g=kinGraph274(s),q=typeof continueEstate274==='function'?continueEstate274():null,out=[];
 for(const p of s.people||[]){
  if(!p.alive||p.step363?.ex)continue;
  const rel=kinRelation274(g,'player',p.id);
  if(rel?.kind!=='spouseKin'||!['Падчерица','Пасынок'].includes(rel.label))continue;
  const custody=typeof custodyActive145==='function'&&custodyActive145(p)&&p.custody145?.life;
  const city=[p.city18||(typeof cities!=='undefined'?cities[p.country]?.[0]:''),countries[p.country]?.name].filter(Boolean).join(', ');
  const minor=p.age<18&&typeof minorHome274==='function'?minorHome274(s,g,p):null;
  out.push({id:p.id,p,rel,label:rel.label,age:p.age,city,inheritance:inheritanceNote274(q,p.id),care:typeof careNote274==='function'?careNote274(p):'',minor,
   work:typeof workNote274==='function'?workNote274(p):'',disabled:custody?'Пожизненный срок: продолжить за этого человека нельзя':'',order:2.7,step363:true});
 }
 return out;
}
if(B363.continueCandidatesFresh274)continueCandidatesFresh274=function(...a){
 const out=B363.continueCandidatesFresh274.apply(this,a);
 try{
  if(!lab363()||!Array.isArray(out))return out;
  const have=new Set(out.map(c=>c.id)),add=stepCands363().filter(c=>!have.has(c.id));
  if(add.length){out.push(...add);out.sort((a,b)=>a.order-b.order||b.age-a.age);}
 }catch(e){console.error(e);}
 return out;
};
if(B363.transformLife274)transformLife274=function(F,O,...rest){
 const out=B363.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O){delete F.step363;for(const p of F.people||[])if(p&&p.step363)delete p.step363;}}catch(e){console.error(e);}
 return out;
};
// Отмена дела «Выходные втроём» — без возврата: деньги потрачены в момент решения (как подарок 361).
