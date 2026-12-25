'use strict';
// 532 «Сверка №33» (числа и тексты — fixes532-data.js). Найденное сверкой после 520–531:
//  1. Семейные окна: сборки со своим списком (busyRe363/446/498, famWaits390/410/459/494/495, waitsRe342/379/477,
//     waits499a, waits504, famWait497, famWait520) не видели семейных окон других сборок (cfg478.fam). Одна обёртка на
//     все: предикат истинен и тогда, когда в очереди или у шлюза ждёт окно из cfg478.fam (кроме своего вида). В cfg478.fam
//     дописаны ofw495 и adopt499.
//  2. 512: предложение серого заработка ждёт семейных окон (famWait478).
//  3. Отрисовка писала в s: enrichPerson (individual.js) выбирал взрослому работу Math.random при первом показе в «Людях»;
//     теперь — только в ходе жизни.
//  4. Карточка программы колледжа: одна строка «Колледж» (345 и 505 вместе); на телефоне «Начало» и «Условие» — в «Подробнее».
//  5. «Финансирование программы»: «Попросить оплату у родителей» — первой главной, пока родители не договорились.
//  6. 531: уезжает только второй родитель — записи о нём одном («Папа — Имя готовит переезд», «Папа уехал»).
// 11. 412: в месяц шага поездки каждая отрисовка и каждый месяц прогноза звали travelWhy52 через pure412 десятки раз
//     (длинная жизнь — шаг месяца до минуты). Проверки поездки, доплат и готовности плана — один раз на состояние.
// 12. 527: «Чей это праздник» и «вдали от дома» взрослому — раз в 2–4 года; повторный праздник с друзьями — без «первый
//     раз»; пропуск, когда родителей уже нет, — свой текст.
// 13. Смена фамилии после свадьбы (takeName271) не делает человека полным тёзкой живого человека или героя.
// 15. 410: не уезжают, пока в паре ждут ребёнка; из отпуска не уезжают снова, если дома младенец, ждут ребёнка или болеют.
// 16. 338: после «Не смогли помочь» о том же родственнике партнёра — пауза.
// 17. Практика по направлению — с 16 лет.
// 18. Повторы: «Можно начать закрывать старые счета» с той же суммой (пауза растёт), 477 «Уезжать не хотелось…»,
//     386 «Вы решили сами · К врачу» (приписка к записи о лечении), 412 «Сделано, как задумали» у поездки.
// 19. Тексты: даты вклада 455 «до декабря 2076»; точка перед припиской «Решили сами…»; точка после «…» в репликах ссоры;
//     ё в «партнёрств» (display269.js).
// 20. 513: прогноз видит приговор — штраф в месяц суда, конец работы, казённый быт, рассрочку остатка.
// 22. 411: повод 54 (подарок 340 и угощение) — в прогнозе решения героя.
// Под navigator.webdriver ход жизни меняется только с window.__fix532On (без флага s побайтово как без файлов).
// Отрисовка не пишет в s, Math.random игры не тратится (h2752), верхних let/var нет.
const B532={};
for(const k of ['beginFamilyMove','completeFamilyMove17','programBuild273','travelWhy412','tripExtra412','ready412','month412','exec412',
 'advanceMonth','rollYear','choose','resolvePending','autonomousMonth','enrichPerson','render','festMonth527','rec527','takeName271','goOk410',
 'step410','inlawMonth338','rec338','skillTask16','checkBills61','log386','doctor386','amend408','amend412','at27514','lines27514',
 'forecast27514','offerMonth512','opts411','predictRow411'])B532[k]=typeof window[k]==='function'?window[k]:null;
