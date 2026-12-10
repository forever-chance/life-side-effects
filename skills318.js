'use strict';
// Сборка 318 «Навыки профессий» (вторая линия «Профессии», П1). Подключается последними перед forks306.js, после всех
// fixes275xx: оборачивает jobEligibility16, jobDetailData20, jobNeed273, monthPath16, finishTask поверх прежних обёрток.
// Числа и тексты — skills318-data.js.
//
// 1. Один реестр навыков героя — path16().skills318 {v, k, fl, m, t0, rev}: k[специальность 290] = {p — подготовка (учёба),
//    a — прикладной навык (практика и работа), pp, pa — наибольшие, t, tp — когда навыком пользовались}; fl[направление] =
//    {g, pk, t} — опыт направления в целом (прежнее «навык сферы» сверх общей подготовки и прибавки, которые прежний код
//    пишет направлению: проекты, конференции, клубы, рукописи); k.ped — педагогическое мастерство. Общая подготовка —
//    прежний s.skill. Прежние четыре числа — «навык сферы» path16().experience.skills[направление], «профильный навык»
//    specialty46.skills[профиль], «педагогическое мастерство» mentoring194().pedagogy и общий s.skill — теперь копии
//    реестра (m — что реестр записал в них последним): прежний код пишет в них как раньше, разница переходит в реестр
//    (sync318) и копии переписываются из реестра. Читают через реестр: допуск и шанс вакансии (jobEligibility16 —
//    навык профессии на время вызова, withProf318), «Подробнее» вакансии, профиль (profileScore46), окна.
//    Откат на прежнюю сборку видит копии — навыки не теряются.
// 2. Навык профессии = общая подготовка + своё: наибольшее из своего навыка и переноса соседних (skills318Cfg.w) + опыт
//    направления. Словарь профессия → навык — skills318Prof. Профиль творческих направлений (profileScore46) — своё и
//    перенос без общей подготовки, как раньше.
// 3. Учёба даёт подготовку (p) навыку своей специальности (295 или 290), работа — прикладной навык профессии (a), практика
//    «Практика · навык» (3 мес., 4 ч/нед., +8) — прикладной, через окно «Неделя не сходится»; итог — запись.
// 4. Без дела навык стареет: прикладной после 2 лет — по 1% в месяц до половины наибольшего, подготовка после 3 лет — по 0,5%
//    до 70%. «Курс-обновление · навык» (2 мес., 4 ч/нед., цена сразу) возвращает наибольшее.
// 5. Требование «Профессиональная подготовка от N» на карточке вакансии называет навык, сколько сейчас и следующий шаг
//    («Навык «…»: сейчас 34, нужно 40» → «Практика · …», станет около 42); «Запланировать практику» — по требованию
//    вакансии (младшие вакансии тоже). Окно «Профессиональные навыки» — один список с кнопками; «Куда можно с вашим опытом».
// 6. Старое сохранение: реестр заводится при открытии (open27569) из прежних чисел, ничего не меняя; людям — ничего.
//    Отрисовка и окна ничего не пишут (чтение — view318, разница копий считается без записи), случайные числа не тратятся.

const B318={jobEligibility16,monthPath16,finishTask,advanceMonth,
 jobDetailData20:typeof jobDetailData20==='function'?jobDetailData20:null,
 jobNeed273:typeof jobNeed273==='function'?jobNeed273:null,
 profileScore46:typeof profileScore46==='function'?profileScore46:null,
 professionalSkills251:typeof professionalSkills251==='function'?professionalSkills251:null,
 jobs299:typeof jobs299Base!=='undefined'&&jobs299Base&&typeof jobs299Base.jobEligibility16==='function'?jobs299Base.jobEligibility16:null};
const sk318On=typeof prof290Data!=='undefined'&&!!prof290Data.specs;

