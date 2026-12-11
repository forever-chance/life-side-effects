'use strict';
// 332 «Мигранты: гражданство и адаптация» (бэклог п. 39). Числа и слова — migr332-data.js.
//
//  • «Почему у меня такие гражданства»: строка «Гражданство» в профиле (подсказка и окно по нажатию — bioDetail) и
//    карточка «Гражданства» в досье — откуда каждое: место рождения, родители (претензии citizenshipClaims166),
//    натурализация (citizenshipHistory231), прежнее, которое прекратилось, незарегистрированное, брак (право жить, не
//    гражданство). Только чтение: всё, что игра уже хранит.
//  • Подпись режима семьи на экране новой жизни (под «Происхождение семьи», меняется с режимом и страной).
//  • «Путь к гражданству» (citizenPath332, карточка 273 kind 'citizen332'): шкала «приезд → ПМЖ → гражданство», срок,
//    язык, экзамен, доход, что будет с прежним гражданством, что гражданство даёт. Сроки, язык и сбор — те, что проверяют
//    settlementQuote124 и naturalizationQuote45; экзамен и доход — пояснения (в игре экзамен заменяет язык B1).
//  • ПМЖ по странам (migr332Pmj): у первых 14 стран прежнее правило (5 лет, 1%, без языка), у 11 поздних — своё (срок,
//    сбор, язык) — обёртка settlementQuote124: число на кнопке = списание settle124.
//  • Адаптация: культурный шок после переезда в чужую страну (настроение −1 в 3–6 месяцы по h2752, записи «Первые месяцы»
//    и «Свои места», мысль), мысль о близких, которые остались дома («Созвониться», «Написать» — 275.43), строка о
//    родителях-мигрантах в «Семье, в которой вы родились».
// Правила: случайные числа игры не тратятся (h2752), отрисовка и окна не пишут, денег (кроме прежнего сбора ПМЖ) нет;
// состояние s.migr332 {v, base, done, sh} заводят месяц, новая жизнь и продолжение. Старое сохранение — снимок: шок только
// у переезда после первого месяца с 332. Продолжение 274 — гражданства по правилам места рождения (jus soli).
const B332={};
for(const k of ['intro','bioRows','bioDetail','dossierView87','dossierBirthStory87','settlementQuote124','autonomousMonth',
 'start','transformLife274','candidateList2771','still2771','acts2771','actionCatalog24','mobilityView16'])
 B332[k]=typeof window[k]==='function'?window[k]:null;
const C332=migr332Cfg,T332=migr332T;

// ---------- помощники ----------
function h332(k){return typeof h2752==='function'?h2752('332|'+k):.5;}
function tick332(){return s?.clock?.ticks??0;}
function pick332(list,k){return Array.isArray(list)&&list.length?list[Math.floor(h332(k)*list.length)%list.length]:String(list??'');}
function cname332(cc){return countries[cc]?.name||cc;}
function gen332(cc){return migr332Gen[cc]||cname332(cc);}
// [м|ж] — герой, {м|ж} — человек p, потом {X}.
function fill332(t,o={},p=null){
 const hf=s?.gender==='f',pf=p?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]??'');
}
function dur332(m){
 m=Math.max(0,Math.round(m||0));
 const y=Math.floor(m/12),r=m%12;
 if(!y)return r+' мес.';
 return typeof years==='function'?years(y)+(r?' '+r+' мес.':''):y+' г.'+(r?' '+r+' мес.':'');
}
// «после 3 лет», «после 1 года», «после 8 мес.»
function durGen332(m){
 m=Math.max(0,Math.round(m||0));const y=Math.floor(m/12),r=m%12;
 const yw=n=>n+(n%10===1&&n%100!==11?' года':' лет');
 if(!y)return r+' мес.';
 return yw(y)+(r?' '+r+' мес.':'');
}
// «в первый год», «в первые 23 года», «в первые 3 мес.»
function firstPeriod332(m){
 m=Math.max(0,Math.round(m||0));
 if(m%12||!m)return 'в первые '+m+' мес.';
 const y=m/12;if(y===1)return 'в первый год';
 return 'в первые '+(typeof years==='function'?years(y):y+' лет');
}
function lvl332(lang){return Math.min(6,Math.floor(s?.path16?.languages?.[lang]||0));}
function cefr332(n){return typeof cefr16!=='undefined'&&cefr16[n]||String(n);}
function langOf332(cc){return typeof country16!=='undefined'&&country16[cc]?.[0]||null;}
function langName332(l){return typeof lang16!=='undefined'&&lang16[l]||l;}
function roleWord332(p){return p?.role==='Мать'?'Мама':p?.role==='Отец'?'Папа':'Родитель';}
function cits332(){return Array.isArray(s?.citizenships)?s.citizenships:[s?.citizenship].filter(Boolean);}
function rules332(cc){return typeof citizenshipRules231!=='undefined'&&citizenshipRules231[cc]||{months:60,dual:true};}
function pmj332(cc){return migr332Pmj[cc]||migr332Pmj.nl;}

