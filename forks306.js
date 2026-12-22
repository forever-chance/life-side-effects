// 306: журнал развилок. Замысел владелицы (owner-requests №108): в конце жизни — итоги и развилки «если бы вы тогда
// выбрали иначе». Сейчас только журнал: s.forks306 копит решения, где жизнь поворачивает, чтобы к экрану финала (следующая
// сборка) у жизней владелицы уже были данные. Экрана нет.
//
// Как ловится. Главный путь — сравнение снимка (snap306: страна и город, жильё у родителей, работа, учёба, партнёр и брак,
// дети, своё дело, питомцы, уход за родными, решения о переезде семьи, начатые пути к родительству) в контрольных точках:
// до и после advanceMonth / rollYear (всё, что поменялось в ходе месяца, — «жизнь», by 'life'), после каждого клика
// (by 'player'). Где у решения есть отвергнутые варианты с числами, функцию исполнения оборачивает запись (startJob16,
// studyStart16, declineDecision24, acceptCareer18, respondInitiative68, respondAdult55): у записи и у сравнения один ключ,
// поэтому развилка пишется ровно раз. Отказы от предложений руководителя — метка f306 на самом предложении.
// Только запись: игровые числа не меняются, случайные числа не тратятся (company18() и path16() не зовутся — они заводят
// состояние), отрисовка ничего не пишет (журнал не трогает render).
//
// Запись: {i, k ключ, t тик, a возраст, y год, kind, by player|life|partner, w вес, pick выбранное, alt отвергнутое (≤4, с
// числами карточки), who id людей, pet, ctx снимок (страна, город, работа, зарплата/год, деньги и запас в месяцах
// расходов, партнёр, дети, жильё), ini — кто предложил, r — восстановлено из старого сохранения, ap — тик по году}.
// Потолок forks306Cfg.max: сверх него старые маловажные сначала сжимаются (без ctx, одна альтернатива), потом вытесняются
// по весу; последние keep не трогаются. Продолжение 274: журнал прежнего героя — у умершего (p.forks306, до deadMax
// самых весомых), у нового героя — свой, пустой. Старое сохранение — один раз восстанавливается из истории работ,
// переездов, учёбы, партнёров, детей, своего дела и записей «Предложение отклонено» / «Вы покинули компанию» (rebuilt306).
const forks306Cfg={max:200,keep:24,squeeze:160,deadMax:60,alt:4,str:60,
 w:{move:4,moveCity:3,leave:3,back:2,job:3,promo:2,quit:3,nojob:2,nopromo:1,study:3,nostudy:2,studyx:3,transfer:2,
  pair:3,cohabit:3,wed:4,split:4,divorce:4,ini:2,stay:3,nokids:4,parent:4,kid:5,bz:3,bzx:3,elder:2,pet:1,petx:1}};
const forks306Base={};
let life306=0,hint306=null,busy306=false;