// ---------- мелочи ----------
function fin318(v){return Number.isFinite(v)?v:0;}
function K318(){return skills318Cfg.track||1;}
function T318(){return s?.clock?.ticks||0;}
function fill318(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function r1_318(v){return Math.round(fin318(v)*1000)/1000;}
function n318(v){return Math.floor(fin318(v)+1e-9);}
// Число на экране — с запятой: 3,5, а не 3.5.
function num318(v){v=fin318(v);return Math.abs(v-Math.round(v))<.05?String(Math.round(v)):v.toFixed(1).replace('.',',');}
function G318(){return fin318(s?.skill);}
function spec318(id){return sk318On?prof290Data.specs[id]||null:null;}
function specName318(id){return id==='ped'?skills318T.ped:spec318(id)?.n||String(id||'');}
function fieldName318(f){return fields16[f]?.name||prof290Data?.fields?.[f]||f;}
function profSpec318(pid){
 if(!pid||!sk318On)return null;
 const main=(typeof aliasOf290==='function'&&aliasOf290(pid))||pid;
 const id=skills318Prof[pid]||skills318Prof[main];
 if(id&&spec318(id))return id;
 const p=typeof profession16==='function'?profession16(main):null;
 return p&&typeof baseSpec290!=='undefined'?baseSpec290[p.field]||null:null;
}
function trackSpec318(track){
 if(!sk318On||!track)return null;
 for(const f of Object.keys(prof290Data.tracks||{}))if(prof290Data.tracks[f][track])return prof290Data.tracks[f][track];
 return null;
}
function specTrack318(id){
 for(const f of Object.keys(prof290Data?.tracks||{}))for(const [tr,sp] of Object.entries(prof290Data.tracks[f]))if(sp===id)return tr;
 return null;
}
function specsOfField318(f){return Object.keys(prof290Data?.specs||{}).filter(id=>prof290Data.specs[id].f===f);}
// Навыки, которые стоят за прежним навыком направления: специальности направления и навыки его профессий (садовник —
// «Агрономия», продавец — «Торговля»): копия направления видит и их, чтобы откат не терял работу.
let fieldSpecsCache318=null;
function fieldSpecs318(f){
 if(!fieldSpecsCache318){
  fieldSpecsCache318={};
  for(const ff of Object.keys(fields16)){
   const set=new Set(specsOfField318(ff));
   for(const p of professions16||[])if(p.field===ff){const sp=profSpec318(p.id);if(sp)set.add(sp);}
   fieldSpecsCache318[ff]=[...set];
  }
 }
 return fieldSpecsCache318[f]||specsOfField318(f);
}

// ---------- перенос между навыками ----------
let nb318Cache=null;
function nb318(id){
 if(!nb318Cache){
  nb318Cache={};
  const S=prof290Data.specs,C=skills318Cfg.w,ids=Object.keys(S),al=prof290Data.aliases||{};
  const grads={},adj={};
  for(const i of ids){grads[i]=new Set((S[i].g||[]).map(([p])=>al[p]||p));adj[i]=new Set((S[i].a||[]).map(p=>al[p]||p));}
  // профессии словаря 318 тоже считаются выпуском своей специальности
  for(const [p,sp] of Object.entries(skills318Prof))if(grads[sp])grads[sp].add(al[p]||p);
  const rel=(a,b)=>!!(fields16[a]?.related||[]).includes(b)||!!(fields16[b]?.related||[]).includes(a);
  for(const i of ids){
   const out=[];
   for(const j of ids){
    if(i===j)continue;
    let w=0;
    /* по проверке: исследователь и преподаватель вуза выходят из многих специальностей — это не общий выпуск */
    if([...grads[i]].some(p=>grads[j].has(p)&&!skills318Cfg.academic.includes(p)))w=Math.max(w,C.shared);
    if([...adj[i]].some(p=>grads[j].has(p))||[...adj[j]].some(p=>grads[i].has(p)))w=Math.max(w,C.adj);
    if(S[i].f===S[j].f)w=Math.max(w,C.field);
    else if(rel(S[i].f,S[j].f))w=Math.max(w,C.related);
    if(w>0)out.push([j,w]);
   }
   nb318Cache[i]=out;
  }
 }
 return nb318Cache[id]||[];
}

// ---------- реестр ----------
// Прежние числа читаются только так: на время вызова withProf318 навык направления подменён навыком профессии —
// реестр видит прежнее значение (swap318).
const swap318={};
function oldF318(x,f){return Object.prototype.hasOwnProperty.call(swap318,f)?swap318[f]:x.experience?.skills?.[f];}
function oldFKeys318(x){return new Set([...Object.keys(x.experience?.skills||{}),...Object.keys(swap318)]);}
function ent318(o,id){return o.k[id]??={p:0,a:0,pp:0,pa:0,t:T318(),tp:T318()};}
function studyNow318(x){
 const t=x.study;if(!t||t.status==='paused')return null;
 let p=null;try{p=prog16(t.program);}catch(e){p=null;}
 if(!p)return null;
 const a=(x.applications||[]).find(q=>q.id===t.application);
 let spec=t.spec295||a?.spec295||null;
 if(!spec||!spec318(spec)){try{spec=typeof specialty290==='function'?specialty290(p):null;}catch(e){spec=null;}}
 return {p,field:p.field,spec:spec&&spec318(spec)?spec:null,track:p.track45||null};
}
function jobNow318(){
 const j=s?.job;if(!j)return null;
 const p=typeof profession16==='function'?profession16(j.professionId):null;
 if(!p)return null;
 return {p,field:p.field,spec:profSpec318(p.id)};
}
// Реестр из прежних чисел (чисто: ничего не пишет). Прежний навык направления сверх общей подготовки — «опыт направления»
// fl[f].L: держит навык любой профессии направления не ниже прежнего (берётся наибольшее, не складывается — при
// открытии старого сохранения допуск и шанс не меняются); профиль — свой навык профиля (× 0,35).
function migrate318(){
 const x=s.path16,G=G318(),T=T318();
 const o={v:1,k:{},fl:{},m:{f:{},tr:{},ped:null},t0:T,rev:0};
 for(const f of oldFKeys318(x)){
  const L=oldF318(x,f);if(!Number.isFinite(L))continue;
  o.m.f[f]=L;
  const g=Math.max(0,L-G);if(g>0)o.fl[f]={g:0,pk:0,L:g,Lk:g,t:T};
 }
 const tr=x.specialty46?.skills||{},st=studyNow318(x);
 for(const [track,V] of Object.entries(tr)){
  if(!Number.isFinite(V))continue;
  o.m.tr[track]=V;
  const sp=trackSpec318(track);if(!sp||!(V>0))continue;
  const studied=(x.diplomas||[]).some(d=>d.track45===track)||st?.track===track,v=V*K318();
  const e=ent318(o,sp);
  if(studied){e.p=Math.max(e.p,v);e.pp=e.p;}else{e.a=Math.max(e.a,v);e.pa=e.a;}
 }
 const ped=s.creative47?.mentoring194?.pedagogy;
 if(Number.isFinite(ped)){o.m.ped=ped;if(ped>0){const e=ent318(o,'ped');e.a=ped;e.pa=ped;}}
 return o;
}
// Что прежний код записал в прежние числа с последней сверки.
function pending318(o){
 const x=s.path16,out=[];
 for(const f of new Set([...oldFKeys318(x),...Object.keys(o.m.f)])){
  const L=oldF318(x,f),M=o.m.f[f];
  if(L===undefined){if(M!==undefined)out.push({src:'f',key:f,reset:true});continue;}
  if(!Number.isFinite(L))continue;
  const d=L-(M!==undefined?M:G318());
  if(Math.abs(d)>1e-9)out.push({src:'f',key:f,d,L});
 }
 const tr=x.specialty46?.skills||{};
 for(const [track,V] of Object.entries(tr)){
  if(!Number.isFinite(V))continue;
  const d=V-fin318(o.m.tr[track]);
  if(Math.abs(d)>1e-9)out.push({src:'tr',key:track,d,L:V});
 }
 const ped=s.creative47?.mentoring194?.pedagogy;
 if(Number.isFinite(ped)){const d=ped-fin318(o.m.ped);if(Math.abs(d)>1e-9)out.push({src:'ped',key:'ped',d,L:ped});}
 return out;
}
// Прибавка своему навыку. absorb — работа и учёба: прибавка ложится поверх того, что навык уже даёт (перенос соседних,
// опыт направления), иначе первые месяцы новой работы в знакомом направлении были бы незаметны.
function gain318(o,id,kind,d,pf,absorb){
 if(!(d>0))return;
 const e=ent318(o,id),T=T318();
 if(absorb){
  const P=parts318(o,id,pf),own=own318(o,id),lift=P.best-own;
  // поверх переноса соседних; прежний навык направления больше — прибавка идёт в него (L), свой навык не раздувается
  if(P.leg-P.add>Math.max(own,P.best)+d){const f=P.leg>0?(pf||spec318(id)?.f):null,q=f&&o.fl[f];if(q&&q.L>0){q.L=r1_318(Math.min(100,q.L+d));q.Lk=Math.max(fin318(q.Lk),q.L);q.t=T;return;}}
  if(lift>1e-9){if(kind==='p')e.p=r1_318(e.p+lift);else e.a=r1_318(e.a+lift);}
 }
 const room=Math.max(0,100-fin318(e.p)-fin318(e.a));d=Math.min(d,room);
 if(kind==='p'){e.p=r1_318(e.p+d);e.pp=Math.max(fin318(e.pp),e.p);e.tp=T;}
 else{e.a=r1_318(e.a+d);e.pa=Math.max(fin318(e.pa),e.a);e.t=T;}
}
// Прибавка направлению в целом (прежний код без подсказки): складывается со своим навыком и поднимает и прежний опыт.
function flGain318(o,f,d){
 if(!f)return;
 const q=o.fl[f]??={g:0,pk:0,L:0,Lk:0,t:T318()};
 if(d>0){q.g=r1_318(Math.min(100,fin318(q.g)+d));q.pk=Math.max(fin318(q.pk),q.g);if(q.L>0){q.L=r1_318(Math.min(100,q.L+d));q.Lk=Math.max(fin318(q.Lk),q.L);}q.t=T318();}
 else{const a=Math.min(fin318(q.g),-d);q.g=r1_318(fin318(q.g)-a);if(q.L>0)q.L=r1_318(Math.max(0,q.L+d));}
}
// hints: {f:{[направление]:[{spec, kind 'a'|'p'|'practice', max?, drop?, pf?}]}, tr:{[профиль]:'p'|'a'|'drop'}} — куда
// отнести прибавку; без подсказки — направлению в целом (прежнее «навык сферы»).
function apply318(o,dl,hints){
 if(dl.src==='f'){
  const f=dl.key;
  if(dl.reset){
   delete o.fl[f];delete o.m.f[f];
   for(const id of specsOfField318(f))if(o.k[id]){o.k[id].p=0;o.k[id].a=0;}
   return;
  }
  let d=dl.d;
  if(d>0)for(const h of hints?.f?.[f]||[]){
   if(!(d>1e-12))break;
   const take=Number.isFinite(h.max)?Math.min(d,h.max):d;
   if(h.drop){d-=take;continue;}
   if(h.kind==='practice'&&h.spec)practiceApply318(o,h.spec,h.pf||f,take);
   else if(h.spec)gain318(o,h.spec,h.kind||'a',take,h.pf||f,true);
   else flGain318(o,f,take);
   d-=take;
  }
  if(Math.abs(d)>1e-12)flGain318(o,f,d);
  return;
 }
 if(dl.src==='tr'){
  // Профиль: прежний код пишет «max(копия, профиль) + x», копия равна профилю — разница ровно x (× 0,35 в навык).
  const sp=trackSpec318(dl.key);if(!sp)return;
  if(dl.d>0){
   const st=studyNow318(s.path16);
   const kind=hints?.tr?.[dl.key]||(st?.track===dl.key?'p':'a');
   if(kind!=='drop')gain318(o,sp,kind,dl.d*K318(),null,false);
  }else{
   const e=ent318(o,sp);let d=-dl.d*K318();
   const a=Math.min(fin318(e.a),d);e.a=r1_318(e.a-a);d-=a;e.p=r1_318(Math.max(0,fin318(e.p)-d));
  }
  return;
 }
 if(dl.src==='ped'){
  const e=ent318(o,'ped');
  if(dl.d>0){e.a=r1_318(e.a+dl.d);e.pa=Math.max(fin318(e.pa),e.a);e.t=T318();}
  else e.a=r1_318(Math.max(0,e.a+dl.d));
 }
}
// Чтение: реестр с тем, что прежний код записал после последней сверки. Ничего не пишет.
let memo318=null;
function view318(){
 const x=s?.path16;if(!x||!sk318On)return null;
 const sk={};for(const f of oldFKeys318(x))sk[f]=oldF318(x,f);
 const key=JSON.stringify([T318(),G318(),x.skills318?x.skills318.rev:-1,sk,x.specialty46?.skills||null,
  s.creative47?.mentoring194?.pedagogy??null,x.study?.program||null,x.study?.status||null,(x.diplomas||[]).length]);
 if(memo318&&memo318.key===key&&memo318.x===x)return memo318.v;
 const o=x.skills318?JSON.parse(JSON.stringify(x.skills318)):migrate318();
 for(const dl of pending318(o))apply318(o,dl,null);
 memo318={key,x,v:o};
 return o;
}
// Сверка: перенести записанное прежним кодом в реестр и переписать копии. Только в ходе месяца, в задачах и при открытии.
function make318(){const x=s.path16;if(!x.skills318)x.skills318=migrate318();return x.skills318;}
function sync318(hints,after){
 if(!s?.path16||!sk318On)return null;
 const o=make318();
 for(const dl of pending318(o))apply318(o,dl,hints);
 if(after)after(o);
 mirror318(o);
 o.rev=(o.rev||0)+1;memo318=null;
 return o;
}

// ---------- уровни ----------
function own318(o,id){const e=o?.k?.[id];return e?Math.min(100,fin318(e.p)+fin318(e.a)):0;}
function best318(o,id){
 let v=own318(o,id),from=id;
 for(const [j,w] of nb318(id)){const t=own318(o,j)*w;if(t>v+1e-9){v=t;from=j;}}
 return {v,from};
}
function addOf318(o,f){return f?fin318(o?.fl?.[f]?.g):0;}
function legOf318(o,f){return f?fin318(o?.fl?.[f]?.L):0;}
function flOf318(o,f){return Math.max(addOf318(o,f),legOf318(o,f));}
// Навык (сверх общей подготовки) = наибольшее из «своё или перенос + прибавки направлению» и прежнего навыка направления.
function parts318(o,id,pf){
 // Прежний навык направления — по направлению профессии (как его читал прежний допуск), без профессии — по направлению навыка.
 const b=best318(o,id),sp=spec318(id),fs=[...new Set([sp?.f,pf].filter(Boolean))],ls=pf?[pf]:[sp?.f].filter(Boolean);
 let add=0,leg=0,addF=null,legF=null;
 for(const f of fs){const a=addOf318(o,f);if(a>add){add=a;addF=f;}}
 for(const f of ls){const l=legOf318(o,f);if(l>leg){leg=l;legF=f;}}
 const eff=Math.max(b.v+add,leg);
 const flField=b.v+add>=leg?(addF||sp?.f):(legF||sp?.f);
 return {own:own318(o,id),best:b.v,from:b.from,add,leg,fl:Math.max(0,eff-b.v),flField,eff,G:G318()};
}
function levelIn318(o,id,pf){
 if(id==='ped')return Math.min(100,own318(o,'ped'));
 return Math.min(100,G318()+parts318(o,id,pf).eff);
}
function level318(id,pf){const o=view318();return o?levelIn318(o,id,pf):G318();}
function profLevel318(pid){
 const p=profession16(pid),sp=profSpec318(pid),x=s.path16;
 if(!p)return G318();
 if(!sp||!x)return fin318(x?oldF318(x,p.field):0)||G318();
 return level318(sp,p.field);
}
function fieldLevelIn318(o,f){
 let best=0;for(const id of fieldSpecs318(f))best=Math.max(best,best318(o,id).v);
 return Math.min(100,G318()+Math.max(best+addOf318(o,f),legOf318(o,f)));
}
// Профиль творческого направления (прежний profileScore46): своё и перенос только от других профилей, без общей
// подготовки; опыт по должностям профиля (roleProfiles46) — как раньше.
function trackBest318(o,sp){
 let v=own318(o,sp);
 for(const [j,w] of nb318(sp))if(specTrack318(j)){const t=own318(o,j)*w;if(t>v)v=t;}
 return v;
}
function trackScoreIn318(o,track){
 const sp=trackSpec318(track),v=sp?trackBest318(o,sp)/K318():0;
 let work=0;
 if(typeof roleProfiles46!=='undefined'){const exp=s.path16?.experience?.jobs||{};for(const [role,rule] of Object.entries(roleProfiles46))if(rule.tracks.includes(track))work+=Math.max(0,exp[role]||0)/rule.tracks.length;}
 return Math.min(100,Math.max(v,Math.min(60,work*.6)));
}
// Копии в прежних числах: направление — лучший навык направления (с общей подготовкой), профиль — профиль целиком (как его
// видит profileScore46: «max(копия, профиль) + x» даёт ровно +x), мастерство — своё. Новых ключей не заводит там, где
// навыка нет.
function mirror318(o){
 const x=s.path16,sk=x.experience?.skills;
 if(sk)for(const f of Object.keys(fields16)){
  const has=Object.prototype.hasOwnProperty.call(sk,f)||flOf318(o,f)>0||fieldSpecs318(f).some(id=>own318(o,id)>0);
  if(!has)continue;
  const v=r1_318(fieldLevelIn318(o,f));sk[f]=v;o.m.f[f]=v;
 }
 const st=x.specialty46;
 if(st&&st.skills&&typeof trackNames46!=='undefined')for(const track of Object.keys(trackNames46)){
  const sp=trackSpec318(track);if(!sp)continue;
  const has=Object.prototype.hasOwnProperty.call(st.skills,track)||own318(o,sp)>0||trackScoreIn318(o,track)>0;
  if(!has)continue;
  const v=r1_318(trackScoreIn318(o,track));st.skills[track]=v;o.m.tr[track]=v;
 }
 const m=s.creative47?.mentoring194;
 if(m&&Number.isFinite(m.pedagogy)){m.pedagogy=r1_318(own318(o,'ped'));o.m.ped=m.pedagogy;}
}

// ---------- старение ----------
function age318(o){
 const T=T318(),C=skills318Cfg.age;
 for(const [id,e] of Object.entries(o.k)){
  if(id==='ped')continue;
  if(e.a>0&&T-fin318(e.t??o.t0)>C.idle){const fl=fin318(e.pa)*C.floorA;if(e.a>fl)e.a=r1_318(Math.max(fl,e.a*(1-C.a)));}
  if(e.p>0&&T-fin318(e.tp??o.t0)>C.idleP){const fl=fin318(e.pp)*C.floorP;if(e.p>fl)e.p=r1_318(Math.max(fl,e.p*(1-C.p)));}
 }
 for(const q of Object.values(o.fl))if(T-fin318(q.t??o.t0)>C.idle){
  if(q.g>0){const fl=fin318(q.pk)*C.floorA;if(q.g>fl)q.g=r1_318(Math.max(fl,q.g*(1-C.a)));}
  if(q.L>0){const fl=fin318(q.Lk)*C.floorA;if(q.L>fl)q.L=r1_318(Math.max(fl,q.L*(1-C.a)));}
 }
}
// Сколько ослаб: наибольшее минус нынешнее (свой навык и направление).
function lost318(o,id,pf){
 const e=o.k[id],sp=spec318(id);
 let lost=0;
 if(e)lost+=Math.max(0,fin318(e.pa)-fin318(e.a))+Math.max(0,fin318(e.pp)-fin318(e.p));
 let fl=0;for(const f of new Set([sp?.f,pf].filter(Boolean))){const q=o.fl[f];if(q)fl=Math.max(fl,Math.max(0,fin318(q.pk)-fin318(q.g))+Math.max(0,fin318(q.Lk)-fin318(q.L)));}
 return lost+fl;
}
function idle318(o,id){const e=o.k[id];return e&&(e.a>0||e.p>0)?T318()-Math.max(fin318(e.t),fin318(e.tp)):0;}

// ---------- практика и курс-обновление (одни функции для карточки и итога) ----------
// Практика: навык профессии +gain (как прежняя практика направления: +8). У навыка с творческим профилем профиль растёт на
// gainTrack (как прежняя профильная практика), остальное — направлению в целом.
function practiceApply318(o,id,pf,gain){
 const C=skills318Cfg.practice;gain=Number.isFinite(gain)?gain:C.gain;
 const e=ent318(o,id),P=parts318(o,id,pf),target=P.eff+gain;
 if(specTrack318(id)){
  const base=Math.max(own318(o,id),trackBest318(o,id));
  e.a=r1_318(Math.max(fin318(e.a),base+Math.min(gain,C.gainTrack*K318())-fin318(e.p)));
 }else{
  // база — свой навык или перенос; прежний навык направления в свой не превращается (иначе он ушёл бы переносом в чужие
  // направления) — если он больше, остаток практики поднимает его (ниже, flGain318)
  const base=Math.max(own318(o,id),P.best);
  e.a=r1_318(Math.max(fin318(e.a),base+gain-fin318(e.p)));
 }
 e.pa=Math.max(fin318(e.pa),e.a);e.t=T318();
 const now=parts318(o,id,pf).eff;
 if(now<target-1e-9)flGain318(o,spec318(id)?.f||pf,target-now);
}
function refreshApply318(o,id,pf){
 const e=o.k[id],sp=spec318(id),T=T318();
 if(e){e.a=Math.max(fin318(e.a),fin318(e.pa));e.p=Math.max(fin318(e.p),fin318(e.pp));e.t=T;e.tp=T;}
 for(const f of new Set([sp?.f,pf].filter(Boolean))){const q=o.fl[f];if(q){q.g=Math.max(fin318(q.g),fin318(q.pk));q.L=Math.max(fin318(q.L),fin318(q.Lk));q.t=T;}}
}
function after318(id,pf,fn){
 const o=JSON.parse(JSON.stringify(view318()||{k:{},fl:{},m:{f:{},tr:{}}}));
 fn(o,id,pf);
 return levelIn318(o,id,pf);
}
function practiceGain318(){return skills318Cfg.practice.gain;}
function practiceTask318(id){return (s.clock.tasks||[]).find(t=>t.kind==='practice318'&&t.spec318===id&&!['completed','cancelled'].includes(t.state))||null;}
function refreshTask318(id){return (s.clock.tasks||[]).find(t=>t.kind==='refresh318'&&t.spec318===id&&!['completed','cancelled'].includes(t.state))||null;}
function practiceQuote318(id,pf){
 const C=skills318Cfg.practice,now=level318(id,pf);
 const q={id,pf,months:C.months,hours:C.hours,gain:practiceGain318(),now,after:after318(id,pf,practiceApply318),live:practiceTask318(id)};
 q.why=s.age<C.age?fill318(skills318T.young,{X:C.age}):q.live?skills318T.busy:s.dead?skills318T.busy:'';
 return q;
}
function refreshQuote318(id,pf){
 const C=skills318Cfg.refresh,o=view318(),now=level318(id,pf);
 const fee=Math.round(fin318(c().cost)*C.fee);
 const q={id,pf,months:C.months,hours:C.hours,fee,now,after:after318(id,pf,refreshApply318),live:refreshTask318(id),lost:o?lost318(o,id,pf):0};
 // деньги — только взрослому (expenseAvailable231 у ребёнка заводит семейный кошелёк — окно не пишет)
 const have=s.age>=C.age?(typeof expenseAvailable231==='function'?expenseAvailable231():fin318(s.cash)):0;
 q.why=s.age<C.age?fill318(skills318T.young,{X:C.age}):q.live?skills318T.busy:q.lost<.5?skills318T.fresh:
  have+1e-6<fee?fill318(skills318T.money,{C:money(fee),X:money(Math.max(0,have))}):'';
 return q;
}
function startPractice318(id,pf,back){
 const q=practiceQuote318(id,pf);
 if(q.why){toast(q.why);return false;}
 const label=fill318(skills318T.practiceTask,{N:specName318(id)});
 const go=()=>{if(practiceTask318(id))return;task16('practice318',label,q.months,{spec318:id,pf318:pf||null},q.hours);};
 if(typeof gate276==='function'&&!gate276({label,hours:q.hours,area:'plans',go,back:back||(()=>skillCard318(id,pf))}))return false;
 go();save();render();
 return true;
}
function startRefresh318(id,pf,back){
 const q=refreshQuote318(id,pf);
 if(q.why){toast(q.why);return false;}
 const label=fill318(skills318T.refreshTask,{N:specName318(id)});
 const go=()=>{
  const r=refreshQuote318(id,pf);if(r.why)return;
  if(!spend231(r.fee,skills318T.refreshPay))return toast(fill318(skills318T.money,{C:money(r.fee),X:money(0)}));
  task16('refresh318',label,r.months,{spec318:id,pf318:pf||null},r.hours);
 };
 if(typeof gate276==='function'&&!gate276({label,hours:q.hours,area:'plans',go,back:back||(()=>skillCard318(id,pf))}))return false;
 go();save();render();
 return true;
}
// Отмена до начала — деньги вернут (275.73).
try{if(typeof prepaid27573!=='undefined'&&!prepaid27573.refresh318)prepaid27573.refresh318={back:true,pay:[skills318T.refreshPay]};}catch(e){}

// ---------- ход месяца и дела ----------
function monthHints318(){
 const x=s.path16,job=jobNow318(),st=studyNow318(x),hints={f:{},tr:{}};
 // Прибавку работы прежний код пишет, только когда есть право работать (trajectory16, 275.6) — иначе подсказка не нужна.
 let canWork=true;try{canWork=(typeof permission16!=='function'||permission16(s.country,'work'))&&!(typeof workRightLost2756==='function'&&workRightLost2756());}catch(e){canWork=true;}
 if(job&&job.spec&&canWork){
  let wf=1;try{wf=typeof workFraction28==='function'?workFraction28():1;}catch(e){wf=1;}
  (hints.f[job.field]??=[]).push({spec:job.spec,kind:'a',max:skills318Cfg.work*wf+1e-9});
 }
 if(st){
  // профильная программа растит профиль сама (specializations46) — прибавку направления от неё не считаем второй раз
  if(st.track&&trackSpec318(st.track)){(hints.f[st.field]??=[]).push({drop:true});hints.tr[st.track]='p';}
  else if(st.spec)(hints.f[st.field]??=[]).push({spec:st.spec,kind:'p'});
 }
 // Работа по профилю: прежний код растит и направление, и профиль — в навык профессии идёт одна прибавка (направления).
 if(job&&typeof roleProfiles46!=='undefined'&&roleProfiles46[job.p.id])for(const tr of roleProfiles46[job.p.id].tracks)if(st?.track!==tr)hints.tr[tr]='drop';
 return {hints,job,st};
}
monthPath16=function(...a){
 if(!sk318On||!s?.path16)return B318.monthPath16.apply(this,a);
 try{sync318(null);}catch(e){console.error(e);}
 const x=s.path16,before=x.lastAdvance22;
 let pre=null;try{pre=monthHints318();}catch(e){console.error(e);}
 const r=B318.monthPath16.apply(this,a);
 try{
  const ran=typeof development22!=='function'||x.lastAdvance22!==before;
  sync318(pre?.hints||null,o=>{
   if(!ran)return;
   const T=T318();
   // Работа держит навык своей профессии целиком (и подготовку) и профили своей должности.
   if(pre?.job?.spec){const e=ent318(o,pre.job.spec);e.t=T;e.tp=T;}
   if(pre?.job&&typeof roleProfiles46!=='undefined'&&roleProfiles46[pre.job.p.id])for(const tr of roleProfiles46[pre.job.p.id].tracks){const sp=trackSpec318(tr);if(sp&&o.k[sp]){o.k[sp].t=T;o.k[sp].tp=T;}}
   if(pre?.job)for(const f of new Set([pre.job.field,spec318(pre.job.spec)?.f].filter(Boolean)))if(o.fl[f])o.fl[f].t=T;
   if(pre?.st?.spec){const e=ent318(o,pre.st.spec);e.tp=T;}
   if(pre?.st?.field&&o.fl[pre.st.field])o.fl[pre.st.field].t=T;
   age318(o);
  });
 }catch(e){console.error(e);}
 return r;
};
// Конец месяца: то, что прежний код записал после хода пути (проекты, клубы, конференции), — в опыт направления; копии —
// с общей подготовкой на конец месяца (откат видит то же, что новая сборка).
advanceMonth=function(...a){
 const r=B318.advanceMonth.apply(this,a);
 try{if(sk318On&&s?.path16?.skills318&&!s.dead)sync318(null);}catch(e){console.error(e);}
 return r;
};
// Дела: практика и курс-обновление — свои; практика направления (pathSkill) и обучение у работодателя — прибавка навыку
// учёбы или профессии в этом направлении.
function taskHints318(t){
 const f=t?.field;if(!f)return null;
 const job=jobNow318(),st=studyNow318(s.path16);
 let spec=null;
 if(t.kind==='pathSkill')spec=st?.field===f&&st.spec?st.spec:job?.field===f?job.spec:null;
 else if(t.kind==='careerTraining18')spec=job?.field===f?job.spec:null;
 return spec?{f:{[f]:[{spec,kind:'practice',pf:f}]}}:null;
}
finishTask=function(t,...rest){
 if(!sk318On||!s?.path16)return B318.finishTask.call(this,t,...rest);
 if(t&&(t.kind==='practice318'||t.kind==='refresh318')){
  if(['completed','cancelled','paused'].includes(t.state)||!startTask05(t))return;
  const id=t.spec318,pf=t.pf318||null;
  try{sync318(null);}catch(e){console.error(e);}
  const was=level318(id,pf);
  sync318(null,o=>t.kind==='practice318'?practiceApply318(o,id,pf):refreshApply318(o,id,pf));
  const now=level318(id,pf);
  archiveTask05(t,'completed');
  const T=skills318T,N=specName318(id);
  /* 319: итог своего дела — «свой» для режиссёра 277 (как внутри finishTask): без «6 за 10 лет» по ключу */
  const own=f=>{if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}};
  if(t.kind==='practice318')own(()=>log(fill318(T.doneTitle,{N}),fill318(T.doneText,{N,X:n318(was),Y:n318(now)}),'Образование'));
  else own(()=>log(fill318(T.refTitle,{N}),fill318(T.refText,{N,X:n318(was),Y:n318(now)}),'Образование'));
  save();
  return;
 }
 try{sync318(null);}catch(e){console.error(e);}
 const hints=taskHints318(t);
 const r=B318.finishTask.call(this,t,...rest);
 try{sync318(hints);}catch(e){console.error(e);}
 return r;
};

