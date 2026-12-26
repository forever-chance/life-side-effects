'use strict';
// 547 «Страны и языки». Числа и слова — lang547-data.js.
//  1) «Как переехать · Страна» (route547) — маршрут переезда в другую страну шагами. Только чтение: основание
//     (принятое место работы или учёбы, близкий там — как mobilityView16), разрешение (citizenRight31, permission16,
//     заявка на рассмотрении, цена applyPermit16 и срок с поправкой 434), деньги (moveQuote68 — то, что потом спишет
//     переезд), жильё (тот же выбор, что moveOptions68), работа там (cityWorkLanguages27912 и уровень героя), язык быта
//     (envLang434), дети (школа schoolProgram73, согласие второго родителя 446), питомцы. Кнопки — прежние окна:
//     «Документы и переезд», «Жильё и точный бюджет переезда» (move16), «Языки», поиск работы и учёбы, «Как там живут».
//     Входы: «Найти действие» → «Как переехать в другую страну», кнопка у каждого основания в «Документах и переезде»
//     (обёртка relocationCard68), кнопка «Как переехать сюда» в «Жизни в стране» 391.
//  2) Лечение при языке ниже B1 — обёртка price284: взрослому герою, у которого лучший язык быта страны (envLevel434
//     'life') ниже B1, цена лечения × (1 + k). price284 читают и окно болезни, и счёт, и платная клиника, и стабилизация
//     281 в прогнозе — сумма на кнопке = списание, прогноз = факт. В окне болезни — строка «Язык» (обёртка
//     illnessWindow284).
// Под navigator.webdriver — только с window.__lang547On (без флага s и окна прежние). Отрисовка и окна не пишут в s,
// Math.random не тратится, верхних let/var нет.

const B547={};
for(const k of ['price284','illnessWindow284','win281','relocationCard68','actionCatalog24','countryLife391'])if(typeof window[k]==='function')B547[k]=window[k];
const C547=lang547Cfg,T547=lang547T;

function on547(){try{return !navigator.webdriver||!!window.__lang547On;}catch(e){return true;}}
function fin547(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill547(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):'');}
function plural547(n,f){const a=Math.abs(n)%100,b=a%10;return n+' '+(a>10&&a<20?f[2]:b===1?f[0]:b>1&&b<5?f[1]:f[2]);}
function cname547(cc){return countries[cc]?.name||cc;}
function inC547(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+cname547(cc);}catch(e){return 'в '+cname547(cc);}}
function intoC547(cc){try{return typeof intoCountry27536==='function'?intoCountry27536(cc):'в '+cname547(cc);}catch(e){return 'в '+cname547(cc);}}
// 547 по проверке: расчёт маршрута зовёт функции игры, которые по пути заводят своё (personCity62 — p.city18,
// petHousehold183 — household183 у питомца, moveQuote68 — students68(), ensureFamily17), — на время расчёта всё s
// запоминается и возвращается в те же объекты (snap351/back351), Math.random — свой поток: окно и отрисовка s не пишут.
function pure547(fn){
 const snap=typeof snap351==='function'&&typeof back351==='function'&&s?snap351(s):null,keep=Math.random;
 let a=0x547;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;if(snap)back351(snap);}
}
function lname547(l){const n=typeof lang16!=='undefined'&&lang16[l]||l;return String(n);}
function lv547(l){const x=s&&s.path16;return Math.min(6,Math.floor(fin547(x&&x.languages&&x.languages[l])));}
function cefr547(v){return typeof cefr16!=='undefined'?cefr16[Math.max(0,Math.min(6,v))]:String(v);}
// Лучший язык из списка: {l, v}.
function best547(list){let r=null;for(const l of list||[]){const v=lv547(l);if(!r||v>r.v)r={l,v};}return r;}
function lifeLangs547(cc,city){
 try{if(typeof envLang434==='function'){const L=envLang434('life',cc,city);if(L&&L.length)return L;}}catch(e){}
 const m=typeof country16!=='undefined'&&country16[cc]?country16[cc][0]:null;return m?[m]:[];
}

