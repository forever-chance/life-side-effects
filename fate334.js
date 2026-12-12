'use strict';
// Сборка 334 «Удары судьбы и арки» (ROADMAP «Против фарма: риск и удары судьбы»). Данные — fate334-data.js, окна очереди
// открывает fate334-win.js (до gate277b.js).
//
//  • Учёт крупных ударов — одна чистая majors334(S) по тому, что игра хранит: диагноз 281 (s.ill281), тяжёлая травма 315
//    (s.injury315.hist, тяжесть 3), тяжёлое бедствие 331 (s.country331.hist, тяжесть 2), сокращение и уход с работы не по
//    своей воле (experience.employment: type 'redundancy', reason illness284 / injury315), закрытие дела по сроку 312
//    (closedBiz how 'forced'), долгий удар по делу 312 (b.shock312 видов bizHeavy), ушёл партнёр (pair27579.how —
//    partner / initiative / jealous / leave), смерть партнёра или своего ребёнка (died54), и свой журнал s.fate334.own.
//  • Потолок — не больше двух крупных за скользящие десять лет (cap). Его соблюдают свои удары, удача (отдельный счёт)
//    и, обёрткой шанса, бедствия 331 (disChance331) и удары по делу 312 (shockChance312): бросок h2752 тот же, при полном
//    потолке шанс 0. Болезнь 281, травмы 315, сокращения и смерть не трогаются (калибровка смертности и прежние шансы).
//  • Свой шанс в год: база жизни (3–6% по зерну) × состояние (×0,5…×2: привычки, опасная работа, район, выгорание,
//    усталость, возраст, денег меньше месяца, черты 'death.external') × «добор» (чужие удары за окно уже набрали базу —
//    остаётся доля fill) × «давно ничего» (с 10 лет без удара — до ×2 к 20 годам и не ниже 25% в год) × «Удары судьбы · пониже» (fate277).
//    Не в первые полгода после снимка, не чаще раза в два года, не пока идёт арка или ждёт окно.
//  • Свои удары первой пачки: тяжёлая болезнь родителя (parentHealth143 + прежнее уведомление parentHealthNews143),
//    банкротство работодателя (сокращение прежним путём — запись с отметкой bankrupt334: поиск 305, пособие 283 сами),
//    мошенники (деньги уходят сразу; окно — заявить в банк, шанс = исход), иск (окно: договориться / судиться с юристом,
//    рассрочка — счёт bill32 с графиком, его ведут «Долги» и прогноз), несчастный случай (перелом: s.illness, больничный 284).
//    Болезнь ребёнка — нет: детские болезни 55 лёгкие и сами останавливают время. Партнёр уходит при хороших
//    отношениях — нет (решение 334).
//  • Подготовка смягчает тяжесть, а не вероятность: запас в месяцах расходов, страховка (284 для здоровья, 331 для дома и
//    денег), близкие рядом (доверие от 55, ваш город), второй навык (реестр 318) — тяжесть m от 1 до 0,4: потеря денег,
//    иск, удар по здоровью и настроению меньше, арка короче. В записи и первом окне арки — «Помогло: …».
//  • Арка: крупный удар (свой или прежний, не старше трёх месяцев) открывает арку на 6–24 месяца (по тяжести), 2–4 шага —
//    окна через шлюз (класс «ответ», не heavyNow277): попросить помощи у близкого (число на кнопке = исход, h2752;
//    деньги — из его кошелька, время — рядом), шаг в прежнюю механику (вакансии и поиск 299, психолог 281.1, переезд к
//    родителям, «Жить скромнее» 282, встречи с родителем) или «Справиться самим». Близкие в городе приходят и сами.
//    Конец — запись «Тот год, когда …»: кто помог — тепло и отметка (p.stood334), близкий в городе, который так и не
//    появился, — немного напряжения и строка памяти; партнёр, с которым это пережили, — ближе. Факт для финала 309.
//  • Удача: около 1,5% в год, не чаще двух раз за десять лет и раз в три года — наследство от дальней родни (окно,
//    сумма на кнопке = на счёт), случайная встреча (новый знакомый), счастливый билет.
// Случайные числа игры не тратятся (h2752; новые люди и rel — под calm334), отрисовка и окна не пишут. Старое
// сохранение и новая жизнь — первый месяц только снимок (прошлые удары считаются, арок задним числом нет); продолжение
// 274 — заново. Под navigator.webdriver без window.__fate334On система выключена целиком (тесты прежних сборок).

const B334={autonomousMonth,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 facts309:typeof facts309==='function'?facts309:null,
 disPlan331:typeof disPlan331==='function'?disPlan331:null,
 shockKinds312:typeof shockKinds312==='function'?shockKinds312:null,
 startShock312:typeof startShock312==='function'?startShock312:null,
 lines27514:typeof lines27514==='function'?lines27514:null,
 mustFree277:typeof mustFree277==='function'?mustFree277:null};
const C334=fate334Cfg,T334=fate334T;

