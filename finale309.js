// 309 «Финал: побочные эффекты» (просьба владелицы №108, docs/ROADMAP.md п. 5). После смерти героя в блоке «Завершённая
// жизнь» — итоги: причина (2758, она уже есть), 1–3 титула, 3–7 самых необычных фактов жизни (относительно страны и
// эпохи), до 5 развилок из журнала 306 с честным «что было бы» на числах игры, люди, чьи жизни вы задели, и карточка-
// картинка для тех, кому хочется рассказать. Тот же экран — из «Персонажей» (кнопка «Итоги жизни» у завершённой жизни)
// и, в продолжении 274, — у записи «История семьи продолжается» (итоги прежнего героя: его сохранение и мир новой жизни).
//
// Всё — чистое чтение сохранения: отрисовка ничего не пишет в s, случайные числа игры не тратятся (формулировки — свой хеш
// по зерну жизни f309h), в сохранение ничего не добавляется. Ничего не придумывается: где честно сказать нечего, развилки
// нет. Числа «что было бы» — те же формулы игры: зарплата города (vacancyWage97 через wage27524) × множитель профессии ×
// ступень (band27524.rank), зарплаты и аренда городов economy97 — переведённые на год конца работы или жизни этой жизни
// множителем индекса 294 (idx294 на тот год / на год открытой жизни): итог не зависит от того, какая жизнь открыта.
// Судьбы людей — из мира: свадьба (lifeEvents54, marriage270), дети (bio27), город и страна, занятие, died54. Если жизнь
// продолжили за близкого, судьбы берутся из сохранения продолжения (там мир жил дальше), id — как в transformLife274.
//
// Данные и тексты — finale309-data.js. Подключение — перед forks306.js (forkSummary306 зовётся при отрисовке).
const finaleBase309={};
let finaleMemo309=null;
const finaleWorlds309=new Map();
const parentRoles309=new Set(['Мать','Отец','Мама','Папа','Бабушка','Дедушка','Приёмный опекун','Опекун']);
const companyEvents309=new Set(['salary','transfer','training','promotion']);

// ---------- Мелочи ----------
function f309h(S,key){
 let h=2166136261;
 for(const ch of String(S?.visualSeed33||S?.saveId||'309')+'|309|'+key)h=Math.imul(h^ch.charCodeAt(0),16777619);
 h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;
 return (h>>>0)/4294967296;
}
function f309pick(S,list,key){return list?.length?list[Math.floor(f309h(S,key)*list.length)%list.length]:'';}
function f309pl(n,forms){const a=Math.abs(n)%100,b=a%10;return forms[a>10&&a<20?2:b===1?0:b>=2&&b<=4?1:2];}
function f309n(n,forms){return n+' '+f309pl(n,forms);}
function f309yrs(n){n=Math.max(0,Math.round(n));return typeof years==='function'?years(n):f309n(n,finaleWords309.years);}
function f309sex(t,male,pm){
 return String(t??'').replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,a,b)=>male?a:b).replace(/<([^|<>]*)\|([^<>]*)>/g,(_,a,b)=>pm?a:b);
}
function f309fill(t,v){return String(t??'').replace(/\{([A-Z0-9]+)\}/g,(_,k)=>v?.[k]??'');}
function f309esc(t){return typeof esc==='function'?esc(t):String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);}
function f309money(n,cc){
 if(!Number.isFinite(n))return '';
 // Крупные суммы — до трёх-четырёх значащих цифр: это оценка, а не бухгалтерия.
 const a=Math.abs(n),step=a>=1e7?Math.pow(10,Math.floor(Math.log10(a))-2):a>=1e4?100:1;
 const v=Math.round(n/step)*step;
 return v.toLocaleString('ru-RU')+' '+(countries?.[cc]?.currency||'');
}
function f309x(k){return (Math.round(k*10)/10).toLocaleString('ru-RU');}
function f309cc(cc){return (typeof where27519!=='undefined'&&where27519[cc]?.[0])||countries?.[cc]?.name||cc||'';}
function f309in(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+f309cc(cc);}catch(e){return 'в '+f309cc(cc);}}
function f309cap(t){return String(t||'').replace(/^./,c=>c.toUpperCase());}
function f309list(a){a=a.filter(Boolean);return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' и '+a[a.length-1];}
function f309gen(n){return n+' '+(n%10===1&&n%100!==11?'года':'лет');}
function f309dat(n){return n+' '+(n%10===1&&n%100!==11?'году':'годам');}
function f309kids(n){const w=finaleWords309.kidsN;return n>=1&&n<=w.length?w[n-1]:n+' детей';}
function f309prof(id){try{return typeof profession16==='function'?profession16(id):null;}catch(e){return null;}}
function f309low(t){t=String(t||'');return /^.[А-ЯЁA-Z]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1);}
function jobTitle309(t){try{return typeof jobTitle27516==='function'?jobTitle27516(t):t;}catch(e){return t;}}
// Индекс 294: сумма, посчитанная по геттерам открытой жизни (её сценарий и год), — в деньгах года Y сценария жизни H
// (s.inf294 у каждой жизни свой): итог не зависит от того, какая жизнь сейчас открыта.
let finaleH309=null;
function lvlH309(H,cc,kind,Y){
 try{
  const st=H?.inf294;
  if(!st||st.seed==null||!Number.isFinite(st.a)||typeof series294!=='function'||typeof yi294!=='function')return null;
  if(typeof off294==='function'&&off294())return 1;
  const S=typeof ser294==='function'?ser294(st,cc):series294(st.seed,cc);if(!S)return null; /* 294.2: ряды жизни H с её годом правил курса b2942 */
  const arr=kind==='p'?S.P:S.W,v=arr[yi294(Math.max(Y,st.a))]/arr[yi294(st.a)];
  return Number.isFinite(v)&&v>0?v*(typeof mul294==='function'?mul294():1):null;
 }catch(e){return null;}
}
function idxAdj309(cc,kind,Y){
 try{
  if(typeof idx294!=='function'||!Number.isFinite(Y))return 1;
  const a=idx294(cc,kind),b=lvlH309(finaleH309,cc,kind,Y)??idx294(cc,kind,Y);
  return a>0&&b>0?b/a:1;
 }catch(e){return 1;}
}

// ---------- Жизнь: что знает сохранение ----------
// H — завершённая жизнь (герой — 'player'); W — мир, где смотреть судьбы людей (то же H или продолжение 274).
function life309(H,W){
 const now=H.clock?.ticks??0,cc=H.country,male=H.gender==='m';
 const people=H.people||[],byId=new Map(people.map(p=>[p?.id,p]));
 const x=H.path16||{},F=H.forks306?.list||[];
 const born=Number.isFinite(H.birthYear)?H.birthYear:(H.year??0)-(H.age??0);
 const L={H,W:W||H,now,cc,male,people,byId,x,F,born,
  yearAt:t=>Math.round((H.year??0)-(now-t)/12),ageAt:t=>Math.floor((H.age??0)-(now-t)/12)};
 L.kids=people.filter(p=>(p?.bio27?.parents||[]).includes('player'));
 const kidIds=new Set(L.kids.map(p=>p.id));
 L.grand=people.filter(p=>(p?.bio27?.parents||[]).some(id=>kidIds.has(id)));
 const gIds=new Set(L.grand.map(p=>p.id));
 L.great=people.filter(p=>(p?.bio27?.parents||[]).some(id=>gIds.has(id)));
 L.map=worldMap309(H,L.W);
 L.child=(H.age??0)<18;
 // Конец работы насовсем: возраст конца работы страны (283), без пенсии, назначенной работающему (283.1, jp de …).
 let wea=67;
 try{if(typeof retireAge283==='function'){const a=retireAge283(cc,H.year,H.gender);if(Number.isFinite(a))wea=Math.max(67,a);}}catch(e){}
 L.ageEnd=Math.min(now,Math.round(now-Math.max(0,(H.age??0)-wea)*12));
 const ret=H.pension283?.ret;
 if(ret&&Number.isFinite(ret.tick)&&!ret.work2831&&ret.tick<L.ageEnd)L.ageEnd=ret.tick;
 return L;
}
// Мир продолжения: прежний герой там — id умершего, продолжатель — 'player'.
function worldMap309(H,W){
 if(!W||W===H)return {to:id=>id,hero:null};
 const from=W.continuedFrom274||{},dead=from.id,cont=H.continued274;
 const contId=(H.people||[]).find(p=>p&&cont&&(p.name+' '+(p.surname||'')).trim()===String(cont.name||'').trim())?.id
  ||(H.people||[]).find(p=>p&&cont&&String(cont.name||'').startsWith(p.name))?.id;
 return {to:id=>id==='player'?dead:id===contId?'player':id,hero:contId,dead};
}
function inW309(L,id){
 const W=L.W;if(W===L.H)return L.byId.get(id)||null;
 const wid=L.map.to(id);
 if(wid==='player')return {hero:W};
 return (W.people||[]).find(p=>p?.id===wid)||null;
}
// Продолжение: сохранение, где жила дальше эта семья (кэш на время показа, сбрасывается при открытии жизни).
function world309(H){
 if(!H?.continued274)return H;
 const key=H.saveId+'|'+(H.continued274.saveId||'');
 if(finaleWorlds309.has(key))return finaleWorlds309.get(key)||H;
 let W=null;
 try{
  const id=typeof findContinued274==='function'?findContinued274(H.continued274):null;
  W=id&&typeof readLife==='function'?readLife(id):null;
 }catch(e){W=null;}
 finaleWorlds309.set(key,W||null);
 return W||H;
}
// Кем человек приходился герою этой жизни: древо 274 самой жизни H (не открытой), иначе роль.
function role309(L,p){
 if(!p)return '';
 try{
  if(typeof kinLabel2757==='function'){
   if(L.g===undefined)L.g=typeof kinGraph274==='function'?kinGraph274(L.H):null;
   const r=kinLabel2757(p,L.g);if(r)return r;
  }
 }catch(e){}
 return p.role||'';
}
const kinWord309=/бабушк|дедушк|мам|пап|матер|отц|отч|сестр|брат|доч|сын|тёт|тет|дяд|внук|внуч|племян|свекр|свёкр|тёщ|тещ|тест|зят|невест|золов|шурин/i;
function relative309(L,p){
 if(!p)return false;
 // «Партнёр близкого» — родня, только если древо называет, чей (партнёр бабушки, жена брата), а не «знакомой».
 if(p.role==='Партнёр близкого')return kinWord309.test(role309(L,p));
 try{
  if(typeof relative2757==='function'){
   if(L.g===undefined)L.g=typeof kinGraph274==='function'?kinGraph274(L.H):null;
   return !!relative2757(p,L.g);
  }
 }catch(e){}
 return parentRoles309.has(p.role)||['Сестра','Брат','Ребенок','Дочь','Сын','Внук','Внучка','Тетя','Тётя','Дядя','Партнер'].includes(p.role);
}