// ---------- чтение прежним кодом ----------
// Навык профессии на время вызова — в прежнем «навыке направления».
function withProf318(p,fn){
 const x=s?.path16,sk=x?.experience?.skills;
 if(!sk318On||!p||!sk||!profSpec318(p.id))return fn();
 const f=p.field,had=Object.prototype.hasOwnProperty.call(sk,f),old=sk[f],outer=Object.prototype.hasOwnProperty.call(swap318,f);
 const lv=r1_318(profLevel318(p.id));
 if(!outer)swap318[f]=had?old:undefined;
 sk[f]=lv;
 try{return fn();}
 finally{if(had)sk[f]=old;else delete sk[f];if(!outer)delete swap318[f];}
}
function vProf318(v){try{return v&&typeof profession16==='function'?profession16(v.profession):null;}catch(e){return null;}}
jobEligibility16=function(v,...rest){const p=vProf318(v);return withProf318(p,()=>B318.jobEligibility16.call(this,v,...rest));};
if(B318.jobs299)jobs299Base.jobEligibility16=function(v,...rest){const p=vProf318(v);return withProf318(p,()=>B318.jobs299.call(this,v,...rest));};
if(B318.profileScore46)profileScore46=function(track){
 if(!sk318On||!s?.path16)return B318.profileScore46(track);
 const o=view318();return o?trackScoreIn318(o,track):B318.profileScore46(track);
};