// ---------- Общее ----------
function fin334(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function clamp334(x,a,b){return Math.max(a,Math.min(b,x));}
function t334(S=s){return fin334(S?.clock?.ticks);}
function wd334(){try{return !!navigator.webdriver;}catch(e){return false;}}
// Включено ли: под webdriver — только если тест попросил (window.__fate334On).
function on334(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(wd334())return !!window.__fate334On;}catch(e){return false;}
 return true;
}
function h334(k){return typeof h2752==='function'?h2752('334|'+k):.5;}
function lerp334(a,x){return a[0]+(a[1]-a[0])*x;}
function calm334(key,fn){
 const keep=Math.random;let a=(Math.floor(h334('calm|'+key)*4294967296)^0x334)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function mood334(d){if(!Number.isFinite(d)||!d)return;s.mood=clamp334(fin334(s.mood,50)+d,0,100);}
function st334(){
 s.fate334??={v:334,t0:null,mt:null,old:false,seen:{},own:[],arc:null,done:[],luck:[],win:null,n:0,last:-999};
 const z=s.fate334;z.seen??={};z.own??=[];z.done??=[];z.luck??=[];z.n??=0;z.last??=-999;
 return z;
}
function name334(p){
 if(!p)return '';
 try{if(typeof given27536==='function')return given27536(p);}catch(e){}
 return String(p.name||'').split(' ')[0];
}
function parent334(p,cap){const w=p?.role==='Мать'||p?.gender==='f'&&p?.role!=='Отец'?'мама':'папа';return cap?w[0].toUpperCase()+w.slice(1):w;}
function fill334(str,o={},pg){
 const hf=s?.gender==='f',pf=pg==='f';
 return String(str??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z])\}/g,(m,k)=>o[k]!=null?o[k]:m);
}
// 275.95: имена списком — личные, а одинаковые личные (Лео и Лео) — полностью.
function names95_334(list){
 const g=(list||[]).map(name334),cnt={};for(const n of g)cnt[n]=(cnt[n]||0)+1;
 return g.map((n,i)=>cnt[n]>1?String(list[i]?.name||n):n);
}
function pick334(list,k){return Array.isArray(list)?list[Math.floor(h334(k)*list.length)%list.length]:list;}
// Свои машина и велосипед (только чтение transport56).
function hasVeh334(kind){return (s.transport56?.vehicles||[]).some(v=>v&&v.owner==='player'&&v.status==='owned'&&(kind==='bike'?v.kind==='bike':v.kind!=='bike'));}
// Вариант текста, которому нужно то, что у героя есть ('car' / 'bike'), — только если есть.
function pickNeed334(list,need,k){
 if(!Array.isArray(list)||!Array.isArray(need))return pick334(list,k);
 const ok=list.filter((x,i)=>!need[i]||hasVeh334(need[i]));
 return pick334(ok.length?ok:list,k);
}
function money334(n){return typeof money==='function'?money(n):String(Math.round(n));}
function monthCost334(){try{return Math.max(1,fin334(c().cost)/12);}catch(e){return 1;}}
// Тик, когда герою исполнилось 18, — по месяцам (возраст и месяц рождения), без годовой ступеньки. Внутри хода месяца тик
// уже новый, а месяц прежний (phaseNow278); пока день рождения ждёт окна (yearDue), возраст ещё прежний.
function ageM334(S=s){
 const bm=fin334(S?.birthMonth),m=fin334(S?.clock?.month);
 let k=(m-bm+12)%12;
 try{if(S===s&&typeof phaseNow278==='function'&&phaseNow278())k+=1;}catch(e){}
 if(k===0&&S?.clock?.yearDue)k=12;
 return fin334(S?.age)*12+k;
}
function adultT334(S=s){return t334(S)-Math.max(0,ageM334(S)-C334.adult*12);}
function person334(id){return id==null?null:(s.people||[]).find(p=>p&&p.id===id)||null;}
function kin334(p){
 try{if(typeof kinTree27590==='function')return kinTree27590(p);}catch(e){}
 try{if(typeof relative2757==='function')return relative2757(p);}catch(e){}
 return false;
}
function here334(p){
 if(!p||p.alive===false||p.country!==s.country)return false;
 if(p.cohabit&&p.role==='Партнер')return true;
 if(s.housing?.occupant===p.id)return true;
 const city=typeof residenceCity==='function'?residenceCity():'';
 return !!city&&p.city18===city;
}
function rec334(title,text,tag,major=true){
 const before=s.log?.[0];
 log(title,text,tag,major);
 return !!s.log?.length&&s.log[0]!==before;
}

// ---------- 1. Учёт крупных ударов (чистая функция) ----------
function majors334(S=s){
 const out=new Map();if(!S)return [];
 const add=(key,t,g,src,who=null,own=false)=>{if(Number.isFinite(t)&&!out.has(key))out.set(key,{key,t,g,src,who,own});};
 const own=S.fate334?.own||[];
 const ownAt=new Set(own.map(o=>o.k+'|'+o.t));
 for(const o of own)add('own:'+o.n,o.t,o.g,o.k,o.who??null,true);
 // 281: диагноз (идущий план и прошлые).
 const z=S.ill281;
 if(z){
  if(z.plan&&Number.isFinite(z.plan.dxT))add('ill:'+z.plan.id+':'+z.plan.dxT,z.plan.dxT,'health','ill');
  for(const h of z.hist||[])if(h&&h.out!=='stale'&&Number.isFinite(h.t0))add('ill:'+h.id+':'+h.t0,h.t0,'health','ill');
 }
 // 315: тяжёлая травма (перелом); свой несчастный случай уже учтён своим журналом.
 for(const h of S.injury315?.hist||[])if(h&&fin334(h.sev)>=3&&!ownAt.has('accident|'+h.t))add('inj:'+h.t,h.t,'health','inj');
 // 331: тяжёлое бедствие.
 // Ключ — месяц бедствия (t0; ответ бывает позже — t). Живёте у родителей, у близкого, в общежитии — дом не ваш, удар не крупный.
 const C=S.country331,homeMode=h=>h&&(h.mode==='own'||h.mode==='rent');
 for(const h of C?.hist||[])if(h&&h.sev===2&&homeMode(h)){const t0=h.t0??h.t;add('dis:'+t0,t0,'home','dis');}
 if(C?.dis&&C.dis.sev===2&&homeMode(C.dis))add('dis:'+C.dis.t,C.dis.t,'home','dis');
 // Работа: сокращение и уход не по своей воле; закрытие дела по сроку 312.
 for(const e of S.path16?.experience?.employment||[]){
  if(!e||!Number.isFinite(e.end))continue;
  if(e.bankrupt334)continue; // свой удар — в своём журнале
  if(e.type==='closedBiz'){if(e.how==='forced')add('biz:'+e.end+':'+(e.business312??e.biz??''),e.end,'work','biz');continue;}
  if(e.type==='redundancy'&&!C334.lost.includes(e.reason)){add('job:'+e.end+':'+(e.employerId??e.title??''),e.end,'work','job');continue;}
  // Ушли с работы из-за болезни или травмы: если её уже учли (диагноз, травма, свой несчастный случай не дальше same мес.
  // до ухода), — это тот же удар, не второй.
  if(C334.lost.includes(e.reason)){
   const same=[...out.values()].some(x=>x.g==='health'&&x.t<=e.end&&e.end-x.t<=C334.same);
   if(!same)add('job:'+e.end+':'+(e.employerId??e.title??''),e.end,'work','job');
  }
 }
 // Долгий удар по делу 312: свой след тяжёлых (startShock312 — его перекрывает следующий, лёгкий) и нынешний.
 for(const x of S.fate334?.bh||[])if(x&&Number.isFinite(x.t))add('shock:'+x.id,x.t,'work','shock');
 for(const b of [S.enterprise152,...(S.otherEnterprises168||[])]){
  const x=b?.shock312;
  if(x&&C334.bizHeavy.includes(x.kind)&&Number.isFinite(x.t))add('shock:'+x.id,x.t,'work','shock');
 }
 // Люди: ушёл партнёр; смерть партнёра или своего ребёнка.
 for(const p of S.people||[]){
  if(!p)continue;
  const pr=p.pair27579;
  if(p.role==='Бывший партнер'&&pr&&Number.isFinite(pr.t)&&C334.left.includes(pr.how))add('left:'+p.id+':'+pr.t,pr.t,'left','left',p.id);
  if(p.alive===false&&Number.isFinite(p.died54?.tick)&&(p.role==='Партнер'||(typeof ownChild53==='function'?ownChild53(p):(p.bio27?.parents||[]).includes('player'))))
   add('death:'+p.id,p.died54.tick,'loss','death',p.id);
 }
 return [...out.values()].sort((a,b)=>a.t-b.t);
}
// Крупных за скользящие десять лет до тика t (с 18 лет).
function count334(t=t334(),list=majors334(),S=s){
 const a=adultT334(S),w=C334.cap.months;
 return list.filter(x=>x.t>t-w&&x.t<=t&&x.t>=a).length;
}
function full334(t=t334()){return on334()&&count334(t)>=C334.cap.n;}

