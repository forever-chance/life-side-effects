'use strict';
// 549 «Страны и языки II». Числа и тексты — lands549-data.js, что сделано и что нет — CHANGES-549.txt.
// 1. ОАЭ: корпоративный налог своего дела (cfg549.corp). Подоходного налога в ОАЭ нет (taxRates266.ae = 0), но с 2024
//    года с выплат из дела за год сверх порога — 9% в день рождения. Тем же путём, что налог 266 других стран: обёртка
//    taxYear27597 (факт — та же функция с базой «сверх порога» и ставкой 9%: целиком или рассрочкой, недоимка, пеня 275.97)
//    и taxFc27597 (прогноз — тот же расчёт). Гонорары и сдача жилья — без налога, как было. Подсказка в окне дела.
// 2. «Работодатель просит вернуться» (cfg549.rto) — тем, кто работает удалённо на работодателя из другой страны (работа
//    уехала с ними, 336): окно через шлюз 277b (lands549-win.js) и пункт «Ожидают ответа» до срока: «Вернуться · Страна»
//    (переезд — прежним путём: «Документы и переезд»; вернулись к сроку — работа осталась, формат — офис или гибрид),
//    «Попросить работать отсюда · согласится — N%» (chance436, число = исход), «Искать работу здесь», «Подумать». Не
//    вернулись к сроку — работа кончается в начале месяца после срока (begin549 снаружи monthlyFinance, до денег): запись
//    в experience.employment {type 'redundancy', reason 'rto549'} (поиск 305, пособие 283, «Трудовая история» 415).
//    Прогноз и monthlyBudget видят конец — обёртка contractEnds27530 (как 315, 353, 533), индексация 294 — до срока.
// Под navigator.webdriver всё — только с window.__lands549On (без флага s побайтово как без файлов).
// Отрисовка и окна не пишут в s (кроме ответа кнопкой), Math.random не тратится, верхних let/var нет.
const B549={};
for(const k of ['taxYear27597','taxFc27597','enterpriseMenu152','monthlyFinance','contractEnds27530','lossReason283',
 'forecast27514','salarySim294','whyWork415','autonomousMonth','decisionItems24','decisionRecord24','decisionActive24',
 'openDecision24','topic270','actionCatalog24','transformLife274'])
 B549[k]=typeof window[k]==='function'?window[k]:null;
function on549(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(navigator.webdriver)return !!window.__lands549On;}catch(e){return false;}
 return true;
}
function t549(){return Number(s?.clock?.ticks)||0;}
function fin549(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill549(t,o){let r=String(t??'');for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));return r;}
function cap549(t){t=String(t||'');return t?t[0].toUpperCase()+t.slice(1):t;}
function in549(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}catch(e){return 'в '+cc;}}
function to549(cc){try{return typeof intoCountry27536==='function'?intoCountry27536(cc):'в '+(countries[cc]?.name||cc);}catch(e){return 'в '+cc;}}
function until549(t){try{return typeof untilMonth273==='function'?untilMonth273(t):'до '+t;}catch(e){return String(t);}}
function inM549(t){try{return typeof inMonth273==='function'?inMonth273(t):'в '+t;}catch(e){return String(t);}}
function cname549(cc){try{return countries[cc]?.name||cc;}catch(e){return cc;}}
const Z549={n0:false,endT:null};

