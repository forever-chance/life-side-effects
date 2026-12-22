'use strict';
// Сборка 281 «Болезнь с предупреждением» (бэклог п. 36, ROADMAP «Здоровье и финал»).
//
// Раньше смерть «от здоровья» приходила в день рождения без предупреждения: бросок года (mortality258, один Math.random)
// выпадал — и «Последняя запись» сразу называла болезнь («рак лёгких — выявили поздно»). Теперь у такой смерти есть
// диагноз за 3–24 месяца, лечение и выбор, а сама смерть — тот же бросок с теми же вероятностями:
//
//  • Бросок года заранее. В день рождения A (тот же Math.random) риск «здоровья» считается не на A, а на A+k — на
//    возрасте, до которого человек доживёт до конца болезни (k = 1 или 2 по зерну жизни, h2752; сглаженное здоровье —
//    прогноз на k лет вперёд). Выпал — смерти в этот день нет: ставится план {возраст смерти A+k, болезнь, когда
//    диагноз}. Ожидаемая смертность по возрасту та же: доля смертей в A+k — тот же риск h(A+k) (у k=1 и k=2 он
//    приходит с разных бросков, в сумме — один раз). Сверка — tools/illness281_fit.js по траекториям здоровья.
//  • Лечение. В план уже входит шанс выздороветь: болезнь ставят с вероятностью h/(1 − c), где c — шанс обычного
//    лечения этой болезнью в этом возрасте и стране; выздоравливают ровно c. Кто лечится как обычно (по страховке или
//    не отвечает — тогда лечение начинается само), умирает с той же вероятностью, что раньше. Платная клиника и поход
//    к врачу по первым признакам — выше шанс (живёте дольше), «Только облегчить» — шанса нет. Число на кнопке — исход
//    (h2752 по плану: больший шанс включает меньший).
//  • Внешняя часть 258.1: рак, найденный поздно, у 30–60 лет (рак лёгких, груди, кишечника, поджелудочной) — тем же
//    способом: доля этих причин в риске на A+k идёт в план, остальное (дорога, вода, инфаркт, инсульт…) — как было,
//    внезапно, причина выбирается среди внезапных. До 30 лет и у детей — как было.
//  • День смерти. В день рождения A+k бросок тот же (Math.random), порог — 1: смерть. Ремиссия или стабилизация до
//    этого дня снимают план. Причина — болезнь плана. В промежуточный день рождения (k = 2) — только внезапная внешняя
//    часть; нового плана нет.
//  • Окно «Диагноз» (карточка 273, -win.js — до gate277b.js): страховка, без лечения — сколько осталось, шанс и цена
//    лечения (284: price284, share284, quote284 — счёт по месяцам курса в «Лечение», прогноз = факт; платная клиника —
//    полная цена × 1,5), «Только облегчить». Больничный — startSick284. Часы — chronicCostHours25 (неделя 276).
//    Потолок здоровья (health259) во время лечения ниже, к концу — сильно ниже; после — немного (хроника).
//  • Близкие узнают: партнёр, дети от 10 лет, родители, братья и сёстры, друзья от близости 60 — запись и чуть ближе.
//  • Первые признаки: за 3 месяца до диагноза — мысль 277.1 «Сходить к врачу» (диагноз сейчас, шанс выше).
//  • Хронические обострения (health25, старая травма 315) — от состояния: усталость, перегрузка недели 276, здоровье
//    ниже потолка, форма, курение и выпивка, настроение; в спокойные годы реже. Бросок тот же (chance / h2752): меняется
//    только вероятность. В записи «Симптомы вернулись» — почему.
// Случайные числа игры не тратятся (h2752; rel — под calm282); отрисовка и окна не пишут; продолжение 274 болезнь
// прежнего героя не переносит. Тесты, которые подменяют deathChance258 целиком, выключают и план (как 258.1).

const B281={deathChance258,mortality258,healthCeiling259,autonomousMonth,log,
 chronicRisk25:typeof chronicRisk25==='function'?chronicRisk25:null,
 chronicMonth25:typeof chronicMonth25==='function'?chronicMonth25:null,
 flareRisk315:typeof flareRisk315==='function'?flareRisk315:null,
 chronicCostHours25:typeof chronicCostHours25==='function'?chronicCostHours25:null,
 healthOverview25:typeof healthOverview25==='function'?healthOverview25:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,
 mustFree277:typeof mustFree277==='function'?mustFree277:null};

// Бросок наследника 274 — свой (ключи без тика и id).
if(typeof heroKeys27568!=='undefined'&&Array.isArray(heroKeys27568)&&!heroKeys27568.includes('2752|281|'))heroKeys27568.push('2752|281|');
// Объём лечения для цены и больничного 284 — по названию болезни.
if(typeof care284==='object'){for(const D of Object.values(illness281List))care284[D.name]??={...D.care};care284['Паллиативный уход']??={...illness281Cfg.pal};}