// ---------- 2. Шанс ----------
function base334(){return lerp334(C334.base,h334('base'));}
function state334(){
 const M=C334.stateMul;let m=1;
 const hb=k=>Math.min(1,fin334(s.habits78?.[k]?.strength)/4);
 m*=1+M.drink*hb('drink')+M.smoke*hb('smoke');
 try{if(typeof dangerJob2581==='function'&&dangerJob2581())m*=M.job;}catch(e){}
 try{if(typeof crime2581==='function')m*=1+(fin334(crime2581(),1)-1)*M.crime;}catch(e){}
 if(s.habits2811?.burn?.on)m*=M.burn;
 if(fin334(s.clock?.fatigue)>=80)m*=M.tired;
 if(fin334(s.age)>=M.old[0])m*=M.old[1];
 if(fin334(s.cash)<monthCost334())m*=M.poor;
 try{if(typeof trait2772==='function'&&s.character43)m*=fin334(trait2772(s,'death.external'),1)||1;}catch(e){}
 return clamp334(m,C334.state[0],C334.state[1]);
}
// Свой шанс в год на тике t (чистая функция; её же показывает тест и стенд).
function ownYear334(t=t334(),list=majors334()){
 const b=base334(),a=adultT334(),Q=C334.quiet;
 const start=Math.max(a,t-C334.cap.months),W=Math.max(1,(t-start)/12);
 const ex=list.filter(x=>!x.own&&x.t>start&&x.t<=t).length;
 const fill=Math.max(C334.fill,1-ex/W/b);
 let last=a;for(const x of list)if(x.t<=t&&x.t>last)last=x.t;
 const z=s.fate334;if(Number.isFinite(z?.t0))last=Math.max(last,z.t0); // тишину считаем не раньше снимка (старое сохранение, жизнь не с рождения)
 const yrs=(t-last)/12,ramp=yrs<=Q.from?0:Math.min(1,(yrs-Q.from)/(Q.full-Q.from));
 const quiet=1+ramp*(Q.max-1);
 const f=typeof freq277==='function'?fin334(freq277('fate334'),1):1;
 return Math.min(.5,Math.max(b*state334()*fill*quiet,Q.floor*ramp)*f);
}
function ownMonthP334(t,list){const y=ownYear334(t,list);return 1-Math.pow(1-y,1/12);}

// ---------- 3. Подготовка ----------
function closeHere334(skip){
 const P=C334.prep;
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player'&&p.id!==skip&&fin334(p.age)>=16
  &&(p.role==='Партнер'||p.role==='Друг'||kin334(p))&&fin334(p.inner?.trust,fin334(p.bond))>=P.trust&&here334(p))
  .sort((a,b)=>fin334(b.bond)-fin334(a.bond)||String(a.id).localeCompare(String(b.id)));
}
function insured334(g){
 try{
  if(g==='health'||g==='family'){const v=typeof cover284==='function'?cover284():null;return !!v&&v.by!=='none';}
  if(g==='home'||g==='money'){
   const I=typeof country331!=='undefined'&&country331[s.country]?.ins;if(!I)return false;
   const own=s.housing?.mode==='own',key=own?'p'+s.housing.propertyId:'r'+(s.housing?.lease40||s.housing?.listing41?.id||'');
   return h2752('331|ins|'+key)<I[own?0:1];
  }
 }catch(e){}
 return false;
}
function skill2_334(){
 const k=s.path16?.skills318?.k;if(!k)return false;
 let n=0;for(const v of Object.values(k))if(v&&Math.max(fin334(v.pp),fin334(v.pa),fin334(v.p),fin334(v.a))>=40)n++;
 return n>=2;
}
// Тяжесть удара m (0,4…1) и что помогло — для группы g. Пишет только cover284 (заводит своё состояние) — зовётся в месяце.
function prep334(g,skip){
 const P=C334.prep,T=T334.prep,why=[];let cut=0;
 const months=Math.floor(fin334(s.cash)/monthCost334());
 for(const [mo,v] of P.save)if(months>=mo){cut+=v;why.push(fill334(T.save,{M:months}));break;}
 if(['health','family','home','money'].includes(g)&&insured334(g)){cut+=P.ins;why.push(T.ins);}
 const near=closeHere334(skip).slice(0,2);
 if(near.length){cut+=P.close[Math.min(1,near.length-1)];why.push(fill334(T.close,{X:near.map(name334).join(' и ')}));}
 if(g==='work'&&skill2_334()){cut+=P.skill;why.push(T.skill);}
 return {m:Math.round(clamp334(1-cut,P.min,1)*100)/100,why};
}

// ---------- 4. Арки ----------
const groupOf334={ill:'health',inj:'health',accident:'health',dis:'home',job:'work',biz:'work',shock:'work',bankrupt:'work',work:'work'/* 275.95: банкротство (cat 'work') */,
 left:'left',death:'loss',family:'family',fraud:'money',lawsuit:'money'};
const whatOf334={ill:'ill',inj:'health',accident:'accident',dis:'home',job:'work',biz:'biz',shock:'shock',bankrupt:'bankrupt',
 left:'left',death:'death',family:'family',fraud:'fraud',lawsuit:'lawsuit'};
