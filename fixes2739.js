'use strict';
/* Сборка 273.9 «Здоровье, привычки, происшествия: окна» (CHANGES-273.txt, раздел 273.9; план backlog-0512, пункт 6).
   Подключается последним перед forks306.js (после fixes27574.js); слова и числа — fixes2739-data.js. Тест —
   tools/verify2739_windows.js (BASE=1 — без файлов). Отрисовка ничего не пишет; случайные числа игры не тратятся (h2752);
   прогноз = факт (своих регулярных денег нет).
   • «Перекур с коллегами» и «Ещё по одной?» (habits78, окно очереди habit78) — карточка 273: что происходит (9 и 7
     поводов по h2752 вместо одной фразы), «Сейчас», «Один раз», «Если войдёт в привычку» (месяц привычки и потолок
     здоровья), на кнопке «Закурить» / «Выпить» — цена, настроение и сколько раз до привычки (третий раз без перерыва
     дольше 4 мес.): числа — те, что потом применит useHabit78 (habitCost78, сила привычки, habits261). Подписи и
     порядок вариантов прежние. Частота — прежняя (коллеги — раз в 2 года, шанс 45%; шлюз 277b: обычное окно, один вид
     раз в полгода — windowCooldown277.habit78 записан явно): стенд — 0,45 в год у работающих полный день, 0,05 у
     остальных.
   • Та же подсказка — у «Закурить» / «Выпить» в мысли-соблазне 277.1 и в «Курение» / «Алкоголь» («Выйти на перекур»,
     «Выпить вечером»); в «Курение» / «Алкоголь» — карточка (сейчас, цена, здоровье, риск срыва) и причины у серых
     кнопок; привычка сошла на нет, а режим остался — «Привычки сейчас нет», «Вернуться к обычному режиму» скрыта.
     «Тянет закурить / выпить» — у «Перетерпеть» шанс сорваться числом (relapseChance261 — тот же, что бросают).
   • «Разговор между делами» и «Увлечение на свободный вечер» (clock.js) — не окна, а скрытая рутина (4 и 2,4 в год).
     Сами события и их последствия прежние; не больше одного каждого за календарный год приходит в «Историю»
     зарисовкой «Между делами · Имя» / «Вечер с увлечением · Фотография» (класс — строка в director277-data.js, лимит
     зарисовок 277) с текстом по человеку (кто он вам, чего хочет) или по вашему увлечению.
   • «Помощь без оплаты» (и любое лечение болезни) не длится дольше, чем болезнь без помощи: illLeft2739 — точечно в
     life23.js, notices270.js, family17.js, health284.js (подсказки и записи — те же числа); травма — resolveIncident56.
   • Подробности пятнадцати окон каталога 245 (хвост 275.22): E0001, E0003, E0009, E0015, E0031, E0033, E0034, E0036,
     E0037, E0038, E0039, E0040, E0091, E0092, E0095 — текст вместо общей строки, тем же путём, что E0052/E0081/E0096/
     E0098 (detail27522, extraText27522). */

const B2739={};
for(const k of ['resolvePending','log','extraText27522','openDecision24','acts2771','habitDetail78','resolveIncident56'])
 B2739[k]=typeof window[k]==='function'?window[k]:null;
const T2739=win2739T,N2739=win2739N;

