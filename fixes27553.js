'use strict';
/* Сборка 275.53 «Сверка №5» — находки пятой общей сверки (стыки, экран, длинные жизни). Подключается последней перед
   bootstrap61.js (после fixes27552.js), тексты — fixes27553-data.js перед ней. Тест — tools/verify27553_sverka.js
   (BASE=1 — без обоих файлов и точечных правок). Точечные правки старых файлов помечены «275.53»: pets291.js (строчная
   после двоеточия, «ухаживаешь {сам|сама}»), fixes27548.js (пробел на сенсорном экране), director277-data.js (строки
   записей), childhood289-data.js и pets291-data.js (тексты). Случайные числа игры не тратятся (h2752).
   Стыки:
   1. petsHome46 у героя-ребёнка, который живёт у родителей, считает и животных, которых держит родитель: предел
      «3 животных / 2 одного вида» (275.46) работает для просьбы к родителю (pets260) и ответа на «принёс» (291).
   2. Продолжение жизни: питомцы того, с кем будет жить новый герой (родитель, у которого он живёт; партнёр, с которым
      живёт), — дома у нового героя, у того же хозяина (household183: owner/keeper/payer — этот человек); запись
      estates58 — 'withPlayer291', как при переезде партнёра (moveInMonth291). Дубль записи (withPlayer291 + owned после
      openEstate58('player')) убирается.
   3. Декрет (parentalLeave54) и больничный 284: болезнь в декрете больничного не открывает (зарплату режет декрет,
      а не больничный, место не теряется, «руководитель недоволен» нет); больничный, который уже шёл, закрывается
      в месяц, когда начался декрет.
   4. Лимиты 291 «принёс животное» (ребёнок героя, герой-подросток) ставятся, когда окно показано, а не когда
      поставлено в очередь: окно, которое шлюз 277b отложил и уронил, больше не съедает 24 месяца.
   5. Вкусы героя (275.22): музыкальные вкусы 292 — отдельным довеском (1–2), а не в общей выборке: сюрприз E0057 снова
      видит столько же «своих» вкусов, сколько до 292. Уже заведённый список (s.tastes27522) не меняется.
   6. Ребёнок, который сам ухаживает за питомцем (291), уехал надолго (289: у бабушки) или в лагерь — уход на вас.
   7. calm289 — зерно жизни (h289) вместе с месяцем; беременность героя-подростка (289) получает план двойни 287.
   Экран и тексты: окна 291 с маленькой картинкой и личными именами своих детей и партнёра, «Питомцы и съезд» с
   отметкой выбранных, «Репертуар» — одна главная «Продлить», окно предложения 293 без пересказа раздела «Проект»,
   строка «Темы» с заглавной и без точки, больничный «60%, потом 75%», взрослые реплики черт по полу, «Где получить
   диплом» — в каталог программ.
   Длинные жизни: разговор о расставании после «Предложить ещё поговорить» — не раньше чем через 3 года (растёт с
   повторами), напряжение после него спадает; «Мама принесла котёнка» — родителю до 70, герою до 25; питомец, отданный
   близкому, — запись; пропавшего питомца ищут не дольше года; «Выбрать имя ребёнку» уходит через 3 месяца. */