function what334(src,who){
 const p=person334(who),W=T334.arc.what;
 return fill334(W[whatOf334[src]]||W.work,{N:name334(p),p:p?parent334(p):''},p?.gender);
}
function openArc334(z,x,t,prep){
 const g=x.g||groupOf334[x.src]||'work';
 const pr=prep||prep334(g==='left'||g==='loss'?'loss':g,x.who);
 const k=(pr.m-C334.prep.min)/(1-C334.prep.min);
 const L=C334.arc.len,len=Math.round(L[0]+(L[1]-L[0])*clamp334(k,0,1));
 const n=k<.34?2:k<.67?3:4;
 const at=[];for(let j=0;j<n;j++)at.push(t+1+Math.round(j*(len-2)/(n-1)));
 const P=typeof currentPartner==='function'?currentPartner():null;
 z.n++;
 z.arc={n:z.n,g,src:x.src,key:x.key,who:x.who??null,t0:t,until:t+len,at,i:0,m:pr.m,why:pr.why,
  what:what334(x.src,x.who),p0:P&&P.id!==x.who?P.id:null,help:{},no:{},came:{},cameBy:[],picks:[],wait:0,more:0};
 return z.arc;
}
function heldArc334(n){return (s.director277?.g?.held||[]).some(h=>h?.q?.type==='arc334'&&h.q.n===n);}
function dropArcQ334(n){
 s.pending=(s.pending||[]).filter(q=>!(q?.type==='arc334'&&q.n===n));
 const g=s.director277?.g;if(g?.held)g.held=g.held.filter(h=>!(h?.q?.type==='arc334'&&h.q.n===n));
}
// Кто не годится в «пришёл сам» и «так и не появился»: партнёр арки (о нём — своя строка), кто живёт с вами, дети до 18,
// кто уже отказал, кому самим нужен уход (болезнь родителя 143, помощь в быту aging58 от 5 ч).
function aside334(p,A){
 if(!p||p.id===A.p0||p.id===A.who||fin334(p.age)<18||A.no[p.id]!=null)return true;
 if(p.cohabit||s.housing?.occupant===p.id)return true;
 if(p.parentHealth143?.status==='active'||fin334(p.aging58?.need)>=5)return true;
 return false;
}
// Близкие, которые приходят сами (ваш город, близость от came.bond).
function came334(A,t){
 const got=[];
 calm334('came|'+A.n+'|'+A.i,()=>{
  for(const p of closeHere334(A.who)){
   if(fin334(p.bond)<C334.came.bond||A.help[p.id]||A.came[p.id]!=null||aside334(p,A))continue;
   if(typeof busy278==='function'&&busy278(p,t))continue;
   if(h334('came|'+A.n+'|'+A.i+'|'+p.id)<C334.came.p){A.came[p.id]=t;got.push(p.id);try{rel(p,C334.bond.came);}catch(e){}}
  }
 });
 A.cameBy[A.i]=got;
}
function arcMonth334(z,t){
 const A=z.arc;if(!A)return;
 const W=person334(A.who);
 if(A.g==='family'&&W&&W.alive===false){endArc334(z,A,t,'died');return;}
 if(A.g==='left'&&W&&W.alive!==false&&W.role==='Партнер'){endArc334(z,A,t,'back');return;}
 if(A.wait){
  const inQ=(s.pending||[]).some(q=>q?.type==='arc334'&&q.n===A.n)||heldArc334(A.n);
  if(inQ&&t-A.wait<C334.arc.more)return;
  if(inQ){dropArcQ334(A.n);A.picks.push('late');}
  A.wait=0;
 }
 if(A.i<A.at.length){
  if(t<A.at[A.i])return;
  came334(A,t);
  if(!s.pending.some(q=>q?.type==='arc334'&&q.n===A.n))s.pending.push({type:'arc334',n:A.n,i:A.i,since:t});
  A.wait=t;A.i++;
  return;
 }
 if(t>=A.until)endArc334(z,A,t);
}
// Кто мог помочь, но так и не появился: близкий в вашем городе, не в отъезде.
function absent334(A,t){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.id!==A.who&&fin334(p.age)>=16&&fin334(p.bond)>=C334.absent.bond
  &&(p.role==='Партнер'||p.role==='Друг'||kin334(p))&&here334(p)&&!A.help[p.id]&&A.came[p.id]==null&&!aside334(p,A)
  &&!(typeof busy278==='function'&&busy278(p,t))).slice(0,2);
}
// how: 'died' — родитель арки «семья» умер; 'back' — с ушедшим партнёром начали заново (275.84).
function endArc334(z,A,t,how){
 const B=C334.bond,E=T334.arc.end;
 dropArcQ334(A.n);
 const helpers=[...new Set([...Object.keys(A.help),...Object.keys(A.came)])].map(person334).filter(p=>p&&p.alive!==false&&p.id!==A.who);
 const absent=how==='back'?[]:absent334(A,t);
 const P=A.p0!=null?person334(A.p0):null,pair=!!P&&P.alive!==false&&P.role==='Партнер'&&A.no[P.id]==null;
 const W=A.what;
 calm334('end|'+A.n,()=>{
  for(const p of helpers){
   const how=A.help[p.id];
   try{rel(p,how==='money'?B.money:how==='time'?B.time:B.came);}catch(e){}
   p.stood334=(p.stood334||0)+1;
   try{remember(p,fill334(E.memory,{W},p.gender));}catch(e){}
  }
  for(const p of absent){
   try{rel(p,{strain:C334.absent.strain});}catch(e){}
   p.away334=(p.away334||0)+1;
   try{remember(p,fill334(E.memoryAbsent,{W},p.gender));}catch(e){}
  }
  if(pair){try{rel(P,B.partner);}catch(e){}}
 });
 mood334(C334.mood.end);
 const others=helpers.filter(p=>!pair||p!==P);
 const W0=person334(A.who);
 let x=how==='died'?fill334(E.died,{},W0&&parent334(W0)==='мама'?'f':'m'):how==='back'?fill334(E.back,{N:name334(W0)},W0?.gender):'';
 // 275.95: один человек — «Рядом был Анас.»; одинаковые личные имена — полностью
 const body=others.length===1&&E.helped1?fill334(E.helped1,{X:names95_334(others)[0]},others[0].gender):others.length?fill334(E.helped,{X:names95_334(others).join(', ')}):pair||how==='back'?'':E.alone;
 if(body)x+=(x?' ':'')+body;
 if(pair)x+=(x?' ':'')+fill334(E.pair,{N:name334(P)},P.gender);
 {const an=names95_334(absent);absent.forEach((p,i)=>{x+=' '+fill334(E.absent,{N:an[i]},p.gender);});}
 rec334(fill334(E.title,{W}),x,'Семья',true);
 z.done.push({n:A.n,t0:A.t0,t,g:A.g,src:A.src,what:W,how:how||null,help:names95_334(helpers),absent:names95_334(absent),pair:pair?name334(P):null});
 z.done=z.done.slice(-20);
 z.arc=null;
}

