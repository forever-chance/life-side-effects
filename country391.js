'use strict';
// Сборка 391 «Жизнь в стране» (решение владелицы 20.12). Справка по стране кнопкой: чего ждать от жизни в ней — как
// здесь живут, работа, деньги, законы, гражданство. Тексты — country391-data.js.
//
//  • Только то, что игра хранит и считает: зарплата и аренда — economy97 (economyCity97, геттеры 294 и поправки 294.3),
//    «семья из четырёх» — цель пробы 294.3 (0,147·T^1,5, по ней подобран nu страны), корзина — countries[cc].cost,
//    поиск работы — jobs299 seek × jobs299Cfg.mult, срочные — fixed305, удалёнка — remote336Country, пенсия —
//    retireAge283, pensionTable283 (nrr283 × wage283), здоровье — healthTable284, брак — law27580, усыновление и
//    суррогатное — law27519, второй брак — poly27588, нормы — norm331 и countryRows331, риски — country331.risk,
//    гражданство — citizenshipRules231, migr332Pmj, migr332Cit, группы реестра (jusSoli, eu, eaeu), климат —
//    climateOf288, язык — country16 / lang16 / native357, новости — newsRows333 (в жизни) или real333 (на старте).
//  • Окно «Жизнь в стране · Страна» — карточка 273 (kind 'country391'): плитка из шести фактов, разделы в «Подробнее».
//  • Входы: «Найти действие» → «Жизнь в стране», «Документы и переезд», окна выбора страны переезда (кнопка
//    «Как там живут» у каждой страны — placeReference, варианты окна не меняются) и экран новой жизни (кнопка у выбора
//    страны). На экране новой жизни расчёт идёт под заготовкой жизни (stub391: год 2026, состояние 294 новой жизни),
//    прежнее s возвращается до показа; кнопок, которые зовут choose, там нет — закрывается «×».
// Отрисовка и окна ничего не пишут в s, случайные числа игры не тратятся.

const T391x=T391;
const B391={actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null,
 mobilityView16:typeof mobilityView16==='function'?mobilityView16:null,
 intro:typeof intro==='function'?intro:null,show};
const Y391=2026; // год справки на экране новой жизни: год рождения героя ещё не выбран (2020–2030)

