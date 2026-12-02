'use strict';
// 286 «Репертуар театра» (просьбы владелицы 64 и 75): свой театр (вид culture253, профиль bzKinds272.theatre — BZ023,
// BZ038, BZ149…BZ171) ставит свои спектакли из каталога пьес catalog245 (P…) и детских сказок студии (kidsStage2722, S…).
// Кинотеатр (сеансы 269) не тронут: всё здесь — только для bzKind272(b)==='theatre'. Таблицы — business286-data.js.
//
// 1. Репертуар — b.rep286 {shows, past, due, mgr}: 2–5 спектаклей (slots286: по помещению, вторая сцена +1). Спектакль —
//    {id, title, start, prem, cost, by, told}: репетиции 1–3 мес. (prep286: по числу ролей, сказка — 1), премьера в месяц
//    prem, дальше «стареет» (fresh286: премьерный месяц ×1,25, затем затухание к полу; классика и сказки — медленнее, и
//    их пол выше порога «выдохся» — они держатся годами).
// 2. Спрос театра = прежний спрос culture253 × repMult286(b): средний интерес идущих спектаклей (известность пьесы, своя
//    страна) × разнообразие афиши (+ сказка в афише); всё на репетициях — ×0,3. Множитель кладётся модификатором
//    b.cases254.modifiers {case:'theatre286'} только на время месяца (как cinema269 и coverage272) — его видят ядро 263
//    и вторая сцена 272, выручка и деньги считаются прежними функциями.
// 3. Постановка (cost286) — разовый расход со счёта дела: списывается в момент решения (кнопкой или управляющим), в
//    историю дела ложится расходом ближайшего месяца (h.costs, h.paid, h.stage286) — его видят строки дела, «оплачено»,
//    банк и итог года. Прогноз и статус 272 (bzHealth272) её не крутят как ежемесячный расход: деньги уже сняты, счёт это
//    видит (обёртка bzHealth272 ниже). В долг не ставится: не хватает на счёте — в карточке пьесы «Вложить деньги в дело».
// 4. Окна — карточки 273: «Репертуар» (главная — «Поставить спектакль», идущие — «Снять «…»» / «Отменить постановку «…»»),
//    выбор пьесы (фильтры «Жанр», «Для кого», 8–10 вариантов, без настоящих театров), карточка пьесы («Начать репетиции»).
//    Кнопка «Репертуар» и строка афиши — в карточке дела.
// 5. Управляющий (277c, b.mode263==='manager'): сам меняет выдохшийся спектакль, когда на счёте хватает на постановку
//    и месяц расходов (без окна и записи); строка карточки — в managerLine277c (3 мес.). Сами (self/partial) — пункт
//    «Ожидают ответа» «Спектакль выдохся · «…»» (вид rep286, класс ordinary — director277-data.js), «×» — на 3 месяца.
// 6. Записи: премьера своего спектакля — одна запись «Премьера спектакля · «…»» (класс «ответ», строка в
//    director277-data.js); начало репетиций, снятие и замена управляющим — без записи.
// 7. Старое сохранение: у театра без репертуара — 2–3 пьесы по зерну (h2752), будто идут уже 0–9 месяцев, без списаний.
//    Новый театр открывается с 2–3 премьерами в месяц открытия (постановка — в цене открытия; пьесы по зерну из всех
//    подходящих, без премьерного всплеска — открытие уже разгоняет 263). Случайные числа игры
//    не тратятся (выбор, порядок, строки — h2752).

const rep286Base={month:enterpriseLocationMonth168,start:startEnterprise152,menu:enterpriseMenu152,
 items:decisionItems24,record:decisionRecord24,active:decisionActive24,open:openDecision24};
const view286={genre:'all',aud:'all'}; // фильтры окна выбора: только в этой вкладке, в сохранение не пишутся