// Окно шага арки (только чтение: числа — из тех же функций, что исполнит выбор).
function askCands334(A){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.id!=='player'&&p.id!==A.who&&fin334(p.age)>=18
  &&(p.role==='Партнер'||kin334(p)||p.role==='Друг'&&fin334(p.bond)>=50)&&!A.help[p.id]&&!A.no[p.id]
  &&!(typeof jailed303==='function'&&jailed303(p)))
  .sort((a,b)=>fin334(b.bond)-fin334(a.bond)||String(a.id).localeCompare(String(b.id))).slice(0,2);
}
function askOdds334(p,A){
 const K=C334.ask,t=t334();
 let x=K.base+fin334(p.inner?.trust,50)*K.trust;
 if(p.role==='Партнер')x+=K.partner;else if(kin334(p))x+=K.kin;
 if(fin334(p.bond)>=K.bond[0])x+=K.bond[1];
 x-=fin334(p.inner?.strain)/K.strain;
 if(typeof busy278==='function'&&busy278(p,t))x-=K.busy;
 return Math.round(clamp334(x,K.min,K.max)*100)/100;
}
function askMoney334(p,A){
 if(!['work','money','home'].includes(A.g))return 0;
 const K=C334.ask,mc=monthCost334();
 const avail=typeof parentAvailable17==='function'?parentAvailable17(p):0;
 const amt=Math.round(Math.min(avail*K.money,mc*K.moneyMonths));
 return amt>=mc*K.moneyMin?amt:0;
}
function ask334(A,p){
 const pr=askOdds334(p,A),ok=h334('ask|'+A.n+'|'+p.id)<pr,R=T334.arc;
 if(!ok){
  A.no[p.id]=t334();
  rec334(fill334(R.rec.no,{N:name334(p)},p.gender),fill334(R.no,{N:name334(p)},p.gender),'Семья',false);
  return false;
 }
 const amt=askMoney334(p,A);
 if(amt>0){
  const fx=typeof fxRate86==='function'?fin334(fxRate86(s.country,p.country),1):1;
  p.privateCash=Math.max(0,fin334(p.privateCash)-amt*fx);
  s.cash=fin334(s.cash)+amt;if(s.clock)s.clock.income=fin334(s.clock.income)+amt;
  A.help[p.id]='money';
  rec334(fill334(R.rec.help,{N:name334(p)},p.gender),fill334(R.yes.money,{N:name334(p),K:money334(amt)},p.gender),'Семья',false);
 }else{
  A.help[p.id]='time';
  if(s.clock)s.clock.fatigue=clamp334(fin334(s.clock.fatigue)-5,0,100);
  rec334(fill334(R.rec.help,{N:name334(p)},p.gender),fill334(R.yes.time,{N:name334(p)},p.gender),'Семья',false);
 }
 mood334(C334.mood.help);
 return true;
}
function parentsAlive334(){return (s.people||[]).filter(p=>p&&p.alive!==false&&['Мать','Отец'].includes(p.role));}
function act334(A){
 const X=T334.arc.act;
 if(A.g==='work'&&!s.job&&typeof openPath16==='function')
  return {label:X.work,hint:X.hWork,fn:()=>{try{if(!s.path16?.search&&typeof toggleSearch16==='function')toggleSearch16();}catch(e){}A.picks.push('work');openPath16('jobs');}};
 if(A.g==='family'&&typeof meetingsMenu53==='function'){
  const p=person334(A.who);
  if(p&&p.alive!==false)return {label:fill334(X.visit,{p:parent334(p)}),hint:X.hVisit,fn:()=>{A.picks.push('visit');meetingsMenu53(p.id);}};
 }
 if(['health','loss','left','family'].includes(A.g)&&typeof startPsy2811==='function'&&s.age>=16){
  const why=typeof psyWhy2811==='function'?psyWhy2811():'';
  return {label:X.psy,hint:why||X.hPsy,disabled:!!why,why:why||undefined,fn:()=>{A.picks.push('psy');startPsy2811();}};
 }
 if(['home','money','work'].includes(A.g)&&s.housing?.mode!=='parents'&&parentsAlive334().length&&typeof returnParentsMenu==='function')
  return {label:X.parents,hint:X.hParents,fn:()=>{A.picks.push('parents');returnParentsMenu();}};
 if(A.g==='money'&&s.lifestyle282&&s.lifestyle282.level!=='modest'&&typeof setLifestyle282==='function')
  return {label:X.modest,hint:X.hModest,fn:()=>{A.picks.push('modest');setLifestyle282('modest');save();render();}};
 return null;
}
function arcWin334(A,i){
 const R=T334.arc,last=A.at.length-1,ix=i===0?0:i>=last?2:1;
 const P=person334(A.who),pg=P?.gender;
 const vars={N:name334(P),P:P?parent334(P,true):'',p:P?parent334(P):''};
 const title=fill334(R.title[A.g]||R.title.work,vars,pg);
 let text=fill334((R.step[A.g]||R.step.work)[ix],vars,pg);
 // «{P} в больнице» — только когда родитель правда в больнице (parentHealth143.careUnavailableUntil).
 if(A.g==='family'&&ix===0&&!(fin334(P?.parentHealth143?.careUnavailableUntil,-1)>=t334()))text=fill334(R.familyHome,vars,pg);
 if(i===0&&A.why?.length)text+=' '+fill334(R.prep,{X:A.why.join(', ')});
 if(A.more&&i>0)text+=' '+R.more;
 for(const id of A.cameBy?.[i]||[]){const p=person334(id);if(p)text+=' '+fill334(R.came,{N:name334(p)},p.gender);}
 const opts=[];
 for(const p of askCands334(A)){
  const pr=askOdds334(p,A),amt=askMoney334(p,A);
  opts.push({label:fill334(R.ask,{N:name334(p),Q:Math.round(pr*100)},p.gender),hint:amt>0?fill334(R.hAskMoney,{K:money334(amt)}):R.hAskTime,
   fn:()=>{ask334(A,p);A.picks.push('ask');}});
 }
 const a=act334(A);if(a)opts.push(a);
 opts.push({label:R.self,hint:R.hSelf,fn:()=>{A.picks.push('self');}});
 return {title,text,opts};
}

