'use strict';
// Сборка 289 «Детство: подростковые риски и побег из дома» (просьбы владелицы 86 и 88, часть 73; тексты приняты 02.12 —
// docs/plans/childhood/texts-0212.md, данные стран — childhood-table.js). Таблицы и тексты — childhood289-data.js, классы
// окон, записей, пункта и мыслей — строками в director277-data.js, окна открывает звено childhood289-win.js (до шлюза).
//
// 1. Пробы 16–17: сцены (компания, вейп, свободная квартира, старший друг, семейный стол, «как в прошлый раз») →
//    попробовать / отказаться / сделать вид. Проба ≠ привычка: сила — та же habits78 (у взрослого повтор считается в
//    пределах 4 мес., у подростка — 9), привычка с силы 3, «это уже привычка» — мысль 277.1 с 18 лет. Где достали — по
//    закону страны (teenLaw289). Родители могут узнать — реакция по типу (черты 277.2, ценности, норма страны), копит
//    напряжение «родитель — подросток» (p.tension289 у родителя: одно поле на пару). Герой-родитель: ребёнок 16–17
//    пришёл пьяным, пахнет сигаретами, звонок из школы.
// 2. Беременность 16–17: только между ровесниками (подростковая пара romance54), только факт. «Что делать» — оставить
//    (обычный путь рождения: s.familyLife.birth → childBirthIdentity166), прервать (закон страны и возраст, согласие
//    родителей), усыновление; сказать ли родителям; реакция — помочь / давить / выгнать (→ п. 3). Герой-парень — окно
//    «Две полоски» от девушки. Герой-родитель — «Разговор на кухне».
// 3. Побег и выгон: долго высокое напряжение (от 60 три месяца) + черты + повод (долгий конфликт, каминг-аут при
//    строгих родителях, беременность, отчим или мачеха, компания, ультиматум); куда — друг, бабушка, старший брат или
//    сестра, партнёр, служба помощи (helpServices289); «Что дальше» — вернуться молча / поговорить / жить у бабушки до
//    18 (опека: placeChild140 → «Живёте у бабушки», через полгода «Бабушка стала опекуном»), примирение через годы или
//    никогда. Герой-родитель: ребёнок не пришёл домой, «Уходи».
// 4. Мысли подростка и родителя — источники 277.1 (candidateList2771, still2771, acts2771).
// До 16 лет ничего этого нет. Случайные числа игры модуль не тратит: шансы и выбор — h2752; где игра сама зовёт
// случайность (новый человек, rel), — под calm289. Старое сохранение: состояние заводится в первом месяце, событий
// задним числом нет, новый отчим «давно». Продолжение 274: напряжение и опека бабушки переносятся.