const C532=cfg532;
function lab532(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix532On;}catch(e){return true;}}
function on532(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&lab532();}
function t532(){return s?.clock?.ticks??0;}
function fin532(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h532(k){return typeof h2752==='function'?h2752('532|'+k):.5;}
function money532(v){return typeof money==='function'?money(v):String(Math.round(v));}
function pickTx532(L,k){L=[].concat(L||[]);return L.length?L[Math.floor(h532(k)*L.length)%L.length]:'';}
function fill532(t,o={},g={}){
 return String(t??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(_,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(_,a,b)=>g.k==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,a,b)=>g.e==='f'?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
// Память страницы: версия состояния (растёт на каждом ходе и нажатии) и кэши.
const Z532={v:0,s:null,m412:new Map(),noMemo:0,f513:new Map(),inRender:0,docHead:null};
function bump532(){Z532.v++;if(Z532.m412.size>C532.memo412*4)Z532.m412.clear();}
try{document.addEventListener('click',bump532,true);}catch(e){}
for(const k of ['advanceMonth','rollYear','choose','resolvePending'])if(B532[k]){const b=B532[k];window[k]=function(...a){bump532();try{return b.apply(this,a);}finally{bump532();}};}

// ======================= 1. Семейные окна — одна проверка на все списки =======================
function famRe532(){try{return typeof cfg478==='object'&&cfg478?.fam instanceof RegExp?cfg478.fam:null;}catch(e){return null;}}
function famKinds532(){const re=famRe532(),m=re?/^\^\((.*)\)\$$/.exec(re.source):null;return m?m[1].split('|'):[];}
// Есть ли в очереди или у шлюза семейное окно (cfg478.fam), кроме своего вида (тип кончается номером сборки).
function famOther532(num){
 if(!on532())return false;
 const re=famRe532();if(!re)return false;
 const own=new RegExp(num+'$'),hit=q=>{const x=String(q?.type||'');return !!x&&!own.test(x)&&re.test(x);};
 try{return (s.pending||[]).some(hit)||(s.director277?.g?.held||[]).some(h=>hit(h?.q||h));}catch(e){return false;}
}
try{
 if(lab532()){
  const re=famRe532();
  if(re){const add=famKinds532().includes('ofw495')?[]:['ofw495'];if(!famKinds532().includes('adopt499'))add.push('adopt499');
   if(add.length)cfg478.fam=new RegExp(re.source.replace(/\)\$$/,'|'+add.join('|')+')$'));}
 }
 for(const [k,num] of [['famWaits390','390'],['famWaits410','410'],['famWaits459','459'],['famWaits494','494'],['famWaits495','495'],['famWait497','497'],['famWait520','520']])
  if(typeof window[k]==='function'){const b=window[k];window[k]=function(...a){return b.apply(this,a)||famOther532(num);};}
 for(const [k,num] of [['busyRe363','363'],['busyRe446','446'],['busyRe498','498']])
  if(typeof window[k]==='function'){const b=window[k];window[k]=function(...a){
   const r=b.apply(this,a);
   try{
    if(!on532()||!(r instanceof RegExp)||!/\)\$$/.test(r.source))return r;
    const own=new RegExp(num+'$'),extra=famKinds532().filter(x=>!own.test(x)&&!r.test(x));
    return extra.length?new RegExp(r.source.replace(/\)\$$/,'|'+extra.join('|')+')$')):r;
   }catch(e){return r;}
  };}
 const reW=(k,ref,num)=>{if(typeof window[k]!=='function')return;const b=window[k];window[k]=function(re,...a){
  const r=b.call(this,re,...a);if(r)return r;
  let R=null;try{R=ref();}catch(e){R=null;}
  return !!R&&re===R&&famOther532(num);
 };};
 reW('waitsRe342',()=>typeof famRe342!=='undefined'?famRe342:null,'342');
 reW('waitsRe379',()=>typeof famRe379!=='undefined'?famRe379:null,'379');
 reW('waitsRe477',()=>typeof famRe477!=='undefined'?famRe477:null,'477');
 reW('waits499a',()=>typeof famRe499a!=='undefined'?famRe499a:null,'499');
 reW('waits504',()=>typeof cfg504!=='undefined'?cfg504.fam:null,'504');
}catch(e){console.error(e);}

// ======================= 2. 512: предложение ждёт семейных окон =======================
if(B532.offerMonth512)offerMonth512=function(T,...a){
 try{if(on532()&&typeof famWait478==='function'&&famWait478())return;}catch(e){}
 return B532.offerMonth512.call(this,T,...a);
};

// ======================= 3. Отрисовка не выбирает работу людям =======================
function screen532(f){return function(...a){Z532.inRender++;try{return f.apply(this,a);}finally{Z532.inRender--;}};}
if(B532.render)render=screen532(B532.render);
// Обёртки render, поставленные после этого файла (fixes27590, oil393…), делают своё до вызова внутренней цепочки —
// поэтому после загрузки страницы ставим ещё одну, внешнюю.
try{document.addEventListener('DOMContentLoaded',()=>{try{if(typeof render==='function')render=screen532(render);}catch(e){}});}catch(e){}
if(B532.enrichPerson)enrichPerson=function(p,...a){
 // individual.js: взрослому без careerVariety работа выбирается Math.random — при отрисовке этого не делаем (выберет ход жизни).
 if(!Z532.inRender||!lab532()||!p||p.careerVariety||!(fin532(p.age)>=18))return B532.enrichPerson.call(this,p,...a);
 p.careerVariety=true;
 try{return B532.enrichPerson.call(this,p,...a);}finally{delete p.careerVariety;}
};