// ---------- 5. Свои удары ----------
function parents334(){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&['Мать','Отец'].includes(p.role)&&fin334(p.age)>=45
  &&!p.parentHealth143?.kind&&!(typeof jailed303==='function'&&jailed303(p))); // деменция, стабилизация, ремиссия — не затирать
}
function canWork334(){
 if(!s.job||s.job.trainee305)return false;
 try{if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return false;}catch(e){}
 return true;
}
function cats334(){
 const W=C334.cats,out=[];
 const par=parents334();
 if(par.length)out.push(['family',W.family*(par.some(p=>p.age>=65)?1.5:1)]);
 if(canWork334()&&s.job.company18)out.push(['work',W.work]); // банкротство — только сохранённой компании
 if(fin334(s.cash)>=C334.fraud.min*monthCost334())out.push(['fraud',W.fraud]);
 out.push(['lawsuit',W.lawsuit]);
 if(!s.illness&&!s.incidents56?.injury)out.push(['accident',W.accident]);
 return out;
}
function blowText334(text,pr){return pr.why?.length?text+' '+fill334(T334.blow.helped,{X:pr.why.join(', ')}):text;}
function ownBlow334(z,t,cat){
 const B=T334.blow;
 let g=groupOf334[cat],who=null,pr=prep334(g==='family'?'family':g);
 const m=pr.m;
 if(cat==='family'){
  const par=parents334();if(!par.length)return false;
  const p=par[Math.floor(h334('par|'+t)*par.length)%par.length];
  const rows=(typeof parentDiagnoses143!=='undefined'?parentDiagnoses143:[]).filter(r=>fin334(p.age)>=(r[6]??0));
  if(!rows.length)return false;
  let r=h334('dx|'+t)*rows.reduce((a,x)=>a+x[1],0),row=rows.at(-1);
  for(const x of rows){r-=x[1];if(r<0){row=x;break;}}
  const [name,,min,max]=row;
  p.parentHealth143={kind:'illness',name,status:'active',due:t+min+Math.floor(h334('due|'+t)*(max-min+1)),fate334:t};
  if(h334('hosp|'+t)<(name==='Инсульт'||name==='Тяжёлая пневмония'?.5:.15))p.parentHealth143.careUnavailableUntil=Math.min(p.parentHealth143.due,t+2);
  try{if(typeof parentHealthNews143==='function')parentHealthNews143(p,'Поставили диагноз',name+'.');}catch(e){console.error(e);}
  who=p.id;
 }else if(cat==='work'){
  const co=s.job?.company18;if(!co)return false; // company18() заводит компанию и тратит Math.random — только сохранённая
  const job=s.job;
  co.history=co.history||[];co.history.push({tick:t,type:'redundancy',title:job.title,salary:job.salary,bankrupt334:true});
  co.bankrupt334=t;
  try{path16().experience.employment.push({type:'redundancy',employerId:co.id,title:job.title,end:t,companyHistory:co.history,profession:job.professionId,bankrupt334:1});}catch(e){}
  rec334(B.bankrupt.title,blowText334(fill334(B.bankrupt.text,{X:job.employer||co.name||job.title}),pr),'Работа',true);
  s.job=null;
  try{if(typeof reviewRedundancy174==='function')reviewRedundancy174(job);}catch(e){console.error(e);}
  cat='bankrupt';
 }else if(cat==='fraud'){
  const F=C334.fraud,mc=monthCost334(),cash=fin334(s.cash);
  const L=Math.round(Math.min(cash*lerp334(F.share,h334('fs|'+t)),mc*lerp334(F.months,h334('fm|'+t)))*(.5+.5*m));
  if(!(L>0))return false;
  s.cash=cash-L;
  const ins=insured334('money');
  const pw=Math.round((ins?F.refund[1]:lerp334(F.refund,h334('fp|'+t)*.5))*100)/100;
  rec334(B.fraud.title,blowText334(fill334(pick334(B.fraud.text,'ft|'+t),{K:money334(L)}),pr),'Деньги',true);
  z.win={n:++z.n,k:'fraud',t,until:t+F.term,L,pw,back:Math.round(L*F.back)};
 }else if(cat==='lawsuit'){
  const W=C334.lawsuit,mc=monthCost334(),ins=insured334('money');
  const A=Math.round(mc*lerp334(W.months,h334('lm|'+t))*m);
  const pw=Math.round(clamp334(lerp334(W.win,h334('lw|'+t))+(ins?.1:0),.05,.95)*100)/100;
  rec334(B.lawsuit.title,blowText334(fill334(pickNeed334(B.lawsuit.text,B.lawsuit.need,'lt|'+t),{K:money334(A)}),pr),'Деньги',true);
  z.win={n:++z.n,k:'lawsuit',t,until:t+W.term,A,deal:Math.round(A*W.deal),fee:ins?0:Math.round(fin334(c().cost)*W.fee),pw,ins,lose:Math.round(A*W.lose)};
 }else if(cat==='accident'){
  if(s.illness)return false;
  const row=(typeof diseases23!=='undefined'?diseases23:[]).find(d=>d[0]==='Перелом')||['Перелом',5,100,'тяжёлая',5,3];
  const a={name:'Перелом',severity:row[3],left:row[4],recovery23:row[5],treated:false,fate334:t};
  s.illness=a;s.lastIllnessTick=t;
  s.health=clamp334(fin334(s.health,70)-Math.round(lerp334(C334.accident.health,m)),0,100);
  const how=blowText334(pickNeed334(B.accident.text,B.accident.need,'at|'+t),pr),before=s.log?.[0];
  try{if(typeof illStart284==='function'&&typeof tab284==='function'&&tab284(s.country))illStart284(a);}catch(e){console.error(e);}
  // Одна запись: скорая 284 этого месяца начинается с того, как случилось (как 315).
  const top=s.log?.[0];
  if(top&&top!==before&&top.title==='Скорая помощь')top.text=how+' '+String(top.text).replace(/^Перелом\.\s*/,'');
  else rec334(B.accident.title,how,'Здоровье',true);
 }else return false;
 z.own.push({n:++z.n,t,k:cat,g,who,m});z.own=z.own.slice(-30);
 z.last=t;
 mood334(-Math.round(C334.mood.blow*m));
 if(z.win&&z.win.t===t&&!s.pending.some(q=>q?.type==='fate334'&&q.n===z.win.n))s.pending.push({type:'fate334',n:z.win.n,since:t});
 try{if(typeof heavy277==='function')heavy277('fate334');}catch(e){}
 // Арка.
 if(!z.arc)openArc334(z,{key:'own:'+z.n,g,src:cat,who},t,pr);
 return true;
}
function ownMonth334(z,t){
 if(fin334(s.age)<C334.adult||z.arc||z.win)return;
 if(t-z.t0<C334.start||t-fin334(z.last,-999)<C334.gap)return;
 const list=majors334();
 if(count334(t,list)>=C334.cap.n)return;
 if(!(h334('roll|'+t)<ownMonthP334(t,list)))return;
 const cats=cats334();if(!cats.length)return;
 let r=h334('cat|'+t)*cats.reduce((a,x)=>a+x[1],0),cat=cats.at(-1)[0];
 for(const [k,w] of cats){r-=w;if(r<0){cat=k;break;}}
 ownBlow334(z,t,cat);
}