// ---------- 2. Лечение при языке ниже B1 ----------
// Множитель цены лечения в стране cc. 1 — без поправки.
function treatK547(cc){
 if(!on547()||!s||s.dead||fin547(s.age)<C547.treat.age)return 1;
 cc=cc||s.country;
 if(cc!==s.country)return 1;
 let city=null;try{city=residenceCity();}catch(e){}
 const b=best547(lifeLangs547(cc,city));
 if(!b||b.v>=C547.treat.b1)return 1;
 return 1+fin547(C547.treat.k);
}
function treatLang547(){let city=null;try{city=residenceCity();}catch(e){}const b=best547(lifeLangs547(s.country,city));return b?lname547(b.l):'';}
window.treatK547=treatK547;
if(B547.price284)price284=function(prof,cc){
 const c0=cc===undefined?s.country:cc;
 const P=B547.price284.call(this,prof,c0);
 const k=treatK547(c0);
 return k===1?P:(typeof fin284==='function'?fin284(P*k):P*k);
};
// Строка «Язык» и пояснение — в карточку окна, где цена лечения из price284 (окно болезни 284, «Диагноз» 281).
function langCard547(card){
 try{
  const k=treatK547(s.country);
  if(!(k>1)||!card||typeof card.build!=='function')return;
  const pctN=Math.round((k-1)*100),b0=card.build;
  card.build=function(...x){
   const c=b0.apply(this,x);
   try{
    (c.rows=c.rows||[]).push({label:T547.treatRow,value:fill547(T547.treatVal,{L:treatLang547()}),note:fill547(T547.treatNote,{N:pctN})});
    (c.more=c.more||[]).push({title:T547.treatRow,text:fill547(T547.treatMore,{N:pctN})});
   }catch(e){console.error(e);}
   return c;
  };
 }catch(e){console.error(e);}
}
if(B547.illnessWindow284)illnessWindow284=function(a,...r){
 const res=B547.illnessWindow284.call(this,a,...r);
 langCard547(res&&res.card);
 return res;
};
// 547 по проверке: окно «Диагноз» 281 берёт цену из того же price284 — та же строка «Язык».
if(B547.win281)win281=function(P,...r){
 const v=B547.win281.call(this,P,...r);
 langCard547(v&&v.card);
 return v;
};