// ---------- 1. ОАЭ: корпоративный налог ----------
function corpOn549(cc=s?.country){return on549()&&cc===cfg549.corp.cc&&fin549(s.year)>=cfg549.corp.from;}
function corpThr549(cc=s?.country){
 let k=1;try{if(typeof idx294==='function'){const v=Number(idx294(cc,'p'));if(Number.isFinite(v)&&v>0)k=v;}}catch(e){}
 return cfg549.corp.thr*k;
}
// База корпоративного налога: выплаты из дела за год без возврата вложенного (free330), сверх порога.
function corpBase549(t,thr){t=t||(typeof tax266==='function'?tax266():{});return Math.max(0,fin549(t.business)-fin549(t.free330)-(thr??corpThr549()));}
if(B549.taxYear27597)taxYear27597=function(t,base,rate,...rest){
 try{
  if(t&&corpOn549()){
   // Гонорары и сдача жилья налогом не облагаются: вычет аванса 327 переходит, как без налога (taxYear27597 зовёт reset).
   const cr=fin549(t.creative),bus=fin549(t.business);if(t.back327>0)t.back327=Math.max(0,t.back327-Math.max(0,cr));
   t.creative=0;t.rent=0;
   const b=corpBase549(t),thr=money(corpThr549());
   const line=B549.taxYear27597.call(this,t,b,cfg549.corp.rate,...rest);
   const R=Math.round(cfg549.corp.rate*100);
   // Без выплат из дела за год — ни строки о налоге (иначе «налога нет» в итогах каждого года).
   const head=b>0?' '+fill549(T549.corp.text,{R,X:thr,D:money(Math.round(b*cfg549.corp.rate))}):bus>0?' '+fill549(T549.corp.none,{X:thr}):'';
   return head+(line||'');
  }
 }catch(e){console.error(e);}
 return B549.taxYear27597.call(this,t,base,rate,...rest);
};
// Прогноз: та же база и ставка (подмена taxBase266 и taxRate266 только на одно умножение N0 внутри taxFc27597 —
// ставка процентов вклада 294 в этом расчёте прежняя, ноль).
// День рождения в прогнозе — после месяца k: год, порог (индекс цен 294) и «с 2024» — как в нём (at27514(k+1), как
// capDue97 в taxFc27597), иначе через январь прогноз и факт расходились на рост порога.
if(B549.taxFc27597)taxFc27597=function(t,...rest){
 const k=fin549(rest[2]);
 let on=false,thr=null;
 try{if(t&&on549()&&typeof at27514==='function'){on=!!at27514(k+1,()=>corpOn549());if(on)thr=fin549(at27514(k+1,()=>corpThr549()),null);}}catch(e){console.error(e);on=false;}
 if(!on||thr==null)return B549.taxFc27597.call(this,t,...rest);
 const bB=taxBase266,bR=taxRate266,rentTax=rest[0];
 // Только вызов N0 — taxBase266(t, 0, rentTax): другие вызовы (налог практики 343, авторских 326) — прежние.
 taxBase266=function(tt,a2,a3,...q){if(tt===t&&arguments.length===3&&a2===0&&a3===rentTax){Z549.n0=true;return corpBase549(t,thr);}return bB.call(this,tt,a2,a3,...q);};
 taxRate266=function(...a){if(Z549.n0){Z549.n0=false;return cfg549.corp.rate;}return bR.apply(this,a);};
 try{return B549.taxFc27597.call(this,t,...rest);}finally{taxBase266=bB;taxRate266=bR;Z549.n0=false;}
};
// «Закрыть дело?» и «Продать дело» (330): прибыль сверх вложенного идёт в выплаты из дела за год (27512) — в ОАЭ с
// 2024 её облагает корпоративный налог сверх порога; окно показывало налог по ставке 266 (у ОАЭ 0). Оценка — по тому,
// что уже выплачено за год, и нынешнему порогу.
if(typeof closeQuote330==='function'){
 const bq=closeQuote330;
 closeQuote330=function(b,...r){
  const q=bq.call(this,b,...r);
  try{
   if(q&&corpOn549()&&typeof capPure330==='function'){
    const fx=fxRate86(b.country),gain=Math.max(0,fin549(q.you)-Math.min(fin549(q.you),(fin549(capPure330(b))+fin549(q.prem))*fx));
    const t=s.tax266||{},base0=fin549(t.business)-fin549(t.free330),thr=corpThr549();
    q.tax=Math.max(0,(Math.max(0,base0+gain-thr)-Math.max(0,base0-thr))*cfg549.corp.rate);
   }
  }catch(e){console.error(e);}
  return q;
 };
}
if(B549.enterpriseMenu152)enterpriseMenu152=function(...args){
 const b=s?.enterprise152;
 if(!on549()||b?.status!=='active'||(b.country||s.country)!==cfg549.corp.cc)return B549.enterpriseMenu152.apply(this,args);
 const sb=show;
 show=function(title,text,...r){show=sb;
  const R=Math.round(cfg549.corp.rate*100),X=money(corpThr549(cfg549.corp.cc));
  const add=fin549(s.year)>=cfg549.corp.from?fill549(T549.corp.hint,{R,X}):fill549(T549.corp.hintOld,{R,X});
  text=String(text??'').replace(' Налога с выплат из дела здесь нет.','')+add;
  return sb.call(this,title,text,...r);};
 try{return B549.enterpriseMenu152.apply(this,args);}finally{show=sb;}
};