// ---------- требование вакансии: следующий шаг ----------
function need318(pid,need,back){
 const sp=profSpec318(pid),p=profession16(pid),N=specName318(sp),T=skills318T,have=n318(profLevel318(pid));
 const text=fill318(T.reqText,{N,X:have,Y:need}),short=fill318(T.reqShort,{Y:need});
 const run=practiceTask318(sp),ref=refreshTask318(sp);
 if(run)return {text,short,when:answerIn273(taskLeft273(run),T.practiceRun,T.practiceStop)};
 if(ref)return {text,short,when:answerIn273(taskLeft273(ref),T.refreshRun,T.practiceStop)};
 const R=refreshQuote318(sp,p?.field),P=practiceQuote318(sp,p?.field);
 if(!R.why&&R.after>=need&&R.after>P.after-.5)
  return {text,short,fix:{label:fill318(T.refresh,{N}),hint:fill318(T.refreshHint,{M:R.months,H:R.hours,C:money(R.fee),Y:n318(R.after)}),fn:()=>startRefresh318(sp,p?.field,back)}};
 if(P.why)return {text,short,when:P.why};
 const hint=fill318(T.practiceHint,{M:P.months,H:P.hours,X:num318(P.gain),Y:n318(P.after)})+(P.after+1e-9<need?' · '+fill318(T.reqMore,{X:n318(P.after)}):'');
 return {text,short,fix:{label:fill318(T.practice,{N}),hint,fn:()=>startPractice318(sp,p?.field,back)}};
}
if(B318.jobNeed273)jobNeed273=function(w,v,p,...rest){
 try{
  const m=/^Профессиональная подготовка от (\d+)/.exec(String(w||''));
  if(m&&sk318On&&p&&profSpec318(p.id))return need318(p.id,+m[1],()=>jobDetails16(v.id));
 }catch(e){console.error(e);}
 return B318.jobNeed273.call(this,w,v,p,...rest);
};
// «Подробнее» вакансии: навык профессии, требование вакансии (у младших — своё), практика навыка.
if(B318.jobDetailData20)jobDetailData20=function(v,a,...rest){
 const p=vProf318(v);
 const d=withProf318(p,()=>B318.jobDetailData20.call(this,v,a,...rest));
 try{
  if(!d||!p||!sk318On||!profSpec318(p.id))return d;
  const sp=profSpec318(p.id),need=v.minSkill23??p.minSkill,have=profLevel318(p.id),N=specName318(sp);
  for(const sec of d.sections||[])for(const row of sec.rows||[])if(row.label==='Профессиональные навыки'){
   row.label='Навык «'+N+'»';row.ok=have+1e-9>=need;row.value=n318(have)+' / нужно '+need;
   row.help=row.ok?'':'Практика навыка: '+skills318Cfg.practice.months+' мес. по '+skills318Cfg.practice.hours+' ч/нед. Без дела навык со временем слабеет.';
  }
  if(Array.isArray(d.actions)){
   d.actions=d.actions.filter(x=>!/^Запланировать практику · /.test(x.label||''));
   if(have+1e-9<need&&!practiceTask318(sp))d.actions.splice(Math.min(1,d.actions.length),0,{label:'Запланировать практику · '+N,fn:()=>startPractice318(sp,p.field,()=>jobDetails16(v.id))});
  }
 }catch(e){console.error(e);}
 return d;
};

