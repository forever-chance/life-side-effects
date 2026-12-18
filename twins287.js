'use strict';
/* Сборка 287 «Двойня»: многоплодие при рождении — двойня и тройня (таблицы и тексты — twins287-data.js).
   Подключается после fixes27544.js, последним перед bootstrap61.js: обёртки снаружи всех прежних.

   • Когда решается. Беременность героя (s.familyLife.birth: startBirth из relationships.js и outcomes.js, итог программы
     275.19 в finishTask) получает план b.multi287 = {n, mz, g, ivf} сразу при появлении — по зерну жизни и тику
     (h2752), случайные числа игры не тратятся. Беременность, которая уже шла в старом сохранении, плана не имеет —
     ребёнок один, как было. У родни и знакомых (birthKin27) план считается в момент родов.
   • Шанс. Естественный — по стране рождения матери (twinRates287) × возраст матери для разнояйцевых (twinAgeDZ287),
     однояйцевых ≈ 4 на 1000 везде; тройня — правило Хеллина. ЭКО (цикл пары, донорское, суррогатное) — свои числа по
     числу перенесённых эмбрионов (ivfMulti287), страна и естественный возраст не применяются.
   • Эмбрионы. В окнах «Цикл ЭКО», «Донорское ЭКО» и «Суррогатное материнство» — настройка «Эмбрионов при переносе: 1/2/3»
     (1 по умолчанию; больше закона страны клиники на этот год — серая с причиной, embryoLaw287). Шанс беременности
     (conceptionChance, donorChance27519, surrQuote27519 — по ним же ставится задача) и доли двойни/тройни на карточке —
     из тех же функций, по которым бросается исход. Число эмбрионов пишется в задачу (t.embryos287).
   • Рождение. Все дети — обычным путём: первый — прежним кодом relationships.js (и 275.19), остальные здесь тем же
     составом шагов: person → parentId, birth49 (и origin27519, суд 275.19) → childBirthIdentity166 (фамилии 275.11:
     младший близнец получает «как у старших») → enrichPerson → identity256, namePending256. Запись о рождении одна:
     «Имя и Имя дома» (обязательная — правило « дома$» в director277-data.js). «На УЗИ — двойня» — через три месяца.
   • Имена. «Ожидают ответа» — один пункт «Выбрать имена близнецам», окно — все имена и одна фамилия
     (saveChildName256 для каждого, без своих записей), итог дописывается к записи о рождении (как 275.21).
   • Пара. p.multi287 — id всех детей набора по порядку рождения (вместе с самим), p.mz287 — id старшего из
     однояйцевых: портрет общий (portrait33 и детские стадии 275.38/275.40 — по его id), пол общий. Карточка — строка
     «Близнец · Имя» / «Тройня · Имя и Имя», день рождения взрослых близнецов — общий («День рождения · Имя и Имя»),
     продолжение жизни (transformLife274) переносит отметки. Братья и сёстры героя по плану 274 (близнецы 2%) тоже
     получают multi287.
   • Деньги и неделя. Отдельно ничего не считается: бюджет, уход, няня, декрет, неделя 276 считают детей списком
     s.people — двое учитываются сами (verify287_twins.js сверяет childBudget150().count и строки «Финансов»). */

const twinsBase287={
 startBirth:typeof startBirth==='function'?startBirth:null,
 finishTask,autonomousMonth,
 birthKin27:typeof birthKin27==='function'?birthKin27:null,
 siblingBirth274:typeof siblingBirth274==='function'?siblingBirth274:null,
 childNameMenu256:typeof childNameMenu256==='function'?childNameMenu256:null,
 decisionItems24,
 portraitImage34:typeof portraitImage34==='function'?portraitImage34:null,
 personBuild2731:typeof personBuild2731==='function'?personBuild2731:null,
 childBuild2731:typeof childBuild2731==='function'?childBuild2731:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 offerOccasion54:typeof offerOccasion54==='function'?offerOccasion54:null,
 conceptionChance:typeof conceptionChance==='function'?conceptionChance:null,
 donorChance27519:typeof donorChance27519==='function'?donorChance27519:null,
 donorQuote27519:typeof donorQuote27519==='function'?donorQuote27519:null,
 surrQuote27519:typeof surrQuote27519==='function'?surrQuote27519:null,
 donorMenu27519:typeof donorMenu27519==='function'?donorMenu27519:null,
 surrogacyMenu27519:typeof surrogacyMenu27519==='function'?surrogacyMenu27519:null,
 startDonor27519:typeof startDonor27519==='function'?startDonor27519:null,
 startSurrogacy27519:typeof startSurrogacy27519==='function'?startSurrogacy27519:null,
 fertilityMenu:typeof fertilityMenu==='function'?fertilityMenu:null,
 activitiesView:typeof activitiesView==='function'?activitiesView:null,
 waitCards60:typeof waitCards60==='function'?waitCards60:null
};
const ctx287={task:null,dest:null};
// Выбор числа эмбрионов — в окне, на сессию; в сохранение не пишется (в задачу — t.embryos287).
const draft287={embryos:1};

