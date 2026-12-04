'use strict';
// Сборка 296 «Мысли-паттерны и цели» (просьба владелицы 101, docs/handoff/owner-requests-2511.md; ответы 03.12).
// Подключается последним перед bootstrap61.js: оборачивает мысли 277.1 (open2771, openThought2771, decisionItems24)
// поверх всех прежних обёрток. Числа и тексты — goals296-data.js, классы записей — director277-data.js.
//
// 1. Тема мысли. Мысли 277.1 (и мысли черт и предпочтений 277.2) про одно желание собираются в тему (theme296):
//    своё дело; поездка (давно не ездили, «тянет в дорогу», климат); другое жильё (район, «не моё жильё»);
//    жить вместе (партнёр в другом городе — тема по человеку); работа (другая профессия, «уйти», «расти», без работы);
//    встретить своего человека; занятие по душе; язык страны (тема по языку); снова питомец (через полгода после
//    смерти питомца, если своего нет); ребёнок; бросить курить / пить (соблазн и «это уже привычка» — тема по
//    привычке, только если она была). Мысли о людях (позвонить, годовщина), счета, первая зарплата, ревность и т. п. —
//    напоминания, а не мечты: в темы не идут.
// 2. Паттерн. Каждое появление мысли темы помнится (s.goals296.seen[тема] — месяцы); третье за окно темы
//    (goal296.window: «~2 года», у редких мыслей — дольше) делает тему повторяющейся: в окне мысли перед кнопками
//    — фраза «Опять про …», в «Ожидают ответа» — «Мысль · снова», в профиле — «Часто думаете: …» и кнопка
//    «Сделать целью · …» (окно мысли и окно «Цели»). Тема забывается, если её мысль не приходила дольше окна.
// 3. Цель — не больше goal296.max (3) сразу, срок goal296.term. Видна в профиле (блок «Цели») и в окне «Цели»
//    (кнопка в профиле, «Найти действие» → «Цели и мечты»): шаг к цели — кнопка в существующее окно игры (своё дело,
//    поездки, жильё, вакансии, романтический поиск, клубы, языки, животные, «Стать родителем», привычки).
//    Деньги цель не трогает: ничего не списывает и не держит. Проверка — в начале каждого месяца по тому, что игра
//    хранит (goalState296): своё дело открыто, поездка закончилась после постановки цели, жильё сменилось, живёте
//    вместе, другая работа или должность, есть пара, есть секция, язык от уровня 3, новый питомец, новый ребёнок,
//    год без сигарет/алкоголя. Сбылось — запись «Цель достигнута · …» (важное) и настроение +goal296.mood.done.
//    Срок вышел, цель стала невозможной (партнёр ушёл, уехали из страны, вышли на пенсию, сорвались) или вы её
//    отпустили — «разово горчит»: настроение goal296.mood.bitter один раз и запись «Цель не сбылась · …» /
//    «Цель отпущена · …» (ответ). Без штрафов потом. Тема после цели начинает копить повторы заново.
// 4. Мысль о теме, которая уже цель, говорит «Ваша цель — с …» и кнопки «Сделать целью» не даёт.
// 5. Отрисовка ничего не пишет в s (профиль, окно «Цели», пункт — только чтение); состояние заводится в ходе месяца
//    при первой мысли темы и по кнопкам. Случайные числа игры не тратятся (тексты — h2752). Старое сохранение — счётчики
//    с нуля. Продолжение жизни (274) цели не переносит: это мечты прежнего героя.
// 6. Попутно (точечно «296» в thoughts2771.js и traits2772.js): «давно не ездили» и мысль черты «тянет в дорогу» по
//    travel52().lastEnd не наступали никогда — его ставит travelEndMonth52 каждый месяц, и без поездки. Теперь —
//    по концу настоящей поездки (tripEnd2771: не командировка, не отпуск дома).