function qt286(t){return '«'+String(t??'').replace(/«/g,'„').replace(/»/g,'“')+'»';}
function theatre286(b){return !!b&&b.status==='active'&&typeof bzKind272==='function'&&bzKind272(b)==='theatre';}
function money286(b,n){return typeof bzMoney272==='function'?bzMoney272(b,n):money(n);}
function slotsWord286(n){return n+' '+(typeof bzPlural272==='function'?bzPlural272(n,'место','места','мест'):'мест');}
function fullWhy286(n){return 'Все '+slotsWord286(n)+' в репертуаре заняты: сначала снимите спектакль';}
// Стенд (tools/business_bench.js, REP286=auto): только под автоматизацией браузера — в игре не включится.
function bench286(){return typeof window!=='undefined'&&window.BENCH_REP286==='auto'&&typeof navigator!=='undefined'&&navigator.webdriver===true;}
function h286(key){return typeof h2752==='function'?h2752('286|'+key):(typeof visualHash49==='function'?visualHash49('286|'+key):.5);}

// ---------- пьесы ----------
let plays286Cache=null,playIndex286=null;
function plays286(){
 if(plays286Cache)return plays286Cache;
 const byName=Object.fromEntries(Object.entries(countries).map(([k,c])=>[c.name,k])),out=[];
 for(const p of (typeof catalog245!=='undefined'&&catalog245.plays)||[]){
  const kids=p.minAge<=7,m=String(playMeta286[p.id]||'d1m');
  out.push({id:p.id,title:p.title,author:p.author,summary:p.summary,cc:p.country==='Любая'?'':byName[p.country]||'?',
   roles:Array.isArray(p.roles)?p.roles:[],genre:kids?'k':m[0],fame:kids?2:(+m[1]||1),era:kids?'k':m[2]==='c'?'c':'m',kids});
 }
 if(typeof kidsStage2722==='function')for(const p of kidsStage2722())
  out.push({id:p.id,title:p.title,author:p.author,summary:p.summary,cc:'',roles:p.roles||[],genre:'k',fame:2,era:'k',kids:true});
 if(out.length){plays286Cache=out;playIndex286=new Map(out.map(p=>[p.id,p]));}
 return out;
}
function play286(id){plays286();return playIndex286?.get(id)||null;}
// Пьеса спектакля; если её больше нет в каталоге — по сохранённому названию, как малоизвестная драма.
function playOf286(x){return play286(x?.id)||{id:x?.id,title:x?.title||'',author:'',summary:'',cc:'',roles:[],genre:'d',fame:1,era:'m',kids:false};}
function offered286(b,p){return !p.cc||p.cc===b.country||(playLangs286[b.country]||[]).includes(p.cc);}
function author286(a){return String(a||'').split(';')[0].replace(/\s*\([^)]*\)\s*$/,'').trim();}
function prep286(p){const r=p.roles?.length||rep286.cost.roles0;return p.kids?1:r<=2?1:r<=5?2:3;}
// Цена постановки — та же функция, что списывает (stageRaw286) и что стоит на карточке.
function cost286(b,p){
 const c=rep286.cost,roles=Math.min(10,p.roles?.length||c.roles0);
 const cap=enterpriseSpaces157[b.space157??'standard']?.capacity??1;
 return Math.round(businessW263(b)*(c.a+c.b*roles)*(.8+.2*prep286(p))*cap*(p.kids?c.kids:1));
}