const child289Base={autonomousMonth,decisionItems24,decisionRecord24,decisionActive24,openDecision24,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,topic270:typeof topic270==='function'?topic270:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

// ---------- Общее ----------
function tick289(){return s?.clock?.ticks??0;}
function h289(key){return typeof h2752==='function'?h2752('289|'+key):.5;}
function pick289(list,key){return list?.length?list[Math.floor(h289(key)*list.length)%list.length]:undefined;}
// Игра сама зовёт Math.random (новый человек, rel → enrichPerson): на время вызова — свой генератор от месяца.
function calm289(fn){
 const keep=Math.random;let a=((tick289()*2654435761)^0x2890289)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel289(p,d){if(p)calm289(()=>rel(p,d));}
function she289(){return s?.gender==='f';}
function nm289(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
function forms289(p){
 if(!p)return {R:'',r:'',G:'',D:'',T:'',A:''};
 const f=roleCases289[p.role];if(f)return f;
 const n=nm289(p);return {R:n,r:n,G:n,D:n,T:n,A:n};
}
// [м|ж] — герой; <м|ж> — человек o.p (или o.fem); {N} имя; роль родителя — o.F (forms289).
function fill289(text,o={}){
 const p=o.p||null,fem=o.fem!=null?!!o.fem:!!p&&p.gender==='f',F=o.F||{};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she289()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fem?f:m)
  .replace(/\{N\}/g,o.N??nm289(p)).replace(/\{SG\}/g,o.SG??'')
  .replace(/\{R\}/g,F.R??'').replace(/\{r\}/g,F.r??'').replace(/\{G\}/g,o.G??F.G??'').replace(/\{D\}/g,o.D??F.D??'')
  .replace(/\{T\}/g,F.T??'').replace(/\{A\}/g,F.A??'').replace(/\{C\}/g,o.C??'').replace(/\{Y\}/g,o.Y??'')
  .replace(/\{X\}/g,o.X??'').replace(/\{W\}/g,o.W??'');
}
function rec289(id,o={},extra=''){
 const r=texts289[id];if(!Array.isArray(r))return;
 log(fill289(r[0],o),fill289(r[1],o)+(extra?' '+extra:''),'Взросление',!!o.major);
}
function plural289(n,[a,b,c]){const x=Math.abs(n)%100,y=x%10;return x>10&&x<20?c:y===1?a:y>=2&&y<=4?b:c;}
function teen289(){return !!s&&!s.dead&&s.age>=16&&s.age<18;}
function freq289(){try{return typeof freq277==='function'?freq277('child289'):1;}catch(e){return 1;}}
function traitIds289(p){
 if(!p)return [];
 try{if(typeof traitIds2772==='function')return traitIds2772(p);}catch(e){}
 return p.character43?.ids||[];
}
function has289(p,id){return traitIds289(p).includes(id);}
function busy289(type){
 return (s.pending||[]).some(q=>q?.type===type)||(s.director277?.g?.held||[]).some(h=>h?.q?.type===type);
}
function local289(p){return !!p&&p.alive&&p.country===s.country&&(!p.city18||p.city18===residenceCity());}
function cc289(){return s?.country||'nl';}

// ---------- Состояние ----------
// Старое сохранение и новая жизнь: состояние заводится в первом месяце (или при первом окне); всё, что уже было
// (отчим, мачеха), — давно; событий задним числом нет, напряжение — от прежних ссор (не выше 30).
function child289(){
 if(!s)return null;
 if(!s.child289||typeof s.child289!=='object'){
  s.child289={v:1,since:tick289(),scene:-99,tries:{},found:null,foundQ:null,preg:null,pregLast:null,run:null,runLast:null,
   guard:null,recon:null,out:null,step:null,offer:null,st:{scenes:0,tries:0,found:0,preg:0,run:0,thrown:0,grandma:0,kidWin:0,kidPreg:0,kidRun:0}};
  const st=s.child289;
  try{const x=stepNow289();if(x)st.step={id:x.id,parent:x.parent,t:-99};}catch(e){}
 }
 const st=s.child289;
 st.tries??={};st.st??={};
 return st;
}
function atHome289(){return s?.housing?.mode==='parents';}
function parents289(){
 const list=typeof parents17==='function'?parents17():(s.people||[]).filter(p=>p.alive&&['Мать','Отец'].includes(p.role));
 return list.filter(p=>p&&p.alive);
}
function homeParents289(){return atHome289()?parents289().filter(local289):[];}
function grand289(){
 const all=(s.people||[]).filter(p=>p.alive&&['Бабушка','Дедушка'].includes(p.role));
 return all.filter(local289).sort((a,b)=>(b.bond||0)-(a.bond||0))[0]||all.filter(p=>p.country===s.country).sort((a,b)=>(b.bond||0)-(a.bond||0))[0]||null;
}
function friend289(){
 return (s.people||[]).filter(p=>p.alive&&['Друг','Знакомый'].includes(p.role)&&Math.abs((p.age||0)-s.age)<=2&&local289(p)&&(p.bond||0)>=30&&!(typeof kin27==='function'&&kin27(p)))
  .sort((a,b)=>(b.role==='Друг')-(a.role==='Друг')||(b.bond||0)-(a.bond||0))[0]||null;
}
function older289(){
 return (s.people||[]).filter(p=>p.alive&&p.age>=18&&p.age<=23&&local289(p)&&['Друг','Знакомый','Брат','Сестра','Двоюродный брат','Двоюродная сестра'].includes(p.role))
  .sort((a,b)=>(b.bond||0)-(a.bond||0))[0]||null;
}
function sibling289(){
 return (s.people||[]).filter(p=>p.alive&&['Брат','Сестра'].includes(p.role)&&p.age>=18&&p.country===s.country)
  .sort((a,b)=>local289(b)-local289(a)||(b.bond||0)-(a.bond||0))[0]||null;
}
// Новый партнёр родителя, с которым вы живёте (agency55.partner, не второй родитель).
function stepNow289(){
 const ps=parents289(),care=ps.find(p=>s.housing?.occupant===p.id)||(atHome289()?ps.find(local289):null);
 if(!care)return null;
 const pid=care.agency55?.partner||null,q=pid&&living(pid);
 if(!q||ps.some(x=>x.id===q.id))return null;
 return {id:q.id,parent:care.id,p:q};
}

// ---------- Напряжение «родитель — подросток» ----------
// Одно поле на пару — у другого человека пары: у родителя героя-подростка, у ребёнка героя-родителя.
function tension289(p){return Number.isFinite(p?.tension289)?p.tension289:0;}
// 289 по проверке: стартовое напряжение — прежние ссоры (inner.strain) плюс init, не выше initCap.
function initTension289(p){if(p&&!Number.isFinite(p.tension289)){const T=child289Cfg.tension;p.tension289=Math.min(T.initCap??30,Math.round((p.inner?.strain||0)+(T.init||0)));}}
function addTension289(p,d){
 if(!p)return;
 initTension289(p);
 const v=Math.max(0,Math.min(child289Cfg.tension.max,p.tension289+(d||0)));
 p.tension289=Math.round(v*10)/10;
 if(v>=child289Cfg.tension.hi)p.tensionHi289??=tick289();else delete p.tensionHi289;
}
function longHigh289(p){return Number.isFinite(p?.tensionHi289)&&tension289(p)>=child289Cfg.tension.hi&&tick289()-p.tensionHi289>=child289Cfg.tension.long;}
// Тип родителя (решение 02.12): строгий, спокойный, тревожный, равнодушный — по чертам 277.2, ценностям и норме страны.
function parentType289(p){
 const ids=traitIds289(p),w={strict:0,calm:.5,anxious:0,indiff:0};
 // Черта весит больше ценностей и нормы страны вместе: тревожная мама в Испании — тревожная.
 for(const [k,list] of Object.entries(parentTypes289))for(const id of list)if(ids.includes(id))w[k]+=1.5;
 let vals=[];try{vals=typeof values2772==='function'&&p?values2772(p):[];}catch(e){vals=[];}
 if(vals.includes('stability')||vals.includes('family'))w.strict+=.4;
 if(vals.includes('freedom'))w.calm+=.4;
 const cc=p?.country||cc289();
 if(normStrict289.has(cc))w.strict+=.5;
 if(normSoft289.has(cc))w.calm+=.3;
 // 289 по проверке: ничья — «спокойный» (норма страны без черт «строгим» не делает).
 const order=['calm','strict','anxious','indiff'],max=Math.max(...order.map(k=>w[k]));
 return order.find(k=>w[k]>=max-1e-9);
}

// ---------- Закон ----------
function stepTeen289(list,year,def){let v=def;for(const [y,x] of list||[])if(year>=y)v=x;return v;}
function lawTeen289(cc,year){
 const t=teenLaw289[cc]||{};
 return {cc,year,alc:stepTeen289(t.alc,year,0),alcSoft:stepTeen289(t.alcSoft||t.alc,year,0),tob:stepTeen289(t.tob,year,0),
  abort:stepTeen289(t.abort,year,'ban'),minor:stepTeen289(t.minor,year,'parent')};
}
function birthRate289(cc,year){return stepTeen289(teenBirth289[cc],year,teenBirth289[cc]?.[0]?.[1]??20);}
// Срок закона, недель (0 — нельзя по желанию).
function abortWeeks289(code){
 const m=/^(req|broad)(\d+)$/.exec(code||'');
 if(m)return +m[2];
 if(code==='reqNL')return 24;
 if(code==='state')return stateWeeks289;
 return 0;
}
// Нужно ли согласие родителей несовершеннолетней (age — её возраст).
function needConsent289(minor,age){
 if(['self','accomp'].includes(minor))return false;
 const m=/^self(\d+)$/.exec(minor||'');
 if(m)return age<+m[1];
 return true;
}
// Причина, по которой прервать нельзя (null — можно). consent — согласие родителей есть; age — возраст той, кто решает.
function abortWhy289(o){
 const L=lawTeen289(o.cc||cc289(),o.year??s.year),code=L.abort;
 if(['ban','life','health'].includes(code))return texts289['pg-09'];
 if(/^indic/.test(code))return texts289['pg-10'];
 if(code==='vacuum')return texts289['pg-14a'];
 if(code==='state'&&!o.consent)return texts289['pg-13'];
 if(code!=='state'&&needConsent289(L.minor,o.age??s.age)&&!o.consent)return texts289[L.minor==='parentOrCourt'?'pg-12':L.minor==='state'?'pg-13':'pg-11'];
 if(Number.isFinite(o.weeks)&&o.weeks>abortWeeks289(code))return texts289['pg-14'];
 return null;
}
function lawLines289(cc,year){
 const L=lawTeen289(cc,year),A=extra289.abortLaw,M=extra289.minorLaw,code=L.abort;
 const a=/^req\d+$/.test(code)?fill289(A.req,{X:abortWeeks289(code)}):/^broad\d+$/.test(code)?fill289(A.broad,{X:abortWeeks289(code)}):/^indic/.test(code)?A.indic:A[code]||A.ban;
 const mm=/^self(\d+)$/.exec(L.minor||'');
 const m=mm?fill289(M.selfN,{X:mm[1]}):M[L.minor]||M.parent;
 return a+' '+m;
}
function weeksWord289(n){return n+' '+plural289(n,extra289.weeks);}

// ---------- Пробы: сила привычки ----------
// Подросток: повтор в пределах 9 месяцев (у взрослого — 4, habits78) прибавляет силу; первая проба — сила 1.
// Привычка — с силы 3 (та же граница, что у взрослого); с 18 её подхватывают habits78/habits261 и мысль 277.1.
function teenTry289(kind){
 if(typeof habits78!=='function')return 0;
 const h=habits78()[kind],t=tick289();
 if(!h)return 0;
 const repeated=h.used!=null&&t-h.used<=child289Cfg.habit.teenWindow&&(h.strength||0)>0;
 h.strength=Math.min(6,repeated?(h.strength||0)+1:Math.max(h.strength||0,1));
 h.used=t;h.teen289=(h.teen289||0)+1;
 return h.strength;
}
// Подростковая привычка: регулярная (сила от 3) — каждый месяц (без цены: карманные деньги), её замечают родители;
// без повторов сила тает медленнее, чем у взрослого.
function teenHabitMonth289(st,t){
 if(typeof habits78!=='function')return;
 const hs=habits78();
 for(const kind of ['smoke','drink']){
  const h=hs[kind];if(!h||!h.strength)continue;
  if(h.strength>=3&&!h.mode){
   h.used=t;
   if(!st.foundQ&&h289('reg|'+kind+'|'+t)<child289Cfg.found.regular)st.foundQ={t,kind,how:kind==='smoke'?'smell':'call'};
  }else if(h.used!=null&&t-h.used>=child289Cfg.habit.decayAfter&&t%3===0)h.strength--;
 }
}

// ---------- Ход месяца ----------
function month289(){
 if(!s||s.dead||!s.clock)return;
 const st=child289(),t=tick289();
 if(st.mt===t)return;
 st.mt=t;
 if(t<=st.since)return; // мягкий вход: в месяц первой загрузки ничего не приходит
 if(teen289())teenMonth289(st,t);
 else if(st.run&&!st.run.done){
  st.run.done=true;st.run.active=false;st.run.outcome='adult';st.run.end=t;
  // 289 по проверке: 18 лет во время ухода из дома — запись-развязка.
  if(s.age>=18){const r=extra289.runAdult;log(fill289(r[0]),fill289(r[1]),'Взросление',true);}
 }
 if(s.age>=18){if(st.preg&&!st.preg.done)pregProgress289(st,st.preg,t);kidsMonth289(st,t);adultMonth289(st,t);}
}
function teenMonth289(st,t){
 teenDrift289(st,t);
 teenHabitMonth289(st,t);
 if(st.run&&!st.run.done){runAwayMonth289(st,t);return;}
 guardMonth289(st,t);
 let pushed=pregMonth289(st,t);
 if(!pushed&&st.foundQ&&t>st.foundQ.t)pushed=foundPush289(st,t);
 if(!pushed)pushed=runMonth289(st,t);
 if(!pushed)sceneMonth289(st,t);
}
function teenDrift289(st,t){
 const x=stepNow289();
 if(x&&(!st.step||st.step.id!==x.id))st.step={id:x.id,parent:x.parent,t};
 if(!x)st.step=null;
 for(const p of parents289()){
  if(p.country!==s.country)continue;
  initTension289(p);
  let d=-child289Cfg.tension.decay;
  for(const id of traitIds289(s))d+=teenPush289[id]||0;
  for(const id of traitIds289(p))d+=parentPush289[id]||0;
  if(st.step&&st.step.parent===p.id&&t-st.step.t<12)d+=1;
  if(!atHome289())d-=1;
  addTension289(p,d);
 }
}

// ---------- 1. Сцены проб ----------
function sceneMonth289(st,t){
 const C=child289Cfg.scene;
 if(t-(st.scene??-99)<C.gap||busy289('try289'))return false;
 const cc=cc289(),U=teenUse289[cc]||{alc:[40,50],cig:[15,20],sex:'eq'};
 let a=(U.alc[0]+U.alc[1])/200,c=(U.cig[0]+U.cig[1])/200;
 if(noAlcohol289.has(cc))a=0;
 if(fewAlcohol289[cc])a*=fewAlcohol289[cc];
 if(U.sex==='boys'&&she289()){a*=.5;c*=.5;}
 let m=1;for(const id of traitIds289(s)){if(C.traitUp.includes(id))m*=1.3;if(C.traitDown.includes(id))m*=.7;}
 const f=freq289(),pa=Math.min(.6,a*C.k*m*f),pc=Math.min(.6,c*C.k*m*f),any=1-(1-pa)*(1-pc);
 if(!(any>0)||h289('scene|'+t)>=any)return false;
 let kind=h289('sceneKind|'+t)*(pa+pc)<pa?'drink':'smoke';
 const N=friend289(),O=older289(),cand=[];
 const prev=k=>(st.tries[k]?.n||0)>0&&t-(st.tries[k].last??-99)>=1; // 289 по проверке: только после настоящей пробы
 if(kind==='drink'){
  if(N)cand.push(['try-03',1,N]);
  if(O)cand.push(['try-04',1,O]);
  if(familyTable289.has(cc))cand.push(['try-05',.6,null]);
  if(prev('drink')&&N)cand.push(['try-06',C.again,N]);
 }else{
  if(N)cand.push(['try-01',1,N]);
  cand.push(['try-02',1,null]);
  if(prev('smoke')&&N)cand.push(['try-06',C.again,N]);
 }
 const ok=cand.filter(x=>x[0]!=='try-04'||x[2]);
 if(!ok.length)return false;
 const sum=ok.reduce((n,x)=>n+x[1],0);let r=h289('scenePick|'+t)*sum,pickd=ok[ok.length-1];
 for(const x of ok){r-=x[1];if(r<0){pickd=x;break;}}
 const q={type:'try289',scene:pickd[0],kind,t};
 if(pickd[2])q.personId=pickd[2].id;
 s.pending.push(q); // 289 по проверке: st.scene, st.offer и счётчик — при показе (winTry289), а не при постановке
 return true;
}
function winTry289(q){
 if(!teen289())return null;
 const N=q.personId?living(q.personId):null;
 if(['try-01','try-03','try-04','try-06'].includes(q.scene)&&!N)return null;
 const T=texts289[q.scene];if(!T)return null;
 const st=child289();
 if(!q.shown289){q.shown289=tick289();st.scene=tick289();st.offer={t:tick289(),answered:false};st.st.scenes++;}
 const o={p:N,X:q.scene==='try-04'?(extra289.ageWords[N?.age]||extra289.ageWords[18]):q.kind==='drink'?'выпивки':'сигарет'};
 return {title:fill289(T.title,o),text:fill289(T.text,o),
  opts:T.opts.map(([l,h],i)=>({label:fill289(l,o),hint:fill289(h,o)||undefined,fn:()=>tryAnswer289(q,i,N)}))};
}
function tryAnswer289(q,i,N){
 const st=child289();
 if(st.offer)st.offer.answered=true;
 if(q.scene==='try-05'){
  if(i===0){st.tries.drink??={n:0,first:tick289()};st.tries.drink.family=tick289();s.mood=clamp(s.mood+1);}
  return;
 }
 if(q.scene==='try-06'){
  if(i===0)return doTry289(q,N);
  if(i===1){if(q.kind==='drink')rec289('try-15');else rec289('try-21');s.mood=clamp(s.mood+1);}
  return;
 }
 if(i===0)return doTry289(q,N);
 if(i===1){
  const t=tick289();
  if(q.kind==='drink'){
   const pressure=q.scene==='try-04'||h289('press|'+t)<.35;
   rec289(pressure?'try-16':'try-15',{p:N});
   if(pressure)s.mood=clamp(s.mood-2);
  }else rec289('try-21',{p:N});
  if(q.scene==='try-01'&&N)rel289(N,{affection:-1});
  st.refused=t;
  return;
 }
 rec289(q.kind==='drink'?'try-17':'try-22',{p:N});
}
function whereLine289(kind,scene,N){
 const cc=cc289(),L=lawTeen289(cc,s.year),lim=kind==='drink'?L.alcSoft:L.tob,t=tick289(),O=older289();
 if(scene==='try-04')return fill289(texts289['try-09'],{p:N||O});
 if(!lim||s.age>=lim)return texts289['try-07'];
 if(kind==='drink'&&scene==='try-03')return h289('home|'+t)<.5?texts289['try-10']:O?fill289(texts289['try-09'],{p:O}):texts289['try-10'];
 const r=h289('where|'+t);
 if(idCheck289.has(cc)){
  if(r<.35)return texts289['try-11'];
  if(O)return fill289(texts289['try-09'],{p:O});
  return kind==='drink'?texts289['try-10']:texts289['try-11'];
 }
 if(r<.5)return texts289['try-08'];
 if(O)return fill289(texts289['try-09'],{p:O});
 return kind==='drink'?texts289['try-10']:texts289['try-08'];
}
function doTry289(q,N){
 const st=child289(),t=tick289(),kind=q.kind,first=!st.tries[kind]?.n;
 teenTry289(kind);
 const tr=st.tries[kind]??={n:0,first:t};tr.n++;tr.last=t;st.st.tries++;
 let id,how=null,mood=0;
 if(kind==='drink'){
  const r=h289('out|'+t+'|'+q.scene),sick=first?.2:.15,meh=first?.35:.25;
  id=r<sick?'try-13':r<sick+meh?'try-14':'try-12';
  if(id==='try-12'&&!first)id='again'; // 289 по проверке: «Первый глоток» — только в первый раз
  mood=id==='try-12'?2:id==='try-13'?-3:0;
  if(id==='try-13')how='sick';
 }else{
  id=q.scene==='try-02'?'try-20':h289('cough|'+t)<.45?'try-19':'try-18';
  if(id==='try-19')mood=-1;
  if(id!=='try-20')how='smell';
 }
 tr.out=id;
 const where=q.scene==='try-05'?'':whereLine289(kind,q.scene,N);
 if(id==='again'){const r=extra289.againDrink;log(fill289(r[0],{p:N}),fill289(r[1],{p:N})+(where?' '+where:''),'Взросление',true);}
 else rec289(id,{p:N,major:['try-12','try-13','try-18'].includes(id)},where);
 if(mood)s.mood=clamp(s.mood+mood);
 if(N)rel289(N,{affection:1});
 // Поймали: за гаражами — школа (родителям позвонят), на улице — замечание без записи.
 if(q.scene==='try-01'&&h289('caught|'+t)<.15){rec289('try-23');how='school';st.caught=t;}
 else if(q.scene==='try-04'&&h289('street|'+t)<.06)rec289('try-24'); // 289 по проверке: «банка» — не вейп и не квартира
 const F=child289Cfg.found,ch=how==='school'?F.school:how==='sick'?F.sick:how==='smell'?F.smell:F.base;
 if(!st.foundQ&&h289('found|'+t)<ch)st.foundQ={t,kind,how:how||(h289('how|'+t)<.5?'call':'photo')};
}

// ---------- 1.4. Родители узнали ----------
function foundPush289(st,t){
 const q0=st.foundQ;st.foundQ=null;
 const list=parents289().filter(p=>p.country===s.country);
 if(!list.length||busy289('found289'))return false;
 const home=list.filter(local289),pool=home.length?home:list;
 const P=pool.length>1?pick289(pool,'foundWho|'+t):pool[0];
 s.pending.push({type:'found289',personId:P.id,how:q0.how,kind:q0.kind,t});
 return true;
}
function reactionId289(type,how,cc,key){
 const pool={strict:['par-06','par-07','par-08'],calm:['par-10'],anxious:['par-13','par-14','par-15'],indiff:['par-16','par-17','par-18']}[type].slice();
 if(type==='strict'&&normStrict289.has(cc))pool.push('par-09');
 if(type==='calm'){if(how==='sick')pool.push('par-11');if(normSoft289.has(cc))pool.push('par-12');}
 return pick289(pool,key);
}
function winFound289(q){
 const P=living(q.personId);
 if(!P||!teen289())return null;
 const type=parentType289(P),F=forms289(P),o={p:P,F},t=q.t??tick289();
 const how={smell:'par-01',call:'par-02',photo:'par-03',school:'par-04',sick:'par-05'}[q.how]||'par-02';
 const react=reactionId289(type,q.how,P.country||cc289(),'react|'+t+'|'+P.id);
 const text=fill289(texts289[how],o)+' '+fill289(texts289[react],o);
 const base={strict:15,anxious:10,calm:4,indiff:2}[type];
 const st=child289(),n=(st.tries.drink?.n||0)+(st.tries.smoke?.n||0);
 const done=(id,dt,d={})=>{
  addTension289(P,dt);
  if(Object.keys(d).length)rel289(P,d);
  rec289(id,{p:P,F});
  st.found={t:tick289(),pid:P.id,type};st.st.found++;
 };
 return {title:texts289['par-title'],text,opts:texts289['par-opts'].map(([l,h],i)=>({label:l,hint:h||undefined,fn:()=>{
  const k=h289('believe|'+t+'|'+i);
  if(i===0)return done('par-19',base-5,{trust:2});
  if(i===1){const ok=n<=1||k<.3;if(!ok&&type==='strict')return done('par-23',base+12);return done(ok?'par-20':'par-21',ok?base:base+8);}
  if(i===2){const ok=k<.25;if(!ok&&type==='strict')return done('par-23',base+14,{trust:-3});return done(ok?'par-20':'par-21',ok?base:base+12,{trust:-3});}
  if(type==='strict')return done('par-23',base+10);
  return done('par-22',base+4);
 }}))};
}

// ---------- 2. Беременность ----------
function weeks289(pr){return Math.round(4+(tick289()-pr.t)*4.3);}
function consent289(pr){return !!pr&&pr.told&&['help','indiff','press'].includes(pr.reaction);}
function adoptConsent289(pr){return !!pr&&pr.told&&pr.reaction&&pr.reaction!=='out';}
function pregMonth289(st,t){
 const pr=st.preg;
 if(pr&&!pr.done)return pregProgress289(st,pr,t);
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||!(typeof teenExisting54==='function'&&teenExisting54(P))||P.gender===s.gender||s.orientation==='ace'||P.orientation==='ace')return false;
 if(P.age<15||P.age>19||s.familyLife?.birth||s.flags?.childPending)return false;
 if(st.pregLast!=null&&t-st.pregLast<12)return false;
 let p=birthRate289(cc289(),s.year)/1000*child289Cfg.preg.k/12;
 if(s.familyLife?.contraception)p*=child289Cfg.preg.contraception;
 if(h289('preg|'+t)>=p)return false;
 st.preg={t,pid:P.id,boy:!she289(),state:'late',told:false,reaction:null,decided:null,dad:null};
 st.pregLast=t;st.st.preg++;
 return false; // задержка — мысль; окно — в следующем месяце
}
function pregProgress289(st,pr,t){
 if(pr.state==='late'){
  if(t-pr.t<child289Cfg.preg.late)return false;
  pr.state='known';pr.known=t;
  s.pending.push({type:pr.boy?'pregBoy289':'preg289',personId:pr.pid,t});
  return true;
 }
 if(pr.boy&&!pr.decided){if(t-(pr.known??t)>=2||!living(pr.pid)){pr.done=true;pr.end=t;}return false;}
 if(pr.boy||pr.decided==='abort'){if(pr.decided==='keep'||pr.decided==='adopt')return birthDone289(st,pr,t);return false;}
 if(!pr.decided){
  if(weeks289(pr)>=child289Cfg.preg.auto){decidePreg289('keep',true);return false;}
  // Родители узнают сами: через два месяца молчания.
  if(!pr.told&&!pr.found&&t-(pr.known??t)>=2&&!busy289('pregReact289')){
   const P=parents289().find(local289)||parents289()[0];
   if(P){pr.found=t;s.pending.push({type:'pregReact289',personId:P.id,found:true,t});return true;}
  }
  return false;
 }
 return birthDone289(st,pr,t);
}
// Рождение (оставили) — обычный путь relationships.js: запись «Имя дома» переписывается текстом pg-20; при
// усыновлении в срок — запись «Роды позади».
function birthDone289(st,pr,t){
 if(pr.decided==='adopt'&&!pr.boy&&t>=pr.due){
  const r=extra289.adoptDone,fem=h289('adoptSex|'+pr.t)<.5;
  log(fill289(r[0],{fem}),fill289(r[1],{fem}),'Взросление',true);pr.done=true;pr.end=t;return false;
 }
 if(pr.decided==='keep'&&!s.familyLife?.birth&&t>=(pr.due??Infinity)){
  const kid=(s.people||[]).filter(p=>p.alive&&p.role==='Ребенок'&&(p.age||0)===0&&p.birth49?.parents?.includes('player')).slice(-1)[0];
  if(kid&&!pr.boy){
   const e=(s.log||[]).slice(0,12).find(x=>x&&x.title===kid.name+' дома');
   if(e)birthText289(e,kid);
  }
  pr.done=true;pr.end=t;pr.kid=kid?.id||null;
 }
 if(pr.boy&&pr.decided&&pr.decided!=='keep')pr.done=true;
 return false;
}
// Текст записи о рождении (pg-20). 289 по проверке: в тексте — полное имя ребёнка (его потом меняет окно «Имя ребёнка» —
// fixes27521 подставляет новое), а если имя уже выбрано и запись слита с ним (merged27521), — только хвост без имени.
function birthText289(e,kid){
 const full=fill289(texts289['pg-20'],{p:kid,X:kid.name,Y:years(s.age)}),tail=full.slice(full.indexOf('. ')+2);
 e.text=e.merged27521?String(e.text||'').trim()+' '+tail:full;
 e.pg289=kid.id;
 const ev=e.timeline88Id!=null&&s.timeline88?.events?.[e.timeline88Id];if(ev){ev.title=e.title;ev.text=e.text;}
}
// После выбора имени: запись слита (head «Родилась дочь — Имя.») — предложение «Имя родилась.» лишнее; не слита — прежнее
// полное имя меняется на новое.
if(typeof saveChildName256==='function'){
 const base=saveChildName256;
 saveChildName256=function(id,...rest){
  const p=typeof living==='function'?living(id):null,old=p?.name;
  const ok=base.call(this,id,...rest);
  try{
   const e=ok&&p&&(s.log||[]).find(x=>x&&x.pg289===p.id);
   if(e){
    if(old&&old!==p.name)e.text=String(e.text||'').split(old).join(p.name);
    if(e.merged27521)e.text=String(e.text).replace(p.name+' '+(p.gender==='f'?'родилась':'родился')+'. ','');
    const ev=e.timeline88Id!=null&&s.timeline88?.events?.[e.timeline88Id];if(ev){ev.title=e.title;ev.text=e.text;}
   }
  }catch(err){console.error(err);}
  return ok;
 };
}
function decidePreg289(what,auto=false){
 const st=child289(),pr=st.preg;if(!pr||pr.decided)return;
 const t=tick289();pr.decided=what;pr.dt=t;
 if(what==='keep'){
  // 289 по проверке: срок вышел без решения — «Срок прошёл», а не «Вы решили оставить».
  if(auto){const r=extra289.autoKeep;log(fill289(r[0]),fill289(r[1]),'Взросление',true);}
  else rec289('pg-15',{X:weeksWord289(weeks289(pr)),major:true});
  if(typeof ensureRelations==='function')calm289(()=>ensureRelations());
  if(!s.familyLife?.birth&&!s.flags?.childPending){s.familyLife.birth={parentId:living(pr.pid)?pr.pid:null,method:'birth',due:pr.t+9,teen289:true};pr.due=pr.t+9;}
 }else if(what==='abort'){
  rec289('pg-16',{major:true});pr.done=true;pr.end=t;s.mood=clamp(s.mood-4);
 }else if(what==='adopt'){
  rec289('pg-17',{major:true});pr.due=pr.t+9;
 }
 if(auto)pr.auto=true;
}
function pregItemOpen289(){const pr=s?.child289?.preg;return !!s&&!s.dead&&!!pr&&!pr.boy&&!pr.done&&pr.state==='known'&&!pr.decided;}
function winPreg289(q){
 const st=child289(),pr=st.preg;
 if(!pr||pr.done||pr.decided||pr.boy)return null;
 const T=texts289['pg-02'],P=living(pr.pid);
 const first=()=>{if(!pr.rec01){pr.rec01=tick289();rec289('pg-01',{major:true});}};
 const front=type=>s.pending.unshift({type,personId:pr.pid,t:tick289()});
 const opts=[
  {label:T.opts[0][0],fn:()=>{first();front('pregWhat289');}},
  {label:T.opts[1][0],hidden:!parents289().length,fn:()=>{first();front('pregTell289');}},
  {label:T.opts[2][0],hint:P&&!pr.dad?T.opts[2][1]:T.why[0],disabled:!P||!!pr.dad,fn:()=>{first();dadTold289(pr,P);front('pregWhat289');}},
  {label:T.opts[3][0],hint:T.opts[3][1],fn:()=>{first();pr.doctor=tick289();front('pregWhat289');}},
  {label:T.opts[4][0],hint:T.opts[4][1],fn:()=>{first();}}
 ];
 return {title:T.title,text:T.text,opts,card:{kind:'preg',area:'Семья',rows:[{label:extra289.rowWeeks,value:weeksWord289(weeks289(pr))}],
  more:[{title:extra289.moreLaw,text:lawLines289(cc289(),s.year)}]}};
}
function dadTold289(pr,P){
 const ids=traitIds289(P),t=tick289();
 const id=ids.some(x=>['trait-16','trait-43'].includes(x))?'pg-03':ids.some(x=>['trait-18','trait-21'].includes(x))?'pg-04':ids.some(x=>['trait-42','trait-46'].includes(x))?'pg-05':pick289(['pg-03','pg-04','pg-05'],'dad|'+pr.t);
 pr.dad=id;pr.dadLine=fill289(texts289[id],{p:P});
 if(id==='pg-05')rel289(P,{strain:15,trust:-8});else if(id==='pg-03')rel289(P,{trust:4});
 void t;
}
function winWhat289(q){
 const st=child289(),pr=st.preg;
 if(!pr||pr.done||pr.decided||pr.boy)return null;
 const T=texts289.what,w=weeks289(pr),consent=consent289(pr);
 const ab=abortWhy289({weeks:w,consent,age:s.age}),ad=s.age<18&&!adoptConsent289(pr)?texts289['pg-14b']:null;
 const blockedByParents=!!ab&&!pr.told&&[texts289['pg-11'],texts289['pg-12'],texts289['pg-13']].includes(ab);
 const wait=abortWait289.has(cc289());
 const opts=[
  {label:T.opts[0][0],hint:T.opts[0][1],fn:()=>decidePreg289('keep')},
  {label:T.opts[1][0],hint:ab||(wait?T.opts[1][1]:undefined),disabled:!!ab,why:ab||undefined,fn:()=>decidePreg289('abort')},
  {label:T.opts[2][0],hint:ad||T.opts[2][1],disabled:!!ad,why:ad||undefined,fn:()=>decidePreg289('adopt')},
  {label:T.opts[3][0],hidden:blockedByParents||!parents289().length,fn:()=>s.pending.unshift({type:'pregTell289',personId:pr.pid,t:tick289()})},
  {label:T.opts[4][0],hidden:!blockedByParents,fn:()=>s.pending.unshift({type:'pregTell289',personId:pr.pid,t:tick289()})}
 ];
 const lines=[pr.dadLine].filter(Boolean);
 return {title:T.title,text:lines.join(' ')||texts289['pg-02'].text,opts,
  card:{kind:'pregWhat',area:'Семья',rows:[{label:extra289.rowWeeks,value:weeksWord289(w)}],
   more:[{title:extra289.moreLaw,text:lawLines289(cc289(),s.year)},{title:extra289.moreKeep,text:texts289['pg-14c']}]}};
}
function winTell289(q){
 const st=child289(),pr=st.preg;
 if(!pr||pr.done||pr.boy)return null;
 const T=texts289['pg-18'],ps=parents289().filter(p=>p.country===s.country);
 const P=ps.find(local289)||ps[0]||null;
 if(!P)return null;
 const F=forms289(P),o={p:P,F};
 const conf=(s.people||[]).find(p=>p.alive&&(p.role==='Бабушка'||p.role==='Сестра'&&p.age>s.age||p.role==='Друг'&&p.gender==='f')&&p.country===s.country);
 const L=lawTeen289(cc289(),s.year),self=!needConsent289(L.minor,s.age)&&L.minor!=='state';
 const opts=[
  {label:fill289(T.opts[0][0],o),hint:T.opts[0][1],hidden:pr.told,fn:()=>{s.pending.unshift({type:'pregReact289',personId:P.id,t:tick289()});}},
  {label:T.opts[1][0],hint:conf?T.opts[1][1]:T.why[0],disabled:!conf,fn:()=>{pr.confidant=conf.id;rel289(conf,{trust:3});s.mood=clamp(s.mood+2);}},
  {label:T.opts[2][0],hint:T.opts[2][1],fn:()=>{rec289('pg-22');}},
  {label:T.opts[3][0],hint:self?T.opts[3][1]:T.why[1],disabled:!self,fn:()=>{pr.doctor=tick289();s.pending.unshift({type:'pregWhat289',personId:pr.pid,t:tick289()});}}
 ];
 return {title:T.title,text:fill289(T.text,o),opts};
}
// Реакция родителей героини: помочь / давить / выгнать — веса по типу родителя.
function reactKind289(type,key){
 const r=h289(key);
 if(type==='strict')return r<.6?'press':'out';
 if(type==='anxious')return r<.85?'help':'press';
 if(type==='indiff')return 'indiff';
 return 'help';
}
function winReact289(q){
 const st=child289(),pr=st.preg,P=living(q.personId);
 if(!pr||pr.done||pr.boy||!P)return null;
 if(q.found&&pr.told)return null; // 289 по проверке: родители уже знают от вас — второй реакции нет
 const type=parentType289(P),F=forms289(P),o={p:P,F},t=q.t??tick289();
 const kind=pr.reaction||reactKind289(type,'pregReact|'+pr.t+'|'+P.id);
 const pool=kind==='press'?['pg-23','pg-24']:kind==='out'?['pg-25']:kind==='indiff'?['pg-32','pg-33']:type==='anxious'?['pg-29','pg-30','pg-31']:['pg-26','pg-27','pg-28'];
 const lead=q.found?fill289(texts289[pick289(['pg-34','pg-35','pg-36'],'pregFound|'+pr.t)],o)+' ':'';
 const text=lead+fill289(texts289[pick289(pool,'pregLine|'+pr.t+'|'+P.id)],o);
 if(!pr.told){
  pr.told=t;pr.reaction=kind;pr.parent=P.id;
  addTension289(P,{help:-5,press:25,out:40,indiff:5}[kind]);
  if(!q.found)rec289('pg-21',{major:true});
 }
 const R=texts289['react-opts'],undecided=!pr.decided;
 const what=()=>{if(undecided)s.pending.unshift({type:'pregWhat289',personId:pr.pid,t:tick289()});};
 const leave=()=>s.pending.unshift({type:'run289',personId:P.id,why:'preg',thrown:kind==='out',t:tick289()});
 // 289 по проверке: «ищи, где жить» — дома остаться нельзя: «Настоять на своём» тоже ведёт к уходу (сначала решение, потом окно ухода).
 const opts=[
  {label:R[0][0],hint:R[0][1],hidden:!['help','press'].includes(kind),fn:()=>{addTension289(P,-5);pr.support=true;what();}},
  {label:R[1][0],hint:kind==='out'?extra289.insistOut:R[1][1],fn:()=>{if(kind==='out'){addTension289(P,10);leave();what();return;}addTension289(P,kind==='help'?2:10);what();}},
  {label:R[2][0],hint:R[2][1],fn:leave},
  {label:R[3][0],hint:R[3][1]||undefined,hidden:kind==='out',fn:()=>{addTension289(P,-3);}}
 ];
 return {title:texts289['react-title'],text,opts};
}
// Герой-парень: девушка сказала. Её решение — по её желанию детей, вашему ответу и закону.
function winBoy289(q){
 const st=child289(),pr=st.preg,P=living(q.personId);
 if(!pr||pr.done||!pr.boy||!P)return null;
 const T=texts289['pg-06'],o={p:P};
 const pick=i=>{
  const t=tick289();
  rec289(i===4?'pg-08':'pg-07',{p:P,Y:years(s.age),major:i!==4});
  if(i===0)rel289(P,{trust:5,affection:3});
  if(i===1)rel289(P,{trust:4,affection:4});
  if(i===2)rel289(P,{strain:20,trust:-5});
  if(i===3)tellBoyParents289(P);
  if(i===4)rel289(P,{strain:40,trust:-20,affection:-15});
  herDecision289(pr,P,i,t);
 };
 return {title:T.title,text:fill289(T.text,o),opts:T.opts.map(([l,h],i)=>({label:l,hint:h||undefined,fn:()=>pick(i)}))};
}
function tellBoyParents289(P){
 const ps=parents289().filter(p=>p.country===s.country),Q=ps.find(local289)||ps[0];
 if(!Q)return;
 const type=parentType289(Q),F=forms289(Q),o={p:Q,F};
 const line=fill289(texts289[{strict:'pg-37',calm:'pg-38',anxious:'pg-39',indiff:'pg-40'}[type]],o);
 const her=fill289(texts289[h289('herParents|'+child289().preg.t)<.6?'pg-41':'pg-42'],o);
 addTension289(Q,{strict:20,calm:0,anxious:6,indiff:3}[type]);
 log(fill289(texts289['pg-21'][0]),line+' '+her,'Взросление',true);
}
function herDecision289(pr,P,i,t){
 const L=lawTeen289(P.country||cc289(),s.year);
 const canAbort=!abortWhy289({cc:P.country||cc289(),consent:true,age:P.age,weeks:8});
 const wish=P.childrenWish;
 let keep=wish==='yes'?.6:wish==='no'?.15:.3;
 if(i===1)keep+=.25;if(i===2||i===4)keep-=.1;
 keep=Math.max(.05,Math.min(.9,keep));
 const r=h289('her|'+pr.t+'|'+P.id);
 let what=r<keep?'keep':canAbort&&r<keep+(1-keep)*.8?'abort':'adopt';
 void L;
 pr.decided=what;pr.dt=t;
 const x=extra289[what==='keep'?'herKeep':what==='abort'?'herAbort':'herAdopt'];
 log(fill289(x[0],{p:P}),fill289(x[1],{p:P}),'Взросление',true);
 if(what==='keep'&&!s.familyLife?.birth&&!s.flags?.childPending){s.familyLife.birth={parentId:P.id,method:'birth',due:pr.t+9,teen289:true};pr.due=pr.t+9;}
 if(what!=='keep'){pr.done=true;pr.end=t;}
}

// ---------- 3. Побег и выгон ----------
function runMult289(P){
 let m=1;
 for(const id of traitIds289(s))m*=runTeen289[id]||1;
 for(const id of traitIds289(P))m*=runParent289[id]||1;
 if(familyHelp289.has(cc289()))m*=.7;
 return m;
}
function thrownShare289(P){return {strict:.45,indiff:.3,anxious:.1,calm:.15}[parentType289(P)]??.2;}
function runMonth289(st,t){
 if(!atHome289()||(st.run&&!st.run.done)||busy289('run289'))return false;
 if(st.runLast!=null&&t-st.runLast<child289Cfg.run.again)return false;
 const home=homeParents289();if(!home.length)return false;
 // Каминг-аут при строгих и консервативных родителях — повод сам по себе.
 if(['gay','bi'].includes(s.orientation)&&st.out==null){
  const P=home.find(p=>parentType289(p)==='strict'&&(has289(p,'trait-37')||has289(p,'trait-08')||normStrict289.has(p.country||cc289())));
  // В странах строгой нормы подростки чаще молчат о себе: каминг-аут вдвое реже.
  if(P&&h289('out|'+t)<child289Cfg.run.comingOut*(normStrict289.has(cc289())?.5:1)){
   s.pending.push({type:'run289',personId:P.id,why:'out',thrown:h289('outThrown|'+t)<.5,t}); // отметки — при показе (shown289)
   return true;
  }
 }
 const P=home.slice().sort((a,b)=>tension289(b)-tension289(a))[0];
 if(!longHigh289(P))return false;
 const ch=Math.min(child289Cfg.run.cap,child289Cfg.run.base*runMult289(P));
 if(h289('run|'+t)>=ch)return false;
 const step=st.step&&st.step.parent===P.id&&t-st.step.t<12;
 const why=step?'step':st.found&&st.found.pid===P.id&&t-st.found.t<6?'company':tension289(P)>=80?'ultimatum':'conflict';
 s.pending.push({type:'run289',personId:P.id,why,thrown:h289('thrown|'+t)<thrownShare289(P),t});
 return true;
}
// 289 по проверке: лимиты побега (runLast, счётчик повода, каминг-аут и его напряжение) — при показе окна: окно, которое
// шлюз не пропустил, не считается.
function shownRun289(st,q,P){
 if(q.shown289)return;
 const t=tick289();q.shown289=t;st.runLast=t;st.st.why??={};st.st.why[q.why]=(st.st.why[q.why]||0)+1;
 if(q.why==='out'&&st.out==null){st.out=t;addTension289(P,30);}
}
const runText289={conflict:['run-01','run-02'],out:['run-03','run-04'],preg:['run-05','run-06'],step:['run-07','run-08'],
 company:['run-09','run-10'],ultimatum:['run-11','run-12']};
function helpText289(){const k=helpServices289[cc289()]||'limited';return texts289[k==='yes'?'run-13':k==='family'?'run-15':'run-14'];}
function winRun289(q){
 const st=child289(),P=living(q.personId);
 if(!P||!teen289()||st.run&&!st.run.done)return null;
 shownRun289(st,q,P);
 const F=forms289(P),stp=st.step&&living(st.step.id);
 const o={p:P,F,SG:stp?(stp.gender==='f'?'мачехи':'отчима'):''};
 const text=fill289(texts289[(runText289[q.why]||runText289.conflict)[q.thrown?1:0]],o);
 const W=texts289.where,opts=[];
 const fr=friend289(),G=grand289(),anyG=(s.people||[]).some(p=>p.alive&&['Бабушка','Дедушка'].includes(p.role));
 const sib=sibling289(),pa=typeof currentPartner==='function'?currentPartner():null;
 const paNo=pa&&h289('paNo|'+q.t+'|'+pa.id)<.3;
 const acq=(s.people||[]).some(p=>p.alive&&p.role==='Знакомый'&&local289(p));
 const go=(where,host)=>()=>runGo289(q,P,where,host);
 const lab=(tpl,p)=>p?fill289(tpl,{p}):fill289(tpl.replace(/ — \{N\}$/,''),{p:null});
 opts.push({label:lab(W.opts.friend[0],fr),hint:fr?W.opts.friend[1]:W.why.friend,disabled:!fr,fn:go('friend',fr)});
 opts.push({label:W.opts.grandma[0],hint:G?W.opts.grandma[1]:anyG?W.why.grandmaFar:W.why.grandmaNone,disabled:!G,fn:go('grandma',G)});
 opts.push({label:lab(W.opts.sibling[0],sib),hint:sib?W.opts.sibling[1]:W.why.sibling,disabled:!sib,fn:go('sibling',sib)});
 opts.push({label:lab(W.opts.partner[0],pa),hint:!pa?W.why.partnerNone:paNo?W.why.partnerNo:W.opts.partner[1],disabled:!pa||paNo,fn:go('partner',pa)});
 opts.push({label:W.opts.help[0],hint:W.opts.help[1],fn:go('help',null)});
 if(!fr&&!G&&!sib&&acq)opts.push({label:W.opts.acq[0],hint:W.opts.acq[1],fn:go('acq',null)});
 if(!q.thrown)opts.push({label:W.opts.talk[0],fn:()=>{addTension289(P,-15);rec289('run-talk',{p:P,F});st.runLast=tick289();}});
 return {title:texts289['run-title'],text,opts,card:{kind:'run',area:'Семья',more:[{title:extra289.moreHelp,text:helpText289()}]}};
}
function runGo289(q,P,where,host){
 const st=child289(),t=tick289();
 st.run={pid:P.id,why:q.why,thrown:!!q.thrown,t,at:where,host:host?.id||null,months:0,next:t+1,active:true,done:false,missed:false,poor:false};
 st.runLast=t;st.st.run++;if(q.thrown)st.st.thrown++;
 addTension289(P,q.thrown?15:10);rel289(P,{affection:-4,trust:-3});
 if(host&&where!=='grandma')rel289(host,{trust:2});
 s.pending.unshift({type:'runNext289',personId:P.id,first:true,t});
}
function nightText289(run,P){
 const h=run.host?living(run.host):null,F=forms289(P);
 if(run.at==='friend')return fill289(texts289['run-16'],{p:h});
 if(run.at==='grandma')return texts289[h?.role==='Дедушка'?'run-17m':'run-17'];
 if(run.at==='sibling')return fill289(texts289['run-18'],{p:h,F});
 if(run.at==='partner')return fill289(texts289['run-19'],{p:h});
 if(run.at==='acq')return fill289(texts289['run-21']);
 return helpText289();
}
function winNext289(q){
 const st=child289(),run=st.run,P=living(q.personId);
 if(!run||run.done||!P||!teen289())return null;
 const T=texts289.next,F=forms289(P),o={p:P,F};
 // 289 по проверке: жить у бабушки до 18 — только если она в вашем городе (переезд ребёнка в другой город — путь
 // familyWithMove270, его здесь нет); иначе серая «Бабушка живёт в другом городе».
 const G0=run.at==='grandma'&&run.host?living(run.host):grand289(),G=G0&&local289(G0)?G0:null;
 const gWhy=G?'':G0?T.why[G0.role==='Дедушка'?2:1]:T.why[0];
 const text=q.first?nightText289(run,P):'«'+fill289(thoughts289['th-12'])+'»';
 const stayOk=run.months<child289Cfg.run.stayMonths-1&&run.at!=='acq'&&!(run.at==='help'&&run.months>=1);
 const opts=[
  {label:T.opts[0][0],hint:T.opts[0][1],fn:()=>runEnd289(st,P,'silent')},
  {label:T.opts[1][0],hint:T.opts[1][1],fn:()=>runEnd289(st,P,'talk')},
  {label:(G||G0)?.role==='Дедушка'?extra289.stayGranM:T.opts[2][0],hint:G?T.opts[2][1]:gWhy,disabled:!G,fn:()=>runGrandma289(st,P,G)},
  {label:T.opts[3][0],hint:T.opts[3][1],hidden:!stayOk,fn:()=>{run.next=tick289()+1;if(run.at==='friend'&&!run.rec25){run.rec25=1;rec289('run-25',{p:run.host?living(run.host):null});}}},
  {label:T.opts[4][0],hint:T.opts[4][1],hidden:run.at==='help'||run.months>=child289Cfg.run.stayMonths-1,fn:()=>{run.at='help';run.host=null;run.next=tick289()+1;rec289('run-26');}}
 ];
 return {title:T.title,text,opts,card:{kind:'runNext',area:'Семья',more:[{title:extra289.moreHelp,text:helpText289()}]}};
}
function runEnd289(st,P,how){
 const run=st.run,F=forms289(P),t=tick289();
 run.done=true;run.active=false;run.outcome=how;run.end=t;
 if(how==='talk'){rec289('run-23',{p:P,F,major:true});addTension289(P,-25);rel289(P,{trust:3});st.talked=t;}
 else{rec289('run-22',{p:P,F,major:true});addTension289(P,-5);if(run.months>=2)st.recon={pid:P.id,t,state:'open'};} // 289 по проверке: примирение — только после долгого ухода
}
function runGrandma289(st,P,G){
 if(!G)return;
 const run=st.run,F=forms289(P),t=tick289();
 run.done=true;run.active=false;run.outcome='grandma';run.end=t;
 rec289(G.role==='Дедушка'?'run-24m':'run-24',{p:P,F,major:true});
 try{if(typeof placeChild140==='function')calm289(()=>placeChild140(G,P.id,'relative','runaway289'));}catch(e){console.error(e);}
 st.guard={gid:G.id,pid:P.id,t,informed:false,formal:false};st.st.grandma++;
 st.recon={pid:P.id,t,state:'open'};
 addTension289(P,5);
}
// Пока вы не дома: каждый месяц — «Что дальше»; школа и деньги.
function runAwayMonth289(st,t){
 const run=st.run,P=living(run.pid);
 if(!P){run.done=true;run.active=false;run.outcome='gone';return;}
 if(t<run.next)return;
 run.months++;
 if(s.school&&!run.missed){run.missed=true;s.school.grades=clamp((s.school.grades??60)-5);rec289('run-27');}
 const low=(c().wage||0)/12*.05;
 if(!run.poor&&(s.cash||0)<low){run.poor=true;rec289('run-28');}
 if(!busy289('runNext289'))s.pending.push({type:'runNext289',personId:P.id,t});
 run.next=t+1;
}
// 3.7. Опека бабушки: через месяц — «Родителям сообщили», через полгода — официально.
function guardMonth289(st,t){
 const g=st.guard;if(!g)return;
 const G=living(g.gid),P=s.people.find(p=>p.id===g.pid);
 if(!G||s.housing?.occupant!==G.id){if(!g.ended){g.ended=t;}return;}
 if(!g.informed&&t-g.t>=1){
  g.informed=true;
  rec289('run-49',{p:P,F:forms289(P),W:G.role==='Дедушка'?'Дедушка':'Бабушка'});
 }
 if(!g.formal&&t-g.t>=6){
  g.formal=true;
  rec289(G.role==='Дедушка'?'run-48m':'run-48',{major:true});
  if(s.family17?.care136)s.family17.care136.longTerm149=true;
 }
}
// 3.5. Примирение через годы (или никогда) — во взрослой жизни.
function adultMonth289(st,t){
 const r=st.recon;if(!r||r.state!=='open')return;
 const P=s.people.find(p=>p.id===r.pid);
 if(!P){r.state='gone';return;}
 const F=forms289(P);
 // 289 по проверке: пока вы живёте с этим родителем, «Разговор у бабушки… «Я погорячилась»» не приходит.
 if(P.alive&&(s.housing?.occupant===P.id||atHome289()&&local289(P)))return;
 if(!P.alive){
  if(t-r.t>=36&&!r.mourned){r.mourned=t;rec289('run-31',{p:P,F});}
  r.state='never';return;
 }
 if(t-r.t<24||t%12!==Math.floor(h289('reconM|'+r.pid)*12)%12)return;
 if(h289('recon|'+t+'|'+r.pid)>=child289Cfg.recon.chance)return;
 const granny=(s.people||[]).some(p=>p.alive&&p.role==='Бабушка');
 const id=pick289(granny?['run-29','run-30','run-32']:['run-29','run-30'],'reconText|'+t);
 rec289(id,{p:P,F,major:true});
 P.tension289=0;delete P.tensionHi289;rel289(P,{affection:8,trust:5});
 r.state='done';r.done=t;
}

// ---------- Сторона родителя: ребёнок 16–17 живёт с вами ----------
const kidRoles289=['Ребенок','Сын','Дочь'];
function kids289(){
 return (s.people||[]).filter(p=>p.alive&&kidRoles289.includes(p.role)&&p.age>=16&&p.age<18&&(typeof childLocal55==='function'?childLocal55(p):local289(p)));
}
function kidState289(p){return p.teen289??={};}
function gran289(){return parents289().filter(p=>p.country===s.country).sort((a,b)=>local289(b)-local289(a)||(b.bond||0)-(a.bond||0))[0]||null;}
// 289 по проверке: причина серой «бабушки» — бабушка и дедушка за границей, а не «нет в живых».
function granWhy289(){
 const far=parents289().filter(p=>p.country!==s.country),W=texts289['run-33'].why;
 if(!far.length)return W[0];
 if(far.length>1)return W[3];
 return W[far[0].gender==='f'?1:2];
}
function granLabel289(G,base){return G?.role==='Отец'?thoughts289.btn.callGranM:base;}
// Окно ребёнка уже ждёт в очереди или у шлюза — новое не ставится (лимиты ставятся при показе).
function busyKid289(p){
 const mine=q=>q&&q.personId===p.id&&/^kid.*289$/.test(String(q.type||''));
 return (s.pending||[]).some(mine)||(s.director277?.g?.held||[]).some(h=>mine(h?.q));
}
// Беременность у ребёнка героя: только в паре с ровесником другого пола (child55.relationship), не у гея или асексуала.
function kidPregOk289(p){
 if(['gay','ace'].includes(p.orientation))return false;
 const r=p.child55?.relationship,P=r&&r.status==='together'&&living(r.person);
 return !!P&&P.gender!==p.gender&&P.orientation!=='ace'&&P.orientation!=='gay';
}
// Ребёнок героя-родителя живёт у бабушки надолго (away.long): на это время он не в бюджете семьи, не в неделе и не просит.
function awayLong289(p){const a=p?.teen289?.away;return !!a&&!!a.long&&tick289()<a.until;}
function kidsMonth289(st,t){
 const U=teenUse289[cc289()]||{alc:[40,50],cig:[15,20]},K=child289Cfg.kid,f=freq289();
 // Ребёнок у бабушки или у друга: возвращение.
 for(const p of (s.people||[]).filter(x=>x.alive&&kidRoles289.includes(x.role)&&x.teen289?.away))kidAway289(p,t);
 for(const p of (s.people||[]).filter(x=>x.alive&&kidRoles289.includes(x.role)&&x.teen289?.preg&&!x.teen289.preg.done))kidPregMonth289(p,p.teen289,t);
 for(const p of kids289()){
  const k=kidState289(p);
  if(k.since==null){k.since=t;initTension289(p);continue;} // заметили с этого месяца — событий задним числом нет
  let d=-child289Cfg.tension.decay;
  for(const id of traitIds289(p))d+=teenPush289[id]||0;
  for(const id of traitIds289(s))d+=parentPush289[id]||0;
  addTension289(p,d);
  if(k.away)continue;
  if(k.preg&&!k.preg.done)continue;
  if(busyKid289(p))continue;
  // Беременность (дочь — у неё, сын — у его девушки): только в паре, не у гея и асексуала (289 по проверке).
  if(!k.preg&&kidPregOk289(p)&&h289('kidPreg|'+t+'|'+p.id)<birthRate289(cc289(),s.year)/1000*K.preg/12*(p.gender==='f'?1:.7)){
   k.preg={t,state:'told'};s.pending.push({type:'kidPreg289',personId:p.id,t});continue;
  }
  // Ушёл из дома: долго высокое напряжение. Отметка k.run и счётчик — при показе окна.
  if(longHigh289(p)&&t-(k.run??-99)>=child289Cfg.run.again&&!busy289('kidRun289')){
   let m=1;for(const id of traitIds289(p))m*=runTeen289[id]||1;for(const id of traitIds289(s))m*=runParent289[id]||1;
   if(h289('kidRun|'+t+'|'+p.id)<Math.min(child289Cfg.run.cap,child289Cfg.run.base*m)){s.pending.push({type:'kidRun289',personId:p.id,t});continue;}
  }
  if(t-(k.win??-99)<K.gap)continue;
  let a=(U.alc[0]+U.alc[1])/200,c=(U.cig[0]+U.cig[1])/200;
  if(noAlcohol289.has(cc289()))a=0;if(fewAlcohol289[cc289()])a*=fewAlcohol289[cc289()];
  if(U.sex==='boys'&&p.gender==='f'){a*=.5;c*=.5;}
  const pa=a/24*K.drink*f,pc=c/24*K.smoke*f,r=h289('kidTry|'+t+'|'+p.id);
  let type=null;
  if(r<pa)type='kidDrunk289';else if(r<pa+pc)type=h289('kidSchool|'+t+'|'+p.id)<K.school?'kidSchool289':'kidSmoke289';
  if(type&&!busy289(type))s.pending.push({type,personId:p.id,t,sick:h289('kidSick|'+t+'|'+p.id)<.25,known:h289('kidKnown|'+t+'|'+p.id)<.6}); // k.win — при показе
 }
}
function kidLine289(id,p,key){
 const list=texts289[id];if(!Array.isArray(list))return '';
 let i=0;
 if(list.length>1){const ids=traitIds289(p);i=ids.some(x=>kidFirst289.includes(x))?0:ids.some(x=>kidSecond289.includes(x))?1:h289(key)<.5?0:1;}
 return fill289(list[i],{p});
}
function kidC289(p){return p?.gender==='f'?'дочь':'сын';}
// Отметки окна ребёнка (k.win, k.run) и счётчики стенда — при показе.
function shownKid289(q,p,field,counter){
 if(q.shown289)return;
 const t=tick289(),k=kidState289(p),st=child289();q.shown289=t;
 if(field)k[field]=t;
 if(counter)st.st[counter]=(st.st[counter]||0)+1;
}
function winKidDrunk289(q){
 const p=living(q.personId);if(!p||s.age<18||!kids289().includes(p))return null;
 shownKid289(q,p,'win','kidWin');
 const T=texts289['kid-01'],o={p,C:kidC289(p)},k=kidState289(p),t=q.t??tick289();
 const fin=(resp,dt,d={},quiet=false)=>{
  addTension289(p,dt);if(Object.keys(d).length)rel289(p,d);
  const line=kidLine289(resp,p,'kidResp|'+t+'|'+p.id);
  const r=texts289[quiet?'kid-09':'kid-08'];
  log(fill289(r[0],{p}),fill289(r[1],{p})+' '+line,'Взросление',true);
  if(quiet)k.pretend=tick289();
 };
 return {title:T.title,text:fill289(T.text,o),opts:[
  {label:T.opts[0][0],hint:T.opts[0][1],fn:()=>fin('kid-02',-3,{trust:2})},
  {label:T.opts[1][0],hint:T.opts[1][1],fn:()=>fin('kid-03',3)},
  {label:T.opts[2][0],hint:T.opts[2][1],fn:()=>fin('kid-04',10,{affection:-3})},
  {label:T.opts[3][0],hint:T.opts[3][1],fn:()=>fin('kid-05',0,{},true)},
  {label:T.opts[4][0],hint:q.known?T.opts[4][1]:fill289(T.why[0],o),disabled:!q.known,fn:()=>fin('kid-06',5)},
  {label:T.opts[5][0],hint:q.sick?T.opts[5][1]:T.why[1],disabled:!q.sick,fn:()=>fin('kid-07',-2,{trust:1})}
 ]};
}
function winKidSmoke289(q){
 const p=living(q.personId);if(!p||s.age<18||!kids289().includes(p))return null;
 shownKid289(q,p,'win','kidWin');
 const T=texts289['kid-10'],o={p};
 const fin=(id,dt)=>{addTension289(p,dt);log(fill289(extra289.smokeRec,{p}),fill289(texts289[id],{p}),'Взросление');};
 return {title:T.title,text:fill289(T.text,o),opts:[
  {label:T.opts[0][0],fn:()=>fin('kid-11',0)},
  {label:T.opts[1][0],hint:T.opts[1][1],fn:()=>fin('kid-12',2)},
  {label:T.opts[2][0],hint:T.opts[2][1],fn:()=>fin('kid-13',-2)},
  {label:T.opts[3][0],fn:()=>fin('kid-14',0)},
  {label:T.opts[4][0],hint:T.opts[4][1],fn:()=>fin('kid-15',8)}
 ]};
}
function winKidSchool289(q){
 const p=living(q.personId);if(!p||s.age<18||!kids289().includes(p))return null;
 shownKid289(q,p,'win','kidWin');
 const T=texts289['kid-16'],o={p};
 const fin=dt=>{addTension289(p,dt);rec289('kid-17',{p,major:true});};
 return {title:T.title,text:fill289(T.text,o),opts:[
  {label:T.opts[0][0],fn:()=>{fin(3);rel289(p,{trust:1});}},
  {label:T.opts[1][0],hint:T.opts[1][1],fn:()=>fin(0)},
  {label:T.opts[2][0],fn:()=>fin(1)}
 ]};
}
// 2.8. Ребёнок сказал: беременность (дочь) или девушка сына ждёт ребёнка.
function kidAbortWhy289(p,k){return abortWhy289({cc:p.country||cc289(),consent:true,age:p.age,weeks:Math.round(4+(tick289()-(k.preg?.t??tick289()))*4.3+4)});}
function winKidPreg289(q){
 const p=living(q.personId);if(!p||s.age<18)return null;
 const k=kidState289(p);if(!k.preg||k.preg.done||k.preg.answered)return null;
 shownKid289(q,p,null,'kidPreg');
 const T=texts289['pg-43'],son=p.gender!=='f',o={p,C:kidC289(p)};
 // «Настоять на своём решении» — ваше решение (kidStance289): оставить или прервать; прервать нельзя по закону — оставить.
 const stance=kidStance289(p,k);
 const fin=(i,dt)=>{
  addTension289(p,dt);k.preg.answered=tick289();
  const resp=fill289(texts289['pg-'+(44+i)],o);
  const r=son?extra289.sonRec:texts289['pg-49'];
  log(fill289(r[0],o),fill289(r[1],o)+' '+resp,'Взросление',true);
  // 289 по проверке: «Уходи» — ребёнок уходит, но решение о беременности принимает <он|она> (её девушка) сам<|а>.
  kidPregDecide289(p,k,i);
  if(i===4){k.out=tick289();k.away={at:'friend',t:tick289(),until:tick289()+1,out:true};s.pending.unshift({type:'kidOut289',personId:p.id,t:tick289()});return;}
  if(son)s.pending.unshift({type:'kidSon289',personId:p.id,t:tick289()});
 };
 return {title:T.title,text:fill289(son?T.textSon:T.text,o),opts:[
  {label:T.opts[0][0],hint:fill289(T.opts[0][1],o),fn:()=>fin(0,-10)},
  {label:fill289(T.opts[1][0],o),hint:T.opts[1][1],fn:()=>fin(1,-5)},
  {label:T.opts[2][0],hint:T.opts[2][1],fn:()=>fin(2,3)},
  {label:T.opts[3][0],hint:T.opts[3][1]+extra289.stance[stance],fn:()=>fin(3,15)},
  {label:T.opts[4][0],hint:T.opts[4][1],fn:()=>fin(4,40)}
 ],card:son?null:{kind:'kidPreg',area:'Семья',more:[{title:extra289.moreLaw,text:lawLines289(p.country||cc289(),s.year)}]}};
}
function kidCanAbort289(p,k){return p.gender!=='f'?!abortWhy289({cc:p.country||cc289(),consent:true,age:p.age,weeks:8}):!kidAbortWhy289(p,k);}
// Ваше решение как родителя: консервативный и принципиальный, строгая норма страны — скорее оставить; «не хочу детей» и
// свобода — скорее прервать. Прервать нельзя по закону — оставить. Зерно — h2752 (случайные числа игры не тратятся).
function kidStance289(p,k){
 if(!kidCanAbort289(p,k))return 'keep';
 let keep=.5;
 if(has289(s,'trait-37'))keep+=.25;if(has289(s,'trait-08'))keep+=.1;if(normStrict289.has(cc289()))keep+=.15;
 let vals=[];try{vals=typeof values2772==='function'?values2772(s):[];}catch(e){vals=[];}
 if(vals.includes('family'))keep+=.1;if(vals.includes('freedom'))keep-=.1;
 try{if(typeof prefs2772==='function'&&prefs2772(s)?.kids==='no')keep-=.15;}catch(e){}
 return h289('stance|'+k.preg.t+'|'+p.id)<Math.max(.1,Math.min(.9,keep))?'keep':'abort';
}
function kidPregDecide289(p,k,i){
 const t=tick289(),r=h289('kidDecide|'+k.preg.t+'|'+p.id);
 const canAbort=kidCanAbort289(p,k);
 let what;
 if(i===3)what=kidStance289(p,k);
 else{
  const wish=p.childrenWish;let keep=i===0?.5:wish==='yes'?.7:wish==='no'?.2:.4;
  what=r<keep?'keep':canAbort&&r<keep+(1-keep)*.75?'abort':'adopt';
 }
 k.preg.what=what;
 // Прервать — запись о решении в следующем месяце (kidPregMonth289), потом закрыто; оставить и усыновление — к родам.
 if(what==='keep'||what==='adopt')k.preg.due=k.preg.t+9;
 void t;
}
function kidPregMonth289(p,k,t){
 const pr=k.preg;
 if(!pr.answered){if(t-pr.t>=3)pr.done=true;return;}
 // 289 по проверке: решение прервать или отдать на усыновление — запись через месяц (и у девушки сына тоже).
 if(['abort','adopt'].includes(pr.what)&&pr.said==null&&t>pr.answered){
  pr.said=t;const D=extra289.kidDecided,son=p.gender!=='f';
  log(fill289(D.title,{p}),fill289(D[son?'son':'daughter'][pr.what],{p}),'Взросление',true);
  if(pr.what==='abort'){pr.done=true;return;}
 }
 if(!pr.due||t<pr.due)return;
 pr.done=true;
 if(pr.what!=='keep')return;
 // Внук или внучка — человек в семье (calm289: генерация человека тратит случайные числа игры).
 const son=p.gender!=='f';
 const g=calm289(()=>{
  const gender=h289('grandSex|'+pr.t+'|'+p.id)<.5?'f':'m';
  const x=person(gender==='f'?'Внучка':'Внук',0,gender,p.country||s.country);
  x.role=x.gender==='f'?'Внучка':'Внук';x.parentId=p.id;x.birth49={method:'birth',parents:[p.id]};
  x.city18=p.city18||residenceCity();
  if(typeof childBirthIdentity166==='function')try{childBirthIdentity166(x,[p]);}catch(e){}
  x.bond=60;s.people.push(x);try{enrichPerson(x);}catch(e){}
  // 289 по проверке: семья нового человека (familyState27, bio27) — тоже под calm289, а не при следующем вызове снаружи.
  try{if(typeof familyState27==='function')familyState27();}catch(e){}
  return x;
 });
 pr.grand=g.id;
 if(son){const r=extra289.grandSon;log(fill289(r[0],{p:g,X:nm289(g)}),fill289(r[1],{p:g,N:nm289(p),X:nm289(g)}),'Взросление',true);}
 else{const r=texts289['pg-50'];log(fill289(r[0],{p}),fill289(extra289.grandDaughter,{p:g,X:nm289(g)})+' '+fill289(p.age>=18?extra289.pg50adult:r[1],{p}),'Взросление',true);} // «утром в школе» — только до 18
}
function winKidSon289(q){
 const p=living(q.personId);if(!p||s.age<18)return null;
 const T=texts289['pg-51'],o={p};
 return {title:T.title,text:fill289(T.text,o),opts:[
  {label:T.opts[0][0],fn:()=>rel289(p,{trust:2})},
  {label:T.opts[1][0],fn:()=>rel289(p,{trust:1})},
  {label:T.opts[2][0],fn:()=>addTension289(p,-3)}
 ]};
}
// 3.6. Ребёнок не пришёл домой.
function winKidRun289(q){
 const p=living(q.personId);if(!p||s.age<18||!kids289().includes(p))return null;
 shownKid289(q,p,'run','kidRun');
 const k=kidState289(p),T=texts289['run-33'],o={p},G=gran289();
 const fin=(resp,dt,away)=>{
  addTension289(p,dt);
  const r=texts289['run-41'];
  log(fill289(r[0],o),fill289(r[1],o)+' '+resp,'Взросление',true);
  if(away)k.away={at:away,gid:away==='grandma'?G?.id:null,t:tick289(),until:tick289()+1};
  else{k.back=tick289();}
 };
 const gr=G?.role==='Отец'?'run-36m':'run-36';
 return {title:fill289(T.title,o),text:fill289(T.text,o),opts:[
  {label:fill289(T.opts[0][0],o),hint:T.opts[0][1],fn:()=>fin(fill289(texts289['run-34'],o),0,'friend')},
  {label:T.opts[1][0],hint:T.opts[1][1],fn:()=>fin(fill289(texts289['run-35'],o),0,'friend')},
  {label:T.opts[2][0],hint:G?T.opts[2][1]:granWhy289(),disabled:!G,fn:()=>fin(fill289(texts289[gr],o),-3,'grandma')},
  {label:T.opts[3][0],hint:T.opts[3][1],fn:()=>fin(fill289(texts289['run-37'],o),-2,'friend')},
  {label:T.opts[4][0],hint:T.opts[4][1],fn:()=>fin(fill289(texts289['run-38'],o),5,null)},
  {label:T.opts[5][0],fn:()=>fin(fill289(texts289['run-39'],o),0,null)},
  {label:T.opts[6][0],hint:T.opts[6][1],fn:()=>fin(fill289(texts289['run-40'],o),-10,null)}
 ]};
}
// После «Уходи» (2.8, кнопка «Сказать, что так жить в этом доме нельзя»).
function winKidOut289(q){
 const p=living(q.personId);if(!p||s.age<18)return null;
 const k=kidState289(p),T=texts289['run-45'],o={p},G=gran289();
 const away=(at,dt)=>{addTension289(p,dt);k.away={at,gid:at==='grandma'?G?.id:null,t:tick289(),until:tick289()+1,out:true};};
 return {title:T.title,text:fill289(T.text,o),opts:[
  {label:T.opts[0][0],hint:T.opts[0][1],fn:()=>away('friend',-10)},
  {label:granLabel289(G,T.opts[1][0]),hint:G?T.opts[1][1]:granWhy289(),disabled:!G,fn:()=>{away('grandma',-5);rec289(G.role==='Отец'?'run-46m':'run-46',{p,major:true});}},
  {label:T.opts[2][0],hint:T.opts[2][1],fn:()=>away('friend',0)},
  {label:T.opts[3][0],hint:T.opts[3][1],fn:()=>{away('friend',5);rec289('run-47',{p});}},
  {label:T.opts[4][0],hint:T.opts[4][1],fn:()=>away('help',-5)}
 ]};
}
function kidAway289(p,t){
 const k=p.teen289,a=k.away;
 if(!a||t<a.until)return;
 const G=a.gid?living(a.gid):null;
 if(a.at==='grandma'&&G&&!a.long&&tension289(p)>=45&&h289('kidStay|'+a.t+'|'+p.id)<.5){
  a.long=true;a.until=t+6+Math.floor(h289('kidStayM|'+a.t)*6);
  rec289(G.role==='Отец'?'run-43m':'run-43',{p,G:G.role==='Отец'?'вашего папы':'вашей мамы',major:true});
  return;
 }
 const days=a.long?'полгода':(()=>{const n=2+Math.floor(h289('kidDays|'+a.t+'|'+p.id)*5);return n+' '+plural289(n,extra289.days);})();
 rec289('run-42',{p,X:days,major:true});
 addTension289(p,-10);k.away=null;k.back=t;
}
// Мысль родителя «Написать ребёнку», пока ребёнок у бабушки: «Вы позвали домой».
function callHome289(p){
 const k=p?.teen289;if(!k?.away)return false;
 rec289('run-44',{p,major:true});addTension289(p,-10);k.away=null;k.back=tick289();
 return true;
}

// ---------- Окна: таблица видов ----------
const win289={try289:winTry289,found289:winFound289,preg289:winPreg289,pregWhat289:winWhat289,pregTell289:winTell289,
 pregReact289:winReact289,pregBoy289:winBoy289,run289:winRun289,runNext289:winNext289,kidDrunk289:winKidDrunk289,
 kidSmoke289:winKidSmoke289,kidSchool289:winKidSchool289,kidPreg289:winKidPreg289,kidSon289:winKidSon289,
 kidRun289:winKidRun289,kidOut289:winKidOut289};
// Карточка 273 (телефон): текст окна — подписью сверху, все варианты — главными кнопками, «Подробнее» — закон и службы.
function show289(title,text,opts,card){
 const vis=(opts||[]).filter(o=>o&&!o.hidden).map(o=>o.label);
 if(card&&typeof nextCard273!=='undefined'&&vis.length){
  nextCard273={kind:'child289-'+card.kind,area:card.area||'Семья',build:()=>({rows:card.rows||[],need:[],more:card.more||[],main:vis.slice(),
   foot:[],text:false,sub:text,mainSecondary:true,moreHint:card.moreHint||''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function openWin289(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{child289();v=win289[q.type]?.(q)||null;}catch(e){window.__err289=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err289=String(e&&e.stack||e);console.error(e);}}}));
 return show289(v.title,v.text,opts,v.card);
}

// ---------- «Ожидают ответа»: решение о беременности ----------
function pregItem289(){
 if(!pregItemOpen289())return null;
 if((s.pending||[]).some(q=>/^preg/.test(String(q?.type||''))&&/289$/.test(String(q.type))))return null;
 const pr=s.child289.preg;
 return {ref:{kind:'teen289',id:'preg'+pr.t},q:pr,title:extra289.itemTitle,note:extra289.itemNote,expires:pregDue289(pr)};
}
// 289 по проверке: срок пункта — по закону: последний месяц, когда прервать ещё можно (если закон это разрешает), иначе
// месяц, когда беременность продолжится сама (preg.auto). «×» (snoozeUntil270) возвращает пункт до этого срока.
function pregDue289(pr){
 const auto=pr.t+Math.ceil((child289Cfg.preg.auto-4)/4.3),t=tick289();
 const W=abortWeeks289(lawTeen289(cc289(),s.year).abort);
 if(W>0&&W<child289Cfg.preg.auto){const legal=pr.t+Math.floor((W-4)/4.3);if(legal>=t)return Math.min(auto,legal);}
 return auto;
}
decisionItems24=function(...args){
 const list=child289Base.decisionItems24.apply(this,args);
 try{
  if(Array.isArray(list)&&s&&!s.dead){
   const i=pregItem289();
   if(i){const z=typeof notices59==='function'?notices59().snoozed||{}:{},t=tick289();
    if(!((z['teen289:'+i.ref.id]??-1)>t||(z['teen289:preg']??-1)>t)){const j=list.findIndex(x=>x?.ref?.kind==='thought2771');return j>=0?[...list.slice(0,j),i,...list.slice(j)]:[...list,i];}}
  }
 }catch(e){console.error(e);}
 return list;
};
// Запись пункта — копия со сроком (expires): по нему «×» возвращает пункт до срока, а не через 3 месяца.
decisionRecord24=function(ref,...a){if(ref?.kind!=='teen289')return child289Base.decisionRecord24.call(this,ref,...a);const i=pregItem289();return i?{...i.q,expires:i.expires}:null;};
decisionActive24=function(ref,...a){return ref?.kind==='teen289'?!!pregItem289():child289Base.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){
 if(kind!=='teen289')return child289Base.openDecision24.call(this,kind,id,...a);
 if(!pregItem289())return toast('Это решение уже закрыто.');
 s.pending.unshift({type:'pregWhat289',personId:s.child289.preg.pid,t:tick289()});save();
 return resolvePending();
};
if(child289Base.topic270)topic270=function(ref,q,...a){return ref?.kind==='teen289'?'teen289:preg':child289Base.topic270.call(this,ref,q,...a);};

// ---------- 4. Мысли (277.1) ----------
function helpWin289(){show(extra289.helpTitle,helpText289(),[{label:extra289.helpClose,fn:()=>{}}]);}
function th289(id,o){return fill289(thoughts289[id],o);}
if(child289Base.candidateList2771){
 candidateList2771=function(...args){
  const out=child289Base.candidateList2771.apply(this,args);
  // 289 по проверке: мысль без рабочей кнопки не приходит (правило 277.1).
  try{if(Array.isArray(out)&&s&&!s.dead&&s.child289)out.push(...thoughtCands289().filter(c=>{try{return acts289({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){window.__err289=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
function thoughtCands289(){
 const st=s.child289,t=tick289(),out=[];
 const add=(src,key,w,make)=>out.push({src,key:src+':'+key,w,make});
 if(teen289()){
  const fr=friend289(),last=Math.max(st.tries.drink?.last??-99,st.tries.smoke?.last??-99);
  const D=fr?(fr.gender==='f'?'подруге':'другу'):'';
  if(fr&&last<0&&st.refused!=null)add('try289','th-01',.5,()=>({text:th289('th-01'),sub:'th-01',pid:fr.id,D})); // только после сцены
  if(st.offer&&!st.offer.answered&&t-st.offer.t<=1&&t>st.offer.t)add('try289','th-02',1,()=>({text:th289('th-02'),sub:'th-02',pid:fr?.id,D}));
  if(last>=0&&t-last>=1&&t-last<=2)add('try289','th-03',1,()=>({text:th289('th-03'),sub:'th-03',pid:fr?.id,D}));
  const P=st.found&&living(st.found.pid);
  if(P&&t-st.found.t>=1&&t-st.found.t<=3)add('try289','th-04',1,()=>({text:th289('th-04',{p:P,F:forms289(P)}),sub:'th-04',pid:fr?.id,D}));
  if(st.tries.drink?.out==='try-14'&&t-st.tries.drink.last>=1&&t-st.tries.drink.last<=3)add('try289','th-05',1,()=>({text:th289('th-05'),sub:'th-05',pid:fr?.id,D}));
  // Беременность.
  // Кнопка мыслей о беременности — написать второму (pid); нет его — мысль не приходит.
  const pr=st.preg,ppid=pr&&living(pr.pid)?pr.pid:undefined;
  if(pr&&!pr.done){
   if(pr.state==='late')add('preg289',pr.boy?'th-10':'th-06',3,()=>({text:th289(pr.boy?'th-10':'th-06'),sub:pr.boy?'th-10':'th-06',pid:ppid}));
   else if(!pr.boy&&pr.decided==='keep'){const left=Math.max(1,Math.min(9,(pr.due??pr.t+9)-t));add('preg289','th-07',1,()=>({text:th289('th-07',{Y:years(s.age),X:extra289.monthsWords[left-1]}),sub:'th-07',pid:ppid}));}
   else if(!pr.boy&&pr.decided==='adopt'&&t-pr.dt>=1)add('preg289','th-09',.5,()=>({text:th289('th-09'),sub:'th-09',pid:ppid}));
  }
  if(pr&&pr.done&&pr.decided==='abort'&&!pr.boy&&t-(pr.end??t)>=1&&t-(pr.end??t)<=6)add('preg289','th-08',.5,()=>({text:th289('th-08'),sub:'th-08',pid:ppid}));
  // Побег.
  const home=homeParents289(),top=home.slice().sort((a,b)=>tension289(b)-tension289(a))[0];
  const run=st.run;
  if(run&&!run.done){const Q=living(run.pid);add('run289',run.months?'th-12':'th-13',1,()=>({text:th289(run.months?'th-12':'th-13',{p:Q,F:forms289(Q)}),sub:run.months?'th-12':'th-13',pid:Q?.id}));}
  else if(st.guard&&!st.guard.ended&&t-st.guard.t>=1&&t-st.guard.t<=6){const Q=s.people.find(p=>p.id===st.guard.pid);add('run289','th-12',1,()=>({text:th289('th-12'),sub:'th-12',pid:Q?.alive?Q.id:undefined}));}
  else if(st.talked!=null&&t-st.talked>=1&&t-st.talked<=3){const Q=living(st.run?.pid);if(Q)add('run289','th-14',1,()=>({text:th289('th-14',{p:Q,F:forms289(Q)}),sub:'th-14',pid:Q.id}));}
  else if(top&&tension289(top)>=child289Cfg.tension.hi){
   const none=!friend289()&&!grand289();
   add('run289',none?'th-15':'th-11',1,()=>({text:th289(none?'th-15':'th-11'),sub:none?'th-15':'th-11',pid:top.id}));
  }
 }
 if(s.age>=18){
  for(const p of (s.people||[]).filter(x=>x.alive&&kidRoles289.includes(x.role)&&x.teen289)){
   const k=p.teen289;
   if(k.out!=null&&t-k.out>=1&&t-k.out<=6)add('kid289',p.id,1,()=>({text:th289('th-18'),sub:'th-18',pid:p.id}));
   else if(k.back!=null&&t-k.back>=1&&t-k.back<=3)add('kid289',p.id,1,()=>({text:th289('th-19',{p}),sub:'th-19',pid:p.id}));
   else if(k.pretend!=null&&t-k.pretend>=1&&t-k.pretend<=3)add('kid289',p.id,1,()=>({text:th289('th-17'),sub:'th-17',pid:p.id}));
   else if(!k.away&&p.age>=16&&p.age<18&&tension289(p)>=child289Cfg.tension.hi)add('kid289',p.id,1,()=>({text:th289('th-16',{p}),sub:'th-16',pid:p.id}));
  }
 }
 return out;
}
if(child289Base.still2771){
 still2771=function(cur,...a){
  if(!['try289','preg289','run289','kid289'].includes(cur?.src))return child289Base.still2771.call(this,cur,...a);
  try{
   const st=s.child289,t=tick289();if(!st)return false;
   switch(cur.sub){
    case 'th-02':return !!st.offer&&!st.offer.answered&&s.age<18;
    case 'th-06':case 'th-10':return !!st.preg&&!st.preg.done&&st.preg.state==='late';
    case 'th-07':return !!st.preg&&!st.preg.done&&st.preg.decided==='keep';
    case 'th-12':case 'th-13':return !!(st.run&&!st.run.done)||!!(st.guard&&!st.guard.ended);
    case 'th-11':case 'th-15':{const p=living(cur.pid);return !!p&&atHome289()&&tension289(p)>=child289Cfg.tension.hi&&!(st.run&&!st.run.done);}
    case 'th-16':{const p=living(cur.pid);return !!p&&!p.teen289?.away&&tension289(p)>=child289Cfg.tension.hi;}
   }
   void t;
  }catch(e){return true;}
  return cur.src==='kid289'?s.age>=18:s.age<18||cur.src==='preg289';
 };
}
function acts289(cur){
  const B=thoughts289.btn,p=cur.pid!=null?living(cur.pid):null,out=[];
  try{
   if(cur.src==='try289'&&p&&typeof meetingsMenu53==='function')out.push({label:fill289(B.call,{D:cur.D||(p.gender==='f'?'подруге':'другу')}),fn:()=>meetingsMenu53(p.id)});
   if(cur.src==='preg289'){
    if(pregItemOpen289())out.push({label:B.consult,fn:()=>{s.pending.unshift({type:'pregWhat289',personId:s.child289.preg.pid,t:tick289()});resolvePending();}});
    if(p&&typeof meetingsMenu53==='function')out.push({label:p.gender==='f'?B.writeHer:B.writeHim,fn:()=>meetingsMenu53(p.id)});
   }
   if(cur.src==='run289'){
    out.push({label:B.help,fn:()=>helpWin289()});
    if(p&&typeof meetingsMenu53==='function')out.push({label:fill289(B.writeParent,{F:forms289(p)}),fn:()=>meetingsMenu53(p.id)});
   }
   if(cur.src==='kid289'&&p){
    out.push({label:B.writeKid,fn:()=>{if(!callHome289(p)&&typeof meetingsMenu53==='function')meetingsMenu53(p.id);}});
    const G=gran289();if(G&&typeof meetingsMenu53==='function')out.push({label:granLabel289(G,B.callGran),fn:()=>meetingsMenu53(G.id)});
   }
  }catch(e){console.error(e);}
  return out;
}
if(child289Base.acts2771){
 acts2771=function(cur,...a){
  if(!['try289','preg289','run289','kid289'].includes(cur?.src))return child289Base.acts2771.call(this,cur,...a);
  return acts289(cur);
 };
}

// ---------- Месяц ----------
autonomousMonth=function(...args){
 const out=child289Base.autonomousMonth.apply(this,args);
 try{month289();}catch(e){window.__err289=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Ребёнок у бабушки надолго (289 по проверке) ----------
// Пока ребёнок героя-родителя живёт у бабушки (away.long, до away.until), он, как в лагере (campAway54), не в бюджете семьи
// (childBudget150 — еда и пособие), не в уходе недели 276 (children54 → careLoad54) и не приходит с просьбами (childKinds55).
// Проверка — на тике расчёта (tick < until), поэтому прогноз «Финансов» (at27514) совпадает с фактом.
function awayKids289(){return (s?.people||[]).filter(p=>p.alive&&p.teen289?.away&&awayLong289(p));}
if(typeof childBudget150==='function'){
 const base=childBudget150;
 childBudget150=function(...args){
  const r=base.apply(this,args);
  try{
   const away=awayKids289().filter(p=>p.age<18&&p.country===s.country&&(!p.city18||p.city18===residenceCity())&&(typeof ownChild53==='function'?ownChild53(p):p.role==='Ребенок'));
   if(away.length&&r){
    const unit=c().cost/12,cost=away.reduce((n,p)=>n+unit*(p.age<3?.21:p.age<6?.17:p.age<12?.18:.23),0);
    return {...r,count:Math.max(0,r.count-away.length),cost:r.cost-cost,benefit:r.benefit-away.length*unit*(childAllowance150[s.country]||0),adjustment:r.adjustment-cost};
   }
  }catch(e){console.error(e);}
  return r;
 };
}
if(typeof children54==='function'){
 const base=children54;
 children54=function(...args){
  const r=base.apply(this,args);
  try{if(Array.isArray(r)&&r.some(awayLong289))return r.filter(p=>!awayLong289(p));}catch(e){console.error(e);}
  return r;
 };
}
if(typeof childKinds55==='function'){
 const base=childKinds55;
 childKinds55=function(p,...rest){
  const k=base.call(this,p,...rest);
  try{if(awayLong289(p))return [];}catch(e){console.error(e);}
  return k;
 };
}

// ---------- Продолжение жизни (274): напряжение и опека бабушки переносятся ----------
// Напряжение у людей описывало пару с прежним героем: у всех оно снимается, а напряжение выбранного человека с прежним
// героем переходит к умершему (пара та же). Ребёнок, который жил у бабушки после ухода из дома, и в новой жизни живёт
// у неё (placeChild140 → «Живёте у бабушки»), опека — с прежнего срока.
if(child289Base.transformLife274){
 transformLife274=function(F,O,R,deceasedId,...rest){
  const out=child289Base.transformLife274.call(this,F,O,R,deceasedId,...rest);
  try{carry289(F,O,R,deceasedId);}catch(e){window.__err289=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
function carry289(F,O,R,deceasedId){
 if(!F||!R)return;
 for(const p of F.people||[]){delete p.tension289;delete p.tensionHi289;}
 const D=(F.people||[]).find(p=>p.id===deceasedId);
 if(D&&Number.isFinite(R.tension289)){D.tension289=R.tension289;}
 const k=R.teen289,t=F.clock?.ticks??0;
 F.child289={v:1,since:t,scene:-99,tries:{},found:null,foundQ:null,preg:null,pregLast:null,run:null,runLast:null,guard:null,recon:null,out:null,step:null,offer:null,
  st:{scenes:0,tries:0,found:0,preg:0,run:0,thrown:0,grandma:0,kidWin:0,kidPreg:0,kidRun:0}};
 if(Number.isFinite(R.tension289)&&R.tension289>=30&&D)F.child289.recon={pid:deceasedId,t,state:'never'};
 // 289 по проверке: где жить, решает minorHome274 (его же видно в списке продолжения): у живого родителя — у него; без
 // родителя обёртка ниже выбирает бабушку, у которой ребёнок жил. Здесь — только опека, если вышло к ней.
 if(k?.away?.at==='grandma'&&k.away.gid&&F.age<18&&F.housing?.occupant===k.away.gid){
  const G=(F.people||[]).find(p=>p.id===k.away.gid&&p.alive);
  if(G){
   F.child289.guard={gid:G.id,pid:deceasedId,t:Number.isFinite(k.away.t)?k.away.t:t,informed:true,formal:!!k.away.long};
   if(k.away.long&&F.family17?.care136)F.family17.care136.longTerm149=true;
  }
 }
}
// Список продолжения и переход (minorHome274): ребёнок, который жил у бабушки после ухода из дома, без родителя, который
// может заботиться, остаётся у неё — а не у другой родни.
if(typeof minorHome274==='function'){
 const base=minorHome274;
 minorHome274=function(st,g,p,...rest){
  const r=base.call(this,st,g,p,...rest);
  try{
   const a=p?.teen289?.away;
   if(r?.kind!=='parent'&&a?.at==='grandma'&&a.gid){
    const G=(st?.people||[]).find(q=>q.id===a.gid&&q.alive!==false);
    if(G&&typeof careAdult274==='function'&&careAdult274(G,p.country))
     return {id:G.id,kind:'relative',text:'Будет жить у '+roleGenitive268({role:G.gender==='f'?'Бабушка':'Дедушка',gender:G.gender})+' — '+G.name};
   }
  }catch(e){console.error(e);}
  return r;
 };
}