// ---------- Работа ----------
function career309(L){
 const {H,x,F,now}=L;
 // Место работы — запись с концом (уход, увольнение, сокращение); события компании (прибавка, перевод, обучение) — нет.
 const emp=(x.experience?.employment||[]).filter(e=>e&&Number.isFinite(e.end)&&!companyEvents309.has(e.type)&&e.reason!=='promotion');
 const jobsF=F.filter(r=>r.kind==='job');
 const n=Math.max(jobsF.length,emp.length+(H.job?1:0));
 const profs=new Set();
 for(const r of jobsF)if(r.pick?.p)profs.add(r.pick.p);
 for(const e of emp)if(e.profession)profs.add(e.profession);
 if(H.job?.professionId)profs.add(H.job.professionId);
 const ends=[...F.filter(r=>['job','quit'].includes(r.kind)).map(r=>r.t),...emp.map(e=>e.end)].sort((a,b)=>a-b);
 let best=null;
 const put=(m,name,title)=>{if(m>0&&name&&(!best||m>best.m))best={m,name,title:!!title};};
 if(H.job&&Number.isFinite(H.job.tenure))put(H.job.tenure*12,H.job.employer||jobTitle309(H.job.title),!H.job.employer);
 for(const e of emp)if(e.months>0)put(e.months,jobTitle309(e.title),1);
 for(const r of jobsF){
  if(r.r)continue;
  let end=ends.find(t=>t>r.t);
  if(end==null&&H.job&&(H.job.title===r.pick?.t||H.job.employer===r.pick?.e))end=now;
  // Последняя работа без записи о конце — до конца работы по возрасту (по последней работе, а не по пенсии).
  if(end==null&&!H.job&&L.ageEnd>r.t)end=L.ageEnd;
  if(end!=null)put(end-r.t,r.pick?.e||jobTitle309(r.pick?.t),!r.pick?.e);
 }
 // Профессия, в которой герой работал последней (для сравнения развилок учёбы).
 const lastJob=[...jobsF].sort((a,b)=>b.t-a.t)[0];
 const lastProf=H.job?.professionId||lastJob?.pick?.p||[...emp].sort((a,b)=>b.end-a.end)[0]?.profession||null;
 return {n,profs:[...profs],best,lastProf};
}

// ---------- Дом родителей: первый непрерывный период ----------
function parents309(L){
 const {H,F}=L;
 const list=F.filter(r=>!r.r&&r.ctx).sort((a,b)=>a.t-b.t);
 let last=-1,host=null;
 for(const r of list){
  if(r.kind==='leave'){host=r.who?.[0]||null;return {age:r.a,host,ended:1};}
  if((r.kind==='move'||r.kind==='moveCity')&&r.pick?.was==='parents'&&r.pick?.home!=='parents')return {age:r.a,host,ended:1,move:1};
  if(r.ctx.home==='parents')last=r.a;
  else if(r.ctx.home)return {age:last>=0?last:null,host,ended:1};
 }
 const occ=H.housing?.mode==='parents'&&H.housing.occupant?L.byId.get(H.housing.occupant):null;
 if(occ)return {age:H.age,host:occ.id,all:list.every(r=>r.ctx.home==='parents')?1:0};
 return {age:last>=0?last:null,host};
}
function parentHost309(L,P){
 if(P.host){const p=L.byId.get(P.host);if(p&&parentRoles309.has(p.role))return p;}
 // Съезд с переездом в другой город (pick.was 'parents') хозяина не пишет — родитель по роли.
 return L.people.find(p=>p&&p.role==='Мать')||L.people.find(p=>p&&p.role==='Отец')||null;
}