const B27553={
 petsHome46:typeof petsHome46==='function'?petsHome46:null,
 finishTransform274:typeof finishTransform274==='function'?finishTransform274:null,
 openEstate58:typeof openEstate58==='function'?openEstate58:null,
 startSick284:typeof startSick284==='function'?startSick284:null,
 sickMonth284:typeof sickMonth284==='function'?sickMonth284:null,
 sickEnds284:typeof sickEnds284==='function'?sickEnds284:null,
 month291:typeof month291==='function'?month291:null,
 openPet291:typeof openPet291==='function'?openPet291:null,
 careChild291:typeof careChild291==='function'?careChild291:null,
 decidePreg289:typeof decidePreg289==='function'?decidePreg289:null,
 herDecision289:typeof herDecision289==='function'?herDecision289:null,
 card2861:typeof card2861==='function'?card2861:null,
 offerMenu47:typeof offerMenu47==='function'?offerMenu47:null,
 rows293:typeof rows293==='function'?rows293:null,
 fill291:typeof fill291==='function'?fill291:null,
 leaveMenu291:typeof leaveMenu291==='function'?leaveMenu291:null,
 characterHTML43:typeof characterHTML43==='function'?characterHTML43:null,
 personSections42:typeof personSections42==='function'?personSections42:null,
 respondInitiative68:typeof respondInitiative68==='function'?respondInitiative68:null,
 parentMonth291:typeof parentMonth291==='function'?parentMonth291:null,
 transferPetToNPC58:typeof transferPetToNPC58==='function'?transferPetToNPC58:null,
 incidentMonth56:typeof incidentMonth56==='function'?incidentMonth56:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 advanceMonth:typeof advanceMonth==='function'?advanceMonth:null
};
const pets291Menus27553=['bringMenu291','teenMenu291','parentMenu291','splitMenu291','careMenu291'];
for(const k of pets291Menus27553)B27553[k]=typeof window[k]==='function'?window[k]:null;

function tick27553(){return s?.clock?.ticks??0;}
function h27553(k){return typeof h2752==='function'?h2752('27553|'+k):.5;}
function fill27553(t,o={},g){
 let x=String(t??'');
 for(const [k,v] of Object.entries(o))x=x.split('{'+k+'}').join(String(v));
 return x.replace(/\{([^|{}]*)\|([^{}]*)\}/g,(m,a,b)=>g==='f'?b:a);
}

// ---------- 1. Предел питомцев у героя-ребёнка, который живёт у родителей ----------
// familyPetMine270 не считает «вашими» животных, которых держит родитель, — а дома у ребёнка это одни и те же животные.
if(B27553.petsHome46)petsHome46=function(...args){
 const list=B27553.petsHome46.apply(this,args);
 try{
  if(!s||s.housing?.mode!=='parents'||!(s.age<18)||!Array.isArray(list)||typeof petAtHome183!=='function')return list;
  const more=(s.pets||[]).filter(p=>p&&p.alive&&!list.includes(p)&&petAtHome183(p));
  return more.length?list.concat(more):list;
 }catch(e){console.error(e);return list;}
};

// ---------- 2. Продолжение жизни: питомцы того, с кем живёт новый герой ----------
// Одна запись estates58 на питомца: прежняя 'withPlayer291'/'withPlayer' уступает новой (openEstate58('player')).
function dedupePets27553(z){
 if(!z||!Array.isArray(z.pets))return;
 const by=new Map();
 for(const r of z.pets){const id=r?.pet?.id;if(!id)continue;if(!by.has(id))by.set(id,[]);by.get(id).push(r);}
 const drop=new Set();
 for(const list of by.values()){
  if(list.length<2)continue;
  const keep=list.filter(r=>!/^withPlayer/.test(r.status||''));
  if(!keep.length)continue;
  for(const r of list)if(/^withPlayer/.test(r.status||''))drop.add(r);
 }
 if(drop.size)z.pets=z.pets.filter(r=>!drop.has(r));
}
if(B27553.openEstate58)openEstate58=function(id,...args){
 const out=B27553.openEstate58.call(this,id,...args);
 try{if(id==='player'&&s?.estates58)dedupePets27553(s.estates58);}catch(e){console.error(e);}
 return out;
};
// Кто держит питомцев рядом с новым героем: родитель, у которого он живёт, и партнёр, с которым он живёт.
function homeKeepers27553(F){
 const out=[],h=F.housing||{};
 const occ=h.mode==='parents'&&h.occupant?F.people.find(p=>p.id===h.occupant&&p.alive):null;
 if(occ)out.push({p:occ,kind:'parent'});
 const P=F.people.find(p=>p.alive&&p.role==='Партнер'&&p.cohabit&&p!==occ&&!(p.teenPair54&&Math.min(F.age,p.age)<18));
 if(P&&(P.city18||'')===(h.city||'')&&P.country===F.country)out.push({p:P,kind:'partner'});
 return out;
}
function continuePets27553(F){
 const z=F.estates58;if(!z||!Array.isArray(z.pets))return;
 dedupePets27553(z);
 F.pets??=[];
 const lines=[];
 for(const {p:X,kind} of homeKeepers27553(F)){
  const recs=z.pets.filter(r=>r&&r.owner===X.id&&r.status==='owned'&&r.pet?.alive&&!F.pets.some(p=>p.id===r.pet.id));
  const names=[];
  for(const r of recs){
   if(F.pets.filter(p=>p&&p.alive).length>=5)break;
   const pet=r.pet;
   r.status='withPlayer291';
   pet.household183={owner:X.id,keeper:X.id,payer:X.id,country:F.country,city:F.housing.city};
   pet.owner291=1;
   if(kind==='partner')pet.fromPartner291=X.id;else pet.parent291=X.id;
   F.pets.push(pet);names.push(pet.name);
  }
  if(names.length){
   const R=typeof roleGenitive268==='function'?roleGenitive268(X):'близкого';
   lines.push(fill27553(names.length>1?text27553.contMany:text27553.contOne,{R,K:names.join(', ')}));
  }
 }
 if(lines.length){
  const e=(F.log||[]).find(e=>e&&e.title==='История семьи продолжается');
  if(e)e.text=String(e.text||'').trim()+' '+lines.join(' ');
 }
}
if(B27553.finishTransform274)finishTransform274=function(F,...rest){
 const out=B27553.finishTransform274.call(this,F,...rest);
 const G=out||F;
 const prev=s;s=G;
 try{continuePets27553(G);}catch(e){console.error(e);}finally{s=prev;}
 return out;
};