// ---------- окна ----------
function rowsList318(o){
 // Свои навыки и навыки работы и учёбы — по убыванию.
 const ids=new Set(Object.keys(o.k).filter(id=>id!=='ped'&&(own318(o,id)>0||lost318(o,id)>0)));
 const job=jobNow318(),st=studyNow318(s.path16);
 if(job?.spec)ids.add(job.spec);if(st?.spec)ids.add(st.spec);
 for(const f of Object.keys(o.fl))if(flOf318(o,f)>0){const b=specsOfField318(f).sort((a,b)=>best318(o,b).v-best318(o,a).v)[0];if(b)ids.add(b);}
 return [...ids].filter(spec318).map(id=>({id,lv:levelIn318(o,id),e:o.k[id],parts:parts318(o,id),lost:lost318(o,id)})).sort((a,b)=>b.lv-a.lv||a.id.localeCompare(b.id));
}
function rowHint318(r){
 const T=skills318T,e=r.e||{},bits=[];
 if(r.parts.own>0)bits.push(fill318(T.rowHint,{X:n318(e.p),Y:n318(e.a)}));
 else if(r.parts.best>0&&r.parts.from!==r.id)bits.push(fill318(T.rowFrom,{N:specName318(r.parts.from)}));
 if(r.parts.fl>0)bits.push(fill318(T.rowField,{X:n318(r.parts.fl)}));
 if(r.lost>=.5)bits.push(T.rowFade);
 return bits.join(' · ');
}
professionalSkills251=function(){
 if(!sk318On||!s?.path16){if(B318.professionalSkills251)return B318.professionalSkills251();return;}
 const o=view318(),T=skills318T,list=rowsList318(o),ped=own318(o,'ped');
 const opts=list.map(r=>({label:specName318(r.id)+' · '+n318(r.lv),hint:rowHint318(r),fn:()=>skillCard318(r.id)}));
 if(ped>0&&typeof mentoringMenu194==='function')opts.push({label:T.ped+' · '+n318(ped),hint:T.mentoring,fn:mentoringMenu194});
 opts.push({label:T.where,hint:T.whereHint,fn:whereCan318});
 if(typeof mentoringMenu194==='function')opts.push({label:T.mentoring,fn:mentoringMenu194});
 if(typeof courseMenu195==='function')opts.push({label:T.courses,fn:courseMenu195});
 if(typeof profileMenu46==='function')opts.push({label:T.profile,fn:profileMenu46});
 opts.push({label:T.close,fn:()=>{}});
 const fading=list.filter(r=>r.lost>=.5).map(r=>specName318(r.id));
 const rows=[{label:T.general,value:n318(G318())+' из 100',note:T.generalNote}];
 if(list[0])rows.push({label:T.strongest,value:specName318(list[0].id)+' · '+n318(list[0].lv)});
 if(fading.length)rows.push({label:T.fading,value:fading.slice(0,3).join(', ')+(fading.length>3?' и ещё '+(fading.length-3):'')});
 if(!list.length)rows.push({label:T.rowsLabel,value:T.none});
 // «Подробнее» — прежние разделы окна (преподавание, профили), теперь из реестра.
 try{
  const subjects=typeof teachingSubjects26!=='undefined'?Object.keys(teachingSubjects26).filter(k=>typeof teachingQualified26==='function'&&teachingQualified26(k)).map(k=>teachingSubjects26[k].name):[];
  const profiles=typeof trackNames46!=='undefined'?Object.entries(trackNames46).map(([k,name])=>fact20(name,n318(trackScoreIn318(o,k))+' / 100')):[];
  nextDetail20={sections:[
   section20('Преподавание',[fact20(T.ped,n318(ped)+' / 100'),fact20('Предметная квалификация',subjects.join(', ')||'Пока нет')],typeof teachingGuide251==='function'?teachingGuide251():''),
   section20('Профили творческих направлений',profiles,'Свой навык и перенос соседних, без общей подготовки — по ним смотрят творческие заказы и профильные вакансии.')
  ]};
 }catch(e){console.error(e);}
 if(typeof nextCard273!=='undefined')nextCard273={kind:'skills318',area:T.area,title:T.title,h2:'hide',build:()=>({rows,main:[T.where],foot:[T.close]})};
 try{show(T.title,T.intro,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
};
function needList318(id){
 // Профессии игры с этим навыком (по словарю) и их порог.
 return (professions16||[]).filter(p=>profSpec318(p.id)===id&&!(typeof aliasOf290==='function'&&aliasOf290(p.id))).sort((a,b)=>a.minSkill-b.minSkill);
}
function skillCard318(id,pf){
 if(!s?.path16||!spec318(id))return professionalSkills251();
 const o=view318(),T=skills318T,N=specName318(id),sp=spec318(id),P=parts318(o,id,pf),lv=levelIn318(o,id,pf),e=o.k[id]||{};
 const now=[fill318(T.nowGeneral,{X:n318(P.G)})];
 if(P.own>0)now.push(fill318(T.nowOwn,{X:n318(P.own),P:n318(e.p),Y:n318(e.a)}));
 if(P.from!==id&&P.best>P.own)now.push(fill318(T.nowFrom,{N:specName318(P.from),X:n318(P.best)}));
 if(P.fl>0)now.push(fill318(T.nowField,{N:fieldName318(P.flField),X:'+'+n318(P.fl)}));
 const rows=[{label:T.now,value:fill318(T.nowValue,{X:n318(lv)}),note:now.join(' · ')}];
 const needs=needList318(id);
 rows.push({label:T.need,value:needs.length?needs.slice(0,6).map(p=>fill318(T.needMin,{P:p.title,X:p.minSkill})).join('; '):T.needNone});
 const lost=lost318(o,id,pf),idle=idle318(o,id);
 rows.push({label:T.fade,value:lost>=.5?fill318(T.fadeLost,{X:n318(lost+.5),Y:n318(lv+lost)}):idle>skills318Cfg.age.idle*.5?fill318(T.fadeIdle,{M:span273(idle)}):T.fadeOk});
 const Pq=practiceQuote318(id,pf),R=refreshQuote318(id,pf),need=[];
 if(Pq.live)need.push({text:fill318(T.practice,{N}),when:answerIn273(taskLeft273(Pq.live),T.practiceRun,T.practiceStop)});
 if(R.live)need.push({text:fill318(T.refresh,{N}),when:answerIn273(taskLeft273(R.live),T.refreshRun,T.practiceStop)});
 const opts=[
  {label:fill318(T.practice,{N}),hint:Pq.why||fill318(T.practiceHint,{M:Pq.months,H:Pq.hours,X:num318(Pq.gain),Y:n318(Pq.after)}),disabled:!!Pq.why,why:Pq.why,fn:()=>startPractice318(id,pf)},
  {label:fill318(T.refresh,{N}),hint:R.why||fill318(T.refreshHint,{M:R.months,H:R.hours,C:money(R.fee),Y:n318(R.after)}),disabled:!!R.why,why:R.why,hidden:R.lost<.5&&!R.live,fn:()=>startRefresh318(id,pf)}
 ];
 const track=specTrack318(id);
 if(track&&typeof profileEducation46==='function')opts.push({label:T.study,hint:fill318(T.studyHint,{N:fieldName318(sp.f)}),fn:()=>profileEducation46(track,'certificate')});
 else if(fields16[sp.f]&&typeof educationRoute20==='function')opts.push({label:T.study,hint:fill318(T.studyHint,{N:fieldName318(sp.f)}),fn:()=>educationRoute20(sp.f,(sp.l||'').includes('K')?'certificate':(sp.l||'').includes('C')?'vocational':'bachelor')});
 opts.push({label:T.where,hint:T.whereHint,fn:whereCan318});
 opts.push({label:T.back,fn:professionalSkills251});
 const main=[fill318(T.practice,{N})];if(!R.why)main.unshift(fill318(T.refresh,{N}));
 if(typeof nextCard273!=='undefined')nextCard273={kind:'skill318',area:T.area,title:N,h2:'hide',build:()=>({rows,need,main,foot:[T.back]})};
 try{show(N,'',opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// «Куда можно с вашим опытом»: по тем же проверкам, что у вакансии (jobEligibility16 на месте в вашем городе).
function fakeVac318(p){
 const cc=s.country;let city='';try{city=residenceCity();}catch(e){}
 const v={id:'where318-'+p.id,profession:p.id,title:p.title,country:cc,city,format:'near',language:(country16[cc]||[])[0],
  allowedCountries:[cc],salary:0,hours28:40,source:''};
 try{if(typeof stampVacancy46==='function')stampVacancy46(v);}catch(e){}
 // Учителю — предмет, по которому есть квалификация (иначе — как у вакансии, по номеру).
 try{if(p.id==='teacher'&&typeof teachingSubjects26!=='undefined'){const q=Object.keys(teachingSubjects26).find(k=>typeof teachingQualified26==='function'&&teachingQualified26(k));if(q){v.subject26=q;v.title=teachingSubjects26[q].title||v.title;}else if(typeof teacherVacancy26==='function')teacherVacancy26(v);}}catch(e){}
 // Места «почти без языка» и на английском (310) бывают — «куда можно» смотрит на такое место, если оно есть в стране.
 try{if(typeof emigr310Cfg!=='undefined'&&typeof cdata310==='function'){const d=cdata310(cc);
  if(d.low&&emigr310Cfg.lowProfs.includes(p.id))v.lang310=d.low[1];
  if(d.en&&v.language!=='en'&&emigr310Cfg.enProfs.includes(p.id))v.en310=1;v.mark310=1;}}catch(e){}
 // Место стажёра (305): если профессии нужен срок ординатуры или стажировки — вакансия для того, кому он нужен.
 try{if(typeof mark305==='function')mark305(v);}catch(e){}
 return v;
}
// Кнопка «назад» у шагов «Куда можно» (jobNeed273 возвращает к вакансии) — назад в «Куда можно».
if(typeof jobDetails16==='function'){const base=jobDetails16;jobDetails16=function(id,...rest){if(String(id||'').startsWith('where318-'))return whereCan318();return base.call(this,id,...rest);};}
function where318(){
 const out={now:[],one:[],more:0};
 if(!s?.path16||s.age<16)return out;
 const cur=s.job?.professionId,al=typeof aliasOf290==='function'?aliasOf290:()=>null;
 for(const p of professions16||[]){
  if(p.id===cur||al(p.id))continue;
  let r;try{r=jobEligibility16(fakeVac318(p));}catch(e){continue;}
  const why=(r?.why||[]).filter(w=>!/^Работодатель не нанимает/.test(w));
  const lv=profLevel318(p.id);
  if(!why.length)out.now.push({p,lv,prob:fin318(r.probability)});
  else if(why.length===1)out.one.push({p,lv,w:why[0]});
  else out.more++;
 }
 out.now.sort((a,b)=>b.prob-a.prob||b.lv-a.lv);
 out.one.sort((a,b)=>b.lv-a.lv);
 return out;
}
function whereCan318(){
 if(!s?.path16)return;
 const T=skills318T,W=where318(),max=skills318Cfg.where.max,opts=[];
 const openJobs=f=>()=>{Object.assign(path16().view,{field:f,page:0});openPath16('jobs');};
 for(const r of W.now.slice(0,max))opts.push({label:r.p.title,hint:fill318(T.whereNowHint,{X:n318(r.lv)}),fn:openJobs(r.p.field)});
 for(const r of W.one.slice(0,max)){
  let n=null;try{const m=/^Профессиональная подготовка от (\d+)/.exec(r.w);n=m&&profSpec318(r.p.id)?need318(r.p.id,+m[1],whereCan318):jobNeed273(r.w,fakeVac318(r.p),r.p);}catch(e){n=null;}
  const fix=n?.fix;
  opts.push({label:r.p.title,hint:(n?.text||r.w)+(fix?' → '+fix.label:n?.when?' · '+n.when:''),fn:fix?fix.fn:openJobs(r.p.field)});
 }
 opts.push({label:T.back,fn:professionalSkills251});
 const text=s.age<16?T.whereYoung:[T.whereIntro,
  W.now.length?T.whereNow+': '+Math.min(max,W.now.length)+(W.now.length>max?' из '+W.now.length:'')+'.':'',
  W.one.length?T.whereOne+': '+Math.min(max,W.one.length)+(W.one.length>max?' из '+W.one.length:'')+'.':'',
  !W.now.length&&!W.one.length?T.whereEmpty:W.more?fill318(T.whereMore,{X:W.more}):''].filter(Boolean).join(' ');
 show(T.whereTitle,text,opts);
}

// ---------- открытие жизни ----------
// Старое сохранение: реестр из прежних чисел, ничего не меняя (копии переписывает первая сверка). Новая жизнь — первый месяц.
function open318(){
 if(!sk318On||typeof s==='undefined'||!s||s.dead||!s.path16||s.path16.skills318)return;
 try{if(typeof ensureSpecialties46==='function'&&s.path16.experience)ensureSpecialties46();}catch(e){console.error(e);}
 s.path16.skills318=migrate318();memo318=null;
}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['skills318.js',()=>open318()]);
 }
}catch(e){console.error(e);}
// Режим 'ls' (жизнь открыта saves.js раньше этого файла).
try{if(typeof s!=='undefined'&&s&&s.path16)open318();}catch(e){console.error(e);}