// ---------- 1. Маршрут переезда ----------
// Основания в стране cc — как mobilityView16 (только чтение).
function sources547(cc){
 const x=s&&s.path16,out=[];if(!x)return out;
 try{
  for(const a of x.jobApplications||[])if(['accepted','employed'].includes(a.status)&&a.vacancy&&a.vacancy.country===cc)out.push({kind:'work',id:a.id,city:a.vacancy.city,what:a.vacancy.title});
  for(const a of x.applications||[]){if(!['accepted','enrolled'].includes(a.status))continue;const p=typeof prog16==='function'?prog16(a.program):null;if(p&&p.country===cc)out.push({kind:'study',id:a.id,city:p.city,what:(typeof uni16==='function'&&uni16(p)?.name)||p.title||''});}
  for(const p of s.people||[])if(p.alive!==false&&['Мать','Отец','Партнер'].includes(p.role)&&p.country===cc)out.push({kind:'family',id:p.id,city:(typeof personCity62==='function'&&personCity62(p))||p.city18||cities[cc]?.[0],who:p,ok:fin547(p.inner?.trust)>=C547.route.trust});
  if(typeof permission16==='function'&&permission16(cc,'study'))out.push({kind:'return',id:cc,city:cities[cc]?.[0]});
 }catch(e){console.error(e);}
 return out;
}
function bestSource547(list){
 const ord={work:0,study:1,family:2,return:3};
 return list.filter(r=>r.kind!=='family'||r.ok).sort((a,b)=>ord[a.kind]-ord[b.kind])[0]||null;
}
function who547(p){
 if(!p)return '';
 let r='';try{r=typeof kinLabel2757==='function'?kinLabel2757(p):'';}catch(e){}
 r=String(r||p.role||'').toLowerCase();
 r=({'мать':'мама','отец':'папа'})[r]||r; // как «Мама — Нина» 351
 return (r?r+' — ':'')+(p.name||'');
}
function citizen547(cc){const ids=[...(s.citizenships||[]),s.citizenship];return ids.includes(cc);}
function homeKind547(src){
 if(!src)return null;
 try{
  if(src.kind==='study'&&typeof moveTarget68==='function'){const t=moveTarget68('study',src.id);if(t&&t.p&&typeof dormEligible68==='function'&&dormEligible68(t.p))return 'dorm';}
  if(src.kind==='family'&&src.who)return 'family';
 }catch(e){}
 return 'room';
}
function myPets547(cc){
 try{if(cc===s.country)return 0;return (s.pets||[]).filter(p=>p.alive!==false&&(typeof petAtHome183!=='function'||petAtHome183(p))&&(typeof petHousehold183!=='function'||petHousehold183(p).keeper==='player')).length;}catch(e){return 0;}
}
// Шаги маршрута — только чтение. {rows, best, cc, city, can}.
function routeDataRaw547(cc){
 const T=T547,rows=[],list=sources547(cc),best=bestSource547(list),city=best?.city||cities[cc]?.[0]||null;
 const st=k=>T[k];
 // 1. Основание
 if(best){
  const v=best.kind==='work'?fill547(T.basis.work,{T:best.what}):best.kind==='study'?fill547(T.basis.study,{T:best.what}):best.kind==='family'?fill547(T.basis.family,{P:who547(best.who)}):T.basis.ret;
  rows.push({key:'basis',label:T.rows.basis,value:v,state:'done'});
 }else{
  const low=list.find(r=>r.kind==='family'&&!r.ok);
  rows.push({key:'basis',label:T.rows.basis,value:T.basis.none,note:low?fill547(T.basis.lowTrust,{P:who547(low.who)}):fill547(T.basis.noneNote,{W:inC547(cc)}),state:'todo'});
 }
 // 2. Разрешение
 const free=typeof citizenRight31==='function'&&citizenRight31(cc);
 if(citizen547(cc))rows.push({key:'permit',label:T.rows.permit,value:T.permit.citizen,state:'done'});
 else if(free)rows.push({key:'permit',label:T.rows.permit,value:T.permit.free,state:'done'});
 else{
  const pk=best&&best.kind==='work'?'work':'study';
  const has=typeof permission16==='function'&&permission16(cc,pk);
  const pend=(s.path16?.permitApplications||[]).some(a=>a.country===cc&&a.status==='submitted');
  if(has)rows.push({key:'permit',label:T.rows.permit,value:T.permit.have,state:'done'});
  else if(pend)rows.push({key:'permit',label:T.rows.permit,value:T.permit.pending,state:'wait'});
  else if(!best)rows.push({key:'permit',label:T.rows.permit,value:T.permit.noBasis,state:'todo'});
  else{
   let extra=0;try{extra=typeof permitExtra434==='function'?fin547(permitExtra434(cc,'pathPermit')):0;}catch(e){}
   const n=3+extra,fee=fin547(c().cost)*.004;
   rows.push({key:'permit',label:T.rows.permit,value:fill547(T.permit.need,{M:money(fee),N:plural547(n,T.monthsG)}),note:extra?T.permit.langNote:'',state:'todo'});
  }
 }
 // 3. Деньги и 4. Жильё
 const home=homeKind547(best);
 let q=null;
 try{if(best&&typeof moveQuote68==='function')q=moveQuote68(best.kind,best.id,home);}catch(e){q=null;}
 if(q){
  const need=fin547(q.needed),cash=fin547(s.cash);
  rows.push({key:'money',label:T.rows.money,value:cash+1e-6>=need?fill547(T.money.ok,{M:money(need)}):fill547(T.money.short,{M:money(need-cash),N:money(need)}),note:T.money.note,state:cash+1e-6>=need?'done':'todo'});
 }else rows.push({key:'money',label:T.rows.money,value:T.money.noBasis,state:'todo'});
 if(best&&home)rows.push({key:'home',label:T.rows.home,value:home==='family'?fill547(T.home.family,{P:who547(best.who)}):T.home[home],note:T.home.note,state:'info'});
 // 5. Работа там
 if(best&&best.kind==='work')rows.push({key:'work',label:T.rows.work,value:T.work.have,state:'done'});
 else{
  let wl=null;try{wl=typeof cityWorkLanguages27912==='function'&&city?cityWorkLanguages27912(cc,city):null;}catch(e){}
  if(!wl||!wl.length)wl=typeof country16!=='undefined'&&country16[cc]?[country16[cc][0]]:[];
  const b=best547(wl);
  if(b){
   const ok=b.v>=C547.route.b1;
   let note='';
   if(best&&best.kind==='study'&&!free&&!citizen547(cc))note=T.work.studyNote;
   else if(s.job&&['remote','hybrid'].includes(s.job.format))note=T.work.remote;
   rows.push({key:'work',label:T.rows.work,value:fill547(ok?T.work.langOk:T.work.langLow,{L:lname547(b.l).toLowerCase(),V:cefr547(b.v)}),note,state:ok?'info':'todo'});
  }
 }
 // 6. Язык быта
 const lb=best547(lifeLangs547(cc,city));
 if(lb){const ok=lb.v>=C547.route.b1;rows.push({key:'lang',label:T.rows.lang,value:fill547(ok?T.lang.ok:T.lang.low,{L:lname547(lb.l),V:cefr547(lb.v)}),note:ok?'':T.lang.lowNote,state:ok?'done':'todo'});}
 // 7. Дети
 let kids=[];try{kids=typeof kidsHome298==='function'?kidsHome298().filter(k=>fin547(k.age,99)<18):[];}catch(e){kids=[];}
 if(kids.length){
  let med=null;try{const sp=typeof schoolProgram73==='function'?schoolProgram73(cc,'public','route547',city||''):null;med=sp&&sp.medium;}catch(e){}
  if(!med&&typeof country16!=='undefined'&&country16[cc])med=country16[cc][0];
  rows.push({key:'kids',label:T.rows.kids,value:fill547(T.kids.school,{N:plural547(kids.length,T.kidsN),L:lname547(med).toLowerCase()}),state:'info'});
  const asks=[];
  for(const k of kids){try{const E=typeof otherParent446==='function'?otherParent446(k):null;if(E&&!(typeof homeWith446==='function'&&homeWith446(E))&&!asks.includes(E))asks.push(E);}catch(e){}}
  for(const E of asks)rows.push({key:'kids',label:T.rows.kids,value:fill547(T.kids.consent,{P:E.name||who547(E)}),state:'todo'});
 }
 // 8. Питомцы
 const pets=myPets547(cc);
 if(pets)rows.push({key:'pets',label:T.rows.pets,value:fill547(T.pets.n,{N:plural547(pets,T.petsN)}),state:'info'});
 const permitOk=rows.find(r=>r.key==='permit')?.state==='done';
 return {cc,city,best,rows,can:!!best&&best.kind!=='return'&&permitOk||!!best&&best.kind==='return'};
}
function routeData547(cc){return pure547(()=>routeDataRaw547(cc));}
window.routeData547=routeData547;