const C281=illness281Cfg,T281=illness281T;
const fin281=v=>Number.isFinite(v)?v:0;
function h281(key){return typeof h2752==='function'?h2752('281|'+key):.5;}
function on281(){return typeof extChance2581==='function'&&typeof mortality2581Base==='object'&&!(typeof window!=='undefined'&&window.__ill281Off);}
function interp281(pts,x){
 if(!pts?.length)return 0;
 if(x<=pts[0][0])return pts[0][1];
 for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const [a,va]=pts[i-1],[b,vb]=pts[i];return va+(vb-va)*(x-a)/(b-a);}
 return pts[pts.length-1][1];
}
function rs281(){return s?.ill281||null;}
function st281(){s.ill281??={v:1,plan:null,hist:[],chronic:[],n:0};const z=s.ill281;z.hist??=[];z.chronic??=[];z.n??=0;return z;}
function live281(p){return !!p&&['wait','dx','treat','pal'].includes(p.st);}
function dis281(id){return illness281List[id]||null;}
function fill281(t,v={}){
 return String(t||'').replace(/\[([^|\]]*)\|([^\]]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
}

// ---------- Кто вы: только чтение ----------
function habitLvl281(kind){
 const h=s?.habits78?.[kind];if(!h)return 0;
 const now=h.strength>=3&&!h.mode?(h.strength>=5?3.5:2):0,past=Math.min(kind==='smoke'?9:7,fin281(h.years261)*(kind==='smoke'?.2:.0625));
 return Math.min(1,(now+past)/8);
}
function loadLvl281(){
 const f=fin281(s?.clock?.fatigue),st=fin281(+s?.time276?.strain);
 return Math.min(1,Math.max(0,(f-60)/30)+Math.min(1,st/6)*.6);
}
function foodLvl281(){const f=s?.finance39?.food;return f&&f.strain>=3?Math.min(1,f.strain/8):0;}
function asthma281(){return (s?.health25?.conditions||[]).some(q=>q.id==='asthma');}

// Вес болезни для смерти «от здоровья» в возрасте age.
function weight281(id,age){
 const D=dis281(id);if(!D||age<D.min)return 0;
 if(D.sex&&D.sex!==(s.gender==='f'?'f':'m'))return 0;
 let w=interp281(D.w,age);
 if(D.male&&s.gender!=='f')w*=D.male;
 if(D.smoke)w*=1+D.smoke*habitLvl281('smoke');
 if(D.drink)w*=1+D.drink*habitLvl281('drink');
 if(D.load)w*=1+(D.load-1)*loadLvl281();
 if(D.food)w*=1+(D.food-1)*foodLvl281();
 if(D.asthma&&asthma281())w*=D.asthma;
 w*=D.cc?.[s.country]??(illness281Rare[id]??1);
 return Math.max(0,w);
}
function pickW281(w,key){
 const list=Object.entries(w).filter(([,v])=>v>0),total=list.reduce((a,[,v])=>a+v,0);
 if(!total)return null;
 let r=h281(key)*total;
 for(const [k,v] of list)if((r-=v)<0)return k;
 return list[list.length-1][0];
}
function pickHealth281(age,roll){
 const w={};for(const id of Object.keys(illness281List))w[id]=weight281(id,age);
 return pickW281(w,'dx|'+roll)||'heart';
}
// Внешняя часть 258.1 в возрасте age: веса причин (как externalCause2581), доля «найденных поздно» (рак).
function extWeights281(age){
 if(typeof causeCtx2581!=='function'||typeof mortality2581Causes==='undefined')return [];
 const x={...causeCtx2581(),age};
 return mortality2581Causes.map(c=>[c,+c.w(x)||0]).filter(([,v])=>v>0);
}
function slowCause281(c){return !!illness281Ext[c.id];}
function slow281(age){
 const L=extWeights281(age),tot=L.reduce((a,[,v])=>a+v,0);
 return tot>0?L.filter(([c])=>slowCause281(c)).reduce((a,[,v])=>a+v,0)/tot:0;
}
function pickExt281(age,roll){
 const w={};for(const [c,v] of extWeights281(age))if(slowCause281(c)){const id=illness281Ext[c.id];if(dis281(id)&&!(dis281(id).sex&&dis281(id).sex!==(s.gender==='f'?'f':'m')))w[id]=(w[id]||0)+v;}
 return pickW281(w,'edx|'+roll);
}
// Внезапная внешняя причина (без рака, найденного поздно) — тот же ключ, что у externalCause2581.
function fastCause281(age){
 const L=extWeights281(age).filter(([c])=>!slowCause281(c)),tot=L.reduce((a,[,v])=>a+v,0);
 if(!tot)return typeof externalCause2581==='function'?externalCause2581():'несчастный случай';
 let r=(typeof hash2581==='function'?hash2581('cause|'+age):h281('fast|'+age))*tot;
 for(const [c,v] of L)if((r-=v)<0)return c.t;
 return L[L.length-1][0].t;
}
// Шанс обычного лечения: болезнь, возраст, страна.
function cure281(id,age,cc=s?.country){
 const D=dis281(id);if(!D)return 0;
 const [a,b]=D.cure,base=age<=50?a:age>=85?b:a+(b-a)*(age-50)/35;
 return Math.max(0,Math.min(.95,base*(illness281Country[cc]??.85)));
}
function k2share281(age){const K=C281.k2;return Array.isArray(K)?interp281(K,age):age<K.age?K.young:K.old;} /* 281 после проверки: ступень, а не прямая */
function k281(age){return h281('k|'+age)<k2share281(age)?2:1;}
// Сглаженное здоровье через k лет: здоровье держится у потолка, потолок опускается с возрастом (health259).
function trendEst281(age,trend,k){
 if(typeof ageCeiling259!=='function'||!Number.isFinite(trend))return trend;
 const f=fin281(s?.health259?.fitness),c0=ageCeiling259(age),H=Number.isFinite(s?.health)?s.health:trend;
 let t=trend;
 for(let i=1;i<=k;i++)t+=.3*(H+(ageCeiling259(age+i)-c0)*(1-.5*f/100)-t);
 return t;
}
function eFast281(age){
 const e=fin281(extChance2581(age));
 return age>=C281.extFrom?e*(1-slow281(age)):e;
}

// ---------- Бросок года ----------
let roll281=null; // память страницы: идёт бросок mortality258 этого дня рождения
function scheme281(age,trend){
 const z=rs281();
 stale281(age);
 const P=z?.plan;
 if(P&&live281(P)){
  if(age>=P.age){
   // 281 после проверки: рак из внешней части 258.1 (comp 'ext') не убивает, пока героиня вынашивает ребёнка и в месяц
   // рождения (guard2581) — смерть переносится на следующий день рождения (как внешняя часть 258.1, которая тогда молчит).
   if(P.comp==='ext'&&typeof guard2581==='function'&&guard2581()){
    P.age++;P.die+=12;if(P.st==='pal')P.end=P.die;P.post281=(P.post281||0)+1;
    return {pend:true,P:0,lh:0,le:0};
   }
   return {force:true,P:1,lh:P.comp==='ext'?0:1,le:P.comp==='ext'?1:0};
  }
  const ef=eFast281(age);return {pend:true,P:Math.min(.9,ef),lh:0,le:ef};
 }
 if(age<C281.from||s.illness?.name&&s.illness.severity==='тяжёлая')return null;
 let k=k281(age);if(age+k>99)k=99-age;if(k<1)return null;const A2=age+k; /* 409: в 98 — план на год (k=1), а не без плана: в 100 игра кончается сама, план «умрёт в 100» с шансом вылечиться был бы неправдой */
 const te=trendEst281(age,trend,k);
 const h=Math.min(.9,fin281(mortality2581Base.deathChance258(A2,te)));
 const conv=age>=C281.extFrom,e=fin281(extChance2581(age));
 const ef=conv?e*(1-slow281(age)):e,es=conv?fin281(extChance2581(A2))*slow281(A2):0;
 const dh=pickHealth281(A2,age),de=es>0?pickExt281(A2,age):null;
 const ch=cure281(dh,A2),ce=de?cure281(de,A2):0;
 const ph=Math.min(C281.cap,h/(1-ch)),pe=de?Math.min(C281.cap,es/(1-ce)):0;
 const Pt=Math.min(C281.cap,1-(1-ph)*(1-pe)*(1-ef));
 return {P:Pt,lh:ph,le:ef+pe,k,A2,dh,de,ch,ce,ph,pe,ef,te};
}
// 281 после проверки: план, переживший свой день рождения (откат на прежнюю сборку, тест, подменивший смерть), — устаревший:
// снимается без смерти (hist out 'stale'), бросок года — как обычно. У «ждёт диагноза» и «выбирает лечение» срок — сам день смерти.
function isStale281(P,t=s?.clock?.ticks,age){
 if(!P||!live281(P))return false;
 if(Number.isFinite(age)&&age>P.age)return true;
 return t>P.die||(['wait','dx'].includes(P.st)&&t>=P.die);
}
function stale281(age){
 const z=rs281(),P=z?.plan;if(!isStale281(P,s.clock.ticks,age))return false;
 z.hist.push({id:P.id,t0:P.dxT??P.dx,t:s.clock.ticks,out:'stale',how:P.how||null});z.hist=z.hist.slice(-12);
 z.plan=null;
 const i=(s.pending||[]).findIndex(q=>q?.type==='dx281'&&q.n===P.n);if(i>=0)s.pending.splice(i,1);
 return true;
}
deathChance258=function(age,trend){
 const R=roll281;
 if(!R||R.age!==age||!s||s.dead||!on281())return B281.deathChance258.apply(this,arguments);
 let v=null;
 try{v=scheme281(age,trend);}catch(e){console.error(e);v=null;}
 if(!v)return B281.deathChance258.apply(this,arguments);
 R.used=v;
 try{last2581={age,h:v.lh,e:v.le};}catch(e){}
 return v.P;
};
function lead281(D,span,roll){
 const lo=Math.max(3,D.lead[0]),hi=Math.max(lo,Math.min(D.lead[1],span-1));
 return Math.round(lo+(hi-lo)*h281('lead|'+roll));
}
function makePlan281(v,kind,roll){
 const z=st281(),id=kind==='ext'?v.de:v.dh,D=dis281(id),t0=s.clock.ticks,span=12*v.k,L=lead281(D,span,roll);
 z.plan={n:++z.n,id,comp:kind,age:v.A2,k:v.k,t0,die:t0+span,dx:t0+span-L,L,c:+(kind==='ext'?v.ce:v.ch).toFixed(4),st:'wait'};
 return z.plan;
}
mortality258=function(...args){
 if(!s||s.dead)return B281.mortality258.apply(this,args);
 const keepMort=s.mort2581?{...s.mort2581}:undefined,keepCause=s.deathCause2758,age=s.age;
 roll281={age,used:null};
 let out,R=null;
 try{out=B281.mortality258.apply(this,args);}finally{R=roll281;roll281=null;}
 const v=R?.used;
 if(!v)return out;
 try{
  const z=rs281(),P=z?.plan;
  if(v.force){
   if(out&&P){P.st='dead';s.deathCause2758=end281(P);s.mort2581={...(s.mort2581||{}),ill281:P.id};}
   return out;
  }
  if(!out)return out;
  const comp=s.mort2581?.comp;
  let kind=null;
  if(!v.pend){
   if(comp==='health')kind='health';
   else if(comp==='ext'&&v.pe>0&&h281('sub|'+age)<v.pe/(v.pe+v.ef))kind='ext';
  }
  if(!kind){
   // Внезапная смерть: рак, найденный поздно, теперь приходит с диагнозом — причина среди внезапных.
   if(age>=C281.extFrom&&comp==='ext'&&!(s.illness?.name&&s.illness.severity==='тяжёлая')){
    const c=(mortality2581Causes||[]).find(c=>c.t===s.deathCause2758);
    if(c&&slowCause281(c))s.deathCause2758=fastCause281(age);
   }
   return out;
  }
  makePlan281(v,kind,age);
  if(keepMort)s.mort2581=keepMort;else delete s.mort2581;
  if(keepCause===undefined)delete s.deathCause2758;else s.deathCause2758=keepCause;
  return false;
 }catch(e){console.error(e);return out;}
};
function end281(P){
 const D=dis281(P.id);if(!D)return 'болезнь';
 return s.age>=85&&D.kind!=='frail'?'старость и '+D.end:D.end;
}

// ---------- Лечение: цена, шанс ----------
function profOf281(P,how){return how==='pal'?C281.pal:dis281(P.id).care;}
function quote281(P,how){
 const minor=s.age<18,prof=profOf281(P,how==='clinic'?'std':how);
 let pay=0,ded=0,mode='insurance',Q=null;
 try{
  if(typeof quote284==='function'&&typeof tab284==='function'&&tab284(s.country)){
   Q=quote284(prof);
   if(how==='clinic'){pay=Q.P*C281.paidMul;mode='clinic';}
   else if(Q.usNone){pay=Q.P;mode='self';}
   else{pay=Q.ins.pay;ded=Q.ins.ded;mode=Q.cov.by==='none'?'public':'insurance';}
  }
 }catch(e){console.error(e);}
 const r={pay:fin281(pay),ded:fin281(ded),mode,minor,Q,private:!!Q?.cov?.private};
 // 281 после проверки: частная страховка — «по страховке» и есть частная клиника (шанс клиники, оплата по share284).
 if(r.private&&how!=='clinic'&&how!=='pal')r.mode='private';
 // Ребёнок: родителям нечем заплатить — бесплатная помощь (как 284), шанс обычного лечения.
 r.free=minor&&how!=='clinic'&&r.pay>=.5&&!(typeof canPay23==='function'&&canPay23(r.pay));
 if(r.free){r.mode='minorFree';r.pay=0;r.ded=0;}
 return r;
}
function effHow281(how,q){return how==='insurance'&&q?.private?'clinic':how;}
function chance281(P,how){
 if(how==='pal')return 0;
 const D=dis281(P.id);if(!D||D.kind==='frail')return 0;
 let c=fin281(P.c);
 if(P.early)c+=C281.early*(1-c);
 if(how==='clinic')c+=paidFrac281()*(1-c);
 return Math.max(0,Math.min(.95,c));
}
// Платная клиника снимает долю риска: там, где лечат хорошо, — немного, где хуже — заметно.
function paidFrac281(cc=s?.country){return Math.max(0,C281.paid.base+(1-(illness281Country[cc]??.85))*C281.paid.slope);}
// «Только облегчить» сразу — когда шанс обычного лечения мал или возраст большой.
function palOk281(P){return dis281(P.id)?.kind==='frail'||fin281(P.c)<C281.palMax||s.age>=C281.palAge;}
function pct281(r){return Math.round(r*100)+'%';}
function canChoose281(P,how,q){
 if(how==='clinic'&&q.minor&&q.pay>=.5&&!(typeof canPay23==='function'&&canPay23(q.pay)))return 'Родителям не хватает денег';
 return '';
}
// Больничный, счёт по месяцам курса, часы и шанс. Начать лечение — только из окна, пункта или месяца (без ответа).
function choose281(how,auto=false){
 const z=rs281(),P=z?.plan;if(!P||P.st!=='dx'||s.dead)return false;
 const D=dis281(P.id),t=s.clock.ticks;
 if(how==='pal'&&!auto&&!palOk281(P))return false;
 const frail=D.kind==='frail',pal=how==='pal'||frail;
 const q=quote281(P,pal?'pal':how);
 if(!auto&&canChoose281(P,how,q))return false;
 const pr=chance281(P,pal?'pal':effHow281(how,q));
 P.how=pal?(frail&&how!=='pal'?'frail':'pal'):how;P.chT=t;P.pr=+pr.toFixed(4);
 P.win=pr>0&&h281('cure|'+P.n+'|'+P.t0)<pr;
 const months=pal?Math.max(1,Math.min(6,P.die-t-1)):Math.max(1,Math.min(D.months||1,P.die-t-1));
 P.end=t+months;P.st=pal?'pal':'treat';
 // Деньги: взрослому — счета 284 по месяцам курса (прогноз видит), ребёнку — родители сразу.
 let mtext='';
 if(q.pay>=.5){
  if(q.minor){
   const ok=typeof payExpense23==='function'&&payExpense23(q.pay,'Лечение: '+D.name,'ill281:'+P.n+':'+how);
   if(ok&&typeof useDed284==='function')useDed284(q.pay,q.ded);
   mtext=ok?fill281(T281.money.parents,{sum:money(q.pay)}):T281.money.minorFree;
  }else if(typeof addBill284==='function'){
   const parts=Math.max(1,Math.min(months,6)),part=q.pay/parts;
   for(let i=0;i<parts;i++){const b=addBill284(part,D.name,i?0:q.ded);if(b){b.due=t+1+i;b.ill281=P.n;}}
   mtext=fill281(T281.money.bill,{sum:money(q.pay)});
  }
 }else mtext=T281.money[q.mode]||T281.money.free;
 try{if(s.age>=18&&typeof startSick284==='function')calm282(()=>startSick284(pal?'Паллиативный уход':D.name,'средняя',months));}catch(e){console.error(e);}
 s.mood=clamp(s.mood+(pal?0:-1));
 const title=fill281(pal?T281.titles.pal:auto?T281.titles.auto:T281.titles.start,{D:D.name});
 let text;
 if(pal)text=frail?T281.frailRec:T281.pal;
 else{
  const sm=how==='clinic'?'clinic':q.mode;
  text=(auto?(T281.auto[sm]||T281.auto.insurance)+' ':'')+fill281(T281.start[sm]||T281.start.insurance,{months:spanM281(months),pct:pct281(pr),chance:T281.card.chanceWord[D.kind]||'шанс'});
 }
 rec281(title,text+(pal?'':mtext),true);
 try{if(typeof put306==='function')put306('ill281',{k:'ill281|'+P.n+'|'+P.t0,pick:{how:P.how,id:P.id,pr:P.pr,n:P.n},alt:alts281(P,how,q).map(a=>({how:a.how,pr:a.pr})),by:auto?'life':'player',w:3});}catch(e){console.error(e);}
 save();
 return true;
}
function alts281(P,how,q){
 const priv=!!q?.private;
 return ['insurance','clinic','pal'].filter(h=>h!==how&&!(h==='clinic'&&(priv||dis281(P.id)?.kind==='frail'))).map(h=>({how:h,pr:chance281(P,h==='insurance'?(priv?'clinic':'std'):h)}));
}
// Кнопка окна: лечение и уход занимают часы недели — решение игрока проходит окно «Неделя не сходится» (gate276).
// Автозапуск без ответа и хроника (+1 ч) — не решение, без окна.
function pick281(how){
 const P=rs281()?.plan;if(!P||P.st!=='dx'||s.dead)return false;
 const D=dis281(P.id),pal=how==='pal'||D?.kind==='frail',h=pal?C281.hours.pal:C281.hours.treat;
 const go=()=>choose281(how);
 if(typeof gate276==='function'&&!gate276({label:fill281(pal?T281.titles.pal:T281.titles.start,{D:D.name}),hours:h,area:'health',go,back:()=>illMenu281()}))return false;
 return go();
}
function spanM281(n){return typeof span273==='function'?span273(n):n+' мес.';}

// ---------- Месяц ----------
function tell281(P){
 const D=dis281(P.id),out=[],seen=new Set();
 const add=p=>{if(p&&p.alive&&!seen.has(p.id)&&out.length<C281.tell.max){seen.add(p.id);out.push(p);}};
 const ppl=(s.people||[]).filter(p=>p&&p.alive);
 add(typeof currentPartner==='function'?currentPartner():null);
 for(const p of ppl)if(['Мать','Отец'].includes(p.role))add(p);
 for(const p of ppl)if((p.bio27?.parents||[]).includes('player')&&p.age>=10)add(p); /* свои дети — по древу (роль хранится без ё) */
 for(const p of ppl)if(['Брат','Сестра'].includes(p.role)&&fin281(p.bond)>=40)add(p);
 for(const p of ppl.filter(p=>p.role==='Друг'&&fin281(p.bond)>=C281.tell.close).sort((a,b)=>fin281(b.bond)-fin281(a.bond)))add(p);
 try{calm282(()=>{for(const p of out)if(typeof rel==='function')rel(p,{affection:p===out[0]?2:1});});}catch(e){console.error(e);}
 const names=out.map(p=>p.name);
 const text=!out.length?fill281(T281.told.none):out.length===1?fill281(T281.toldOne[out[0].gender==='f'?'f':'m'],{N:names[0]}):fill281(T281.told.many,{N:names.slice(0,-1).join(', ')+' и '+names[names.length-1]});
 P.told=out.map(p=>p.id);
 if(out.length)s.mood=clamp(s.mood+C281.mood.told);
 rec281(fill281(T281.titles.told,{D:D.name}),text,false);
}
function diagnose281(P){
 const D=dis281(P.id),t=s.clock.ticks;
 P.st='dx';P.dxT=t;
 const left=Math.max(1,P.die-t);
 const stage=left<=6?T281.stage.late:left<=12?T281.stage.mid:T281.stage.early;
 s.mood=clamp(s.mood+C281.mood.dx);
 rec281(fill281(T281.titles.dx,{D:D.name}),fill281(T281.dx[D.kind]||T281.dx.cancer,{d:lc281(D.name),stage})+(P.early?' '+T281.early:''),true);
 tell281(P);
 if(!s.pending.some(q=>q?.type==='dx281'&&q.n===P.n))s.pending.push({type:'dx281',n:P.n,since:t});
}
function lc281(x){x=String(x||'');return /^ХОБЛ/.test(x)?x:x.charAt(0).toLowerCase()+x.slice(1);}
function outcome281(P){
 const D=dis281(P.id),z=st281(),t=s.clock.ticks;
 if(P.st==='treat'&&P.win){
  const chronic=['organ','vessel'].includes(D.kind);
  P.st=chronic?'chronic':D.kind==='tb'?'cured':'remit';P.outT=t;
  s.mood=clamp(s.mood+(chronic?C281.mood.chronic:C281.mood.remit));
  if(chronic){const c=z.chronic.find(c=>c.id===P.id);if(c)c.t=t;else z.chronic.push({id:P.id,t});} /* 281 после проверки: та же болезнь — одна запись */
  rec281(fill281(chronic?T281.titles.chronic:D.kind==='tb'?T281.titles.cured:T281.titles.remit,{D:D.name}),chronic?T281.chronic:(T281.remit[D.kind]||T281.remit.cancer),true);
  z.hist.push({id:P.id,t0:P.dxT,t,out:P.st,how:P.how});z.hist=z.hist.slice(-12);
  z.plan=null;
  return;
 }
 if(P.st==='treat'){
  P.st='pal';P.end=P.die;P.failT=t;
  s.mood=clamp(s.mood+C281.mood.fail);
  rec281(fill281(T281.titles.fail,{D:D.name}),T281.fail,true);
 }
}
function month281(){
 const z=rs281();if(!z?.plan||s.dead)return;
 if(stale281(s.age))return;
 const P=z.plan,t=s.clock.ticks;
 if(P.st==='wait'&&t>=P.dx&&t<P.die)diagnose281(P);
 else if(P.st==='dx'&&t>=fin281(P.dxT)+C281.choose)choose281('insurance',true);
 else if(P.st==='treat'&&t>=P.end)outcome281(P);
 if(P.st==='treat')s.mood=clamp(s.mood+C281.mood.treat);
 else if(P.st==='pal')s.mood=clamp(s.mood+C281.mood.pal);
}
autonomousMonth=function(...args){
 const out=B281.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead&&s.ill281)month281();}catch(e){console.error(e);}
 return out;
};