// ---------- репертуар и спрос ----------
function slots286(b){
 const r=rep286;let n=r.slots[b.space157??'standard']??3;
 if(b.branch159)n+=r.branch;
 return Math.max(r.min,Math.min(r.max,n));
}
function playBase286(b,p){const k=rep286.base;return k.k0+k.fame*(p.fame||1)+(p.cc&&p.cc===b.country?k.local:0);}
// Свежесть спектакля в месяц tick: 0 — ещё репетируют.
function fresh286(b,x,tick=s.clock.ticks){
 const a=tick-x.prem;if(a<0)return 0;
 const f=rep286.fresh,e=playOf286(x).era;
 // Стартовая афиша (открытие, старое сохранение) — без премьерного всплеска: открытие уже разгоняется по 263 (спрос
 // с 35%), второй скачок интереса сверху делал первый год театра заметно лучше прежнего.
 if(x.by==='start'&&a<2)return f.top;
 if(a===0)return f.prem;
 if(a===1)return f.second;
 return Math.max(f.floor[e]??f.floor.m,f.top*Math.exp(-(a-2)/(f.tau[e]??f.tau.m)));
}
function appeal286(b,x,tick=s.clock.ticks){return playBase286(b,playOf286(x))*fresh286(b,x,tick);}
// Выдохся — свежесть ниже порога; пол классики и сказок равен порогу: они держатся годами и не выдыхаются.
function tired286(b,x,tick=s.clock.ticks){return x.prem<tick&&fresh286(b,x,tick)<rep286.tired;}
function repMult286(b,tick=s.clock.ticks){
 const st=b?.rep286;if(!st)return 1;
 const run=st.shows.filter(x=>x.prem<=tick);
 if(!run.length)return rep286.empty;
 const mean=run.reduce((a,x)=>a+appeal286(b,x,tick),0)/run.length;
 const kids=run.some(x=>playOf286(x).kids)?rep286.kids:0;
 // Разнообразие — по числу идущих, но не больше мест сцены: после переезда в помещение меньше лишние спектакли не в счёт.
 return +(rep286.K*mean*(rep286.variety[0]+rep286.variety[1]*Math.min(slots286(b),run.length))+kids).toFixed(3);
}
// Пьесы, которые театр может поставить сейчас: своя страна, «Любая», тот же язык сцены, сказки; без идущих и снятых
// за последние again мес. Порядок — интерес пьесы и зерно (h2752) на год, фильтры окна выбора.
function pickList286(b,st,view={genre:'all',aud:'all'},n=rep286.pick.n){
 const tick=s.clock.ticks,year=Math.floor(tick/12);
 const busy=new Set((st?.shows||[]).map(x=>x.id));
 const recent=new Set((st?.past||[]).filter(x=>tick-x.to<rep286.pick.again).map(x=>x.id));
 const all=plays286().filter(p=>offered286(b,p)&&!busy.has(p.id)&&!recent.has(p.id)&&
   (view.aud==='all'||(view.aud==='kids')===p.kids)&&(view.genre==='all'||p.genre===view.genre))
  .map(p=>[playBase286(b,p)+.3*h286(b.id+'|'+p.id+'|'+year),p]).sort((x,y)=>y[0]-x[0]).map(r=>r[1]);
 const top=all.slice(0,n);
 // Пьесы своей страны: среди первых n — не меньше 3 («все») или 2 (жанр), если они есть; вытесняют последние чужие.
 if(view.aud!=='kids'){
  const own=p=>!!p.cc&&p.cc===b.country,need=Math.min(view.genre==='all'?3:2,all.filter(own).length);
  const add=all.slice(n).filter(own).slice(0,Math.max(0,need-top.filter(own).length));
  for(const p of add){const i=top.map(own).lastIndexOf(false);if(i<0)break;top.splice(i,1);top.push(p);}
 }
 return top;
}
// Состояние репертуара; у театра без него — стартовый (новый театр: премьеры в месяц открытия; старое сохранение —
// идут уже 0–9 месяцев). Без списаний.
function rep286State(b,fresh=false){
 if(!theatre286(b))return null;
 if(b.rep286&&Array.isArray(b.rep286.shows))return b.rep286;
 const tick=s.clock.ticks,st={v:1,shows:[],past:[],due:0};
 if(b.opened159===tick)fresh=true; // открыт в этом месяце (карточку дела могли нарисовать раньше обёртки открытия)
 const want=Math.min(slots286(b),rep286.start.min+(h286(b.id+'|start')<.5?1:0));
 // Стартовая афиша — пьесы по зерну из всех, что подходят сцене, а не самые известные (иначе первый год театра с громкими
 // названиями сразу был заметно лучше прежнего), и не больше одной сказки.
 const list=pickList286(b,st,{genre:'all',aud:'all'},999).map(p=>[h286(b.id+'|start|'+p.id),p]).sort((x,y)=>x[0]-y[0]).map(r=>r[1]);
 for(const p of list){
  if(st.shows.length>=want)break;
  if(p.kids&&st.shows.some(x=>playOf286(x).kids))continue;
  const prem=fresh?tick:tick-Math.floor(h286(b.id+'|'+p.id+'|age')*10);
  st.shows.push({id:p.id,title:p.title,start:prem,prem,cost:0,by:'start',told:true});
 }
 b.rep286=st;
 return st;
}
function stageRaw286(b,st,p,by){
 const tick=s.clock.ticks,cost=cost286(b,p);
 b.cash-=cost;st.due=(st.due||0)+cost;
 st.shows.push({id:p.id,title:p.title,start:tick,prem:tick+prep286(p),cost,by,told:false});
 return cost;
}
function drop286(b,st,x){
 st.shows=st.shows.filter(y=>y!==x);
 st.past.push({id:x.id,title:x.title,from:x.prem,to:s.clock.ticks});
 st.past=st.past.slice(-40);
}
// Почему нельзя поставить пьесу (пусто — можно). slotWhy286 — без денег: места и повтор (окно выбора серит только по ним,
// а денежную причину показывает карточка пьесы с «Вложить деньги в дело»).
function slotWhy286(b,st,p){
 if(!p)return 'Этой пьесы нет в каталоге';
 const slots=slots286(b);
 if(st.shows.length>=slots)return fullWhy286(slots);
 if(st.shows.some(x=>x.id===p.id))return 'Этот спектакль уже в репертуаре';
 return '';
}
function stageWhy286(b,st,p){
 const why=slotWhy286(b,st,p);if(why)return why;
 const cost=cost286(b,p);
 if(!(b.cash>=cost))return 'На счёте театра '+money286(b,Math.max(0,b.cash))+', постановка стоит '+money286(b,cost);
 return '';
}
function stage286(id,pid){
 const b=bzById272(id),st=rep286State(b),p=play286(pid);
 if(!st||stageWhy286(b,st,p))return false;
 if(!offered286(b,p))return false;
 stageRaw286(b,st,p,'owner');
 save();render();
 return true;
}
function unstage286(id,pid){
 const b=bzById272(id),st=rep286State(b),x=st?.shows.find(y=>y.id===pid);
 if(!x)return false;
 drop286(b,st,x);save();render();
 return true;
}