// ---------- 3. Декрет и больничный ----------
function decree27553(){try{return typeof parentalLeave54==='function'&&!!parentalLeave54('player');}catch(e){return false;}}
if(B27553.startSick284)startSick284=function(...args){
 if(decree27553())return null;
 return B27553.startSick284.apply(this,args);
};
if(B27553.sickMonth284)sickMonth284=function(...args){
 const z=B27553.sickMonth284.apply(this,args);
 if(z&&z.days>0&&!z.own&&decree27553())return {days:0,factor:1,paidDays:0,unpaid:0,own:0,rec:null};
 return z;
};
if(B27553.sickEnds284)sickEnds284=function(...args){
 if(decree27553())return false;
 return B27553.sickEnds284.apply(this,args);
};
// Больничный, который шёл, когда начался декрет, закрывается в этот месяц (после декрета место им не теряется).
function sickDecree27553(){
 const k=s?.health284?.sick;
 if(!k||k.own||k.stop!=null||!decree27553())return;
 k.stop=tick27553();k.decree27553=1;
}

// ---------- 4. Лимиты 291 — при показе окна ----------
function waiting27553(type){
 const out=(s?.pending||[]).filter(q=>q&&q.type===type);
 for(const h of s?.director277?.g?.held||[])if(h?.q?.type===type)out.push(h.q);
 return out;
}
if(B27553.month291)month291=function(...args){
 const st=typeof st291==='function'?st291():null;
 if(!st)return B27553.month291.apply(this,args);
 const t=tick27553(),bring={...(st.bring||{})},teen=st.teen;
 // Окно ждёт (в очереди или отложено шлюзом) — новое не ставим, как раньше этого не давал штамп.
 if(waiting27553('petBring291').length)for(const p of s.people||[])if(p&&p.alive&&p.age<18)st.bring[p.id]=t;
 if(waiting27553('petTeen291').length)st.teen=t;
 try{return B27553.month291.apply(this,args);}
 finally{st.bring=bring;st.teen=teen;}
};
if(B27553.openPet291)openPet291=function(q,...rest){
 try{
  const st=typeof st291==='function'?st291():null;
  if(st&&q?.type==='petBring291'&&typeof bringValid291==='function'&&bringValid291(q)){st.bring[q.personId]=tick27553();q.shown27553=1;}
  if(st&&q?.type==='petTeen291'&&typeof teenValid291==='function'&&teenValid291(q)){st.teen=tick27553();q.shown27553=1;}
 }catch(e){console.error(e);}
 return B27553.openPet291.call(this,q,...rest);
};