// ---------- Числа ----------
function seed287(){return String(s?.visualSeed33||s?.saveId||((s?.birthCountry||'')+'|'+(s?.name||'')));}
function h287(key){return typeof h2752==='function'?h2752('287|'+seed287()+'|'+key):.5;}
function step287(list,x,def){let v=def;for(const [k,val] of list||[])if(x>=k)v=val;return v;}
function twinRate287(cc){return (twinRates287[cc]||twinRates287.default).r;}
// Естественные шансы: p2 — двойня, p3 — тройня, mz2 — доля однояйцевых в двойне, mz3 — однояйцевая пара в тройне.
function naturalOdds287(cc,age){
 const mz=twinMZ287/1000,dz=Math.max(0,twinRate287(cc)-twinMZ287)/1000*step287(twinAgeDZ287,Number(age)||28,1);
 const p=mz+dz,p3=p*p*twinHellin287;
 return {p2:p-p3,p3,mz2:Math.min(1,mz/p),mz3:tripletMZ287.natural};
}
function embryoMax287(cc=s.country,year=s.year){return Math.max(1,Math.min(3,step287(embryoLaw287[cc]?.max,Number(year)||2025,3)));}
function embryos287(cc=s.country){return Math.max(1,Math.min(Number(draft287.embryos)||1,embryoMax287(cc)));}
function ivfGain287(base,k){const g=(ivfMulti287[k]||ivfMulti287[1]).gain;return g<=1?base:Math.max(base,Math.min(.75,base*g));}
function ivfOdds287(k,age){
 const t=ivfMulti287[k]||ivfMulti287[1],af=k>1?step287(ivfAge287,Number(age)||30,1):1;
 return {p2:t.p2*af,p3:t.p3*af,mz2:t.mz2,mz3:t.mz3};
}
// Бросок по зерну: сколько детей, кто из них однояйцевые (индексы), пол тех, кто не однояйцевый первому.
function rollMulti287(odds,key){
 const u=h287(key+'|n'),n=u<odds.p3?3:u<odds.p3+odds.p2?2:1;
 let mz=[];
 if(n===2&&h287(key+'|mz')<odds.mz2)mz=[0,1];
 if(n===3&&h287(key+'|mz')<odds.mz3)mz=[[0,1],[1,2],[0,2]][Math.floor(h287(key+'|pair')*3)%3];
 const g=[];for(let i=0;i<n;i++)g.push(h287(key+'|g'+i)<.512?'m':'f');
 return {n,mz,g};
}
// Пол i-го ребёнка: однояйцевый — как у старшего из однояйцевых, иначе по броску.
function gender287(plan,i,kids){const lead=plan.mz?.length&&plan.mz.includes(i)?plan.mz[0]:-1;return lead>=0&&lead<i&&kids[lead]?kids[lead].gender:plan.g[i]||'f';}

// ---------- План беременности героя ----------
function who287(id){return id==='player'?s:(s.people||[]).find(p=>p.id===id)||null;}
// Кто вынашивает. null — суррогатная мать или той, кто вынашивала, уже нет в живых (тогда без «Вы ждёте» у мужчины
// и без пустого имени: «Будет двойня»).
function mother287(b){
 if(b.via27519==='surrogacy')return null;
 if(b.carrier27519==='player')return s;
 if(b.carrier27519)return living(b.carrier27519)||null;
 if(s.gender==='f')return s;
 const p=b.parentId&&living(b.parentId);
 return p&&p.gender==='f'?p:null;
}
function plan287(b,task){
 if(!b||b.method!=='birth'||b.multi287)return;
 const m=mother287(b),age=m?m.age:30,cc=m===s?(s.birthCountry||s.country):(m?.birthCountry||m?.country||s.country);
 const ivf=!!(b.via27519&&b.via27519!=='adoption')||task?.kind==='fertility'&&task.method==='ivf';
 const k=ivf?Math.max(1,Math.min(3,Number(task?.embryos287)||1)):0;
 const key='b|'+s.clock.ticks+'|'+(b.parentId||'')+'|'+(b.due??'');
 b.multi287={...rollMulti287(ivf?ivfOdds287(k,age):naturalOdds287(cc,age),key),ivf:k};
}
if(twinsBase287.startBirth)startBirth=function(...args){
 const before=s?.familyLife?.birth;
 const out=twinsBase287.startBirth.apply(this,args);
 try{const b=s.familyLife?.birth;if(b&&b!==before)plan287(b,ctx287.task);}catch(e){console.error(e);}
 return out;
};
finishTask=function(t,...rest){
 const before=s?.familyLife?.birth,prev=ctx287.task;ctx287.task=t;
 try{return twinsBase287.finishTask.call(this,t,...rest);}
 finally{
  ctx287.task=prev;
  try{const b=s?.familyLife?.birth;if(b&&b!==before&&!b.multi287)plan287(b,t);}catch(e){console.error(e);}
 }
};