// ---------- 0. Помощники ----------
function tick2739(){return s?.clock?.ticks??0;}
function h2739(k){return typeof h2752==='function'?h2752('2739|'+k):.5;}
function pick2739(list,k){return list?.length?list[Math.floor(h2739(k)*list.length)%list.length]:'';}
// {ключ} — подстановка; {м|ж} — по полу f, <м|ж> — по полу g (второй человек).
function fill2739(text,o={},f=false,g=false){
 let t=String(text??'');
 for(const [k,v] of Object.entries(o))if(v!=null)t=t.split('{'+k+'}').join(String(v));
 t=t.replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>f?b:a);
 return t.replace(/<([^<>|]*)\|([^<>]*)>/g,(m,a,b)=>g?b:a);
}
function cap2739(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function until2739(t){try{return typeof untilMonth273==='function'?untilMonth273(t):'за '+Math.max(1,t-tick2739())+' мес.';}catch(e){return '';}}
function in2739(t){try{return typeof inMonth273==='function'?inMonth273(t):'через '+Math.max(1,t-tick2739())+' мес.';}catch(e){return '';}}
function pct2739(p){return Math.round(p*100)+'%';}
// Подменить show() на один вызов окна с заголовком title (или первый, если title не задан).
function withShow2739(title,edit,fn){
 const old=show;let done=false;
 show=function(t,text,opts,...rest){
  if(!done&&(!title||(Array.isArray(title)?title.includes(t):t===title))){
   done=true;
   try{const r=edit(t,text,opts);if(r){text=r.text??text;opts=r.opts??opts;if(r.card&&typeof nextCard273!=='undefined')nextCard273=r.card;}}
   catch(e){console.error(e);}
  }
  return old.call(this,t,text,opts,...rest);
 };
 try{return fn();}finally{show=old;}
}

// ---------- 1. Привычки: что даст этот раз ----------
// Те же правила, что useHabit78 (habits78.js) и habitCost78 (habits261.js): повтор — если прошлый раз не дальше 4 мес.,
// сила 3 без режима — привычка (каждый месяц сама), её месяц — 7% месячной зарплаты страны у курения, 5% у выпивки
// (9% с силы 5), потолок здоровья ниже на 2 и 1 (habitPenalty261). Срок повтора: autonomousMonth (habits78.js) в месяц,
// когда с прошлого раза прошло 4 месяца и номер месяца кратен 3, снимает единицу силы раньше окна — повтор в этот месяц
// только возвращает её, поэтому срок тогда на месяц раньше (untilTick2739). В режиме «Сокращение» или «Пауза» сила
// растёт так же, но сама собой привычка не идёт (каждый месяц — только без режима). Ничего не пишет.
function regCost2739(kind,strength){
 const month=(c().wage||0)/12,share=kind==='smoke'?.07:(strength>=5?.09:.05);
 return Math.max(1,Math.round(month*share));
}
function habitHp2739(kind,strength){return kind==='smoke'?(strength>=5?3.5:2):(strength>=5?3:1);}
function untilTick2739(t){return (t+4)%3===0?t+3:t+4;}
function habitPlan2739(kind){
 const h=habits78()[kind]||{strength:0},t=tick2739(),st=h.strength||0;
 const recurring=st>=3&&!h.mode,repeated=h.used!=null&&t-h.used<=4;
 const next=Math.min(6,repeated?st+1:1);
 return {kind,h,t,used:h.used===t,cost:habitCost78(kind),next,mood:recurring?0:(kind==='smoke'?1:2),recurring,
  reg:regCost2739(kind,Math.max(3,next)),hp:habitHp2739(kind,Math.max(3,next)),mode:h.mode||null,until:untilTick2739(t)};
}
function habitHint2739(kind){
 const P=habitPlan2739(kind),H=T2739.hint;
 if(P.used)return H.used;
 const o={cost:money(P.cost),reg:money(P.reg),mood:P.mood,hp:String(P.hp).replace('.',','),until:until2739(P.until),next:P.next};
 if(P.recurring)return fill2739(H.regular,o);
 if(P.mode==='pause')return fill2739(H.pause,o);
 if(P.mode)return fill2739(H.limit,o);
 return fill2739(P.next>=3?H.third:P.next===2?H.second:H.first,o);
}
function habitState2739(kind){
 const h=habits78()[kind]||{strength:0},S=T2739.state,st=h.strength||0;
 if(h.mode==='pause'||h.mode==='limit')return S[h.mode]+(st?'':S.gone);
 if(!st)return S.none;
 return st>=3?S.regular:fill2739(S.rare,{n:st});
}
function habitRows2739(kind){
 const P=habitPlan2739(kind),R=T2739.rows,rows=[{label:R.now,value:habitState2739(kind)}];
 rows.push({label:R.once,value:fill2739(T2739.once,{cost:money(P.cost),mood:P.mood})});
 if(P.mode)rows.push({label:T2739.mode.label,value:T2739.mode[P.mode]||T2739.mode.limit});
 else if(!P.recurring)rows.push({label:R.habit,value:fill2739(T2739.habit,{reg:money(P.reg),hp:String(P.hp).replace('.',',')}),note:T2739.habitNote});
 return rows;
}
// Окно «Перекур с коллегами» / «Ещё по одной?»: повод, карточка, подсказки на кнопках.
const habitTitles2739={work:'Перекур с коллегами',social:'Ещё по одной?'};
function habitWindow2739(q){
 const ctx=q.context,kind=q.kind,text=pick2739(T2739[ctx],'hw|'+ctx+'|'+tick2739());
 return withShow2739(habitTitles2739[ctx],(t,old,opts)=>{
  const o=(opts||[]).map(x=>{
   if(!x)return x;
   if(x.label==='Закурить'||x.label==='Выпить')return {...x,hint:habitHint2739(kind)};
   if(x.label==='Пойти, но не курить')return {...x,hint:T2739.walk};
   if(x.label==='Пропустить'||x.label==='Взять безалкогольное')return {...x,hint:T2739.skip[kind]||T2739.skip.smoke};
   return x;
  });
  const card={kind:'habit2739',area:T2739.area,sub:text,build:()=>({rows:habitRows2739(kind),need:[],
   main:[/^Закурить$/,/^Выпить$/,/^Пойти, но не курить$/,/^Взять безалкогольное$/,/^Пропустить$/],
   more:[{title:T2739.more.title,text:T2739.more.text}],moreHint:'как складывается привычка',text:false})};
  return {text,opts:o,card};
 },()=>B2739.resolvePending.call(this));
}
// «Тянет закурить / выпить» (habits261 craving261): шанс сорваться у «Перетерпеть» числом — тот же relapseChance261.
function cravingWindow2739(q){
 return withShow2739(['Тянет закурить','Тянет выпить'],(t,text,opts)=>{
  let p=null;try{p=relapseChance261(habit261(q.kind));}catch(e){}
  if(p==null)return null;
  return {opts:(opts||[]).map(x=>x&&x.label==='Перетерпеть'?{...x,hint:fill2739(T2739.crave,{p:pct2739(p),word:typeof riskWord261==='function'?riskWord261(p):''}).replace(/^ · /,'')}:x&&(x.label==='Закурить'||x.label==='Выпить')?{...x,hint:money(habitCost78(q.kind))+' · пауза закончится'}:x)};
 },()=>B2739.resolvePending.call(this));
}
if(B2739.resolvePending)resolvePending=function(...a){
 const q=s?.pending?.[0];
 if(q?.type==='habit78'&&habitTitles2739[q.context]&&['smoke','drink'].includes(q.kind))return habitWindow2739.call(this,q);
 if(q?.type==='craving261'&&['smoke','drink'].includes(q.kind))return cravingWindow2739.call(this,q);
 return B2739.resolvePending.apply(this,a);
};
// Мысль-соблазн 277.1: та же подсказка на «Закурить» / «Выпить».
if(B2739.acts2771)acts2771=function(cur,...a){
 const out=B2739.acts2771.call(this,cur,...a);
 try{
  if(cur?.src==='tempt'&&['smoke','drink'].includes(cur.kind)&&Array.isArray(out))
   return out.map(x=>x&&x.fn&&!x.disabled&&/^(Закурить|Выпить)$/.test(String(x.label))?{...x,hint:habitHint2739(cur.kind)}:x);
 }catch(e){console.error(e);}
 return out;
};
// «Курение» / «Алкоголь»: карточка, причины серых кнопок, подсказка у разового эпизода.
function habitDetailEdit2739(kind,title,text,opts){
 const h=habits78()[kind]||{strength:0},t=tick2739(),W=T2739.why,st=h.strength||0;
 let task=null;try{task=quitTask261();}catch(e){}
 if(!st&&h.mode)text=String(text).replace(/^(Пауза|Сокращение)\./,'$1. '+T2739.detailNone);
 // habits261 пишет «Месяц курения обходится в N» и в режиме, где месяца нет — только разы по вашему решению.
 if(h.mode)text=String(text).replace(/Месяц (курения|выпивки) обходится в ([^.]+)\./,'Раз обходится в $2.');
 const o=(opts||[]).map(x=>{
  if(!x)return x;
  const l=String(x.label||'');
  if(l==='Выйти на перекур'||l==='Выпить вечером')return {...x,hint:habitHint2739(kind),why:x.disabled?W.used:undefined};
  if(l==='Сократить')return x.disabled?{...x,why:!st?W.noHabit:W.limit}:x;
  if(l==='Сделать паузу')return x.disabled?{...x,why:!st?W.noHabit:W.pause}:x;
  if(/^Попросить поддержки · |^Записать причину для паузы$/.test(l))return x.disabled?{...x,why:!st?W.noHabit:!h.mode?W.noMode:fill2739(W.support,{when:in2739((h.supported??t)+3)})}:x;
  if(/^Записаться в группу поддержки$|^Группа поддержки уже в расписании$/.test(l))return x.disabled?{...x,why:task?W.task:W.weak}:x;
  return x;
 });
 const R=T2739.rows,rows=[{label:R.now,value:habitState2739(kind)}];
 if(st>=3&&!h.mode)rows.push({label:'Цена',value:money(habitCost78(kind))+'/мес.'});
 else rows.push({label:'Цена',value:fill2739(T2739.price,{cost:money(habitCost78(kind))})});
 try{const p=habitPenalty261()[kind];if(p.now+p.lasting>=1)rows.push({label:R.health,value:'потолок ниже на '+Math.round(p.now+p.lasting)});}catch(e){}
 try{if(h.mode&&st>=4)rows.push({label:R.risk,value:pct2739(relapseChance261(habit261(kind)))+' в тяжёлый месяц'});}catch(e){}
 const main=st>=3&&!h.mode?[/^Сделать паузу$/,/^Сократить$/]:h.mode&&st?[/^Записаться в группу поддержки$/,/^Попросить поддержки · /,/^Записать причину для паузы$/]:[/^Выйти на перекур$/,/^Выпить вечером$/];
 const card={kind:'habitdetail2739',area:T2739.area,build:()=>({rows,need:[],main,more:[{title:T2739.more.title,text:T2739.more.text}],text:false})};
 return {text,opts:o,card};
}
if(B2739.habitDetail78)habitDetail78=function(kind,...a){
 if(!s||s.age<18||s.dead||!habitLabels78[kind])return B2739.habitDetail78.call(this,kind,...a);
 return withShow2739(habitLabels78[kind],(t,text,opts)=>habitDetailEdit2739(kind,t,text,opts),()=>B2739.habitDetail78.call(this,kind,...a));
};

// ---------- 2. «Разговор между делами» и «Увлечение на свободный вечер» — редкой зарисовкой ----------
function st2739(){return s.fix2739??={};}
// Тексты «мама звонит спросить, как вы едите» — только взрослому, который живёт отдельно; «на кухне» — с партнёром,
// с которым живёте; «как в детстве» — взрослым братьям и сёстрам.
function talkKind2739(p){
 const r=String(p.role||''),adult=s.age>=18;
 if(p.age<18)return 'kid';
 if(r==='Мать'||r==='Отец')return adult&&s.housing?.mode!=='parents'?'parent':'any';
 if(r==='Ребенок'||r==='Сын'||r==='Дочь')return 'child';
 if(r==='Партнер'||(typeof currentPartner==='function'&&currentPartner()===p))return p.cohabit?'partner':'any';
 if(r==='Брат'||r==='Сестра')return adult?'sibling':'any';
 return T2739.talk[p.want]?p.want:'any';
}
function talkText2739(p,k){
 // Герой 6–13 лет — свои детские тексты (двор, школа, кружок; взрослый рядом), с 14 — общие.
 if(s.age<14)return fill2739(pick2739(p.age>=18?T2739.talk.kidAdult:T2739.talk.kidPeer,'talkkid|'+k+'|'+p.id),{N:p.name},p.gender==='f');
 const kind=talkKind2739(p),pool=[...(T2739.talk[kind]||[]),...(kind==='kid'||kind==='parent'?[]:T2739.talk.any)];
 return fill2739(pick2739(pool,'talk|'+k+'|'+p.id),{N:p.name},p.gender==='f');
}
function hobbyKey2739(k){
 const keys=Object.entries(s.hobbies||{}).filter(([key,v])=>v&&typeof hobbies!=='undefined'&&hobbies[key]).sort((a,b)=>(b[1].sessions||0)-(a[1].sessions||0)).slice(0,3).map(x=>x[0]);
 return keys.length?pick2739(keys,'hk|'+k):null;
}
function hobbyNote2739(k){
 if(s.age<14)return {title:T2739.hobbyTitle,text:pick2739(T2739.hobby.kid,'htkid|'+k)};
 const curious=s.clock?.temper==='curious'&&h2739('cur|'+k)<.5,key=curious?null:hobbyKey2739(k);
 const list=curious?T2739.hobby.curious:key&&T2739.hobby[key]?T2739.hobby[key]:T2739.hobby.any;
 const name=key&&T2739.hobby[key]&&hobbies[key]?hobbies[key][0]:''; // увлечение без своих текстов — общий текст и заголовок без названия
 return {title:T2739.hobbyTitle+(name?' · '+name:''),text:pick2739(list,'ht|'+k+'|'+(key||''))};
}
function quiet2739(kind,title,text){
 if(!s||s.dead||!s.clock)return null;
 const y=s.year,t=tick2739(),N=N2739[kind];
 if(s.fix2739?.[kind]===y||h2739(kind+'|'+t)>=N.p)return null;
 if(kind==='talk'){
  const p=(s.people||[]).filter(x=>x.alive&&x.name&&String(text).startsWith(x.name+' выходит на связь')).sort((a,b)=>b.name.length-a.name.length)[0];
  if(!p)return null;
  return {title:T2739.talkTitle+' · '+p.name,text:talkText2739(p,t)};
 }
 return hobbyNote2739(t);
}
if(B2739.log)log=function(title,text,tag='',major=false,...rest){
 const k=String(title)==='Разговор между делами'?'talk':String(title)==='Увлечение на свободный вечер'?'hobby':null;
 if(k&&s&&Array.isArray(s.log)&&String(tag)==='Самостоятельно'){
  let n=null;try{n=quiet2739(k,title,text);}catch(e){console.error(e);}
  if(n){
   const before=s.log[0];
   const out=B2739.log.call(this,n.title,n.text,'Между делами',false);
   if(s.log[0]!==before&&s.log[0]?.title===n.title)st2739()[k]=s.year;
   return out;
  }
 }
 return B2739.log.call(this,title,text,tag,major,...rest);
};

// ---------- 3. «Помощь без оплаты» не дольше, чем без помощи ----------
// Болезнь без лечения проходит за a.left месяцев (таблица diseases23, обратный отсчёт everyday.js). Любое лечение,
// выбранное позже, ставит a.left заново — и при лёгкой болезни «Переждать дома», «Помощь без оплаты», очередь по
// страховке или даже врач в последний месяц делали её длиннее, чем если не делать ничего. Теперь — не длиннее.
function illLeft2739(a,left){
 if(!a||a.treated||!(a.left>0)||!Number.isFinite(+left))return left;
 return Math.min(left,a.left);
}
// Травма (incidents56): срок восстановления без помощи — injury.ends при появлении. Ни выбор помощи, ни «Помощь
// организована с задержкой» (ответа не было, incidentBegin56) не отодвигают его дальше. На кнопках «Организовать
// осмотр» и «Доступная помощь…» — когда восстановитесь при каждом (ответ в последний месяц — бывает один и тот же).
function injEnd2739(q,choice){
 const inj=s?.incidents56?.injury;if(!inj||inj.id!==q?.id)return null;
 const t=tick2739(),want=t+(choice==='clinic'?2:3);
 return inj.ends!=null?Math.min(want,inj.ends):want;
}
if(typeof incidentMenu56==='function'){const base=incidentMenu56;incidentMenu56=function(id,...a){
 let q=null;try{q=incidents56().events.find(x=>x.id===id);}catch(e){}
 if(!q||!['ankle','bikeCrash'].includes(q.kind)||q.status!=='offered')return base.call(this,id,...a);
 return withShow2739(null,(t,text,opts)=>{
  if(!Array.isArray(opts))return null;
  const add=(x,c)=>{const e=injEnd2739(q,c);return e==null?x:{...x,hint:[x.hint,fill2739(T2739.injury,{when:in2739(e)})].filter(Boolean).join(' · ')};};
  return {opts:opts.map(x=>x&&/^Организовать осмотр/.test(x.label)?add(x,'clinic'):x&&/^Доступная помощь и более долгое восстановление/.test(x.label)?add(x,'public'):x)};
 },()=>base.call(this,id,...a));
};}
if(typeof incidentBegin56==='function'){const base=incidentBegin56;incidentBegin56=function(...a){
 const inj=s?.incidents56?.injury,before=inj?.ends,iid=inj?.id;
 const out=base.apply(this,a);
 try{const j=s?.incidents56?.injury;if(j&&before!=null&&j.id===iid&&j.ends>before)j.ends=before;}catch(e){console.error(e);}
 return out;
};}
if(B2739.resolveIncident56)resolveIncident56=function(id,choice,...a){
 const z=s?.incidents56,inj=z?.injury,before=inj?.ends,iid=inj?.id;
 const out=B2739.resolveIncident56.call(this,id,choice,...a);
 try{const j=s?.incidents56?.injury;if(j&&before!=null&&j.id===iid&&j.ends>before)j.ends=before;}catch(e){console.error(e);}
 return out;
};

// ---------- 4. Подробности окон каталога 245 ----------
const cat2739=Object.keys(T2739.cat);
if(typeof detail27522!=='undefined'&&Array.isArray(detail27522))for(const id of cat2739)if(!detail27522.includes(id))detail27522.push(id);
function catText2739(q){
 const D=T2739.cat[q.event];if(!D)return null;
 const key='cat|'+q.event+'|'+q.id,pk=(l,n)=>pick2739(l,key+'|'+n);
 const byHobby=m=>m[q.hobby]||m.any;
 const p=q.person?living(q.person):null,f=p?.gender==='f';
 switch(q.event){
  case 'E0001':return fill2739(D.t,{who:pk(D.who,'w'),topic:pk(D.topic,'t'),need:pk(D.need,'n')});
  case 'E0003':return fill2739(D.t,{kind:pk(D.kind,'k')});
  case 'E0009':return fill2739(D.t,{why:pk(D.why,'w')});
  case 'E0015':return fill2739(D.t,{why:pk(D.why,'w'),how:pk(D.how,'h')});
  case 'E0031':return fill2739(D.t,{what:byHobby(D.what),who:pk(D.who,'w'),n:pk(D.n,'n')});
  case 'E0033':return p?fill2739(D.t,{N:p.name,what:byHobby(D.what),tail:pk(D.tail,'t')},f):null;
  case 'E0034':return fill2739(D.t,{what:byHobby(D.what)});
  case 'E0036':return fill2739(D.t,{name:pk(D.name,'n')});
  case 'E0037':return fill2739(D.t,{what:byHobby(D.what)});
  case 'E0038':return fill2739(D.t,{what:byHobby(D.what)});
  case 'E0039':return fill2739(D.t,{who:pk(D.who,'w')});
  case 'E0040':return p?fill2739(D.t,{N:p.name,place:pk(D.place,'p')},f):null;
  case 'E0091':return p?fill2739(D.t,{N:p.name,where:pk(D.where,'w'),problem:pk(D.problem,'p')},f):null;
  case 'E0092':{
   if(!p)return null;
   const last=p.social17?.last,gap=Number.isFinite(last)?Math.max(3,Math.floor((tick2739()-last)/12)):3;
   return fill2739(D.t,{N:p.name,where:pk(D.where,'w'),gap:years(gap)},f);
  }
  case 'E0095':{
   const S=q.subject?living(q.subject):null,club=(typeof clubState19==='function'?clubState19().memberships:[]).find(m=>m.id===q.club);
   const cname=club&&typeof clubsCatalog19!=='undefined'?clubsCatalog19[club.type]?.name:null;
   if(!p||!S||!cname)return null;
   return fill2739(D.t,{N:p.name,club:cname,secret:fill2739(pk(D.secret,'s'),{S:S.name},f,S.gender==='f')},f,S.gender==='f');
  }
 }
 return null;
}
if(B2739.extraText27522)extraText27522=function(q,...a){
 if(!q||!cat2739.includes(q.event))return B2739.extraText27522.call(this,q,...a);
 if(q.phase)return null; // второй шаг окна (условия, пересмотр) — прежний текст
 if(q.d27522)return q.d27522;
 let t=null;try{t=catText2739(q);}catch(e){console.error(e);t=null;}
 if(t)q.d27522=t;
 return t;
};
// Окна друзей (friends247) дописывают под текст увлечение и «В разговоре речь о человеке …» — в новом тексте это уже есть.
if(B2739.openDecision24)openDecision24=function(kind,id,...a){
 let q=null;try{q=kind==='catalog245'?decisionRecord24({kind,id}):null;}catch(e){q=null;}
 if(!q||!['E0033','E0040','E0095'].includes(q.event)||!q.d27522&&!catActive2739(q))return B2739.openDecision24.call(this,kind,id,...a);
 const e=typeof data246==='function'?data246(q.event):null;
 return withShow2739(e?.title,(t,text)=>{
  if(!q.d27522)return null;
  const drop=new Set([q.hobby&&typeof hobbies!=='undefined'&&hobbies[q.hobby]?hobbies[q.hobby][0]:null].filter(Boolean));
  return {text:String(text).split('\n').filter(l=>!drop.has(l)&&!/^В разговоре речь о человеке по имени /.test(l)).join('\n')};
 },()=>B2739.openDecision24.call(this,kind,id,...a));
};
function catActive2739(q){try{return typeof catalogActive245==='function'&&catalogActive245(q);}catch(e){return false;}}
