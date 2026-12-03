'use strict';
// Сборка 293 «Что за заказ»: творческое предложение называет, на что вы соглашаетесь. Только тексты: деньги, шансы,
// сроки и механика не меняются, случайные числа игры не тратятся (выбор — h2752: зерно жизни + id предложения).
//
// Виды предложений (все живут в creative47().applications / creative47().offers и открываются окном offerMenu47):
//  - подборка «Заказы и кастинги» (creativeMarket47 + creativeBrief184/262), заявка → «Предложение по творческому проекту»;
//  - заказчик вернулся / рекомендация (clientInvitation50);
//  - приглашение в кинопроект после работы (cinemaInvitation191 + projectStory269: название и сюжет 271);
//  - приглашение в смежный проект (creativeBridge193).
// План работы — тот же, что 275.2 пишет в задачу (t.plan2752) и в карточку (details60.v2752): он считается для
// предложения сразу (o.plan293 = makePlan2752 по id предложения, у кинопроекта — название и сюжет projectStory269),
// а при согласии становится планом задачи. Поэтому название, жанр, сюжет, роль и уровень одни и те же в окне, в «Ожидают
// ответа», в «Истории» (приглашение, договор, «Работа добавлена в портфолио») и в карточке работы. Слова — x293 плана,
// таблицы — creative293-data.js. Подписи кнопок и заголовки окон не меняются: дописываются текст окна, раздел «Проект»,
// подсказки и строки карточки.
// Подключение: после twins287.js, последним перед bootstrap61.js.

const creativeBase293={usedTitles2752,planForTask2752,creativeMarket47,offerMenu47,acceptCreative47,finishTask,decisionItems24,
 workDetail60,creativeTrackMenu47,cinemaInvitation191:typeof cinemaInvitation191==='function'?cinemaInvitation191:null,
 creativeBridge193:typeof creativeBridge193==='function'?creativeBridge193:null,clientInvitation50:typeof clientInvitation50==='function'?clientInvitation50:null};