// ---------- месяц ----------
// Управляющий (и стенд с REP286=auto): один спектакль за раз; выдохшийся — на замену, свободное место — новой пьесой.
// В долг не ставит: на счёте должно хватать на постановку и месяц расходов.
// Месяц расходов — по истории дела без постановок (худший из последних трёх); пока истории меньше трёх месяцев, ничего
// не ставит: стартовый репертуар свежий, а оценить расходы не по чему (иначе резерв уходил на постановку в первый месяц).
function monthCosts286(b){
 const h=(b.history||[]).slice(-3);
 if(h.length<3)return null;
 return Math.max(0,...h.map(x=>(x.costs||0)-(x.stage286||0)));
}
function auto286(b,st,tick){
 const mgr=b.mode263==='manager',bench=bench286();
 if(!mgr&&!bench)return;
 if(st.shows.some(x=>x.prem>tick))return;
 const slots=slots286(b);
 const tired=st.shows.filter(x=>tired286(b,x,tick)).sort((x,y)=>appeal286(b,x,tick)-appeal286(b,y,tick))[0];
 if(st.shows.length>=slots&&!tired)return;
 const p=pickList286(b,st)[0];if(!p)return;
 const cost=cost286(b,p),month=monthCosts286(b);
 if(month==null||!(b.cash-cost>=month))return;
 let off=null;
 if(st.shows.length>=slots){drop286(b,st,tired);off=tired.title;}
 stageRaw286(b,st,p,mgr?'manager':'auto');
 if(mgr)st.mgr={tick,off,on:p.title};
}
function premiereText286(b,x){
 const p=playOf286(x),v=Math.round(playBase286(b,p)*100)/100,pool=v>=1?premiereLines286.hit:v>=.93?premiereLines286.ok:premiereLines286.low;
 const line=pool[Math.floor(h286(b.id+'|'+x.id+'|'+x.prem)*pool.length)%pool.length];
 const who=author286(p.author);
 return b.title+(who?' · '+who:'')+'. '+line+(x.by==='manager'?' Пьесу выбрал управляющий.':'');
}
function premieres286(b,st,tick){
 for(const x of st.shows){
  if(x.told||x.prem>tick)continue;
  x.told=true;
  if(x.by==='start'||x.by==='auto')continue;
  log('Премьера спектакля · '+qt286(x.title),premiereText286(b,x),'Своё дело');
 }
}
enterpriseLocationMonth168=function(b,...args){
 if(!s||s.dead||!theatre286(b)||b.last>=s.clock.ticks)return rep286Base.month.call(this,b,...args);
 const tick=s.clock.ticks,st=rep286State(b);
 try{auto286(b,st,tick);}catch(e){console.error(e);}
 const R=repMult286(b,tick),cs=typeof bzCases272==='function'?bzCases272(b):(b.cases254??={modifiers:[]});
 cs.modifiers=(cs.modifiers||[]).filter(m=>m?.case!=='theatre286');
 const mod={case:'theatre286',until:tick,demand:R};
 cs.modifiers.push(mod);
 let out;
 try{out=rep286Base.month.call(this,b,...args);}
 finally{if(Array.isArray(b.cases254?.modifiers))b.cases254.modifiers=b.cases254.modifiers.filter(m=>m!==mod);}
 const h=b.history?.at(-1);
 if(h&&h.tick===tick){
  h.rep286=R;
  if(st.due>0){h.costs+=st.due;h.paid=(h.paid||0)+st.due;h.stage286=(h.stage286||0)+st.due;st.due=0;}
 }
 if(b.status==='active')premieres286(b,st,tick);
 return out;
};
// Новый театр — с премьерами в месяц открытия.
startEnterprise152=function(...args){
 const before=s?.enterprise152;
 const ok=rep286Base.start.apply(this,args);
 try{const b=s?.enterprise152;if(ok&&b&&b!==before&&theatre286(b)&&!b.rep286)rep286State(b,true);}catch(e){console.error(e);}
 return ok;
};