// ---------- Отметки набора ----------
function clone287(x){return x==null?x:JSON.parse(JSON.stringify(x));}
function mark287(kids,mz){
 const ids=kids.map(p=>p===s?'player':p.id);
 for(const p of kids)p.multi287=[...ids];
 if(!mz?.length)return;
 const lead=kids[mz[0]];if(!lead)return;
 try{if(typeof assignPortrait33==='function'&&lead!==s)assignPortrait33(lead);}catch(e){console.error(e);}
 const asset=typeof portraitAsset33==='function'?portraitAsset33(lead):null;
 for(const i of mz){
  const p=kids[i];if(!p)continue;
  p.mz287=lead===s?'player':lead.id;
  if(p===lead||p===s)continue;
  if(lead.origins)p.origins=[...lead.origins];
  if(asset&&lead.portrait33){p.portrait33={id:lead.portrait33.id,assigned:s.clock?.ticks??0,source:'twin287'};try{if(typeof rememberVisual49==='function')rememberVisual49(p,asset);}catch(e){}}
 }
}
// «Анна и Пётр», «Анна, Пётр и Ия».
function join287(list){list=list.filter(Boolean);return list.length<2?list.join(''):list.slice(0,-1).join(', ')+' и '+list.at(-1);}
function nameOf287(p){return p===s?[s.name,s.surname].filter(Boolean).join(' '):p?.name||'';}
function word287(text,vars){return String(text||'').replace(/\{(\w+)\}/g,(m,k)=>vars[k]??'');}
function kidsWords287(kids){
 const f=kids.filter(p=>p.gender==='f').length,m=kids.length-f;
 const num=n=>['','одна','две','три'][n]||String(n),numM=n=>['','один','два','три'][n]||String(n);
 if(!m)return num(f)+' дочери';
 if(!f)return numM(m)+(m===1?' сын':' сына');
 return (f===1?'дочь':num(f)+' дочери')+' и '+(m===1?'сын':numM(m)+' сына');
}
function mzText287(kids,mz){
 if(!mz?.length)return '';
 if(mz.length===kids.length)return twinWords287.mzNote;
 return word287(twinWords287.mzPairNote,{a:kids[mz[0]]?.name||'',b:kids[mz[1]]?.name||''});
}
// «Хронология» (timeline88) хранит снимок записи при log() — запись переписана, снимок следом.
function timelineSync287(e){const ev=e&&e.timeline88Id!=null&&s.timeline88?.events?.[e.timeline88Id];if(ev){ev.title=e.title;ev.text=e.text;}}
function cap287(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}

// ---------- Рождение у героя ----------
function bornMulti287(b,before){
 const plan=b.multi287;
 const A=s.people.find(p=>!before.has(p.id)&&p.role==='Ребенок'&&(p.parentId??null)===(b.parentId??null)&&(p.age||0)===0);
 if(!A)return;
 const parents=[s,living(b.parentId)].filter(Boolean),kids=[A];
 for(let i=1;i<plan.n;i++){
  const c=person('Ребенок',0,gender287(plan,i,kids),A.country);
  c.parentId=A.parentId;c.adopted49=false;c.birth49=clone287(A.birth49);
  if(typeof childBirthIdentity166==='function')childBirthIdentity166(c,parents);
  c.bond=75;s.people.push(c);enrichPerson(c);
  if(A.origin27519)c.origin27519=clone287(A.origin27519);
  if(A.birthCountry&&!c.birthCountry)c.birthCountry=A.birthCountry;
  try{if(typeof identity256==='function')identity256(c);}catch(e){}
  c.namePending256=true;
  const court=s.parent27519?.court;
  if(Array.isArray(court))for(const q of court.filter(q=>q.child===A.id))court.push({...q,child:c.id});
  kids.push(c);
 }
 mark287(kids,plan.mz);
 /* 275.75: пункт «Выбрать имена» сам время не останавливает (в «насыщенно» — через stop27563) */
 if(typeof stopSoft27575==='function'){for(const k of kids)stopSoft27575('childName256',k.id);}else s.clock.running=false;
 const ids=kids.map(p=>p.id);
 // Одна запись о рождении: «Анна и Пётр дома».
 const given=A.givenName166||String(A.name).split(' ')[0];
 const e=(s.log||[]).slice(0,15).find(e=>e&&!e.multi287&&(e.title===A.name+' дома'||String(e.title||'').startsWith(given+' ')&&/ дома$/.test(e.title||'')&&(e.year??s.year)===s.year));
 if(e){
  e.head287=plan.mz.length===kids.length?twinWords287.birthHeadMZ:twinWords287.birthHead[kids.length];
  e.mz287=[...plan.mz];
  e.tail287=twinWords287.birthTail[kids.length]||'';
  e.title=join287(kids.map(p=>p.name))+' дома';
  e.text=[e.head287+': '+kidsWords287(kids)+' — '+join287(kids.map(p=>p.name))+'.',mzText287(kids,plan.mz),e.tail287].filter(Boolean).join(' ');
  e.multi287=ids;timelineSync287(e);
 }
 const d=(s.log||[]).slice(0,15).find(e=>e&&e.title==='Документы ребёнка'&&!e.multi287);
 if(d){d.title=twinWords287.docsTitle;d.text=String(d.text||'').replace(/у ребёнка/g,'у детей').replace(/Дома (она|он) уже с вами\./,'Дома они уже с вами.');d.multi287=ids;timelineSync287(d);}
}
// «На УЗИ — двойня»: через три месяца после начала беременности.
function uzi287(){
 const b=s.familyLife?.birth,plan=b?.multi287;
 if(!plan||plan.n<2||b.told287||b.method!=='birth'||s.clock.ticks<(b.due??0)-6)return;
 b.told287=true;
 const m=mother287(b),n=plan.n;
 const lead=b.via27519==='surrogacy'?twinWords287.uziSurr[n]:m===s?twinWords287.uziMe[n]:m?.name?word287(twinWords287.uziHer[n],{name:m.name}):twinWords287.uziNone[n];
 log(twinWords287.uziTitle[n],lead+' '+twinWords287.uziTail[n],'Семья',true);
}
autonomousMonth=function(...args){
 const b=s?.familyLife?.birth,due=b&&b.method==='birth'&&b.multi287?.n>1&&s.clock&&s.clock.ticks>=b.due;
 const before=due?new Set(s.people.map(p=>p.id)):null;
 const out=twinsBase287.autonomousMonth.apply(this,args);
 if(before&&s.familyLife?.birth!==b)try{bornMulti287(b,before);}catch(e){console.error(e);}
 try{if(s&&!s.dead)uzi287();}catch(e){console.error(e);}
 return out;
};
if(twinsBase287.activitiesView)activitiesView=function(...args){
 let html=twinsBase287.activitiesView.apply(this,args);
 try{const b=s?.familyLife?.birth;if(b?.told287&&b.multi287?.n>1)html=String(html).replace('<h3>Ожидание ребёнка</h3>','<h3>'+twinWords287.waitTitle[b.multi287.n]+'</h3>');}catch(e){}
 return html;
};
// waitCards60 отдаёт готовый html строк расписания.
if(twinsBase287.waitCards60)waitCards60=function(...args){
 let html=twinsBase287.waitCards60.apply(this,args);
 try{const b=s?.familyLife?.birth;if(b?.told287&&b.multi287?.n>1&&typeof html==='string')html=html.replace('<strong>Ожидание ребёнка</strong>','<strong>'+twinWords287.waitTitle[b.multi287.n]+'</strong>');}catch(e){}
 return html;
};