// ---------- 5. Вкусы героя: музыка — довеском ----------
function musicIds27553(){return new Set(typeof C292==='object'&&C292&&Array.isArray(C292.tastes)?C292.tastes.map(t=>t.id):[]);}
function tastesPure27553(){
 if(typeof tastes27522==='undefined'||typeof h27522!=='function')return [];
 const cc=s.birthCountry||s.country,seed=s.visualSeed33||'x',mus=musicIds27553();
 const like=x=>h27522('tl|'+seed+'|'+x.id)<Math.min(.9,Math.max(.1,.5+(x.b?.[cc]||0)));
 const ord=list=>list.map(x=>[h27522('to|'+seed+'|'+x.id),x]).sort((a,b)=>a[0]-b[0]).map(r=>r[1]);
 // Прежние вкусы 275.22 — та же выборка, что до 292 (тот же порядок по зерну, то же число 3–6).
 const n=3+Math.floor(h27522('tn|'+seed)*4);
 const list=ord(tastes27522.filter(x=>!mus.has(x.id))).slice(0,n).map(x=>({id:x.id,like:like(x)}));
 if(list.length&&list.every(x=>x.like))list[list.length-1].like=false;
 else if(list.length&&list.every(x=>!x.like))list[list.length-1].like=true;
 // Музыка 292 — одна-две отдельно.
 const m=1+Math.floor(h27522('tm27553|'+seed)*2);
 const music=ord(tastes27522.filter(x=>mus.has(x.id))).slice(0,m).map(x=>({id:x.id,like:like(x)}));
 return [...list,...music];
}
if(typeof tastes27522q==='function')tastes27522q=function(){
 if(Array.isArray(s.tastes27522))return s.tastes27522;
 return s.tastes27522=tastesPure27553();
};
if(typeof tastesPure292==='function')tastesPure292=function(){
 if(Array.isArray(s.tastes27522))return s.tastes27522;
 return tastesPure27553();
};

// ---------- 6. Ребёнок ухаживает за питомцем, но уехал ----------
function kidAway27553(k){
 try{if(typeof awayLong289==='function'&&awayLong289(k))return true;}catch(e){}
 try{if(typeof campAway54==='function'&&campAway54(k.id))return true;}catch(e){}
 return false;
}
if(B27553.careChild291)careChild291=function(pet,...rest){
 const k=B27553.careChild291.call(this,pet,...rest);
 return k&&kidAway27553(k)?null:k;
};