// ---------- что показать ----------
// Строка спектакля — про интерес публики (свежесть), а не про зал: полон ли зал, решает весь театр.
function fill286(b,x,tick=s.clock.ticks){
 if(x.prem>tick)return 'репетиции · премьера '+bzWhen272(x.prem);
 if(x.prem===tick)return 'премьера в этом месяце';
 const a=tick-x.prem,f=fresh286(b,x,tick);
 const word=tired286(b,x,tick)?'выдохся':f>=.95?'публика идёт охотно':'интерес спадает';
 return 'идёт '+(typeof bzMonths272==='function'?bzMonths272(a):a+' мес.')+' · '+word;
}
// Коротко для кнопки выбора (на телефоне 10 пьес): жанр и «классика»; автор, репетиции — в карточке пьесы.
function shortLine286(p){return (playGenres286[p.genre]||'драма')+(p.era==='c'?', классика':'');}
function playLine286(p){
 const who=author286(p.author),g=playGenres286[p.genre]||'драма';
 return [who,g+(p.kids?' для детей':''),p.era==='c'?'классика':''].filter(Boolean).join(' · ');
}
function afisha286(b){
 const st=b.rep286;if(!st?.shows.length)return '';
 const tick=s.clock.ticks;
 return 'В репертуаре: '+st.shows.map(x=>qt286(x.title)+' — '+fill286(b,x,tick)).join('; ')+'.';
}