// ---------- Потолок здоровья, часы недели ----------
function drop281(t=s?.clock?.ticks){
 const P=rs281()?.plan;let d=0;
 // 281 после проверки: до итога курса потолок у всех исходов один (иначе он выдаёт исход заранее); расходятся — после.
 if(P&&['dx','treat','pal'].includes(P.st)){
  d=C281.ceil.treat;
  if(P.st==='pal'){const a=fin281(P.dxT??P.dx),span=Math.max(1,P.die-a);d=Math.max(d,C281.ceil.treat+(C281.ceil.end-C281.ceil.treat)*Math.max(0,Math.min(1,(t-a)/span)));}
 }
 const ch=new Set((rs281()?.chronic||[]).map(c=>c.id)).size;
 return d+Math.min(2,ch)*C281.ceil.chronic;
}
healthCeiling259=function(...args){
 const v=B281.healthCeiling259.apply(this,args);
 try{if(s&&s.ill281){const d=drop281();if(d>0)return Math.max(5,Math.round(v-d));}}catch(e){}
 return v;
};
function hours281(){
 const z=rs281();if(!z||s.dead)return 0;
 const P=z.plan;let h=0;
 if(P?.st==='treat')h+=C281.hours.treat;else if(P?.st==='pal')h+=C281.hours.pal;
 if(z.chronic.length)h+=C281.hours.chronic;
 return h;
}
if(B281.chronicCostHours25)chronicCostHours25=function(...args){
 const v=B281.chronicCostHours25.apply(this,args);
 try{return v+hours281();}catch(e){return v;}
};