function tick306(){return s?.clock?.ticks??0;}
function by306(){return life306>0?'life':'player';}
// Значение записи: без пустых полей, числа целые (доли — до сотых), строки короче forks306Cfg.str.
function lean306(o){
 if(!o||typeof o!=='object')return o;
 const r={};
 for(const [k,v] of Object.entries(o)){
  if(v==null||v===''||v===false)continue;
  if(typeof v==='number'){if(Number.isFinite(v))r[k]=Math.abs(v)<10&&!Number.isInteger(v)?Math.round(v*100)/100:Math.round(v);}
  else if(typeof v==='string')r[k]=v.length>forks306Cfg.str?v.slice(0,forks306Cfg.str):v;
  else if(v===true)r[k]=1;
  else if(Array.isArray(v))r[k]=v.slice(0,6);
 }
 return r;
}
function myKids306(){
 return (s.people||[]).filter(p=>p&&(p.bio27?.parents||[]).includes('player')).map(p=>p.id);
}
function myPets306(){
 return (s.pets||[]).filter(p=>{if(!p?.alive)return false;const h=p.household183;return !h||h.keeper==='player'||h.owner==='player'||h.owner==='shared';}).map(p=>p.id);
}
function bizList306(){
 const L=[s.enterprise152,...(Array.isArray(s.otherEnterprises168)?s.otherEnterprises168:[])].filter(b=>b&&b.id);
 return [...new Map(L.map(b=>[b.id,b])).values()];
}
function partner306(){return (s.people||[]).find(p=>p&&p.alive&&p.role==='Партнер')||null;}
function cashMonths306(cash){
 try{const cost=c()?.cost;return cost>0?Math.round((cash??s.cash??0)/(cost/12)*10)/10:null;}catch(e){return null;}
}
// Задуманное игроком, что исполнит месяц: запланированный переезд (pathMove, return29) и очередь действий (покупка жилья с
// переездом, «Завести питомца», просьба ребёнка о питомце — queueCommand05). Исполнилось в ходе месяца — развилка игрока.
const intentKinds306={pathMove:'move',return29:'move',house41:'move',house2759:'move',mortgage43:'move',property:'move',inviteMove:'move',pet:'pet'};
function intents306(){
 const out=[];
 for(const t of s.clock?.tasks||[]){
  if(!t||['completed','cancelled'].includes(t.state))continue;
  const type=t.kind==='queuedAction'?t.action:t.kind;
  if(intentKinds306[type])out.push(t.id+'|'+intentKinds306[type]);
 }
 if(s.lease27576)out.push('lease27576:'+s.lease27576.t0+'|move'); /* 275.76: выезд из аренды по уведомлению (к родителям) — решение игрока */
 return out;
}
// Снимок — только чтение хранимого.
function snap306(){
 const x=s.path16||null,P=partner306(),j=s.job;
 const el={};
 for(const p of s.people||[]){
  if(!p?.alive||!(p.aging58?.care||p.elder27561))continue;
  el[p.id]=(p.aging58?.care?.mode||'')+'/'+(p.elder27561?.mode||'');
 }
 const bz={};
 for(const b of bizList306())bz[b.id]=b.status||'';
 return {cc:s.country||null,city:s.housing?.city||null,mode:s.housing?.mode||null,occ:s.housing?.occupant||null,age:s.age,
  job:j?[j.title||'',j.employer||'',j.professionId||null,Math.round(j.salary||0)]:null,
  st:x?.study?[x.study.id,x.study.program]:null,
  pair:P?[P.id,P.married?1:0,P.cohabit?1:0]:null,nk:P?.noKids27561?.tick??null,
  wed:(s.people||[]).filter(p=>p?.alive&&p.married&&(p.role==='Партнер'||p.role==='Бывший партнер')).map(p=>p.id),
  kids:myKids306(),pets:myPets306(),bz,el,
  fm:(s.pending||[]).filter(q=>q?.type==='familyMove').map(q=>q.country+'|'+q.id),
  par:(s.clock?.tasks||[]).filter(t=>t&&(t.kind==='parent27519'||t.kind==='fertility')).map(t=>t.id),
  it:intents306(),bth:s.familyLife?.birth?(s.familyLife.birth.due??'')+'|'+(s.familyLife.birth.via27519||s.familyLife.birth.method||''):null,
  cash:Math.round(s.cash||0),t:tick306()};
}
// Контекст решения — из снимка «до» (у сравнения) или из нынешнего состояния (у обёрток, до исполнения).
function ctx306(a){
 a=a||snap306();
 return lean306({cc:a.cc,city:a.city,home:a.mode,job:a.job?.[0],prof:a.job?.[2],sal:a.job?.[3],cash:a.cash,mo:cashMonths306(a.cash),
  pair:a.pair?.[0],wed:a.wed?.length?1:0,kids:a.kids?.length||0});
}
function fresh306(){return {v:1,list:[],seq:0,snap:null};}
// Читать журнал — без записи (для отладки и финала).
function forks306(){return s?.forks306||null;}
function ensure306(){
 if(!s||s.age==null)return null;
 if(!s.forks306||!Array.isArray(s.forks306.list)){
  s.forks306=fresh306();
  try{rebuild306();}catch(e){console.error(e);}
  s.forks306.rebuilt306=tick306();
  s.forks306.snap=snap306();
 }
 return s.forks306;
}
// Открытие жизни: снимок с другим тиком (жизнь играли прежней сборкой без журнала, откат) — снимается заново без сравнения.
function open306(){
 const F=ensure306();if(!F)return;
 if(!F.snap||F.snap.t!==tick306())F.snap=snap306();
}
function trim306(F){
 const L=F.list,C=forks306Cfg;
 if(L.length>C.squeeze){
  const cut=L.length-C.keep;
  for(let i=0;i<cut;i++){const r=L[i];if(r.w<=2&&!r.z){delete r.ctx;if(r.alt?.length>1)r.alt=r.alt.slice(0,1);r.z=1;}}
 }
 while(L.length>C.max){
  let best=-1;
  for(let i=0;i<L.length-C.keep;i++)if(best<0||L[i].w<L[best].w)best=i;
  if(best<0)best=0;
  L.splice(best,1);
 }
}
// Одна запись развилки. Ключ уже есть — не пишется (обёртка и сравнение ловят одно и то же).
function put306(kind,o={}){
 const F=ensure306();if(!F||!kind)return null;
 const t=o.t??tick306(),k=o.k||kind+'|'+t;
 if(F.list.some(r=>r.k===k))return null;
 const r={i:++F.seq,k,t,a:o.a??s.age,y:o.y??s.year,kind,by:o.by||by306(),w:o.w??forks306Cfg.w[kind]??2};
 // 415: решение до 18 лет, пока живёте с родителями (или у бабушки), — их решение, а не ваше: питомец, уход за родными;
 // переезд и возвращение — до 16 (с 16 подросток уходит и возвращается сам). Нажали вы (попросили), решали взрослые —
 // «Решили взрослые», а не «Решили вы».
 if(!o.r&&r.by==='player'&&['parents','host'].includes(s.housing?.mode)&&(s.age<18&&['pet','petx','elder'].includes(kind)||s.age<16&&['move','moveCity','back'].includes(kind)))r.by='parents';
 if(o.pick)r.pick=lean306(o.pick);
 if(o.alt?.length)r.alt=o.alt.filter(Boolean).slice(0,forks306Cfg.alt).map(lean306);
 const who=[...new Set((o.who||[]).filter(x=>x!=null&&x!==''))];
 if(who.length)r.who=who;
 if(o.pet)r.pet=o.pet;
 if(o.ini)r.ini=o.ini;
 if(o.r){r.r=1;if(o.ap)r.ap=1;}
 else r.ctx=o.ctx||ctx306();
 if(hint306&&!o.r&&who.includes(hint306.pid)){r.ini=hint306.kind;if(!o.by)r.by='player';}
 F.list.push(r);
 trim306(F);
 return r;
}
function vac306(v){
 if(!v)return null;
 const r={t:v.title,e:v.employer,sal:v.salary,cc:v.country,city:v.city,p:v.profession,fmt:v.format,in:v.inbound297?1:0};
 try{if(v.country&&v.country!==s.country){r.cur=countries[v.country]?.currency;r.loc=localAmount16(v.salary,v.country);}}catch(e){}
 return r;
}
function jobNow306(){const j=s.job;return j?{stay:1,t:j.title,e:j.employer,sal:j.salary,p:j.professionId}:{stay:1,none:1};}
function prog306(id,a){
 try{
  const p=typeof prog16==='function'?prog16(id):null;if(!p)return {pr:id};
  const u=typeof uni16==='function'?uni16(p):null;
  let fee=null;try{fee=tuition16(p,a);}catch(e){}
  return {pr:p.id,u:u?.name,lv:p.level,f:p.field,cc:p.country,city:p.city,sp:a?.spec295,fee,mo:p.months};
 }catch(e){return {pr:id};}
}
// Сравнение снимков: что поменялось — развилка.
function diff306(a,b,by){
 const life=by==='life';
 // Исполнилось задуманное игроком (запланированный переезд, покупка с переездом, питомец из очереди): тоже его решение.
 const done=new Set((a.it||[]).filter(x=>!(b.it||[]).includes(x)).map(x=>x.split('|').pop()));
 const byMove=life&&done.has('move')?'player':by,byPet=life&&done.has('pet')?'player':by;
 // Решение о переезде вслед за семьёй: «Присоединиться» — переезд в ту страну (одна запись move с fam), «Остаться и объяснить
 // свой выбор» — память у родного «вы решили остаться…»; окно снято без решения (нет разрешения) — ничего.
 let fam=null;
 for(const key of a.fm||[]){
  if((b.fm||[]).includes(key))continue;
  const [cc,pid]=key.split('|');
  if(b.cc===cc&&a.cc!==cc){fam=pid;continue;}
  const p=(s.people||[]).find(q=>q?.id===pid);
  const mem=(p?.memories||[]).slice(-3).some(m=>m===s.year+': вы решили остаться жить самостоятельно');
  if(mem)put306('stay',{k:'fm|'+key+'|'+tick306(),by,ctx:ctx306(a),pick:{stay:1,cc:b.cc},alt:[{cc,follow:1}],who:[pid]});
 }
 const movedNow=a.cc!==b.cc||a.city!==b.city;
 if(movedNow&&(!life||s.age>=18||byMove==='player')){
  const k='move|'+tick306()+'|'+b.cc+'|'+b.city;
  put306(a.cc!==b.cc?'move':'moveCity',{k,by:byMove,ctx:ctx306(a),pick:{cc:b.cc,city:b.city,home:b.mode,was:a.mode!==b.mode?a.mode:null,fam:fam?1:0},alt:[{stay:1,cc:a.cc,city:a.city}],who:fam?[fam]:[]});
 }
 // Съезд от родителей и возвращение — только по решению (смерть родителя-хозяина, переезд семьи в ходе месяца — не развилка);
 // окно переезда семьи (присоединились, остались или окно снято) — записано переездом или «stay», не съездом; съезд с
 // переездом в другой город — одна запись переезда (pick.was — откуда).
 const famWin=(a.fm||[]).some(k=>!(b.fm||[]).includes(k));
 if((a.mode==='parents')!==(b.mode==='parents')&&b.age>=16&&!famWin&&!movedNow&&(!life||byMove==='player')){
  const leave=a.mode==='parents';
  put306(leave?'leave':'back',{k:(leave?'leave|':'back|')+tick306(),by:byMove,ctx:ctx306(a),pick:{home:b.mode,city:b.city},alt:[{home:a.mode}],who:[leave?a.occ:b.occ]});
 }
 const ja=a.job,jb=b.job;
 if(JSON.stringify(ja?.slice(0,3))!==JSON.stringify(jb?.slice(0,3))){
  if(jb&&ja&&ja[1]===jb[1]&&ja[0]!==jb[0]){
   if(!life)put306('promo',{k:'promo|'+tick306()+'|'+jb[0],by,ctx:ctx306(a),pick:{t:jb[0],sal:jb[3]},alt:[{stay:1,t:ja[0],sal:ja[3]}]});
  }else if(jb){
   if(!life)put306('job',{k:'job|'+tick306()+'|'+jb[0]+'|'+jb[1],by,ctx:ctx306(a),pick:{t:jb[0],e:jb[1],p:jb[2],sal:jb[3]},alt:ja?[{stay:1,t:ja[0],e:ja[1],p:ja[2],sal:ja[3]}]:[]});
  }else if(!life){
   const e=(s.path16?.experience?.employment||[]).slice(-1)[0];
   if(!(e&&(e.type||(e.reason&&e.reason!=='quit'))))put306('quit',{k:'quit|'+tick306()+'|'+ja[0],by,ctx:ctx306(a),pick:{quit:1},alt:[{stay:1,t:ja[0],e:ja[1],p:ja[2],sal:ja[3]}]});
  }
 }
 if(JSON.stringify(a.st)!==JSON.stringify(b.st)){
  if(b.st)put306('study',{k:'study|'+b.st[0],by,ctx:ctx306(a),pick:prog306(b.st[1])});
  if(a.st){
   const h=(s.path16?.educationHistory||[]).filter(e=>e?.id===a.st[0]).slice(-1)[0];
   if(h&&(h.status==='withdrawn'||h.status==='transfer'))
    put306(h.status==='withdrawn'?'studyx':'transfer',{k:'studyx|'+a.st[0],by,ctx:ctx306(a),pick:{stop:1},alt:[{...prog306(a.st[1]),prog:h.progress}]});
  }
 }
 const pa=a.pair,pb=b.pair;
 if(pa&&(!pb||pb[0]!==pa[0])){
  const p=(s.people||[]).find(q=>q?.id===pa[0]);
  const div=p&&!p.married&&(a.wed||[]).includes(pa[0]);
  if(p&&p.alive&&p.role!=='Партнер'&&!div)put306('split',{k:'split|'+pa[0]+'|'+tick306(),by:life?'partner':by,ctx:ctx306(a),pick:{apart:1},alt:[{stay:1,yrs:p.partnerSince!=null?s.year-p.partnerSince:null,wed:pa[1]}],who:[pa[0]]});
 }
 if(pb&&(!pa||pa[0]!==pb[0]))put306('pair',{k:'pair|'+pb[0]+'|'+tick306(),by,ctx:ctx306(a),pick:{with:1},alt:[{alone:1}],who:[pb[0]]});
 if(pb&&pa&&pa[0]===pb[0]&&!pa[2]&&pb[2])put306('cohabit',{k:'co|'+pb[0]+'|'+tick306(),by,ctx:ctx306(a),pick:{together:1},alt:[{apart:1}],who:[pb[0]]});
 for(const id of b.wed||[])if(!(a.wed||[]).includes(id))put306('wed',{k:'wed|'+id+'|'+tick306(),by,ctx:ctx306(a),pick:{wed:1},alt:[{wed:0}],who:[id]});
 for(const id of a.wed||[])if(!(b.wed||[]).includes(id)){
  const p=(s.people||[]).find(q=>q?.id===id);
  if(p&&p.alive&&!p.married)put306('divorce',{k:'div|'+id+'|'+tick306(),by:life?'partner':by,ctx:ctx306(a),pick:{wed:0,apart:p.role!=='Партнер'?1:0},alt:[{wed:1}],who:[id]});
 }
 if(pb&&b.nk!=null&&b.nk!==a.nk&&(!pa||pa[0]===pb[0])&&!life)put306('nokids',{k:'nk|'+pb[0]+'|'+b.nk,by,ctx:ctx306(a),pick:{more:0},alt:[{more:1}],who:[pb[0]]});
 for(const id of b.par||[]){
  if((a.par||[]).includes(id))continue;
  const t=(s.clock?.tasks||[]).find(q=>q?.id===id);if(!t)continue;
  const via=t.egg27562?'egg':t.via||t.method||t.kind;
  const F=s.forks306;
  if(F&&F.list.some(r=>r.kind==='parent'&&r.pick?.via===via&&(r.who||[])[0]===(t.parentId||undefined)&&tick306()-r.t<24))continue;
  put306('parent',{k:'par|'+id,by,ctx:ctx306(a),pick:{via,cost:parentCost306(t),pr:t.probability,cc:t.dest27562||t.dest||t.country,emb:t.embryos287},who:[t.parentId]});
 }
 // Путь без задачи (усыновление 275.19 — сразу план рождения в familyLife.birth): решение игрока.
 if(b.bth&&b.bth!==a.bth&&!life){
  const B=s.familyLife.birth;
  if(B&&(B.method==='adoption'||B.via27519==='adoption'))put306('parent',{k:'birth|'+b.bth,by,ctx:ctx306(a),pick:{via:'adoption',cost:Math.max(0,a.cash-Math.round(s.cash||0))||null,mo:Number.isFinite(B.due)?B.due-tick306():null},who:[B.parentId]});
 }
 for(const id of b.kids||[]){
  if((a.kids||[]).includes(id))continue;
  const p=(s.people||[]).find(q=>q?.id===id);
  const other=(p?.bio27?.parents||[]).find(x=>x!=='player');
  put306('kid',{k:'kid|'+id,by,ctx:ctx306(a),pick:{adopt:p?.adopted49?1:0,age:p?.age},who:[id,other]});
 }
 for(const [id,st] of Object.entries(b.bz||{})){
  const was=(a.bz||{})[id];
  const biz=bizList306().find(x=>x.id===id);
  if(st==='active'&&was==null)put306('bz',{k:'bz|'+id,by,ctx:ctx306(a),pick:{ty:biz?.type,sp:biz?.specialty,t:biz?.title,city:biz?.city},alt:[{none:1}]});
 }
 for(const [id,was] of Object.entries(a.bz||{})){
  if(was!=='active')continue;
  const st=(b.bz||{})[id];
  if(st==='active')continue;
  const biz=bizList306().find(x=>x.id===id);
  put306('bzx',{k:'bzx|'+id,by,ctx:ctx306(a),pick:{st:st||'gone'},alt:[{keep:1,t:biz?.title,cash:biz?.cash}]});
 }
 if(life&&byPet==='player')for(const id of b.pets||[])if(!(a.pets||[]).includes(id))pet306(a,id,byPet);
 if(!life){
  for(const [id,m] of Object.entries(b.el||{})){
   const was=(a.el||{})[id];
   if(was===m)continue;
   const [care,rule]=m.split('/');
   put306('elder',{k:'el|'+id+'|'+tick306()+'|'+m,by,ctx:ctx306(a),pick:{care,rule},alt:was!=null?[{care:was.split('/')[0],rule:was.split('/')[1]}]:[],who:[id]});
  }
  for(const id of b.pets||[])if(!(a.pets||[]).includes(id))pet306(a,id,by);
  for(const id of a.pets||[])if(!(b.pets||[]).includes(id)){
   const p=(s.pets||[]).find(q=>q?.id===id);
   if(p&&!p.alive)continue;
   put306('petx',{k:'petx|'+id,by,ctx:ctx306(a),pick:{gone:1,to:p?.household183?.keeper},alt:[{keep:1,kind:p?.kind}],pet:id});
  }
 }
}
function pet306(a,id,by){
 const p=(s.pets||[]).find(q=>q?.id===id);
 const kid=p?.child55&&(s.people||[]).find(q=>q?.id===p.child55);
 put306('pet',{k:'pet|'+id,by,ctx:ctx306(a),pick:{kind:p?.kind,name:p?.name,breed:p?.breed,kid:kid?1:0},pet:id,who:kid?[kid.id]:[]});
}
// Цена пути к родительству — та, что списана при начале (у задачи 275.19 — поле cost; у ЭКО outcomes.js — 12% годовых
// расходов страны, зачатие — 0; ЭКО с донорской яйцеклеткой 275.62 — eggQuote27562).
function parentCost306(t){
 if(Number.isFinite(t.cost))return t.cost;
 try{
  if(t.kind!=='fertility')return null;
  if(t.egg27562&&typeof eggQuote27562==='function')return eggQuote27562(t.dest27562||s.country)?.cost??null;
  return t.method==='natural'?0:c().cost*.12*(typeof costW2943==='function'?costW2943():1); // 294.3: как лечение
 }catch(e){return null;}
}
// Отказы от предложений руководителя (окно — подписью «Отклонить»; метка на предложении, ничего больше не меняется).
function offers306(by){
 for(const o of s.job?.company18?.offers||[]){
  if(o?.status!=='declined'||o.f306)continue;
  o.f306=1;
  if(!['promotion','transfer'].includes(o.kind))continue;
  put306('nopromo',{k:'nopromo|'+o.id,by,pick:{stay:1,t:o.oldTitle,sal:o.oldSalary},alt:[{t:o.title,sal:o.salary,kind:o.kind,dept:o.department}]});
 }
}
// Контрольная точка. Возвращает, было ли что-то записано.
function modal306(){try{return !!document.getElementById('modal')?.open;}catch(e){return false;}}
function check306(by,defer){
 if(busy306||!s||s.dead||s.age==null)return false;
 // Решение ещё идёт (открыто следующее окно того же решения: «Присоединиться» → питомцы) — подождать его конца.
 if(defer&&modal306())return false;
 busy306=true;
 try{
  const F=ensure306();if(!F)return false;
  by=by||by306();
  const before=F.list.length+':'+F.seq,a=F.snap,b=snap306();
  if(a)diff306(a,b,by);
  offers306(by);
  const changed=JSON.stringify(a)!==JSON.stringify(b);
  if(changed)F.snap=b;
  return changed||before!==F.list.length+':'+F.seq;
 }catch(e){console.error(e);return false;}
 finally{busy306=false;}
}
function forksCheck306(){return check306();}