// ---------- окна ----------
function backToBusiness286(b){if(typeof selectEnterprise168==='function'&&s.enterprise152?.id!==b.id)selectEnterprise168(b.id);enterpriseMenu152();}
function repertoireMenu286(id){
 const b=bzById272(id),st=rep286State(b);
 if(!st){if(b)return backToBusiness286(b);return;}
 const tick=s.clock.ticks,slots=slots286(b),full=st.shows.length>=slots;
 const run=st.shows.filter(x=>x.prem<=tick).length,prep=st.shows.length-run;
 const sub=b.title+': '+(run?'идёт '+run+' '+bzPlural272(run,'спектакль','спектакля','спектаклей'):'спектакли ещё репетируют')+
  (prep?', '+prep+' — на репетициях':'')+'. Мест в репертуаре — '+slots+'.';
 const how='Спектакль собирает больше всего зрителей в месяц премьеры, потом интерес понемногу спадает: классика и сказки '+
  'держатся годами, новые пьесы — около года. Чем разнообразнее афиша, тем охотнее приходят снова; сказка в афише приводит семьи. '+
  'Постановка оплачивается со счёта театра сразу; пока идут репетиции, она уже занимает место в афише.';
 const opts=[
  {label:'Поставить спектакль',hint:full?'':'свободно мест: '+(slots-st.shows.length),disabled:full,
   why:full?fullWhy286(slots):'',fn:()=>pickMenu286(id)},
  ...st.shows.map(x=>x.prem>tick?{label:'Отменить постановку '+qt286(x.title),hint:'деньги на постановку не вернутся',fn:()=>cancelMenu286(id,x.id)}:
   {label:'Снять '+qt286(x.title),fn:()=>{unstage286(id,x.id);repertoireMenu286(id);}}),
  {label:'Назад',fn:()=>backToBusiness286(b)}
 ];
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'rep286',area:'Своё дело',title:'Репертуар',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:['Поставить спектакль'],settings:[/^Снять «/,/^Отменить постановку «/],
   settingsTitle:'Снять с репертуара',foot:['Назад'],text:false,sub};
  for(const x of st.shows)c.rows.push({label:qt286(x.title),value:fill286(b,x,tick),note:playLine286(playOf286(x))});
  if(!st.shows.length)c.rows.push({label:'Афиша',value:'пока пустая'});
  if(full)c.mainWhy=fullWhy286(slots);
  if(st.shows.length>slots)c.more.unshift({title:'Спектаклей больше, чем мест',text:'Сцена теперь вмещает '+slotsWord286(slots)+'. Лишний спектакль зрителей не прибавляет — его стоит снять.'});
  if(b.mode263==='manager')c.more.push({title:'Управляющий',text:'Пока дело ведёт управляющий, он сам заменяет спектакль, который выдохся, если на счёте хватает на постановку.'});
  c.more.push({title:'Как идут спектакли',text:how});
  c.moreHint='как стареют спектакли';
  return c;
 }};
 try{show('Репертуар · '+b.title,card?sub:[sub,how].join(' '),opts);}
 finally{if(card)nextCard273=null;}
}
// Отмена постановки — через подтверждение: деньги уже потрачены и не вернутся.
function cancelMenu286(id,pid){
 const b=bzById272(id),st=rep286State(b),x=st?.shows.find(y=>y.id===pid);
 if(!x)return repertoireMenu286(id);
 show('Отменить постановку?','Репетиции '+qt286(x.title)+' прервутся, место в афише освободится. '+
  (x.cost>0?'Деньги на постановку — '+money286(b,x.cost)+' — не вернутся.':'Деньги на постановку не вернутся.'),[
  {label:'Отменить постановку',fn:()=>{unstage286(id,pid);repertoireMenu286(id);}},
  {label:'Назад',fn:()=>repertoireMenu286(id)}
 ]);
}
const genreOrder286=['all','c','d','t'],audOrder286=['all','adult','kids'];
const genreWord286={all:'все',c:'комедии',d:'драмы',t:'трагедии'},audWord286={all:'все',adult:'взрослые',kids:'детские'};
function pickMenu286(id){
 const b=bzById272(id),st=rep286State(b);
 if(!st){if(b)return backToBusiness286(b);return;}
 if(view286.aud==='kids')view286.genre='all';
 const list=pickList286(b,st,view286);
 const next=(order,cur)=>order[(order.indexOf(cur)+1)%order.length];
 const opts=[
  {label:'Жанр · '+genreWord286[view286.genre],hint:'показать '+genreWord286[next(genreOrder286,view286.genre)],disabled:view286.aud==='kids',
   why:view286.aud==='kids'?'У сказок жанр один':'',fn:()=>{view286.genre=next(genreOrder286,view286.genre);pickMenu286(id);}},
  {label:'Для кого · '+audWord286[view286.aud],hint:'показать '+audWord286[next(audOrder286,view286.aud)],fn:()=>{view286.aud=next(audOrder286,view286.aud);pickMenu286(id);}},
  ...list.map(p=>{const why=slotWhy286(b,st,p);return {label:qt286(p.title),
   hint:shortLine286(p)+' · '+money286(b,cost286(b,p)),disabled:!!why,why,fn:()=>playMenu286(id,p.id)};}),
  {label:'Назад',fn:()=>repertoireMenu286(id)}
 ];
 const sub=list.length?'Пьесы, которые подходят вашей сцене и зрителям. На счёте театра '+money286(b,Math.max(0,b.cash))+'.':'Под эти фильтры пьес сейчас нет.';
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'pick286',area:'Своё дело',title:'Какую пьесу поставить',h2:'hide',build:()=>
  ({rows:[],need:[],more:[],main:[/^Жанр · /,/^Для кого · /,/^«/],mainSecondary:true,foot:['Назад'],text:false,sub})};
 try{show('Поставить спектакль',sub,opts);}
 finally{if(card)nextCard273=null;}
}
function playMenu286(id,pid){
 const b=bzById272(id),st=rep286State(b),p=play286(pid);
 if(!st||!p)return pickMenu286(id);
 const tick=s.clock.ticks,cost=cost286(b,p),prep=prep286(p),why=stageWhy286(b,st,p);
 const opts=[
  {label:'Начать репетиции',hint:money286(b,cost)+' · премьера '+bzWhen272(tick+prep),disabled:!!why,why,
   fn:()=>{if(!stage286(id,pid))return toast('Сейчас поставить не получится.');repertoireMenu286(id);}},
  {label:'Назад',fn:()=>pickMenu286(id)}
 ];
 const roles=(p.roles||[]).slice(0,6).join(', ');
 const text=[qt286(p.title)+(author286(p.author)?' · '+author286(p.author):'')+'.',p.summary||'',
  'Репетиции — '+prep+' мес., премьера '+bzWhen272(tick+prep)+'. Постановка — '+money286(b,cost)+' со счёта театра.'].filter(Boolean).join(' ');
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'play286',area:'Своё дело',title:qt286(p.title),h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:['Начать репетиции'],foot:['Назад'],text:false,sub:p.summary||''};
  c.rows.push({label:'Пьеса',value:playLine286(p)||'драма'});
  c.rows.push({label:'Репетиции',value:prep+' мес.',note:'премьера '+bzWhen272(tick+prep)});
  c.rows.push({label:'Постановка',value:money286(b,cost),note:'со счёта театра · на счёте '+money286(b,Math.max(0,b.cash))});
  if(roles)c.rows.push({label:'Роли',value:roles});
  if(!(b.cash>=cost)){
   const gap=Math.ceil(cost-Math.max(0,b.cash));
   const lack={text:'На счёте театра не хватает '+money286(b,gap),short:'не хватает денег на счёте театра'};
   if(typeof bzDeposit272==='function')lack.fix={label:'Вложить деньги в дело',hint:money286(b,gap)+' из личных · у вас '+money(s.cash),fn:()=>deposit286(id,pid,gap)};
   c.need.push(lack);
  }else if(why)c.mainWhy=why;
  return c;
 }};
 try{show(p.title,text,opts);}
 finally{if(card)nextCard273=null;}
}