// ---------- Факты ----------
// Каждый факт: {k, v (для титулов), score, text}. score ≥ finale309Cfg.facts.cut — необычный.
function facts309(L){
 const {H,cc,male,x,F}=L,N=finaleNorm309[cc]||{},Q=finaleFacts309,T=finaleFactTexts309,out=[];
 const add=(k,v,score,vars,variant)=>{
  if(!Number.isFinite(score))return null;
  const list=T[k];if(!list?.length)return null;
  const t=variant!=null?list[Math.min(variant,list.length-1)]:f309pick(H,list,'fact|'+k);
  const f={k,v,score:Math.round(score*100)/100,text:f309cap(f309sex(f309fill(t,{C:f309in(cc),...vars}),male,male))};
  out.push(f);return f;
 };
 const age=H.age??0;
 // Работа.
 const C=career309(L);L.career=C;
 if(!L.child&&C.n>=1&&N.jobs){
  const r=C.n/N.jobs;
  if(r>=Q.jobs.min)add('jobs',C.n,1+(r-Q.jobs.min)*1.2+.5,{N:f309n(C.n,finaleWords309.jobs),M:N.jobs},r>=1.8&&r<=2.3?0:1);
 }
 if(C.best){
  const y=Math.floor(C.best.m/12);
  if(y>=Q.tenure.min){
   if(C.best.title)add('tenureT',y,1+(y-Q.tenure.min)/6,{N:f309yrs(y),X:C.best.name}).k='tenure';
   else add('tenure',y,1+(y-Q.tenure.min)/6,{N:f309yrs(y),X:C.best.name});
  }
 }
 if(C.profs.length>=Q.profs.min){
  const names=C.profs.map(id=>f309prof(id)?.title).filter(Boolean).map(f309low);
  if(names.length>=Q.profs.min)add('profs',names.length,.8+(names.length-Q.profs.min)*.5,{N:names.length,X:f309list(names.slice(0,5))});
 }
 // География.
 const res=x.residenceHistory||[];
 const ccs=[...new Set([...(res.map(r=>r?.country)),...F.filter(r=>r.kind==='move').map(r=>r.pick?.cc),H.country].filter(Boolean))];
 if(ccs.length>=Q.countries.min)add('countries',ccs.length,1.2*(ccs.length-1)+.3,{N:finaleWords309.loc[ccs.length]||ccs.length,X:ccs.map(f309cc).join(', ')});
 const cities=[...new Set([H.birthCity,...res.map(r=>r?.city),...F.map(r=>r.pick?.city),...F.map(r=>r.ctx?.city),H.housing?.city].filter(Boolean))];
 if(cities.length>=Q.cities.min)add('cities',cities.length,.6*(cities.length-Q.cities.min)+1,{N:cities.length,X:cities.slice(0,6).join(', ')+(cities.length>6?'…':'')});
 else if(cities.length===1&&ccs.length===1&&age>=Q.oneCity.age)add('oneCity',1,.9,{X:cities[0],N:f309yrs(age)});
 // Семья.
 const kidsN=L.kids.length,mean=(typeof familyMean274!=='undefined'&&familyMean274[cc])||2;
 if(kidsN>=Math.ceil(mean+Q.kids.plus))add('kids',kidsN,1+(kidsN-mean)/mean*1.4,{N:f309kids(kidsN)},kidsN>=4?1:0);
 if(L.grand.length>=Q.grand.min)add('grand',L.grand.length,.8+L.grand.length/5,{N:L.grand.length});
 if(L.great.length>=Q.great.min)add('great',L.great.length,1.8+L.great.length*.3,{N:L.great.length});
 const tw=new Set();for(const p of L.kids)if(Array.isArray(p.multi287)&&p.multi287.length>1)tw.add(p.multi287.length);
 if(tw.size){const n=Math.max(...tw);add('twins',n,1.6,{X:finaleWords309.multi[n]||'близнецы'});}
 // Партнёры. «Долго вместе» — только для титула: сама пара — строка в «Людях».
 const wedIds=new Set(F.filter(r=>r.kind==='wed').map(r=>r.who?.[0]).filter(Boolean));
 for(const p of L.people)if(p&&(p.role==='Партнер'||p.role==='Бывший партнер')&&(p.married||p.divorced)/* 275.79: расторгнутый брак — тоже брак */)wedIds.add(p.id);
 if(wedIds.size>=Q.marriages.min)add('marriages',wedIds.size,1.1*(wedIds.size-1)+.3,{N:wedIds.size},wedIds.size<=4?f309h(H,'mar')<.5?0:1:0);
 const P=partner309(L.people.filter(p=>p?.role==='Партнер'&&Number.isFinite(p.partnerSince)))/* 275.80: при втором браке — нынешний, а не умерший первый */;
 if(P){
  const end=P.alive?H.year:(P.died54?.year??H.year),y=end-P.partnerSince;
  if(y>=Q.longPair.min){const f=add('longPair',y,1+(y-Q.longPair.min)/8,{N:f309yrs(y),X:P.name});if(f){f.wed=P.married?1:0;f.titleOnly=1;}}
 }
 // Друзья, свадьбы друзей, поездки.
 const friends=L.people.filter(p=>p?.role==='Друг').length;
 if(friends>=Q.friends.min)add('friends',friends,.6+(friends-Q.friends.min)*.15,{N:friends});
 const wed=(H.events54?.invitations||[]).filter(q=>q?.kind==='wedding'&&(q.completed||q.status==='completed')).length;
 if(wed>=Q.weddings.min)add('weddings',wed,.8+(wed-Q.weddings.min)*.35,{N:f309n(wed,['раз','раза','раз'])});
 const abroad=[...new Set((H.travel52?.trips||[]).filter(t=>t?.status==='completed'&&!t.employer&&t.country&&t.country!==(t.home||H.country)).map(t=>t.country))];
 if(abroad.length>=Q.abroad.min)add('abroad',abroad.length,.7+(abroad.length-Q.abroad.min)*.3,{N:abroad.length,X:abroad.slice(0,5).map(f309cc).join(', ')});
 // Питомцы.
 const pets=new Map();
 for(const p of H.pets||[])if(p?.id&&(!p.household183||['player','shared'].includes(p.household183.owner)||p.household183.keeper==='player'))pets.set(p.id,p);
 for(const r of H.estates58?.pets||[])if(r?.pet?.id&&/^owned-pet-record/.test(r.id||''))pets.set(r.pet.id,r.pet);
 for(const r of F)if(r.kind==='pet'&&r.pet&&!pets.has(r.pet))pets.set(r.pet,{id:r.pet,kind:r.pick?.kind});
 const street=[...pets.values()].filter(p=>p.source38==='street');
 if(street.length>=Q.street.min){
  const kinds=new Set(street.map(p=>p.kind)),k=kinds.size===1&&finaleWords309.street[[...kinds][0]]?[...kinds][0]:'any';
  const n=street.length,w=finaleWords309.street[k];
  const X=n===1?w[0]:(finaleWords309.acc[n]||n)+' '+f309pl(n,['',w[1],w[2]]).trim();
  const f=add('street',n,1.2+(n-Q.street.min)*.5,{X,N:n});if(f)f.cat=k==='cat'?1:0;
 }else if(pets.size>=Q.pets.min)add('pets',pets.size,.6+(pets.size-Q.pets.min)*.3,{N:pets.size});
 // Своё дело.
 const bz=[H.enterprise152,...(Array.isArray(H.otherEnterprises168)?H.otherEnterprises168:[])].filter(b=>b?.id&&Number.isFinite(b.opened159));
 const seenBz=new Set(),biz=bz.filter(b=>!seenBz.has(b.id)&&seenBz.add(b.id));
 if(biz.length){
  const b=biz.map(b=>({b,y:Math.max(0,((b.status==='active'?L.now:(b.last??L.now))-b.opened159)/12)})).sort((a,c)=>c.y-a.y)[0];
  add('business',Math.floor(b.y),1.3+b.y/10,{X:'«'+String(b.b.title||'').replace(/^«|»$/g,'')+'»',N:b.y>=1?f309yrs(Math.floor(b.y)):'меньше года'});
 }
 // Концерты, кино.
 const conc=Object.values(H.concerts292?.seen||{}).reduce((a,v)=>a+(v?.n||1),0);
 if(conc>=Q.concerts.min)add('concerts',conc,.6+(conc-Q.concerts.min)*.08,{N:conc});
 const films=Object.keys(H.films269?.seen||{}).length;
 if(films>=Q.films.min)add('films',films,.5+(films-Q.films.min)*.03,{N:films});
 // Языки.
 const langs=Object.entries(x.languages||{}).filter(([,v])=>v>=Q.languages.level).map(([k])=>k);
 if(langs.length>=Q.languages.min){
  const names=langs.map(k=>(typeof lang16!=='undefined'&&lang16[k])||'').filter(Boolean).map(f309low);
  add('languages',langs.length,.8+(langs.length-Q.languages.min)*.6,{N:langs.length,X:f309list(names)});
 }
 // Учёба.
 const dips=(x.diplomas||[]).filter(d=>d&&!d.legacy);
 if(dips.length>=Q.diplomas.min)add('diplomas',dips.length,.7+(dips.length-Q.diplomas.min)*.5,{N:dips.length,X:dips.slice(0,4).map(d=>d.title).filter(Boolean).join('; ')});
 const late=dips.map(d=>({d,a:(d.year??0)-L.born})).filter(o=>o.a>=Q.lateDiploma.age).sort((a,b)=>b.a-a.a)[0];
 if(late)add('lateDiploma',late.a,1+(late.a-Q.lateDiploma.age)/12,{N:f309yrs(late.a),X:late.d.title||'диплом'});
 // Деньги и наследство (у ребёнка — нет).
 const est=(H.estates58?.cases||[]).find(c=>c?.person==='player');
 const cost=countries?.[cc]?.cost||0;
 if(!L.child){
  if(est&&est.heirs?.length&&est.heirs.every(h=>['community','state'].includes(h.person))&&est.distributable>cost*.5)
   add('heirsState',1,1.4,{X:f309money(est.distributable,est.country||cc)});
  else if(est&&cost>0){
   const yrs=(est.distributable??est.openingCash??0)/cost;
   if(yrs>=Q.legacy.years)add('legacy',Math.floor(yrs),.8+(yrs-Q.legacy.years)/10,{N:f309yrs(Math.floor(yrs)),X:f309money(est.distributable??est.openingCash,est.country||cc)});
  }
 }
 // Долголетие (у ребёнка — без сравнения), дом родителей, пенсия.
 const life=N.life?.[male?0:1];
 if(!L.child&&life&&age-life>=Q.longevity.plus)add('longevity',age,1+(age-life-Q.longevity.plus)/6,{N:f309yrs(age),M:f309yrs(Math.round(age-life))});
 const pc=typeof parents303Country!=='undefined'?parents303Country[cc]:null,leave=pc?.[male?'m':'f'];
 const PP=parents309(L);L.parents=PP;
 if(!L.child&&Number.isFinite(leave)&&Number.isFinite(PP.age)){
  if(PP.all&&PP.age-leave>=Q.parents.plus)add('parentsAll',PP.age,1.8+(PP.age-leave-Q.parents.plus)/8,{});
  else if(PP.age-leave>=Q.parents.plus)add('parents',PP.age,1+(PP.age-leave-Q.parents.plus)/6,{N:f309gen(PP.age),M:f309dat(Math.round(leave))});
 }
 const rt=H.pension283?.ret?.tick;
 if(Number.isFinite(rt)){const y=Math.floor((L.now-rt)/12);if(y>=Q.retired.min)add('retired',y,.7+(y-Q.retired.min)/8,{N:f309yrs(y)});}
 // Уход за родными: разные люди, только родня.
 const eld=elderPeople309(L);
 if(eld.length>=Q.elder.min)add('elder',eld.length,.6+(eld.length-Q.elder.min)*.3,{N:eld.length,X:eld.length>3?eld.slice(0,3).map(p=>p.name).join(', ')+' и другие':f309list(eld.map(p=>p.name))});
 // Простые факты — добор, когда необычного меньше трёх (score ниже cut, показываются только добором).
 if(!L.child&&life&&!out.some(f=>f.k==='longevity'))add('lived',age,.3,{N:f309yrs(age),M:f309yrs(Math.round(life))});
 if(!L.child&&C.n>=1&&!out.some(f=>f.k==='jobs'))add('jobsPlain',C.n,.2,{N:f309n(C.n,finaleWords309.jobs)},C.n===1?1:0);
 return out.sort((a,b)=>b.score-a.score||a.k.localeCompare(b.k));
}
// Уход за родными, где помогали вы: сами или за свои деньги (не «сам платит» и не «родня договорилась»).
function elderMine309(r){return r?.kind==='elder'&&(['self','servicePlayer'].includes(r.pick?.care)||r.pick?.rule==='pay');}
function elderPeople309(L){
 const out=new Map();
 for(const r of L.F)if(elderMine309(r))for(const id of r.who||[]){const p=L.byId.get(id);if(p&&!out.has(id)&&relative309(L,p))out.set(id,p);}
 return [...out.values()];
}
// Факты на экране: без тех, что стоят под титулом, и без «только для титула»; меньше трёх — добираются.
function pickFacts309(all,titles){
 const C=finale309Cfg.facts,used=new Set(titles.map(t=>t.k));
 // «N лет на одной работе» уже говорит, что место работы одно.
 if(used.has('tenure'))used.add('jobsPlain');
 const pool=all.filter(f=>!used.has(f.k)&&!f.titleOnly);
 const out=pool.filter(f=>f.score>=C.cut).slice(0,C.max);
 for(const f of pool)if(out.length<C.min&&!out.includes(f))out.push(f);
 return out;
}
function titles309(L,facts){
 const by=new Map(facts.map(f=>[f.k,f])),out=[],seen=new Set(),used=new Set();
 for(const T of finaleTitles309){
  if(out.length>=finale309Cfg.titles)break;
  const f=by.get(T.f);if(!f||seen.has(T.t)||used.has(T.f))continue;
  if(f.v<T.min)continue;
  if(T.cat&&!f.cat)continue;
  if(T.wed&&!f.wed)continue;
  seen.add(T.t);used.add(T.f);
  const X=T.f==='oneCity'?(L.H.housing?.city||L.H.birthCity||''):T.f==='countries'?(finaleWords309.acc[f.v]||'многих'):'';
  out.push({k:T.f,score:f.score,text:f309sex(f309fill(T.t,{N:f309yrs(f.v),X}),L.male,L.male)});
 }
 return out.sort((a,b)=>b.score-a.score).slice(0,finale309Cfg.titles);
}