// ---------- Обёртки исполнения решений: варианты, которые были на карточке ----------
function wrap306(name,fn){
 if(typeof window[name]!=='function')return;
 const base=forks306Base[name]=window[name];
 window[name]=function(...args){return fn.call(this,base,args);};
}
wrap306('startJob16',function(base,args){
 const id=args[0];let alt=[],ctx=null,before=s?.job;
 try{
  check306();
  const x=s.path16,a=x?.jobApplications?.find(q=>q.id===id);
  if(a){
   alt=(x.jobApplications||[]).filter(q=>q.id!==id&&['offered','accepted'].includes(q.status)).map(q=>vac306(q.vacancy));
   if(s.job)alt.unshift(jobNow306());
   ctx=ctx306();
  }
 }catch(e){console.error(e);}
 const r=base.apply(this,args);
 try{
  const j=s.job;
  if(ctx&&j&&j!==before){
   const a=s.path16.jobApplications.find(q=>q.id===id);
   put306('job',{k:'job|'+tick306()+'|'+j.title+'|'+(j.employer||''),ctx,pick:vac306(a?.vacancy)||{t:j.title,e:j.employer,sal:j.salary},alt});
   check306();
  }
 }catch(e){console.error(e);}
 return r;
});
wrap306('studyStart16',function(base,args){
 const id=args[0],payer=args[1];let alt=[],ctx=null,pick=null;
 try{
  check306();
  const x=s.path16,a=x?.applications?.find(q=>q.id===id);
  if(a){
   alt=(x.applications||[]).filter(q=>q.id!==id&&['offered','accepted'].includes(q.status)).map(q=>prog306(q.program,q));
   pick={...prog306(a.program,a),pay:payer||'self'};
   if(a.spec295&&typeof specChoices295==='function'){
    const p=prog16(a.program);
    for(const sp of specChoices295(p).filter(sp=>sp!==a.spec295).slice(0,2))alt.push({pr:a.program,sp});
   }
   ctx=ctx306();
  }
 }catch(e){console.error(e);}
 const before=s?.path16?.study;
 const r=base.apply(this,args);
 try{
  const t=s.path16?.study;
  if(ctx&&t&&t!==before){put306('study',{k:'study|'+t.id,ctx,pick,alt});check306();}
 }catch(e){console.error(e);}
 return r;
});
wrap306('declineDecision24',function(base,args){
 const [kind,id]=args;let rec=null;
 try{
  check306();
  const x=s.path16;
  if(kind==='job'){const a=x?.jobApplications?.find(q=>q.id===id);if(a&&a.status!=='declined')rec={kind:'nojob',k:'nojob|'+id,ctx:ctx306(),pick:jobNow306(),alt:[vac306(a.vacancy)]};}
  if(kind==='study'){const a=x?.applications?.find(q=>q.id===id);if(a&&a.status!=='declined')rec={kind:'nostudy',k:'nostudy|'+id,ctx:ctx306(),pick:{stay:1,st:x.study?.program},alt:[prog306(a.program,a)]};}
 }catch(e){console.error(e);}
 const r=base.apply(this,args);
 try{
  const x=s.path16,a=rec&&(kind==='job'?x.jobApplications:x.applications).find(q=>q.id===id);
  if(rec&&a?.status==='declined')put306(rec.kind,rec);
 }catch(e){console.error(e);}
 return r;
});
wrap306('acceptCareer18',function(base,args){
 const id=args[0];let o=null,ctx=null,old=null;
 try{
  check306();
  o=s.job?.company18?.offers?.find(q=>q.id===id)||null;
  if(o){ctx=ctx306();old={stay:1,t:s.job.title,sal:s.job.salary};}
 }catch(e){console.error(e);}
 const r=base.apply(this,args);
 try{
  if(o&&ctx&&o.status!=='offered'&&o.status!=='stale'&&['promotion','transfer'].includes(o.kind)&&s.job&&s.job.title!==old.t){
   put306('promo',{k:'promo|'+tick306()+'|'+s.job.title,ctx,pick:{t:o.title,sal:o.salary,kind:o.kind,dept:o.department},alt:[old]});
  }
  check306();
 }catch(e){console.error(e);}
 return r;
});
wrap306('respondInitiative68',function(base,args){
 const [id,accept]=args;let q=null,ctx=null;
 try{
  check306();
  q=(s.initiatives68?.offers||[]).find(x=>x.id===id)||null;
  if(q)ctx=ctx306();
 }catch(e){console.error(e);}
 const big=q&&['pair','cohabit','marry','divorce','breakup','children'].includes(q.kind);
 if(big&&accept)hint306={pid:q.person,kind:q.kind};
 let r;
 try{r=base.apply(this,args);}
 finally{
  try{
   if(big&&accept)check306();
   else if(big&&!accept&&q.status==='declined')put306('ini',{k:'ini|'+id,ctx,pick:{no:q.kind},alt:[{yes:q.kind}],who:[q.person],ini:q.kind});
   if(big&&accept&&q.kind==='children'&&q.status==='accepted')put306('ini',{k:'ini|'+id,ctx,pick:{yes:'children'},alt:[{no:'children'}],who:[q.person],ini:'children',w:3});
  }catch(e){console.error(e);}
  hint306=null;
 }
 return r;
});
wrap306('respondAdult55',function(base,args){
 const [id,choice]=args;let q=null,ctx=null,to=null;
 try{
  check306();
  q=(s.autonomy55?.decisions||[]).find(x=>x.id===id)||null;
  const P=partner306();
  if(q&&P&&q.person===P.id&&q.kind==='move'){to={cc:P.country,city:q.city2722};ctx=ctx306();}
 }catch(e){console.error(e);}
 const r=base.apply(this,args);
 try{
  if(ctx&&r!==false&&q.status==='answered'&&['support','distance'].includes(choice))
   put306('stay',{k:'adult|'+id,ctx,pick:{stay:1,cc:s.country,city:s.housing?.city,ans:choice},alt:[{...to,together:1}],who:[q.person]});
  check306();
 }catch(e){console.error(e);}
 return r;
});