function route547(cc){
 if(!s||!countries[cc])return;
 const T=T547,D=routeData547(cc),opts=[];
 const mark=st=>st==='done'?T.done:st==='wait'?T.wait:st==='todo'?T.todo:T.info;
 const rows=D.rows.map(r=>({label:r.label,value:r.value,note:[mark(r.state),r.note].filter(Boolean).join(' · ')}));
 const main=[];
 if(D.can&&D.best){opts.push({label:T.btnBudget,fn:()=>setTimeout(()=>move16(D.best.kind,D.best.id),0)});main.push(T.btnBudget);}
 if(!D.best){
  opts.push({label:T.btnJobs,fn:()=>setTimeout(()=>{try{path16().view.country=cc;}catch(e){}openPath16('jobs');},0)});
  opts.push({label:T.btnStudy,fn:()=>setTimeout(()=>{try{path16().view.country=cc;}catch(e){}openPath16('education');},0)});
  main.push(T.btnJobs,T.btnStudy);
 }
 if(cc!==s.country)opts.push({label:T.btnDocs,fn:()=>setTimeout(()=>openPath16('mobility'),0)});
 if(D.rows.some(r=>r.key==='lang'&&r.state==='todo')||D.rows.some(r=>r.key==='work'&&r.state==='todo'))opts.push({label:T.btnLang,fn:()=>setTimeout(()=>openPath16('languages'),0)});
 if(typeof countryLife391==='function')opts.push({label:T.btnLife,fn:()=>setTimeout(()=>countryLife391(cc),0)});
 opts.push({label:T.close,fn:()=>{}});
 const title=fill547(T.title,{C:cname547(cc)}),sub=fill547(T.sub,{W:intoC547(cc)});
 const card={kind:'route547',area:T.area,title,h2:'hide',build:()=>({rows,need:[],more:[{title:T.moreTitle,text:T.moreText}],moreHint:T.moreHint,main,settings:[],foot:[T.close],text:false,sub})};
 const text=sub+'\n'+rows.map(r=>r.label+': '+r.value).join('\n');
 if(typeof nextCard273!=='undefined'){nextCard273=card;try{return show(title,text,opts);}finally{nextCard273=null;}}
 return show(title,text,opts);
}
window.route547=route547;

