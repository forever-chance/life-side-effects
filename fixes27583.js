// 275.83 «Сверка №10» — находки пяти проверяющих по сборкам 275.78–275.82 (одной точечной сборкой).
// Точечно «275.83» — fixes27578.js (работа партнёра в месяц возврата, план «Присоединиться к семье», подсказка о работе),
// fixes27581.js (дети при решении «с вами» и при переезде второго родителя за границу), game.js (старый переезд по
// предложению работы не увозит ребёнка, который живёт со вторым родителем), relationships.js (тайна — не бывшему),
// finale309.js («семьи не завёл(а)» — не о том, кто остался с героем), fixes27514.js («не хватит N» в прогнозе),
// fixes27582.js («2 части», «всё, что причитается по закону»), тексты — в данных 275.78–275.82.
// Здесь: (1) лишнее происшествие черты «Авантюрный» останавливает время пунктом (stop27563), а не навсегда;
// (2) «Подождать · год» о ребёнке держит годовой разговор и сцену 277.2, а ожидание снимается тихо, если ребёнок уже
// родился, ждёте его или «больше детей не будет»; (3) бывший с браком после отката — без брака при каждом открытии;
// (4) 316: партнёр сам недавно звал замуж — «да» вероятнее, отказ — своими словами; финал 309 — без «судьбы» у того,
// кто остался рядом. Отрисовка не пишет, случайные числа игры не тратятся.
const B27583={};
for(const k of ['queueOnce','prefsScene2772','waitMonth27580','marryOdds316','askMarry316','marriageDialog','forkView309'])
 B27583[k]=typeof window[k]==='function'?window[k]:null;
function t27583(){return s?.clock?.ticks??0;}

// ---------- 1. Лишнее происшествие черты (traits2772 зовёт базу createIncident56 до fixes27563) ----------
// База ставит running=false посреди месяца; resumeAfterChoice ей не нужен — пункт запоминается в stop27563, и ход
// вернётся, когда на него ответят (как у keepRun27563).
if(typeof traitsBase2772==='object'&&traitsBase2772&&typeof traitsBase2772.createIncident56==='function'&&typeof stops27563==='function'){
 const ci=traitsBase2772.createIncident56,top=window.createIncident56;let depth=0;
 // Через обычный путь (window.createIncident56 → keepRun27563 → обёртка черты → база) пункт запоминает keepRun27563.
 if(typeof top==='function')createIncident56=function(...args){depth++;try{return top.apply(this,args);}finally{depth--;}};
 traitsBase2772.createIncident56=function(...args){
  if(depth>0)return ci.apply(this,args);
  let was=false;try{was=!!(s?.clock&&(s.clock.running||s.clock.resumeAfterChoice||(typeof holds27563==='function'&&holds27563())));}catch(e){}
  const out=ci.apply(this,args);
  try{if(was&&s?.clock&&!s.clock.running&&!s.dead&&out&&out.id)s.clock.stop27563=[...stops27563(),{kind:'incident56',id:out.id}].slice(-12);}catch(e){}
  return out;
 };
}