// ---------- Судьба человека (по миру W) ----------
// Только факты, что хранит игра: свадьба, дети после развилки, где живёт, чем занят, жив ли.
function wedTick309(p){
 const a=p?.lifeEvents54?.wedding,b=p?.marriage270?.since;
 const v=[a,b].filter(Number.isFinite);
 return v.length?Math.max(...v):null;
}
function fate309(L,id,since,opt={}){
 const q=inW309(L,id);if(!q)return null;
 const B=finalePersonBits309;
 if(q.hero){
  const W=q.hero,pm=W.gender==='m',bits=[];
  const city=W.housing?.city;
  if(city)bits.push(city+(W.country&&W.country!==L.H.country?', '+f309cc(W.country):''));
  if(W.job?.title&&(W.age??0)>=18)bits.push(f309low(jobTitle309(W.job.title)));
  bits.push(W.dead?f309sex(f309fill(B.died,{Y:W.year,A:f309yrs(W.age)}),pm,pm):f309yrs(W.age));
  return {name:(W.name+' '+(W.surname||'')).trim(),pm,text:bits.join(', '),dead:!!W.dead};
 }
 const p=q,pm=p.gender==='m',W=L.W,bits=[];
 const wNow=W.clock?.ticks??0,yW=t=>Math.round((W.year??0)-(wNow-t)/12);
 const sinceY=Number.isFinite(since)?since:null;
 const wedT=wedTick309(p),married=!!(p.npcMarried54||p.marriage270||p.married);
 if(!opt.noWed&&sinceY!=null&&Number.isFinite(wedT)&&p.role!=='Партнер'){
  const y=yW(wedT);
  if(y>=sinceY)bits.push(f309sex(y===sinceY?B.wedSame:f309fill(B.wed,{N:y-sinceY===1?'год':f309yrs(y-sinceY)}),pm,pm));
 }
 const heroW=W===L.H?'player':L.map.dead;
 const kidsW=(W.people||[]).filter(k=>(k?.bio27?.parents||[]).includes(p.id)&&!(k.bio27.parents||[]).includes(heroW)&&(sinceY==null||(k.birthYear??-1e9)>=sinceY));
 if(!opt.noKids&&kidsW.length)bits.push(f309kids(kidsW.length));
 /* 275.83: «семьи не завёл(а)» — не о том, кто остался с героем или у кого с ним дети */
 const withHero=p.role==='Партнер'||(W.people||[]).some(k=>(k?.bio27?.parents||[]).includes(p.id)&&(k.bio27.parents||[]).includes(heroW));
 if(!bits.length&&!opt.noWed&&sinceY!=null&&!married&&!kidsW.length&&!withHero&&(p.age??0)>=40)bits.push(f309sex(B.noFamily,pm,pm));
 const city=p.city18,cc2=p.country;
 if(city)bits.push(city+(cc2&&cc2!==L.H.country?', '+f309cc(cc2):''));
 const occ=p.agency55?.job?.title||p.occupation;
 if(occ&&p.alive&&(p.age??0)>=18&&!/^(Без работы|Школа|Детский сад)$/.test(occ))bits.push(occ==='Пенсия'?B.retired:f309low(occ));
 if(!p.alive&&p.died54?.year)bits.push(f309sex(f309fill(B.died,{Y:p.died54.year,A:f309yrs(p.died54.age??p.age)}),pm,pm));
 else if(p.alive&&Number.isFinite(p.age))bits.push(f309yrs(p.age));
 return {name:p.name,pm,text:bits.join(', '),dead:!p.alive};
}