// Ошибка текста не ломает игру: остаётся прежний текст, ошибка — в window.__errors293 (её читает проверка).
function safe293(fn,fallback=null){
 try{return fn();}
 catch(e){(window.__errors293??=[]).push(String(e?.stack||e));return fallback;}
}
function cap293(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function dot293(t){t=String(t||'').trim();return !t||/[.!?…]$/.test(t)?t:t+'.';}
function pickRow293(rows,text){for(const [re,v] of rows||[])if(re.test(String(text||'')))return v;return null;}
const liveApp293=['submitted','offered','active'];

// ---------- что за предложение ----------
function offerKey293(o){return o?.specialty184||pickRow293(offerKeyGuess293[o?.track],o?.title)||null;}
// Уровень: level184; у заказчика без уровня — ступень по требованиям (навык 45 — вторая ступень, как в clientInvitation50).
function offerLevel293(o){return Math.max(1,Math.min(6,Number(o?.level184)||((o?.skill||0)>=45?2:1)));}
function appOf293(o){
 if(!o)return null;
 const apps=creative47().applications;
 return apps.find(a=>a.offer===o)||apps.find(a=>a.offer?.id===o.id)||null;
}
// Возраст героя, когда пришло предложение: персонаж роли не взрослеет вместе с героем, пока текст перечитывают.
function ageAt293(o,a){
 const at=o?.created??a?.tick??s.clock.ticks;
 return Math.max(18,Math.floor((s.age||18)-Math.max(0,s.clock.ticks-at)/12));
}
function story293(plan,o){
 const own=o?.project269;
 const sid=plan?.story||own?.id,x=sid&&typeof storyLookup271==='function'?storyLookup271(sid):null;
 if(own?.synopsis&&(!x||own.id===sid))return {genre:x?.genre||null,synopsis:own.synopsis,keywords:x?.legacy?[]:(x?.keywords||[]),legacy:!!x?.legacy};
 return x||null;
}
function play293(plan){return plan?.play&&typeof catalog245!=='undefined'?catalog245.plays.find(p=>p.id===plan.play):null;}

// Слова о проекте: what (название с родовым словом), genre, format, kind (жанр и формат), plot, part (вы в проекте),
// partShort, prestige. Считается из плана и предложения; хранится в плане (x293), чтобы текст не менялся со временем.
function extras293(plan,o,a){
 const track=plan.track||o.track,nk=plan.nk,key=offerKey293(o)||plan.key,L=offerLevel293(o),id=plan.k293||o.id||plan.title;
 const st=story293(plan,o),play=play293(plan),title=String(o.title||'');
 const x={what:phrase2752(nk,plan.title,'n'),genre:'',format:'',plot:'',part:'',partShort:'',prestige:''};
 const series=track==='cinema'&&/сериал/i.test(title),doc=track==='cinema'&&/документальн/i.test(title);
 // Жанр.
 if(play)x.genre=genreWords293.play[String(typeof playMeta286!=='undefined'&&playMeta286[play.id]||'d')[0]]||'драма';
 else if(doc||['poems','transPoems'].includes(nk))x.genre='';
 else if(track==='music'&&nk!=='score')x.genre=pickH2752(genreWords293.music,id+'|genre293');
 else if(st?.genre)x.genre=(track==='cinema'||nk==='score'?genreWords293.film:['play','comic','cycle','miniatures'].includes(nk)?genreWords293.stage:genreWords293.book)[st.genre]||String(st.genre).toLowerCase();
 else if(track==='finearts')x.genre=pickH2752(genreWords293.finearts,id+'|genre293');
 // Формат.
 if(track==='cinema'||nk==='score')x.format=doc?formatWords293.cinema.doc:series?formatWords293.cinema.series:formatWords293.cinema[L>=3?'full':'short'];
 else if(track==='theatre')x.format=pickRow293(formatWords293.theatre,title)||'';
 else if(track==='literature')x.format=pickRow293(formatWords293.literature,title)||'';
 else if(track==='music')x.format=formatWords293.music[nk]||'';
 if(series)x.what='сериал '+qt2752(plan.title);
 if(play&&plan.author)x.what+=' ('+plan.author+')';
 if(track==='translation'){
  const own=typeof country16!=='undefined'?country16[o.country||s.country]?.[0]:null,langs=fromLangs293.filter(l=>l[0]!==own);
  const from=pickH2752(langs,id+'|lang293');
  if(from)x.what+=' '+from[1];
 }
 // Сюжет или темы.
 const W=offerWords293.plot,synopsis=play?.summary||st?.synopsis||'';
 const plotLabel=play?W.show:nk==='film'?W.film:nk==='score'?W.score:nk==='play'?W.play:['cover','pictures','comic','translation','transStory','book'].includes(nk)?W.book:nk==='story'?W.story:null;
 if(doc){}/* документальный — не по выдуманному сюжету */
 else if(synopsis&&plotLabel&&!(st?.legacy&&!o.project269))x.plot=plotLabel+': '+dot293(typeof storyFirstSentence271==='function'?storyFirstSentence271(synopsis):synopsis);
 else if(st?.keywords?.length&&track!=='journalism')x.plot=W.themes+': '+orderH2752(st.keywords,id+'|themes293').slice(0,3).join(', ')+'.';
 // Кто вы в проекте.
 if(key==='acting'&&track==='cinema'){
  const r=h2752(id+'|size293'),size=L<=2?(r<.3?'lead':r<.8?'second':'cameo'):(r<.12?'lead':r<.62?'second':'cameo');
  const age=ageAt293(o,a),band=age<30?'young':age<50?'mid':'old',who=pickH2752(filmCharacters293[s.gender==='f'?'f':'m'][band],id+'|who293');
  x.partShort=roleSizes293[size];x.part=x.partShort+(who?' — '+who:'');
 }else if(track==='theatre'&&(!key||key==='acting')&&plan.role){
  const i=play?.roles?.indexOf(plan.role)??-1;
  x.partShort=roleSizes293[i===0?'first':i>0&&i<3?'main':'second'];x.part=x.partShort+' — '+plan.role;
 }else{
  const row=offerParts293[track+':'+key];
  if(row)x.part=x.partShort=row[L>=3&&row[1]?1:0];
 }
 // Уровень проекта.
 const P=prestige293,line=series&&L>=3?P.cinemaSeries:(P[track]||[])[Math.min(L,(P[track]||[]).length)-1]||'';
 const tie=o.network50?.kind==='referral'?P.referral:o.network50?.kind==='repeat'?P.repeat:'';
 x.prestige=[line,tie].filter(Boolean).join(', ');
 x.kind=[x.genre,x.format].filter(Boolean).join(', ');
 return x;
}
// План предложения: тот же makePlan2752, что у задачи, по id предложения; у кинопроекта 269 — его название и сюжет.
function buildPlan293(o,a){
 const plan=makePlan2752(o.id,o.track,o.title,offerKey293(o),null,offerLevel293(o),o.country);
 if(o.project269?.title){
  plan.title=o.project269.title;
  if(o.project269.id&&storyById271.has(o.project269.id))plan.story=o.project269.id;else delete plan.story;
 }
 plan.k293=o.id;
 plan.x293=extras293(plan,o,a);
 return plan;
}
function withX293(plan,o,a){
 if(!plan)return null;
 if(plan.x293)return plan;
 return {...plan,x293:safe293(()=>extras293(plan,o||{track:plan.track},a))||{}};
}
function taskOf293(id){return id&&(s.clock.tasks.find(t=>t.id===id)||s.taskArchive05?.find(t=>t.id===id))||null;}
// Главная точка: план предложения. У принятого — план задачи или работы (как их видит 275.2); иначе — свой, один раз.
function offerPlan293(o,a=appOf293(o)){
 if(!o||!o.track)return null;
 if(a?.task){
  const t=taskOf293(a.task);
  if(t?.plan2752)return withX293(t.plan2752,o,a);
  const w=creative47().works.find(w=>w.id===a.task);
  if(w?.details60?.v2752)return withX293(w.details60.v2752,o,a);
 }
 if(o.plan293&&o.plan293.k293&&o.plan293.k293!==o.id)delete o.plan293;/* копия чужого предложения с новым id */
 if(o.plan293)return o.plan293.x293?o.plan293:withX293(o.plan293,o,a);
 const x=creative47(),twin=[...x.applications.map(a=>a.offer),...(x.offers||[])].find(z=>z&&z!==o&&z.id===o.id&&z.plan293);
 o.plan293=twin?twin.plan293:buildPlan293(o,a);
 return o.plan293;
}
function offerX293(o,a){return safe293(()=>offerPlan293(o,a)?.x293)||null;}

// Тексты из слов x293. Одна и та же строка о проекте — в окне, записи и карточке.
function whatLine293(x){return cap293(x.what)+(x.kind?' — '+x.kind:'');}
function about293(x,{plot=true}={}){
 if(!x)return '';
 return [dot293(whatLine293(x)),x.prestige?dot293(cap293(x.prestige)):'',plot?x.plot:'',x.part?dot293(offerWords293.part+': '+x.part):''].filter(Boolean).join(' ');
}
function short293(x){return x?cap293(x.what)+(x.partShort?', '+x.partShort:''):'';}
function rows293(x,client=false){
 const W=offerWords293,plot=x.plot?x.plot.split(': '):null;
 return [fact20(W.what,whatLine293(x)),...(x.prestige?[fact20(W.level,cap293(x.prestige))]:[]),
  ...(plot?[fact20(plot[0],plot.slice(1).join(': '))]:[]),...(x.part?[fact20(W.part,cap293(x.part))]:[])];
}

// ---------- 275.2: план задачи берётся из предложения; занятые названия — и у предложений ----------
usedTitles2752=function(except=null,...rest){
 const used=creativeBase293.usedTitles2752.call(this,except,...rest);
 safe293(()=>{
  const x=creative47();
  for(const a of x.applications)if(liveApp293.includes(a.status)&&a.offer?.plan293?.title&&a.offer.id!==except&&a.id!==except)used.add(a.offer.plan293.title);
  for(const o of x.offers||[])if(o.plan293?.title&&o.id!==except)used.add(o.plan293.title);
 });
 return used;
};
planForTask2752=function(t,...rest){
 if(t&&t.kind==='creativeWork47'&&!t.plan2752&&t.offer47)safe293(()=>{
  const o=t.offer47,a=creative47().applications.find(a=>a.id===t.application47)||null;
  const own=o.plan293&&(!o.plan293.k293||o.plan293.k293===o.id)?o.plan293:null,p=own||(o.track?buildPlan293(o,a):null);
  if(p){o.plan293=p;t.plan2752=p;}
 });
 return creativeBase293.planForTask2752.call(this,t,...rest);
};

// ---------- подборка: план у каждого предложения сразу (подборка и так создаётся при открытии) ----------
creativeMarket47=function(...args){
 const out=creativeBase293.creativeMarket47.apply(this,args);
 safe293(()=>{for(const o of creative47().offers||[])if(!o.plan293||o.plan293.k293!==o.id)offerPlan293(o,null);});
 return out;
};

// ---------- окно предложения: текст и раздел «Проект» ----------
offerMenu47=function(id,application=false,...rest){
 const c=creative47(),a=application?c.applications.find(a=>a.id===id):null,o=a?.offer||c.offers.find(o=>o.id===id);
 const x=o&&offerX293(o,a);
 if(!x)return creativeBase293.offerMenu47.call(this,id,application,...rest);
 const showBase=show;
 show=function(title,text,...more){
  show=showBase;
  safe293(()=>{
   const secs=nextDetail20?.sections;
   if(Array.isArray(secs)){
    const old=secs.find(g=>g?.title===offerWords293.section),rows=rows293(x);
    if(old)old.rows=rows;else secs.unshift(section20(offerWords293.section,rows));
   }
   // 269 ставил в начало текста «Название». Сюжет — его заменяет строка о проекте.
   const p269=o.project269?`«${o.project269.title}». ${o.project269.synopsis}\n`:'';
   if(p269&&String(text).startsWith(p269))text=String(text).slice(p269.length);
   text=about293(x)+'\n'+text;
  });
  return showBase.call(this,title,text,...more);
 };
 try{return creativeBase293.offerMenu47.call(this,id,application,...rest);}finally{show=showBase;}
};

// ---------- «Ожидают ответа»: что за проект — в подсказке пункта (заголовок пункта прежний) ----------
decisionItems24=function(...args){
 const items=creativeBase293.decisionItems24.apply(this,args);
 return items.map(i=>{
  if(i?.ref?.kind!=='creative47')return i;
  const a=creative47().applications.find(a=>a.id===i.ref.id),x=a&&offerX293(a.offer,a);
  return x?{...i,note:short293(x)+' · '+offerWords293.pending}:i;
 });
};

// ---------- подборка «Заказы и кастинги»: что за проект — в подсказке кнопки (подпись прежняя) ----------
function marketHints293(fn){
 return function(...args){
  const showBase=show;
  show=function(title,text,opts,...more){
   show=showBase;
   if(/^Предложения · /.test(String(title))&&Array.isArray(opts))safe293(()=>{
    const offers=creative47().offers||[];
    opts=opts.map(b=>{
     const o=offers.find(o=>b?.label===o.title+' · '+money(o.fee)),x=o&&offerX293(o,null);
     return x?{...b,hint:short293(x)+(b.hint?' · '+b.hint:'')}:b;
    });
   });
   return showBase.call(this,title,text,opts,...more);
  };
  try{return fn.apply(this,args);}finally{show=showBase;}
 };
}
creativeTrackMenu47=function(track,...rest){
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  if(Array.isArray(opts))opts=opts.map(b=>b&&/^Заказы и кастинги/.test(String(b.label||''))&&typeof b.fn==='function'?{...b,fn:marketHints293(b.fn)}:b);
  return showBase.call(this,title,text,opts,...more);
 };
 try{return creativeBase293.creativeTrackMenu47.call(this,track,...rest);}finally{show=showBase;}
};