// ---------- Рождение у родни и знакомых ----------
function npcPlan287(u,adopt){
 const a=living(u?.a),b=living(u?.b);
 if(adopt||!a||!b||a.gender===b.gender||!Number.isFinite(u.due)||u.due>s.clock.ticks||u.finished===s.clock.ticks)return null;
 if(u.status!=='together'&&!(u.status==='separated'&&typeof originalParents132==='function'&&originalParents132(u)))return null;
 const m=a.gender==='f'?a:b;
 return rollMulti287(naturalOdds287(m.birthCountry||m.country,m.age),'k|'+u.a+'|'+u.b+'|'+s.clock.ticks);
}
if(twinsBase287.birthKin27)birthKin27=function(u,adopt=false,...rest){
 let plan=null;try{plan=npcPlan287(u,adopt);}catch(e){console.error(e);}
 if(!plan||plan.n<2)return twinsBase287.birthKin27.call(this,u,adopt,...rest);
 const saved={due:u.due,finished:u.finished},calls=[],kids=[];
 const keepAnn=typeof announceSiblings274==='function'?announceSiblings274:null,keepPerson=person;
 if(keepAnn)announceSiblings274=function(list,parents,half){calls.push([list,parents,half]);};
 try{
  for(let i=0;i<plan.n;i++){
   if(i>0){u.due=saved.due;u.finished=saved.finished;const g=gender287(plan,i,kids);person=function(role,age,gender,...r){person=keepPerson;return keepPerson.call(this,role,age,g,...r);};}
   let p=null;try{p=twinsBase287.birthKin27.call(this,u,adopt,...rest);}finally{person=keepPerson;}
   if(!p)break;kids.push(p);
  }
 }finally{person=keepPerson;if(keepAnn)announceSiblings274=keepAnn;}
 try{if(kids.length>1)mark287(kids,plan.mz.filter(i=>i<kids.length).length>1?plan.mz:[]);}catch(e){console.error(e);}
 if(keepAnn&&calls.length)try{keepAnn(kids,calls[0][1],calls[0][2]);}catch(e){console.error(e);}
 return kids[0]||null;
};
// Братья и сёстры героя по плану 274 (близнецы 2%): та же отметка; однояйцевые — половина однополых.
if(twinsBase287.siblingBirth274)siblingBirth274=function(q,...rest){
 const kids=twinsBase287.siblingBirth274.call(this,q,...rest);
 try{if(Array.isArray(kids)&&kids.length>1)mark287(kids,kids[0].gender===kids[1].gender&&h287('sib|'+q.tick)<.5?[0,1]:[]);}catch(e){console.error(e);}
 return kids;
};