// ---------- Контрольные точки ----------
for(const name of ['advanceMonth','rollYear'])wrap306(name,function(base,args){
 check306(null,true);
 life306++;
 try{return base.apply(this,args);}
 finally{life306--;if(check306('life')&&typeof save==='function')save();}
});
window.addEventListener('click',()=>{try{if(check306('player',true)&&typeof save==='function')save();}catch(e){console.error(e);}},false);

// Новая жизнь — пустой журнал со снимком начала (не восстановление).
wrap306('start',function(base,args){
 const before=typeof s!=='undefined'?s:null;
 const r=base.apply(this,args);
 try{if(s&&s!==before&&s.age!=null){s.forks306=fresh306();s.forks306.snap=snap306();}}catch(e){console.error(e);}
 return r;
});
wrap306('loadCharacter',function(base,args){
 const r=base.apply(this,args);
 try{open306();}catch(e){console.error(e);}
 return r;
});
// Продолжение 274: журнал прежнего героя — у умершего; у нового героя свой, пустой, со снимком после переноса мира.
wrap306('transformLife274',function(base,args){
 const [F,O,R,deceasedId]=args;
 const r=base.apply(this,args);
 try{
  const dead=(F.people||[]).find(p=>p?.id===deceasedId);
  const list=O?.forks306?.list;
  if(dead&&Array.isArray(list)&&list.length)dead.forks306=deadForks306(O.forks306,O,{[R.id]:'player',player:deceasedId});
  const keep=s;s=F;
  try{F.forks306=fresh306();F.forks306.from274=deceasedId;F.forks306.snap=snap306();}finally{s=keep;}
 }catch(e){console.error(e);}
 return r;
});
function deadForks306(J,O,ids={}){
 const L=J.list,max=forks306Cfg.deadMax;
 let keep=L;
 if(L.length>max){
  const top=new Set(forkSummary306(O,L.length).map(x=>x.i));
  const rest=L.filter(r=>!top.has(r.i)).sort((x,y)=>y.w-x.w||y.t-x.t);
  const ids=new Set([...top].slice(0,max));
  for(const r of rest){if(ids.size>=max)break;ids.add(r.i);}
  keep=L.filter(r=>ids.has(r.i));
 }
 // id людей — как в новой жизни (transformLife274): за кого продолжили — 'player', прежний герой — id умершего.
 const map=v=>Object.hasOwn(ids,v)?ids[v]:v;
 const list=JSON.parse(JSON.stringify(keep));
 for(const r of list){
  if(r.who)r.who=r.who.map(map);
  if(r.ctx?.pair)r.ctx.pair=map(r.ctx.pair);
 }
 return {list,n:L.length,saveId:O.saveId||null,died:O.year??null,age:O.age??null};
}