// ---------- Хроническое после стабилизации: врач и лекарства каждый месяц (284, прогноз = факт) ----------
// Сумма на тике t — чистая функция; в начале месяца — счёт 284 на этот же тик (его списывает 284, строка «Лечение»),
// в будущих месяцах прогноза — своя строка с той же суммой.
function maint281(t=s?.clock?.ticks){
 const z=rs281();if(!z||s.dead||s.age<18||!z.chronic.length)return [];
 if(typeof price284!=='function'||typeof cover284!=='function'||!tab284(s.country))return [];
 const cov=cover284(),out=[];
 const seen=new Set();
 for(const c of z.chronic){
  if(!(c.t<t)||seen.has(c.id))continue;seen.add(c.id);
  const D=dis281(c.id);if(!D)continue;
  const P=price284(C281.maint);
  const pay=cov.private?0:cov.by==='none'?(cov.cc==='us'?P:P*.3):P*fin281(cov.copay);
  if(pay>=.5)out.push({id:c.id,name:D.name,pay});
 }
 return out;
}
function maintBilled281(t){return (s?.health284?.bills||[]).some(b=>b.due===t&&b.maint281);}
function maintBill281(){
 const t=s.clock.ticks;if(maintBilled281(t))return;
 for(const m of maint281(t)){const b=typeof addBill284==='function'?addBill284(m.pay,m.name,0):null;if(b){b.due=t;b.maint281=1;}}
}
function lines281(L){
 if(!L||L.minor||!s||s.dead)return L;
 try{
  const t=s.clock.ticks;
  if(!maintBilled281(t))for(const m of maint281(t))L.out.push({id:'ill281:'+m.id,label:fill281(T281.line.maint,{D:m.name}),v:m.pay,note:T281.line.maintNote});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;lifestyleBase282.lines27514=function(...args){return lines281(b.apply(this,args));};
}
// monthlyBudget — тот же месяц, что строки и прогноз: at27514(1).
if(typeof monthlyBudget==='function'){
 const b0=monthlyBudget;
 monthlyBudget=function(...args){
  const b=b0.apply(this,args);
  try{
   if(b&&s&&!s.dead&&s.ill281&&s.age>=18&&typeof at27514==='function'){
    const v=at27514(1,()=>maintBilled281(s.clock.ticks)?0:maint281(s.clock.ticks).reduce((n,m)=>n+m.pay,0));
    if(v>=.5){b.cost+=v;b.free-=v;b.ill281=v;}
   }
  }catch(e){console.error(e);}
  return b;
 };
}
if(typeof lifestyleBase282==='object'&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...args){try{if(s&&!s.dead&&s.ill281)maintBill281();}catch(e){console.error(e);}return b.apply(this,args);};
}