// Вложить ровно недостающее и вернуться в карточку пьесы (без окна «Дело в минусе»: театр здоров, просто пьеса дорогая).
function deposit286(id,pid,gap){
 const b=bzById272(id);if(!b)return;
 const amount=Math.max(1,Math.ceil(gap));
 if(!(s.cash>=amount*fxRate86(b.country)))toast('Не хватает личных денег.');
 else bzDeposit272(id,amount);
 playMenu286(id,pid);
}

// Карточка дела: строка афиши и кнопка «Репертуар».
enterpriseMenu152=function(...args){
 const b=s?.enterprise152;
 let st=null;try{st=rep286State(b);}catch(e){console.error(e);}
 if(!st)return rep286Base.menu.apply(this,args);
 const showBase=show,tick=s.clock.ticks;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  const list=Array.isArray(opts)?opts.slice():[];
  const run=st.shows.filter(x=>x.prem<=tick).length,tired=st.shows.some(x=>tired286(b,x,tick));
  const btn={label:'Репертуар',hint:(run?'идёт '+run+' '+bzPlural272(run,'спектакль','спектакля','спектаклей'):'спектакли репетируют')+
   (tired?' · есть выдохшийся':st.shows.length<slots286(b)?' · есть свободное место':''),fn:()=>repertoireMenu286(b.id)};
  const i=list.findIndex(o=>o?.label==='Как вы ведёте дело');
  list.splice(i>=0?i+1:0,0,btn);
  const line=afisha286(b);
  return showBase.call(this,title,String(text??'')+(line?'\n'+line:''),list,...rest);
 };
 try{return rep286Base.menu.apply(this,args);}finally{show=showBase;}
};
// Управляющий: что он сделал с репертуаром за последние 3 месяца — в его строке карточки дела.
if(typeof managerLine277c==='function'){
 const managerLineBase286=managerLine277c;
 managerLine277c=function(b,...a){
  const out=managerLineBase286.call(this,b,...a);
  const m=b?.mode263==='manager'&&b.rep286?.mgr;
  if(!m||s.clock.ticks-m.tick>3)return out;
  const part='репертуар — '+(m.off?'снял '+qt286(m.off)+', ставит ':'ставит ')+qt286(m.on);
  return out?out.replace(/\.$/,'; '+part+'.'):' Управляющий решил: '+part+'.';
 };
}