// ---------- Имена ----------
function choices287(p){
 const parents=childParents256(p);
 try{if(typeof withElder27511==='function')return withElder27511(childChoices256,null,[p,parents]);}catch(e){}
 return childChoices256(p,parents);
}
function namingGroup287(p){
 if(!p||!Array.isArray(p.multi287))return null;
 const g=p.multi287.map(id=>living(id)).filter(q=>q&&canNameChild256(q)&&q.namePending256);
 return g.length>=2?g:null;
}
if(twinsBase287.childNameMenu256)childNameMenu256=function(id,...rest){
 const g=namingGroup287(living(id));
 if(!g)return twinsBase287.childNameMenu256.call(this,id,...rest);
 return multiNameMenu287(g.map(p=>p.id));
};
function sur287(kids,opt,lead){
 const country=lead.birthCountry||lead.country;
 const want=opt.parts.join(opt.joiner||' ');
 return kids.map(k=>{
  const list=choices287(k);
  let o=list.find(x=>x.label===opt.label);
  if(!o&&typeof genderSurname256==='function')o=list.find(x=>x.parts.map(n=>genderSurname256(n,lead.gender,country)).join(x.joiner||' ')===want);
  return o||null;
 });
}
function multiNameMenu287(ids){
 const kids=ids.map(id=>living(id)).filter(p=>p&&canNameChild256(p));
 if(kids.length<2)return kids[0]?twinsBase287.childNameMenu256(kids[0].id):undefined;
 for(const k of kids)try{identity256(k);}catch(e){}
 const lead=kids[0],list=choices287(lead),n=kids.length;
 const count={f:0,m:0},labels=kids.map(k=>{const g=k.gender==='f'?'f':'m',same=kids.filter(x=>(x.gender==='f'?'f':'m')===g).length;const i=count[g]++;return same>1?twinOrdinal287[g][i]:g==='f'?'Дочь':'Сын';});
 const surnames=opt=>{const per=sur287(kids,opt,lead);return [...new Set(kids.map((k,i)=>per[i]?per[i].parts.join(per[i].joiner||' '):genderSurname256(opt.parts.join(opt.joiner||' '),k.gender,lead.birthCountry||lead.country)))].join(' / ');};
 const keepNames=[...new Set(kids.map(k=>k.surname))].join(' / ');
 show(twinWords287.menuTitle[n]||twinWords287.menuTitle[2],namingNote256(lead.birthCountry||lead.country),[]);
 const idList=esc(JSON.stringify(kids.map(k=>k.id)));
 $('#modal').innerHTML+=kids.map((k,i)=>`<label>Имя · ${esc(labels[i].toLowerCase())}<input id="twin-given287-${i}" maxlength="40" value="${esc(k.givenName166||String(k.name).split(' ')[0])}"></label>`).join('')+
  `<label>Фамилия<select id="twin-family287"><option value="-1">Оставить: ${esc(keepNames)}</option>${list.map((q,i)=>`<option value="${i}">${esc(q.label+' · '+surnames(q))}</option>`).join('')}</select></label>`+
  `<div class="options"><button onclick="saveMulti287(${idList},[...document.querySelectorAll('[id^=twin-given287-]')].map(e=>e.value),Number(document.querySelector('#twin-family287').value))">${esc(twinWords287.save)}</button>`+
  `<button onclick="saveMulti287(${idList},null,-1)">${esc(twinWords287.keep)}</button></div>`;
}
const nameRe287=/^\p{L}[\p{L}\p{M} '\-’]*$/u;
function norm287(x){return String(x||'').toLowerCase().replace(/ё/g,'е').trim();}
function saveMulti287(ids,givens,index){
 const kids=(ids||[]).map(id=>living(id)).filter(p=>p&&canNameChild256(p));
 if(kids.length<2){if(kids[0])return saveChildName256(kids[0].id,givens?.[0]??kids[0].givenName166,index);return false;}
 givens=kids.map((k,i)=>String(givens?.[i]??k.givenName166??String(k.name).split(' ')[0]).trim().replace(/\s+/g,' '));
 if(givens.some(g=>!g||g.length>40||!nameRe287.test(g))){toast(twinWords287.badName);return false;}
 if(new Set(givens.map(norm287)).size<givens.length){toast(twinWords287.sameName);return false;}
 const lead=kids[0],list=choices287(lead),opt=index>=0?list[index]:null,per=opt?sur287(kids,opt,lead):kids.map(()=>null);
 const country=lead.birthCountry||lead.country;
 const old=kids.map(k=>({name:k.name,given:k.givenName166||String(k.name).split(' ')[0],chosen:!!k.nameChosen256}));
 const keepLog=log;log=function(){};
 try{
  kids.forEach((k,i)=>{
   const o=per[i],idx=o?choices287(k).findIndex(x=>x.label===o.label&&x.parts.join('|')===o.parts.join('|')):-1;
   saveChildName256(k.id,givens[i],idx);
   // Варианта с той же фамилией у ребёнка нет (у старшего его убрали как повтор) — та же фамилия в его роде.
   if(opt&&idx<0&&typeof genderSurname256==='function'){
    const parts=opt.parts.map(n=>genderSurname256(n,k.gender,country));
    if(k.surname!==parts.join(opt.joiner||' ')){const g370=typeof pick370==='object'?pick370:{n:0};g370.n++;try{setPersonName256(k,givens[i],parts,opt.joiner||' ');}finally{g370.n--;}k.birthSurname256=k.surname;} // 370: имя, выбранное игроком, проверка «имя ≠ фамилия» (names27511.js) не трогает
   }
  });
 }finally{log=keepLog;}
 try{kids.forEach((k,i)=>{if(old[i].name!==k.name&&typeof patchRecent271==='function')patchRecent271(old[i].name,k.name);});}catch(e){}
 try{namedRecord287(kids,old,opt||list.find(o=>o.parts.join(o.joiner||' ')===lead.surname)||null);}catch(e){console.error(e);}
 save();closeModal();render();
 return true;
}
// Запись: свежая запись о рождении получает имена (одна запись), позже — «Близнецов назвали …».
function namedRecord287(kids,old,opt){
 const lead=kids[0],country=lead.birthCountry||lead.country,n=kids.length;
 const honors=kids.map(k=>{
  const g=k.givenName166||String(k.name).split(' ')[0];
  const h=typeof honor27521==='function'?honor27521(k,g):'';
  return h?g+': '+String(h).replace(/^Назвали /,'').replace(/^./,c=>c.toLowerCase()):'';
 }).filter(Boolean);
 let sur='';
 if(typeof surname27521==='function'){
  const parts=lead.surnameParts256?.length?lead.surnameParts256:[lead.surname],joiner=lead.surnameJoiner256||' ';
  sur=surname27521(lead,childParents256(lead),opt?.label||'',parts,joiner,country);
  const all=[...new Set(kids.map(k=>k.surname))];
  if(all.length>1)sur=sur.split(lead.surname).join(join287(all));
 }
 const first=old.every(o=>!o.chosen);
 const e=(s.log||[]).find(e=>e&&Array.isArray(e.multi287)&&e.title?.endsWith(' дома')&&kids.every(k=>e.multi287.includes(k.id))&&!e.named287&&s.year-(e.year??s.year)<=1);
 if(first&&e){
  e.title=join287(kids.map(k=>k.name))+' дома';
  const head=(e.head287||twinWords287.birthHead[n]||twinWords287.birthHead[2])+': '+join287(kids.map(k=>(k.gender==='f'?'дочь ':'сын ')+k.name))+'.';
  e.text=[head,mzText287(kids,e.mz287),...honors,sur,e.tail287||''].filter(Boolean).join(' ');
  e.named287=true;timelineSync287(e);
  return;
 }
 const changed=kids.some((k,i)=>norm287(k.givenName166||k.name)!==norm287(old[i].given))||old.some((o,i)=>o.name!==kids[i].name);
 if(!changed&&!first)return;
 log((twinWords287.namedTitle[n]||twinWords287.namedTitle[2])+join287(kids.map(k=>k.givenName166||String(k.name).split(' ')[0])),[...honors,sur].filter(Boolean).join(' '),'Семья');
}
function snoozedGroup287(g){
 const z=s?.notices59?.snoozed,t=s?.clock?.ticks??0;
 return !!z&&g.some(p=>(z['childName256:'+p.id]??-1)>t);
}
decisionItems24=function(...args){
 const items=twinsBase287.decisionItems24.apply(this,args);
 try{
  const seen=new Set(),out=[];
  for(const it of items||[]){
   if(it?.ref?.kind==='childName256'){
    const g=namingGroup287(living(it.ref.id));
    if(g){
     const key=g.map(p=>p.id).join('|');if(seen.has(key))continue;seen.add(key);
     // «×» откладывает пункт по id первого из набора — отложен любой из набора: отложена вся группа.
     if(snoozedGroup287(g))continue;
     // ids287 — карточка каждого из детей набора показывает «Ждёт вашего ответа» (asks2731).
     out.push({...it,ref:{...it.ref,id:g[0].id},q:g[0],ids287:g.map(p=>p.id),title:twinWords287.pick[g.length]||twinWords287.pick[2],note:join287(g.map(p=>p.name))});
     continue;
    }
   }
   out.push(it);
  }
  return out;
 }catch(e){console.error(e);return items;}
};

// ---------- Портрет однояйцевых ----------
if(twinsBase287.portraitImage34)portraitImage34=function(entity,...rest){
 const id=entity?.mz287;
 // Детские стадии 275.38/275.40 выбирают картинку по id человека — у однояйцевых он общий (старшего).
 if(id&&(entity===s?'player':entity.id)!==id)return twinsBase287.portraitImage34.call(this,{id,age:entity.age},rest.length?rest[0]:portraitAsset33(entity));
 return twinsBase287.portraitImage34.call(this,entity,...rest);
};

// ---------- Карточка ----------
function twinRow287(p){
 const self=p===s?'player':p?.id,ids=Array.isArray(p?.multi287)?p.multi287.filter(id=>id!==self):[];
 const others=ids.map(who287).filter(Boolean);
 if(!others.length)return null;
 const gone=others.filter(q=>q!==s&&!q.alive);
 const mz=p.mz287&&others.filter(q=>q.mz287===p.mz287);
 // Двойня: «однояйцевые» / «разнояйцевые», «не стало». Тройня: «однояйцевый близнец — Имя», «не стало: Имя».
 const note=ids.length===1?[mz?.length?twinWords287.rowMZ:twinWords287.rowDZ,gone.length?twinWords287.rowGone:''].filter(Boolean).join(' · '):
  [mz?.length?twinWords287.rowMZOne+' — '+join287(mz.map(nameOf287)):'',gone.length?twinWords287.rowGone+': '+join287(gone.map(nameOf287)):''].filter(Boolean).join(' · ');
 return {label:ids.length===1?twinWords287.rowTwin:twinWords287.rowTriplet,value:join287(others.map(nameOf287)),note};
}
for(const k of ['personBuild2731','childBuild2731'])if(twinsBase287[k]){
 const base=twinsBase287[k];
 window[k]=function(p,...rest){
  const card=base.call(this,p,...rest);
  // Верх карточки человека на телефоне не растёт (правило 277.1): у человека — в «Подробнее», у ребёнка — последней строкой.
  try{const row=twinRow287(p);if(row){
   if(k==='personBuild2731'&&Array.isArray(card?.more))card.more.unshift({title:row.label,text:row.value+(row.note?' · '+row.note:'')+'.'});
   else if(Array.isArray(card?.rows))card.rows.push(row);
  }}catch(e){console.error(e);}
  return card;
 };
}
// Общий день рождения взрослых близнецов.
if(twinsBase287.offerOccasion54)offerOccasion54=function(...args){
 const q=twinsBase287.offerOccasion54.apply(this,args);
 try{
  const host=q?.kind==='birthday'&&living(q.host);
  if(host&&Array.isArray(host.multi287)){
   const sibs=host.multi287.filter(id=>id!==host.id&&id!=='player').map(id=>living(id)).filter(p=>p&&p.age>=18);
   if(sibs.length){q.title=occasionNames54.birthday+' · '+join287([host,...sibs].map(p=>p.name));q.twins287=sibs.map(p=>p.id);for(const p of sibs)(p.lifeEvents54??={}).birthday=s.clock.ticks;}
  }
 }catch(e){console.error(e);}
 return q;
};
// Продолжение жизни за близнеца: отметки переходят (id прежнего героя и выбранного меняются местами, как в 274).
if(twinsBase287.transformLife274)transformLife274=function(F,O,R,deceasedId,...rest){
 const out=twinsBase287.transformLife274.call(this,F,O,R,deceasedId,...rest);
 try{
  const map={player:deceasedId,[R.id]:'player'},m=id=>Object.prototype.hasOwnProperty.call(map,id)?map[id]:id;
  if(Array.isArray(R?.multi287))F.multi287=R.multi287.map(m);
  if(R?.mz287)F.mz287=m(R.mz287);
 }catch(e){console.error(e);}
 return out;
};

// ---------- ЭКО: сколько эмбрионов переносить ----------
function pct287(x){x=Math.max(0,x)*100;return (x<10&&Math.round(x)!==x?x.toFixed(1).replace('.',','):String(Math.round(x)))+'%';}
function multiLine287(k,age){
 const o=ivfOdds287(k,age);
 return 'двойня — '+pct287(o.p2)+(o.p3>=.001?', тройня — '+pct287(o.p3):'');
}
function embryoWhy287(cc,max){
 const inC=typeof In27519==='function'?In27519(cc):'В этой стране';
 return word287(twinWords287.embryoWhy,{in:inC,max:max===1?'одного эмбриона':max===2?'двух эмбрионов':'трёх эмбрионов'});
}
// Варианты «Эмбрионов при переносе: N»: base — шанс цикла при одном эмбрионе, age — возраст той, кто вынашивает.
function embryoOpts287(cc,base,age,reopen){
 const max=embryoMax287(cc),cur=embryos287(cc);
 return [1,2,3].map(k=>{
  const off=k>max;
  return {label:twinWords287.embryoLabel+k,disabled:off,why:off?embryoWhy287(cc,max):'',
   hint:off?'':(cur===k?twinWords287.embryoChosen+' · ':k===1?twinWords287.embryoUsual+' · ':'')+'шанс '+Math.round(ivfGain287(base,k)*100)+'% · '+multiLine287(k,age),
   fn:()=>{draft287.embryos=k;reopen();}};
 });
}
function embryoRow287(cc,age){
 const k=embryos287(cc);
 return {label:twinWords287.embryoRow,value:multiLine287(k,age),note:word287(twinWords287.embryoNote,{k})};
}
// Подменить show на один вызов окна с этим заголовком: добавить варианты и строку карточки 273.
function withShow287(title,edit,run){
 const old=show;
 const tmp=function(t,text,opts,...more){
  show=old;
  if(t===title)try{
   const r=edit(text,opts||[]);text=r.text;opts=r.opts;
   if(r.row&&typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'){
    const nb=nextCard273.build;
    nextCard273.build=function(...a){const card=nb.apply(this,a);try{card.settings=[...(card.settings||[]),new RegExp('^'+twinWords287.embryoLabel)];const i=(card.rows||[]).findIndex(x=>x.label==='Срок');card.rows.splice(i>=0?i+1:card.rows.length,0,r.row);}catch(e){console.error(e);}return card;};
   }
  }catch(e){console.error(e);}
  return old.call(this,t,text,opts,...more);
 };
 show=tmp;
 try{return run();}finally{if(show===tmp)show=old;}
}
function insertBefore287(opts,re,extra){const i=opts.findIndex(o=>o&&re.test(String(o.label||'')));const at=i>=0?i:Math.max(0,opts.length-1);return [...opts.slice(0,at),...extra,...opts.slice(at)];}
// Шанс цикла — с выбранным числом эмбрионов; по нему же ставится задача.
if(twinsBase287.conceptionChance)conceptionChance=function(method,p,...rest){
 const base=twinsBase287.conceptionChance.call(this,method,p,...rest);
 return method==='ivf'?ivfGain287(base,embryos287(s.country)):base;
};
if(twinsBase287.donorChance27519)donorChance27519=function(carrier,...rest){
 return ivfGain287(twinsBase287.donorChance27519.call(this,carrier,...rest),embryos287(ctx287.dest||s.country));
};
if(twinsBase287.donorQuote27519)donorQuote27519=function(x,dest,...rest){
 const prev=ctx287.dest;ctx287.dest=dest;
 try{const q=twinsBase287.donorQuote27519.call(this,x,dest,...rest);if(q)q.embryos287=embryos287(dest);return q;}finally{ctx287.dest=prev;}
};
if(twinsBase287.surrQuote27519)surrQuote27519=function(x,dest,...rest){
 const q=twinsBase287.surrQuote27519.call(this,x,dest,...rest);
 if(q){q.chance=ivfGain287(q.chance,embryos287(dest));q.embryos287=embryos287(dest);}
 return q;
};
function femaleAge287(p){return s.gender==='f'?s.age:p&&p.gender==='f'?p.age:s.age;}
if(twinsBase287.fertilityMenu)fertilityMenu=function(method,...rest){
 if(method!=='ivf')return twinsBase287.fertilityMenu.call(this,method,...rest);
 return withShow287('Цикл ЭКО',(text,opts)=>{
  const p=currentPartner(),age=femaleAge287(p),cc=s.country,k=embryos287(cc);
  const main=opts.find(o=>o&&o.label==='Оплатить цикл ЭКО');
  if(main&&typeof main.fn==='function'){const f=main.fn;main.fn=function(...z){const n=s.clock.tasks.length,r=f.apply(this,z);const t=s.clock.tasks.slice(n).find(t=>t.kind==='fertility'&&t.method==='ivf');if(t)t.embryos287=k;return r;};}
  const base=twinsBase287.conceptionChance?twinsBase287.conceptionChance('ivf',p):.3;
  const extra=embryoOpts287(cc,base,age,()=>fertilityMenu('ivf'));
  const i=opts.indexOf(main);
  return {text:String(text||'')+' '+word287(twinWords287.embryoText,{k:k===1?'один эмбрион':k===2?'два эмбриона':'три эмбриона',p2:pct287(ivfOdds287(k,age).p2),p3:ivfOdds287(k,age).p3>=.001?', тройня — '+pct287(ivfOdds287(k,age).p3):''}),opts:i>=0?[...opts.slice(0,i+1),...extra,...opts.slice(i+1)]:[...opts,...extra]};
 },()=>twinsBase287.fertilityMenu.call(this,method,...rest));
};
// Страна клиники в окне — как у карточки 275.19 (best): дома, если можно, иначе самая дешёвая подходящая за границей.
function donorDest287(){
 try{
  const x=pair27519(),law=law27519(),c=draft27519.carrier||'player';
  const ok=donorDests27519().filter(d=>!donorWhy27519(x,d,c)&&(d===s.country||!donorHomeOk27519(x,law)));
  const quote=twinsBase287.donorQuote27519||donorQuote27519;
  return ok.map(d=>quote(x,d,c)).sort((a,b)=>a.cost-b.cost)[0]?.dest||s.country;
 }catch(e){return s.country;}
}
// Кнопка страны, где закон урезает выбранное число эмбрионов, говорит об этом в подсказке: «в Канаде — не больше двух эмбрионов».
function embryoCut287(cc){
 const want=Math.max(1,Math.min(3,Number(draft287.embryos)||1)),max=embryoMax287(cc);
 return want>max?word287(twinWords287.embryoCut,{in:in27519(cc),max:max===1?'одного эмбриона':'двух эмбрионов'}):'';
}
function cutHints287(opts,re,dests){
 for(const o of opts){
  if(!o||o.disabled||!re.test(String(o.label||'')))continue;
  const d=dests.find(d=>o.label.endsWith(' · '+in27519(d)));
  const cut=d&&embryoCut287(d);if(cut)o.hint=[o.hint,cut].filter(Boolean).join(' · ');
 }
 return opts;
}
if(twinsBase287.donorMenu27519)donorMenu27519=function(...args){
 const prev=ctx287.dest;
 // Подсказки «Вынашиваете вы / Вынашивает …» (donorChance27519) — по стране клиники, как карточка и кнопка.
 ctx287.dest=donorDest287();
 try{
  return withShow287('Донорское ЭКО',(text,opts)=>{
   const cc=donorDest287(),carrier=draft27519.carrier||'player',age=age27519(carrier);
   const base=twinsBase287.donorChance27519?twinsBase287.donorChance27519(carrier):.3;
   opts=cutHints287(opts,/^Начать цикл · /,donorDests27519());
   return {text,opts:insertBefore287(opts,/^Начать цикл · /,embryoOpts287(cc,base,age,()=>donorMenu27519())),row:embryoRow287(cc,age)};
  },()=>twinsBase287.donorMenu27519.apply(this,args));
 }finally{ctx287.dest=prev;}
};
if(twinsBase287.surrogacyMenu27519)surrogacyMenu27519=function(...args){
 return withShow287('Суррогатное материнство',(text,opts)=>{
  let cc=s.country,base=.7;
  try{const x=pair27519(),best=surrBest27519(x);if(best)cc=best.dest;const raw=twinsBase287.surrQuote27519(x,cc,draft27519.bio||'player');if(raw)base=raw.chance;}catch(e){}
  opts=cutHints287(opts,/^Начать программу · /,surrDests27519());
  return {text,opts:insertBefore287(opts,/^Начать программу · /,embryoOpts287(cc,base,30,()=>surrogacyMenu27519())),row:embryoRow287(cc,30)};
 },()=>twinsBase287.surrogacyMenu27519.apply(this,args));
};
// Число эмбрионов — в задачу программы (по стране клиники).
for(const k of ['startDonor27519','startSurrogacy27519'])if(twinsBase287[k]){
 const base=twinsBase287[k];
 window[k]=function(d,...rest){
  const n=s.clock.tasks.length,r=base.call(this,d,...rest);
  try{if(r){const t=s.clock.tasks.slice(n).find(t=>t.kind==='parent27519');if(t)t.embryos287=embryos287(d);}}catch(e){console.error(e);}
  return r;
 };
}
// Выбор числа эмбрионов — на одну жизнь: новая жизнь и открытие другой начинают с одного.
for(const k of ['start','loadCharacter'])if(typeof window[k]==='function'){
 const base=window[k];
 window[k]=function(...args){draft287.embryos=1;ctx287.task=null;ctx287.dest=null;return base.apply(this,args);};
}