// ---------- Развилки ----------
function rankOf309(months){const W=finale309Cfg.rankWait;let r=1;for(let i=1;i<W.length;i++)if(months>=W[i])r=i+1;return Math.min(4,r);}
// Сколько платят такой работе (профессия, город, ступень по стажу) в году Y: формула вилки 275.24 без отметок на работе
// (band27524Of пишет отметки — не зовётся), переведённая на год Y индексом зарплат 294.
// Цены года Y — в цены года Y0 (тот же сценарий жизни): «что было бы» не меряется инфляцией.
function deflate309(cc,Y,Y0){
 if(!Number.isFinite(Y0)||Y0===Y)return 1;
 const a=lvlH309(finaleH309,cc,'p',Y0)??(typeof idx294==='function'?idx294(cc,'p',Y0):1);
 const b=lvlH309(finaleH309,cc,'p',Y)??(typeof idx294==='function'?idx294(cc,'p',Y):1);
 return a>0&&b>0?a/b:1;
}
function payAt309(prof,cc,city,months,Y,Y0){
 const p=f309prof(prof);if(!p)return null;
 let w=0;try{w=typeof wage27524==='function'?wage27524(cc,city):(countries[cc]?.wage||0);}catch(e){w=0;}
 const base=(typeof baseRank27524!=='undefined'&&baseRank27524[p.id])||1,R=finale309Cfg.rankMul;
 const r=Math.max(base,rankOf309(months));
 const v=w*(p.salary??1)*R[r-1]/R[base-1]*idxAdj309(cc,'w',Y)*deflate309(cc,Y,Y0);
 return Number.isFinite(v)&&v>0?{v,title:p.title}:null;
}
function cityAt309(cc,city,Y){
 try{
  const e=typeof economyCity97==='function'&&city?economyCity97(cc,city):null;
  if(e)return {w:economyLocal97(e.wage,cc)*idxAdj309(cc,'w',Y),r:economyLocal97(e.rent,cc)*idxAdj309(cc,'h',Y)};
 }catch(e){}
 return null;
}
function progName309(pr,sp,u){
 let p=null;try{p=typeof prog16==='function'?prog16(pr):null;}catch(e){}
 const spId=sp||(p&&typeof specialty290==='function'?(()=>{try{return specialty290(p);}catch(e){return null;}})():null);
 const S2=spId&&typeof spec290==='function'?spec290(spId):null;
 let uni=u||'';
 if(!uni&&p)try{uni=typeof uni16==='function'?uni16(p)?.name||'':'';}catch(e){}
 if(!uni&&p)try{uni=typeof programName26==='function'?programName26(p):'';}catch(e){}
 return {p,sp:spId,spec:S2,title:uni,spName:S2?.n||''};
}
function grads309(spId){
 try{return typeof graduates290==='function'&&spId?graduates290(spId):[];}catch(e){return [];}
}
// Год и стаж «до пенсии» от развилки: конец работы по возрасту или смерть — что раньше.
function stint309(L,r){
 // Развилка уже после конца работы (учёба на пенсии) — год конца жизни, стаж с нуля.
 if(L.ageEnd<=r.t)return {months:0,Y:L.H.year,retire:false};
 const end=Math.min(L.now,L.ageEnd);
 return {months:end-r.t,Y:L.yearAt(end),retire:L.ageEnd<L.now};
}
function forkView309(L,r){
 const {H,male,cc}=L,T=finaleForkTexts309,Wf=finaleWhatIf309,A=r.alt||[],k=r.kind,pick=r.pick||{};
 // Развилки до 16 лет — не выбор героя.
 if((r.a??L.ageAt(r.t))<16)return null;
 const head=f309fill(T.head,{Y:r.y??L.yearAt(r.t),A:f309yrs(r.a??L.ageAt(r.t))});
 const sinceY=r.y??L.yearAt(r.t);
 const sal=(o,ccx)=>o&&Number.isFinite(o.sal)?f309money(o.loc??o.sal,o.loc?o.cc:(ccx||o.cc||r.ctx?.cc||cc)):'';
 const E=o=>o?.e?' · '+o.e:'';
 const v={head,pick:'',alt:[],what:'',label:finaleUi309.whatIf,who:null,r:!!r.r,money:false};
 const nameOf=id=>{const q=inW309(L,id);return q?.hero?q.hero.name:q?.name||L.byId.get(id)?.name||'';};
 const AP=Wf.approx;
 if(k==='job'||k==='nojob'){
  const best=A.find(a=>a&&!a.none&&(a.p||a.t));
  if(!best)return null;
  if(k==='job'){
   v.pick=f309fill(T.job.pick,{T:jobTitle309(pick.t||''),E:E(pick),S:sal(pick)});
   for(const a of A.slice(0,2))if(a)v.alt.push(a.stay?f309fill(T.job.stay,{T:jobTitle309(a.t||''),E:E(a)}):f309fill(T.job.alt,{T:jobTitle309(a.t||''),E:E(a),S:sal(a)}));
  }else v.pick=f309fill(T.nojob.pick,{T:jobTitle309(best.t||''),E:E(best),S:sal(best)});
  const mine=k==='job'?pick:(r.pick?.stay?r.pick:null);
  const ccA=best.cc||r.ctx?.cc||cc,cityA=best.city||r.ctx?.city||H.housing?.city;
  const ccM=mine?.cc||r.ctx?.cc||cc,cityM=mine?.city||r.ctx?.city||H.housing?.city;
  const {months,Y}=stint309(L,r);
  const Y0=sinceY;
  const a=payAt309(best.p,ccA,cityA,months,Y,Y0);if(!a)return null;
  const b=mine?.p?payAt309(mine.p,ccM,cityM,months,Y,Y0):null;
  v.money=true;
  if(b&&ccA===ccM&&b.title!==a.title){
   const d=Math.round(Math.abs(a.v/b.v-1)*100);
   if(d<3)v.what=f309fill(Wf.jobEq,{Y,Y0,P1:f309low(a.title),P2:f309low(b.title),S2:f309money(b.v,ccM),AP});
   else v.what=f309fill(Wf.jobNow,{Y,Y0,P1:f309low(a.title),P2:f309low(b.title),S2:f309money(b.v,ccM),AP,D:d,MORE:a.v>b.v?Wf.jobMore:Wf.jobLess,END:b.v>a.v?Wf.paid:Wf.notPaid}).trim();
  }else if(b&&ccA===ccM){
   if(!cityA||!cityM||cityA===cityM)return null;
   v.what=f309fill(Wf.jobSame,{Y,Y0,CA:cityA,S1:f309money(a.v,ccA),CB:cityM,S2:f309money(b.v,ccM),AP});
  }else v.what=f309fill(Wf.jobOne,{Y,Y0,P1:f309low(a.title),S1:f309money(a.v,ccA),C:f309in(ccA),AP});
  return v;
 }
 if(k==='nopromo'){
  const a=A[0];if(!a||!Number.isFinite(a.sal)||!(pick.sal>0))return null;
  v.pick=f309fill(T.nopromo.pick,{T:jobTitle309(a.t||''),S:sal(a)});
  v.alt.push(f309fill(T.nopromo.alt,{T:jobTitle309(pick.t||''),S:sal(pick)}));
  const d=Math.round((a.sal/pick.sal-1)*100);if(d<=0)return null;
  v.what=f309fill(Wf.nopromo,{D:d});
  return v;
 }
 if(k==='quit'){
  const a=A[0];if(!a?.p)return null;
  v.pick=f309fill(T.quit.pick,{T:jobTitle309(a.t||''),E:E(a)});
  const {months,Y,retire}=stint309(L,r),ccQ=r.ctx?.cc||cc;
  const p=payAt309(a.p,ccQ,r.ctx?.city||H.housing?.city,months,Y,sinceY);if(!p)return null;
  // «В K раза больше, чем тогда» — только реальный рост (сумма уже в ценах года развилки).
  const K=a.sal>0&&p.v/a.sal>=1.1?f309fill(Wf.quitK,{K:f309x(p.v/a.sal)}):'';
  v.what=f309fill(retire?Wf.quit:Wf.quitDead,{P1:f309low(p.title),S1:f309money(p.v,ccQ),Y,Y0:sinceY,AP,K});
  v.money=true;
  return v;
 }
 if(k==='move'||k==='moveCity'||k==='stay'){
  const stay=k==='stay',a=A[0]||{};
  const from=stay?{cc:pick.cc||r.ctx?.cc,city:r.ctx?.city}:{cc:a.cc||r.ctx?.cc,city:a.city||r.ctx?.city};
  const to=stay?{cc:a.cc,city:a.city}:{cc:pick.cc,city:pick.city};
  const abroad=from.cc&&to.cc&&from.cc!==to.cc;
  const place=o=>(o.city?o.city+(abroad?', '+f309cc(o.cc):''):f309cc(o.cc))||'';
  if(!place(from)||!place(to))return null;
  // Туда и обратно (вернулись в прежний город через 5 лет и раньше) — одна развилка.
  const back=!stay&&L.F.find(q=>(q.kind==='move'||q.kind==='moveCity')&&q.t>r.t&&q.t-r.t<=60&&q.pick?.city&&q.pick.city===from.city&&(q.alt?.[0]?.city||q.ctx?.city)===to.city);
  if(back){
   v.back=back.i;
   const n=Math.max(1,Math.round((back.t-r.t)/12));
   v.pick=f309fill(Wf.back,{TO:place(to),FROM:place(from),N:n===1?'год':f309yrs(n)});
  }else{
   v.pick=f309fill(stay?T.stay.pick:T.move.pick,{TO:place(to),FROM:place(from)});
   v.alt.push(f309fill(stay?T.stay.alt:T.move.alt,{TO:place(to),FROM:place(from)}));
  }
  const Y=H.year;
  const a1=cityAt309(from.cc,from.city,Y),a2=cityAt309(to.cc,to.city,Y);
  if(a1&&a2&&!abroad&&a1.w>0&&a2.w>0){
   // Доли, без номиналов: насколько выше зарплаты, сколько съедает аренда, сколько остаётся после неё.
   const pct=(x,y)=>{const d=Math.round((x/y-1)*100);return Math.abs(d)<3?Wf.citySame:f309fill(d>0?Wf.cityMore:Wf.cityLess,{D:Math.abs(d)});};
   const left1=a1.w-a1.r,left2=a2.w-a2.r;
   if(left1>0&&left2>0)v.what=f309fill(Wf.city,{C1:from.city,C2:to.city,WD:pct(a2.w,a1.w),R1:Math.round(a1.r/a1.w*100),R2:Math.round(a2.r/a2.w*100),BD:pct(left2,left1)});
  }else if(abroad){
   // Разные валюты: сравнение — что покупает средняя зарплата (зарплата / цены страны), одно число.
   /* 294.3: средняя зарплата и стандартная корзина страны в мере жизни H (её поправки уровня и K), без «корзины по
      уровню» nu — stdBuy2943 (fixes2943.js) */
   const buy=c0=>{if(typeof stdBuy2943==='function')return stdBuy2943(H,c0,Y);const C=countries?.[c0];return C&&C.wage>0&&C.cost>0?(C.wage*idxAdj309(c0,'w',Y))/(C.cost*idxAdj309(c0,'p',Y)):null;};
   const b1=buy(from.cc),b2=buy(to.cc);
   if(b1&&b2){
    const K=b2/b1;
    if(Math.abs(K-1)>=.1)v.what=f309fill(Wf.country,{Y,C2:f309in(to.cc),C1:f309in(from.cc),K:f309x(K>=1?K:1/K),MORE:K>=1?'больше':'меньше'});
   }
  }
  const other=stay?r.who?.[0]:null;
  if(other){
   const f=fate309(L,other,sinceY,{noWed:true});
   const p=L.byId.get(other);
   if(f&&f.text){const R=role309(L,p);v.what=(v.what?v.what+' ':'')+f309fill(Wf.person,{R:R?f309cap(R)+' — ':'',N:f.name,X:f.text});}
  }
  return v.what?v:null;
 }
 if(k==='study'||k==='nostudy'||k==='studyx'||k==='transfer'){
  const o=A[0]||null;
  const shown=k==='study'?pick:o;if(!shown)return null;
  const P=progName309(shown.pr,shown.sp,shown.u);
  const pName=[P.title,P.spName].filter(Boolean).join(' · ');
  if(!pName)return null;
  if(k==='study'){
   v.pick=f309fill(T.study.pick,{P:pName});
   if(o){
    const Q=progName309(o.pr,o.sp,o.u);
    if(o.pr===pick.pr&&Q.spName)v.alt.push(f309fill(T.study.same,{P:Q.spName}));
    else{const n=[Q.title,Q.spName].filter(Boolean).join(' · ');if(n)v.alt.push(f309fill(T.study.alt,{P:n}));}
   }
  }else if(k==='nostudy')v.pick=f309fill(T.nostudy.pick,{P:pName});
  else{
   let mo=o?.mo;if(!(mo>0))mo=P.p?.months;
   const G=mo>0?Math.min(100,Math.round((o?.prog??0)/mo*100)):null;
   if(G==null)return null;
   v.pick=f309fill(T[k].pick,{P:pName,G});
  }
  const target=k==='study'?o:shown;
  const Q=target?progName309(target.pr,target.sp,target.u):P;
  if(!Q.spec)return null;
  const g=grads309(Q.sp).slice(0,3);if(!g.length)return null;
  const names=f309list(g.map(p=>f309low(p.title)));
  if(k==='studyx'||k==='transfer'){v.what=f309fill(Wf.studyx,{SP:Q.spName,G:names});return v;}
  if(k==='study'&&!o){
   // Без отвергнутого варианта — что вышло: работали ли по этой специальности.
   const did=L.F.filter(q=>q.kind==='job'&&q.t>r.t).map(q=>q.pick?.p).find(pid=>g.some(x=>x.id===pid));
   v.what=f309fill(Wf.studyYou,{SP:Q.spName,G:names,YOU:did?f309fill(Wf.youDid,{P:f309low(f309prof(did)?.title||'')}):f309fill(Wf.youNot,{P:f309low(g[0].title)})});
   v.label=finaleUi309.outcome;
   return v;
  }
  const ccQ=Q.p?.country||target?.cc||cc,cityQ=Q.p?.city||target?.city||H.housing?.city;
  const {months,Y}=stint309(L,r);
  const pay=payAt309(g[0].id,ccQ,cityQ,months,Y,sinceY);
  if(!pay)return null;
  let CMP='';
  const own=L.career?.lastProf;
  if(own&&!g.some(x=>x.id===own)){
   const m=payAt309(own,ccQ,cityQ,months,Y,sinceY);
   if(m){const d=Math.round(Math.abs(pay.v/m.v-1)*100);CMP=d<3?f309fill(Wf.studyEq,{P:f309low(m.title)}):f309fill(Wf.studyCmp,{D:d,MORE:pay.v>m.v?'больше':'меньше',P:f309low(m.title)});}
  }
  v.what=f309fill(Wf.study,{SP:Q.spName,G:names,S:f309money(pay.v,ccQ),Y,Y0:sinceY,CMP});
  v.money=true;
  return v;
 }
 if(['pair','wed','cohabit','split','divorce','ini','nokids'].includes(k)){
  const id=r.who?.[0];if(!id)return null;
  const N=nameOf(id);if(!N)return null;
  const Pp=L.byId.get(id),pm=(inW309(L,id)?.gender||Pp?.gender)==='m';
  v.who=id;
  if(k==='ini'){
   const t=pick.no&&['pair','cohabit','marry'].includes(pick.no)?T.ini[pick.no]:null;
   if(!t)return null;
   v.pick=f309sex(f309fill(t,{N}),male,pm);
  }else if(k==='nokids')v.pick=f309fill(T.nokids.pick,{N,X:(r.ctx?.kids||0)>0?T.nokids.more:T.nokids.none});
  else v.pick=f309fill(T[k].pick,{N});
  if(['pair','wed','cohabit'].includes(k)){
   // Пара — строкой в «Людях»; развилкой — только если пара потом распалась.
   const later=L.F.find(q=>['split','divorce'].includes(q.kind)&&q.who?.[0]===id&&q.t>r.t);
   if(!later&&Pp?.role==='Партнер')return null;
   if(!later&&Pp?.role!=='Бывший партнер')return null;
   const startY=Number.isFinite(Pp?.partnerSince)?Pp.partnerSince:sinceY;
   const endY=later?L.yearAt(later.t):null;
   const mine=L.kids.filter(p=>(p.bio27?.parents||[]).includes(id));
   const bits=[];
   if(endY!=null&&endY-startY>=1)bits.push(f309yrs(endY-startY)+' вместе');
   if(mine.length)bits.push(mine.length===1?mine[0].name:f309kids(mine.length)+' — '+f309list(mine.map(p=>p.name)));
   if(!bits.length)return null;
   v.what=f309fill(Wf.ours,{X:f309list(bits)});
   return v;
  }
  if(k==='nokids'){
   const nk=Pp?.noKids27561;
   if(!nk||!['accepted','hurt'].includes(nk.ok))return null;
   v.what=f309sex(f309fill(nk.ok==='hurt'?Wf.noHurt:Wf.noOk,{N}),male,pm);
   v.label=finaleUi309.outcome;
   return v;
  }
  // Расстались, развелись, сказали «нет»: настоящая дальнейшая жизнь человека.
  const f=fate309(L,id,sinceY);
  if(!f||!f.text)return null;
  const R=role309(L,Pp);
  v.what=f309fill(Wf.person,{R:R&&k!=='ini'?f309cap(R)+' — ':'',N:f.name,X:f.text});
  return v;
 }
 if(k==='parent'){
  const via={ivf:'ЭКО',egg:'ЭКО с донорской яйцеклеткой',adoption:'усыновление',surrogacy:'суррогатное материнство',donor:'донорская программа',natural:'попытки зачатия',fertility:'лечение'}[pick.via]||'';
  if(!via)return null;
  // Цена — в деньгах героя на тот момент (задача 275.19 и ЭКО списывают в валюте страны героя, клиника может быть в другой).
  const pcc=r.ctx?.cc||cc;
  v.pick=f309fill(T.parent.pick,{V:via,C:Number.isFinite(pick.cost)&&pick.cost>0?', '+f309money(pick.cost,pcc):''});
  // Ребёнок этого пути: развилка «kid» в журнале через 0–30 месяцев (у усыновлённого — месяц, когда пришёл), иначе рождение.
  const kr=L.F.filter(q=>q.kind==='kid'&&q.t>=r.t&&q.t<=r.t+30).sort((a,b)=>a.t-b.t)[0];
  const kid=(kr&&L.byId.get(kr.who?.[0]))||L.kids.filter(p=>Number.isFinite(p.bio27?.born)&&p.bio27.born>=r.t&&p.bio27.born<=r.t+30).sort((a,b)=>a.bio27.born-b.bio27.born)[0];
  const kt=kr?kr.t:kid?.bio27?.born;
  v.label=finaleUi309.outcome;
  if(kid){
   const y=Math.max(1,Math.round((kt-r.t)/12));
   v.what=f309sex(f309fill(Wf.parentYes,{M:y===1?'год':f309yrs(y),N:kid.name}),male,kid.gender==='m');
  }else if(Number.isFinite(pick.cost)&&pick.cost>0&&L.now-r.t>30)v.what=f309fill(Wf.parentNo,{S:f309money(pick.cost,pcc)});
  else return null;
  return v;
 }
 if(k==='bz'||k==='bzx'){
  // Своё дело — одной строкой: в «Итогах», если оно там есть.
  if(L.shown?.has('business'))return null;
  const t=pick.t||A[0]?.t;if(!t)return null;
  v.pick=f309fill(T[k].pick,{T:String(t).replace(/^«|»$/g,'')});
  const b=[H.enterprise152,...(Array.isArray(H.otherEnterprises168)?H.otherEnterprises168:[])].find(b=>b&&b.title===t);
  v.label=finaleUi309.outcome;
  if(k==='bz'&&b&&Number.isFinite(b.opened159)){
   const y=((b.status==='active'?L.now:(b.last??L.now))-b.opened159)/12;
   v.what=f309fill(Wf.bz,{N:y>=1?f309yrs(Math.floor(y)):'меньше года',X:b.status==='active'?' и работает до сих пор':', потом закрылось'});
   return v;
  }
  if(k==='bzx'&&A[0]?.cash>0){v.what=f309fill(Wf.bzx,{S:f309money(A[0].cash,cc)});return v;}
  return null;
 }
 return null;
}
function forks309(L,list){
 const {H}=L;
 let top=[];
 try{
  if(typeof forkSummary306==='function')top=forkSummary306(list?{...H,forks306:{list}}:H,finale309Cfg.forks.pool);
 }catch(e){top=[];}
 const F=list||L.F,out=[],seen=new Set(),merged=new Set();
 for(const x of top){
  if(out.length>=finale309Cfg.forks.max)break;
  const r=F.find(q=>q.i===x.i);if(!r)continue;
  // Ребёнок — строкой в «Людях», путь к нему — развилкой «parent».
  if(r.kind==='kid'||r.kind==='promo'||merged.has(r.i))continue;
  let v=null;try{v=forkView309(L,r);}catch(e){v=null;}
  if(!v||!v.pick||!v.what)continue;
  if(v.back){merged.add(v.back);const j=out.findIndex(o=>o.i===v.back);if(j>=0)out.splice(j,1);}
  const key=v.who?'who:'+v.who:r.k;
  if(seen.has(key))continue;seen.add(key);
  out.push({...v,i:r.i,t:r.t,kind:r.kind,k:r.k,score:x.score});
 }
 return out.sort((a,b)=>a.t-b.t);
}