// ---------- 6. Окна своих ударов и удачи ----------
function bill334(amount,title){
 const N=C334.lawsuit.parts,T=s.clock.ticks,amt=Math.round(amount);
 if(!(amt>0))return null;
 const d={id:id16('bill32'),type:'bill32',billKind32:'fate334',creditor32:title||T334.lawsuit.bill,country:s.country,
  balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}]};
 d.repayment35={id:id16('plan334'),status:'active',remaining:amt,monthly:amt/N,next:T+1,expectedEnd:T+N,missed:0,history:[]};
 d.status32='scheduled';
 s.debts=s.debts||[];s.debts.push(d);
 return d;
}
// Наследство — в валюте страны, где пришло; после переезда — по курсу.
function inheritK334(W){
 const fx=W.cc&&W.cc!==s.country&&typeof fxRate86==='function'?fin334(fxRate86(W.cc,s.country),1):1;
 return Math.round(fin334(W.K)*fx);
}
function winOpts334(W){
 const out=[],cash=fin334(s.cash);
 if(W.k==='fraud'){
  const F=T334.fraud;
  out.push({label:fill334(F.report,{K:money334(W.back),Q:Math.round(W.pw*100)}),hint:F.hReport,fn:()=>apply334(W,'report')});
  out.push({label:F.drop,hint:F.hDrop,fn:()=>apply334(W,'drop')});
 }else if(W.k==='lawsuit'){
  const F=T334.lawsuit,N=C334.lawsuit.parts;
  const parts=cash+1e-6<W.deal;
  out.push({label:fill334(parts?F.dealParts:F.deal,{K:money334(W.deal)}),hint:parts?fill334(F.hDealParts,{M:N,K:money334(Math.ceil(W.deal/N))}):F.hDeal,fn:()=>apply334(W,'deal')});
  const short=cash+1e-6<W.fee;
  out.push({label:fill334(W.fee>0?F.court:F.courtIns,{K:money334(W.fee),Q:Math.round(W.pw*100)}),hint:fill334(F.hCourt,{K:money334(W.lose)}),
   disabled:short,why:short?F.noFee:undefined,fn:()=>apply334(W,'court')});
 }else if(W.k==='inherit'){
  const F=T334.luck.inherit;
  out.push({label:fill334(F.take,{K:money334(inheritK334(W))}),hint:F.hTake,fn:()=>apply334(W,'take')});
  out.push({label:F.give,hint:F.hGive,fn:()=>apply334(W,'give')});
 }
 return out;
}
function winText334(W){
 if(W.k==='fraud')return {title:T334.fraud.title,text:fill334(T334.fraud.text,{K:money334(W.L)})};
 if(W.k==='lawsuit')return {title:T334.lawsuit.title,text:fill334(T334.lawsuit.text,{K:money334(W.A)})};
 const F=T334.luck.inherit;return {title:F.title,text:pick334(F.text,'it|'+W.t)};
}
function apply334(W,how,late){
 const z=st334();
 if(!z.win||z.win.n!==W.n)return;
 z.win=null;
 s.pending=(s.pending||[]).filter(q=>!(q?.type==='fate334'&&q.n===W.n));
 const g=s.director277?.g;if(g?.held)g.held=g.held.filter(h=>!(h?.q?.type==='fate334'&&h.q.n===W.n));
 if(W.k==='fraud'){
  const F=T334.fraud;
  if(how==='report'){
   if(h334('fr|'+W.n)<W.pw){s.cash=fin334(s.cash)+W.back;if(s.clock)s.clock.income=fin334(s.clock.income)+W.back;rec334(F.rec.back,fill334(F.tBack,{K:money334(W.back)}),'Деньги',false);}
   else rec334(F.rec.no,F.tNo,'Деньги',false);
  }else{mood334(-1);rec334(F.rec.drop,F.tDrop,'Деньги',false);}
 }else if(W.k==='lawsuit'){
  const F=T334.lawsuit,N=C334.lawsuit.parts;
  if(how==='deal'){
   if(fin334(s.cash)+1e-6>=W.deal){spend231(W.deal,F.bill);rec334(F.rec.deal,fill334(F.tDeal,{K:money334(W.deal)}),'Деньги',false);}
   else{bill334(W.deal,F.bill);rec334(F.rec.deal,fill334(F.tDeal,{K:money334(W.deal)})+' '+fill334(F.hDealParts,{M:N,K:money334(Math.ceil(W.deal/N))}),'Деньги',false);}
  }else if(how==='court'){
   if(W.fee>0)spend231(W.fee,F.bill);
   if(h334('lc|'+W.n)<W.pw){mood334(2);rec334(F.rec.win,F.tWin,'Деньги',false);}
   else{bill334(W.lose,F.bill);mood334(-2);rec334(F.rec.lose,fill334(F.tLose,{K:money334(W.lose),M:N}),'Деньги',false);}
  }else{bill334(W.lose,F.bill);rec334(F.rec.late,fill334(F.tLate,{K:money334(W.lose),M:N}),'Деньги',false);}
 }else if(W.k==='inherit'){
  const F=T334.luck.inherit;
  if(how==='give'){mood334(1);rec334(F.rec.give,F.tGive,'Деньги',false);}
  else{const K=inheritK334(W);s.cash=fin334(s.cash)+K;if(s.clock)s.clock.income=fin334(s.clock.income)+K;mood334(3);rec334(F.rec.take,fill334(F.tTake,{K:money334(K)}),'Деньги',false);}
 }
 if(!late){try{save();}catch(e){}}
}
function winExpire334(z,t){
 const W=z.win;if(!W||t<W.until)return;
 apply334(W,W.k==='fraud'?'drop':W.k==='lawsuit'?'late':'take',true);
}
function luckMonth334(z,t){
 const L=C334.luck;
 if(fin334(s.age)<C334.adult||z.win||z.last===t||t-z.t0<C334.start)return;
 const recent=z.luck.filter(x=>t-x.t<L.cap.months);
 if(recent.length>=L.cap.n||recent.some(x=>t-x.t<L.gap))return;
 if(!(h334('luck|'+t)<1-Math.pow(1-L.p,1/12)))return;
 const ks=Object.entries(L.kinds);
 let r=h334('lk|'+t)*ks.reduce((a,x)=>a+x[1],0),k=ks.at(-1)[0];
 for(const [kk,w] of ks){r-=w;if(r<0){k=kk;break;}}
 const T=T334.luck;
 if(k==='inherit'){
  const K=Math.round(fin334(c().cost)*lerp334(L.inherit,h334('li|'+t)));
  z.win={n:++z.n,k:'inherit',t,until:t+L.term,K,cc:s.country};
  s.pending.push({type:'fate334',n:z.win.n,since:t});
 }else if(k==='meet'){
  const age=Math.max(18,fin334(s.age)+Math.round(-6+h334('la|'+t)*12));
  const p=calm334('meet|'+t,()=>{
   const city=residenceCity();
   const p=typeof socialPerson115==='function'?socialPerson115('Знакомство',age,s.country,city):person('Знакомство',age);
   s.people.push(p);
   try{enrichPerson(p);}catch(e){console.error(e);}
   p.role='Знакомство';p.country=s.country;p.city18=city;p.met334=t;
   try{rel(p,{affection:8,trust:6});}catch(e){}
   return p;
  });
  if(!p)return;
  rec334(fill334(T.meet.title,{N:name334(p)},p.gender),fill334(pick334(T.meet.text,'lm|'+t),{N:name334(p)},p.gender),'Общение',true);
 }else{
  const K=Math.round(fin334(c().cost)*lerp334(L.ticket,h334('lt|'+t)));
  s.cash=fin334(s.cash)+K;if(s.clock)s.clock.income=fin334(s.clock.income)+K;mood334(3);
  rec334(T.ticket.title,fill334(T.ticket.text,{K:money334(K)}),'Деньги',true);
 }
 z.luck.push({t,k});z.luck=z.luck.slice(-12);
}

// ---------- 7. Окна очереди (fate334-win.js зовёт openWin334) ----------
function skip334(){
 s.pending.shift();save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function openWin334(q){
 const z=s?.fate334;
 if(!s||s.dead||!z)return skip334();
 let v=null;
 if(q.type==='arc334'){
  const A=z.arc;if(!A||A.n!==q.n)return skip334();
  v=arcWin334(A,q.i??0);
  const done=()=>{if(z.arc===A)A.wait=0;};
  v.opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]===q)s.pending.shift();done();try{return o.fn?.();}catch(e){console.error(e);}}}));
 }else{
  const W=z.win;if(!W||W.n!==q.n)return skip334();
  const t=winText334(W);
  v={title:t.title,text:t.text,opts:winOpts334(W).map(o=>({...o,fn:()=>{if(s.pending[0]===q)s.pending.shift();try{return o.fn?.();}catch(e){console.error(e);}}}))};
 }
 return show(v.title,v.text,v.opts);
}

