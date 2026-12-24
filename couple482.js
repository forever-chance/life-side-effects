'use strict';
// 482 «Самостоятельная пара» (замер 24.12, report-2412 §6.4). Числа и слова — couple482-data.js.
//
// Пассивный герой на «Самостоятельности» 325 «немного» женился — и жил у родителей до старости: «своё жильё» 385.1 шло
// только на «заметно» и только по цели, «жить вместе» 386 — только к себе. Теперь на «немного» и «заметно»:
//  • пара сама съезжает от родителей — через полгода после свадьбы (или через год пары) герой задумывает «Свой план»
//    385: снять жильё вдвоём по карману (тот же rentHouse41, объявление «по карману» 275.25 выбрано в месяц решения;
//    партнёр едет с вами — rentTogether288) или переехать к партнёру (тот же toPartnerAsk377: его согласие — его бросок
//    h2752). План — общий с 385: s.plans385.plan с меткой x.c482, пункт «Свой план · …», отмена, цена строкой «Финансов»
//    в месяц шага, прогноз 27514 видит решение месяца шага (деньги к началу месяца и согласие партнёра) и месяцы после
//    него при новом жилье (партнёр живёт с вами, договорённость о быте family54) — прогноз = факт;
//  • раз в год, когда хочет детей герой или партнёр (wantKids27547), — сам предлагает год подготовки («Предложить год
//    подготовки» 323 — kidsAsk323, та же проверка kidsWhy323, тот же уговор 275.86); год подготовки позади — пробует
//    завести ребёнка (кнопка «Попробовать в этом месяце»); ЭКО — только на «заметно», по карману с запасом, ценой кнопки;
//  • родители, у которых живёт женатая пара, напоминают о своём доме — мысль 277.1 (на любом уровне).
// Решения — записью «Вы решили сами · …» (источник plans385: ответ). Случайные числа игры не тратятся (h2752, calm385);
// отрисовка не пишет; s.couple482 заводит только месяц. План 482 живёт в s.plans385 — без 385 (под webdriver без
// __plans385On) 482 тоже молчит. Под navigator.webdriver без window.__couple482On всё выключено.
const B482={};
for(const k of ['autonomousMonth','gone385','ready385','cost385','due385','asHome385','doHome385','forecast27514',
 'candidateList2771','still2771','acts2771','transformLife274'])
 B482[k]=typeof window[k]==='function'?window[k]:null;
const C482=couple482Cfg,T482=couple482T;
const Z482={fc:null};