// ======================= 4. Карточка программы колледжа =======================
if(B532.programBuild273)programBuild273=function(p,...a){
 const card=B532.programBuild273.call(this,p,...a);
 try{
  if(!card||!Array.isArray(card.rows))return card;
  const L=card.rows.filter(r=>r&&r.label==='Колледж');
  if(L.length>1){
   const keep=L[L.length-1];
   for(const r of L.slice(0,-1)){
    const extra=[r.value,r.note].filter(Boolean).join(' — ');
    if(extra&&!String(keep.note||'').includes(String(r.value)))keep.note=[keep.note,extra].filter(Boolean).join('; ');
    card.rows.splice(card.rows.indexOf(r),1);
   }
  }
  let phone=false;try{phone=typeof mobile270==='function'&&mobile270();}catch(e){}
  if(phone){
   for(const lbl of ['Начало','Условие']){
    const i=card.rows.findIndex(r=>r&&r.label===lbl);if(i<0)continue;
    const r=card.rows.splice(i,1)[0];
    (card.more||(card.more=[])).unshift({title:lbl,text:[r.value,r.note].filter(Boolean).join(' — ')});
   }
  }
 }catch(e){console.error(e);}
 return card;
};

// ======================= 6. 531: уезжает только второй родитель =======================
function caregiver532(){
 const f=s.family17||{};
 const id=f.care136?.caregiverId||f.separation132?.caregiverId||f.childhood131?.caregiverId||(s.housing?.mode==='parents'?s.housing.occupant:null);
 return id?(s.people||[]).find(p=>p&&p.id===id&&p.alive!==false)||null:null;
}
function lone532(m,parent){
 if(!m||!parent||!(fin532(s.age)<18))return false;
 const adults=(m.participants||[]).map(id=>(s.people||[]).find(p=>p&&p.id===id)).filter(p=>p&&['Мать','Отец'].includes(p.role));
 const C=caregiver532();
 return adults.length===1&&adults[0].id===parent.id&&!!C&&C.id!==parent.id;
}
if(B532.beginFamilyMove)beginFamilyMove=function(parent,country,...a){
 const head=s?.log?.[0];
 const out=B532.beginFamilyMove.call(this,parent,country,...a);
 try{
  if(on532()&&parent&&s.log?.[0]!==head&&s.log[0]?.title==='Родители готовят переезд'){
   const m=s.family17?.familyMove;
   if(m&&m.parentId===parent.id&&lone532(m,parent))s.log[0].text=fill532(T532.prepOne,{R:T532.role[parent.gender==='f'?'f':'m'],N:parent.name},{e:parent.gender});
  }
 }catch(e){console.error(e);}
 return out;
};
// Запись «Семья уехала» пишет обёртка fixes27590 (загружается позже) — поэтому обёртка ставится после загрузки страницы.
function lateFam532(base){return function(t,...a){
 const m=s?.family17?.familyMove,parent=m?(s.people||[]).find(p=>p&&p.id===m.parentId):null,lone=on532()&&lone532(m,parent),C=lone?caregiver532():null,head=s?.log?.[0];
 const out=base.call(this,t,...a);
 try{
  if(lone&&s.log?.[0]!==head&&s.log[0]?.title==='Семья уехала'){
   const R=T532.role[parent.gender==='f'?'f':'m'],Cc=typeof intoCountry27536==='function'?intoCountry27536(m.country):countries[m.country]?.name||'';
   const g={e:parent.gender};
   s.log[0].title=fill532(T532.goneT,{R},g);
   s.log[0].text=C?fill532(T532.gone,{R,N:parent.name,C:Cc,W:T532.withRole[C.gender==='f'?'f':'m']},g):fill532(T532.goneHome,{R,N:parent.name,C:Cc},g);
  }
 }catch(e){console.error(e);}
 return out;
};}
try{document.addEventListener('DOMContentLoaded',()=>{try{if(typeof completeFamilyMove17==='function')completeFamilyMove17=lateFam532(completeFamilyMove17);}catch(e){}});}catch(e){}