// ---------- 2. «Подождать · год» о ребёнке ----------
function waitKids27583(P){
 const L=s?.initiatives68?.wait27580;
 return !!(P&&Array.isArray(L)&&L.some(w=>w&&w.id===P.id&&w.kind==='children'));
}
if(B27583.queueOnce)queueOnce=function(event,...rest){
 try{
  if(event&&event.type==='npcChildren'){
   const P=event.id?living(event.id):currentPartner();
   // chapter.js ставит sceneFlags.childTalk до queueOnce: отброшенный разговор — флаг назад (как 27547), иначе его не будет.
   if(waitKids27583(P)){if(P&&P.sceneFlags)P.sceneFlags.childTalk=false;return;}
  }
 }catch(e){console.error(e);}
 return B27583.queueOnce.call(this,event,...rest);
};
if(B27583.prefsScene2772)prefsScene2772=function(...args){
 try{if(waitKids27583(currentPartner()))return;}catch(e){}
 return B27583.prefsScene2772.apply(this,args);
};
if(typeof scenes2772==='object'&&typeof scenes2772.kidsTalk==='function'){
 const kt=scenes2772.kidsTalk;
 scenes2772.kidsTalk=function(q,p,...rest){if(waitKids27583(p))return null;return kt.call(this,q,p,...rest);};
}
// Ожидание о ребёнке снимается молча: общий ребёнок родился после договорённости, его уже ждут или «больше детей не будет».
function waitDone27583(w){
 if(!w||w.kind!=='children')return false;
 const P=living(w.id);if(!P)return false;
 try{if(P.noKids27561&&typeof noKids27561==='function'&&noKids27561(P))return true;}catch(e){}
 try{if(typeof expecting27547==='function'&&expecting27547(P))return true;}catch(e){}
 const from=(w.until??0)-(typeof wedCfg27580==='object'?wedCfg27580.wait||12:12);
 try{if(typeof kidsOf27547==='function'&&kidsOf27547(P).some(c=>(typeof bornAt27547==='function'?bornAt27547(c):-1e9)>=from))return true;}catch(e){}
 return false;
}
if(B27583.waitMonth27580)waitMonth27580=function(...args){
 try{const z=s?.initiatives68;if(Array.isArray(z?.wait27580))z.wait27580=z.wait27580.filter(w=>!waitDone27583(w));}catch(e){console.error(e);}
 return B27583.waitMonth27580.apply(this,args);
};

// ---------- 3. Бывший партнёр с браком после отката на сборку до 275.79 ----------
// repair27579 снимает брак один раз (s.fix27579.rep); после отката и возврата бывший снова «в браке». Брак у бывшего
// после 275.79 законно не бывает — снимается при каждом открытии (только существующие поля; divorced — первым месяцем).
function wedFix27583(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.people)||s.dead)return;
 let cur=null;try{cur=currentPartner();}catch(e){}
 const wed=[];
 for(const P of s.people){
  if(!P||P.role!=='Бывший партнер'||P===cur||!P.married)continue;
  P.married=false;if(!P.divorced)wed.push(P.id);
 }
 if(!wed.length)return;
 const sw=s.forks306?.snap?.wed;
 if(Array.isArray(sw))s.forks306.snap.wed=sw.filter(id=>!wed.includes(id));
 s.fix27579??={};s.fix27579.wed=[...new Set([...(s.fix27579.wed||[]),...wed])];
}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes27583.js',()=>wedFix27583()]);
 }
}catch(e){console.error(e);}
try{if(typeof s!=='undefined'&&s&&Array.isArray(s.people)&&s.people.length)wedFix27583();}catch(e){console.error(e);}

// ---------- 4. 316: партнёр сам недавно звал замуж ----------
// Его прежние предложения (initiatives68, kind 'marry', не открытые, за 5 лет) — слагаемое шанса «да» только на ВАШЕ
// предложение (окно marriageDialog — число на кнопке, askMarry316 — бросок; own27583) и реплика отказа своими словами.
// Его собственную инициативу (initiativeWhy68 'marry') бонус не меняет — иначе после ваших отказов он предлагал бы охотнее.
let own27583=0;
function iniPast27583(P){
 try{
  const z=s?.initiatives68;if(!P||!Array.isArray(z?.offers))return 0;
  const t=t27583();
  return z.offers.filter(q=>q&&q.person===P.id&&q.kind==='marry'&&q.status!=='offered'&&!q.wait27580&&Number.isFinite(q.created)&&t-q.created<=60).length;
 }catch(e){return 0;}
}
if(typeof romance316Texts==='object'&&romance316Texts.factor&&!romance316Texts.factor.iniPast)romance316Texts.factor.iniPast=T27583.iniPast;
if(B27583.marryOdds316)marryOdds316=function(P,...rest){
 const o=B27583.marryOdds316.call(this,P,...rest);
 try{
  const n=iniPast27583(P);
  if(own27583>0&&o&&!o.ini&&n>0&&typeof romance316Cfg==='object'){
   const C=romance316Cfg.marry,b=.08*Math.min(3,n);
   o.f=[...(o.f||[]),['iniPast',b]];
   o.yes=r4_316(cl316(o.yes+b,C.min,C.max));
   o.past27583=n;
  }
 }catch(e){console.error(e);}
 return o;
};
if(B27583.askMarry316)askMarry316=function(id,...rest){
 const P=living(id),T=typeof romance316Texts==='object'?romance316Texts:null;
 own27583++;
 try{
  if(!P||!T||!iniPast27583(P))return B27583.askMarry316.call(this,id,...rest);
  const no=T.marryNo,why=T.marryNoWhy;
  T.marryNo=T27583.marryNoPast;T.marryNoWhy={};
  try{return B27583.askMarry316.call(this,id,...rest);}finally{T.marryNo=no;T.marryNoWhy=why;}
 }finally{own27583--;}
};
if(B27583.marriageDialog)marriageDialog=function(...args){own27583++;try{return B27583.marriageDialog.apply(this,args);}finally{own27583--;}};

