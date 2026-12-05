// 309 «Финал: побочные эффекты» (просьба владелицы №108, docs/ROADMAP.md п. 5). После смерти героя в блоке «Завершённая
// жизнь» — итоги: причина (2758, она уже есть), 1–3 титула, 3–7 самых необычных фактов жизни (относительно страны и
// эпохи), 1–5 развилок из журнала 306 с честным «что было бы» на числах игры, люди, чьи жизни вы задели, и карточка-
// картинка для тех, кому хочется рассказать. Тот же экран — из «Персонажей» (кнопка «Итоги» у завершённой жизни) и, в
// продолжении 274, — у записи «История семьи продолжается» (итоги прежнего героя: его сохранение и мир новой жизни).
//
// Всё — чистое чтение сохранения: отрисовка ничего не пишет в s, случайные числа игры не тратятся (формулировки — свой хеш
// по зерну жизни f309h), в сохранение ничего не добавляется. Ничего не придумывается: где честно сказать нечего, развилки
// нет. Числа «что было бы» — те же формулы игры: зарплата города (vacancyWage97 через wage27524) × множитель профессии ×
// ступень (band27524.rank), зарплаты и аренда городов economy97 (с индексом 294 года, который сейчас идёт в игре).
// Судьбы людей — из мира: свадьба (lifeEvents54), дети (bio27), город и страна, занятие, died54. Если жизнь продолжили за
// близкого, судьбы берутся из сохранения продолжения (там мир жил дальше), id переводятся как в transformLife274.
//
// Данные и тексты — finale309-data.js. Подключение — перед forks306.js (forkSummary306 зовётся при отрисовке).
const finaleBase309={};
let finaleMemo309=null;
const finaleWorlds309=new Map();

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
 return v.toLocaleString('ru-RU')+'\u00a0'+(countries?.[cc]?.currency||'');
}
function f309cc(cc){return (typeof where27519!=='undefined'&&where27519[cc]?.[0])||countries?.[cc]?.name||cc||'';}
function f309in(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+f309cc(cc);}catch(e){return 'в '+f309cc(cc);}}
function f309list(a){a=a.filter(Boolean);return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' и '+a[a.length-1];}
function f309gen(n){return n+' '+(n%10===1&&n%100!==11?'года':'лет');}
function f309dat(n){return n+' '+(n%10===1&&n%100!==11?'году':'годам');}
function f309kids(n){const w=finaleWords309.kidsN;return n>=1&&n<=w.length?w[n-1]:n+' детей';}
function f309prof(id){try{return typeof profession16==='function'?profession16(id):null;}catch(e){return null;}}
function f309low(t){t=String(t||'');return /^.[А-ЯЁA-Z]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1);}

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

// ---------- Работа ----------
function career309(L){
 const {H,x,F,now}=L,emp=(x.experience?.employment||[]).filter(e=>e&&e.reason!=='promotion'&&e.type!=='promotion');
 const jobsF=F.filter(r=>r.kind==='job');
 const n=Math.max(jobsF.length,emp.length+(H.job?1:0));
 const profs=new Set();
 for(const r of jobsF)if(r.pick?.p)profs.add(r.pick.p);
 for(const e of emp)if(e.profession)profs.add(e.profession);
 if(H.job?.professionId)profs.add(H.job.professionId);
 // Самая долгая работа: стаж из сохранения (tenure, months) или от развилки до следующей работы, ухода, пенсии.
 const ret=H.pension283?.ret?.tick;
 const ends=[...F.filter(r=>['job','quit'].includes(r.kind)).map(r=>r.t),...emp.map(e=>e.end).filter(Number.isFinite)].sort((a,b)=>a-b);
 let best=null;
 const put=(m,name,title)=>{if(m>0&&name&&(!best||m>best.m))best={m,name,title:!!title};};
 if(H.job&&Number.isFinite(H.job.tenure))put(H.job.tenure*12,H.job.employer||jobTitle309(H.job.title),!H.job.employer);
 for(const e of emp)if(e.months>0)put(e.months,jobTitle309(e.title),1);
 for(const r of jobsF){
  if(r.r)continue;
  let end=ends.find(t=>t>r.t);
  if(end==null&&Number.isFinite(ret)&&ret>r.t)end=ret;
  if(end==null&&H.job&&(H.job.title===r.pick?.t||H.job.employer===r.pick?.e))end=now;
  if(end!=null)put(end-r.t,r.pick?.e||jobTitle309(r.pick?.t),!r.pick?.e);
 }
 return {n,profs:[...profs],best};
}