// ---------- Хронические обострения — от состояния ----------
function flareMul281(kind){
 const F=C281.flare;let m=F.base;
 const fat=fin281(s?.clock?.fatigue);
 for(const [lim,k] of F.tired)if(fat>=lim){m*=k;break;}
 if(F.baseTired&&fat>F.baseTired[0])m/=F.baseTired[1]; /* база уже ×1,5 выше 75 — не второй раз */
 const st=Math.min(F.strainMax,fin281(+s?.time276?.strain));m*=1+F.strain*st;
 const cap=typeof healthCeiling259==='function'?healthCeiling259():100,gap=Math.max(0,cap-fin281(s?.health));m*=1+F.gap*Math.min(20,gap);
 const fit=fin281(s?.health259?.fitness);
 if(['arthrosis','back','body'].includes(kind))m*=fit<F.fitLow?F.fitBody.low:fit>F.fitHigh?F.fitBody.high:1;
 if(['asthma','allergy'].includes(kind)&&fin281(s?.habits78?.smoke?.strength)>=2)m*=F.smoke;
 if(kind==='migraine'&&fin281(s?.habits78?.drink?.strength)>=2)m*=F.drink;
 if(['migraine','dermatitis'].includes(kind)&&fin281(s?.mood)<F.moodLow)m*=F.mood;
 return m;
}
// Почему — для записи: самое весомое из того, что сейчас есть.
function flareWhy281(kind){
 const F=C281.flare,T=T281.flare,fat=fin281(s?.clock?.fatigue),st=fin281(+s?.time276?.strain);
 const cap=typeof healthCeiling259==='function'?healthCeiling259():100,gap=Math.max(0,cap-fin281(s?.health));
 if(fat>=65)return T.tired;
 if(st>=2)return T.strain;
 if(['asthma','allergy'].includes(kind)&&fin281(s?.habits78?.smoke?.strength)>=2)return T.smoke;
 if(kind==='migraine'&&fin281(s?.habits78?.drink?.strength)>=2)return T.drink;
 if(gap>=10)return T.weak;
 if(['migraine','dermatitis'].includes(kind)&&fin281(s?.mood)<F.moodLow)return T.mood;
 return T.calm;
}
if(B281.chronicRisk25)chronicRisk25=function(q,...a){
 const v=B281.chronicRisk25.call(this,q,...a);
 try{return Math.min(C281.flare.max,v*flareMul281(q?.id));}catch(e){return v;}
};
if(B281.flareRisk315)flareRisk315=function(...a){
 const v=B281.flareRisk315.apply(this,a);
 try{return Math.min(C281.flare.max,v*flareMul281('body'));}catch(e){return v;}
};
let flare281=null;
if(typeof chronicFlare315==='function'){
 const b=chronicFlare315;
 chronicFlare315=function(...a){const prev=flare281;flare281='315';try{return b.apply(this,a);}finally{flare281=prev;}};
}
if(B281.chronicMonth25)chronicMonth25=function(...a){
 flare281=1;
 try{return B281.chronicMonth25.apply(this,a);}finally{flare281=null;}
};

