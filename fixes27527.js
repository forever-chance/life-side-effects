'use strict';
/* 275.27: «Люди» — друзья, приятели и архив знакомых (подключён после fixes27517.js, перед windows273.js).
   1. Повышение до «Друга» — только с личным временем: 6+ касаний, близость 60+ и минимум две личные встречи
      (p.personal27527). Хранимая роль у существующих людей не меняется; у уже ставших друзьями счётчика нет и не нужно.
   2. Экран «Люди»: «Друзья» — живая дружба, «Приятели и давние друзья» — остальные с ролью «Друг», подпись над именем
      по состоянию дружбы (только текст на экране).
   3. Большие группы: чипы по кругам (выбор помнится в браузере, в сохранение не пишется).
   4. Архив: знакомые, о которых давно не слышно, уходят в свёрнутую группу «Архив» (archived27527 — вычисляется на лету,
      роль не меняется) и не попадают в выборки событий; редкая весточка из прошлого возвращает человека из архива.
   Дальше: списки «Знакомые», счётчики групп — по новой группировке. */

const FRIEND_ROLES27527=['Знакомство','Знакомый'];
const BIG_GROUP27527=12;
const CHIP_GROUPS27527=['friends','friendsOld27527','contacts','archive27527'];

// ---------- Время и последний контакт ----------
function tick27527(){return s?.clock?.ticks??0;}
function silentYears27527(p){return Math.max(1,Math.floor((tick27527()-contactTick27527(p))/12));}
// Последний контакт: касания общения, плановые встречи, звонки, год последней встречи (старое поле), весточка и «Написать».
// Если ничего не записано, отсчёт — от месяца, когда эта сборка впервые заметила человека (p.since27527).
function contactTick27527(p){
 const now=tick27527();let t=-Infinity;
 const take=v=>{if(Number.isFinite(v))t=Math.max(t,v);};
 take(p?.social17?.last);take(p?.contactTick05);take(p?.personalLast27527);take(p?.return27527);
 if(Number.isFinite(p?.lastVisit)&&p.lastVisit>1000&&Number.isFinite(s?.year))take(now-(s.year-p.lastVisit)*12);
 if(!Number.isFinite(t))take(Number.isFinite(p?.since27527)?p.since27527:now); // ничего не записано — с месяца, когда человека впервые заметили
 return Number.isFinite(t)?Math.min(t,now):now;
}

// ---------- Круги: открытые и закрытые ----------
let ctxCache27527=null;
function clubNames27527(){return new Set(Object.values(typeof clubsCatalog19!=='undefined'?clubsCatalog19:{}).map(c=>c?.name).filter(Boolean));}
function ctx27527(){
 const sig=[s.saveId,tick27527(),s.country,(()=>{try{return residenceCity();}catch(e){return '';}})(),s.job?.title||'',s.job?.company||'',
  (()=>{try{return path16().study?.id||'';}catch(e){return '';}})(),s.studyTrack?.id||'',s.age<18?s.school?.type||'':'',
  (s.clubs19?.memberships||[]).map(m=>m.id+m.status).join(','),(typeof currentPartner==='function'?currentPartner()?.id:'')||''].join('|');
 if(ctxCache27527&&ctxCache27527.sig===sig)return ctxCache27527;
 const open=new Set();
 try{if(typeof circleScopes48==='function')for(const sc of circleScopes48())open.add(sc.key);}catch(e){}
 try{const w=circleContext19('Работа');if(w)open.add(w);const u=circleContext19('Учеба');if(u)open.add(u);}catch(e){}
 const clubs=new Set();
 for(const m of s.clubs19?.memberships||[])if(m.status!=='left'&&typeof clubsCatalog19!=='undefined'&&clubsCatalog19[m.type])clubs.add(clubsCatalog19[m.type].name);
 let home='';try{home='neighbors:'+s.country+':'+residenceCity();}catch(e){}
 const partner=typeof currentPartner==='function'?currentPartner():null;
 ctxCache27527={sig,open,clubs,home,partnerKey:partner?'partner:'+partner.id:null,clubAll:clubNames27527()};
 return ctxCache27527;
}
// {open, closed}: сколько кругов человека ещё живы и сколько закрылись (школа после выпуска, работа после ухода, кружок после выхода).
function circleState27527(p){
 const c=ctx27527(),keys=new Set([...Object.keys(p.contexts48||{}),...(p.circles19||[]).map(x=>x.key)]);
 for(const l of p.social17?.circles||[])if(c.clubAll.has(l))keys.add(l);
 let open=0,closed=0;
 for(const key of keys){
  if(typeof key!=='string')continue;
  if(/^(work|study|school|course):/.test(key)){c.open.has(key)?open++:closed++;}
  else if(key.startsWith('partner:')){key===c.partnerKey?open++:closed++;}
  else if(key.startsWith('neighbors:')){if(key!==c.home)closed++;}
  else if(c.clubAll.has(key)){c.clubs.has(key)?open++:closed++;}
 }
 return{open,closed};
}