function fin391(x,d=0){x=Number(x);return Number.isFinite(x)?x:d;}
function fill391(str,o={}){return String(str??'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?o[k]:m);}
function plural391(n,w){const a=Math.abs(n)%100,b=a%10;return w[a>10&&a<20?2:b===1?0:b>=2&&b<=4?1:2];}
/* 408: после «около» — родительный: «около 4 месяцев», «около 1 месяца» */
function spanG391(m){m=Math.round(fin391(m));if(m>=12&&m%12===0){const y=m/12;return y+' '+gen391(y,T391x.yearsG);}return m+' '+gen391(m,T391x.monthsG);}
function span391(m){m=Math.round(fin391(m));if(m>=12&&m%12===0){const y=m/12;return y+' '+plural391(y,T391x.years);}return m+' '+plural391(m,T391x.months);}
function round391(v){
 const a=Math.abs(v);if(!Number.isFinite(v))return 0;
 const st=a>=1e6?1e4:a>=1e5?1000:a>=1e4?100:a>=1000?10:1;
 return Math.round(v/st)*st;
}
function money391(v,cc){
 const cur=countries[cc]?.currency||'';
 return round391(v).toLocaleString('ru-RU')+(cur?'\u00a0'+cur:'');
}
function cname391(cc){return countries[cc]?.name||cc;}
function inC391(cc){return typeof inCountry27536==='function'?inCountry27536(cc):'в '+cname391(cc);}
function pct391(x){return Math.round(fin391(x)*100);}
function city391(cc){const c=economy97?.countries?.[cc]?.cities;return c?Object.keys(c)[0]:'';}
function local391(v,cc){return typeof economyLocal97==='function'?economyLocal97(v,cc):v;}

// Заготовка жизни для экрана новой жизни: год справки, состояние 294 новой жизни (якорь 2022, поправки 294.3 целиком).
function stub391(cc){
 return {v:1,country:cc,birthCountry:cc,year:Y391,age:0,clock:{ticks:0,month:0},people:[],
  inf294:{v:1,seed:'391',a:2022,dep:true,b2942:2022,b2943:2022}};
}
// Расчёт: в жизни — по s; на экране новой жизни — под заготовкой, прежнее s возвращается сразу.
function under391(start,cc,fn){
 if(!start)return fn();
 const keep=s;s=stub391(cc);
 try{return fn();}finally{s=keep;}
}

// ---------- Факты ----------
function wageM391(cc){return fin391(economy97?.countries?.[cc]?.salary);}
function famPct391(cc){const T=fin391(typeof inflation2943!=='undefined'&&inflation2943.rows?.[cc]?.T,0);return T>0?.147*Math.pow(T,1.5):null;}
function rent391(cc){const c=city391(cc),e=c&&typeof economyCity97==='function'?economyCity97(cc,c):null;return e?{city:c,rent:local391(fin391(e.rent),cc),m2:local391(fin391(e.purchaseM2),cc),wage:local391(fin391(e.wage),cc)}:null;}
function seekM391(cc){const r=typeof jobs299!=='undefined'?jobs299[cc]:null;const m=fin391(Array.isArray(r?.seek)?r.seek[0]:r?.seek,0);const k=fin391(typeof jobs299Cfg!=='undefined'?jobs299Cfg.mult:1,1);return m>0?Math.round(m*k):null;}
function fixed391(cc,Y){return typeof fixed305==='function'&&typeof jobs305!=='undefined'?fin391(fixed305(cc,Y)):null;}
function retire391(cc,Y){return typeof retireAge283==='function'?[retireAge283(cc,Y,'m'),retireAge283(cc,Y,'f')]:null;}
function pension391(cc){
 const t=typeof table283==='function'?table283(cc):null;if(!t||typeof nrr283!=='function'||typeof wage283!=='function')return null;
 return {t,amount:nrr283(t,1)*fin391(wage283(cc))/12};
}
// «с 64 лет», «с 61 года», «с 63 лет и 3 месяцев» (родительный после «с»).
function gen391(n,w){return n%10===1&&n%100!==11?w[0]:w[1];}
function age391(a){const y=Math.floor(a+1e-9),m=Math.round((a-y)*12);return y+' '+gen391(y,T391x.yearsG)+(m?' и '+m+' '+gen391(m,T391x.monthsG):'');}
function wedLaw391(cc,Y){
 const v=typeof law27580==='function'?law27580(cc,Y):'none';
 let since=null;
 for(const [y,x] of (typeof marriageLaw27580!=='undefined'&&marriageLaw27580[cc]?.s)||[]){if(y>Y)break;if(x===v){if(since==null)since=y;}else since=null;}
 return {v,since};
}
function lang391(cc){
 const code=typeof country16!=='undefined'?country16[cc]?.[0]:null;
 const L=typeof lang16!=='undefined'?lang16:{};
 const n=typeof native357!=='undefined'?native357[cc]:null;
 const wa=typeof workAlt27912!=='undefined'?workAlt27912[cc]:null;
 const alt=n?.alt||wa||null;
 return {main:L[code]||code||'',alt:alt&&alt!==code?(L[alt]||alt):''};
}
function lower391(t){return String(t||'').charAt(0).toLowerCase()+String(t||'').slice(1);}
function citizenHere391(cc){try{return !!s&&((s.citizenships||[]).includes(cc)||s.citizenship===cc);}catch(e){return false;}}

// Все данные окна — чистая функция страны, года и режима (start: экран новой жизни).
function facts391(cc,o={}){
 const T=T391x,start=!!o.start;
 return under391(start,cc,()=>{
  const Y=start?Y391:fin391(s?.year,Y391),home=!start&&s?.country&&s.country!==cc&&countries[s.country]?.currency!==countries[cc]?.currency?s.country:null;
  const fx=v=>home&&typeof fxRate86==='function'?v*fxRate86(cc,home):null;
  const tiles=[],secs=[],btn={norms:false,news:false,cit:false};
  // Плитка
  const w=wageM391(cc);
  const R=rent391(cc);
  const wn=[R?fill391(T.tile.wageRent,{T:R.city,M:money391(R.rent,cc)}):'',home?fill391(T.tile.wageN,{H:money391(fx(w),home)}):''].filter(Boolean).join('; ');
  tiles.push({key:'wage',label:T.tile.wage,value:fill391(T.tile.wageV,{M:money391(w,cc)}),note:wn});
  const fp=famPct391(cc);
  if(fp!=null)tiles.push({key:'fam',label:T.tile.fam,value:fill391(T.tile.famV,{P:Math.round(fp*100)}),note:cc==='de'?String(T.tile.famN).replace(/;[^;]*$/,''):fill391(T.tile.famN,{D:Math.round(famPct391('de')*100)}) /* 408: Германию не сравниваем с самой собой */});
  const sk=seekM391(cc),fxd=fixed391(cc,Y);
  if(sk)tiles.push({key:'job',label:T.tile.job,value:fill391(T.tile.jobV,{S:spanG391(sk)}),note:fxd!=null?fill391(T.tile.jobN,{P:pct391(fxd)}):''});
  const ra=retire391(cc,Y);
  if(ra)tiles.push({key:'pen',label:T.tile.pen,value:ra[0]===ra[1]?fill391(T.tile.penV1,{A:age391(ra[0])}):fill391(T.tile.penV,{A:age391(ra[0]),B:age391(ra[1])}),note:(T.health.penCitCc||[]).includes(cc)?((T.health.penCitTile||{})[cc]||T.tile.penCit):''/* 580 */});
  const L=lang391(cc);
  if(L.main)tiles.push({key:'lang',label:T.tile.lang,value:L.main,note:L.alt?fill391(T.tile.langN,{L:lower391(L.alt)}):''});
  const WL=wedLaw391(cc,Y);
  tiles.push({key:'wed',label:T.tile.wed,value:T.tile.wedV[WL.v]||T.tile.wedV.none,note:WL.since&&WL.v!=='none'?fill391(T.tile.wedN,{Y:WL.since}):''});

  // Работа и деньги
  const P331=typeof country331!=='undefined'?country331[cc]:null,n331=(k)=>typeof norm331==='function'?norm331(cc,k,Y):null;
  const work=[];
  if(P331)work.push(fill391(T.work.week,{H:n331('work.h'),D:n331('work.vac')}));
  if(sk)work.push(fill391(T.work.seek,{S:spanG391(sk)}));
  if(fxd!=null)work.push(fill391(T.work.fixed,{P:pct391(fxd)}));
  const rm=typeof remote336Country!=='undefined'?remote336Country[cc]:null;
  if(rm)work.push(fill391(T.work.remote,{H:pct391(rm.h),R:pct391(rm.r)}));
  if(R)work.push(fill391(T.work.wageCity,{T:R.city,M:money391(R.wage,cc)}));
  const cost=fin391(countries[cc]?.cost);
  if(cost>0)work.push(fill391(T.work.cost,{M:money391(cost*.45/12,cc)}));
  if(R&&R.m2>0)work.push(fill391(T.work.buy,{T:R.city,M:money391(R.m2,cc)}));
  if(home){let b=1;while(b<1e7&&fx(b)<10)b*=10;work.push(fill391(T.work.fx,{A:money391(b,cc),B:money391(fx(b),home)}));}
  secs.push({key:'work',title:T.sec.work,text:work.join('\n')});

  // Семья и законы
  const fam=[];
  const wed=n331('fam.wed');if(Array.isArray(wed))fam.push(fill391(T.fam.wed,{M:Math.round(wed[0]),F:Math.round(wed[1])}));
  const kids=n331('fam.kids');if(Number.isFinite(kids))fam.push(fill391(T.fam.kids,{A:Math.round(kids)}));
  const lv=n331('fam.leave');if(Array.isArray(lv)){const a=lv.filter(Number.isFinite);if(a.length)fam.push(fill391(T.fam.leave,{A:Math.round(a.reduce((x,z)=>x+z,0)/a.length)}));}
  if(n331('fam.multi'))fam.push(T.fam.multi);
  const dv=n331('fam.div');if(Number.isFinite(dv))fam.push(T.fam.div[Math.max(0,Math.min(3,Math.floor(dv*4)))]);
  fam.push((T.fam.pair[WL.v]||T.fam.pair.none)+(WL.since&&WL.v!=='none'?fill391(T.fam.pairSince,{Y:WL.since}):T.fam.pairDot));
  if(typeof law27519==='function'){const PL=law27519(cc,Y);fam.push(T.fam.adopt[PL.adoptPair?'y':'n']);const sv=PL.surr?.mf;if(T.fam.surr[sv])fam.push(T.fam.surr[sv]);}
  if(typeof poly27588==='function'){const PO=poly27588(cc,Y);let t=T.fam.poly[PO.need]||T.fam.poly.no;if(PO.need!=='no'&&PO.who==='muslim')t=t.replace(/\.$/,'')+T.fam.poly.muslim;fam.push(t);}
  secs.push({key:'fam',title:T.sec.fam,text:fam.join('\n')});

  // Здоровье и пенсия
  const hl=[],H=typeof healthTable284!=='undefined'?healthTable284[cc]:null;
  if(H){
   if(T.health.model[H.ins?.model])hl.push(T.health.model[H.ins.model]);
   if(T.health.waits[H.ins?.waits])hl.push(T.health.waits[H.ins.waits]);
   if(fin391(H.private?.typical)>0)hl.push(fill391(T.health.private,{P:pct391(H.private.typical)}));
   const sr=fin391(H.sick?.rate),sm=fin391(H.sick?.maxMonths);
   hl.push(sr>0&&sm>0?fill391(T.health.sick,{P:pct391(sr),S:span391(sm)}):T.health.sickNo);
  }
  if(ra)hl.push(ra[0]===ra[1]?fill391(T.health.pen1,{A:age391(ra[0])}):fill391(T.health.pen,{A:age391(ra[0]),B:age391(ra[1])}));
  const PN=pension391(cc);
  if(PN){
   const t=PN.t;
   if((T.health.penCitCc||[]).includes(cc))hl.push((T.health.penCitBy||{})[cc]||T.health.penCit);/* 580 */
   else{
    hl.push(fill391(T.health.penSum,{F:span391(fin391(t.full)*12),M:money391(PN.amount,cc)}));
    if(fin391(t.need)>1)hl.push(fill391(T.health.penNeed,{S:span391(t.need*12)}));
    if(t.min)hl.push(T.health.penMin);
   }
   const ub=t.ub;
   hl.push(!ub?T.health.ubNo:ub.flat!=null?T.health.ubFlat:fill391(T.health.ub,{P:pct391(Array.isArray(ub.rate)?ub.rate[0]:ub.rate)}));
  }
  secs.push({key:'health',title:T.sec.health,text:hl.join('\n')});

  // Гражданство и переезд
  const ct=[];
  const inG=g=>{try{return typeof inGroup==='function'&&inGroup(cc,g);}catch(e){return false;}};
  ct.push(inG('jusSoli')?T.cit.soil:T.cit.blood);
  const CR=typeof citizenshipRules231!=='undefined'?citizenshipRules231[cc]:null;
  if(CR){ct.push(fin391(CR.months)>=360?T.cit.natNo:fill391(T.cit.nat,{S:span391(CR.months)}));ct.push(T.cit.dual[CR.dual?'y':'n']);}
  const PM=typeof migr332Pmj!=='undefined'?migr332Pmj[cc]:null;
  if(PM&&PM.m)ct.push(fill391(T.cit.pmj,{S:span391(PM.m)}));
  const CI=typeof migr332Cit!=='undefined'?migr332Cit[cc]:null;
  if(CI?.exam)ct.push(fill391(T.cit.exam,{E:CI.exam}));
  if(inG('eu'))ct.push(T.cit.free);
  if(inG('eaeu'))ct.push(T.cit.eaeu);
  if(!start&&s&&s.country===cc){
   if(citizenHere391(cc))ct.push(s.gender==='f'?T.cit.youCitF:T.cit.youCit);
   else{ct.push(T.cit.you);btn.cit=fin391(s.age)>=14&&typeof citizenPath332==='function';}
  }
  secs.push({key:'cit',title:T.sec.cit,text:ct.join('\n')});

  // Природа и риски
  const nt=[];
  const cl=typeof climateOf288==='function'?climateOf288(cc,R?.city):null;
  if(T.nature.climate[cl])nt.push(T.nature.climate[cl]);
  if(P331?.risk){
   const K=typeof country331T!=='undefined'?country331T.cc.riskV:{};
   const list=['fire','flood','quake','storm','wild'].map(k=>[k,fin391(n331('risk.'+k))]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,2);
   nt.push(list.length?fill391(T.nature.risk,{L:list.map(x=>fill391(T.nature.riskN,{K:K[x[0]]||x[0],S:Math.round(x[1])})).join('; ')}):T.nature.riskLow);
   if(Array.isArray(P331.ins))nt.push(fill391(T.nature.ins,{P:pct391(P331.ins[0])}));
  }
  secs.push({key:'nature',title:T.sec.nature,text:nt.join('\n')});

  // Как здесь принято
  if(typeof countryRows331==='function'){
   const rows=countryRows331(cc).filter(r=>r&&r.value);
   const txt=rows.map(r=>r.label+': '+r.value).join('\n');
   secs.push({key:'norms',title:T.sec.norms,text:txt+(start?'':'\n'+T.norms.lead)});
   btn.norms=!start&&typeof countryMenu331==='function';
  }

  // Новости
  let nw=[];
  try{
   if(start){if(typeof real333==='function')nw=real333(cc).filter(e=>e.ay<=Y).sort((a,b)=>(b.ay*12+b.am)-(a.ay*12+a.am));}
   else if(typeof newsRows333==='function'){const r=newsRows333(cc);nw=[...r.ann,...r.was];}
  }catch(e){console.error(e);nw=[];}
  const ttl=e=>{try{return typeof full333==='function'?full333(e)[0]:'';}catch(x){return '';}};
  const top=nw.slice(0,3).map(e=>{const t=ttl(e);return t?e.ey+' — '+t:'';}).filter(Boolean);
  secs.push({key:'news',title:T.sec.news,text:top.length?T.news.lead+'\n'+top.join('\n')+(start?'':'\n'+T.news.more):T.news.none});
  btn.news=!start&&typeof newsMenu333==='function';

  return {cc,Y,start,home,tiles,secs:secs.filter(x=>x.text),btn,
   nums:{wage:w,fam:fp,rent:R?.rent??null,seek:sk,fixed:fxd,retire:ra,pension:PN?.amount??null,wed:WL.v}};
 });
}

// ---------- Окно ----------
function css391(){
 if(document.getElementById('css391'))return;
 const st=document.createElement('style');st.id='css391';
 st.textContent='#modal:has(.more273[data-kind="country391"]) .top273{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'+
  '@media (max-width:560px){#modal:has(.more273[data-kind="country391"]) .top273{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '#modal:has(.more273[data-kind="country391"]) .top273 .row273{display:block;border:1px solid var(--line,#ddd);border-radius:8px;padding:8px 10px;margin:0}'+
  '#modal:has(.more273[data-kind="country391"]) .top273 .row273 dt{font-size:12px;color:var(--muted,#777);margin:0 0 2px}'+
  '#modal:has(.more273[data-kind="country391"]) .top273 .row273 dd{margin:0;font-weight:600;text-align:left}'+
  '#modal:has(.more273[data-kind="country391"]) .top273 .row273 dd small{display:block;font-weight:400;margin-top:2px}'+
  '.link391{display:inline-block;margin:6px 0 0;padding:0;font-size:13px;width:auto;min-height:0;background:none;border:0;box-shadow:none;text-decoration:underline;color:var(--muted,#777);cursor:pointer}'+
  '.ref391{display:inline-block;vertical-align:middle;margin:0 0 0 10px;padding:2px 4px;min-height:0;box-shadow:none;font-size:12px;width:auto;background:none;border:0;text-decoration:underline;color:var(--muted,#777);cursor:pointer}';
 document.head.append(st);
}
// Окно «Жизнь в стране · Страна». o.start — экран новой жизни; o.back — функция «Назад» (окно выбора страны).
function countryLife391(cc,o={}){
 cc=cc&&countries[cc]?cc:(s?.country||null);if(!cc)return;
 css391();
 const T=T391x,start=!!o.start||!s,F=facts391(cc,{start});
 const sub=fill391(start?T.subStart:T.sub,{W:inC391(cc),Y:F.Y});
 const rows=F.tiles.map(t=>({label:t.label,value:t.value,note:t.note||''}));
 const more=F.secs.map(x=>({title:x.title,text:x.text}));
 const opts=[];
 if(!start){
  if(F.btn.norms)opts.push({label:T.btnCountry,fn:()=>setTimeout(()=>countryMenu331(cc),0)});
  if(F.btn.news)opts.push({label:T.btnNews,fn:()=>setTimeout(()=>newsMenu333(cc),0)});
  if(F.btn.cit)opts.push({label:T.btnCit,fn:()=>setTimeout(()=>citizenPath332(),0)});
  if(typeof o.back==='function')opts.push({label:T.back,fn:()=>setTimeout(o.back,0)});
  opts.push({label:T.close,fn:()=>closeModal()});
 }
 const title=fill391(T.title,{C:cname391(cc)});
 const card={kind:'country391',area:T.area,title,h2:'hide',build:()=>({rows,need:[],more,moreHint:T.moreHint,main:[],settings:[],
  foot:start?[]:[T.close,...(typeof o.back==='function'?[T.back]:[])],text:false,sub})};
 const text=sub+'\n'+rows.map(r=>r.label+': '+r.value).join('\n');
 if(typeof nextCard273!=='undefined'){nextCard273=card;try{return show(title,text,opts);}finally{nextCard273=null;}}
 return show(title,text,opts);
}
window.countryLife391=countryLife391;
window.facts391=facts391;

// ---------- Входы ----------
if(B391.actionCatalog24)actionCatalog24=function(...a){
 const list=B391.actionCatalog24.apply(this,a);
 try{list.push({id:'country391',group:'Переезды',label:T391x.action,keywords:T391x.actionKw,reason:'',fn:()=>countryLife391(s?.country)});}catch(e){console.error(e);}
 return list;
};
if(B391.mobilityView16)mobilityView16=function(...a){
 const html=B391.mobilityView16.apply(this,a);
 let out=html;
 try{out=refs391(out);}catch(e){console.error(e);}
 try{if(s&&s.country&&typeof button16==='function')return out+'<section class="path-card"><h3>'+esc(T391x.docsTitle)+'</h3>'+button16(fill391(T391x.docsBtn,{W:inC391(s.country)}),"countryLife391('"+s.country+"')")+'</section>';}catch(e){console.error(e);}
 return out;
};
// «Документы и переезд» → «Переезд»: после каждой кнопки «Переехать · / Вернуться · Страна» (move16) — «Как там живут».
function refBtn391(cc){return '<button type="button" class="ref391" onclick="countryLife391(\''+cc+'\')">'+esc(T391x.refBtn)+'</button>';}
function refs391(html){
 css391();
 return String(html).replace(/(<button[^<]*?move16\((?:'|&#39;)return(?:'|&#39;),(?:'|&#39;)([a-z]{2})(?:'|&#39;)\)[^<]*?<\/button>)/g,(m,b,cc)=>countries[cc]?b+refBtn391(cc):b);
}
// Экран новой жизни: кнопка у выбора страны (случайная страна — без кнопки).
function startLife391(){
 const v=document.getElementById('country')?.value;
 if(!v||!countries[v])return;
 countryLife391(v,{start:true});
}
window.startLife391=startLife391;
function introBtn391(){
 try{
  const sel=document.getElementById('country');if(!sel)return;
  css391();
  let b=document.getElementById('life391');
  if(!b){b=document.createElement('button');b.type='button';b.id='life391';b.className='link391';b.textContent=T391x.startBtn;b.title=T391x.startHint;b.setAttribute('onclick','startLife391()');sel.insertAdjacentElement('afterend',b);}
  const upd=()=>{b.hidden=!countries[sel.value];};
  upd();
  if(!sel.dataset.l391){sel.dataset.l391='1';sel.addEventListener('change',upd);}
 }catch(e){console.error(e);}
}
if(B391.intro)intro=function(...a){const r=B391.intro.apply(this,a);introBtn391();return r;};

// Окна выбора страны переезда: под каждой страной — «Как там живут». Варианты окна и choose(i) не меняются.
const titles391=new Set(['Переезд начинается с подготовки','Куда смотреть?','Переезд как план']);
const show391=show;
show=function(title,text,opts,...rest){
 try{
  if(titles391.has(title)&&Array.isArray(opts)){
   const byName={};for(const [k,v] of Object.entries(countries))byName[v.name]=k;
   const back=()=>show(title,text,opts,...rest);
   opts=opts.map(o=>{const cc=o&&byName[o.label];if(!cc||o.placeReference)return o;
    css391();window.__back391=back;
    return {...o,placeReference:'<button type="button" class="ref391" onclick="countryLife391(\''+cc+'\',{back:window.__back391})">'+esc(T391x.refBtn)+'</button>'};});
  }
 }catch(e){console.error(e);}
 return show391.call(this,title,text,opts,...rest);
};