// ---------- Люди, чьи жизни вы задели ----------
function people309(L){
 const {H,F}=L,P=finalePeopleTexts309,cc=L.cc,cost=countries?.[cc]?.cost||0,cand=new Map();
 const add=(id,score,text,fate)=>{
  if(!id||id==='player')return;
  const p=L.byId.get(id);if(!p)return;
  const c=cand.get(id)||{id,score:0,parts:[],p,fate:null};
  c.score+=score;if(text&&!c.parts.includes(text))c.parts.push(text);
  if(fate)c.fate=fate;
  cand.set(id,c);
 };
 // Дети: кого вырастили (их дети — ваши внуки — уже в строке судьбы).
 for(const k of L.kids){
  const f=fate309(L,k.id,null,{noWed:true});
  add(k.id,5,'',f?.text||'');
 }
 // Партнёр до конца: годы — от начала пары.
 const P1=partner309(L.people.filter(p=>p?.role==='Партнер'))/* 275.80 */;
 if(P1&&Number.isFinite(P1.partnerSince)){
  const end=P1.alive?H.year:(P1.died54?.year??H.year),y=end-P1.partnerSince;
  if(y>=1)add(P1.id,4+y/10,f309fill(P1.alive?P.partnerEnd:P.partner,{Y:f309yrs(y)}));
 }
 // Деньги: что вы платили за других (журнал family17).
 const sums=new Map();
 for(const e of H.family17?.ledger||[]){
  const mine=(e?.parts||[]).filter(a=>a.payer==='player').reduce((a,b)=>a+(b.amount||0),0);
  if(!(mine>0))continue;
  for(const id of e.participants||[])if(id!=='player')sums.set(id,(sums.get(id)||0)+mine/Math.max(1,(e.participants||[]).filter(q=>q!=='player').length));
 }
 for(const [id,v] of sums)if(cost>0&&v>=cost/12)add(id,2+Math.min(3,v/cost),f309fill(P.money,{S:f309money(v,cc)}));
 // Уход за родными — только родня, по человеку один раз.
 for(const p of elderPeople309(L))add(p.id,1.5,P.elder);
 // Наследство (у ребёнка — нет).
 const est=(H.estates58?.cases||[]).find(c=>c?.person==='player');
 if(!L.child)for(const h of est?.heirs||[])if(h.cash>0&&!['community','state'].includes(h.person))add(h.person,2+Math.min(3,cost>0?h.cash/cost/3:1),f309fill(P.heir,{S:f309money(h.cash,est.country||cc)}));
 // Дом родителей: родитель, у которого жили до 30+ (съезд, переезд из дома родителей, хозяин при «живёте у родителей»).
 const PP=L.parents||parents309(L);
 if(!L.child&&Number.isFinite(PP.age)&&PP.age>=30){
  const host=parentHost309(L,PP);
  if(host)add(host.id,2+PP.age/30,PP.all?P.parentAll:f309fill(P.parentHome,{A:f309gen(PP.age)}));
 }
 // Друзья, что были рядом до конца (живые, близость).
 const fr=L.people.filter(p=>p?.role==='Друг'&&p.alive).sort((a,b)=>(b.bond||0)-(a.bond||0)).slice(0,2);
 for(const p of fr)if((p.bond||0)>=55)add(p.id,1+(p.bond||0)/50,P.friend);
 const out=[...cand.values()].filter(c=>c.parts.length||c.fate).sort((a,b)=>b.score-a.score).slice(0,finale309Cfg.people.max);
 return out.map(c=>{
  const pm=c.p.gender==='m';
  const text=f309sex([c.fate,...c.parts].filter(Boolean).join('; '),L.male,pm);
  return {id:c.id,name:c.p.name,role:f309cap(role309(L,c.p)),text};
 });
}