// ---------- записи: новые строки «Истории» внутри одного вызова ----------
function fresh293(fn){
 const first=s.log[0],out=fn(),added=[];
 for(const e of s.log){if(e===first)break;added.push(e);}
 return {out,added};
}
// Приглашение в кинопроект (191 + 269): тот же проект, жанр, уровень, роль.
if(creativeBase293.cinemaInvitation191)cinemaInvitation191=function(work,...rest){
 const c=creative47(),before=new Set(c.applications.map(a=>a.id));
 const {out,added}=fresh293(()=>creativeBase293.cinemaInvitation191.call(this,work,...rest));
 safe293(()=>{
  const a=c.applications.find(a=>!before.has(a.id)&&a.offer?.sourceWork191===work?.id);
  if(!a)return;
  const plan=offerPlan293(a.offer,a),x=plan?.x293,e=added.find(e=>e.title==='Приглашение в новый проект');
  if(!x||!e)return;
  const rest=about293({...x,what:'',kind:''}).replace(/^\.\s*/,'');
  e.text=`После работы «${work.title}» вам предлагают проект ${qt2752(plan.title)}${x.kind?' — '+x.kind:''}. ${rest?rest+' ':''}Ответить можно в разделе «Портфолио и заказы».`;
 });
 return out;
};
// Смежный проект (193): к записи — что за проект.
if(creativeBase293.creativeBridge193)creativeBridge193=function(work,...rest){
 const c=creative47(),before=new Set(c.applications.map(a=>a.id));
 const {out,added}=fresh293(()=>creativeBase293.creativeBridge193.call(this,work,...rest));
 safe293(()=>{
  const a=c.applications.find(a=>!before.has(a.id)&&a.offer?.bridge193),x=a&&offerX293(a.offer,a),e=added.find(e=>e.title==='Приглашение в смежный проект');
  if(x&&e)e.text=dot293(e.text)+' '+about293(x);
 });
 return out;
};
// Заказчик вернулся или порекомендовал (50).
if(creativeBase293.clientInvitation50)clientInvitation50=function(...args){
 const {out,added}=fresh293(()=>creativeBase293.clientInvitation50.apply(this,args));
 safe293(()=>{
  const a=out,x=a?.offer&&offerX293(a.offer,a),tail=a?.offer?a.offer.title+'. Условия нужно принять отдельно.':null;
  const e=x&&added.find(e=>['Заказчик вернулся','Рекомендация новому заказчику'].includes(e.title)&&e.text.endsWith(tail));
  if(e)e.text=e.text.slice(0,e.text.length-tail.length)+a.offer.title+'. '+about293(x)+' Условия нужно принять отдельно.';
 });
 return out;
};
// Ответ на заявку или пробы: «Предложение по творческому проекту».
finishTask=function(t,...rest){
 const review=t?.kind==='creativeReview47'&&creative47().applications.find(a=>a.id===t.application47);
 if(!review||review.status!=='submitted')return creativeBase293.finishTask.call(this,t,...rest);
 const {out,added}=fresh293(()=>creativeBase293.finishTask.call(this,t,...rest));
 safe293(()=>{
  const a=review,head=a.offer.title+': ',e=a.status==='offered'&&added.find(e=>e.title==='Предложение по творческому проекту'&&e.text.startsWith(head));
  const x=e&&offerX293(a.offer,a);
  if(x)e.text=a.offer.title+'. '+about293(x)+' '+cap293(e.text.slice(head.length));
 });
 return out;
};
// Договор принят: та же строка о проекте (без сюжета — он уже был в предложении) и условия.
acceptCreative47=function(id,...rest){
 const a0=creative47().applications.find(a=>a.id===id);
 if(a0?.status==='offered'&&!a0.task)safe293(()=>offerPlan293(a0.offer,a0));
 const {out,added}=fresh293(()=>creativeBase293.acceptCreative47.call(this,id,...rest));
 if(out)safe293(()=>{
  const a=creative47().applications.find(a=>a.id===id),o=a?.offer,x=o&&offerX293(o,a);
  const e=x&&added.find(e=>e.title==='Творческий договор принят'&&e.text.startsWith(o.title));
  if(e)e.text=o.title+'. '+about293(x,{plot:false})+' Условия: '+o.hours+' ч/нед., '+o.duration+' мес., '+money(o.fee)+' после завершения.';
 });
 return out;
};