// ---------- Живая дружба ----------
function liveFriend27527(p){
 if(!p?.alive||p.role!=='Друг')return false;
 let st='';try{st=socialStage17(p);}catch(e){return false;}
 return(st==='Дружба'||st==='Близкая дружба')&&tick27527()-contactTick27527(p)<=24;
}
function friendKind27527(p){ // 'close' | 'live' | 'old' | 'acq'
 if(liveFriend27527(p))return socialStage17(p)==='Близкая дружба'?'close':'live';
 const n=p.social17?.meetings||0,st=(()=>{try{return socialStage17(p);}catch(e){return '';}})();
 return(st==='Дружба'||st==='Близкая дружба'||st==='Давнее знакомство'||p.social17?.inactive||n>=6)?'old':'acq';
}
function friendLabel27527(p){
 const f=p.gender==='f',k=friendKind27527(p);
 return k==='close'?(f?'Близкая подруга':'Близкий друг'):k==='live'?(f?'Подруга':'Друг'):k==='old'?(f?'Давняя подруга':'Давний друг'):(f?'Приятельница':'Приятель');
}

// ---------- Архив ----------
function exempt27527(p){
 if(p.married||p.cohabit)return true;
 try{const pr=currentPartner();if(pr&&pr.id===p.id)return true;}catch(e){}
 if((s.circle||[]).includes(p.id))return true;
 if((s.pending||[]).some(q=>q&&(q.id===p.id||q.personId===p.id||q.targetId===p.id)))return true;
 if((s.clock?.tasks||[]).some(t=>t&&!['completed','cancelled'].includes(t.state)&&[t.targetId,t.person53,t.candidateId,t.visit62,t.companion,t.person].includes(p.id)))return true;
 if((s.social49?.invitations||[]).some(q=>q&&['offered','active'].includes(q.status)&&(q.host===p.id||(q.members||[]).includes(p.id))))return true;
 return false;
}
function farFromYou27527(p){
 if(p.country!==s.country)return true;
 let city='';try{city=residenceCity();}catch(e){}
 return !!(p.city18&&city&&p.city18!==city);
}
// В архиве ли человек. Роль не меняется; любой новый контакт (контакт обновляет социальные метки) возвращает его сам.
function archived27527(p){
 if(!p||!s||!s.people||p.id==='player'||!s.clock)return false;
 if(p.role!=='Друг'&&!FRIEND_ROLES27527.includes(p.role))return false;
 if(!p.alive)return p.role!=='Друг';
 if(exempt27527(p))return false;
 const now=tick27527(),age=now-contactTick27527(p);
 if(p.role==='Друг')return !liveFriend27527(p)&&age>=60;
 const cs=circleState27527(p);
 if(cs.open>0)return false;
 if(age>=36)return true;
 if(cs.closed>0&&age>=12)return true;
 const pl=s.place27527;
 if(pl&&Number.isFinite(pl.since)&&now-pl.since>=24&&farFromYou27527(p)&&contactTick27527(p)<pl.since)return true;
 return false;
}
function archiveGroup27527(p){return archived27527(p)||!p.alive;} // в «Архив» экрана: и умершие знакомые

// ---------- Группы на экране «Люди» ----------
const groupsBase27527=familyRelationGroups166;
familyRelationGroups166=function(){
 const gs=groupsBase27527.apply(this,arguments),out=[],arch=[];
 for(const g of gs){
  if(g.id==='friends'){
   const live=g.list.filter(liveFriend27527),rest=g.list.filter(p=>!liveFriend27527(p));
   const keep=[],gone=[];for(const p of rest)(archived27527(p)?gone:keep).push(p);
   arch.push(...gone);
   out.push({...g,list:live},{id:'friendsOld27527',label:'Приятели и давние друзья',list:keep});
  }else if(g.id==='contacts'){
   const keep=[];for(const p of g.list)(archiveGroup27527(p)?arch:keep).push(p);
   out.push({...g,list:keep});
  }else out.push(g);
 }
 arch.sort((a,b)=>Number(b.alive)-Number(a.alive)||contactTick27527(b)-contactTick27527(a)||String(a.name).localeCompare(String(b.name),'ru'));
 out.push({id:'archive27527',label:'Архив',list:arch});
 return out;
};