// ======================= 11. 412: проверки поездки — один раз на состояние =======================
function realT532(){try{return typeof Z412==='object'&&Z412&&Z412.fcT!=null?Z412.fcT:t532();}catch(e){return t532();}}
function sig532(){return [Z532.v,realT532(),t532(),s.illness?(s.illness.name+':'+s.illness.left):'',(s.pending||[]).length,s.job?(s.job.title||'')+(s.job.company18?.id||''):''].join('|');}
function memo532(key,fn){
 if(!on532()||Z532.noMemo)return fn();
 if(Z532.s!==s){Z532.s=s;Z532.m412.clear();}
 const k=sig532()+'|'+key;
 if(Z532.m412.has(k)){const v=Z532.m412.get(k);return Array.isArray(v)?v.slice():v;}
 const v=fn();
 if(Z532.m412.size>=C532.memo412)Z532.m412.delete(Z532.m412.keys().next().value);
 Z532.m412.set(k,Array.isArray(v)?v.slice():v);
 return v;
}
if(B532.travelWhy412)travelWhy412=function(d,...a){
 if(!d)return B532.travelWhy412.call(this,d,...a);
 return memo532('tw|'+[d.country,d.city,d.days,d.comfort,d.journey57?.id].join(','),()=>B532.travelWhy412.call(this,d,...a));
};
if(B532.tripExtra412)tripExtra412=function(t,...a){
 if(!t)return B532.tripExtra412.call(this,t,...a);
 return memo532('tx|'+[t.id,t.departure,t.days,t.status].join(','),()=>B532.tripExtra412.call(this,t,...a));
};
if(B532.ready412)ready412=function(pl,cash,t,...a){
 if(!pl)return B532.ready412.call(this,pl,cash,t,...a);
 const tt=t===undefined?t532():t;
 return memo532('rd|'+pl.id+'|'+tt+'|'+Math.round(fin532(cash)),()=>B532.ready412.call(this,pl,cash,t,...a));
};
// Сам шаг (exec412) и всё, что месяц плана решает, — без кэша.
for(const k of ['month412','exec412'])if(B532[k]){const b=B532[k];window[k]=function(...a){Z532.noMemo++;try{return b.apply(this,a);}finally{Z532.noMemo--;}};}

// ======================= 12. 527: праздник взрослому — реже =======================
function festSt532(){return s.fest527;}
if(B532.festMonth527)festMonth527=function(z,T,...a){
 try{
  if(on532()&&z&&typeof heroFest527==='function'&&typeof kind527==='function'){
   const F=heroFest527(),y=s.year;
   if(F&&F.m===fin532(s.clock.month)&&!z.q?.[y]&&!z.y?.[y]){
    const k=kind527();
    if(k==='g1'||k==='g2'){
     const G=C532.fest.gap,last=z.a532;
     const gap=G[0]+Math.floor(h532('fest|'+(last??'x'))*(G[1]-G[0]+1));
     if(last!=null&&y-last<gap){z.q[y]=T;return false;}
     const r=B532.festMonth527.call(this,z,T,...a);
     if(r)z.a532=y;
     return r;
    }
   }
  }
 }catch(e){console.error(e);}
 return B532.festMonth527.call(this,z,T,...a);
};
try{
 if(typeof T527==='object'&&T527?.gen2){
  const G=T527.gen2,p0=G.rParty,sk0=G.rSkip,hi0=G.rSkipHi;
  const dead=()=>{try{return lab532()&&!!s&&typeof allParents527==='function'&&!allParents527().length;}catch(e){return false;}};
  Object.defineProperty(G,'rParty',{configurable:true,enumerable:true,get(){try{return lab532()&&s?.fest527?.p532?T532.rParty2:p0;}catch(e){return p0;}}});
  Object.defineProperty(G,'rSkip',{configurable:true,enumerable:true,get(){return dead()?T532.rSkipDead:sk0;}});
  Object.defineProperty(G,'rSkipHi',{configurable:true,enumerable:true,get(){return dead()?T532.rSkipDead:hi0;}});
 }
}catch(e){console.error(e);}
if(B532.rec527)rec527=function(title,text,...a){
 const r=B532.rec527.call(this,title,text,...a);
 try{if(lab532()&&s?.fest527&&/^Чей это праздник · /.test(String(title))&&/первый раз/.test(String(text)))s.fest527.p532=1;}catch(e){}
 return r;
};