// ---------- прогноз 272 без постановок ----------
// Постановка — разовая трата, деньги уже сняты со счёта: в прогнозе (bzProject272), сериях минуса и статусе дела 272 её
// не повторяют каждый месяц (иначе у прибыльного театра после премьеры — «Дело может закрыться»). Счёт её видит.
if(typeof bzHealth272==='function'){
 const healthBase286=bzHealth272;
 bzHealth272=function(hist,...a){
  if(Array.isArray(hist)&&hist.some(h=>h?.stage286>0))hist=hist.map(h=>h?.stage286>0?{...h,costs:(h.costs||0)-h.stage286}:h);
  return healthBase286.call(this,hist,...a);
 };
}

// ---------- «Ожидают ответа»: спектакль выдохся ----------
function tiredShow286(b){
 if(!theatre286(b)||b.mode263==='manager'||!b.rep286)return null;
 const tick=s.clock.ticks,st=b.rep286;
 if(st.shows.some(x=>x.prem>tick))return null; // замена уже репетирует
 return st.shows.filter(x=>tired286(b,x,tick)).sort((x,y)=>appeal286(b,x,tick)-appeal286(b,y,tick))[0]||null;
}
function repRecord286(id){
 const k=String(id||'').lastIndexOf('|');if(k<0)return null;
 const b=bzById272(String(id).slice(0,k)),x=b&&tiredShow286(b);
 if(!x||x.id!==String(id).slice(k+1))return null;
 return {id,status:'offered',businessId:b.id,play:x.id};
}
function repItems286(){
 const out=[];
 for(const b of (typeof bzOwned272==='function'?bzOwned272():[])){
  const x=tiredShow286(b);if(!x)continue;
  const ref={kind:'rep286',id:b.id+'|'+x.id},q=repRecord286(ref.id);if(!q)continue;
  if(typeof snoozed270==='function'&&snoozed270(ref,q))continue;
  out.push({ref,q,title:'Спектакль выдохся · '+qt286(x.title),note:b.title+' · зрителей всё меньше: снять или заменить'});
 }
 return out;
}
// «×» — тема дела: пункт о другом выдохшемся спектакле того же театра тоже молчит 3 месяца.
if(typeof topic270==='function'){
 const topicBase286=topic270;
 topic270=function(ref,q,...a){return ref?.kind==='rep286'?'rep286:'+(q?.businessId||String(ref.id||'').split('|')[0]):topicBase286.call(this,ref,q,...a);};
}
decisionRecord24=function(ref,...a){return ref?.kind==='rep286'?repRecord286(ref.id):rep286Base.record.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='rep286'?!!(s&&!s.dead&&repRecord286(ref.id)):rep286Base.active.call(this,ref,...a);};
decisionItems24=function(...a){
 const base=rep286Base.items.apply(this,a);
 if(!s||s.dead)return base;
 let mine=[];try{mine=repItems286();}catch(e){console.error(e);}
 if(!mine.length||!Array.isArray(base))return base;
 // Перед мыслями 277.1 (как 27539 и 2772): мысль — в конце списка, после настоящих решений.
 const i=base.findIndex(x=>x?.ref?.kind==='thought2771');
 return i>=0?[...base.slice(0,i),...mine,...base.slice(i)]:[...base,...mine];
};
openDecision24=function(kind,id,...a){
 if(kind!=='rep286')return rep286Base.open.call(this,kind,id,...a);
 const q=repRecord286(id);
 if(!q)return toast('Это решение уже не нужно.');
 return repertoireMenu286(q.businessId);
};