// ---------- 2. «Работодатель просит вернуться» ----------
function z549(){s.lands549??={v:549,t0:null,mt:null,n:0,last:null,rto:null};return s.lands549;}
function job549(){return s?.job||null;}
function emp549(j=job549()){try{return typeof emp336==='function'?emp336(j):j?.workplace?.country;}catch(e){return null;}}
function key549(j=job549()){try{return typeof jobKey336==='function'?jobKey336(j):'';}catch(e){return '';}}
// Работа уехала с героем: работодатель в другой стране.
function abroad549(j=job549()){return !!(j&&j.remote336&&emp549(j)&&emp549(j)!==s.country);}
function live549(){const R=s?.lands549?.rto;return R&&!R.done&&job549()&&R.key===key549()?R:null;}
function target549(j=job549()){
 try{if(typeof fmtAllowed336==='function'&&fmtAllowed336(j.professionId,'hybrid')&&typeof mul336==='function'&&mul336(j.professionId)>0)return 'hybrid';}catch(e){}
 return 'office';
}
function odds549(){
 const j=job549();if(!j)return 0;const K=cfg549.rto.keep;
 const perf=fin549(j.company18?.performance,60),it=typeof type336==='function'&&type336(j.professionId)==='it';
 const v=K.base+(perf-60)/K.perf+Math.min(K.stay,fin549(j.tenure)*K.tenure)+(it?K.it:0);
 return Math.max(K.min,Math.min(K.max,v));
}
function rate549(z,t){
 const j=job549(),C=cfg549.rto;
 let r=.07;try{r=fin549(share336(emp549(j)).rto,.07);}catch(e){}
 r*=C.k;
 const A=s.remote336?.abs?.[s.country];
 if(!A||t>fin549(A.until,-1))r*=C.late;
 return Math.min(C.max,r);
}
function start549(z,t){
 const j=job549(),C=cfg549.rto;
 if(!j||fin549(s.age)<C.adult||!abroad549(j))return;
 if(z.rto&&!z.rto.done)return;
 if(z.last!=null&&t-z.last<C.gap)return;
 const since=fin549(j.remote336?.t,-1e9);if(t-since<C.after)return;
 // 336 сам ведёт «вернуться в офис» в своей стране — двух окон о работе сразу не бывает.
 if(s.remote336?.rto&&!s.remote336.rto.done)return;
 // Не когда вас нет дома (служба, стража, больница, программа, поездка) и не в декрет, на больничном, в отпуске 302:
 // срок ответа в три месяца иначе кончал бы работу, пока вы не можете ни вернуться, ни ответить.
 try{if(typeof heroAway416==='function'&&heroAway416(t))return;}catch(e){}
 try{if(typeof off93==='function'&&off93(t))return;if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return;}catch(e){}
 const r=rate549(z,t);
 if(!(h2752('549|rto|'+t)<1-Math.pow(1-r,1/12)))return;
 const A=s.remote336?.abs?.[s.country];
 const n=++z.n;
 z.rto={n,t,until:t+C.term,key:key549(j),emp:emp549(j),cc:s.country,target:target549(j),late:!A||t>fin549(A.until,-1)?1:0};
 z.last=t;
 const R=z.rto;
 try{log(T549.rto.recStart,fill549(T549.rto.recStartT,{TO:to549(R.emp),U:until549(R.until),IN:in549(R.cc)}),'Работа');}catch(e){console.error(e);}
 if(!s.pending.some(q=>q?.type==='rto549'&&q.n===n))s.pending.push({type:'rto549',n,since:t});
}
// Тик, с которого работы нет: месяц после срока, если вы всё ещё за границей.
function due549(){const R=live549();return R?R.until+1:null;}
// Переезд в страну работодателя уже идёт (дело pathMove, «Документы и переезд») — договор не кончается: дело
// заканчивается после денег месяца, в котором истёк бы срок.
function moving549(R){try{return (s.clock?.tasks||[]).some(x=>x&&x.kind==='pathMove'&&x.country===R.emp&&!['completed','cancelled'].includes(x.state));}catch(e){return false;}}
function ends549(){
 try{if(!on549()||!s||s.dead||!s.job)return false;const d=due549();return d!=null&&t549()>=d&&abroad549()&&!moving549(live549());}catch(e){return false;}
}
function endJob549(){
 const j=s.job,T=t549(),co=j.company18||null,R=live549();
 try{path16().experience.employment.push({employerId:co?.id,title:j.title,profession:j.professionId||null,end:T,type:'redundancy',reason:'rto549',companyHistory:co?.history});}catch(e){console.error(e);}
 try{s.flags.lastSalary=j.salary;s.flags.lastSalaryCountry=s.country;}catch(e){}
 s.job=null;s.workHours=null;
 try{const q=s.w353?.quit;if(q&&typeof jk353==='function'&&jk353(j)===q.jk)delete s.w353.quit;}catch(e){}
 if(R)R.done='end';
 try{log(T549.rto.recEnd,fill549(T549.rto.recEndT,{TO:to549(R?.emp||emp549(j))}),'Работа');}catch(e){console.error(e);}
}
function begin549(){
 if(!on549()||!s||s.dead||!s.clock)return;
 if(s.job&&ends549())endJob549();
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277)){
 recordRules277.unshift(['must',{g:'Работа',re:/^(Работодатель просит вернуться|Договор закончился)$/}],['answer',{g:'Работа',re:/^(Можно остаться|Исключения не будет|Снова рядом с офисом)$/}]);
}}catch(e){}
try{if(typeof pendingClass277!=='undefined'&&pendingClass277)pendingClass277.rto549='answer';}catch(e){}
try{if(typeof lost305!=='undefined'&&lost305 instanceof Set)lost305.add('rto549');}catch(e){}