// ---------- Целиком ----------
// Чистая сборка экрана финала. H — завершённая жизнь (по умолчанию открытая), W — мир для судеб людей.
function finaleData309(H,W){
 H=H||(typeof s!=='undefined'?s:null);
 if(!H||!H.dead)return null;
 W=W||world309(H);
 const keepH=finaleH309;finaleH309=H;
 try{return finaleBuild309(H,W);}finally{finaleH309=keepH;}
}
function finaleBuild309(H,W){
 const L=life309(H,W);
 const all=facts309(L),titles=titles309(L,all),facts=pickFacts309(all,titles);
 L.shown=new Set([...facts.map(f=>f.k),...titles.map(t=>t.k)]);
 const forks=forks309(L);
 const people=people309(L);
 const ccs=[...new Set([...(L.x.residenceHistory||[]).map(r=>r?.country),H.country].filter(Boolean))];
 return {
  name:(H.name+' '+(H.surname||'')).trim(),born:L.born,died:H.year,age:H.age,male:L.male,cc:H.country,
  countries:ccs.map(f309cc),cause:H.deathCause2758||'',ending:H.ending||'',
  titles,facts,forks,people,all,restored:!!H.forks306?.rebuilt306,continued:!!(W&&W!==H)
 };
}
function finaleKey309(H){
 return [H.saveId,H.clock?.ticks,H.log?.length,H.people?.length,H.continued274?.saveId||''].join('|');
}
function finaleMemoData309(H){
 const key=finaleKey309(H);
 if(finaleMemo309?.key===key&&finaleMemo309.H===H)return finaleMemo309.data;
 let data=null;try{data=finaleData309(H);}catch(e){console.error(e);data=null;}
 finaleMemo309={key,H,data};
 return data;
}
function personLine309(p){return (p.role?p.role+' — ':'')+p.name+': '+p.text;}
// Текстом — для стенда, теста и документа для владелицы.
function finaleText309(H,W){
 const d=H&&W?finaleData309(H,W):finaleMemoData309(H||s);
 if(!d)return '';
 const out=[d.name+' · '+d.born+'–'+d.died+' · '+f309yrs(d.age)+' · '+d.countries.join(', ')];
 if(d.cause)out.push(finaleUi309.cause+': '+d.cause+'.');
 if(d.titles.length)out.push('Титулы: '+d.titles.map(t=>'«'+t.text+'»').join(', '));
 out.push(finaleUi309.facts+':');for(const f of d.facts)out.push(' — '+f.text);
 if(d.forks.length){out.push(finaleUi309.forks+':');for(const f of d.forks){out.push(' • '+f.head+'. '+f.pick+(f.alt.length?' '+f.alt.join(' '):''));out.push('   '+f.label+': '+f.what);}}
 if(d.people.length){out.push(finalePeopleTexts309.head+':');for(const p of d.people)out.push(' — '+personLine309(p));}
 return out.join('\n');
}

// ---------- Экран ----------
function finaleHTML309(d,opt={}){
 if(!d)return '';
 const U=finaleUi309,e=f309esc;
 const facts=d.facts.length?'<ul class="finale309-facts">'+d.facts.map(f=>'<li>'+e(f.text)+'</li>').join('')+'</ul>':'<p>'+e(U.nothing)+'</p>';
 const titles=d.titles.length?'<div class="finale309-titles" aria-label="'+e(U.titles)+'">'+d.titles.map(t=>'<span>'+e(t.text)+'</span>').join('')+'</div>':'';
 const forks=d.forks.length?'<h3>'+e(U.forks)+'</h3>'+d.forks.map(f=>'<div class="finale309-fork"><div class="eyebrow">'+e(f.head)+(f.r?' · '+e(U.restored):'')+'</div>'+
  '<p>'+e(f.pick)+'</p>'+
  (f.alt.length?'<p class="finale309-alt">'+e(f.alt.join(' '))+'</p>':'')+
  '<p class="finale309-what"><b>'+e(f.label)+'.</b> '+e(f.what)+'</p></div>').join(''):'';
 const people=d.people.length?'<h3>'+e(finalePeopleTexts309.head)+'</h3><ul class="finale309-people">'+d.people.map(p=>'<li>'+(p.role?e(p.role)+' — ':'')+'<b>'+e(p.name)+'</b>: '+e(p.text)+'</li>').join('')+'</ul>':'';
 const note=d.forks.some(f=>f.money)?'<p class="finale309-note">'+e(U.approx)+'</p>':'';
 const btn=opt.noCard?'':'<button class="finale309-card" onclick="finaleCard309()">'+e(U.card)+'</button>';
 return '<section class="finale309" aria-label="'+e(U.open)+'">'+titles+'<h3>'+e(U.facts)+'</h3>'+facts+forks+people+note+btn+'</section>';
}
function style309(){
 if(typeof document==='undefined'||document.getElementById('finale309-style'))return;
 const st=document.createElement('style');st.id='finale309-style';
 st.textContent=`.finale309{margin:14px 0 18px;min-width:0;overflow-wrap:anywhere}
.finale309 h3{margin:20px 0 8px;font-size:18px}
.finale309 p,.finale309 li{font-size:15px;line-height:1.5}
.finale309 p{margin:4px 0}
.finale309-titles{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}
.finale309-titles span{display:inline-block;padding:4px 10px;border:1px solid rgba(127,127,127,.55);border-radius:999px;font-size:14px;line-height:1.35;background:rgba(127,127,127,.15)}
.finale309-facts,.finale309-people{margin:0;padding-left:20px}
.finale309-facts li,.finale309-people li{margin:5px 0}
.finale309-fork{margin:10px 0;padding:10px 12px;border:1px solid rgba(127,127,127,.5);border-radius:8px}
.finale309-fork .eyebrow{color:inherit;opacity:.75}
.finale309-alt{opacity:.75}
.finale309 .finale309-note{font-size:12px;opacity:.7;margin:10px 0}
.finale309-card{margin:8px 8px 0 0}
.life-card21 .life-finale309{grid-column:1/-1;border:0;border-top:1px solid var(--line);border-radius:0;margin:0;padding:9px 16px;background:transparent;font-size:13px;line-height:1.4;text-align:left;width:100%}
.life-card21 .life-finale309:hover{background:var(--hover)}
#modal .finale309{max-width:100%}`;
 document.head.append(st);
}

// Блок «Завершённая жизнь»: итоги перед кнопками «Продолжить за близкого →» / «Другая жизнь →».
if(typeof story==='function'){
 finaleBase309.story=story;
 story=function(...args){
  const html=finaleBase309.story.apply(this,args);
  try{
   if(!s?.dead||html.includes('class="finale309"'))return html;
   const i=html.indexOf('<div class="end">');if(i<0)return html;
   const j=html.indexOf('<button',i);if(j<0)return html;
   const d=finaleMemoData309(s);if(!d)return html;
   style309();
   return html.slice(0,j)+finaleHTML309(d)+html.slice(j);
  }catch(e){console.error(e);return html;}
 };
}
// У окон итогов и карточки нет «Момента выбора».
function noEyebrow309(){try{document.querySelector('#modal > .eyebrow')?.remove();}catch(e){}}