// ---------- 5. Финал 309: «нет» на предложение, а человек остался рядом ----------
if(B27583.forkView309)forkView309=function(L,r,...a){
 const v=B27583.forkView309.call(this,L,r,...a);
 try{
  if(!v||r?.kind!=='ask316'||r.pick?.ask!=='marry')return v;
  const id=r.who?.[0],P=L?.byId?.get?.(id);
  if(!P||P.role!=='Партнер')return v;
  const q=typeof inW309==='function'?inW309(L,id):null,pm=(q?.gender||P.gender)==='m';
  const t=P.married?T27583.forkWedLater:T27583.forkStayed;
  v.what=f309sex(f309fill(t,{N:P.name}),L.male,pm);
  if(typeof finaleUi309==='object'&&finaleUi309.outcome)v.label=finaleUi309.outcome;
 }catch(e){console.error(e);}
 return v;
};

// ---------- 6. Решение владелицы 10.12: взрослый у родителей, а родители не тянут его долю быта ----------
// Прежде доля родителей = min(доля, их деньги после месяца); у бедных родителей денег нет — вся доля быта (еда и
// «Бытовые счета») шла на героя, и безработный копил долг десятками тысяч в месяц. Теперь семья покрывает не меньше
// F = cfg27583.floorShare × c().cost × 0,55 / 12 — половины собственной доли быта взрослого (шкала ОЭСР: второй взрослый
// в общем хозяйстве весит 0,5 — общий стол, свет, тепло, вода уже в нуждах родителей, их кошелёк на эту часть не
// тратится). Родители с деньгами платят как раньше (их доля и так больше F); не хватает — недостающее до F снимается
// поровну долей с еды и со счетов героя (часть еды — всегда). Остаток — по-прежнему долг героя.
// Одна мерка split27583 — для месяца (settleLiving32), строк «Финансов» и прогноза (household27514; деньги родителя в
// прогнозе убывают только на их часть — support) и monthlyBudget.
function due27583(deal){return deal?c().cost*Math.max(0,.55-(+deal.personalRatio||0))/12:0;}
// r — мерка household27514 (food, bills, support). Возвращает {a, b}: a — сверх support на еду (через долю родителей),
// b — со счетов (через расходы месяца); food2, bills2 — что останется герою.
function split27583(r,deal){
 const f=typeof cfg27583==='object'?+cfg27583.floorShare||0:0;
 const due=due27583(deal),sup=Math.max(0,+r?.support||0);
 const fr=typeof finance40==='function'&&finance40().strategy==='frugal'?.7:1;
 const n0=Math.max(0,(+r?.food||0)/fr),b0=Math.max(0,+r?.bills||0),rest=n0+b0;
 const F=f*c().cost*.55/12,extra=Math.min(rest,Math.max(0,F-sup));
 if(!(extra>.004)||!(rest>0))return null;
 const k=extra/rest;let a=k*n0,b=k*b0;
 const room=Math.max(0,due-sup);if(a>room){b+=a-room;a=room;}
 let food2,bills2;
 if(b0>=b){food2=n0-a;bills2=b0-b;}else{food2=Math.max(0,n0+b0-a-b);bills2=0;}
 return {a,b,extra:a+b,sup,food:Math.max(0,food2)*fr,bills:Math.max(0,bills2),cut:(+r.food||0)+b0-Math.max(0,food2)*fr-Math.max(0,bills2)};
}
const B27583h={settleLiving32:typeof settleLiving32==='function'?settleLiving32:null,household27514:typeof household27514==='function'?household27514:null,
 lines27514:typeof lines27514==='function'?lines27514:null,monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null};