// ---------- Записи ----------
const titles281=new Set();
function rec281(title,text,major){titles281.add(String(title).split(' · ')[0]);return log(title,text,'Здоровье',major);}
log=function(title,text,tag='',major=false,...rest){
 try{
  if(flare281&&title==='Симптомы вернулись'&&typeof text==='string'){
   const q=(s?.health25?.conditions||[]).find(q=>text.startsWith(chronicCatalog25[q.id]?.name||'\u0000'));
   const why=q?flareWhy281(q.id):'';
   if(why)text=text.replace(/\s*$/,'')+why;
  }else if(flare281==='315'&&typeof injury315T==='object'&&title===injury315T.titles?.flare&&typeof text==='string'){
   const why=flareWhy281('body');
   if(why)text=text.replace(/\s*$/,'')+why;
  }
 }catch(e){}
 return B281.log.call(this,title,text,tag,major,...rest);
};
const must281=['Диагноз','Ремиссия','Лечение не помогло','Состояние стабилизировали','Выздоровление'];
if(B281.mustFree277)mustFree277=function(title,...a){return must281.includes(String(title).split(' · ')[0])||B281.mustFree277.call(this,title,...a);};

// ---------- Окно «Диагноз» (карточка 273) ----------
function win281(P){
 const D=dis281(P.id);if(!D)return null;
 const t=s.clock.ticks,frail=D.kind==='frail',left=Math.max(1,P.die-t),opts=[],T=T281.card,L=T281.labels;
 const q=quote281(P,'std'),cq=quote281(P,'clinic'),months=Math.max(1,Math.min(D.months||1,left-1));
 const parts=Math.max(1,Math.min(months,6));
 const debt=x=>fin281(s.cash)+1e-6<x.pay/parts?' · '+T.pay.debt:fin281(s.cash)+1e-6<x.pay?' · '+T.pay.debtLater:'';
 const payTxt=x=>x.free?T.pay.minorFree:x.pay<.5?(x.mode==='private'?T.pay.private:T.pay.free):x.minor?fill281(T.pay.parents,{sum:money(x.pay)}):fill281(T.pay.pay,{sum:money(x.pay)})+debt(x);
 const pr=chance281(P,effHow281('insurance',q)),prc=chance281(P,'clinic');
 if(frail){
  opts.push({label:L.frailStd,hint:T.frailStd+' · '+payTxt(quote281(P,'pal')),fn:()=>pick281('frail')});
 }else{
  const lab=q.mode==='public'?L.public:q.mode==='self'?fill281(L.self,{sum:money(q.pay)}):q.mode==='private'?L.private:q.mode==='minorFree'?L.minorFree:L.insurance;
  opts.push({label:lab,hint:fill281(T.treatLine,{chance:T.chanceWord[D.kind],pct:pct281(pr),pay:payTxt(q),months:spanM281(months),h:C281.hours.treat}),fn:()=>pick281('insurance')});
  if(!q.private){
   const why=canChoose281(P,'clinic',cq);
   opts.push({label:fill281(L.clinic,{sum:money(cq.pay)}),hint:fill281(T.treatLine,{chance:T.chanceWord[D.kind],pct:pct281(prc),pay:payTxt(cq),months:spanM281(months),h:C281.hours.treat})+' · '+T.paidHint,disabled:!!why,why,fn:()=>pick281('clinic')});
  }
 }
 if(palOk281(P))opts.push({label:L.pal,hint:T.palHint,fn:()=>pick281('pal')});
 const text=fill281(T281.dx[D.kind]||T281.dx.cancer,{d:lc281(D.name),stage:''}).trim();
 const card={kind:'ill281',area:T.area,title:D.name,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[/^Лечение · /,/^Платная клиника · /,/^Только облегчить$/,/^Наблюдение и поддержка$/],settings:[],foot:[],text:false,sub:text};
  c.rows.push({label:T.why,value:fill281(T.whyV,{n:spanM281(left)}),note:frail?'':T281.stage[left<=6?'late':left<=12?'mid':'early']});
  if(typeof coverShort284==='function'&&q.Q)c.rows.push({label:'Страховка',value:coverShort284(q.Q.cov)});
  if(!frail)c.rows.push({label:T.chance,value:pct281(pr),note:T.chanceWord[D.kind]});
  c.more.push({title:T.how,text:fill281(T.howText,{paid:pct281(paidFrac281()),early:pct281(C281.early)})+(palOk281(P)?'':' '+T.palLater)});
  c.moreHint=T.how.toLowerCase();
  return c;
 }};
 return {title:fill281(T281.titles.dx,{D:D.name}),text,opts,card};
}
function show281(v){
 if(typeof nextCard273!=='undefined'){nextCard273=v.card;try{return show(v.title,v.text,v.opts);}finally{nextCard273=null;}}
 return show(v.title,v.text,v.opts);
}
function openWin281(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 const P=rs281()?.plan;
 if(!s||s.dead||!P||P.n!==q.n||P.st!=='dx')return skip();
 let v=null;try{v=win281(P);}catch(e){console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]===q)s.pending.shift();try{o.fn?.();}catch(e){console.error(e);}}}));
 return show281({...v,opts});
}
// Окно из пункта «Ожидают ответа» и из «Здоровья»: то же, без очереди.
function illMenu281(){
 const z=rs281(),P=z?.plan;
 if(P&&P.st==='dx'){const v=win281(P);if(v)return show281(v);}
 const T=T281.card,L=T281.labels,rows=[];
 const back=[{label:L.back,fn:()=>healthMenu()}];
 if(P&&live281(P)&&P.st!=='wait'){
  const D=dis281(P.id),st=P.st==='treat'?fill281(T.status.treat,{date:typeof month273==='function'?month273(P.end,monthOf273):''}):T.status[P.st]||'';
  return show(D.name,st,back);
 }
 const last=(z?.hist||[]).at(-1),ch=z?.chronic||[];
 const lines=[...ch.map(c=>dis281(c.id)?.name+' — '+T.status.chronic.toLowerCase()),...(last&&!ch.some(c=>c.id===last.id)?[dis281(last.id)?.name+' — '+(T.status[last.out]||'').toLowerCase()]:[])];
 return show(T.area,lines.join('\n'),back);
}

