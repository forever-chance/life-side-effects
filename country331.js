'use strict';
// Сборка 331 «Профиль страны и нормы» (бэклог п. 38, просьба 70 «Бедствия с домом»). Данные — country331-data.js.
//
//  • Профиль страны — одна таблица на 25 стран (country331): рабочая культура, семья, нормы 277.2, служба, природные
//    риски и страховка жилья. Читать только через norm331(cc, ключ, год): значение — число или шаги [[год, значение]].
//    Чего в профиле нет, norm331 берёт из прежних таблиц, не дублируя чисел: возраст первого брака — romance316Country,
//    уход от родителей — parents303Country, многопоколенный дом — elder311Country, подростки и вредное — teenUse289,
//    выпускные — student320Exam.
//  • norm2772 (277.2, была заготовкой 0) — нормы страны по осям work, family, faith, roles, eco, habits (−1…1).
//  • Нормы меняют решения и сцены:
//    1) мысль «когда свадьба» — родитель героя, возраст выше нормы брака страны родителя (316) + 2 года, давление
//       родни press; вес — press × (1 + тяга родителя к норме семьи normPull2772);
//    2) мысль «когда внуки» — в браке без детей, возраст выше возраста первого ребёнка страны;
//    3) развод — родители принимают тяжелее, где развод осуждают (напряжение div × 8 под calm) и мысль «так и не может
//       принять» (div от 0,35);
//    4) входящие предложения работы 297 — шанс месяца × частота смены работы страны (hop; бросок тот же один);
//    5) повышение — неполная ставка там, где принято сидеть допоздна, шанс ниже, сверх нормы недели — чуть выше;
//    6) отпуск — мысль «отпуск копится и сгорает» там, где его берут 20+ дней, и «здесь в отпуск уходят на неделю».
//    Плюс карточка «Как здесь принято» в «Найти действие».
//  • Бедствия с жильём (просьба 70): пожар, затопление, землетрясение, ураган, лесной пожар — шанс страны (risk, ‰ в год)
//    × район 288 (набережная, деревня, промзона); не чаще раза в 5 лет, бросок h2752. Своё жильё и съёмное (18+) —
//    окно через шлюз (q.type 'dis331', поле q.n — номер, не id): ремонт сразу (spend231 = кнопка), в рассрочку (счёт
//    bill32 с графиком — «Долги» и прогноз ведут его сами), оставить как есть (жильё дешевле); у съёмщика — купить вещи
//    заново, обойтись, переехать. Страховка — доля страны (ins, cat) по h2752 на жильё. Тяжёлое — жить нельзя 2–4 мес.:
//    у родных в городе или временное жильё (в сумме кнопки). У родителей, у близкого, в общежитии и детям — только запись.
//    Пункт «Ожидают ответа» 3 мес., дальше — как есть.
// Случайные числа игры не тратятся (h2752; rel — под calm282), отрисовка и окна не пишут. Старое сохранение и новая
// жизнь — первый месяц только снимок; продолжение 274 — заново.

const B331={autonomousMonth,log,transformLife274:typeof transformLife274==='function'?transformLife274:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 still2771:typeof still2771==='function'?still2771:null,acts2771:typeof acts2771==='function'?acts2771:null,
 endPair27579:typeof endPair27579==='function'?endPair27579:null,
 inboundOffer:typeof inboundOffer==='function'?inboundOffer:null,
 careerChance18:typeof careerChance18==='function'?careerChance18:null,
 actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,homeCost:typeof homeCost==='function'?homeCost:null,
 mustFree277:typeof mustFree277==='function'?mustFree277:null};
const C331=country331Cfg,T331=country331T;