function wd482(){try{return !!navigator.webdriver;}catch(e){return false;}}
function flag482(){
 if(!s||s.dead||!s.clock)return false;
 try{if(wd482()&&!window.__couple482On)return false;}catch(e){}
 return true;
}
function on482(){return flag482()&&typeof on385==='function'&&on385();}
function t482(){return s?.clock?.ticks??0;}
function fin482(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h482(k){return typeof h2752==='function'?h2752('482|'+k):.5;}
function lvl482(){try{return typeof lvl325==='function'?lvl325():'off';}catch(e){return 'off';}}
function lvOk482(list=C482.levels){return list.includes(lvl482());}
function fill482(t,o={}){
 const f=s?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>f?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function mc482(){try{return Math.max(1,c().cost/12);}catch(e){return 1;}}
function st482(){const z=s.couple482??={v:482,t0:t482(),mt:null,kT:null,fert:null,n:{}};z.n??={};return z;}
function partner482(){try{return typeof currentPartner==='function'?currentPartner():null;}catch(e){return null;}}
function c482(pl){return !!pl&&!!pl.x&&!!pl.x.c482;}
function anyone482(id){return id&&typeof living==='function'?living(id):null;}

// Сколько месяцев пара вместе (в браке — со свадьбы 359, если она записана; иначе — с года начала пары).
function pairMonths482(P){
 const t=t482(),w=P?.wed359?.t;
 if(P?.married&&Number.isFinite(Number(w)))return t-Number(w);
 return (fin482(s.year)-fin482(P?.partnerSince,s.year))*12;
}
function couple482(P){
 if(!P||P.alive===false||fin482(P.age)<18||P.country!==s.country)return false;
 if(P.custody145?.status==='serving')return false;
 return pairMonths482(P)>=(P.married?C482.wed:C482.pair);
}
// Роль партнёра в дательном: «мужу», «жене», «партнёру», «партнёрше».
function dat482(P){return P.married?(P.gender==='f'?'жене':'мужу'):(P.gender==='f'?'партнёрше':'партнёру');}
function why482(P){return P.married?(s.gender==='f'?T482.why.wedF:T482.why.wed):T482.why.pair;}

// ---------- 1. Своё жильё вдвоём: кандидаты ----------
// Объявление «по карману» (275.25, как 385.1): квартира в городе героя, спален хватает на детей, переезд и залог — с
// запасом home.keep месяцев расходов. Рынок 41 — под calm385 тем же ключом, что 385 (Math.random игры не тратится).
function kids482(P){
 let n=0;try{n=typeof kids377==='function'?kids377().length:0;}catch(e){n=0;}
 try{if(P&&typeof stepKids377==='function')n+=stepKids377(P).length;}catch(e){} /* дети партнёра 363, которые живут с ним (как need377) */
 return n;
}
// Партнёр рядом: та же страна и город, не под стражей.
function here482(P){
 if(!P||P.alive===false||P.country!==s.country)return false;
 try{if(typeof jailed377==='function'?jailed377(P):P.custody145?.status==='serving')return false;}catch(e){return false;}
 // Партнёр сам собрался переезжать (план autonomy55 «home») — не задумываем и не везём.
 if(P.agency55?.plan&&P.agency55.plan.kind==='home'&&P.agency55.plan.status==='active')return false;
 try{return (typeof city377==='function'?city377(P):P.city18)===residenceCity();}catch(e){return false;}
}
function busy482(P,t){try{return typeof busy377==='function'?!!busy377(P,t):false;}catch(e){return false;}}
function pick482(P){
 let cap=0;try{cap=typeof rentCap27525==='function'?rentCap27525():0;}catch(e){cap=0;}
 const need=1+Math.ceil(kids482(P)/2),room=cashStart385()-C482.home.keep*mc482();
 const m=typeof market41==='function'?calm385('mk|flat|'+t482(),()=>market41('rent','flat')):null;
 const used=s.housingMarket41?.used||[];
 const L=(m?.listings||[]).filter(q=>q&&!used.includes(q.id)&&!String(q.area||'').includes('~')&&q.rent<=cap*C482.home.share&&fin482(q.bedrooms,1)>=need);
 L.sort((a,b)=>a.rent-b.rent||(a.id<b.id?-1:1));
 for(const q of L)if(homeMove385(q)<=room)return {q:JSON.parse(JSON.stringify(q)),city:q.city};
 return null;
}
// Без брака снять вдвоём — только когда партнёр правда готов (как «съехаться» 323); в браке — без сильной ссоры.
function trustOk482(P){
 if(P.married||P.cohabit)return fin482(P.inner?.strain)<=C482.strainWed;
 return fin482(P.inner?.trust)>=C482.trust&&fin482(P.inner?.strain)<=C482.strain;
}
function homeCand482(P){
 if(!s.job||pets385()||!trustOk482(P)||!here482(P))return null;
 const hx=pick482(P);if(!hx)return null;
 return {k:'home',x:{c482:1,pid:P.id,name:P.name,city:residenceCity(),...hx}};
}
// К партнёру: та же проверка 377 (жильё партнёра, спальни, доверие, напряжение), в своём городе, по деньгам к началу
// месяца. Дом партнёра заводится сразу (prep377 — месяц пишет), чтобы район в плане был тем, куда переедете.
function withCash482(cash,fn){
 if(!Number.isFinite(cash))return fn();
 const keep=s.cash;
 try{s.cash=cash;return fn();}finally{s.cash=keep;}
}
function togWhy482(P,cash){try{return typeof toPartnerWhy377==='function'?withCash482(cash,()=>toPartnerWhy377(P)):'none';}catch(e){return 'none';}}
function togCost482(area){try{return fin482(moveQuote40('host',area).moving);}catch(e){return 0;}}
function togCand482(P){
 if(P.cohabit||typeof phome377!=='function'||moving385(P)||pets385())return null;
 const cash=cashStart385();
 if(togWhy482(P,cash))return null;
 let ph=phome377(P);if(!ph||!local377(P,ph))return null;
 prep377(P);ph=phome377(P)||ph;
 if(cash<togCost482(ph.area)+C482.together.keep*mc482())return null;
 return {k:'together',x:{c482:1,pid:P.id,name:P.name,city:ph.city,area:ph.area,own:ph.tenure==='own'}};
}
function plan482(z){
 const t=t482(),pz=st385();
 if(pz.plan||ago385(pz.last)<C385.gap||!lvOk482())return false;
 if(fin482(s.age)<C482.age||s.housing?.mode!=='parents'||s.lease27576||free385())return false;
 const P=partner482();if(!couple482(P))return false;
 const mu=mul385('home');
 if(!(h482('plan|'+t)<Math.min(C385.cap,C482.p*mu.m)))return false;
 // Партнёр живёт в своём жилье — сначала к нему; иначе сначала снять вдвоём.
 let own=false;try{own=typeof phome377==='function'&&phome377(P)?.tenure==='own';}catch(e){own=false;}
 const order=own?['together','home']:['home','together'];
 for(const k of order){
  if(ago385(pz.no?.[k])<C482.again)continue;
  let c0=null;try{c0=k==='home'?homeCand482(P):togCand482(P);}catch(e){console.error(e);c0=null;}
  if(!c0)continue;
  const at=t+C385.lead,pl={id:'pl482-'+t,k,at,t0:t,w:'couple',top:mu.top,cc:s.country,x:c0.x};
  pz.plan=pl;pz.last=t;count385(pz,k,false);z.n[k]=fin482(z.n[k])+1;
  const D=dIn385(at),W=why482(P),cost=costAt385(pl);
  const tx=k==='home'
   ?fill482(T482.text.home,{N:P.name,X:homeDesc385(pl.x.q),M:money(fin482(pl.x.q?.rent)),S:money(fin482(cost)),D,W})
   :fill482(T482.text.together,{N:P.name,R:dat482(P),C:pl.x.city,S:money(fin482(cost)),D,W});
  log385(fill385(T385.title,{X:T482.what[k]}),tx);
  return true;
 }
 return false;
}

// ---------- План 482 в машинерии 385 ----------
function gone482(pl){
 if(!on482()||!lvOk482())return true;
 if(pl.cc&&pl.cc!==s.country)return true;
 if(s.housing?.mode!=='parents')return true;
 const P=partner482();if(!P||P.id!==pl.x.pid||P.alive===false)return true;
 if(pl.k==='home')return !!(pl.x.city&&pl.x.city!==residenceCity())||!here482(P);
 if(P.cohabit||moving385(P))return true;
 try{const ph=phome377(P);if(!ph||!local377(P,ph))return true;}catch(e){return true;}
 return false;
}
if(B482.gone385)gone385=function(pl,...a){return c482(pl)?gone482(pl):B482.gone385.call(this,pl,...a);};
if(B482.ready385)ready385=function(pl,cash,t,...a){
 if(!c482(pl))return B482.ready385.call(this,pl,cash,t,...a);
 if(t===undefined)t=t385();
 if(gone385(pl))return 'gone';
 const f=free385(t);if(f)return f;
 const P=anyone482(pl.x.pid);if(!P)return 'gone';
 // Партнёр в отъезде (278) в месяц шага — шаг на месяц позже, как болезнь героя.
 if(busy482(P,t))return 'away';
 if(pl.k==='home'){if(!trustOk482(P))return 'gone';return B482.ready385.call(this,pl,cash,t,...a);}
 if(P.cohabit)return 'gone';
 // Деньги на переезд — своей проверкой ниже ('money'), а не причиной 377.
 if(togWhy482(P,1e15))return 'gone';
 if(cash<fin482(cost385(pl))+C482.together.keep*mc482())return 'money';
 return '';
};
if(B482.cost385)cost385=function(pl,...a){
 if(c482(pl)&&pl.k==='together')return togCost482(pl.x.area);
 return B482.cost385.call(this,pl,...a);
};
// Согласие партнёра в месяце t — тот же бросок, что сделает toPartnerAsk377 в месяц шага.
function consent482(pl,t){
 const P=anyone482(pl?.x?.pid);if(!P||typeof toPartnerOdds377!=='function')return false;
 const z=s.move377||{},n=fin482(z.n?.[P.id]);
 try{if(z.wait&&z.wait.pid===P.id&&t-fin482(z.wait.t)<=fin482(move377Cfg.wait))return true;}catch(e){}
 return h2752('377|ask|'+P.id+'|'+t+'|'+n)<toPartnerOdds377(P).p;
}
if(B482.due385)due385=function(...a){
 const v=B482.due385.apply(this,a);
 try{const pl=rd385()?.plan;if(v>0&&c482(pl)&&pl.k==='together'&&!consent482(pl,t385()))return 0;}catch(e){}
 return v;
};
// Партнёр живёт с вами — как после rentTogether288 / settle377: cohabit, договорённость о быте в городе, где живёте.
function withMate482(P,fn){
 if(!P)return fn();
 const pc=P.cohabit,sep=P.separateHome61,c18=P.city18,hadZ=Object.prototype.hasOwnProperty.call(s,'family54');
 const ag=s.family54?.agreements,hadA=!!ag&&Object.prototype.hasOwnProperty.call(ag,P.id),a0=hadA?ag[P.id]:undefined;
 try{
  P.cohabit=true;P.separateHome61=false;P.city18=residenceCity();
  const z=family54();
  z.agreements[P.id]=a0&&typeof a0==='object'?{...a0,country:s.country,city:residenceCity()}:householdDefault54(P);
  return fn();
 }finally{
  P.cohabit=pc;P.separateHome61=sep;P.city18=c18;
  if(!hadZ)delete s.family54;
  else{const z=s.family54?.agreements;if(z){if(hadA)z[P.id]=a0;else delete z[P.id];}}
 }
}
if(B482.asHome385)asHome385=function(pl,a0,fn,...a){
 if(!c482(pl))return B482.asHome385.call(this,pl,a0,fn,...a);
 const P=anyone482(pl.x.pid);
 return B482.asHome385.call(this,pl,a0,()=>withMate482(P,fn),...a);
};
// Шаг «своё жильё вдвоём»: тот же rentHouse41 — партнёр едет с вами (rentTogether288 узнаёт его на время шага).
if(B482.doHome385)doHome385=function(pl,...a){
 if(!c482(pl)||typeof rentMate288Of!=='function')return B482.doHome385.call(this,pl,...a);
 const P=anyone482(pl.x.pid),keep=rentMate288Of;
 rentMate288Of=function(q,...r){return P&&here482(P)&&trustOk482(P)&&q&&q.city===residenceCity()?P:keep.call(this,q,...r);};
 try{return B482.doHome385.call(this,pl,...a);}finally{rentMate288Of=keep;}
};
// Месяц шага с отсрочками: как effAt385, но отсрочка и тогда, когда партнёр в отъезде (ready385 → 'away').
const B482eff=typeof effAt385==='function'?effAt385:null;
if(B482eff)effAt385=function(pl,t,...a){
 if(!c482(pl))return B482eff.call(this,pl,t,...a);
 const P=anyone482(pl.x.pid);
 let at=pl.at,sh=fin482(pl.sh);
 while(at<t&&sh<C385.shift){const f=free385(at);if(f!=='ill'&&f!=='away'&&!(P&&busy482(P,at)))break;at++;sh++;}
 return at;
};
// ---------- прогноз шага «к партнёру» (как 385.1 у своего жилья) ----------
function togPl482(){const pl=typeof rd385==='function'?rd385()?.plan:null;return c482(pl)&&pl.k==='together'&&on482()?pl:null;}
function ok482(pl,cash,a0){return !ready385(pl,cash,a0)&&consent482(pl,a0);}
function asTog482(pl,fn){
 const P=anyone482(pl.x.pid);
 if(!P||typeof asMoved27576!=='function')return fn();
 return asMoved27576({to:'partner377',p:P,city:pl.x.city,area:pl.x.area},()=>withMate482(P,fn));
}
const B482at27514=typeof at27514==='function'?at27514:null;
function togOk482(pl,T,a0){
 const m=Z482.fc;
 if(m&&m.T===T&&m.a0===a0&&m.id===pl.id)return m.ok;
 try{return a0>T&&B482at27514?B482at27514(a0-T,()=>ok482(pl,s.cash,a0)):ok482(pl,s.cash,a0);}catch(e){return false;}
}
if(B482at27514){
 at27514=function(k,fn,cash,...rest){
  const pl=togPl482();
  if(!pl||!s?.clock||typeof fn!=='function')return B482at27514.call(this,k,fn,cash,...rest);
  const T=s.clock.ticks,tk=T+k,a0=effAt385(pl,tk);
  if(tk===a0&&Number.isFinite(cash))return B482at27514.call(this,k,function(...x){
   try{Z482.fc={T,a0,id:pl.id,ok:ok482(pl,cashStart385(),a0)};}catch(e){}
   return fn.apply(this,x);
  },cash,...rest);
  if(tk>a0&&togOk482(pl,T,a0))return B482at27514.call(this,k,function(...x){return asTog482(pl,()=>fn.apply(this,x));},cash,...rest);
  return B482at27514.call(this,k,fn,cash,...rest);
 };
}
if(B482.forecast27514)forecast27514=function(...a){
 const out=B482.forecast27514.apply(this,a);
 try{
  const pl=togPl482();
  if(pl&&Array.isArray(out)){
   const T=t482(),a0=effAt385(pl,T+out.length+1),ok=togOk482(pl,T,a0),yes=T385.note.together;
   for(const r of out){
    if(!r||!Array.isArray(r.notes))continue;
    r.notes=r.notes.filter(x=>x!==yes&&x!==T482.noteNo);
    if(r.tick===a0)r.notes.push(ok?yes:T482.noteNo);
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 2. Дети: разговор, попытки, ЭКО ----------
function want482(x,P){
 try{
  const w=wantKids27547(x),n=typeof kidsOf27547==='function'?kidsOf27547(P).length:0;
  return {yes:!w.later&&w.n>n,no:w.n<=0&&!w.later};
 }catch(e){return {yes:false,no:false};}
}
function talk482(z,P){
 const t=t482();
 if(fin482(s.age)<C482.kids.age||z.kT!=null&&t-fin482(z.kT)<C482.kids.gap)return false;
 if(!(P.married||P.cohabit)||typeof kidsWhy323!=='function'||typeof kidsAsk323!=='function')return false;
 const me=want482(s,P),them=want482(P,P);
 if(me.no||!(me.yes||them.yes))return false;
 if(kidsWhy323(P))return false;
 if(!(h482('kids|'+t)<Math.min(.9,C482.kids.p*fin482(trait385('char.care'),1))))return false;
 z.kT=t;z.n.kids=fin482(z.n.kids)+1;
 // Одна запись на разговор: «Вы решили сами · Разговор о детях» и исход kidsAsk323 (год подготовки или «не сейчас»).
 const L0=log,got=[];
 log=function(title,text,...r){got.push(String(text??''));};
 try{quiet385('k482|'+t,()=>kidsAsk323(P.id));}finally{log=L0;}
 log385(fill385(T385.title,{X:T482.what.kids}),[fill482(T482.text.kids,{N:P.name}),...got].filter(Boolean).join(' '));
 return true;
}
// Окно кнопки открывается тихо: show перехвачен, вариант с подписью re (не серый) нажимается — его fn.
function fertN482(){return (s.clock?.tasks||[]).filter(q=>q&&q.kind==='fertility'&&!['completed','cancelled'].includes(q.state)).length;}
function press482(open,re){
 const sh=show,n0=fertN482();let got=null;
 show=function(title,text,opts){if(got===null)got=(opts||[]).find(o=>o&&!o.disabled&&re.test(String(o.label||'')))||false;};
 try{open();}finally{show=sh;}
 if(!got||typeof got.fn!=='function')return false;
 got.fn();
 return fertN482()>n0; // получилось — появилась попытка (дело fertility)
}
function busyFert482(){try{return typeof fertilityBusy==='function'&&fertilityBusy();}catch(e){return true;}}
function fert482(z,P){
 const t=t482();
 let prep=null;try{prep=typeof parentState65==='function'?parentState65().prep:null;}catch(e){prep=null;}
 if(z.fert&&z.fert.pid!==P.id)z.fert=null;
 if(!z.fert&&prep&&prep.status==='ready'&&prep.partner===P.id){
  let k=0;try{k=kidsOf27547(P).length;}catch(e){k=0;}
  z.fert={pid:P.id,t0:t,n:0,ivf:0,k0:k,prep:prep.id};
 }
 // Новый год подготовки позади (другая подготовка) — попытки заново.
 if(z.fert&&z.fert.end!=null&&prep&&prep.status==='ready'&&prep.partner===P.id&&prep.id!==z.fert.prep){
  let k=0;try{k=kidsOf27547(P).length;}catch(e){k=0;}
  z.fert={pid:P.id,t0:t,n:0,ivf:0,k0:k,prep:prep.id};
 }
 const F=z.fert;if(!F||F.end!=null)return false;
 let k=0;try{k=kidsOf27547(P).length;}catch(e){k=0;}
 if(k>F.k0||s.familyLife?.birth){F.end=t;return false;}
 if(busyFert482()||P.gender===s.gender)return false;
 const her=s.gender==='f'?s:P,age=fin482(her.age);
 let ivfOk=lvOk482(C482.ivfLevels)&&F.ivf<C482.fert.ivfMax&&(age>=C482.fert.ivfAge||F.n>=C482.fert.tries);
 if(ivfOk){
  const cost=fin482(c().cost)*.12*(typeof costW2943==='function'?costW2943():1);
  let have=0;try{have=expenseAvailable231();}catch(e){have=0;}
  if(have>=cost+C482.fert.reserve*mc482()){
   const ok=quiet385('ivf482|'+t,()=>press482(()=>fertilityMenu('ivf'),/^Оплатить цикл ЭКО/));
   if(ok){F.ivf++;log385(fill385(T385.title,{X:T482.what.ivf}),fill482(T482.text.ivf,{N:P.name,M:money(cost)}));return true;}
  }
 }
 if(F.n>=C482.fert.tries){if(!ivfOk)F.end=t;return false;}
 const ok=quiet385('nat482|'+t,()=>press482(()=>fertilityMenu('natural'),/^Попробовать в этом месяце/));
 if(!ok)return false;
 F.n++;
 if(F.n===1)log385(fill385(T385.title,{X:T482.what.baby}),fill482(T482.text.baby,{N:P.name}));
 return true;
}

// ---------- План 482 называется своими словами в пункте, «Финансах», «Не вышло» и «План отменён» ----------
function with482what(pl,fn){
 if(!c482(pl)||typeof T385!=='object')return fn();
 const keep=T385.what[pl.k];T385.what[pl.k]=T482.what[pl.k];
 try{return fn();}finally{T385.what[pl.k]=keep;}
}
for(const k of ['item385','planMenu385','exec385','lines27514']){
 const b=typeof window[k]==='function'?window[k]:null;if(!b)continue;
 window[k]=function(...a){let pl=null;try{pl=typeof rd385==='function'?rd385()?.plan:null;}catch(e){}return with482what(pl,()=>b.apply(this,a));};
}
if(typeof why385==='function'){
 const b=why385;
 why385=function(w,top,...a){
  if(w!=='couple')return b.call(this,w,top,...a);
  const P=partner482();return P?why482(P):b.call(this,'pat',top,...a);
 };
}
// ---------- месяц ----------
function month482(){
 if(!on482())return;
 const z=st482(),t=t482();
 if(z.mt===t)return;
 z.mt=t;
 if(!lvOk482()||fin482(s.age)<18||free385())return;
 try{plan482(z);}catch(e){console.error(e);}
 const P=partner482();
 if(!P||P.alive===false||fin482(P.age)<18||P.country!==s.country)return;
 try{talk482(z,P);}catch(e){console.error(e);}
 try{fert482(z,P);}catch(e){console.error(e);}
}
if(B482.autonomousMonth)autonomousMonth=function(...a){
 const out=B482.autonomousMonth.apply(this,a);
 try{month482();}catch(e){window.__err482=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- 3. Мысль 277.1: родители напоминают о своём доме ----------
// Роль хозяина-родителя для мысли — по древу (бабушка, дедушка, мама), с заглавной.
function role482(H){
 let r='';try{r=typeof kinLabel2757==='function'?String(kinLabel2757(H)||''):'';}catch(e){r='';}
 if(!r)r=H.gender==='f'?'Мама':'Папа';
 return r.charAt(0).toUpperCase()+r.slice(1);
}
function host482(){
 const h=s?.housing;if(!h||h.mode!=='parents'||!h.occupant)return null;
 const p=anyone482(h.occupant);return p&&p.alive!==false?p:null;
}
function press482ok(){
 if(!flag482()||fin482(s.age)<C482.press.age)return null;
 const H=host482(),P=partner482();if(!H||!P||P.alive===false)return null;
 if(!(P.married||pairMonths482(P)>=C482.pair)||pairMonths482(P)<C482.press.after)return null;
 return {H,P};
}
if(B482.candidateList2771)candidateList2771=function(...a){
 const out=B482.candidateList2771.apply(this,a);
 try{
  const x=Array.isArray(out)?press482ok():null;
  if(x){
   const L=T482.th,i=Math.floor(h482('th|'+t482())*L.length)%L.length,Pw=role482(x.H);
   out.push({src:'couple482',key:'couple482',w:1,make:()=>({text:fill482(L[i],{P:Pw}),pid:x.H.id})});
  }
 }catch(e){console.error(e);}
 return out;
};
if(B482.still2771)still2771=function(cur,...a){
 if(cur?.src!=='couple482')return B482.still2771.call(this,cur,...a);
 try{return !!press482ok();}catch(e){return false;}
};
if(B482.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='couple482')return B482.acts2771.call(this,cur,...a);
 const x=press482ok();if(!x)return [];
 const done=()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}};
 const L=[];
 if(typeof housingSearch41==='function')L.push({label:T482.thHome,fn:()=>{done();housingSearch41('rent');}});
 if(!x.P.cohabit&&typeof toPartnerMenu377==='function')L.push({label:fill482(T482.thPartner,{N:x.P.name}),fn:()=>{done();toPartnerMenu377(x.P.id);}});
 return L;
};

// ---------- продолжение 274 ----------
if(B482.transformLife274)transformLife274=function(F,O,...rest){
 const out=B482.transformLife274.call(this,F,O,...rest);
 try{if(F&&typeof F==='object')delete F.couple482;}catch(e){}
 return out;
};