// ======================= 13. Новая фамилия — не полный тёзка =======================
if(B532.takeName271)takeName271=function(x,y,...a){
 const r=B532.takeName271.call(this,x,y,...a);
 try{
  if(r&&lab532()&&x&&x!==s&&typeof nameTaken270==='function'&&nameTaken270(x,x.name)&&typeof restoreName271==='function'){restoreName271(x);return false;}
 }catch(e){console.error(e);}
 return r;
};

// ======================= 15. 410: беременность и младенец держат дома =======================
function expecting532(p,T){
 try{return (s.family27?.unions||[]).some(u=>u&&u.status==='together'&&(u.a===p.id||u.b===p.id)&&Number.isFinite(u.due)&&u.due>T);}catch(e){return false;}
}
if(B532.goOk410)goOk410=function(p,T,...a){
 const r=B532.goOk410.call(this,p,T,...a);
 try{if(r&&on532()&&p&&expecting532(p,fin532(T,t532())))return false;}catch(e){}
 return r;
};
if(B532.step410)step410=function(c,T,...a){
 try{
  if(on532()&&c&&c.st==='leave'&&T>=fin532(c.v1,Infinity)&&typeof person410==='function'&&typeof end410==='function'){
   const p=person410(c.id);
   if(p&&p.alive!==false&&(expecting532(p,T)||p.illness||(typeof babyOf410==='function'&&babyOf410(p)))){end410(c,p,T,true);return;}
  }
 }catch(e){console.error(e);}
 return B532.step410.call(this,c,T,...a);
};

// ======================= 16. 338: пауза после «Не смогли помочь» =======================
function st532(){return s.fix532??={v:532};}
if(B532.rec338)rec338=function(key,o={},...a){
 try{if(on532()&&key==='inlawNo'&&o?.p?.id){const z=st532();(z.inl??={})[o.p.id]=t532();}}catch(e){}
 return B532.rec338.call(this,key,o,...a);
};
if(B532.inlawMonth338)inlawMonth338=function(z,t,...a){
 const held=[];
 try{
  if(on532()&&s.fix532?.inl&&typeof generations58==='function'&&z?.req){
   for(const r of generations58().requests||[]){
    if(!r||r.status!=='offered'||z.req[r.id]!=null)continue;
    const at=s.fix532.inl[r.person];
    if(at!=null&&t-at<C532.inlawPause)z.req[r.id]=t;
   }
  }
 }catch(e){console.error(e);}
 return B532.inlawMonth338.call(this,z,t,...a);
};

// ======================= 17. Практика по направлению — с 16 лет =======================
if(B532.skillTask16)skillTask16=function(...a){
 try{if(lab532()&&s&&fin532(s.age)<C532.skillAge){if(typeof toast==='function')toast(T532.skillAge);return;}}catch(e){}
 return B532.skillTask16.apply(this,a);
};

// ======================= 18. Повторы =======================
// «Старые счета» той же суммой: после каждого повтора пауза удваивается.
if(B532.checkBills61)checkBills61=function(...a){
 try{
  if(on532()&&typeof life61==='function'&&typeof safeRepayment61==='function'){
   const z=life61(),T=t532(),b=st532().bills;
   if(b&&!(z.nextBills>T)&&!(z.notices||[]).some(q=>q&&q.type==='bills'&&q.status==='offered')){
    const amt=safeRepayment61();
    if(amt>0&&Math.abs(amt-fin532(b.a))<=C532.bills.same*fin532(b.a)&&T<fin532(b.until)){z.nextBills=fin532(b.until);return null;}
   }
  }
 }catch(e){console.error(e);}
 const n0=typeof life61==='function'?(life61().notices||[]).length:0;
 const r=B532.checkBills61.apply(this,a);
 try{
  if(on532()&&typeof life61==='function'){
   const L=life61().notices||[],q=L.length>n0?L.at(-1):null;
   if(q&&q.type==='bills'){
    const amt=typeof safeRepayment61==='function'?safeRepayment61():0,z=st532(),b=z.bills;
    const same=b&&Math.abs(amt-fin532(b.a))<=C532.bills.same*fin532(b.a);
    const n=same?Math.min(C532.bills.max,fin532(b.n)+1):0;
    z.bills={a:amt,n,until:t532()+C532.bills.base*Math.pow(2,n)};
   }
  }
 }catch(e){console.error(e);}
 return r;
};
try{
 const S=typeof T477==='object'?T477?.sc?.stay?.r:null;
 if(S){const g0=S.go;Object.defineProperty(S,'go',{configurable:true,enumerable:true,get(){return lab532()&&s?.clock?pickTx532(T532.stayGo,'stay|'+t532()):g0;}});}
 const D=typeof T412==='object'?T412?.done:null;
 if(D&&!Object.getOwnPropertyDescriptor(D,'travel'))Object.defineProperty(D,'travel',{configurable:true,enumerable:true,get(){return lab532()&&s?.clock?pickTx532(T532.tripDone,'trip|'+t532()):undefined;}});
}catch(e){console.error(e);}
// 386: «К врачу» — приписка к записи о лечении, которую уже сделал выбор в окне болезни (одно событие — одна запись).
if(B532.doctor386)doctor386=function(...a){
 const keep=Z532.docHead;Z532.docHead={h:s?.log?.[0]||null};
 try{return B532.doctor386.apply(this,a);}finally{Z532.docHead=keep;}
};
if(B532.log386)log386=function(z,k,o,...a){
 const D=Z532.docHead;
 if(!on532()||k!=='doctor'||!D||!s.log?.length||s.log[0]===D.h||!s.log[0])return B532.log386.call(this,z,k,o,...a);
 const e=s.log[0];
 e.text=dot532(String(e.text||'').replace(/\s+$/,''))+' '+pickTx532(T532.doctorNote,'doc|'+t532());
 const L=log;log=function(){};
 try{return B532.log386.call(this,z,k,o,...a);}finally{log=L;}
};