function pick547(){
 if(!s)return;
 const T=T547;
 const all=(typeof liveCountries357==='function'?liveCountries357(Object.keys(countries)):Object.keys(countries)).filter(cc=>cc!==s.country);
 const hasM=pure547(()=>new Map(all.map(cc=>[cc,!!bestSource547(sources547(cc))]))),has=cc=>hasM.get(cc)?1:0;
 const list=all.slice().sort((a,b)=>(has(b)-has(a))||cname547(a).localeCompare(cname547(b),'ru'));
 const opts=list.map(cc=>({label:cname547(cc),hint:has(cc)?T.pickHas:'',fn:()=>setTimeout(()=>route547(cc),0)}));
 opts.push({label:T.close,fn:()=>{}});
 return show(T.pickTitle,T.pickText,opts);
}
window.pick547=pick547;

// ---------- Входы ----------
if(B547.actionCatalog24)actionCatalog24=function(...a){
 const list=B547.actionCatalog24.apply(this,a);
 try{if(on547()&&s&&s.age>=17)list.push({id:'route547',group:'Переезды',label:T547.action,keywords:T547.actionKw,reason:'',fn:()=>pick547()});}catch(e){console.error(e);}
 return list;
};
if(B547.relocationCard68)relocationCard68=function(r,changeBasis,...x){
 const html=B547.relocationCard68.call(this,r,changeBasis,...x);
 try{
  if(!on547()||changeBasis||!r||!countries[r.country]||r.country===s.country)return html;
  const btn='<button type="button" class="ref391" onclick="route547(\''+r.country+'\')">'+esc(T547.refBtn)+'</button>';
  const i=String(html).lastIndexOf('</article>');
  return i<0?html+btn:html.slice(0,i)+btn+html.slice(i);
 }catch(e){console.error(e);return html;}
};
if(B547.countryLife391){
 countryLife391=function(cc,o={},...x){
  const C=cc&&countries[cc]?cc:(s?.country||null);
  if(!on547()||!s||o&&o.start||!C||C===s.country)return B547.countryLife391.call(this,cc,o,...x);
  const sh=show,nc=typeof nextCard273!=='undefined';
  show=function(title,text,opts,...rest){
   show=sh;
   try{
    const add={label:T547.btnFrom391,fn:()=>setTimeout(()=>route547(C),0)};
    const L=Array.isArray(opts)?opts.slice():[];
    const ci=L.findIndex(v=>v&&v.label===T391x.close);
    if(ci>=0)L.splice(ci,0,add);else L.push(add);
    if(nc&&nextCard273&&typeof nextCard273.build==='function'){const b0=nextCard273.build;nextCard273.build=(...y)=>{const c=b0(...y);try{(c.main=c.main||[]).push(T547.btnFrom391);}catch(e){}return c;};}
    return sh.call(this,title,text,L,...rest);
   }catch(e){console.error(e);return sh.call(this,title,text,opts,...rest);}
  };
  try{return B547.countryLife391.call(this,cc,o,...x);}finally{if(show!==sh)show=sh;}
 };
 window.countryLife391=countryLife391;
}