// ---------- Профиль ----------
function fin331(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function step331(v,year){
 if(!Array.isArray(v))return v;
 if(!v.length)return null;
 let r=v[0][1];for(const [y,x] of v)if(year>=y)r=x;return r;
}
function year331(){return fin331(s?.year,2026);}
// norm331(cc, 'work.h' | 'fam.press' | 'fam.wed' | 'fam.leave' | 'fam.multi' | 'hab.alc' | 'axis.family' | 'draft' | 'risk.fire' …, год)
function norm331(cc,key,year){
 const P=country331[cc];if(!P||!key)return null;
 const y=Number.isFinite(year)?year:year331();
 const [a,b]=String(key).split('.');
 if(a==='fam'&&b==='wed'){const r=typeof romance316Country!=='undefined'&&romance316Country[cc];return r?r.wed:null;}
 if(a==='fam'&&b==='leave'){const r=typeof parents303Country!=='undefined'&&parents303Country[cc];return r?[r.m,r.f]:null;}
 if(a==='fam'&&b==='multi'){const r=typeof elder311Country!=='undefined'&&elder311Country[cc];return r?r.multi:null;}
 if(a==='hab'){const r=typeof teenUse289!=='undefined'&&teenUse289[cc];if(!r)return null;const v=r[b==='cig'?'cig':'alc'];return Array.isArray(v)?(v[0]+v[1])/200:null;}
 if(a==='axis'){
  let v=null;
  if(b==='work')v=2*fin331(step331(P.work.ot,y))-1;
  else if(b==='family')v=2*fin331(step331(P.fam.press,y))-1;
  else if(b==='habits'){const al=norm331(cc,'hab.alc',y),ci=norm331(cc,'hab.cig',y);v=al==null?0:(al+ci)-.6;}
  else v=fin331(step331(P.ax?.[b],y));
  return Math.max(-1,Math.min(1,Math.round(v*100)/100));
 }
 let o=P[a];
 if(b!=null)o=o&&typeof o==='object'&&!Array.isArray(o)?o[b]:undefined;
 return step331(o,y)??null;
}
// 277.2: нормы страны по осям — теперь из профиля (раньше 0).
norm2772=function(cc,axis,year){const v=norm331(cc,'axis.'+axis,year);return Number.isFinite(v)?v:0;};

// ---------- Состояние ----------
function t331(){return fin331(s?.clock?.ticks);}
function st331(){
 s.country331??={v:331,t0:null,last:-999,n:0,dis:null,hist:[],div:null};
 return s.country331;
}
function h331(k){return typeof h2752==='function'?h2752('331|'+k):.5;}
function calm331(fn){return typeof calm282==='function'?calm282(fn):fn();}
function mood331(d){if(!Number.isFinite(d)||!d)return;s.mood=Math.max(0,Math.min(100,fin331(s.mood,50)+d));}
function fill331(str,o={},g){
 return String(str||'').replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?o[k]:m);
}
function pick331(list,k){return Array.isArray(list)?list[Math.floor(h331(k)*list.length)%list.length]:list;}
function roleWord331(p){return p?.gender==='f'||p?.role==='Мать'?'Мама':'Папа';}
function name331(p){return typeof given27536==='function'?given27536(p):String(p?.name||'').split(' ')[0];}
function rec331(title,text,tag='Жилье',major=true){return log(title,text,tag,major);}