if(B549.monthlyFinance)monthlyFinance=function(...args){
 try{begin549();}catch(e){console.error(e);}
 return B549.monthlyFinance.apply(this,args);
};
if(B549.contractEnds27530)contractEnds27530=function(...args){
 if(B549.contractEnds27530.apply(this,args))return true;
 const e=ends549();if(e)Z549.endT=t549();
 return e;
};
if(B549.lossReason283)lossReason283=function(since,...rest){
 try{
  const e=typeof employment283==='function'?employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1):null;
  if(on549()&&!e&&!s.job&&Z549.endT===t549())return 'fired';
 }catch(err){console.error(err);}
 return B549.lossReason283.call(this,since,...rest);
};
if(B549.forecast27514)forecast27514=function(...args){
 const out=B549.forecast27514.apply(this,args);
 try{
  const R=on549()?live549():null;
  if(R&&abroad549()&&Array.isArray(out)){
   const d=Math.max(R.until+1,t549()+1);
   for(const row of out)if(row.tick===d){row.notes?.push(fill549(T549.rto.forecast,{TO:to549(R.emp)}));break;}
  }
 }catch(e){console.error(e);}
 return out;
};
if(B549.salarySim294)salarySim294=function(j,t,...rest){
 try{if(on549()&&j&&j===s?.job&&abroad549(j)){const d=due549();if(d!=null&&t>=d)return B549.salarySim294.call(this,j,d-1,...rest);}}catch(e){console.error(e);}
 return B549.salarySim294.call(this,j,t,...rest);
};
if(B549.whyWork415)whyWork415=function(e,...rest){
 try{if(e&&e.reason==='rto549')return T549.rto.workWhy;}catch(err){}
 return B549.whyWork415.call(this,e,...rest);
};