let home27583=null; // последняя мерка household27514 (память страницы, для подписи строки «Финансов»)
function deal27583(){
 try{if(s&&!s.dead&&s.age>=18&&s.housing?.mode==='parents'&&typeof parentLiving17==='function'){const d=parentLiving17();return d&&living(d.parentId)?d:null;}}catch(e){}
 return null;
}
// Месяц: та же мерка на этом тике (родители уже получили доход месяца). a — доля родителей больше на a, а их кошелёк
// платит только свою часть; b — расходы месяца меньше на b (счета).
if(B27583h.settleLiving32)settleLiving32=function(income,expense,...rest){
 const deal=deal27583();let x=null;
 try{if(deal&&B27583h.household27514&&finance39().lastHousehold<s.clock.ticks)x=split27583(B27583h.household27514(),deal);}catch(e){x=null;}
 if(!x)return B27583h.settleLiving32.call(this,income,expense,...rest);
 const P=living(deal.parentId),pa=parentAvailable17,tr=transaction17,key='household:'+s.clock.ticks,A=x.a;
 // Надбавка — только до платежа за быт (transaction17 с ключом месяца): дальше в том же расчёте корм питомцев
 // (settleFamilyPetCare183), учёба (payTuition17) и прочее видят настоящие деньги родителя.
 let used=false;
 parentAvailable17=function(p,...q){const v=pa.call(this,p,...q);return !used&&p&&p.id===P.id&&A>0?v+A:v;};
 transaction17=function(args,...q){
  const mine=!used&&args&&args.key===key;
  if(mine&&A>0)args={...args,parts:(args.parts||[]).map(y=>y&&y.payer===P.id?{...y,amount:Math.max(0,(+y.amount||0)-A)}:y)};
  try{return tr.call(this,args,...q);}finally{if(mine)used=true;}
 };
 try{return B27583h.settleLiving32.call(this,income,Math.max(0,(+expense||0)-x.b),...rest);}
 finally{parentAvailable17=pa;transaction17=tr;}
};
// Прогноз и строки: support остаётся частью родителей — по ней fixes27563 ведёт их деньги.
if(B27583h.household27514)household27514=function(...args){
 const r=B27583h.household27514.apply(this,args);
 try{
  const deal=r?deal27583():null;if(!deal)return r;
  const x=split27583(r,deal);if(!x)return r;
  home27583={t:s.clock.ticks,s,support:x.sup,extra:x.extra};
  return {...r,food:x.food,bills:x.bills,floor27583:x.extra,cut27583:x.cut};
 }catch(e){console.error(e);return r;}
};
if(B27583h.lines27514)lines27514=function(...args){
 home27583=null;
 const L=B27583h.lines27514.apply(this,args);
 try{
  const h=home27583;
  if(L&&!L.minor&&h&&h.s===s&&h.t===s.clock.ticks&&h.extra>=1){
   const line=(L.out||[]).find(l=>l.id==='food')||(L.out||[]).find(l=>l.id==='bills');
   if(line)line.note=T27583.parentsCover.replace('{S}',money(h.support+h.extra));
  }
 }catch(e){console.error(e);}
 return L;
};
// monthlyBudget: тот же месяц (T+1, как fixes27563) — его еда и счета меньше на cut.
if(B27583h.monthlyBudget)monthlyBudget=function(...args){
 const b=B27583h.monthlyBudget.apply(this,args);
 try{
  if(b&&deal27583()&&typeof household27514==='function'){
   const x=s.clock,T=x.ticks;let d=0;
   try{x.ticks=T+1;d=+household27514().cut27583||0;}finally{x.ticks=T;}
   if(Number.isFinite(d)&&d>.004){b.cost-=d;if(Number.isFinite(b.free))b.free+=d;b.home27583=d;}
  }
 }catch(e){console.error(e);}
 return b;
};