// ---------- карточка работы: проект, уровень, сюжет, кто вы — те же строки ----------
function workX293(w){
 if(!w||w.kind==='book')return null;
 const a=creative47().applications.find(a=>a.task===w.id);
 if(!a?.offer)return null;
 const m=workMeta60(w),plan=m?.v2752?withX293(m.v2752,a.offer,a):null;
 return plan?.x293||null;
}
workDetail60=function(id,...rest){
 const w=creative47().works.find(w=>w.id===id),x=safe293(()=>workX293(w));
 if(!x)return creativeBase293.workDetail60.call(this,id,...rest);
 const showBase=show;
 show=function(...args){
  show=showBase;
  safe293(()=>{
   const facts=nextDetail20?.sections?.[0]?.rows;
   if(!Array.isArray(facts))return;
   const mine=rows293(x),drop=lab=>{const i=facts.findIndex(f=>f?.label===lab);if(i>=0)facts.splice(i,1);};
   // 275.2 «Роль» (театр) — теперь с размером роли, строкой «Вы в проекте» не повторяется; «Пьеса» 275.2 остаётся;
   // «Темы» 275.2 — то же, что «Темы» 293.
   const role=facts.findIndex(f=>f?.label==='Роль');
   if(role>=0&&x.part){facts[role]=fact20('Роль',cap293(x.part));const k=mine.findIndex(r=>r.label===offerWords293.part);if(k>=0)mine.splice(k,1);}
   if(/^Темы: /.test(x.plot))drop('Темы');
   if(w.story189?.synopsis){const j=mine.findIndex(r=>/^(Сюжет|О чём)/.test(r.label));if(j>=0)mine.splice(j,1);}
   const g=facts.findIndex(f=>f?.label==='Жанр');
   if(g>=0&&x.kind)facts[g]=fact20('Жанр',cap293(x.kind));
   const at=facts.findIndex(f=>f?.label==='Название');
   facts.splice(at>=0?at+1:0,0,...mine);
  });
  return showBase.apply(this,args);
 };
 try{return creativeBase293.workDetail60.call(this,id,...rest);}finally{show=showBase;}
};