// ---------- 8. Месяц ----------
function detect334(z,t){
 for(const x of majors334()){
  if(z.seen[x.key]!=null)continue;
  z.seen[x.key]=t;
  if(x.own||x.t<z.t0||t-x.t>C334.fresh||fin334(s.age)<C334.adult)continue;
  if(z.arc){z.arc.more=1;z.arc.until=Math.min(z.arc.t0+C334.arc.len[1],z.arc.until+3);continue;}
  openArc334(z,x,t);
 }
 for(const [k,v] of Object.entries(z.seen))if(t-v>150)delete z.seen[k];
}
function month334(){
 if(!on334())return;
 const z=st334(),t=t334();
 if(z.mt===t)return;
 z.mt=t;
 if(z.t0==null){
  // Мягкий вход: только снимок. Прошлые удары видны счёту, арок задним числом нет.
  z.t0=t;z.old=fin334(s.age)>C334.adult+1;
  for(const x of majors334())z.seen[x.key]=t;
  return;
 }
 winExpire334(z,t);
 detect334(z,t);
 arcMonth334(z,t);
 ownMonth334(z,t);
 luckMonth334(z,t);
}
autonomousMonth=function(...args){
 const out=B334.autonomousMonth.apply(this,args);
 try{month334();}catch(e){window.__err334=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- 9. Потолок для чужих источников: тяжёлые бедствия 331 и тяжёлые удары по делу 312 ----------
// Бросок тот же; при полном потолке тяжёлое не случается (бедствие — нет плана, дело — тяжёлых видов нет в выборе),
// лёгкое идёт как раньше.
if(B334.disPlan331)disPlan331=function(t,...a){
 const P=B334.disPlan331.call(this,t,...a);
 try{if(P&&P.sev===2&&(P.mode==='own'||P.mode==='rent')&&full334(t))return null;}catch(e){}
 return P;
};
if(B334.shockKinds312)shockKinds312=function(b,...a){
 const out=B334.shockKinds312.call(this,b,...a);
 try{if(Array.isArray(out)&&full334())return out.filter(k=>!C334.bizHeavy.includes(k));}catch(e){}
 return out;
};
// Свой след тяжёлых ударов по делу: b.shock312 перекрывает следующий удар, лёгкий тоже.
if(B334.startShock312)startShock312=function(b,kind,...a){
 const x=B334.startShock312.call(this,b,kind,...a);
 try{
  if(x&&C334.bizHeavy.includes(x.kind)&&on334()){const z=st334();z.bh??=[];if(!z.bh.some(y=>y.id===x.id))z.bh.push({id:x.id,t:x.t});z.bh=z.bh.slice(-12);}
 }catch(e){console.error(e);}
 return x;
};

// ---------- 9а. Прогноз: что решит срок окна, пока оно ждёт (правило 275.93) ----------
// Иск без ответа — заочное решение: рассрочка с месяца после срока; наследство без ответа — принято в месяц срока.
function due334(){
 const W=s?.fate334?.win;if(!W||s.dead||!on334()||!Number.isFinite(W.until))return null;
 return W;
}
function fcBase334(){return typeof base93!=='undefined'?base93:null;}
function fcOn334(){return typeof fc93!=='undefined'?fc93:0;}
function line334(L,kind){
 try{
  if(!L||L.minor||fcBase334()==null)return L; // только прогноз: на экране месяца срок ещё не наступил
  const W=due334();if(!W)return L;
  const t=t334(),N=C334.lawsuit.parts;
  if(kind==='out'&&W.k==='lawsuit'&&t>W.until&&t<=W.until+N&&Array.isArray(L.out))L.out.push({id:'fate334',label:T334.lawsuit.fcBill,v:fin334(W.lose)/N});
  if(kind==='inc'&&fcOn334()&&W.k==='inherit'&&t===W.until&&Array.isArray(L.inc))L.inc.push({id:'fate334i',label:T334.luck.inherit.fc,v:inheritK334(W),once:1});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const lb=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return line334(lb.apply(this,a),'out');};
}
if(typeof depMonth294==='function'){
 const dm=depMonth294;
 depMonth294=function(L,...a){
  if(L&&Array.isArray(L.out)&&L.out.some(l=>l&&l.id==='fate334'))L={...L,out:L.out.filter(l=>!l||l.id!=='fate334')};
  return dm.call(this,L,...a);
 };
}
if(B334.lines27514)lines27514=function(...a){return line334(B334.lines27514.apply(this,a),'inc');};

// ---------- 10. Записи: удары — мимо «6 за 10 лет» ----------
const must334=new Set([T334.blow.bankrupt.title,T334.blow.fraud.title,T334.blow.lawsuit.title,T334.blow.accident.title]);
if(B334.mustFree277)mustFree277=function(title,...a){return must334.has(String(title))||B334.mustFree277.call(this,title,...a);};

// ---------- 11. Продолжение 274 и финал 309 ----------
if(B334.transformLife274)transformLife274=function(F,...rest){
 const out=B334.transformLife274.call(this,F,...rest);
 try{if(F)delete F.fate334;}catch(e){console.error(e);}
 return out;
};
if(B334.facts309)facts309=function(L,...rest){
 const out=B334.facts309.call(this,L,...rest);
 try{
  const H=L?.H,z=H?.fate334;
  if(z&&!L.child){
   const cap=x=>typeof f309cap==='function'?f309cap(x):x;
   const A=[...(z.done||[])].sort((a,b)=>(b.help?.length||0)-(a.help?.length||0)||a.t0-b.t0)[0];
   if(A)out.push({k:'arc334',v:1,score:1.2+.1*Math.min(3,A.help?.length||0),
    text:cap(fill334(A.help?.length===1&&T334.fact.arc1?T334.fact.arc1:A.help?.length?T334.fact.arc:T334.fact.arcAlone,{W:A.what,X:(A.help||[]).join(', ')}))});
   const L2=(z.luck||[]).find(x=>x.k==='inherit'||x.k==='ticket');
   if(L2)out.push({k:'luck334',v:1,score:.9,text:cap(fill334(T334.fact.luck,{X:L2.k==='inherit'?T334.luck.inherit.title.toLowerCase():T334.luck.ticket.title.toLowerCase()}))});
   out.sort((a,b)=>b.score-a.score||a.k.localeCompare(b.k));
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 12. «Помощь» → «Настройки» → «Удары судьбы»: в тексте — и крупные удары 334 ----------
if(typeof fateMenu277==='function'){
 const base=fateMenu277;
 fateMenu277=function(...a){
  const sh=show;
  show=function(t,x,...r){show=sh;return sh.call(this,t,String(t)==='Удары судьбы'&&on334()?String(x||'')+' '+T334.menu:x,...r);};
  try{return base.apply(this,a);}finally{show=sh;}
 };
}