// ---------- 7. 289: зерно calm289 и двойня у подростка ----------
if(typeof calm289==='function')calm289=function(fn){
 const keep=Math.random,t=typeof tick289==='function'?tick289():tick27553();
 const life=Math.floor((typeof h289==='function'?h289('rng27553|'+t):.5)*4294967296)>>>0;
 let a=(((t*2654435761)^0x2890289)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let x=a;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
};
function teenPlan27553(before){
 try{
  const b=s?.familyLife?.birth;
  if(b&&b!==before&&b.teen289&&!b.multi287&&typeof plan287==='function')plan287(b,null);
 }catch(e){console.error(e);}
}
for(const k of ['decidePreg289','herDecision289'])if(B27553[k])window[k]=function(...args){
 const before=s?.familyLife?.birth;
 try{return B27553[k].apply(this,args);}finally{teenPlan27553(before);}
};

// ---------- Экран: «Репертуар» — одна главная «Продлить» ----------
if(B27553.card2861)card2861=function(b,st,c,...rest){
 const out=B27553.card2861.call(this,b,st,c,...rest);
 try{
  if(c&&Array.isArray(c.main)&&st&&Array.isArray(st.shows)){
   const i=c.main.findIndex(x=>x instanceof RegExp&&String(x)===String(/^Продлить «/));
   if(i>=0){
    const tick=tick27553(),list=st.shows.filter(x=>extOffer2861(b,x,tick));
    const val=x=>{try{return appeal286(b,x,tick);}catch(e){return 0;}};
    const ok=list.filter(x=>!extWhy2861(b,st,x)).sort((x,y)=>val(y)-val(x));
    const best=(ok.length?ok:[...list].sort((x,y)=>val(y)-val(x)))[0];
    c.main=[...c.main];
    if(best)c.main[i]='Продлить '+qt286(best.title);else c.main.splice(i,1);
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Экран: окно предложения 293 — без пересказа «Проекта» ----------
if(B27553.offerMenu47&&typeof about293==='function'&&typeof short293==='function'){
 const aboutBase=about293;
 offerMenu47=function(...args){
  about293=x=>x?dot293(short293(x)):'';
  try{return B27553.offerMenu47.apply(this,args);}finally{about293=aboutBase;}
 };
}
// «Темы» в разделе «Проект»: с заглавной и без точки в конце (это список, а не фраза).
if(B27553.rows293)rows293=function(x,...rest){
 const rows=B27553.rows293.call(this,x,...rest);
 try{
  const W=typeof offerWords293==='object'?offerWords293.plot:null,plot=x?.plot?String(x.plot).split(': ')[0]:null;
  return (rows||[]).map(r=>{
   if(!r||!plot||r.label!==plot||typeof r.value!=='string')return r;
   let v=r.value.charAt(0).toUpperCase()+r.value.slice(1);
   if(W&&plot===W.themes)v=v.replace(/\.$/,'');
   return {...r,value:v};
  });
 }catch(e){console.error(e);return rows;}
};

// ---------- Экран: окна 291 — маленькая картинка, личные имена своих ----------
function close27553(p){return !!p&&(typeof ownChild53==='function'&&ownChild53(p)||['Партнер','Бывший партнер'].includes(p.role));}
if(B27553.fill291)fill291=function(text,o={},gender,...rest){
 let x=o;
 try{
  if(o&&typeof given27536==='function'&&s?.people)for(const k of ['C','N']){
   const v=o[k];if(typeof v!=='string'||!v.includes(' '))continue;
   const p=s.people.find(q=>q&&q.name===v&&close27553(q));
   if(p){if(x===o)x={...o};x[k]=given27536(p)||v;}
  }
 }catch(e){console.error(e);}
 return B27553.fill291.call(this,text,x,gender,...rest);
};
let small27553=0;
if(typeof petArtHTML38==='function'){
 const artBase=petArtHTML38;
 petArtHTML38=function(p,large,...rest){
  const h=artBase.call(this,p,large,...rest);
  return small27553&&large&&typeof h==='string'?h.replace('class="pet-art38','class="pet-art38 small27553'):h;
 };
}
for(const k of pets291Menus27553)if(B27553[k])window[k]=function(...args){
 small27553++;
 try{return B27553[k].apply(this,args);}finally{small27553--;}
};
// «Питомцы и съезд»: выбранные — с отметкой (кнопка нажата).
if(B27553.leaveMenu291)leaveMenu291=function(...args){
 const out=B27553.leaveMenu291.apply(this,args);
 try{
  const on=pets291T?.leave?.on;
  for(const b of document.querySelectorAll('#modal .options button')){
   const sm=b.querySelector('small');if(!sm||!/^Забрать с собой · /.test(b.firstChild?.textContent||''))continue;
   const yes=!b.disabled&&String(sm.textContent).startsWith(on);
   b.classList.toggle('on27553',yes);b.setAttribute('aria-pressed',yes?'true':'false');
  }
 }catch(e){console.error(e);}
 return out;
};
try{
 const css=document.createElement('style');
 css.textContent='#modal .pet-art38.large38.small27553{height:150px;max-block-size:150px;margin:8px auto}'+
  '@media (max-width:640px){#modal .pet-art38.large38.small27553{height:96px;max-block-size:96px;margin:4px auto}}'+
  '#modal .options button.on27553{border-color:var(--ink);box-shadow:inset 4px 0 0 var(--ink)}'+
  '#modal .options button.on27553::before{content:"✓ ";font-weight:600}';
 document.head.appendChild(css);
}catch(e){}

// ---------- Экран: больничный коротко — ступени ----------
if(typeof sickShort284==='function')sickShort284=function(cc=s.country){
 const t=tab284(cc);if(!t)return '';
 const k=t.sick,st=k.stages||[];
 if(!st.length||!(k.rate>0))return 'не оплачивается';
 if(cc==='us')return 'около недели в год — если даёт работодатель';
 const max=st.reduce((n,g)=>n+fin284(g.months),0);
 const steps=[];
 for(const g of st){if(!(g.rate>0))continue;const x=pct284(g.rate);if(steps[steps.length-1]!==x)steps.push(x);}
 return (k.waitDays>0?days284(k.waitDays)+' без оплаты, дальше ':'')+steps.join(', потом ')+' зарплаты, до '+(max>=1?Math.round(max)+' мес.':days284(max*30));
};

// ---------- Экран: взрослые реплики черт по полу ----------
function adultQuote27553(p,text){
 if(!p||p.gender!=='f'||typeof text!=='string'||typeof adultQuotes27553!=='object')return null;
 if(typeof ageBand27541==='function'&&ageBand27541(p)!=='adult')return null;
 const m=adultQuotes27553[text];
 return m?(typeof gender27541==='function'?gender27541(m,p):fill27553(m,{},'f')):null;
}
if(B27553.characterHTML43)characterHTML43=function(p,...a){
 const html=B27553.characterHTML43.call(this,p,...a);
 try{
  const q=p?.character43?.quote?.text,f=adultQuote27553(p,q);
  if(f&&typeof html==='string')return html.split('<blockquote>'+esc(q)+'</blockquote>').join('<blockquote>'+esc(f)+'</blockquote>');
 }catch(e){console.error(e);}
 return html;
};
if(B27553.personSections42)personSections42=function(p,...a){
 const sections=B27553.personSections42.call(this,p,...a);
 try{
  const q=p?.character43?.quote?.text,f=adultQuote27553(p,q);
  if(f&&Array.isArray(sections))return sections.map(sec=>sec?.title==='Характерная реплика'?{...sec,rows:(sec.rows||[]).map(r=>r?.label==='Реплика'&&r.value===q?fact20('Реплика',f):r)}:sec);
 }catch(e){console.error(e);}
 return sections;
};

// ---------- Экран: «Где получить диплом» — в каталог программ ----------
if(typeof educationRoute20==='function')educationRoute20=function(field,level='bachelor'){
 const v=path16().view;
 Object.assign(v,{field,level,page:0});
 if(!v.country)v.country=s.country;
 openPath16('admission58');
};

// ---------- Партнёр: разговор о расставании — не чаще раза в 3 года ----------
const stay27553={gap:36,max:120,strain:20};
function stayed27553(q,P){
 if(!q||q.stay27553||!P)return;
 q.stay27553=1;
 P.stay27553=(P.stay27553||0)+1;
 const z=initiatives68(),until=tick27553()+Math.min(stay27553.max,stay27553.gap*P.stay27553);
 for(const kind of ['divorce','breakup']){const key=P.id+':'+kind;z.cooldowns[key]=Math.max(z.cooldowns[key]??-1,until);}
}
if(B27553.respondInitiative68)respondInitiative68=function(id,accept,...rest){
 const z=typeof initiatives68==='function'?initiatives68():null,q=z?.offers.find(x=>x.id===id);
 const talk=!accept&&q&&['divorce','breakup'].includes(q.kind)&&typeof initiativeValid68==='function'&&initiativeValid68(q);
 const P=talk?living(q.person):null;
 const out=B27553.respondInitiative68.call(this,id,accept,...rest);
 try{
  if(out&&talk&&P){
   stayed27553(q,P);
   // Решили остаться и поговорить — напряжение спадает, а не держится годами у сотни.
   if(P.inner&&Number.isFinite(P.inner.strain))P.inner.strain=Math.max(0,P.inner.strain-stay27553.strain);
  }
 }catch(e){console.error(e);}
 return out;
};
function staleTalks27553(){
 try{
  const z=s?.initiatives68;if(!z)return;
  const t=tick27553();
  for(const q of z.offers||[]){
   if(!['divorce','breakup'].includes(q?.kind)||q.status!=='expired'||q.stay27553)continue;
   // Давно истёкшие (сохранение до 275.53) — только отметка: срок от них не отсчитывается.
   const P=living(q.person);
   if(P&&t-(q.expires??q.created??t)<=2)stayed27553(q,P);else q.stay27553=1;
  }
 }catch(e){console.error(e);}
}

// ---------- Родитель приносит животное: родителю до 70, герою до 25 ----------
const parentPet27553={hero:25,parent:70};
if(B27553.parentMonth291&&typeof homeParents291==='function')parentMonth291=function(...args){
 if(!s||s.age>parentPet27553.hero)return;
 const hp=homeParents291;
 homeParents291=function(...a){return hp.apply(this,a).filter(p=>p&&p.age<=parentPet27553.parent);};
 try{return B27553.parentMonth291.apply(this,args);}finally{homeParents291=hp;}
};

// ---------- Питомец отдан близкому — запись ----------
if(B27553.transferPetToNPC58)transferPetToNPC58=function(id,person,...rest){
 const pet=typeof livePets57==='function'?livePets57().find(p=>p.id===id):null,p=living(person);
 const n=s?.pets?.length;
 const out=B27553.transferPetToNPC58.call(this,id,person,...rest);
 try{
  if(out===true&&pet&&p&&!(s.pets||[]).some(x=>x.id===id)&&s.pets.length<n){
   const T=text27553.petMoved,o={K:pet.name,N:p.name,R:typeof roleGenitive268==='function'?roleGenitive268(p):'близкого'};
   log(fill27553(T.title,o),fill27553(T.text,o,p.gender),'Животные',true);
   save();
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Пропавший питомец: поиски не дольше года ----------
const lostPet27553={months:12};
function lostMonth27553(){
 const z=s?.incidents56;if(!z||!Array.isArray(z.missing))return;
 const t=tick27553();
 for(const m of z.missing){
  if(m?.status!=='searching'||!Number.isFinite(m.started)||t-m.started<lostPet27553.months)continue;
  m.status='lost27553';m.ended27553=t;
  const q=(z.events||[]).find(q=>q.id===m.id);
  if(q){q.searchStatus='lost27553';if(q.status!=='completed')q.status='completed';}
  const T=text27553.petLost,o={K:m.pet?.name||'Питомец'};
  log(fill27553(T.title,o),fill27553(T.text,o,m.pet?.sex38==='f'?'f':'m'),'Животные',true);
 }
}
if(B27553.incidentMonth56)incidentMonth56=function(...args){
 try{if(s&&!s.dead&&s.incidents56?.lastMonth!==tick27553())lostMonth27553();}catch(e){console.error(e);}
 return B27553.incidentMonth56.apply(this,args);
};

// ---------- «Выбрать имя ребёнку» — 3 месяца ----------
const name27553={months:3};
function nameMonth27553(){
 const t=tick27553();
 for(const p of s?.people||[]){
  if(!p?.namePending256)continue;
  if(typeof canNameChild256==='function'&&!canNameChild256(p)){continue;}
  // Отсчёт — с месяца, когда пункт впервые замечен (рождение, усыновление; в старом сохранении — открытие сборки).
  p.namePend27553??=t;
  const born=p.namePend27553;
  // Имя остаётся тем, что дали при рождении; поменять — «Имя и фамилия ребёнка» в карточке.
  if(t-born>=name27553.months){p.namePending256=false;p.nameAuto27553=t;}
 }
}

// ---------- Месяц ----------
if(B27553.autonomousMonth)autonomousMonth=function(...args){
 const out=B27553.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead){staleTalks27553();nameMonth27553();}}catch(e){console.error(e);}
 return out;
};
if(B27553.advanceMonth)advanceMonth=function(...args){
 const out=B27553.advanceMonth.apply(this,args);
 try{if(s&&!s.dead)sickDecree27553();}catch(e){console.error(e);}
 return out;
};