// ---------- Чипы по кругам ----------
function circleCats27527(p){
 const out=new Set(),c=ctx27527();let work=false,study=false;
 const keys=[...Object.keys(p.contexts48||{}),...(p.circles19||[]).map(x=>x.key)];
 for(const k of keys){
  if(typeof k!=='string')continue;
  if(k.startsWith('work:')){work=true;let t='';try{t=circles48().scopes?.[k]?.title||'';}catch(e){}out.add(t?'Работа · '+t:'Работа');}
  else if(k.startsWith('school:'))out.add('Школа');
  else if(k.startsWith('study:')){study=true;out.add('Учёба');}
  else if(k.startsWith('course:'))out.add('Курсы');
  else if(k.startsWith('neighbors:'))out.add('Соседи');
  else if(k.startsWith('partner:'))out.add('Через партнёра');
 }
 for(const l of p.social17?.circles||[]){
  if(c.clubAll.has(l))out.add('Кружок · '+l);
  else if(l==='Работа'&&!work)out.add('Работа');
  else if(l==='Учеба'&&!study)out.add('Учёба');
  else if(l==='Соседи')out.add('Соседи');
  else if(l==='Круг партнера')out.add('Через партнёра');
  else if(l==='Друзья друзей')out.add('Друзья друзей');
  else if(/^Совместные поездки|^В гостях/.test(l))out.add('Поездки');
  else if(/^Творческие заказы/.test(l))out.add('Заказы');
 }
 for(const x of p.circles19||[])if(c.clubAll.has(x.key))out.add('Кружок · '+x.key);
 if(!out.size)out.add('Другое');
 return[...out];
}
let chipMem27527={};
function chipKey27527(){return 'life27527-chips-'+(s?.saveId||'');}
function chipGet27527(gid){
 try{const raw=localStorage.getItem(chipKey27527());if(raw){const o=JSON.parse(raw);if(o&&typeof o==='object')chipMem27527[chipKey27527()]=o;}}catch(e){}
 return (chipMem27527[chipKey27527()]||{})[gid]||'';
}
function chipSet27527(gid,value){
 const k=chipKey27527(),o={...(chipMem27527[k]||{})};if(value)o[gid]=value;else delete o[gid];chipMem27527[k]=o;
 try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}
}
function setChip27527(gid,enc){chipSet27527(gid,enc?decodeURIComponent(enc):'');try{render();}catch(e){const el=document.querySelector('#contact-results64');if(el&&typeof contactResults64==='function')el.innerHTML=contactResults64();}}
function chipsHtml27527(gid,list,sel){
 const count=new Map();for(const p of list)for(const k of circleCats27527(p))count.set(k,(count.get(k)||0)+1);
 const cats=[...count.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ru'));
 const chip=(label,key,n)=>'<button type="button" class="chip27527" aria-pressed="'+(sel===key)+'" onclick="setChip27527(\''+gid+'\',\''+encodeURIComponent(key)+'\')">'+esc(label)+' · '+n+'</button>';
 return '<div class="chips27527" role="group" aria-label="Круг общения">'+chip('Все','',list.length)+cats.map(([k,n])=>chip(k,k,n)).join('')+'</div>';
}

contactResults64=function(){
 const f=contactState64(),active=!!(f.name||f.country||f.city);
 const groups=familyRelationGroups166().map(g=>({...g,list:g.list.filter(p=>contactMatches64(p,f))}));
 const count=s.people.filter(p=>contactMatches64(p,f)).length;
 return '<p class="sub" role="status">Показано: '+count+' из '+s.people.length+'</p>'+(count?'<div class="relationship-groups">'+groups.filter(g=>g.list.length).map(g=>{
  let list=g.list,chips='';
  if(CHIP_GROUPS27527.includes(g.id)&&list.length>BIG_GROUP27527){
   const all=list;let sel=chipGet27527(g.id);
   if(sel&&!all.some(p=>circleCats27527(p).includes(sel)))sel='';
   chips=chipsHtml27527(g.id,all,sel);
   if(sel)list=all.filter(p=>circleCats27527(p).includes(sel));
  }
  const body=chips+list.map(p=>npcCard(p,false)).join('');
  return active?'<section class="contact-group64"><h3>'+esc(g.label)+' · '+list.length+'</h3>'+body+'</section>':disclosure('people-'+g.id,g.label,body,list.length).replace('<details ',g.id==='parents'?'<details open ':'<details ');
 }).join('')+'</div>':'<p class="note">Никого не найдено. Попробуйте другое имя или сбросьте фильтры.</p>');
};
(function style27527(){
 if(typeof document==='undefined'||document.getElementById('fixes27527-style'))return;
 const st=document.createElement('style');st.id='fixes27527-style';
 st.textContent='.chips27527{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 12px;max-width:100%}.chip27527{border:1px solid var(--line,#d9cbc5);border-radius:999px;padding:5px 10px;font-size:12px;line-height:1.3;max-width:100%;white-space:normal;text-align:left;overflow-wrap:anywhere}.chip27527[aria-pressed="true"]{background:var(--ink,#352f2d);color:var(--paper,#f7f0eb);border-color:var(--ink,#352f2d)}';
 (document.head||document.documentElement).appendChild(st);
})();

// ---------- Подпись над именем и «Написать» ----------
const cardBase27527=npcCard;
npcCard=function(p,...args){
 let html=cardBase27527.call(this,p,...args);
 if(!p||p.id==='player')return html;
 if(p.role==='Друг'&&p.alive&&!(typeof sideRelationship63==='function'&&sideRelationship63(p.id))){
  const label=friendLabel27527(p),plain=p.gender==='f'?'Подруга':'Друг';
  html=html.replace(/<div class="eyebrow">([^<]*)<\/div>/,(m,inner)=>{
   const parts=inner.split(' · ');
   return parts[0]===esc(plain)?'<div class="eyebrow">'+[esc(label),...parts.slice(1)].join(' · ')+'</div>':m;
  });
 }
 if(p.alive&&!s.dead&&archived27527(p)){
  const note='<p class="sub">В архиве · не общались '+years(silentYears27527(p))+'</p>';
  const btn='<button class="small" onclick="writeOld27527(\''+esc(p.id)+'\')">Написать</button>';
  html=html.includes('<div class="btns">')?html.replace('<div class="btns">',note+'<div class="btns">'+btn):html.replace(/<\/article>\s*$/,note+'<div class="btns">'+btn+'</div></article>');
 }
 return html;
};
const detailBase27527=personDetail;
personDetail=function(id){
 detailBase27527.apply(this,arguments);
 const p=living(id);
 if(p&&!s.dead&&archived27527(p)){const d=$('#modal');if(d&&d.open)d.innerHTML+='<button onclick="writeOld27527(\''+esc(p.id)+'\')">Написать</button>';}
};
// Контакт без встречи: сообщение. Возвращает человека из архива (обновляется последний контакт), встречей не считается.
function touchContact27527(p,silent=false){
 const t=tick27527();
 if(p.social17){p.social17.last=t;p.social17.inactive=false;}
 p.contactTick05=t;p.return27527=t;
 if(!silent)remember(p,'написали друг другу после долгого перерыва');
}
function writeOld27527(id){
 const p=living(id);if(!p||s.dead)return;
 if(!archived27527(p)){toast('Вы уже на связи.');return;}
 touchContact27527(p);
 p.bond=clamp((p.bond||0)+2);
 try{rel(p,{trust:1});}catch(e){}
 toast(p.name+': вы написали первым. Ответ пришёл тёплый.');
 if(typeof closeModal==='function'&&$('#modal')?.open)closeModal();
 save();try{render();}catch(e){}
}

// ---------- Повышение до «Друга»: только с личным временем ----------
function promote27527(p){
 if(p&&FRIEND_ROLES27527.includes(p.role)&&(p.social17?.meetings||0)>=6&&(p.bond||0)>=60&&(p.personal27527||0)>=2)p.role='Друг';
}
function personalAdd27527(p){
 if(!p||!p.alive)return;
 p.personal27527=(p.personal27527||0)+1;p.personalLast27527=tick27527();
 promote27527(p);
}
const touchBase27527=socialTouch17;
let touchCtx27527=null; // {id} — касание внутри личной встречи (события друзей)
socialTouch17=function(p,source){
 if(!p)return touchBase27527.apply(this,arguments);
 const orig=p.role,acq=FRIEND_ROLES27527.includes(orig);
 if(acq)p.role='​'+orig; // база повышает только тех, чья роль — «Знакомый» / «Знакомство»; повышаем сами
 let r;
 try{r=touchBase27527.apply(this,arguments);}finally{if(acq)p.role=orig;}
 if(touchCtx27527&&touchCtx27527.id===p.id)p.personal27527=(p.personal27527||0)+1,p.personalLast27527=tick27527();
 if(acq)promote27527(p);
 return r;
};
const stageBase27527=socialStage17;
socialStage17=function(p){
 const st=stageBase27527.apply(this,arguments);
 return (st==='Дружба'||st==='Близкая дружба')&&FRIEND_ROLES27527.includes(p?.role)&&(p.personal27527||0)<2?'Приятельство':st;
};
// Личная встреча — время вдвоём или с несколькими близкими: «Выделить время», «Чаще видеться», дружеские встречи
// (кино, выставка, настолки, ужин, «Позвать к себе»), приглашения знакомых (прогулка, кофе, созвон), совместный проект,
// наставничество и разговор после дел, поездка, гости, праздник у человека, занятия с другом из событий.
function personalTarget27527(t){
 switch(t.kind){
  case 'visit':case 'talk':return t.targetId;
  case 'meeting53':return t.person53;
  case 'socialVisit49':{const q=(s.social49?.invitations||[]).find(q=>q.id===t.socialInvite49);return q?.host;}
  case 'occasion54':{const q=(s.events54?.invitations||[]).find(q=>q.id===t.occasion54);return q?.host;}
  case 'circleTask48':{const q=(s.social48?.invitations||[]).find(q=>q.id===t.event48);return q&&['project','mentor','meeting'].includes(q.kind)&&q.successful?q.person:null;}
  default:return null;
 }
}
const finishBase27527=finishTask;
finishTask=function(t){
 const was=t?.state;
 const r=finishBase27527.apply(this,arguments);
 if(t&&was!=='completed'&&t.state==='completed'){
  const id=personalTarget27527(t),p=id&&living(id);
  if(p&&FRIEND_ROLES27527.concat('Друг').includes(p.role))personalAdd27527(p);
 }
 return r;
};
const circleTouchBase27527=circleTouch48;
circleTouch48=function(p,title){
 const r=circleTouchBase27527.apply(this,arguments);
 if(p&&/^(Совместные поездки|В гостях|Связь после переезда|Жизнь после переезда)/.test(String(title||'')))personalAdd27527(p);
 return r;
};
if(typeof catalogChoice245==='function'&&typeof friendshipEvents247!=='undefined'){
 const choiceBase27527=catalogChoice245;
 catalogChoice245=function(id,choiceId){
  let rec=null;try{rec=catalogState245().events.find(q=>q.id===id);}catch(e){}
  const on=rec&&friendshipEvents247.includes(rec.event);
  if(on)touchCtx27527={id:rec.person};
  try{return choiceBase27527.apply(this,arguments);}finally{touchCtx27527=null;}
 };
}

// ---------- Архивные не участвуют в выборках событий ----------
const localBase27527=localSocial19;
localSocial19=function(p,...a){return localBase27527.call(this,p,...a)&&!archived27527(p);};
const rosterBase27527=seedRoster19;
seedRoster19=function(m){
 const roster=rosterBase27527.call(this,m);
 return roster.map(slot=>{
  const p=slot.personId&&s.people.find(x=>x.id===slot.personId);
  return p&&archived27527(p)?newClubMember19(m):slot;
 });
};
function cut27527(name){
 if(typeof globalThis[name]!=='function')return;
 const base=globalThis[name];
 globalThis[name]=function(...a){const r=base.apply(this,a);return Array.isArray(r)?r.filter(p=>!(p&&p.role&&archived27527(p))):r;};
}
for(const n of ['socialHosts49','occasionHosts54',/* 275.30: romance54Candidates — такой функции нет; романы отсекает romanceEligible18 ниже */'affairCandidates54','travelCompanions52','settlingLocal51'])cut27527(n);
if(typeof settlingOld51==='function'){
 const oldBase=settlingOld51;
 settlingOld51=function(run){const r=oldBase.apply(this,arguments);if(!r||!archived27527(r))return r;const alt=s.people.filter(p=>p.alive&&p.age>=18&&p.country===run.from&&['Мать','Отец','Брат','Сестра','Друг','Знакомый','Знакомство'].includes(p.role)&&!archived27527(p)).sort((a,b)=>(b.bond||0)-(a.bond||0))[0];return alt||null;};
}
if(typeof romanceEligible18==='function'){
 const romBase=romanceEligible18;
 romanceEligible18=function(p){return romBase.apply(this,arguments)&&!archived27527(p);};
}
if(typeof catalogFriend245==='function'){
 const catBase=catalogFriend245;
 catalogFriend245=function(p){return catBase.apply(this,arguments)&&!archived27527(p);};
}

// ---------- Месяц: метка «замечен», место жизни, весточка из прошлого ----------
const monthBase27527=autonomousMonth;
autonomousMonth=function(){
 const r=monthBase27527.apply(this,arguments);
 try{month27527();}catch(e){console.error(e);}
 return r;
};
function placeKey27527(){let c='';try{c=residenceCity();}catch(e){}return s.country+'|'+c;}
function month27527(){
 if(!s||s.dead||!s.people||!s.clock)return;
 const t=tick27527();
 for(const p of s.people)if(p.since27527===undefined)p.since27527=t;
 const key=placeKey27527();
 if(!s.place27527||typeof s.place27527!=='object')s.place27527={key,since:t};
 else if(s.place27527.key!==key)s.place27527={key,since:t};
 nostalgia27527(t);
}
const nostalgiaVariants27527={
 school:[['нашла старое фото с выпускного','нашёл старое фото с выпускного'],['вспомнила школьные годы и ваш класс','вспомнил школьные годы и ваш класс']],
 study:[['вспомнила, как вы вместе сдавали сессию','вспомнил, как вы вместе сдавали сессию'],['нашла конспекты с ваших лекций','нашёл конспекты с ваших лекций']],
 work:[['вспомнила, как вы вместе работали','вспомнил, как вы вместе работали'],['разбирала бумаги и нашла общую фотографию с работы','разбирал бумаги и нашёл общую фотографию с работы']],
 club:[['нашла снимок с ваших занятий','нашёл снимок с ваших занятий'],['вспомнила, как вы вместе ходили на занятия','вспомнил, как вы вместе ходили на занятия']],
 far:[['узнала, что вы теперь живёте далеко друг от друга, и захотела поздороваться','узнал, что вы теперь живёте далеко друг от друга, и захотел поздороваться'] /* 275.30: уехать мог и знакомый */,['вспомнила о вас и решила написать через расстояние','вспомнил о вас и решил написать через расстояние']],
 friend:[['перебирала старые письма и вспомнила, как вы дружили','перебирал старые письма и вспомнил, как вы дружили']],
 other:[['наткнулась на старую переписку','наткнулся на старую переписку'],['вспомнила вас по случайной фотографии','вспомнил вас по случайной фотографии']]
};
function nostalgiaKind27527(p){
 if(p.role==='Друг')return 'friend';
 const keys=[...Object.keys(p.contexts48||{}),...(p.circles19||[]).map(x=>x.key)];
 if(keys.some(k=>/^school:/.test(k)))return 'school';
 if(keys.some(k=>/^(study|course):/.test(k)))return 'study';
 if(keys.some(k=>/^work:/.test(k)))return 'work';
 const c=ctx27527();
 if([...(p.social17?.circles||[]),...keys].some(k=>c.clubAll.has(k)))return 'club';
 if(farFromYou27527(p))return 'far';
 return 'other';
}
// Не чаще раза в 12–24 месяца: одна запись через шлюз режиссёра (зарисовка), случайные числа — h2752, игровых не тратится.
function nostalgia27527(t){
 const n=s.nostalgia27527??={last:-100};
 if(t-n.last<12)return;
 if(h2752('nost27527|'+t)>.11)return;
 const pool=s.people.filter(p=>p.alive&&archived27527(p)&&p.id!=='player'&&p.age>=(s.age<18?0:16));
 if(!pool.length)return;
 const p=orderH2752(pool.map(x=>x.id),'nost27527pick|'+t).map(id=>pool.find(x=>x.id===id))[0];
 if(!p)return;
 const yrs=silentYears27527(p),f=p.gender==='f',kind=nostalgiaKind27527(p);
 const pair=pickH2752(nostalgiaVariants27527[kind],'nost27527v|'+p.id+'|'+t),detail=f?pair[0]:pair[1];
 const text=p.name+' '+(f?'написала':'написал')+(yrs<=1?' впервые за год: ':' впервые за '+years(yrs)+': ')+detail+'.';
 const head=s.log[0];
 log('Весточка · '+p.name,text,'Общение');
 if(s.log[0]===head)return; // режиссёр не пустил запись — человек остаётся в архиве, попробуем позже
 n.last=t;
 touchContact27527(p,true);
 remember(p,'написал'+(f?'а':'')+' впервые за '+years(yrs));
 p.bond=clamp((p.bond||0)+2);
}