// ---------- Факты ----------
// Каждый факт: {k, v (для титулов), score, text}. score ≥ finale309Cfg.facts.cut — необычный.
function facts309(L){
 const {H,cc,male,x,F}=L,N=finaleNorm309[cc]||{},Q=finaleFacts309,T=finaleFactTexts309,out=[];
 const add=(k,v,score,vars,variant)=>{
  if(!Number.isFinite(score))return;
  const list=T[k];if(!list?.length)return;
  const t=variant!=null?list[Math.min(variant,list.length-1)]:f309pick(H,list,'fact|'+k);
  out.push({k,v,score:Math.round(score*100)/100,text:f309sex(f309fill(t,{C:f309in(cc),...vars}),male,male).replace(/^./,c=>c.toUpperCase())});
 };
 const age=H.age??0;
 // Работа.
 const C=career309(L);
 if(C.n>=1&&N.jobs){
  const r=C.n/N.jobs;
  if(r>=Q.jobs.min)add('jobs',C.n,1+(r-Q.jobs.min)*1.2+.5,{N:f309n(C.n,finaleWords309.jobs),M:N.jobs},r>=1.8&&r<=2.3?0:1);
 }
 if(C.best){
  const y=Math.floor(C.best.m/12);
  if(y>=Q.tenure.min){
   if(C.best.title)out.push({k:'tenure',v:y,score:Math.round((1+(y-Q.tenure.min)/6)*100)/100,text:f309fill(finaleFactTexts309.tenureT[0],{N:f309yrs(y),X:C.best.name}).replace(/^./,c=>c.toUpperCase())});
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
 // Партнёры.
 const wedIds=new Set(F.filter(r=>r.kind==='wed').map(r=>r.who?.[0]).filter(Boolean));
 for(const p of L.people)if(p&&(p.role==='Партнер'||p.role==='Бывший партнер')&&p.married)wedIds.add(p.id);
 if(wedIds.size>=Q.marriages.min)add('marriages',wedIds.size,1.1*(wedIds.size-1)+.3,{N:wedIds.size},wedIds.size<=4?f309h(H,'mar')<.5?0:1:0);
 const P=L.people.find(p=>p?.role==='Партнер'&&Number.isFinite(p.partnerSince));
 if(P){
  const end=P.alive?H.year:(P.died54?.year??H.year),y=end-P.partnerSince;
  if(y>=Q.longPair.min){add('longPair',y,1+(y-Q.longPair.min)/8,{N:f309yrs(y),X:P.name});if(out.at(-1)?.k==='longPair')out.at(-1).wed=P.married?1:0;}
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
  add('street',n,1.2+(n-Q.street.min)*.5,{X,N:n});
  out[out.length-1].cat=k==='cat'?1:0;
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
 // Деньги и наследство.
 const est=(H.estates58?.cases||[]).find(c=>c?.person==='player');
 const cost=countries?.[cc]?.cost||0;
 if(est&&est.heirs?.length&&est.heirs.every(h=>['community','state'].includes(h.person))&&est.distributable>cost*.5)
  add('heirsState',1,1.4,{X:f309money(est.distributable,est.country||cc)});
 else if(est&&cost>0){
  const yrs=(est.distributable??est.openingCash??0)/cost;
  if(yrs>=Q.legacy.years)add('legacy',Math.floor(yrs),.8+(yrs-Q.legacy.years)/10,{N:f309yrs(Math.floor(yrs)),X:f309money(est.distributable??est.openingCash,est.country||cc)});
 }
 // Долголетие, дом родителей, пенсия.
 const life=N.life?.[male?0:1];
 if(life&&age-life>=Q.longevity.plus)add('longevity',age,1+(age-life-Q.longevity.plus)/6,{N:f309yrs(age),M:f309yrs(Math.round(age-life))});
 const pc=typeof parents303Country!=='undefined'?parents303Country[cc]:null,leave=pc?.[male?'m':'f'];
 let home=-1;
 for(const r of F)if(r.ctx?.home==='parents'&&r.a>home)home=r.a;
 const occ=H.housing?.occupant&&L.byId.get(H.housing.occupant);
 if(H.housing?.mode==='parents'&&occ?.alive&&age>home)home=age;
 if(Number.isFinite(leave)&&home-leave>=Q.parents.plus)add('parents',home,1+(home-leave-Q.parents.plus)/6,{N:f309gen(home),M:f309dat(Math.round(leave))});
 const rt=H.pension283?.ret?.tick;
 if(Number.isFinite(rt)){const y=Math.floor((L.now-rt)/12);if(y>=Q.retired.min)add('retired',y,.7+(y-Q.retired.min)/8,{N:f309yrs(y)});}
 const elder=F.filter(elderMine309).length;
 if(elder>=Q.elder.min)add('elder',elder,.6+(elder-Q.elder.min)*.2,{N:f309n(elder,['раз','раза','раз'])});
 // Простые факты — добор, когда необычного меньше трёх (score ниже cut, показываются только добором).
 if(life&&!out.some(f=>f.k==='longevity'))add('lived',age,.3,{N:f309yrs(age),M:f309yrs(Math.round(life))});
 if(kidsN&&!out.some(f=>f.k==='kids'))add('kidsPlain',kidsN,.25,{N:f309kids(kidsN),X:f309list(L.kids.slice(0,4).map(p=>p.name))});
 if(C.n>=1&&!out.some(f=>f.k==='jobs'))add('jobsPlain',C.n,.2,{N:f309n(C.n,finaleWords309.jobs)},C.n===1?1:0);
 return out.sort((a,b)=>b.score-a.score||a.k.localeCompare(b.k));
}
// Уход за родными, где помогали вы: сами или за свои деньги (не «сам платит» и не «родня договорилась»).
function elderMine309(r){return r?.kind==='elder'&&(['self','servicePlayer'].includes(r.pick?.care)||r.pick?.rule==='pay');}
function pickFacts309(all){
 const C=finale309Cfg.facts,hi=all.filter(f=>f.score>=C.cut);
 const out=hi.slice(0,C.max);
 for(const f of all)if(out.length<C.min&&!out.includes(f))out.push(f);
 return out;
}
function titles309(L,facts){
 const by=new Map(facts.map(f=>[f.k,f])),out=[],seen=new Set(),used=new Set();
 for(const T of finaleTitles309){
  if(out.length>=finale309Cfg.titles)break;
  const f=by.get(T.f);if(!f||seen.has(T.t)||used.has(T.f))continue;
  if(T.f==='longevity'){if(f.v<T.min)continue;}
  else if(T.f==='parents'){if(f.v<T.min)continue;}
  else if(f.v<T.min)continue;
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
function fate309(L,id,since,opt={}){
 const q=inW309(L,id);if(!q)return null;
 if(q.hero){
  const W=q.hero;
  const bits=[];
  if(W.job?.title)bits.push(f309low(jobTitle309(W.job.title)));
  const city=W.housing?.city;
  if(city)bits.push(f309fill(finalePersonBits309.city,{C:city+(W.country&&W.country!==L.H.country?', '+f309cc(W.country):'')}));
  bits.push(f309sex(f309fill(finalePersonBits309.alive,{A:f309yrs(W.age)}),W.gender==='m',W.gender==='m'));
  return {name:W.name,pm:W.gender==='m',text:bits.join(', '),dead:!!W.dead};
 }
 const p=q,pm=p.gender==='m',B=finalePersonBits309,W=L.W,bits=[];
 const wNow=W.clock?.ticks??0,yW=t=>Math.round((W.year??0)-(wNow-t)/12);
 const sinceY=Number.isFinite(since)?since:null;
 const wedT=p.lifeEvents54?.wedding;
 if(!opt.noWed&&sinceY!=null&&Number.isFinite(wedT)&&p.role!=='Партнер'){
  const y=yW(wedT);
  if(y>=sinceY)bits.push(f309sex(y===sinceY?B.wedSame:f309fill(B.wed,{N:y-sinceY===1?'год':y-sinceY<=4?f309fill('{N}',{N:f309yrs(y-sinceY)}):f309yrs(y-sinceY)}),pm,pm));
 }
 const heroW=W===L.H?'player':L.map.dead;
 const kidsW=(W.people||[]).filter(k=>(k?.bio27?.parents||[]).includes(p.id)&&!(k.bio27.parents||[]).includes(heroW)&&(sinceY==null||(k.birthYear??-1e9)>=sinceY));
 if(!opt.noKids&&kidsW.length)bits.push(f309kids(kidsW.length));
 if(!bits.length&&!opt.noWed&&sinceY!=null&&!p.married&&!kidsW.length&&(p.age??0)>=40)bits.push(f309sex(B.noFamily,pm,pm));
 const city=p.city18,cc2=p.country;
 if(city){
  const far=cc2&&cc2!==L.H.country;
  bits.push(f309fill(p.alive?B.city:B.cityDead,{C:city+(far?', '+f309cc(cc2):'')}));
 }
 const occ=p.agency55?.job?.title||p.occupation;
 if(occ&&p.alive&&(p.age??0)>=18&&!/^(Без работы|Школа|Детский сад)$/.test(occ))bits.push(f309low(occ==='Пенсия'?'на пенсии':occ));
 if(!p.alive&&p.died54?.year)bits.push(f309sex(f309fill(B.died,{Y:p.died54.year,A:f309yrs(p.died54.age??p.age)}),pm,pm));
 else if(p.alive&&Number.isFinite(p.age))bits.push(f309yrs(p.age));
 return {name:p.name,pm,text:bits.join(', '),dead:!p.alive};
}
function jobTitle309(t){try{return typeof jobTitle27516==='function'?jobTitle27516(t):t;}catch(e){return t;}}

// ---------- Развилки ----------
function rankOf309(months){const W=finale309Cfg.rankWait;let r=1;for(let i=1;i<W.length;i++)if(months>=W[i])r=i+1;return Math.min(4,r);}
// Сколько сегодня платят такой работе (профессия, город, ступень по стажу): формула вилки 275.24 без отметок на работе.
function payNow309(prof,cc,city,months){
 const p=f309prof(prof);if(!p)return null;
 let w=0;try{w=typeof wage27524==='function'?wage27524(cc,city):(countries[cc]?.wage||0);}catch(e){w=0;}
 const base=(typeof baseRank27524!=='undefined'&&baseRank27524[p.id])||1,R=finale309Cfg.rankMul;
 const r=Math.max(base,rankOf309(months));
 const v=w*(p.salary??1)*R[r-1]/R[base-1];
 return Number.isFinite(v)&&v>0?{v,title:p.title}:null;
}
function cityNow309(cc,city){
 try{
  const e=typeof economyCity97==='function'&&city?economyCity97(cc,city):null;
  if(e)return {w:economyLocal97(e.wage,cc),r:economyLocal97(e.rent,cc)};
 }catch(e){}
 return null;
}
function progName309(pr,sp){
 let p=null;try{p=typeof prog16==='function'?prog16(pr):null;}catch(e){}
 const spec=sp&&typeof spec290==='function'?spec290(sp):null;
 const spId=sp||(p&&typeof specialty290==='function'?(()=>{try{return specialty290(p);}catch(e){return null;}})():null);
 const S2=spec||(spId&&typeof spec290==='function'?spec290(spId):null);
 return {p,sp:spId,spec:S2,title:p?(p.title||p.name||''):'',spName:S2?.n||''};
}
function grads309(spId){
 try{return typeof graduates290==='function'&&spId?graduates290(spId):[];}catch(e){return [];}
}
function forkView309(L,r){
 const {H,male,cc}=L,T=finaleForkTexts309,Wf=finaleWhatIf309,A=r.alt||[],k=r.kind,pick=r.pick||{};
 const head=f309fill(T.head,{Y:r.y??L.yearAt(r.t),A:f309yrs(r.a??L.ageAt(r.t))});
 const sinceY=r.y??L.yearAt(r.t),months=Math.max(0,L.now-r.t);
 const sal=(o,ccx)=>o&&Number.isFinite(o.sal)?f309money(o.loc??o.sal,o.loc?o.cc:(ccx||o.cc||r.ctx?.cc||cc)):'';
 const E=o=>o?.e?' · '+o.e:'';
 const v={head,pick:'',alt:[],what:'',label:finaleUi309.whatIf,who:null,r:!!r.r};
 const nameOf=id=>{const q=inW309(L,id);return q?.hero?q.hero.name:q?.name||L.byId.get(id)?.name||'';};
 const person=(id,o)=>{
  const f=fate309(L,id,sinceY,o);if(!f||!f.text)return '';
  return f309fill(Wf.person,{N:f.name,X:f.text});
 };
 if(k==='job'||k==='nojob'){
  const alts=k==='job'?A:[...A];
  const best=alts.find(a=>a&&!a.none&&(a.p||a.t));
  if(k==='job'){
   v.pick=f309fill(T.job.pick,{T:jobTitle309(pick.t||''),E:E(pick),S:sal(pick)});
   for(const a of alts.slice(0,2))if(a)v.alt.push(a.stay?f309fill(T.job.stay,{T:jobTitle309(a.t||''),E:E(a)}):f309fill(T.job.alt,{T:jobTitle309(a.t||''),E:E(a),S:sal(a)}));
  }else{
   v.pick=f309fill(T.nojob.pick,{T:jobTitle309(best?.t||''),E:E(best),S:sal(best)});
  }
  if(!best)return null;
  const mine=k==='job'?pick:(r.pick?.stay?r.pick:null);
  const ccA=best.cc||r.ctx?.cc||cc,cityA=best.city||r.ctx?.city||H.housing?.city;
  const a=payNow309(best.p,ccA,cityA,months);
  const b=mine?.p?payNow309(mine.p,mine.cc||r.ctx?.cc||cc,mine.city||r.ctx?.city||H.housing?.city,months):null;
  if(!a)return null;
  const same=b&&ccA===(mine.cc||r.ctx?.cc||cc),Y=H.year;
  if(same&&b.title!==a.title)
   v.what=f309fill(Wf.jobNow,{P1:f309low(a.title),S1:f309money(a.v,ccA),P2:f309low(b.title),S2:f309money(b.v,ccA),C:f309in(ccA),Y});
  else if(same){
   const cityM=mine.city||r.ctx?.city||H.housing?.city;
   if(!cityA||!cityM||cityA===cityM)return null;
   v.what=f309fill(Wf.jobSame,{P1:f309low(a.title),S1:f309money(a.v,ccA),C:f309in(ccA),Y});
  }else v.what=f309fill(Wf.jobOne,{P1:f309low(a.title),S1:f309money(a.v,ccA),C:f309in(ccA),Y});
  return v;
 }
 if(k==='promo'||k==='nopromo'){
  const a=A[0];if(!a||!Number.isFinite(a.sal)||!Number.isFinite(pick.sal))return null;
  const up=k==='promo'?pick:a,stay=k==='promo'?a:pick;
  v.pick=f309fill(T[k].pick,{T:jobTitle309(up.t||''),S:sal(up)});
  v.alt.push(f309fill(T[k].alt,{T:jobTitle309(stay.t||''),S:sal(stay)}));
  const hi=k==='promo'?pick.sal:a.sal,lo=k==='promo'?a.sal:pick.sal;
  if(!(lo>0))return null;
  const d=Math.round((hi/lo-1)*100);if(d<=0)return null;
  v.what=f309fill(Wf.promo,{D:'+'+d+'%'})+(k==='promo'?' Вы выбрали больше.':'');
  return v;
 }
 if(k==='quit'){
  const a=A[0];if(!a?.p)return null;
  v.pick=f309fill(T.quit.pick,{T:jobTitle309(a.t||''),E:E(a)});
  const p=payNow309(a.p,r.ctx?.cc||cc,r.ctx?.city||H.housing?.city,months);if(!p)return null;
  v.what=f309fill(Wf.quit,{P1:f309low(p.title),S1:f309money(p.v,r.ctx?.cc||cc),C:f309in(r.ctx?.cc||cc),Y:H.year});
  return v;
 }
 if(k==='move'||k==='moveCity'||k==='stay'){
  const stay=k==='stay',a=A[0]||{};
  const from=stay?{cc:pick.cc||r.ctx?.cc,city:r.ctx?.city}:{cc:a.cc||r.ctx?.cc,city:a.city||r.ctx?.city};
  const to=stay?{cc:a.cc,city:a.city}:{cc:pick.cc,city:pick.city};
  const place=o=>(o.city?o.city+(o.cc&&o.cc!==(stay?from.cc:to.cc)||k==='move'?', '+f309cc(o.cc):''):f309cc(o.cc))||'';
  if(!place(from)||!place(to))return null;
  v.pick=f309fill(stay?T.stay.pick:T.move.pick,{TO:place(to),FROM:place(from)});
  v.alt.push(f309fill(stay?T.stay.alt:T.move.alt,{TO:place(to),FROM:place(from)}));
  const a1=cityNow309(from.cc,from.city),a2=cityNow309(to.cc,to.city);
  const other=stay?r.who?.[0]:null;
  const fate=other?person(other,{noWed:true}):'';
  if(a1&&a2&&from.cc===to.cc)v.what=f309fill(Wf.city,{C1:from.city,W1:f309money(a1.w,from.cc),R1:f309money(a1.r,from.cc),C2:to.city,W2:f309money(a2.w,to.cc),R2:f309money(a2.r,to.cc)});
  else if(from.cc&&to.cc&&from.cc!==to.cc){
   const w1=a1?a1.w*12:countries?.[from.cc]?.wage,w2=a2?a2.w*12:countries?.[to.cc]?.wage;
   if(w1>0&&w2>0)v.what=f309fill(Wf.country,{C1:f309in(from.cc).replace(/^./,c=>c.toUpperCase()),W1:f309money(w1,from.cc),C2:f309in(to.cc),W2:f309money(w2,to.cc)});
  }
  if(fate)v.what=(v.what?v.what+' ':'')+fate;
  return v.what?v:null;
 }
 if(k==='study'||k==='nostudy'||k==='studyx'||k==='transfer'){
  const o=k==='study'?(A[0]||null):k==='nostudy'?A[0]:A[0];
  const shown=k==='study'?pick:o;if(!shown)return null;
  const P=progName309(shown.pr,shown.sp);
  const pName=(P.title||shown.u||'')+(P.spName?' · '+P.spName:'');
  if(!pName)return null;
  if(k==='study'){
   v.pick=f309fill(T.study.pick,{P:pName});
   if(o){const Q=progName309(o.pr,o.sp);const n=(Q.title||o.u||'')+(Q.spName?' · '+Q.spName:'');if(n)v.alt.push(f309fill(T.study.alt,{P:n}));}
  }else if(k==='nostudy')v.pick=f309fill(T.nostudy.pick,{P:pName});
  else v.pick=f309fill(T.studyx.pick,{P:pName,G:Math.round(o?.prog??0)});
  const target=k==='study'?(o||null):shown;
  const Q=target?progName309(target.pr,target.sp):P;
  if(!Q.spec)return null;
  const g=grads309(Q.sp).slice(0,3);if(!g.length)return null;
  const names=f309list(g.map(p=>f309low(p.title)));
  const ccQ=Q.p?.country||target?.cc||cc,cityQ=Q.p?.city||target?.city||H.housing?.city;
  const pay=payNow309(g[0].id,ccQ,cityQ,0);
  if(k==='studyx')v.what=f309fill(Wf.studyx,{SP:Q.spName,G:names});
  else v.what=pay?f309fill(Wf.study,{SP:Q.spName,G:names,S:f309money(pay.v,ccQ),C:f309in(ccQ).replace(/^./,c=>c.toUpperCase())}):f309fill(Wf.studyNo,{SP:Q.spName,G:names});
  if(k==='study'&&!o)v.label=finaleUi309.outcome;
  return v;
 }
 if(['pair','wed','cohabit','split','divorce','ini','nokids'].includes(k)){
  const id=r.who?.[0];if(!id)return null;
  const N=nameOf(id);if(!N)return null;
  v.who=id;
  const pm=(inW309(L,id)?.gender||L.byId.get(id)?.gender)==='m';
  if(k==='ini'){
   const t=pick.no&&['pair','cohabit','marry'].includes(pick.no)?T.ini[pick.no]:pick.yes==='children'?T.ini.children:null;
   if(!t)return null;
   v.pick=f309sex(f309fill(t,{N}),male,pm);
  }else if(k==='nokids')v.pick=f309fill(T.nokids.pick,{N,X:(r.ctx?.kids||0)>0?T.nokids.more:T.nokids.none});
  else v.pick=f309fill(T[k].pick,{N});
  const mine=L.kids.filter(p=>(p.bio27?.parents||[]).includes(id)&&(p.birthYear??-1e9)>=sinceY);
  if(['pair','wed','cohabit'].includes(k)||(k==='ini'&&pick.yes==='children')){
   const yrs=(()=>{const P=L.byId.get(id);if(!P)return 0;const end=P.alive?H.year:(P.died54?.year??H.year);return Math.max(0,end-sinceY);})();
   const bits=[];
   if(yrs>=2)bits.push(f309yrs(yrs)+' вместе');
   if(mine.length)bits.push(mine.length===1?mine[0].name:f309kids(mine.length)+' — '+f309list(mine.map(p=>p.name)));
   if(!bits.length)return null;
   v.what=f309fill(Wf.ours,{X:f309list(bits)});
   v.covers=mine.map(p=>p.id);
   v.label=finaleUi309.whatIf;
   return v;
  }
  if(k==='nokids'){
   const y=Math.max(0,(H.year??0)-sinceY-1);
   v.what=f309fill(Wf.noMore,{N:f309yrs(y)});
   const f=person(id,{noWed:true,noKids:true});
   if(f&&inW309(L,id)&&L.byId.get(id)?.role!=='Партнер')v.what+=' '+f;
   return v;
  }
  // Расстались, развелись, сказали «нет»: настоящая дальнейшая жизнь человека.
  const f=fate309(L,id,sinceY);
  if(!f||!f.text)return null;
  v.what=f309fill(Wf.person,{N:f.name,X:f.text});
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
  if(kid){v.what=f309fill(Wf.parentYes,{M:f309yrs(Math.max(1,Math.round((kt-r.t)/12))),N:kid.name});v.label=finaleUi309.outcome;v.covers=[kid.id];}
  else if(Number.isFinite(pick.cost)&&pick.cost>0&&L.now-r.t>30){v.what=f309fill(Wf.parentNo,{S:f309money(pick.cost,pcc)});v.label=finaleUi309.outcome;}
  else return null;
  return v;
 }
 if(k==='kid'){
  const id=r.who?.[0];const p=L.byId.get(id);if(!p)return null;
  v.pick=f309sex(f309fill(pick.adopt?T.kid.adopt:T.kid.pick,{N:p.name}),male,p.gender==='m');
  const f=fate309(L,id,null,{noWed:true});
  if(!f||!f.text)return null;
  const gk=L.grand.filter(g=>(g.bio27?.parents||[]).includes(id)).length;
  v.what=f309fill(Wf.kid,{N:f.name,X:f.text+(gk?', '+f309n(gk,['внук','внука','внуков']).replace(/^1 /,'один '):'')});
  v.label=finaleUi309.outcome;v.who=id;
  return v;
 }
 if(k==='bz'||k==='bzx'){
  const t=pick.t||A[0]?.t;if(!t)return null;
  v.pick=f309fill(T[k].pick,{T:String(t).replace(/^«|»$/g,'')});
  const b=[H.enterprise152,...(Array.isArray(H.otherEnterprises168)?H.otherEnterprises168:[])].find(b=>b&&b.title===t);
  if(k==='bz'&&b&&Number.isFinite(b.opened159)){
   const y=((b.status==='active'?L.now:(b.last??L.now))-b.opened159)/12;
   v.what=f309fill(Wf.bz,{N:y>=1?f309yrs(Math.floor(y)):'меньше года',X:b.status==='active'?' и работает до сих пор':', потом закрылось'});
   v.label=finaleUi309.outcome;return v;
  }
  if(k==='bzx'&&Number.isFinite(A[0]?.cash)){v.what=f309fill(Wf.bzx,{S:f309money(A[0].cash,cc)});v.label=finaleUi309.outcome;return v;}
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
 const F=list||L.F,views=[],out=[],seen=new Set(),covered=new Set();
 for(const x of top){
  const r=F.find(q=>q.i===x.i);if(!r)continue;
  let v=null;try{v=forkView309(L,r);}catch(e){v=null;}
  if(!v||!v.pick||!v.what)continue;
  views.push({...v,t:r.t,kind:r.kind,k:r.k});
  for(const id of v.covers||[])covered.add(id);
 }
 for(const v of views){
  if(out.length>=finale309Cfg.forks.max)break;
  if(v.kind==='kid'&&covered.has(v.who))continue;
  const key=v.who?'who:'+v.who:v.k;
  if(seen.has(key))continue;seen.add(key);
  out.push(v);
 }
 return out.sort((a,b)=>a.t-b.t);
}

// ---------- Люди, чьи жизни вы задели ----------
function people309(L){
 const {H,F}=L,P=finalePeopleTexts309,cc=L.cc,cost=countries?.[cc]?.cost||0,cand=new Map();
 const add=(id,score,text)=>{
  if(!id||id==='player')return;
  const p=L.byId.get(id);if(!p)return;
  const c=cand.get(id)||{id,score:0,parts:[],p};
  c.score+=score;if(text&&!c.parts.includes(text))c.parts.push(text);
  cand.set(id,c);
 };
 // Дети: кого вырастили.
 for(const k of L.kids){
  const f=fate309(L,k.id,null,{noWed:true});
  const gk=L.grand.filter(g=>(g.bio27?.parents||[]).includes(k.id)).length;
  add(k.id,5,f?.text?f.text+(gk?', '+f309n(gk,P.grand).replace(/^1 /,'один '):''):'');
 }
 // Партнёр до конца.
 const P1=L.people.find(p=>p?.role==='Партнер');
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
 // Уход за родными.
 for(const r of F)if(elderMine309(r))for(const id of r.who||[])add(id,1.5,P.elder);
 // Наследство.
 const est=(H.estates58?.cases||[]).find(c=>c?.person==='player');
 for(const h of est?.heirs||[])if(h.cash>0&&!['community','state'].includes(h.person))add(h.person,2+Math.min(3,cost>0?h.cash/cost/3:1),f309fill(P.heir,{S:f309money(h.cash,est.country||cc)}));
 // Дом родителей: жили вместе до … лет.
 let home=-1,hp=null;
 for(const r of F)if(r.ctx?.home==='parents'&&r.a>home){home=r.a;hp=r;}
 const host=(F.find(r=>r.kind==='leave')||{}).who?.[0]||H.housing?.occupant||null;
 if(home>=30&&host)add(host,2+home/30,f309fill(P.parentHome,{A:f309gen(home)}));
 // Друзья, что были рядом до конца (живые, близость).
 const fr=L.people.filter(p=>p?.role==='Друг'&&p.alive).sort((a,b)=>(b.bond||0)-(a.bond||0)).slice(0,2);
 for(const p of fr)if((p.bond||0)>=55)add(p.id,1+(p.bond||0)/50,P.friend);
 const out=[...cand.values()].filter(c=>c.parts.length).sort((a,b)=>b.score-a.score).slice(0,finale309Cfg.people.max);
 return out.map(c=>{
  const pm=c.p.gender==='m';
  let role='';try{role=typeof kinLabel2757==='function'&&H===s?kinLabel2757(c.p):'';}catch(e){role='';}
  return {id:c.id,name:c.p.name,role:role||'',text:f309sex(c.parts.join('; '),L.male,pm)};
 });
}

// ---------- Целиком ----------
// Чистая сборка экрана финала. H — завершённая жизнь (по умолчанию открытая), W — мир для судеб людей.
function finaleData309(H,W){
 H=H||(typeof s!=='undefined'?s:null);
 if(!H||!H.dead)return null;
 W=W||world309(H);
 const L=life309(H,W);
 const all=facts309(L),facts=pickFacts309(all),titles=titles309(L,all);
 const forks=forks309(L);
 const people=people309(L);
 const ccs=[...new Set([...(L.x.residenceHistory||[]).map(r=>r?.country),H.country].filter(Boolean))];
 return {
  name:(H.name+' '+(H.surname||'')).trim(),born:L.born,died:H.year,age:H.age,male:L.male,cc:H.country,
  countries:ccs.map(f309cc),cause:H.deathCause2758||'',ending:H.ending||'',
  titles,facts,forks,people,restored:!!H.forks306?.rebuilt306,continued:!!(W&&W!==H)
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
// Текстом — для стенда, теста и документа для владелицы.
function finaleText309(H,W){
 const d=H&&W?finaleData309(H,W):finaleMemoData309(H||s);
 if(!d)return '';
 const out=[d.name+' · '+d.born+'–'+d.died+' · '+f309yrs(d.age)+' · '+d.countries.join(', ')];
 if(d.cause)out.push(finaleUi309.cause+': '+d.cause+'.');
 if(d.titles.length)out.push('Титулы: '+d.titles.map(t=>'«'+t.text+'»').join(', '));
 out.push(finaleUi309.facts+':');for(const f of d.facts)out.push(' — '+f.text);
 if(d.forks.length){out.push(finaleUi309.forks+':');for(const f of d.forks){out.push(' • '+f.head+'. '+f.pick+(f.alt.length?' '+f.alt.join(' '):''));out.push('   '+f.label+': '+f.what);}}
 if(d.people.length){out.push(finalePeopleTexts309.head+':');for(const p of d.people)out.push(' — '+p.name+(p.role?' ('+p.role+')':'')+': '+p.text);}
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
 const people=d.people.length?'<h3>'+e(finalePeopleTexts309.head)+'</h3><ul class="finale309-people">'+d.people.map(p=>'<li><b>'+e(p.name)+'</b>'+(p.role?' · '+e(p.role):'')+' — '+e(p.text)+'</li>').join('')+'</ul>':'';
 const note=d.forks.some(f=>/около/.test(f.what))?'<p class="finale309-note">'+e(U.approx)+'</p>':'';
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
.life-finale309{flex:0 0 auto;padding:4px 10px;font-size:13px;align-self:center}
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

// ---------- Карточка-картинка ----------
function finaleCanvas309(d){
 const C=finale309Cfg.card,cv=document.createElement('canvas');cv.width=C.w;cv.height=C.h;
 const g=cv.getContext('2d');if(!g)return null;
 const pad=84,W=C.w-pad*2;
 g.fillStyle='#f6f1e7';g.fillRect(0,0,C.w,C.h);
 g.strokeStyle='#2b2620';g.lineWidth=3;g.strokeRect(36,36,C.w-72,C.h-72);
 const font=(w,sz)=>w+' '+sz+'px Georgia, "Times New Roman", serif';
 let y=pad+40;
 const wrap=(text,sz,w='normal',color='#2b2620',gap=1.32,max=99)=>{
  g.font=font(w,sz);g.fillStyle=color;
  const words=String(text).split(/\s+/);let line='',n=0;
  for(const word of words){
   const t=line?line+' '+word:word;
   if(g.measureText(t).width>W&&line){if(n<max){g.fillText(line,pad,y);y+=sz*gap;n++;}line=word;}else line=t;
  }
  if(line&&n<max){g.fillText(line,pad,y);y+=sz*gap;}
 };
 wrap(finaleUi309.brand.toUpperCase(),26,'normal','#7a6f62');y+=18;
 wrap(d.name,64,'bold');
 wrap(d.born+' — '+d.died+' · '+f309yrs(d.age),34,'normal','#4a4238');
 if(d.countries.length)wrap(d.countries.join(' · '),30,'normal','#4a4238');
 y+=20;
 if(d.titles[0]){wrap('«'+d.titles[0].text+'»',44,'italic','#7b3b20');y+=12;}
 g.fillStyle='#c9bba5';g.fillRect(pad,y,W,2);y+=48;
 for(const f of d.facts.slice(0,C.facts))wrap('— '+f.text,32,'normal','#2b2620',1.3,3),y+=10;
 const fk=d.forks[0];
 if(fk){
  y+=16;g.fillStyle='#c9bba5';g.fillRect(pad,y,W,2);y+=46;
  wrap(finaleUi309.forks.toUpperCase()+' · '+fk.head,24,'normal','#7a6f62');y+=4;
  wrap(fk.pick,30,'normal','#2b2620',1.3,2);
  wrap(fk.label+': '+fk.what,28,'italic','#4a4238',1.3,4);
 }
 if(d.cause){g.font=font('normal',24);g.fillStyle='#7a6f62';g.fillText(finaleUi309.cause+': '+d.cause,pad,C.h-pad);}
 return cv;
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
if(typeof openLives==='function'){
 finaleBase309.openLives=openLives;
 openLives=function(...args){
  const r=finaleBase309.openLives.apply(this,args);
  try{livesDecorate309();}catch(e){console.error(e);}
  return r;
 };
}
function livesDecorate309(){
 const dialog=document.getElementById('modal');
 if(!dialog?.open||dialog.querySelector('.life-finale309'))return;
 const cards=[...dialog.querySelectorAll('.life-card21')];if(!cards.length)return;
 let lives=[];
 try{lives=vaultIndex().ids.map(id=>({id,life:readLife(id)})).filter(x=>x.life).sort((a,b)=>String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||'')));}catch(e){return;}
 if(lives.length!==cards.length)return;
 style309();
 cards.forEach((card,i)=>{
  const {id,life}=lives[i];
  if(!life.dead)return;
  const del=card.querySelector('.life-delete21');
  const b='<button class="life-finale309 small" onclick="finaleOpen309(\''+f309esc(id)+'\')" aria-label="'+f309esc(finaleUi309.open+': '+life.name+' '+(life.surname||''))+'">'+f309esc(finaleUi309.openLife)+'</button>';
  if(del)del.insertAdjacentHTML('beforebegin',b);else card.insertAdjacentHTML('beforeend',b);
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
 const H={...s,name:p.name,surname:'',gender:p.gender,age:from.age??p.died274?.age??p.age,year:from.year??p.died274?.year??s.year,country:p.country||s.country,
  dead:true,deathCause2758:p.deathCause143||'',people:(s.people||[]).filter(q=>q!==p),forks306:{list},path16:{},pets:[],events54:null,travel52:null,estates58:null,
  family17:null,housing:null,job:null,pension283:null,concerts292:null,films269:null,enterprise152:null,otherEnterprises168:null,birthYear:p.birthYear};
 // Дети и родня умершего в этом мире — по его id.
 H.people=H.people.map(q=>Array.isArray(q?.bio27?.parents)?{...q,bio27:{...q.bio27,parents:q.bio27.parents.map(sw)}}:q);
 H.people.push({id:'player~309',name:s.name,gender:s.gender,alive:!s.dead,age:s.age,city18:s.housing?.city,country:s.country,occupation:s.job?.title||null,
  bio27:{parents:['Мать','Отец'].includes(p.role)?['player']:[]},birthYear:s.birthYear});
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