// ---------- Карточка-картинка ----------
// Самая весомая развилка, у которой есть «Отказались»; иначе самая весомая.
function cardFork309(d){
 const L=[...d.forks].sort((a,b)=>(b.score||0)-(a.score||0));
 return L.find(f=>f.alt.length)||L[0]||null;
}
function finaleCanvas309(d){
 const C=finale309Cfg.card,cv=document.createElement('canvas');cv.width=C.w;cv.height=C.h;
 const g=cv.getContext('2d');if(!g)return null;
 const pad=84,W=C.w-pad*2,bottom=C.h-pad;
 g.fillStyle='#f6f1e7';g.fillRect(0,0,C.w,C.h);
 g.strokeStyle='#2b2620';g.lineWidth=3;g.strokeRect(36,36,C.w-72,C.h-72);
 const font=(w,sz)=>w+' '+sz+'px Georgia, "Times New Roman", serif';
 // Причина — снизу, переносом; место под неё считается заранее.
 const causeLines=d.cause?lines309(g,finaleUi309.cause+': '+d.cause,font('normal',24),W,3):[];
 const limit=bottom-causeLines.length*32-(causeLines.length?16:0);
 let y=pad+12;
 // y — верх строки (базовая линия на y+sz); строки не ниже limit; не влезло — последняя строка с «…».
 const wrap=(text,sz,w='normal',color='#2b2620',gap=1.32,max=99)=>{
  if(y+sz>limit)return false;
  const room=Math.floor((limit-y-sz)/(sz*gap))+1;
  const all=lines309(g,text,font(w,sz),W,99),ls=lines309(g,text,font(w,sz),W,Math.min(max,room));
  g.font=font(w,sz);g.fillStyle=color;
  for(const l of ls){g.fillText(l,pad,y+sz);y+=sz*gap;}
  return ls.length===all.length&&!ls.some(l=>l.endsWith('…'));
 };
 wrap(finaleUi309.brand.toUpperCase(),26,'normal','#7a6f62');y+=18;
 wrap(d.name,64,'bold');y+=12;
 wrap(d.born+' — '+d.died+' · '+f309yrs(d.age),34,'normal','#4a4238');
 if(d.countries.length)wrap(d.countries.join(' · '),30,'normal','#4a4238');
 y+=20;
 if(d.titles[0]){wrap('«'+d.titles[0].text+'»',44,'italic','#7b3b20');y+=12;}
 if(y<limit){g.fillStyle='#c9bba5';g.fillRect(pad,y,W,2);y+=28;}
 for(const f of d.facts.slice(0,C.facts)){if(!wrap('— '+f.text,32,'normal','#2b2620',1.3,2))break;y+=10;}
 const fk=cardFork309(d);
 if(fk&&y+90<limit){
  y+=16;g.fillStyle='#c9bba5';g.fillRect(pad,y,W,2);y+=26;
  wrap(finaleUi309.cardFork.toUpperCase()+' · '+fk.head,24,'normal','#7a6f62');y+=4;
  wrap(fk.pick,30,'normal','#2b2620',1.3,2);
  if(fk.alt[0])wrap(fk.alt[0],28,'normal','#4a4238',1.3,2);
  wrap(fk.label+': '+fk.what,28,'italic','#4a4238',1.3,4);
 }
 if(causeLines.length){
  g.font=font('normal',24);g.fillStyle='#7a6f62';
  let cy=bottom-(causeLines.length-1)*32;
  for(const l of causeLines){g.fillText(l,pad,cy);cy+=32;}
 }
 return cv;
}
// Строки текста по ширине: слова делятся только по обычным пробелам (неразрывный — «100 €» — не рвётся); обрезка — «…».
function lines309(g,text,font,W,max){
 g.font=font;
 const words=String(text).split(/ +/),out=[];let line='';
 for(const word of words){
  const t=line?line+' '+word:word;
  if(g.measureText(t).width>W&&line){out.push(line);line=word;}else line=t;
 }
 if(line)out.push(line);
 if(out.length>max){const cut=out.slice(0,max);cut[max-1]=ell309(g,cut[max-1]+'…',W);return cut;}
 return out;
}
function ell309(g,t,W){
 while(t.length>2&&g.measureText(t).width>W)t=t.slice(0,-2).replace(/\s+$/,'')+'…';
 return t;
}
function finaleCard309(){
 const d=finaleMemoData309(s);if(!d)return;
 let cv=null;try{cv=finaleCanvas309(d);}catch(e){console.error(e);}
 if(!cv){toast?.('Не получилось нарисовать картинку.');return;}
 cv.toBlob(blob=>{
  if(!blob){toast?.('Не получилось нарисовать картинку.');return;}
  const name='life-'+String(d.name).replace(/\s+/g,'-')+'-'+d.died+'.png';
  let file=null;try{file=new File([blob],name,{type:'image/png'});}catch(e){}
  const canShare=!!(file&&navigator.share&&navigator.canShare?.({files:[file]}));
  const url=URL.createObjectURL(blob);
  window.__finaleCard309={blob,name,url,size:blob.size};
  const U=finaleUi309;
  show(U.cardTitle,U.cardText,[
   ...(canShare?[{label:U.share,fn:()=>{navigator.share({files:[file],title:d.name}).catch(()=>{});}}]:[]),
   {label:U.download,fn:()=>{const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();}},
   {label:U.openTab,fn:()=>{const w=window.open(url,'_blank');if(!w)location.assign(url);}},
   {label:U.close,fn:()=>{}}]);
  noEyebrow309();
  try{
   const m=document.getElementById('modal'),p=m?.querySelector(':scope > p');
   if(p&&!m.querySelector('.finale309-img'))p.insertAdjacentHTML('afterend','<img class="finale309-img" alt="'+f309esc(d.name)+'" src="'+url+'" style="display:block;width:100%;max-width:360px;height:auto;margin:8px 0;border:1px solid var(--line);border-radius:6px">');
  }catch(e){}
 },'image/png');
}

// ---------- Открыть итоги: «Персонажи» и продолжение ----------
function finaleScroll309(){
 try{
  const el=document.querySelector('#app .finale309');
  if(el)el.scrollIntoView({block:'start'});
 }catch(e){}
}
function finaleOpen309(id){
 try{if(typeof closeModal==='function'&&$('#modal')?.open)closeModal();}catch(e){}
 if(!s||s.saveId!==id){if(typeof loadCharacter==='function')loadCharacter(id);}
 if(!s?.dead)return;
 try{if(typeof panelSelect==='function'&&typeof mobile270==='function'&&mobile270())panelSelect('center');}catch(e){}
 if(typeof setTab==='function')setTab('story');else render();
 setTimeout(finaleScroll309,0);
}
// «Персонажи»: жизни, которые прочитал сам список (перехват readLife на время вызова), — без второго чтения всех жизней.
if(typeof openLives==='function'){
 finaleBase309.openLives=openLives;
 openLives=function(...args){
  const seen=[],readLifeBase=typeof readLife==='function'?readLife:null;
  if(readLifeBase)readLife=function(id,...rest){const life=readLifeBase.call(this,id,...rest);if(life&&!seen.some(x=>x.id===id))seen.push({id,life});return life;};
  let r;
  try{r=finaleBase309.openLives.apply(this,args);}
  finally{if(readLifeBase)readLife=readLifeBase;}
  try{livesDecorate309(seen);}catch(e){console.error(e);}
  return r;
 };
}
function livesDecorate309(seen){
 const dialog=document.getElementById('modal');
 if(!dialog?.open||dialog.querySelector('.life-finale309'))return;
 const cards=[...dialog.querySelectorAll('.life-card21')];if(!cards.length)return;
 const lives=[...(seen||[])].sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));
 if(lives.length!==cards.length)return;
 style309();
 cards.forEach((card,i)=>{
  const {id,life}=lives[i];
  if(!life.dead)return;
  const b='<button class="life-finale309" onclick="finaleOpen309(\''+f309esc(id)+'\')" aria-label="'+f309esc(finaleUi309.open+': '+life.name+' '+(life.surname||''))+'">'+f309esc(finaleUi309.open)+' →</button>';
  card.insertAdjacentHTML('beforeend',b);
 });
}
// Продолжение 274: у записи «История семьи продолжается» — итоги прежнего героя (его сохранение, судьбы — по этой жизни).
function finaleDead309(){
 const from=s?.continuedFrom274;if(!from)return;
 let H=null;try{H=from.saveId&&typeof readLife==='function'?readLife(from.saveId):null;}catch(e){H=null;}
 let d=null;
 if(H&&H.dead){try{d=finaleData309(H,s);}catch(e){console.error(e);}}
 else d=deadOnly309(from);
 if(!d){toast?.('Итоги прежней жизни не сохранились.');return;}
 style309();
 show(finaleUi309.open+' · '+d.name,(d.born?d.born+' — ':'')+d.died+' · '+f309yrs(d.age)+(d.cause?'. '+finaleUi309.cause+': '+d.cause+'.':''),[{label:finaleUi309.close,fn:()=>{}}]);
 noEyebrow309();
 try{
  const m=document.getElementById('modal'),p=m?.querySelector(':scope > p');
  if(p)p.insertAdjacentHTML('afterend',finaleHTML309(d,{noCard:true}));
 }catch(e){console.error(e);}
}
// Сохранения прежней жизни нет (удалили): развилки — из журнала у умершего (p.forks306), мир — эта жизнь.
function deadOnly309(from){
 const p=(s.people||[]).find(q=>q?.id===from.id);if(!p)return null;
 const sw=x=>x==='player'?'player~309':x===p.id?'player':x;
 const list=JSON.parse(JSON.stringify(p.forks306?.list||[]));
 for(const r of list){if(r.who)r.who=r.who.map(sw);if(r.ctx?.pair)r.ctx.pair=sw(r.ctx.pair);}
 const year=from.year??p.died274?.year??p.died54?.year??s.year;
 const ticks=(s.clock?.ticks??0)-((s.year??year)-year)*12;
 const H={...s,name:p.name||from.name||'',surname:'',gender:p.gender,age:from.age??p.died274?.age??p.died54?.age??p.age,year,country:p.country||s.country,
  dead:true,deathCause2758:p.deathCause143||from.cause||'',clock:{ticks},people:(s.people||[]).filter(q=>q!==p),forks306:{list},path16:{},pets:[],events54:null,travel52:null,
  estates58:null,family17:null,housing:{city:p.city18||null,mode:null},job:null,pension283:null,concerts292:null,films269:null,enterprise152:null,otherEnterprises168:null,
  birthYear:p.birthYear,continued274:null};
 // Дети и родня умершего в этом мире — по его id; продолжатель — отдельный человек.
 H.people=H.people.map(q=>Array.isArray(q?.bio27?.parents)?{...q,bio27:{...q.bio27,parents:q.bio27.parents.map(sw)}}:q);
 H.people.push({id:'player~309',name:s.name+' '+(s.surname||''),gender:s.gender,alive:!s.dead,age:s.age,city18:s.housing?.city,country:s.country,occupation:s.job?.title||null,
  role:p.role==='Мать'||p.role==='Отец'?'Ребенок':'',bio27:{parents:['Мать','Отец'].includes(p.role)?['player']:[]},birthYear:s.birthYear});
 try{return finaleData309(H,H);}catch(e){console.error(e);return null;}
}
if(typeof eventButtons23==='function'){
 finaleBase309.eventButtons23=eventButtons23;
 eventButtons23=function(e,...rest){
  const html=finaleBase309.eventButtons23.call(this,e,...rest);
  try{
   if(e?.continued274&&s?.continuedFrom274&&!s.dead)
    return html+'<div class="btns"><button onclick="finaleDead309()">'+f309esc(finaleUi309.open+' · '+(s.continuedFrom274.name||''))+'</button></div>';
  }catch(err){}
  return html;
 };
}
// Открытие другой жизни — мир продолжения перечитывается.
if(typeof loadCharacter==='function'){
 finaleBase309.loadCharacter=loadCharacter;
 loadCharacter=function(...args){finaleWorlds309.clear();finaleMemo309=null;return finaleBase309.loadCharacter.apply(this,args);};
}
// 275.80: партнёр жизни — сначала живой, потом с самым поздним началом пары (при втором браке умерший первый супруг не заслоняет нынешнего).
function partner309(list){return (list||[]).filter(Boolean).sort((a,b)=>(b.alive!==false)-(a.alive!==false)||(Number(b.partnerSince)||0)-(Number(a.partnerSince)||0))[0]||null;}