// ======================= 19. Тексты =======================
if(typeof date455==='function'){const b=date455;date455=function(t,...a){
 try{if(lab532()&&typeof month273==='function'&&typeof monthOf273==='object')return month273(t,monthOf273);}catch(e){}
 return b.call(this,t,...a);
};}
const NOTE532=/([0-9A-Za-zА-ЯЁа-яё»”)])\s+(Решили сами|Ответ дали сами|Долго не раздумывали|Так подсказал характер|Ждать не стали|Выбор сложился сам|Решили по-своему|Решение пришло само|Решили по характеру|Это был ваш собственный план|Задумали сами|Решили это сами)/g;
function dot532(t){t=String(t||'');return /[.!?…»"”)]$/.test(t)||!t?t:t+'.';}
function tidy532(e){
 if(!e||typeof e.text!=='string')return;
 let t=e.text.replace(NOTE532,'$1. $2');
 // Реплика «…» после двоеточия и дальше новое предложение — точка после кавычки, если внутри нет своего знака конца.
 t=t.replace(/(:\s«[^«»]*[^.!?…«»\s])»(\s+[А-ЯЁ])/g,'$1».$2');
 if(t!==e.text)e.text=t;
}
function tidyLog532(){if(!on532()||!Array.isArray(s.log))return;for(let i=0;i<Math.min(12,s.log.length);i++)tidy532(s.log[i]);}
if(B532.amend408)amend408=function(e,...a){
 if(e&&lab532())e.text=dot532(String(e.text||'').replace(/\s+$/,''));
 return B532.amend408.call(this,e,...a);
};

// ======================= 20. 513: прогноз видит приговор =======================
function plan513_532(q){
 const G=q?.g513;if(!G||q.status!=='g513'||!['charged','deal'].includes(G.st))return null;
 if(typeof free513!=='function'||typeof sentence513!=='function')return null;
 const ok=!G.deal&&(typeof roll436==='function'?roll436(key513(q)):h2752('513|court|'+q.id))<free513(q);
 if(ok)return {ok:true};
 let x=sentence513(q,G.deal),mercy='';
 const P=typeof partner513==='function'?partner513():null,C=cfg513;
 let gone=false,stays=false;
 if(x.kind==='custody'){
  stays=carerHome513(P);
  if(P&&P.cohabit){
   const L=C.leave,lp=Math.round(Math.max(L.min,Math.min(L.max,L.base+fin532(P.inner?.strain)*L.strain+fin532(P.inner?.trust,50)*L.trust+(P.married?L.wed:0)))*100)/100;
   gone=typeof chance436==='function'?chance436('513|leave|'+P.id+'|'+q.id,lp).ok:false;
   if(gone)stays=s.housing?.mode==='parents'||(s.housing?.mode==='host'&&s.housing?.occupant!==P.id);
  }
  const kids=stays?[]:kidsHome513(),pets=stays?[]:petsHome513();
  const noCarer=kids.filter(k=>{const E=typeof otherParent446==='function'?otherParent446(k):null;return !(E&&E.country===s.country&&E.age>=18);});
  if(noCarer.length||pets.length){mercy='1';x={kind:'probation',m:C.mercy};}
 }
 const fired=!!s.job&&(x.kind==='custody'||['steal','bribe'].includes(G.k)&&(G.jk==null||G.jk===(typeof jobKey513==='function'?jobKey513():null)));
 const home=x.kind==='custody'&&s.housing?.mode==='rent'&&x.m>=C.home&&!carerHome513(gone?null:P);
 return {ok:false,x,fired,home,mercy};
}
// Месяц, когда суд вынесет приговор (тик строки), с тика T.
function vt513_532(q,T){return Math.max(fin532(q.g513.due),T+1);}
function cases532(){try{return on532()&&typeof cases513==='function'&&typeof on513==='function'&&on513()?cases513().filter(q=>q.status==='g513'&&['charged','deal'].includes(q.g513?.st)):[];}catch(e){return [];}}
if(B532.at27514)at27514=function(k,fn,cash,...rest){
 const list=cases532();
 if(!list.length||typeof fn!=='function'||!(k>=1))return B532.at27514.call(this,k,fn,cash,...rest);
 const T=t532();
 return B532.at27514.call(this,k,function(...a){
  const tk=t532(),undo=[];
  try{
   for(const q of list){
    const vt=vt513_532(q,T);if(!(tk>vt))continue;
    const P=plan513_532(q);if(!P||P.ok)continue;
    const G=q.g513,keep={st:q.status,sent:q.sentence,gst:G.st,gsent:G.sent};
    q.status='convicted';q.sentence={kind:P.x.kind,starts:vt,ends:vt+fin532(P.x.m)};G.st='done';G.sent={kind:P.x.kind,m:fin532(P.x.m)};
    undo.push(()=>{q.status=keep.st;q.sentence=keep.sent;G.st=keep.gst;G.sent=keep.gsent;});
    if(P.fired&&s.job){const j=s.job,h=s.workHours;s.job=null;s.workHours=null;undo.push(()=>{s.job=j;s.workHours=h;});}
    if(P.home&&s.housing){const H=s.housing;s.housing={...H,mode:'unstable42',occupant:null,propertyId:null,deposit:0};undo.push(()=>{s.housing=H;});}
   }
   return fn.apply(this,a);
  }finally{for(const u of undo.reverse())u();}
 },cash,...rest);
};
function sumV532(L){return (L||[]).reduce((n,x)=>n+fin532(x?.v),0);}
if(B532.lines27514)lines27514=function(...a){
 const L=B532.lines27514.apply(this,a);
 try{
  const list=cases532();
  if(!list.length||!L||L.minor||!Array.isArray(L.out))return L;
  const tk=t532(),T0=typeof base93!=='undefined'&&base93!=null?base93:tk-1;
  for(const q of list){
   const vt=vt513_532(q,T0),P=plan513_532(q);if(!P||P.ok)continue;
   const key=q.id+'|'+vt+'|'+T0,N=fin532(cfg513?.fine?.parts,12);
   if(tk===vt){
    const fine=fine513(q);
    const start=Number.isFinite(at27514Cash)?at27514Cash:fin532(s.cash);
    const avail=Math.max(0,start+sumV532(L.inc)-sumV532(L.out));
    const pay=Math.min(fine,avail);
    Z532.f513.set(key,{fine,pay,rest:Math.max(0,fine-pay)});
    if(pay>=.5)L.out.push({id:'fine532',label:T532.fine,v:pay,note:T532.fineNote});
   }else if(tk>vt&&tk<=vt+N){
    const m=Z532.f513.get(key);
    if(m&&m.rest>.5)L.out.push({id:'fine532p',label:T532.fineParts,v:m.rest/N,note:''});
   }
   // Съёмное жильё теряется (loadAddress42 → leaveHome): залог — сразу или по договору через срок (finance43).
   if(P.home&&s.housing&&fin532(s.housing.deposit)>0){
    const H=s.housing,c43=H.deposit43,due=c43?vt+fin532(c43.delay):vt;
    if(tk===due){let fx=1;try{fx=fxRate86(H.depositCountry||s.country);}catch(e){fx=1;}L.inc.push({id:'dep532',label:T532.depBack,v:fin532(H.deposit)*fx,note:''});}
   }
  }
  if(Z532.f513.size>200)Z532.f513.clear();
 }catch(e){console.error(e);}
 return L;
};
if(B532.forecast27514)forecast27514=function(...a){
 const out=B532.forecast27514.apply(this,a);
 try{
  const list=cases532();if(!list.length||!Array.isArray(out))return out;
  const T=t532();
  for(const q of list){
   const vt=vt513_532(q,T),P=plan513_532(q),row=out.find(r=>r&&r.tick===vt);if(!row||!P)continue;
   const txt=P.ok?T532.fcFree:fill532(T532.fcVerdict,{X:typeof sText513==='function'?sText513(P.x):P.x.kind});
   if(Array.isArray(row.notes)&&!row.notes.includes(txt))row.notes.push(txt);
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 21–22. 411: выход на работу и повод =======================
// Повод 54: решения героя по приглашению (подарок 340, угощение) — в прогнозе.
try{if(lab532()&&typeof PK411!=='undefined'&&PK411 instanceof Set)PK411.add('occasion');}catch(e){}
function occOpts532(P){
 try{
  const q=(typeof events54==='function'?events54().invitations:[]).find(x=>x&&x.id===P.it?.ref?.id);
  if(!q||!q.local)return [];
  const fee=q.paid?0:fin532(q.fee),gift=typeof giftPrice340==='function'?fin532(giftPrice340(q)):0,W=typeof fam340T==='object'?fam340T.inv:null;
  const o=[{label:'Пойти',v:fee}];
  if(W){o.push({label:String(W.call),v:0});if(gift>0)o.push({label:String(W.gift),v:gift});}
  o.push({label:'Отказаться',v:0});
  return o.map((x,i)=>({i,label:String(x.label),hint:'',dis:false,v:x.v}));
 }catch(e){return [];}
}
if(B532.opts411)opts411=function(P,...a){
 if(lab532()&&P?.K?.key==='occasion')return occOpts532(P);
 return B532.opts411.call(this,P,...a);
};
if(B532.predictRow411)predictRow411=function(ctx,...a){
 const r=B532.predictRow411.call(this,ctx,...a);
 try{
  if(!on532()||!ctx||typeof memo411!=='function')return r;
  const d=ctx.T+ctx.k-1,M=memo411(ctx.T);
  for(const P of ctx.items||[]){
   if(P.d!==d||P.K?.key!=='occasion')continue;
   const key=P.it.ref.kind+':'+P.it.ref.id,p=M.pick[key]?.p;if(!p)continue;
   const o=occOpts532(P).find(x=>x.i===p.i);
   const N=(()=>{try{const q=events54().invitations.find(x=>x.id===P.it.ref.id),h=(s.people||[]).find(x=>x.id===q?.host);return h?(typeof given27536==='function'?given27536(h):h.name):'';}catch(e){return '';}})();
   if(o&&o.v>=.5)ctx.lines.push({id:'pick532',label:fill532(T532.occ,{N}),v:o.v,note:fill532(T532.occNote,{O:o.label})});
  }
 }catch(e){console.error(e);}
 return r;
};

// ======================= ход месяца: порядок записей =======================
if(B532.autonomousMonth)autonomousMonth=function(...a){
 bump532();
 const out=B532.autonomousMonth.apply(this,a);
 try{tidyLog532();}catch(e){console.error(e);}
 return out;
};
{const b=advanceMonth;advanceMonth=function(...a){const r=b.apply(this,a);try{tidyLog532();}catch(e){}return r;};}
{const b=choose;choose=function(...a){const r=b.apply(this,a);try{if(s)tidyLog532();}catch(e){}return r;};}

// 5. «Финансирование программы» (место принято): пока договорённости с родителями нет, «Попросить оплату у родителей» — первой главной кнопкой, а не в «Чтобы платить меньше» внизу окна.
if(typeof offerBuild2733==='function'){const b=offerBuild2733;offerBuild2733=function(a,p,...r){
 const card=b.call(this,a,p,...r);
 try{const L='Попросить оплату у родителей';
  if(card&&a&&a.status==='accepted'&&!a.funding17&&s.age>=18&&typeof parents17==='function'&&parents17().length&&tuition16(p,a)>=.5&&Array.isArray(card.main)&&!card.main.includes(L)){
   card.main=[L,...card.main];if(Array.isArray(card.settings))card.settings=card.settings.filter(x=>x!==L);}
 }catch(e){console.error(e);}
 return card;};}
window.fix532={plan513:plan513_532,famOther:famOther532,memo:Z532};