// Окно и ответы.
function card549(title,text,opts,c){
 if(typeof nextCard273!=='undefined')nextCard273={kind:'rto549',area:'Работа',title,h2:'hide',build:()=>({sub:text,rows:c.rows||[],need:[],more:[],main:c.main||[],text:false})};
 try{show(title,text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function menu549(){
 const R=live549();if(!R)return;
 const T=T549.rto,U=until549(R.until),F=T.fmt[R.target]||T.fmt.office;
 const text=fill549(R.late?T.text.late:T.text.plain,{U,UC:cap549(U),TO:to549(R.emp),IN:in549(R.cc),F});
 const opts=[];
 opts.push({label:fill549(T.back,{C:cname549(R.emp)}),hint:T.backHint,fn:()=>{try{openPath16('mobility');}catch(e){console.error(e);}}});
 if(!R.asked)opts.push(chanceOpt436(T.keep,'549|keep|'+R.n+'|'+R.t,odds549(),ok=>{
  R.asked=1;
  if(ok){R.done='keep';try{const A=(s.remote336.abs??={})[R.cc];if(A)A.until=Math.max(fin549(A.until),t549()+12);}catch(e){}
   log(T.recKeep,fill549(T.recKeepT,{IN:in549(R.cc)}),'Работа');}
  else log(T.recNo,fill549(T.recNoT,{U,TO:to549(R.emp)}),'Работа');
  try{save();}catch(e){}
 },{word:T.keepWord}));
 opts.push({label:T.search,hint:fill549(T.searchHint,{IN:in549(R.cc),U:inM549(R.until+1)}),fn:()=>{try{Object.assign(path16().view,{country:s.country,page:0});openPath16('vacancies58');}catch(e){console.error(e);}}});
 opts.push({label:T.later,hint:fill549(T.laterHint,{U}),fn:()=>{}});
 card549(T.title,text,opts,{rows:[
  {label:T.rowNow,value:cap549(fill549(T.rowNowV,{IN:in549(R.cc)}))},
  {label:T.rowEmp,value:cap549(in549(R.emp))},
  {label:T.rowDue,value:cap549(fill549(T.rowDueV,{U})),note:T.rowDueN}],main:opts.slice(0,2).map(o=>o.label)});
}
function skip549(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function openWin549(q){
 const R=on549()?live549():null;
 if(!R||R.n!==q.n)return skip549();
 if(s.pending[0]===q)s.pending.shift();
 return menu549();
}

// «Ожидают ответа».
function items549(){
 const out=[];if(!on549())return out;
 const R=live549(),t=t549();
 if(R&&t<=R.until)out.push({ref:{kind:'lands549',id:'rto'},q:{expires:R.until+1,until:R.until+1},title:T549.rto.item,note:fill549(T549.rto.itemNote,{U:until549(R.until)}),expires:R.until+1});
 return out;
}
if(B549.decisionItems24)decisionItems24=function(...a){
 const list=B549.decisionItems24.apply(this,a);
 try{for(const i of items549())if(!(typeof snoozed270==='function'&&snoozed270(i.ref,i.q)))list.push(i);}catch(e){console.error(e);}
 return list;
};
if(B549.decisionRecord24)decisionRecord24=function(ref,...r){
 if(ref?.kind==='lands549'){const i=items549().find(i=>i.ref.id===ref.id);return i?{...i.q}:null;}
 return B549.decisionRecord24.call(this,ref,...r);
};
if(B549.decisionActive24)decisionActive24=function(ref,...r){
 if(ref?.kind==='lands549')return items549().some(i=>i.ref.id===ref.id);
 return B549.decisionActive24.call(this,ref,...r);
};
if(B549.openDecision24)openDecision24=function(kind,id,...r){
 if(kind==='lands549')return menu549();
 return B549.openDecision24.call(this,kind,id,...r);
};
if(B549.topic270)topic270=function(ref,q,...r){
 if(ref?.kind==='lands549')return 'lands549:'+ref.id;
 return B549.topic270.call(this,ref,q,...r);
};

// Месяц: срок и возвращение, потом новое окно.
function month549(){
 if(!on549())return;
 const z=z549(),t=t549();
 if(z.mt===t)return;
 z.mt=t;
 if(z.t0==null){z.t0=t;return;}
 const R=z.rto;
 if(R&&!R.done){
  const j=job549();
  if(!j||R.key!==key549(j))R.done='gone';
  else if(!abroad549(j)){
   R.done='back';
   try{if(typeof setFmt336==='function'&&(j.format==='remote'||(j.format==='hybrid'&&R.target==='office')))setFmt336(R.target);}catch(e){}
   try{log(T549.rto.recBack,fill549(T549.rto.recBackT,{TO:to549(R.emp),F:T549.rto.fmt[R.target]||T549.rto.fmt.office}),'Работа');}catch(e){}
  }
 }
 start549(z,t);
}
if(B549.autonomousMonth)autonomousMonth=function(...a){
 const out=B549.autonomousMonth.apply(this,a);
 try{month549();}catch(e){console.error(e);}
 return out;
};
if(B549.transformLife274)transformLife274=function(F,...rest){
 const out=B549.transformLife274.call(this,F,...rest);
 try{if(F&&typeof F==='object')delete F.lands549;}catch(e){}
 return out;
};