// Пункт «Ожидают ответа»: диагноз есть, лечение не выбрано.
function items281(){
 const P=rs281()?.plan;if(!s||s.dead||!P||P.st!=='dx')return [];
 const D=dis281(P.id),until=fin281(P.dxT)+C281.choose;
 return [{ref:{kind:'ill281',id:'dx:'+P.n},q:{status:'offered'},title:fill281(T281.item.title,{D:D.name}),note:fill281(T281.item.note,{date:typeof month273==='function'?month273(until,monthOf273):''}),expires:until}];
}
if(B281.decisionItems24)decisionItems24=function(...a){
 const list=B281.decisionItems24.apply(this,a);
 try{const add=items281();if(!Array.isArray(list)||!add.length)return list;return [...add,...list];}catch(e){console.error(e);return list;}
};
if(B281.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='ill281'?{status:'offered'}:B281.decisionRecord24.call(this,ref,...a);};
if(B281.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='ill281'?items281().some(i=>i.ref.id===ref.id):B281.decisionActive24.call(this,ref,...a);};
if(B281.openDecision24)openDecision24=function(kind,id,...a){return kind==='ill281'?illMenu281():B281.openDecision24.call(this,kind,id,...a);};
if(B281.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='ill281'?(decisionActive24(ref)?'snooze':null):B281.dismissKind59.call(this,ref,...a);};
if(B281.topic270)topic270=function(ref,q,...a){return ref?.kind==='ill281'?'ill281':B281.topic270.call(this,ref,q,...a);};