// ---------- 1. Откуда гражданства ----------
// [{cc, how, note, kind}] — гражданства героя и строки «прежнее», «не оформлено», «брак». Только чтение.
function citizenWhy332(){
 if(!s)return [];
 const out=[],cl=s.identity17?.citizenshipClaims166||{},hist=Array.isArray(s.citizenshipHistory231)?s.citizenshipHistory231:[],H=T332.how;
 const ppl=s.people||[],year=t=>s.year-Math.floor(Math.max(0,tick332()-t)/12);
 for(const cc of cits332()){
  if(!countries[cc])continue;
  const nat=hist.filter(h=>Array.isArray(h.to)&&h.to.includes(cc)&&!(h.from||[]).includes(cc)).at(-1);
  if(nat){
   // Свою заявку (documents45) отличает только её запись: naturalize231 пишет «Семейная натурализация» в обоих случаях.
   const own=s.documents45?.naturalization?.status==='completed'&&s.documents45.naturalization.country===cc;
   const B=own?H.natSelf:H.natFamily;
   out.push({cc,kind:'nat',how:H.nat,note:fill332(H.natNote,{Y:year(nat.tick),B})});continue;
  }
  const c=cl[cc];
  if(c?.basis==='birthplace'){out.push({cc,kind:'soil',how:H.birthplace,note:fill332(H.birthplaceNote,{W:typeof inCountry27536==='function'?inCountry27536(cc):'в '+cname332(cc)})});continue;}
  if(c?.basis==='descent'||c?.basis==='registered-descent'){
   const holders=ppl.filter(p=>['Мать','Отец'].includes(p.role)&&(p.citizenships||[]).includes(cc));
   const P=ppl.find(p=>p.id===c.parent)||holders[0];
   if(holders.length>1)out.push({cc,kind:'descent',how:H.descentBoth,note:H.descentBothNote});
   else out.push({cc,kind:'descent',how:H.descent,note:P?fill332(H.descentNote,{R:roleWord332(P),N:P.name},P):H.startNote});
   continue;
  }
  if(c?.basis==='settled-parent'){
   const P=ppl.find(p=>['Мать','Отец'].includes(p.role)&&p.permanentResident&&p.country===cc)||ppl.find(p=>['Мать','Отец'].includes(p.role));
   out.push({cc,kind:'settled',how:H.settled,note:P?fill332(H.settledNote,{r:roleWord332(P).toLocaleLowerCase('ru'),N:P.name},P):H.startNote});continue;
  }
  if(s.migr332?.heir)out.push({cc,kind:'heir',how:H.heir,note:H.heirNote});
  else out.push({cc,kind:'start',how:H.start,note:H.startNote});
 }
 // Прежнее: прекратилось при натурализации (страна не допускает двух гражданств).
 for(const h of hist){
  for(const cc of h.from||[])if(!(h.to||[]).includes(cc)&&!cits332().includes(cc)&&countries[cc]){
   // Чьё правило сработало (naturalize231): новая страна не допускает двух — она, иначе прежняя, которая не допускает.
   const nw=(h.to||[]).find(k=>!(h.from||[]).includes(k))||s.country;
   const by=nw==='nl'||!rules332(nw).dual?nw:!rules332(cc).dual?cc:(h.from||[]).find(k=>!rules332(k).dual)||nw; /* 275.93: прекратилось — правило этой страны */
   const why=migr332Cit[by]?.dual||'';
   out.push({cc,kind:'lost',how:H.lost,note:fill332(H.lostNote,{Y:year(h.tick),G:gen332(by)})+(why?' '+why.charAt(0).toUpperCase()+why.slice(1)+'.':'')});
  }
 }
 // Не оформлено: право зарегистрировать гражданство по происхождению, которым не воспользовались.
 for(const [cc,c] of Object.entries(cl)){
  if(c?.basis!=='registration'||cits332().includes(cc)||!countries[cc])continue;
  const open=typeof birthRegistrationAvailable167==='function'&&birthRegistrationAvailable167(c);
  if(!open)out.push({cc,kind:'reg',how:H.reg,note:fill332(H.regNote,{M:firstPeriod332(c.limitMonths??23*12)})});
 }
 // Брак: супруг — гражданин страны, где живёте, а вы — нет.
 const P=ppl.find(p=>p.alive!==false&&p.married&&p.role==='Партнер');
 if(P&&s.age>=18&&!cits332().includes(s.country)&&(P.citizenships||[]).includes(s.country))
  out.push({cc:s.country,kind:'marry',how:H.marry,note:fill332(H.marryNote,{N:P.name},P)});
 return out;
}
function whyLine332(){
 const rows=citizenWhy332().filter(r=>!['lost','reg','marry'].includes(r.kind));
 return rows.map(r=>cname332(r.cc)+' — '+String(r.how).toLocaleLowerCase('ru')).join('; ');
}
function citizenMenu332(){
 const rows=citizenWhy332(),opts=[];
 const cc=s.country,mine=cits332().includes(cc);
 const regs=Object.entries(s.identity17?.citizenshipClaims166||{}).filter(([k,c])=>c?.basis==='registration'&&!cits332().includes(k)&&countries[k]&&typeof birthRegistrationAvailable167==='function'&&birthRegistrationAvailable167(c));
 for(const [k] of regs)opts.push({label:'Зарегистрировать гражданство · '+cname332(k),fn:()=>{try{registerBirthCitizenship166(k);}catch(e){console.error(e);}citizenMenu332();}});
 const pathLabel=fill332(T332.pathBtn,{C:cname332(cc)});
 if(!mine&&s.age>=14)opts.push({label:pathLabel,fn:()=>citizenPath332()});
 else if(mine)opts.push({label:pathLabel,fn:()=>citizenPath332()});
 opts.push({label:T332.close,fn:()=>{}});
 const text=rows.length?T332.lead:T332.none;
 if(typeof nextCard273!=='undefined')nextCard273={kind:'citizen332',area:'Документы',title:T332.title,h2:'hide',build:()=>({
  text:false,sub:cits332().map(cname332).join(', '),
  rows:rows.map(r=>({label:cname332(r.cc),value:r.how,note:r.note})),
  main:[opts[0].label],
  status:{text:rows.length?T332.lead:T332.none,tone:'ok'},
  more:[]
 })};
 try{show(T332.title,text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 2. Путь к гражданству ----------
// Сколько месяцев вы живёте в стране: учёт семейного оформления 231, иначе история проживания. Только чтение.
function livedHere332(cc=s.country){
 if(cc===s.birthCountry&&!arrival332())return Math.max(0,Math.round((s.age||0)*12));
 const n=s.family17?.citizenship231;
 if(n&&n.country===cc&&Number.isFinite(n.since))return Math.max(0,tick332()-n.since);
 const a=arrival332();
 if(a&&a.cc===cc)return Math.max(0,tick332()-a.t);
 return Math.max(0,tick332());
}
function bar332(now,total,mark){
 const N=C332.bar,f=total>0?Math.min(1,now/total):1,k=Math.round(f*N),mk=total>0&&mark<total?Math.round(mark/total*N):-1;
 let out='';for(let i=0;i<N;i++)out+=(i===mk&&i>=k?'◆':i<k?'■':'□');
 return out;
}
function pathData332(cc=s.country){
 const R=rules332(cc),P=pmj332(cc),I=migr332Cit[cc]||{},x=s.path16||{},lang=langOf332(cc);
 const citizen=cits332().includes(cc);
 const lived=livedHere332(cc),hasPmj=(x.permits||[]).some(p=>p.country===cc&&p.permanent);
 let pq=null;try{if(!citizen&&cc===s.country&&typeof settlementQuote124==='function')pq=settlementQuote124();}catch(e){pq=null;}
 const need=pq?pq.required:P.m;
 const replace=cc==='nl'||!R.dual; /* 275.93: двух не допускает новая страна — заменяются все; иначе — только гражданства стран, которые не допускают двух (fixes27593.js naturalize231) */
 return {cc,R,P,I,lang,lv:lang?lvl332(lang):0,citizen,lived,hasPmj,pq,pmjNeed:need,citNeed:R.months,replace};
}
function gives332(cc){
 const I=migr332Cit[cc]||{},out=[T332.work,T332.noRenew,T332.vote];
 if(typeof freeMovement95!=='undefined'&&freeMovement95.includes(cc))out.push(T332.eu);
 if(I.pass)out.push(T332.passport);
 return out;
}
function lowerFirst332(x){x=String(x||'');return x.charAt(0).toLocaleLowerCase('ru')+x.slice(1);}
function pathRows332(d){
 const rows=[],T=T332,C=cname332(d.cc);
 if(d.citizen){
  rows.push({label:T.gives,value:gives332(d.cc).join(', ')});
  return rows;
 }
 const total=Math.max(d.citNeed,d.pmjNeed,1);
 rows.push({label:T.scale,value:bar332(d.lived,total,d.pmjNeed),note:T.here+': '+dur332(d.lived)+' · '+T.pmj.toLocaleLowerCase('ru')+' — '+dur332(d.pmjNeed)+' · '+T.cit.toLocaleLowerCase('ru')+' — '+dur332(d.citNeed)});
 rows.push({label:T.lived,value:d.cc===s.birthCountry&&!arrival332()?T.sinceBirth:dur332(d.lived)});
 const pLeft=Math.max(0,d.pmjNeed-d.lived);
 const basis=!d.pq||!d.pq.reasons.some(r=>/^Нужно действующее разрешение/.test(r));
 rows.push({label:T.pmj,value:d.hasPmj?T.pmjHave:!basis?T.pmjNeed:pLeft?fill332(T.pmjIn,{M:dur332(pLeft)}):d.pq&&d.pq.reasons.length?lowerFirst332(d.pq.reasons[0]):T.pmjReady,
  note:fill332(T.pmjAfter,{M:durGen332(d.pmjNeed)})+(d.pq&&d.pq.fee?' · сбор '+money(d.pq.fee):'')+(d.P.lang?' · язык '+cefr332(d.P.lang):'')});
 const cLeft=Math.max(0,d.citNeed-d.lived);
 rows.push({label:T.cit,value:cLeft?fill332(T.citIn,{M:dur332(cLeft)}):T.citReady,note:fill332(T.citAfter,{M:durGen332(d.citNeed)})+(typeof c==='function'?' · сбор '+money(c().cost*.015):'')});
 if(d.lang)rows.push({label:T.lang,value:d.lv>=3?fill332(T.langOk,{L:langName332(d.lang),H:cefr332(d.lv)}):fill332(d.lv>0?T.langNeed:T.langNone,{L:langName332(d.lang),H:cefr332(d.lv),N:cefr332(3)})}); /* 275.93: без «A0» */
 if(d.I.exam)rows.push({label:T.exam,value:d.I.exam,note:T.examNote});
 if(d.I.inc)rows.push({label:T.inc,value:d.I.inc});
 const old=cits332().filter(k=>k!==d.cc),drop=d.replace?old:old.filter(k=>!rules332(k).dual),keep=old.filter(k=>!drop.includes(k)); /* 275.93 */
 if(old.length)rows.push({label:T.dual,value:!drop.length?T.keep:!keep.length?T.drop:drop.length>1?T.dropSomeMany:T.dropSome,note:(drop.length&&keep.length?fill332(T.dropOf,{G:'гражданства '+drop.map(gen332).join(', ')})+'; '+fill332(T.keepOf,{G:'гражданство '+keep.map(gen332).join(', ')}):'гражданство '+old.map(gen332).join(', '))+' · '+(d.I.dual||'')});
 rows.push({label:T.gives,value:gives332(d.cc).join(', ')});
 return rows;
}
function citizenPath332(){
 const cc=s.country,d=pathData332(cc),rows=pathRows332(d),opts=[];
 if(!d.citizen&&typeof settlementMenu124==='function')opts.push({label:T332.btnPmj,fn:settlementMenu124});
 if(!d.citizen&&typeof naturalizationMenu45==='function')opts.push({label:T332.btnCit,fn:naturalizationMenu45});
 if(!d.citizen&&typeof openPath16==='function')opts.push({label:T332.btnLang,fn:()=>openPath16('languages')});
 opts.push({label:T332.close,fn:()=>{}});
 const lead=d.citizen?(s.gender==='f'?T332.citizenLeadF:T332.citizenLead):fill332(T332.pathLead,{C:gen332(cc)},null);
 const howText=fill332(T332.howText,{C:(d.I.c||'C')+'/'+(d.P.c||'C'),S:d.P.src})+(d.P.old?' '+T332.pmjOld:'');
 if(typeof nextCard273!=='undefined')nextCard273={kind:'citizen332',area:'Документы',title:T332.pathTitle,h2:'hide',build:()=>({
  text:false,sub:cname332(cc),rows,main:[opts[0].label],
  status:{text:lead,tone:d.citizen?'ok':'neutral'},
  more:[{title:T332.howTitle,text:howText}],moreHint:T332.howTitle.toLocaleLowerCase('ru')
 })};
 try{show(T332.pathTitle,lead,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ---------- 3. ПМЖ по странам (поздние 11) ----------
if(B332.settlementQuote124)settlementQuote124=function(...a){
 const q=B332.settlementQuote124.apply(this,a);
 try{
  const P=migr332Pmj[q.country];
  if(!P||P.old)return q;
  // Старое сохранение (пин, как 275.37): у кого при первом открытии по прежнему правилу ПМЖ уже было можно — прежнее.
  // До первого месяца с 332 (состояния ещё нет) — так же, если по прежнему правилу можно.
  if(s.migr332?.pin?.[q.country]||!s.migr332&&!q.reasons.length)return q;
  const reasons=q.reasons.filter(r=>!/^До минимального срока/.test(r));
  if(q.months<P.m&&!reasons.some(r=>/уже есть/.test(r)))reasons.push('До минимального срока ещё '+(P.m-q.months)+' мес.');
  const lang=langOf332(q.country);
  if(P.lang&&lang&&lvl332(lang)<P.lang&&!reasons.some(r=>/уже есть/.test(r)))reasons.push('Местный язык от '+cefr332(P.lang));
  let rs=reasons;try{if(typeof dateReasons27310==='function')rs=dateReasons27310(reasons,0);}catch(e){rs=reasons;}
  return {...q,required:P.m,reasons:rs,fee:Math.round(c().cost*P.fee),v332:1};
 }catch(e){console.error(e);return q;}
};

// ---------- 4. Экран: профиль, досье, новая жизнь ----------
if(B332.bioRows)bioRows=function(...a){
 const rows=B332.bioRows.apply(this,a);
 try{const r=rows.find(r=>r[0]==='citizenship');const w=whyLine332();if(r&&w)r[3]=w+'.';}catch(e){}
 return rows;
};
if(B332.bioDetail)bioDetail=function(id,...a){
 if(id==='citizenship'&&s&&!s.dead)return citizenMenu332();
 return B332.bioDetail.call(this,id,...a);
};
function dossierCard332(){
 const rows=citizenWhy332();
 if(!rows.length)return '';
 const dl='<dl>'+rows.map(r=>'<div><dt>'+esc(cname332(r.cc))+'</dt><dd>'+esc(r.how)+'<small> · '+esc(r.note)+'</small></dd></div>').join('')+'</dl>';
 const btn='<button class="small" onclick="citizenPath332()">'+esc(fill332(T332.pathBtn,{C:cname332(s.country)}))+'</button>';
 return '<section class="dossier-card87 migr332"><h2>'+esc(T332.title)+'</h2>'+dl+(s.age>=14?btn:'')+'</section>';
}
if(B332.dossierView87)dossierView87=function(...a){
 const html=B332.dossierView87.apply(this,a);
 try{
  const card=dossierCard332();if(!card)return html;
  const i=html.indexOf('</section>');
  return i<0?html+card:html.slice(0,i+10)+card+html.slice(i+10);
 }catch(e){console.error(e);return html;}
};
// «Семья, в которой вы родились»: родители-мигранты — откуда приехали, за сколько до вашего рождения, чьи граждане.
function bornLines332(b){
 const out=[],B=T332.born;
 // Снимок родителей при рождении есть только у жизней с досье при рождении; иначе — нынешние карточки родителей.
 const base=Array.isArray(b?.parents)&&b.parents.length?b.parents:(s.people||[]).filter(p=>['Мать','Отец'].includes(p.role));
 const ps=base.filter(p=>p&&p.birthCountry&&countries[p.birthCountry]&&b?.country&&p.birthCountry!==b.country);
 if(!ps.length)return out;
 for(const p of ps){
  const live=(s.people||[]).find(q=>q.id===p.id)||p,years0=live.residenceYears;
  const citNow=(p.citizenships||[]).includes(b.country);
  const C=citNow?fill332(B.cit,{},live):fill332(B.citOld,{G:gen332((p.citizenships||[])[0]||p.birthCountry)},live);
  const from='из '+gen332(p.birthCountry);
  const o={R:roleWord332(p),N:p.name,F:from,C};
  if(Number.isFinite(years0)&&years0>0&&years0<10)out.push(fill332(B.came,{...o,Y:typeof years==='function'?years(years0):years0+' г.'},live));
  else out.push(fill332(B.cameLong,o,live));
 }
 if(b.familyMode==='mixed')out.unshift(B.mixed);
 return out;
}
if(B332.dossierBirthStory87)dossierBirthStory87=function(b,...a){
 const html=B332.dossierBirthStory87.call(this,b,...a);
 try{
  const lines=bornLines332(b);if(!lines.length)return html;
  const add='<p class="migr332">'+esc(lines.join(' '))+'</p>';
  return html+add;
 }catch(e){console.error(e);return html;}
};
// Подпись режима семьи под «Происхождение семьи».
function modeText332(){
 const mode=document.getElementById('familyOrigin17')?.value||'random',cc=document.getElementById('country')?.value||'';
 const soil=['us','ca','br','mx'].includes(cc);
 const W=typeof inCountry27536==='function'?inCountry27536(cc):'в '+cname332(cc);
 if(mode==='migrant'&&soil){
  // Гражданство родителей бывает только регистрацией (Бразилия — родители из Японии): правило рождения 166 само скажет.
  let reg=false;const o=typeof migrantOrigins17!=='undefined'?migrantOrigins17[cc]:null;
  try{if(o&&typeof birthCitizenshipClaims166==='function'){const ps=[{id:'m332',citizenships:[o],country:cc,birthCountry:o,permanentResident:false,residenceYears:2},{id:'f332',citizenships:[o],country:cc,birthCountry:o,permanentResident:false,residenceYears:2}];reg=birthCitizenshipClaims166(cc,ps,2022,0)?.[o]?.basis==='registration';}}catch(e){reg=false;}
  if(reg)return fill332(T332.mode.migrantSoilReg,{W:W.charAt(0).toUpperCase()+W.slice(1),G:gen332(o)});
  return fill332(T332.mode.migrantSoil,{W});
 }
 return T332.mode[mode]||T332.mode.random;
}
function modeHint332(){
 try{
  const sel=document.getElementById('familyOrigin17');if(!sel)return;
  let h=document.getElementById('familyOriginHint332');
  if(!h){h=document.createElement('small');h.id='familyOriginHint332';h.className='hint332';h.style.display='block';h.style.marginTop='4px';sel.insertAdjacentElement('afterend',h);}
  h.textContent=modeText332();
  if(!sel.dataset.m332){sel.dataset.m332='1';sel.addEventListener('change',modeHint332);}
  const cs=document.getElementById('country');if(cs&&!cs.dataset.m332){cs.dataset.m332='1';cs.addEventListener('change',modeHint332);}
 }catch(e){console.error(e);}
}
if(B332.intro)intro=function(...a){const r=B332.intro.apply(this,a);modeHint332();return r;};

// «Документы и переезд»: кнопка пути к гражданству.
if(B332.mobilityView16)mobilityView16=function(...a){
 const html=B332.mobilityView16.apply(this,a);
 try{if(s&&s.age>=14)return html+'<section class="path-card"><h3>'+esc(T332.title)+'</h3>'+(typeof button16==='function'?button16(fill332(T332.pathBtn,{C:cname332(s.country)}),'citizenPath332()')+button16(T332.title,'citizenMenu332()'):'')+'</section>';}catch(e){console.error(e);}
 return html;
};
if(B332.actionCatalog24)actionCatalog24=function(...a){
 const list=B332.actionCatalog24.apply(this,a);
 try{list.push({id:'citizen332',group:'Переезды',label:'Гражданство: откуда и как получить',keywords:'гражданство паспорт натурализация пмж постоянное проживание вид на жительство двойное гражданство мигрант',reason:s&&s.age>=14?'':'С 14 лет',fn:citizenPath332});
  list.push({id:'citizenWhy332',group:'Переезды',label:'Почему у меня такие гражданства',keywords:'гражданство откуда паспорт рождение родители',reason:'',fn:citizenMenu332});}catch(e){console.error(e);}
 return list;
};

// ---------- 5. Адаптация ----------
// Приезд в нынешнюю страну: начало непрерывного проживания в ней и страна до этого. Только чтение.
function arrival332(){
 const h=s?.path16?.residenceHistory;
 if(!Array.isArray(h)||!h.length)return null;
 let i=h.length-1;
 while(i>=0&&h[i]?.country!==s.country)i--;
 if(i<0)return null;
 while(i>0&&h[i-1]?.country===s.country)i--;
 const prev=i>0?h[i-1]:null;
 if(!prev||!prev.country||prev.country===s.country||!Number.isFinite(h[i].from))return null;
 return {cc:s.country,t:h[i].from,from:prev.country};
}
function foreign332(cc){
 if(!cc||cc===s.birthCountry)return false;
 const l=langOf332(cc),nat=s.path16?.native||[];
 return !(l&&nat.includes(l));
}
// Рядом свои: партнёр в этой стране или (до 18) родители.
function near332(){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(P&&P.alive!==false&&P.country===s.country)return true;
 return s.age<18&&(s.people||[]).some(p=>p.alive!==false&&['Мать','Отец'].includes(p.role)&&p.country===s.country);
}
// Сколько месяцев герой уже жил в стране до нынешнего приезда (по истории проживания).
function livedBefore332(cc,t0){
 const h=s?.path16?.residenceHistory;if(!Array.isArray(h))return 0;
 let n=0;
 for(let j=0;j<h.length;j++){
  const a=h[j];if(!a||a.country!==cc||!Number.isFinite(a.from)||a.from>=t0)continue;
  // Конец отрезка — следующая запись истории (переезды в тот же месяц дают нулевой отрезок).
  const nx=h[j+1],end=nx&&Number.isFinite(nx.from)?nx.from:t0;
  n+=Math.max(0,Math.min(t0,end)-a.from);
 }
 return n;
}
function shockNow332(){
 const st=s?.migr332,a=arrival332();
 if(!st||!a||a.t<st.base||s.age<C332.shock.age||!foreign332(a.cc))return null;
 // Возвращение туда, где уже жили (от 24 мес.), или язык от B2 — шока нет.
 if(livedBefore332(a.cc,a.t)>=C332.shock.lived||lvl332(langOf332(a.cc))>=C332.shock.fluent)return null;
 return {...a,m:tick332()-a.t};
}
function log332(...a){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('migr332');
 try{return log(...a);}finally{if(on){const i=ctx277.lastIndexOf('migr332');if(i>=0)ctx277.splice(i,1);}}
}
function st332(){
 if(!s)return null;
 if(!s.migr332||typeof s.migr332!=='object'){
  // Старое сохранение: снимок; пин прежнего правила ПМЖ, если по нему уже можно.
  const pin={};
  try{const P=migr332Pmj[s.country];if(P&&!P.old&&B332.settlementQuote124){const q=B332.settlementQuote124();if(q&&!q.reasons.length)pin[s.country]=1;}}catch(e){}
  s.migr332={v:332,base:tick332(),done:{},sh:{},pin};
 }
 s.migr332.done??={};s.migr332.sh??={};
 return s.migr332;
}
// Зарисовка — только если шлюз 277 её пустит; done — только если запись попала в «Историю».
function rec332(title,text){
 if(typeof sketchOpen277==='function'&&!sketchOpen277())return false;
 log332(title,text,'Переезд',false);
 return s.log?.[0]?.title===title;
}
function month332(){
 if(!s||s.dead)return;
 const st=st332(),a=shockNow332();if(!a)return;
 const K=C332.shock,key=a.cc+':'+a.t,C=cname332(a.cc);
 if(a.m>=K.from&&a.m<=K.to&&!st.sh[key+':'+a.m]){
  const lv=lvl332(langOf332(a.cc));
  const p=K.p*(lv>=3?K.lang:1)*(near332()?K.near:1);
  if(h332('shock|'+key+'|'+a.m)<p){st.sh[key+':'+a.m]=1;s.mood=clamp((s.mood??50)-1);}
 }
 // Записи — в свой месяц или в следующие K.retry, если шлюз зарисовок занят.
 if(a.m>=K.rec&&a.m<=K.rec+K.retry&&!st.done[key+':first']&&s.age>=K.recAge){
  if(rec332(fill332(pick332(T332.rec.first,'rt|'+key),{C}),fill332(pick332(T332.rec.firstText,'rx|'+key))))st.done[key+':first']=1;
 }
 if(a.m>=K.end&&a.m<=K.end+K.retry&&!st.done[key+':end']){
  // Настроение +1 — вместе с записью (ребёнку записи нет — только настроение).
  if(s.age<K.recAge){if(a.m===K.end){st.done[key+':end']=1;s.mood=clamp((s.mood??50)+1);}}
  else if(rec332(fill332(pick332(T332.rec.end,'et|'+key),{C}),fill332(pick332(T332.rec.endText,'ex|'+key)))){st.done[key+':end']=1;s.mood=clamp((s.mood??50)+1);}
 }
}
// До остального месяца: иначе место зарисовки (одна в месяц) почти всегда занимал другой источник.
if(B332.autonomousMonth)autonomousMonth=function(...a){
 try{month332();}catch(e){console.error(e);}
 return B332.autonomousMonth.apply(this,a);
};
if(B332.start)start=function(...a){
 const r=B332.start.apply(this,a);
 try{if(s)s.migr332={v:332,base:tick332(),done:{},sh:{}};}catch(e){}
 return r;
};
// Продолжение 274: состояние заново; гражданство страны рождения, если она даёт его по месту рождения.
if(B332.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=B332.transformLife274.call(this,F,O,R,...rest);
 try{
  if(F&&F!==O){
   F.migr332={v:332,base:F.clock?.ticks??0,done:{},sh:{},heir:1};
   if(!Array.isArray(F.citizenships)||!F.citizenships.length)F.citizenships=[F.birthCountry||F.country].filter(Boolean);
   // Гражданство по месту рождения — если от него не отказывались (история натурализации человека).
   const bc=F.birthCountry,gave=(R?.citizenshipHistory231||F.citizenshipHistory231||[]).some(h=>(h.from||[]).includes(bc)&&!(h.to||[]).includes(bc));
   if(['us','ca','br','mx'].includes(bc)&&!gave&&!F.citizenships.includes(bc))F.citizenships.push(bc);
  }
 }catch(e){console.error(e);}
 return out;
};

// Близкие, которые остались дома: в стране, откуда вы приехали (или страны рождения), давно без связи.
// Только у тех, кто приехал сам с 12 лет, и первые 10 лет после приезда.
function homeCountry332(){
 const a=arrival332(),K=C332.home;
 if(!a||!a.from)return null;
 const m=tick332()-a.t,at=(s.age||0)-m/12;
 if(at<K.arrive||m>K.years*12)return null;
 return a.from;
}
// Кто считается «оставшимися дома»: родители, братья и сёстры, свои дети, друзья от bond, свойственники от inlaw.
function homeKin332(p){
 if(['Мать','Отец','Брат','Сестра'].includes(p.role))return true;
 try{if(typeof ownChild53==='function'&&ownChild53(p))return true;}catch(e){}
 if(p.role==='Друг')return (p.bond||0)>=C332.home.bond;
 let rel=null;try{rel=typeof kinRelation2757==='function'?kinRelation2757(p):null;}catch(e){}
 return !!rel&&rel.kind==='inlaw'&&(p.bond||0)>=C332.home.inlaw;
}
function homePeople332(){
 const hc=homeCountry332();if(!hc)return [];
 const t=tick332(),K=C332.home;
 return (s.people||[]).filter(p=>{
  if(!p||p.id==='player'||p.alive===false||p.country!==hc||p.country===s.country||(p.age??0)<10)return false;
  try{if(typeof archived27527==='function'&&archived27527(p))return false;}catch(e){}
  if(!homeKin332(p))return false;
  const last=typeof contactTick27527==='function'?contactTick27527(p):-Infinity;
  const silent=K.silent[0]+Math.floor(h332('sil|'+p.id)*(K.silent[1]-K.silent[0]+1));
  return t-last>=silent;
 });
}
function name332(p){try{return typeof given27536==='function'&&given27536(p)||p.name;}catch(e){return p.name;}}
const srcs332=['shock332','home332'];
function thoughtCands332(){
 const out=[];
 if(!s||s.dead||s.age<14||!s.migr332)return out;
 const t=tick332(),a=shockNow332(),K=C332.shock;
 if(a&&a.m>=K.think[0]&&a.m<=K.think[1])
  out.push({src:'shock332',key:'shock332:'+a.cc+':'+a.t,w:1,make:()=>({text:fill332(pick332(T332.think.shock,'th|'+a.t+'|'+t)),sub:'shock',arr:a.t,t332:t})});
 if(s.age>=C332.home.age){
  const ps=homePeople332();
  if(ps.length){
   const p=pick332(ps,'hp|'+t);
   // Ключ — по стране: тема одна, удвоение пропусков 275.36 гасит её целиком.
   out.push({src:'home332',key:'home332:'+homeCountry332(),w:1,make:()=>({text:fill332(pick332(T332.think.home,'ht|'+p.id+'|'+t),{N:name332(p)},p),pid:p.id,sub:'home',t332:t})});
  }
 }
 return out;
}
function acts332(cur){
 const out=[],T=T332.think;
 try{
  const p=cur.pid!=null?(s.people||[]).find(x=>x.id===cur.pid):null;
  if(cur.sub==='shock'){
   if(typeof openPath16==='function')out.push({label:T.lang,fn:()=>openPath16('languages')});
   const q=homePeople332()[0];
   if(q&&typeof call27543==='function'&&!(typeof talkBusy27543==='function'&&talkBusy27543(q)))out.push({label:fill332(T.call,{N:name332(q)}),fn:()=>call27543(q.id)});
  }else if(cur.sub==='home'&&p&&p.alive!==false){
   if(typeof call27543==='function'&&!(typeof talkBusy27543==='function'&&talkBusy27543(p)))out.push({label:fill332(T.call,{N:name332(p)}),fn:()=>call27543(p.id)});
   if(typeof write27543==='function'&&(typeof canWrite27543!=='function'||canWrite27543(p))&&!(typeof wroteNow27543==='function'&&wroteNow27543(p)))out.push({label:fill332(T.write,{N:name332(p)}),fn:()=>write27543(p.id)});
  }
 }catch(e){console.error(e);}
 return out;
}
function still332(cur){
 if(!s||s.dead)return false;
 if(cur.sub==='shock'){const a=shockNow332();return !!a&&a.t===cur.arr&&a.m<=C332.shock.think[1];}
 if(cur.sub==='home'){const p=(s.people||[]).find(x=>x.id===cur.pid);return !!p&&homePeople332().some(q=>q.id===p.id);}
 return true;
}
if(B332.candidateList2771)candidateList2771=function(...a){
 const out=B332.candidateList2771.apply(this,a);
 try{if(Array.isArray(out)&&s&&!s.dead&&s.migr332)out.push(...thoughtCands332().filter(c=>{try{return acts332({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}
 catch(e){console.error(e);}
 return out;
};
if(B332.still2771)still2771=function(cur,...a){
 if(!srcs332.includes(cur?.src))return B332.still2771.call(this,cur,...a);
 try{return still332(cur);}catch(e){return false;}
};
if(B332.acts2771)acts2771=function(cur,...a){
 if(!srcs332.includes(cur?.src))return B332.acts2771.call(this,cur,...a);
 return acts332(cur).map(o=>o&&typeof o.fn==='function'?{...o,fn:(...x)=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}return o.fn(...x);}}:o);
};