// ---------- Старое сохранение: только то, что игра хранит ----------
function rebuild306(){
 const F=s.forks306,now=tick306(),x=s.path16||{};
 const atYear=y=>Number.isFinite(y)?Math.min(now,now-(s.year-y)*12):null;
 const ageAt=t=>Math.floor((s.age||0)-(now-t)/12);
 // Продолжение 274 до 306: перенесённый мир (партнёр, дети, работа и переезды прежнего героя) — не развилки этого героя;
 // берётся только то, что позже года продолжения (месяц продолжения не хранится — его год в восстановление не входит).
 const cf=s.continuedFrom274,cut=cf&&Number.isFinite(cf.year)?now-(s.year-cf.year)*12+11:-Infinity;
 const add=(kind,t,o)=>{if(t==null||!Number.isFinite(t)||t>now||t<=cut)return;put306(kind,{...o,t,a:ageAt(t),y:s.year-Math.floor((now-t)/12),r:1,by:o.by||'player'});};
 const emp=x.experience?.employment||[];
 for(const e of emp){
  if(!e||!Number.isFinite(e.end)||!(e.months>0))continue;
  add('job',e.end-e.months,{k:'job|r|'+(e.end-e.months)+'|'+e.title,pick:{t:e.title,p:e.profession},ap:1});
 }
 // «Уволиться» в карточке работодателя (career18) пишет запись без месяцев и без причины; «Уйти с работы» 275.6 — reason 'quit'.
 for(const e of emp){
  if(!e||!Number.isFinite(e.end)||e.type||(e.reason&&e.reason!=='quit')||(e.months!=null&&e.reason!=='quit'))continue;
  add('quit',e.end,{k:'quit|r|'+e.end+'|'+e.title,pick:{quit:1},alt:[{stay:1,t:e.title,p:e.profession}]});
 }
 if(s.job&&Number.isFinite(s.job.tenure))add('job',now-Math.round(s.job.tenure*12),{k:'job|r|now|'+s.job.title,pick:{t:s.job.title,e:s.job.employer,p:s.job.professionId,sal:s.job.salary},ap:1});
 const res=x.residenceHistory||[];
 for(let i=1;i<res.length;i++){
  const a=res[i-1],b=res[i];
  if(!b||!Number.isFinite(b.from)||(a?.country===b.country&&(a?.city||null)===(b.city||null)))continue;
  add(a?.country!==b.country?'move':'moveCity',b.from,{k:'move|r|'+b.from+'|'+b.country,pick:{cc:b.country,city:b.city,basis:b.basis},alt:[{stay:1,cc:a?.country,city:a?.city}],by:/родител/i.test(b.basis||'')?'life':'player'});
 }
 for(const e of x.educationHistory||[]){
  if(!e||!Number.isFinite(e.ended)||!['withdrawn','transfer'].includes(e.status))continue;
  add(e.status==='withdrawn'?'studyx':'transfer',e.ended,{k:'studyx|'+e.id,pick:{stop:1},alt:[{pr:e.program,prog:e.progress}]});
 }
 for(const p of s.people||[]){
  if(!p)continue;
  if((p.role==='Партнер'||p.role==='Бывший партнер')&&Number.isFinite(p.partnerSince))add('pair',atYear(p.partnerSince),{k:'pair|r|'+p.id,who:[p.id],pick:{with:1},ap:1});
  if((p.bio27?.parents||[]).includes('player')&&Number.isFinite(p.bio27.born))add('kid',p.bio27.born,{k:'kid|'+p.id,who:[p.id,(p.bio27.parents||[]).find(q=>q!=='player')],pick:{adopt:p.adopted49?1:0},by:'life'});
 }
 for(const b of bizList306())if(Number.isFinite(b.opened159))add('bz',b.opened159,{k:'bz|'+b.id,pick:{ty:b.type,sp:b.specialty,t:b.title,city:b.city}});
 for(const o of s.job?.company18?.offers||[])if(o?.status==='declined')o.f306=1;
 for(const e of (s.log||[]).slice().reverse()){
  if(!e||!Number.isFinite(e.year))continue;
  if(e.title==='Предложение отклонено'&&(e.tag==='Работа'||e.tag==='Образование'))
   add(e.tag==='Работа'?'nojob':'nostudy',atYear(e.year),{k:'dec|r|'+e.year+'|'+e.text,alt:[e.tag==='Работа'?{t:e.text}:{u:e.text}],ap:1});
 }
 F.list.sort((p,q)=>p.t-q.t||p.i-q.i);
}