const goalsBase296={autonomousMonth,decisionItems24,actionCatalog24,
 profile05:typeof profile05==='function'?profile05:null,
 open2771:typeof open2771==='function'?open2771:null,
 openThought2771:typeof openThought2771==='function'?openThought2771:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

function tick296(){return s?.clock?.ticks??0;}
function h296(key){return typeof h2752==='function'?h2752('296|'+key):.5;}
function pick296(list,key){return list?.length?list[Math.floor(h296(key)*list.length)%list.length]:'';}
function cap296(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function raw296(text,o={}){
 const she=s?.gender==='f';
 return String(text||'').replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she?f:m)
  .replace(/\{N\}/g,o.N??'').replace(/\{X\}/g,o.X??'').replace(/\{D\}/g,o.D??'').replace(/\{M\}/g,o.M??'');
}
function fill296(text,o={}){return cap296(raw296(text,o));}
// Состояние — только в ходе месяца и по кнопкам; отрисовка читает goalsRead296().
function goals296(){
 if(!s)return null;
 const g=s.goals296??={v:1,seen:{},pats:{},list:[],closed:[],n:0,mt:null,st:{pat:0,set:0,done:0,fail:0,drop:0}};
 g.seen??={};g.pats??={};g.list??=[];g.closed??=[];g.st??={pat:0,set:0,done:0,fail:0,drop:0};
 return g;
}
function goalsRead296(){return s&&!s.dead&&s.goals296||null;}
function active296(){return (goalsRead296()?.list||[]).filter(x=>x&&x.status==='active');}
function activeOf296(key){return active296().find(x=>x.key===key)||null;}
function kindOf296(key){return String(key||'').split(':')[0];}
function window296(key){return goal296.window[kindOf296(key)]||24;}
function textKey296(kind,ctx){return kind==='quit'?(ctx?.habit==='drink'?'quitDrink':'quitSmoke'):kind;}
function T296(kind,ctx){return goalTexts296[textKey296(kind,ctx)]||{};}
function langName296(l){try{return String(lang16[l]||l).toLowerCase();}catch(e){return String(l||'');}}
function word296(kind,ctx,field){
 const T=T296(kind,ctx),none=kind==='work'&&ctx?.none;
 const v=none&&T[field+'None']!==undefined?T[field+'None']:T[field];
 return raw296(v||'',{X:ctx?.lang?langName296(ctx.lang):''});
}
function name296(goal){return word296(goal.kind,goal.ctx,'name');}
function petsMine296(){
 return (s.pets||[]).filter(p=>p&&p.alive!==false&&(typeof familyPetMine270!=='function'||familyPetMine270(p)));
}
function jobKey296(){const j=s?.job;return j&&!j.suspended28?[j.professionId||'',j.employer||'',j.title||''].join('|'):'';}
function kids296(){try{return typeof ownKids2772==='function'?ownKids2772():(s.people||[]).filter(p=>['Сын','Дочь','Ребенок'].includes(p?.role)).length;}catch(e){return 0;}}
// Привычка «сейчас»: употребляли за последние 2 года или сила от 2 (курившему раз 20 лет назад цели «год без» нет).
function habitNow296(k){const h=s?.habits78?.[k];return !!h&&((h.strength||0)>=2||h.used!=null&&tick296()-h.used<=24);}
// Контекст на сейчас: у работы — есть ли она (подпись «Найти работу» / «Перемены в работе» как у будущей цели).
function ctxNow296(kind,ctx){const c={...(ctx||{})};if(kind==='work')c.none=!s?.job;return c;}
// Жильё «то же или другое»: вид владения, город, своё жильё, объявление аренды, у кого живёте. Без района: 288
// переписывает район у прежнего адреса (normalizeHome288), это не переезд; две аренды в одном районе различает объявление.
function homeKey296(){const h=s?.housing;return h?[h.mode,h.city,h.propertyId||'',h.listing41?.id||'',h.occupant||''].join('|'):'';}
function clubOn296(){return (s.clubs19?.memberships||[]).some(m=>m.status==='active');}

// ---------- 1. Тема мысли ----------
function theme296(cur){
 if(!cur||!s)return null;
 const src=String(cur.src||''),t=tick296();
 switch(src){
  case 'business':return {key:'business',kind:'business',ctx:{type:cur.type||null}};
  case 'travel':case 'adventure2772':case 'climate2772':return {key:'travel',kind:'travel',ctx:{}};
  case 'district':case 'home2772':return {key:'home',kind:'home',ctx:{op:cur.op||null,area:cur.area||null}};
  case 'distance':return cur.pid?{key:'together:'+cur.pid,kind:'together',ctx:{pid:cur.pid}}:null;
  case 'career':case 'impulse2772':case 'ambition2772':case 'workaholic2772':
   return {key:'work',kind:'work',ctx:{prof:cur.prof||null}};
  case 'lonely':return {key:'love',kind:'love',ctx:{}};
  case 'hobby':case 'curious2772':return {key:'hobby',kind:'hobby',ctx:{}};
  case 'language':{const l=String(cur.key||'').split(':')[1]||'';return l?{key:'language:'+l,kind:'language',ctx:{lang:l}}:null;}
  case 'pet':{
   // Грусть по питомцу — тема «снова питомец», только когда о новом уже можно думать: через полгода, своего нет.
   const pet=(s.pets||[]).find(x=>x.id===cur.petId);
   if(s.age<18||!pet||!(t-pet.died2771>=6)||petsMine296().length)return null;
   try{if(typeof traitsOn2772==='function'&&traitsOn2772()&&prefs2772(s)?.pets==='none')return null;}catch(e){}
   return {key:'pet',kind:'pet',ctx:{}};
  }
  case 'kids2772':return {key:'kids',kind:'kids',ctx:{}};
  case 'tempt':case 'habit':{
   const k=cur.kind;
   if(!['smoke','drink'].includes(k)||s.age<18||!habitNow296(k))return null; // привычки нет или она давняя — бросать нечего
   return {key:'quit:'+k,kind:'quit',ctx:{habit:k}};
  }
 }
 return null;
}
// Мысль появилась (ход месяца): помним месяц; третий раз за окно — тема повторяется.
function seen296(cur){
 const th=theme296(cur);if(!th)return;
 const g=goals296(),t=tick296(),W=window296(th.key);
 const goal0=activeOf296(th.key);
 if(goal0){cur.goal296=goal0.id;return;}
 if((g.rest?.[th.key]??-1)>t)return; // после цели тема отдыхает (goal296.rest)
 const list=(g.seen[th.key]||[]).filter(x=>t-x<=W);
 if(!list.includes(t))list.push(t);
 g.seen[th.key]=list;
 const was=g.pats[th.key];
 // «Мдаа… кажется, это уже привычка» — герой уже сам это признал: тема сразу «повторяется» (у регулярной привычки
 // соблазна нет, а эта мысль приходит раз в 2 года — три раза за окно не набралось бы).
 if(list.length>=goal296.need||was||cur.src==='habit'){
  g.pats[th.key]={t:was?.t??t,last:t,kind:th.kind,ctx:th.ctx,n:list.length};
  if(!was)g.st.pat++;
  cur.pat296=th.key;
 }
}
if(goalsBase296.open2771)open2771=function(st,th,...rest){
 const cur=goalsBase296.open2771.call(this,st,th,...rest);
 try{if(cur&&s&&!s.dead)seen296(cur);}catch(e){window.__err296=String(e&&e.stack||e);console.error(e);}
 return cur;
};

// ---------- 2. Можно ли поставить цель ----------
function why296(kind,ctx,o={}){
 const W=goalWhy296;
 if(!o.noFull&&active296().length>=goal296.max)return fill296(goalLines296.full,{N:goal296.max});
 if(s.age<(goal296.ageMin[kind]??18))return W.age;
 try{
  switch(kind){
   case 'business':return typeof ownedEnterprises168==='function'&&ownedEnterprises168().length?W.business:'';
   case 'love':{const P=currentPartner();return P?fill296(W.love,{N:P.name}):'';}
   case 'together':{const P=currentPartner();if(!P||P.id!==ctx?.pid)return W.noPair;return P.cohabit&&!far2771(P)?W.together:'';}
   case 'hobby':return clubOn296()?W.hobby:'';
   case 'language':{
    if(country16[s.country]?.[0]!==ctx?.lang)return W.moved;
    return level16(ctx.lang)>=3?W.language:'';
   }
   case 'pet':return petsMine296().length?W.pet:'';
   case 'kids':return typeof kidsAgeOver2772==='function'&&kidsAgeOver2772(s)&&!currentPartner()?W.kids:'';
   case 'work':return s.pension283?.ret?W.retired:''; // только чтение (st283 заводит состояние)
   case 'quit':return habitNow296(ctx?.habit)?'':W.quit;
  }
 }catch(e){return '';}
 return '';
}
// Снимок «как было» — по нему месяц проверяет, сбылось ли.
function snap296(kind,ctx){
 switch(kind){
  case 'home':return {hk:typeof homeKey2771==='function'?homeKey2771():'',hk296:homeKey296()};
  case 'work':return {jk:jobKey296()};
  case 'pet':return {ids:petsMine296().map(p=>p.id)};
  case 'kids':return {n:kids296()};
  case 'travel':return {end:typeof tripEnd2771==='function'?tripEnd2771():-1};
 }
 return {};
}
function setGoal296(key,kind,ctx){
 if(!s||s.dead||activeOf296(key)||why296(kind,ctx))return null;
 const g=goals296(),t=tick296();
 ctx={...(ctx||{})};
 if(kind==='work')ctx.none=!s.job;
 const goal={id:'goal'+(++g.n),key,kind,ctx,t,until:t+(goal296.term[kind]||24),snap:snap296(kind,ctx),status:'active'};
 g.list.push(goal);g.st.set++;
 delete g.pats[key];
 // «Год без сигарет» — с сегодняшнего дня пауза (как «Бросить» в мысли «это уже привычка»).
 if(kind==='quit'){const h=s.habits78?.[ctx.habit];if(h&&h.strength>0&&h.mode!=='pause')h.mode='pause';}
 return goal;
}

// ---------- 3. Проверка в начале месяца ----------
// 'done' — сбылось, 'gone' — стало невозможно, 'fail' — сорвались (привычка), null — ждём.
function goalState296(goal){
 const x=goal.snap||{},c=goal.ctx||{};
 switch(goal.kind){
  case 'business':return typeof ownedEnterprises168==='function'&&ownedEnterprises168().length?{how:'done'}:null;
  case 'travel':return typeof tripEnd2771==='function'&&tripEnd2771()>Math.max(goal.t-1,x.end??-1)?{how:'done'}:null;
  case 'home':{
   // Сняли или купили другое — или переехали к партнёру (живёте у него).
   const h=s.housing,changed=x.hk296!=null?homeKey296()!==x.hk296:homeKey2771()!==x.hk,P=currentPartner();
   const ok=h?.active&&(['rent','own'].includes(h.mode)||h.mode==='host'&&!!P&&h.occupant===P.id);
   return changed&&ok?{how:'done'}:null;
  }
  case 'together':{
   const P=currentPartner();
   if(!P||P.id!==c.pid){const Q=(s.people||[]).find(p=>p.id===c.pid);return {how:'gone',N:Q?.name||'',quiet:!!Q&&Q.alive===false /* смерть: утрата и так записана */};}
   return P.cohabit&&!far2771(P)?{how:'done',N:P.name}:null;
  }
  case 'work':
   if(s.job&&!s.job.suspended28&&jobKey296()!==x.jk)return {how:'done'};
   return typeof retired283==='function'&&retired283()?{how:'gone'}:null;
  case 'love':{const P=currentPartner();return P?{how:'done',N:P.name}:null;}
  case 'hobby':return clubOn296()?{how:'done'}:null;
  case 'language':
   if(country16[s.country]?.[0]!==c.lang)return {how:'gone'};
   return level16(c.lang)>=3?{how:'done'}:null;
  case 'pet':{const p=petsMine296().find(p=>!(x.ids||[]).includes(p.id));return p?{how:'done',N:p.name}:null;}
  case 'kids':{
   if(kids296()<=(x.n??0))return null;
   // Самый младший — и умерший в тот же месяц (иначе имени в записи нет).
   const kid=(s.people||[]).filter(p=>['Сын','Дочь','Ребенок'].includes(p?.role)&&p.name).sort((a,b)=>(a.age??99)-(b.age??99)||(a.alive===false)-(b.alive===false))[0];
   return {how:'done',N:kid?.name||''};
  }
  case 'quit':{
   const h=s.habits78?.[c.habit];
   if(h&&h.used!=null&&h.used>goal.t)return {how:'fail'};
   return tick296()>=goal.until?{how:'done'}:null;
  }
 }
 return null;
}
function close296(goal,how,o={}){
 const g=goals296(),t=tick296(),T=goalLines296,ok=how==='done';
 goal.status=ok?'done':how==='drop'?'dropped':'failed';goal.how=how;goal.end=t;
 if(!o.quiet)s.mood=clamp(s.mood+(ok?goal296.mood.done:goal296.mood.bitter));
 g.st[ok?'done':how==='drop'?'drop':'fail']++;
 delete g.seen[goal.key];delete g.pats[goal.key];
 (g.rest??={})[goal.key]=t+(goal296.rest||0);
 g.list=g.list.filter(x=>x!==goal);
 g.closed=[goal,...g.closed].slice(0,goal296.closedKeep);
 const field=ok?'done':how==='gone'&&T296(goal.kind,goal.ctx).gone?'gone':'fail';
 const list=how==='drop'?T.dropText:(goal.kind==='work'&&goal.ctx?.none&&ok?T296('work').doneNone:T296(goal.kind,goal.ctx)[field])||[];
 const text=fill296(pick296(list,'rec|'+goal.id+'|'+how),{N:o.N||'',X:goal.ctx?.lang?langName296(goal.ctx.lang):''});
 const title=(ok?T.recDone:how==='drop'?T.recDrop:T.recFail)+' · '+name296(goal);
 if(o.quiet){goal.quiet=true;return;} // тихо: без записи и горечи
 try{log(title,text,'Цели');}catch(e){console.error(e);}
}
function goalsMonth296(){
 const g=goalsRead296();if(!g)return;
 const t=tick296();
 if(g.mt===t)return;
 g.mt=t;
 for(const [k,p] of Object.entries(g.pats))if(!p||t-p.last>window296(k))delete g.pats[k];
 for(const [k,r] of Object.entries(g.rest||{}))if(r<=t)delete g.rest[k];
 for(const [k,l] of Object.entries(g.seen)){const f=(l||[]).filter(x=>t-x<=window296(k));if(f.length)g.seen[k]=f;else delete g.seen[k];}
 for(const goal of active296()){
  let r=null;try{r=goalState296(goal);}catch(e){console.error(e);r=null;}
  if(r)close296(goal,r.how,r);
  else if(t>=goal.until)close296(goal,'fail');
 }
}
autonomousMonth=function(...args){
 const out=goalsBase296.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead)goalsMonth296();}catch(e){window.__err296=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- 4. Шаг к цели: существующие окна ----------
function step296(goal){
 const c=goal.ctx||{},L=word296(goal.kind,c,'step');
 const go=id=>{const why=typeof why2771==='function'?why2771(id):'';return {label:L,hint:why||undefined,disabled:!!why,fn:()=>launch2771(id)};};
 switch(goal.kind){
  case 'business':{
   const why=typeof why2771==='function'?why2771('enterprise152'):'';
   const t=c.type&&typeof enterpriseTypes152!=='undefined'&&enterpriseTypes152[c.type]?c.type:null;
   return {label:L,hint:why||undefined,disabled:!!why,fn:()=>t&&typeof enterpriseSpecialtyMenu153==='function'?enterpriseSpecialtyMenu153(t):launch2771('enterprise152')};
  }
  case 'travel':return go('travel52');
  case 'home':{const why=typeof why2771==='function'?why2771('housing'):'';return {label:L,hint:why||undefined,disabled:!!why,fn:()=>{
   housingSearch41(c.op||(s.housing?.mode==='own'?'buy':'rent'));
   if(c.area&&typeof housingFilter27525==='function')housingFilter27525('area',c.area); // как кнопка мысли о районе
  }};}
  case 'together':return {label:L,fn:()=>householdMenu54()};
  case 'work':return go('vacancies58');
  case 'love':return go('romance');
  case 'hobby':return go('clubs');
  case 'language':return go('languages');
  case 'pet':return go('pets');
  case 'kids':return {label:L,fn:()=>{if(typeof reproductionMenu65==='function')reproductionMenu65();}};
  case 'quit':return {label:L,fn:()=>habitDetail78(c.habit)};
 }
 return null;
}

// ---------- 5. Окно мысли: «Опять …» и «Сделать целью» ----------
function setOpt296(key,kind,ctx,onSet){
 ctx=ctxNow296(kind,ctx);
 const term=goal296.term[kind]||24,why=why296(kind,ctx);
 const D=typeof span273==='function'?span273(term):term+' мес.';
 return {label:goalLines296.set+' · '+word296(kind,ctx,'name'),
  hint:why||fill296(goalLines296.setHint,{D,M:goal296.mood.done}),disabled:!!why,
  fn:()=>{const goal=setGoal296(key,kind,ctx);if(!goal)return;if(onSet)onSet(goal);save();setTimeout(goalsMenu296,0);}};
}
if(goalsBase296.openThought2771)openThought2771=function(id,...a){
 let cur=null;try{cur=current2771(id);}catch(e){cur=null;}
 const key=cur?.pat296||null,goal=cur?.goal296?active296().find(x=>x.id===cur.goal296):null;
 if(!cur||!key&&!goal)return goalsBase296.openThought2771.call(this,id,...a);
 const sh=show;
 show=function(title,text,opts,...rest){
  show=sh;
  try{
   if(title==='Мысль'&&Array.isArray(opts)){
    if(goal){
     // «Шаг к ней — кнопкой ниже» — только если такая кнопка в окне мысли есть (у соблазна её нет: там «Закурить»).
     const D=typeof sinceMonth273==='function'?sinceMonth273(goal.t):'';
     const st=step296(goal),has=!!st&&opts.some(o=>o&&!o.disabled&&o.label===st.label);
     text=text+' '+fill296(goalLines296.now,{D})+(has?' '+goalLines296.nowStep:'');
    }else{
     const p=goalsRead296()?.pats?.[key];
     if(p){
      // «Мдаа… это уже привычка» говорит само за себя — без «Опять …».
      if(cur.src!=='habit')text=text+' '+fill296(pick296(T296(p.kind,p.ctx)[p.kind==='work'&&!s.job?'leadNone':'lead']||T296(p.kind,p.ctx).lead,'lead|'+key+'|'+tick296()));
      const why=why296(p.kind,p.ctx,{noFull:true});
      if(!why){
       const st=s.thoughts2771;
       const o=setOpt296(key,p.kind,p.ctx,()=>{if(st&&st.cur===cur){st.cur=null;st.st.acted++;}try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}});
       opts=[...opts.slice(0,-1),o,...opts.slice(-1)];
      }
     }
    }
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return goalsBase296.openThought2771.call(this,id,...a);}finally{show=sh;}
};
// «Ожидают ответа»: повторяющаяся мысль — «Мысль · снова» (только подпись, порядок прежний).
decisionItems24=function(...args){
 const list=goalsBase296.decisionItems24.apply(this,args);
 try{
  if(Array.isArray(list)&&s&&!s.dead)return list.map(i=>i?.ref?.kind==='thought2771'&&(i.q?.pat296||i.q?.goal296)?{...i,note:goalLines296.again}:i);
 }catch(e){console.error(e);}
 return list;
};

// ---------- 6. Окно «Цели» ----------
function patterns296(){
 const g=goalsRead296();if(!g)return [];
 return Object.entries(g.pats||{}).filter(([k,p])=>p&&!activeOf296(k)&&!why296(p.kind,p.ctx,{noFull:true})).map(([k,p])=>({key:k,...p,ctx:ctxNow296(p.kind,p.ctx)}));
}
function untilLine296(goal){return typeof untilMonth273==='function'?untilMonth273(goal.until-1):'';}
function goalsMenu296(){
 if(!s||s.dead)return;
 const L=goalLines296,goals=active296(),pats=patterns296(),closed=(goalsRead296()?.closed||[]).slice(0,5);
 const opts=[],main=[];
 for(const goal of goals){const o=step296(goal);if(!o)continue;if(opts.some(x=>x.label===o.label))o.label+=' · '+name296(goal);opts.push(o);main.push(o.label);}
 for(const p of pats){const o=setOpt296(p.key,p.kind,p.ctx);opts.push(o);main.push(o.label);}
 for(const goal of goals)opts.push({label:L.drop+' · '+name296(goal),hint:fill296(L.dropHint,{M:Math.abs(goal296.mood.bitter)}),fn:()=>{
  const x=activeOf296(goal.key);if(!x)return;close296(x,'drop');save();render();setTimeout(goalsMenu296,0);}});
 opts.push({label:L.close,fn:()=>{}});
 const rowsOf=()=>[
  ...goals.map(goal=>({label:name296(goal),value:untilLine296(goal),note:word296(goal.kind,goal.ctx,'goal')+' · '+(typeof sinceMonth273==='function'?'цель '+sinceMonth273(goal.t):'')})),
  ...(pats.length?[{label:L.patterns,value:pats.map(p=>word296(p.kind,p.ctx,'about')).join(', ')}]:[]),
  ...closed.map(goal=>({label:L.history,value:name296(goal),note:goal.status==='done'?L.doneMark:goal.status==='dropped'?L.dropMark:L.failMark}))
 ];
 const text=goals.length||pats.length?L.sub:L.none;
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'goals296',area:'Жизнь',title:L.window,h2:'hide',build:()=>({rows:rowsOf(),need:[],more:[],main:main.map(x=>x),foot:[L.close],text:false,sub:text,mainSecondary:!goals.length})};
 try{show(L.window,card?text:[text,...rowsOf().map(r=>r.label+': '+r.value)].join(' '),opts);}
 finally{if(card)nextCard273=null;}
}

// ---------- 7. Профиль: блок «Цели» ----------
const goalsOpenKey296='life296-open'; // раскрыт ли блок «Цели» — помнит браузер, не сохранение
function goalsOpen296(){try{return localStorage.getItem(goalsOpenKey296)!=='0';}catch(e){return true;}}
function goalsHTML296(){
 if(!s||s.dead)return '';
 const goals=active296(),pats=patterns296(),L=goalLines296;
 if(!goals.length&&!pats.length)return '';
 // 275.67: подпись и значение не повторяют друг друга («Встретить своего человека» — «Встретить своего человека · до …»).
 const rows=goals.map(goal=>{const n=name296(goal),w=word296(goal.kind,goal.ctx,'goal'),u=untilLine296(goal);return [esc(n),esc(String(w).toLowerCase()===String(n).toLowerCase()?cap296(u):cap296(w)+' · '+u)];});
 if(pats.length)rows.push([esc(L.patterns),esc(cap296(pats.map(p=>word296(p.kind,p.ctx,'about')).join(', ')))]);
 const dl=rows.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');
 return '<div class="traits27542 goals296"><details class="goals296-box"'+(goalsOpen296()?' open':'')+'><summary>'+esc(L.window)+'</summary>'
  +'<dl class="biography traits-rows27542">'+dl+'</dl><button class="small goals296-open" onclick="goalsMenu296()">'+esc(L.open)+'</button></details></div>';
}
if(goalsBase296.profile05)profile05=function(...args){
 let html=goalsBase296.profile05.apply(this,args);
 try{if(s)html+=goalsHTML296();}catch(e){console.error(e);}
 return html;
};
// «Найти действие» → «Цели и мечты».
actionCatalog24=function(...args){
 const list=goalsBase296.actionCatalog24.apply(this,args);
 try{if(Array.isArray(list)&&s)list.push({id:'goals296',group:'Досуг',label:goalLines296.open,keywords:goalLines296.search,reason:'',fn:()=>goalsMenu296()});}catch(e){console.error(e);}
 return list;
};
// Продолжение жизни: цели — мечты прежнего героя, новому не переходят.
if(goalsBase296.transformLife274)transformLife274=function(F,O,...rest){
 const out=goalsBase296.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.goals296)delete F.goals296;}catch(e){console.error(e);}
 return out;
};
(function style296(){
 if(typeof document==='undefined'||document.getElementById('goals296-style'))return;
 const st=document.createElement('style');st.id='goals296-style';
 st.textContent='.goals296 .goals296-open{margin:8px 0 0}';
 (document.head||document.documentElement).appendChild(st);
 document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.classList&&d.classList.contains('goals296-box'))try{localStorage.setItem(goalsOpenKey296,d.open?'1':'0');}catch(err){}},true);
})();