// ---------- Бедствия ----------
const kinds331=['fire','flood','quake','storm','wild'];
// Район 288 дома (homeArea288 уже отдаёт запись района, не id). Лесной пожар — только за городом: городок, деревня,
// зелёный пригород и дальняя окраина (у прежнего «пригорода» без района — да, у «центра» — нет).
function homeArea331(){
 if(typeof homeArea288!=='function')return null;
 const a=homeArea288();
 return typeof a==='string'&&typeof area288==='function'?area288(a):a&&typeof a==='object'?a:null;
}
function areaMul331(kind,a=homeArea331()){
 const A=C331.dis.area;
 if(kind==='wild'){
  if(!a)return s?.housing?.area==='center'?0:1;
  if(a.kind==='district'&&!A.wildIn.includes(a.type))return 0;
 }
 if(!a)return 1;
 return fin331((A[a.type]||A[a.kind]||{})[kind],1);
}
function rates331(cc,a){
 const out={};if(a===undefined)a=homeArea331();
 for(const k of kinds331)out[k]=Math.max(0,fin331(norm331(cc,'risk.'+k)))*areaMul331(k,a)/1000/12*fin331(C331.dis.rate,1);
 return out;
}
function homeKind331(){
 const h=s.housing||{};
 if(!h.active)return null;
 if(h.mode==='own'){const p=(s.properties||[]).find(p=>p.id===h.propertyId);return p&&!p.rented?'own':null;}
 if(h.mode==='rent'&&!(h.listing41?.dorm68))return 'rent';
 return 'other';
}
// Адрес героя: сменился — значит, переехали.
function homeKey331(){const h=s.housing||{};return [h.mode,h.city,h.listing41?.id||'',h.propertyId||''].join('|');} // без lease40: договор пересоздаётся и без переезда
function relHere331(){
 const city=typeof residenceCity==='function'?residenceCity():'',mate=typeof currentPartner==='function'?currentPartner():null;
 return (s.people||[]).find(p=>p&&p.alive!==false&&p.id!==mate?.id&&p.age>=18&&p.country===s.country
  &&(typeof kinTree27590==='function'?kinTree27590(p):typeof relative2757==='function'&&relative2757(p))
  &&(typeof personCity62==='function'?personCity62(p):p.city18)===city)||null;
}
function rentM331(){const d=(typeof districts!=='undefined'&&(districts.suburb||districts.center))||{rent:.36};return fin331(c().cost)*fin331(d.rent,.36)/12;}
// Что случится, если бросок выпал (чистая функция на тике t).
function disPlan331(t){
 const cc=s.country,R=rates331(cc);
 let sum=0;for(const k of kinds331)sum+=R[k];
 if(!(sum>0))return null;
 let r=h331('kind|'+t)*sum,kind=kinds331[0];
 for(const k of kinds331){r-=R[k];if(R[k]>0)kind=k;if(r<0)break;}
 const S=C331.dis.sev,x=h331('sev|'+t);
 const sev=x<S.p[0]?0:x<S.p[0]+S.p[1]?1:2;
 const mode=homeKind331(),h=s.housing||{};
 const plan={t,kind,sev,mode,cc,city:typeof residenceCity==='function'?residenceCity():'',home:homeKey331(),hm:h.mode||''};
 if(mode==='own'||mode==='rent'){
  const prop=mode==='own'?(s.properties||[]).find(p=>p.id===h.propertyId):null;
  // Доля 274 (share274): propertyValue — цена всего дома, ущерб — по доле.
  const sh=prop&&Number.isFinite(prop.share274)&&prop.share274>0&&prop.share274<1?prop.share274:1;
  const val=prop&&typeof propertyValue==='function'?fin331(propertyValue(prop))*sh:0;
  const frac=mode==='own'?S.own[sev]:0;
  const dmg=Math.round(mode==='own'?val*frac:fin331(c().cost)*S.rent[sev]);
  const key=prop?'p'+prop.id:'r'+(h.lease40||h.listing41?.id||'');
  const I=country331[cc]?.ins||[0,0],C=country331[cc]?.cat||[0,0];
  const ins=h331('ins|'+key)<I[mode==='own'?0:1];
  const ok=ins&&(kind==='quake'?h331('catq|'+key)<C[0]:kind==='flood'?h331('catf|'+key)<C[1]:true);
  const cover=ok?Math.round(dmg*C331.dis.pays):0;
  const months=sev===2?S.out[0]+Math.floor(h331('out|'+t)*(S.out[1]-S.out[0]+1)):0;
  const rel=months?relHere331():null;
  const temp=months&&!rel?Math.round(months*rentM331()):0;
  Object.assign(plan,{prop:prop?.id??null,val,frac,dmg,ins,ok,cover,months,rel:rel?.id??null,temp,cost:Math.max(0,dmg-cover)});
 }
 return plan;
}
function disChance331(t){
 const st=st331();
 if(st.t0==null||t-st.t0<C331.dis.start||t-fin331(st.last,-999)<C331.dis.gap||st.dis)return 0;
 const R=rates331(s.country);let p=0;for(const k of kinds331)p+=R[k];
 return p;
}
function disText331(P){
 let x=pick331(T331.what[P.kind]?.[P.sev]?[T331.what[P.kind][P.sev]]:T331.what.fire,'what|'+P.t);
 if(P.mode==='own'||P.mode==='rent'){
  x+=' '+(P.cover>0?fill331(T331.cover,{K:money(P.cover)}):P.ins?T331.coverPart:T331.coverNo);
  if(P.months)x+=' '+fill331(T331.out,{M:P.months});
 }else x+=' '+(T331.rec.other[P.hm]||T331.rec.other.host);
 return x;
}
// Съёмщик: пока жить нельзя, аренда за эти месяцы не берётся (homeCost на тиках from…to по тому же договору).
function outNow331(t=t331()){
 const o=s?.country331?.out;
 return !!o&&t>=o.from&&t<=o.to&&s.housing?.mode==='rent'&&homeKey331()===o.home;
}
function disMonth331(st,t){
 const p=disChance331(t);
 if(!(p>0)||h331('roll|'+t)>=p)return;
 const P=disPlan331(t);if(!P||!P.mode)return; // без жилья — нечему гореть
 st.last=t;st.n=(st.n||0)+1;P.n=st.n;
 rec331(T331.title[P.kind],disText331(P));
 mood331(C331.dis.sev.mood[P.sev]);
 if(P.mode==='rent'&&P.months)st.out={from:t+1,to:t+P.months,home:P.home};
 if((P.mode==='own'||P.mode==='rent')&&s.age>=18){
  P.until=t+C331.dis.term;st.dis=P;
  if(!s.pending.some(q=>q?.type==='dis331'&&q.n===P.n))s.pending.push({type:'dis331',n:P.n,since:t});
 }else st.hist.push({t,t0:t,kind:P.kind,sev:P.sev,mode:P.mode,pick:'other'}); // 334: t0
}
// Без ответа до срока — разрешённый вариант: своё — тяжёлое в рассрочку, иначе как есть; съёмное — обойтись
// (тяжёлое без родных — временное жильё в рассрочку).
function disExpire331(st,t){
 const P=st.dis;if(!P||t<P.until)return;
 apply331(P,P.mode==='own'?(P.sev===2?'parts':'keep'):'make',true);
}
// Переехали, пока окно ждёт (объявления, любой путь) — бедствие закрывается записью о переезде.
function moved331(){
 const st=s?.country331,P=st?.dis;if(!P||s.dead)return;
 if(homeKey331()!==P.home)apply331(P,'moved');
}
// Варианты окна (числа — те, что спишет apply331).
function disOpts331(P){
 const O=T331.opt,out=[],M=C331.dis.months,cash=fin331(s.cash);
 const relP=P.rel!=null?(s.people||[]).find(p=>p.id===P.rel&&p.alive!==false):null;
 const severe=P.sev===2;
 if(P.mode==='own'){
  const N=P.cost+P.temp,mon=Math.ceil(N/M);
  const short=cash+1e-6<N;
  out.push({label:fill331(O.now,{K:money(N)}),hint:O.hNow,disabled:short,why:short?O.noCash:undefined,fn:()=>apply331(P,'now')});
  if(N>0)out.push({label:fill331(O.parts,{K:money(mon)}),hint:fill331(O.hParts,{M,K:money(mon)}),fn:()=>apply331(P,'parts')});
  const loss=Math.round(P.val*P.frac);
  out.push({label:O.keep,hint:fill331(P.cover>0?O.hKeepIns:O.hKeep,{K:money(loss),I:money(P.cover)}),disabled:severe,why:severe?O.noKeep:undefined,fn:()=>apply331(P,'keep')});
 }else{
  const N=P.cost+P.temp,short=cash+1e-6<N;
  out.push({label:fill331(O.buy,{K:money(N)}),hint:O.hBuy,disabled:short,why:short?O.noCashRent:undefined,fn:()=>apply331(P,'buy')});
  const noRel=severe&&!relP;
  out.push({label:severe?O.stay:O.make,hint:severe?O.hStay:O.hMake,disabled:noRel,why:noRel?O.noRel:undefined,fn:()=>apply331(P,'make')});
  out.push({label:O.moveOut,hint:O.hMove,fn:()=>apply331(P,'move')});
 }
 return out;
}
function bill331(amount,title){
 const N=C331.dis.months,T=s.clock.ticks,amt=Math.round(amount);
 if(!(amt>0))return null;
 const d={id:id16('bill32'),type:'bill32',billKind32:'disaster331',creditor32:title||T331.rec.parts,country:s.country,
  balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}]};
 d.repayment35={id:id16('plan331'),status:'active',remaining:amt,monthly:amt/N,next:T+1,expectedEnd:T+N,missed:0,history:[]};
 d.status32='scheduled';
 s.debts=s.debts||[];s.debts.push(d);
 return d;
}
function apply331(P,how,late){
 const st=st331();
 if(!st.dis||st.dis.n!==P.n)return;
 const R=T331.rec,N=P.cost+P.temp,M=C331.dis.months;
 const where=P.rel!=null?R.wRel:R.wRent;
 const temp=P.months?fill331(R.tTemp,{W:where}):'';
 const close=()=>{
  st.dis=null;
  st.hist.push({t:t331(),t0:P.t,kind:P.kind,sev:P.sev,mode:P.mode,pick:how,late:!!late}); // 334: t0 — месяц бедствия (t — месяц ответа)
  st.hist=st.hist.slice(-20);
  const i=s.pending.findIndex(q=>q?.type==='dis331'&&q.n===P.n);if(i>=0)s.pending.splice(i,1);
 };
 // «Переехать насовсем»: объявления; запись — когда правда переехали (moved331), до срока пункт остаётся.
 if(how==='move'){
  P.moveWait=true;
  const i=s.pending.findIndex(q=>q?.type==='dis331'&&q.n===P.n);if(i>=0)s.pending.splice(i,1);
  save();
  if(typeof housingSearch41==='function')return housingSearch41('rent');
  return;
 }
 let title='',text='';
 if(how==='now'){spend231(N,R.now);title=R.now;text=fill331(R.tNow,{K:money(N)})+temp;}
 else if(how==='parts'){bill331(N);title=R.parts;text=(late?R.tLate2:'')+fill331(R.tParts,{M,K:money(Math.ceil(N/M))})+temp;}
 else if(how==='keep'||how==='moved'&&P.mode==='own'){
  const p=(s.properties||[]).find(p=>p.id===P.prop);
  if(p&&P.frac>0&&Number.isFinite(p.price))p.price=Math.round(p.price*(1-Math.min(.9,P.frac*C331.dis.keep)));
  if(P.cover>0){s.cash=fin331(s.cash)+P.cover;if(s.clock)s.clock.income=fin331(s.clock.income)+P.cover;}
  title=how==='moved'?R.move:R.keep;
  text=how==='moved'?R.tMoved:(late?R.tLate:R.tKeep)+(P.cover>0?' '+fill331(R.tIns,{K:money(P.cover)}):'');
  if(how==='keep')mood331(-2);
 }
 else if(how==='buy'){spend231(N,R.buy);title=R.buy;text=fill331(R.tBuy,{K:money(N)})+temp;}
 else if(how==='make'){
  title=R.make;text=late?R.tLate:R.tMake;
  if(P.months){if(P.rel==null&&P.temp>0){bill331(P.temp,R.tempBill);text+=fill331(R.tTempBill,{M,K:money(Math.ceil(P.temp/M))});}else text+=temp;}
  mood331(-2);
 }
 else if(how==='moved'){title=R.move;text=R.tMoved;}
 close();
 rec331(title,text,'Жилье',false);
}
function disWin331(P){
 const opts=disOpts331(P),Cd=T331.card;
 const text=disText331(P);
 const D=typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(P.until,monthOf273):'';
 const card={kind:'dis331',area:Cd.area,title:T331.title[P.kind],h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[],settings:[],foot:[],text:false,sub:text};
  c.rows.push({label:Cd.dmg,value:money(P.dmg)});
  c.rows.push({label:Cd.cover,value:P.cover>0?money(P.cover):P.ins?T331.coverPart:T331.coverNo});
  if(P.months)c.rows.push({label:Cd.out,value:(P.rel!=null?Cd.inBy:fill331(Cd.inRent,{K:money(P.temp)}))+(P.mode==='rent'?' · '+Cd.noRent:'')});
  c.rows.push({label:'',value:fill331(P.sev===2&&P.mode==='own'?Cd.hintParts:Cd.hint,{D})});
  return c;
 }};
 return {title:T331.title[P.kind],text,opts:[...opts,{label:T331.opt.later,hint:fill331(T331.opt.hLater,{D}),fn:()=>{}}],card};
}
function show331(v){
 if(typeof nextCard273!=='undefined'){nextCard273=v.card;try{return show(v.title,v.text,v.opts);}finally{nextCard273=null;}}
 return show(v.title,v.text,v.opts);
}
function openWin331(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 const P=s?.country331?.dis;
 if(!s||s.dead||!P||P.n!==q.n||P.moveWait)return skip();
 const v=disWin331(P);
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]===q)s.pending.shift();try{return o.fn?.();}catch(e){console.error(e);}}}));
 return show331({...v,opts});
}
function disMenu331(){const P=s?.country331?.dis;if(P)return show331(disWin331(P));}
// Пункт «Ожидают ответа» — до срока (и после «Переехать насовсем», пока не переехали).
function items331(){
 const P=s?.country331?.dis;if(!s||s.dead||!P)return [];
 const D=typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(P.until,monthOf273):'';
 return [{ref:{kind:'dis331',id:'dis:'+P.n},q:{status:'offered'},title:fill331(T331.item.title,{T:T331.title[P.kind]}),note:fill331(T331.item.note,{D}),expires:P.until}];
}
if(B331.decisionItems24)decisionItems24=function(...a){
 const list=B331.decisionItems24.apply(this,a);
 try{const add=items331();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B331.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='dis331'?{status:'offered'}:B331.decisionRecord24.call(this,ref,...a);};
if(B331.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='dis331'?items331().some(i=>i.ref.id===ref.id):B331.decisionActive24.call(this,ref,...a);};
if(B331.openDecision24)openDecision24=function(kind,id,...a){return kind==='dis331'?disMenu331():B331.openDecision24.call(this,kind,id,...a);};
if(B331.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='dis331'?(decisionActive24(ref)?'snooze':null):B331.dismissKind59.call(this,ref,...a);};
if(B331.topic270)topic270=function(ref,q,...a){return ref?.kind==='dis331'?'dis331':B331.topic270.call(this,ref,q,...a);};
// Аренда за месяцы «жить нельзя» не берётся: та же функция для месяца, строк «Финансов», прогноза и monthlyBudget.
if(B331.homeCost)homeCost=function(...a){
 try{if(outNow331())return 0;}catch(e){}
 return B331.homeCost.apply(this,a);
};
// Переезд любым путём, пока окно ждёт, — закрывает бедствие.
for(const k of ['rentHouse41','moveHome','mortgageBuy43','finishMove16']){
 if(typeof window[k]!=='function'&&typeof globalThis[k]!=='function')continue;
 const f=globalThis[k];
 globalThis[k]=function(...a){const r=f.apply(this,a);try{moved331();}catch(e){console.error(e);}return r;};
}
const must331=new Set(Object.values(T331.title));
if(B331.mustFree277)mustFree277=function(title,...a){return must331.has(String(title))||B331.mustFree277.call(this,title,...a);};

// ---------- Месяц ----------
function month331(){
 if(!s||s.dead||!s.clock)return;
 const st=st331(),t=t331();
 if(st.mt===t)return;
 st.mt=t;
 if(st.t0==null){st.t0=t;return;} // мягкий вход: только снимок
 moved331();
 disExpire331(st,t);
 disMonth331(st,t);
}
autonomousMonth=function(...args){
 const out=B331.autonomousMonth.apply(this,args);
 try{month331();}catch(e){window.__err331=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Мысли (277.1): давление родни, развод, отпуск ----------
const srcs331=['press331','div331','vac331'];
function parents331(){
 const tie=p=>typeof tie303==='function'?tie303(p):'even';
 return (s.people||[]).filter(p=>p&&p.alive!==false&&['Мать','Отец'].includes(p.role)&&tie(p)!=='broken'&&!(typeof jailed303==='function'&&jailed303(p)));
}
function hasKids331(){return (s.people||[]).some(p=>p&&p.alive!==false&&['Сын','Дочь','Ребенок'].includes(p.role)&&(typeof ownChild53!=='function'||ownChild53(p)));}
// Давление родителя P: вид 'marry' / 'kids' или null.
function pressKind331(P){
 if(!P||s.age<18)return null;
 const cc=P.country||s.country,y=year331(),press=fin331(norm331(cc,'fam.press',y));
 if(press<C331.press.min)return null;
 const mate=typeof currentPartner==='function'?currentPartner():null;
 if(!mate?.married){
  const wed=norm331(cc,'fam.wed',y);if(!Array.isArray(wed))return null;
  const age=fin331(wed[s.gender==='m'?0:1],30);
  return s.age>=age+C331.press.gap&&s.age<age+15?'marry':null;
 }
 if(hasKids331()||s.childrenWish==='no'||mate.noKids27561||s.familyLife?.birth)return null;
 if(s.gender==='f'?s.age>=45:s.age>=55)return null;
 const k=fin331(norm331(cc,'fam.kids',y),29);
 return s.age>=k+C331.press.gap?'kids':null;
}
function pressW331(P){
 const press=fin331(norm331(P.country||s.country,'fam.press',year331()));
 const pull=typeof normPull2772==='function'?fin331(normPull2772(P,'family')):0;
 return Math.max(.1,press*(1+pull));
}
// Последний отдых: поездка (tripEnd2771) или «Отпуск дома» (travel86 stayHome86 — tripEnd2771 его не считает).
function rest331(){
 let e=typeof tripEnd2771==='function'?tripEnd2771():-1;
 for(const x of s?.travel52?.trips||[])if(x&&x.stayHome86&&['completed','interrupted'].includes(x.status)&&Number.isFinite(x.closed))e=Math.max(e,x.closed);
 return e;
}
function vacKind331(){
 if(!s.job||s.age<18)return null;
 if(typeof travelActive52==='function'&&travelActive52())return null;
 const t=t331(),vac=fin331(norm331(s.country,'work.vac')),V=C331.vac;
 const end=rest331();
 const away=t-(end>=0?end:fin331(s.country331?.t0,t)-12);
 const worked=fin331(s.job.tenure)*12; // стаж на месте — целые годы (game.js)
 if(vac>=V.min&&away>=V.mo&&worked>=V.mo)return 'vac';
 if(vac<=V.low&&away>=V.moLow&&worked>=V.moLow)return 'vacLow';
 return null;
}
function thoughtCands331(){
 const out=[];if(!s||s.dead||s.age<18)return out;
 for(const P of parents331()){
  const k=pressKind331(P);if(!k)continue;
  out.push({src:'press331',key:'press331:'+P.id,w:pressW331(P),make:()=>({sub:k,pid:P.id,text:fill331(pick331(T331.th[k],'th|'+k+'|'+P.id+'|'+s.year),{R:roleWord331(P)},P.gender==='f'||P.role==='Мать'?'f':'m')})});
 }
 const d=s.country331?.div;
 if(d&&t331()-d.t<=12){
  const P=(s.people||[]).find(p=>p.id===d.pid&&p.alive!==false);
  if(P)out.push({src:'div331',key:'div331:'+P.id,w:1,make:()=>({sub:'div',pid:P.id,text:fill331(pick331(T331.th.div,'thd|'+P.id),{R:roleWord331(P)},P.gender==='f'||P.role==='Мать'?'f':'m')})});
 }
 const v=vacKind331();
 if(v)out.push({src:'vac331',key:'vac331',w:.8,make:()=>({sub:v,text:pick331(T331.th[v],'thv|'+s.year)})});
 return out;
}
function acts331(cur){
 const B=T331.th.btn,out=[];
 try{
  const p=cur.pid!=null?(s.people||[]).find(x=>x.id===cur.pid&&x.alive!==false):null;
  if(p&&typeof meetingsMenu53==='function')out.push({label:fill331(B.talk,{N:name331(p)}),fn:()=>meetingsMenu53(p.id)});
  if(cur.sub==='vac'||cur.sub==='vacLow'){
   const why=typeof why2771==='function'?why2771('travel52'):'';
   out.push({label:B.travel,hint:why||undefined,disabled:!!why,fn:()=>launch2771('travel52')});
  }
 }catch(e){console.error(e);}
 return out;
}
function still331(cur){
 if(!s||s.dead)return false;
 if(cur.src==='press331'){const P=(s.people||[]).find(x=>x.id===cur.pid&&x.alive!==false);return !!P&&pressKind331(P)===cur.sub;}
 if(cur.src==='div331'){const d=s.country331?.div;return !!d&&d.pid===cur.pid&&t331()-d.t<=12;}
 if(cur.src==='vac331')return vacKind331()===cur.sub;
 return true;
}
if(B331.candidateList2771)candidateList2771=function(...args){
 const out=B331.candidateList2771.apply(this,args);
 // Кнопка есть всегда (родитель — «Поговорить», отпуск — «Поездки»); acts331 здесь не зовём: why2771 → actionCatalog24
 // заводит состояние (students68) — подбор мыслей идёт и при отрисовке.
 try{if(Array.isArray(out))out.push(...thoughtCands331());}catch(e){console.error(e);}
 return out;
};
if(B331.still2771)still2771=function(cur,...a){if(!srcs331.includes(cur?.src))return B331.still2771.call(this,cur,...a);try{return still331(cur);}catch(e){return true;}};
if(B331.acts2771)acts2771=function(cur,...a){if(!srcs331.includes(cur?.src))return B331.acts2771.call(this,cur,...a);return acts331(cur);};

// ---------- Развод: родители по норме страны ----------
if(B331.endPair27579)endPair27579=function(P,...a){
 const wed=!!P?.married;
 const out=B331.endPair27579.call(this,P,...a);
 try{
  if(wed&&P&&!P.married&&P.divorced&&s&&!s.dead&&s.age>=18){
   const ps=parents331();let top=null,best=-1;
   for(const q of ps){
    const div=fin331(norm331(q.country||s.country,'fam.div'));
    const add=Math.round(div*C331.div.strain*(1+Math.max(0,typeof normPull2772==='function'?fin331(normPull2772(q,'family')):0)));
    if(add>0)calm331(()=>rel(q,{strain:add}));
    if(div>=C331.div.thought&&div>best){best=div;top=q;}
   }
   if(top)st331().div={pid:top.id,t:t331()};
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Работа: смена работы и повышение ----------
if(B331.inboundOffer&&typeof offers297!=='undefined')inboundOffer=function(...a){
 const hop=fin331(norm331(s?.country,'work.hop'),1),b0=offers297.base;
 offers297.base=b0*hop;
 try{return B331.inboundOffer.apply(this,a);}finally{offers297.base=b0;}
};
// Множитель шанса повышения по культуре работы (чистая).
function promoMul331(){
 if(!s?.job)return 1;
 const ot=fin331(norm331(s.country,'work.ot')),h=fin331(norm331(s.country,'work.h'),40),wh=fin331(s.workHours,h);
 const P=C331.promo,r=wh/h;
 if(r<P.part)return 1-P.partCut*ot;
 if(r>=P.over)return 1+P.overUp*ot;
 return 1;
}
if(B331.careerChance18)careerChance18=function(kind,...a){
 const e=B331.careerChance18.call(this,kind,...a);
 try{
  if(kind==='promotion'&&e&&Number.isFinite(e.probability)){
   const m=promoMul331();
   if(m!==1){e.probability=Math.max(0,Math.min(.95,e.probability*m));if(typeof e.factors==='string')e.factors+=m<1?(fin331(norm331(s.country,'work.ot'))>=.5?', неполная ставка там, где принято сидеть допоздна':', неполная ставка'):', вы работаете дольше нормы';}
  }
 }catch(err){console.error(err);}
 return e;
};

// ---------- Карточка «Как здесь принято» ----------
function lvl331(v,n){return Math.max(0,Math.min(n-1,Math.floor(fin331(v)*n)));}
function countryRows331(cc){
 const K=T331.cc,y=year331(),rows=[];
 const P=country331[cc];if(!P)return rows;
 rows.push({label:K.week,value:fill331(K.weekV,{H:norm331(cc,'work.h',y)})});
 rows.push({label:K.ot,value:K.otV[lvl331(norm331(cc,'work.ot',y),4)]});
 rows.push({label:K.vac,value:fill331(K.vacV,{D:norm331(cc,'work.vac',y)})});
 const hop=fin331(norm331(cc,'work.hop',y),1);rows.push({label:K.hop,value:K.hopV[hop<.9?0:hop>1.1?2:1]});
 const wed=norm331(cc,'fam.wed',y);if(Array.isArray(wed))rows.push({label:K.wed,value:fill331(K.wedV,{M:Math.round(wed[0]),F:Math.round(wed[1])})});
 rows.push({label:K.kids,value:fill331(K.kidsV,{A:Math.round(fin331(norm331(cc,'fam.kids',y)))})});
 const lv=norm331(cc,'fam.leave',y);if(Array.isArray(lv)){const a=lv.filter(Number.isFinite);if(a.length)rows.push({label:K.home,value:fill331(K.homeV,{A:Math.round(a.reduce((x,z)=>x+z,0)/a.length)})});}
 const mu=norm331(cc,'fam.multi',y);if(mu!=null)rows.push({label:K.multi,value:K.multiV[mu?1:0]});
 rows.push({label:K.press,value:K.pressV[lvl331(norm331(cc,'fam.press',y),4)]});
 rows.push({label:K.div,value:K.divV[lvl331(norm331(cc,'fam.div',y),4)]});
 const dr=fin331(norm331(cc,'draft',y));rows.push({label:K.draft,value:dr>0?fill331(K.draftV,{M:dr,W:K.draftWho[norm331(cc,'who',y)]||K.draftWho.m}):K.draftNo,note:step331(P.how,y)||''});
 const ex=typeof student320Exam!=='undefined'&&student320Exam[cc];if(ex)rows.push({label:K.exam,value:ex[0]});
 const al=norm331(cc,'hab.alc',y),ci=norm331(cc,'hab.cig',y);if(al!=null)rows.push({label:K.smoke,value:fill331(K.smokeV,{A:Math.round(al*100),C:Math.round(ci*100)})});
 const R=kinds331.map(k=>[k,fin331(norm331(cc,'risk.'+k,y))]).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=1);
 rows.push({label:K.risk,value:R.length?R.slice(0,2).map(x=>K.riskV[x[0]]).join(', '):K.riskLow});
 rows.push({label:K.ins,value:fill331(K.insV,{P:Math.round(fin331(P.ins?.[0])*100)})});
 return rows;
}
function countryMenu331(cc){
 cc=cc||s.country;const K=T331.cc,P=country331[cc];
 const sub=fill331(K.sub,{C:typeof inCountry27536==='function'?inCountry27536(cc):cc});
 const rows=countryRows331(cc);
 const card={kind:'country331',area:K.title,title:K.title,h2:'hide',build:()=>({rows,need:[],more:[{title:K.more,text:fill331(K.moreT,{L:K.conf[P?.c]||'',S:P?.src||''})}],moreHint:K.more.toLowerCase(),main:[],settings:[],foot:[],text:false,sub})};
 const text=sub+'\n'+rows.map(r=>r.label+': '+r.value).join('\n');
 return show331({title:K.title,text,opts:[{label:'Закрыть',fn:()=>closeModal()}],card});
}
if(B331.actionCatalog24)actionCatalog24=function(...a){
 const list=B331.actionCatalog24.apply(this,a);
 try{list.push({id:'country331',group:'Переезды',label:T331.cc.action,keywords:'страна нормы как принято культура работа отпуск свадьба дети развод армия служба призыв бедствия страховка климат',reason:'',fn:()=>countryMenu331()});}catch(e){console.error(e);}
 return list;
};

// ---------- Продолжение 274: заново ----------
if(B331.transformLife274)transformLife274=function(F,...rest){
 const out=B331.transformLife274.call(this,F,...rest);
 try{if(F)delete F.country331;}catch(e){console.error(e);}
 return out;
};