// ---------- Заготовка финала: 3–5 самых весомых развилок (только данные) ----------
// Вес — насколько ушла жизнь: другая страна или город у отвергнутого варианта, другая профессия, партнёр (и дети с ним
// после), дети, сколько лет прошло; развилка не по решению героя — вполовину. Чистая: ничего не пишет.
function forkSummary306(S,n){
 S=S||s;
 const L=S?.forks306?.list||[];if(!L.length)return [];
 const now=S.clock?.ticks??0,people=S.people||[];
 const kidsWith=(pid,t)=>people.filter(p=>(p?.bio27?.parents||[]).includes('player')&&(p.bio27.parents||[]).includes(pid)&&(p.bio27.born??-1e9)>=t).length;
 const scored=L.map(r=>{
  const why=[];let v=r.w||1;
  const alts=r.alt||[],pick=r.pick||{};
  if(alts.some(a=>a.cc&&a.cc!==(pick.cc||r.ctx?.cc))||r.kind==='move'){v+=3;why.push('country');}
  else if(alts.some(a=>a.city&&a.city!==(pick.city||r.ctx?.city))||r.kind==='moveCity'){v+=1;why.push('city');}
  if(alts.some(a=>a.p&&pick.p&&a.p!==pick.p)||(r.kind==='job'&&alts.some(a=>a.p&&a.p!==pick.p))){v+=2;why.push('profession');}
  if(['pair','wed','split','divorce','ini','cohabit','stay'].includes(r.kind)&&(r.who||[]).length){
   v+=2;why.push('partner');
   const k=kidsWith(r.who[0],r.t);
   if(['pair','wed','cohabit'].includes(r.kind)&&k){v+=Math.min(3,k);why.push('kids');}
  }
  if(['kid','parent','nokids'].includes(r.kind)){v+=2;why.push('kids');}
  v+=Math.min(3,Math.max(0,now-r.t)/120);
  if(r.by==='life'||r.by==='parents')v*=0.5; // 415: решение взрослых — как «сложилось само»
  if(r.r)v*=0.8;
  return {i:r.i,k:r.k,kind:r.kind,t:r.t,score:Math.round(v*100)/100,why};
 }).sort((x,y)=>y.score-x.score||x.t-y.t);
 const out=[],seen=new Set();
 for(const x of scored){
  const r=L.find(q=>q.i===x.i),key=(r.who||[])[0]?x.kind.replace(/^(pair|wed|cohabit)$/,'pair')+':'+r.who[0]:x.k;
  if(seen.has(key))continue;
  seen.add(key);out.push(x);
  if(out.length>=(n||5))break;
 }
 if(n)return out;
 const min=out[0]?out[0].score*0.4:0;
 return out.filter((x,i)=>i<3||x.score>=min);
}
// Отладка (только под webdriver): копия журнала.
function forksView306(){try{return navigator.webdriver?JSON.parse(JSON.stringify(s?.forks306||null)):null;}catch(e){return null;}}

// Открытие страницы прежним путём (жизнь уже восстановлена saves.js) — журнал заводится сразу.
try{if(typeof s!=='undefined'&&s&&s.age!=null&&!s.dead)open306();}catch(e){console.error(e);}