// «Здоровье и долгосрочная помощь»: болезнь первой строкой.
if(B281.healthOverview25)healthOverview25=function(...a){
 const z=rs281();
 const P=z?.plan,show0=show;
 const items=[];
 if(P&&live281(P)&&P.st!=='wait')items.push({label:fill281(T281.health.label,{D:dis281(P.id).name}),hint:T281.card.status[P.st]?fill281(T281.card.status[P.st],{date:typeof month273==='function'?month273(fin281(P.end),monthOf273):''}):'',fn:()=>illMenu281()});
 for(const c of z?.chronic||[])items.push({label:fill281(T281.health.chronicLabel,{D:dis281(c.id)?.name||''}),hint:T281.line.maintNote,fn:()=>illMenu281()});
 if(!items.length)return B281.healthOverview25.apply(this,a);
 let done=false;
 show=function(title,text,opts,...r){if(done)return show0(title,text,opts,...r);done=true;return show0(title,text,[...items,...(opts||[])],...r);};
 try{return B281.healthOverview25.apply(this,a);}finally{show=show0;}
};

// ---------- Мысль «первые признаки» (277.1) ----------
function signsOn281(){
 const P=rs281()?.plan;if(!P||P.st!=='wait'||s.age<14)return false;
 const t=s.clock.ticks;return t>=P.dx-C281.signs&&t<P.dx;
}
function early281(){
 const P=rs281()?.plan;if(!P||P.st!=='wait'||s.dead)return;
 P.early=true;P.dx=s.clock.ticks;
 diagnose281(P);
 const i=s.pending.findIndex(q=>q?.type==='dx281'&&q.n===P.n);if(i>=0)s.pending.splice(i,1);
 save();
 const v=win281(P);if(v)show281(v);
}
if(B281.candidateList2771)candidateList2771=function(...args){
 const out=B281.candidateList2771.apply(this,args);
 try{
  if(Array.isArray(out)&&s&&!s.dead&&signsOn281()){
   const P=rs281().plan,D=dis281(P.id);
   out.push({src:'signs281',key:'signs281:'+P.n,w:3,make:()=>({text:fill281(T281.signs[D.kind]||T281.signs.cancer),n:P.n,sub:'signs'})});
  }
 }catch(e){console.error(e);}
 return out;
};
if(B281.still2771)still2771=function(cur,...a){return cur?.src==='signs281'?signsOn281()&&rs281()?.plan?.n===cur.n:B281.still2771.call(this,cur,...a);};
if(B281.acts2771)acts2771=function(cur,...a){return cur?.src==='signs281'?(signsOn281()?[{label:T281.signs.btn,fn:()=>early281()}]:[]):B281.acts2771.call(this,cur,...a);};

// ---------- Финал 309: развилка «как лечиться» (журнал 306, вид ill281) ----------
// «Что было бы» — шанс другого варианта лечения той же болезни в тот же день (он записан в журнале при выборе), итог —
// по истории болезни завершённой жизни (H.ill281). Только чтение.
const B281f={forkView309:typeof forkView309==='function'?forkView309:null};
function forkOut281(H,r){
 const z=H?.ill281,n=r.pick?.n,id=r.pick?.id;if(!z)return '';
 const h=(z.hist||[]).find(x=>x.id===id&&x.t>=r.t&&x.out!=='stale');
 if(h)return T281.fork.out[h.out]||'';
 const P=z.plan;if(P&&(n==null||P.n===n)&&P.id===id&&(P.failT||P.st==='dead'&&P.how!=='pal'&&P.how!=='frail'))return T281.fork.out.fail;
 return '';
}
if(B281f.forkView309)forkView309=function(L,r,...a){
 if(r?.kind!=='ill281')return B281f.forkView309.call(this,L,r,...a);
 try{
  const age=r.a??L.ageAt(r.t);if(!(age>=16))return null;
  const D=dis281(r.pick?.id);if(!D||D.kind==='frail')return null;
  const how=r.pick.how,F=T281.fork,cw=T281.card.chanceWord[D.kind]||'шанс',pr0=+r.pick.pr||0;
  const alts=(r.alt||[]).filter(x=>x&&F.alt[x.how]);
  if(!alts.length)return null;
  const head=typeof f309fill==='function'?f309fill(finaleForkTexts309.head,{Y:r.y??L.yearAt(r.t),A:typeof f309yrs==='function'?f309yrs(age):age}):'';
  const kind=how==='pal'?'pal':r.by==='life'?'auto':how==='clinic'?'clinic':'insurance';
  const pick=fill281(F.pick[kind],{d:lc281(D.name),chance:cw,pct:pct281(pr0)})+(how==='pal'?'':forkOut281(L.H,r));
  const v={head,pick,alt:alts.map(x=>fill281(F.alt[x.how],{pct:pct281(+x.pr||0)})),what:'',label:typeof finaleUi309==='object'?finaleUi309.whatIf:'',who:null,r:!!r.r,money:false};
  const best=alts.filter(x=>x.how!=='pal').sort((x,y)=>(+y.pr||0)-(+x.pr||0))[0];
  if(how==='pal'){if(!best||!(best.pr>0))return null;v.what=fill281(F.what.treat,{chance:cw,pct:pct281(best.pr)});}
  else{
   const o=best&&Math.abs((+best.pr||0)-pr0)>=.01?best:null;if(!o)return null;
   v.what=fill281(o.pr>pr0?F.what.more:F.what.less,{A:fill281(F.alt[o.how],{pct:''}).replace(/\s*—\s*$/,''),chance:cw,pct:pct281(o.pr),pct0:pct281(pr0)});
  }
  return v;
 }catch(e){console.error(e);return null;}
};

// ---------- Продолжение 274: болезнь прежнего героя не переходит ----------
if(B281.transformLife274)transformLife274=function(F,...a){
 const out=B281.transformLife274.call(this,F,...a);
 try{if(F)delete F.ill281;}catch(e){console.error(e);}
 return out;
};
