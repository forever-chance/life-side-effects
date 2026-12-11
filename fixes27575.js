'use strict';
// 275.75 «Сверка №9» (числа и тексты — fixes27575-data.js; тест tools/verify27575_sverka.js).
// Последним перед forks306.js (после fixes27574.js): все обёртки внешние. Точечные правки в старых файлах помечены
// «275.75». Случайные числа игры не тратятся (h2752 и calm27575), отрисовка ничего не пишет, прогноз = факт.
//  1. Время. «Выбрать имя ребёнку» и «Роль в постановке» больше не останавливают время напрямую: в «спокойно» и
//     «обычно» пункт висит, время идёт (как каталог 245); в «насыщенно» — через список stop27563 (ответили — ход
//     возвращается). resumeGone27567 не пускает время, пока висит такой пункт в «насыщенно».
//  2. Деньги и прогноз. Ответ на «Запросить продление» закрывает решение работодателя 305 о том же сроке (q.d305) —
//     нет второй, противоречивой записи. «Снять» и «Купить» (market41) — без случайных чисел игры. Прогноз видит
//     выселение за долг (после срока — без аренды, как в месяце) и оплату языковой программы и ухода за питомцами в
//     месяц отъезда. Отложенное сокращение (275.73) снимает и часы работы.
//  3. Помощь в быту. «Помогать самому» в поездке и на языковых курсах — серая с причиной; «Договориться с
//     родственником» и «помощник за счёт близкого» — согласие по h2752, отказ — запись и дата, когда спросить снова,
//     до неё кнопка серая с этой датой (и у «Договориться с братьями и сёстрами» 311). Героине — «Помогать самой».
//  4. Расставание и переезд: «Договориться о доме · Кличка» — решение о питомце внутри окна (кто забирает / оставить у
//     близкого) с возвратом к расставанию или переезду; решение исполняется, когда пара разъедется.
//  5. Финал 309: развилка «Карьера под вопросом» (315) — честное «что было бы» по зарплатам; развилка без «что было
//     бы» не занимает место в отборе; «бедный» финал добирает простые итоги до трёх.
//  6. Портреты: дубли id людей — новый id второму при открытии жизни; rememberVisual49 в отрисовке не перекладывает.
//  7. Учитель: предмет вакансии — по зерну жизни и вакансии; ваш предмет в квартал — с шансом sv27575Cfg.teachOwn.
//  8. «Скучает без поездок» — от конца настоящей поездки (точечно в traits2772.js); языковой лагерь 307 даёт язык и в
//     своей стране, герою — в path16().languages.
//  9. Тексты и экран: см. CHANGES-275.txt (275.75).
// 10. Длинные жизни: отзывы 313 двигают репутацию 262 по её же кривой; «вечные» пункты уходят; финал без наследников.
const sv27575=window.sv27575={};
const B27575={};
for(const k of ['autonomousMonth','advanceMonth','rollYear','finishTask','market41','setElderCare58','elderMenu58','log',
 'petSeparationOptions183','movePetsMenu183','relocateWithFamily','forkView309','forks309','facts309','rememberVisual49',
 'teacherVacancy26','makeVacancies16','heroFinish307','finishCamp307','decisionItems24','decisionActive24','offerInitiative68',
 'yoScreen269','bzMoney272','bzHireOption272','petDetails','relationshipLabel255','plan27574','liveNotice61','loans2772',
 'allItems27371','finalizePlayerEstate58','createBook27','claimEstate58','holdEstate270','normalizeHome288','moveHome',
 'lines27514','at27514','holdOne27563','openStops27567','relationshipProgress63','loadCharacter','chooseAidBill42',
 'splitMonth291','render','settle313','win315','retParts315','fork315','monthlyFinance'])
 B27575[k]=typeof window[k]==='function'?window[k]:null;
function fin75(v){v=Number(v);return Number.isFinite(v)?v:0;}
function T75(){return typeof sv27575T!=='undefined'?sv27575T:{};}
function C75(){return typeof sv27575Cfg!=='undefined'?sv27575Cfg:{};}
function h75(key){try{return typeof h2752==='function'?h2752('27575|'+key):.5;}catch(e){return .5;}}
// Случайные числа на время вызова — по ключу и зерну жизни (h2752), игровые не тратятся.
function calm27575(key,fn){
 /* тестам старых сборок (они подменяют Math.random, чтобы задать исход) — только под navigator.webdriver */
 if(typeof window!=='undefined'&&window.__calm27575Off&&typeof navigator!=='undefined'&&navigator.webdriver)return fn();
 const keep=Math.random;let a=Math.floor(h75('rng|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function when75(t){try{return typeof month273==='function'?'в '+month273(t,monthIn273):'позже';}catch(e){return 'позже';}}
// Подмена show на один вызов: варианты окна правит fix(opts, title, text).
function patchShow75(fn,fix){
 const old=show;
 show=function(title,text,opts,...rest){show=old;try{if(Array.isArray(opts))opts=fix(opts,title,text)||opts;}catch(e){console.error(e);}return old.call(this,title,text,opts,...rest);};
 try{return fn();}finally{show=old;}
}
let render75=0;
if(B27575.render)render=function(...args){render75++;try{return B27575.render.apply(this,args);}finally{render75--;}};

// ---------- 1. Время: имя ребёнка и роль в постановке ----------
// Пункт сам по себе время не останавливает (как каталог в «спокойно» и «обычно»); в «насыщенно» — останавливает через
// список stop27563: ответили на все такие пункты — ход возвращается.
function tempoStops75(){try{return typeof tempoOf277==='function'?!!tempoOf277().ordStops:true;}catch(e){return true;}}
function stopSoft27575(kind,id){
 const x=s?.clock;if(!x)return;
 if(!tempoStops75())return;
 let was=false;try{was=!!(x.running||x.resumeAfterChoice||(typeof holds27563==='function'&&holds27563()));}catch(e){was=!!x.running;}
 x.running=false;
 if(was&&id!=null&&typeof stops27563==='function')x.stop27563=[...stops27563().filter(e=>!(e.kind===kind&&e.id===id)),{kind,id}].slice(-12);
}
window.stopSoft27575=stopSoft27575;
const soft75=new Set(['childName256','club245']);
if(B27575.holdOne27563)holdOne27563=function(st,...rest){
 if(st&&soft75.has(st.kind)){
  try{
   const ref={kind:st.kind,id:st.id};
   if(!decisionActive24(ref))return false;
   const q=decisionRecord24(ref);
   if(typeof snoozed270==='function'&&snoozed270(ref,q))return false;
   if(st.kind==='club245'){const z=s.notices59?.snoozed;if((z?.['club245:'+st.id]??-1)>s.clock.ticks)return false;}
   return true;
  }catch(e){return false;}
 }
 return B27575.holdOne27563.call(this,st,...rest);
};
// «Время шло» (resumeGone27567): в «насыщенно» висящий пункт имени или роли держит время, как пункты stopKinds277.
if(B27575.openStops27567)openStops27567=function(...args){
 if(B27575.openStops27567.apply(this,args))return true;
 if(!tempoStops75())return false;
 try{for(const i of decisionItems24()||[])if(soft75.has(i?.ref?.kind)&&holdOne27563({kind:i.ref.kind,id:i.ref.id}))return true;}catch(e){}
 return false;
};

// ---------- 2. Деньги и прогноз ----------
// Ответ на «Запросить продление» (documents45): работодатель уже решил о нынешнем сроке — решение 305 о нём не пишется.
if(B27575.finishTask)finishTask=function(t,...rest){
 const j=s?.job,q=j?.contract45,mine=t&&t.kind==='contractRenew45'&&q&&q.type==='fixed'&&j.application45===t.application&&q.started===t.started;
 const out=B27575.finishTask.call(this,t,...rest);
 try{if(mine&&s.job===j&&j.contract45===q&&q.type==='fixed'&&Number.isFinite(q.until)&&!q.pending)q.d305=q.until;}catch(e){console.error(e);}
 return out;
};
// «Снять» и «Купить»: рынок объявлений — без случайных чисел игры (зерно — жизнь, город, вид, тик).
if(B27575.market41)market41=function(operation,kind,city,...rest){
 const c=city??(typeof residenceCity==='function'?residenceCity():'');
 return calm27575('m41|'+operation+'|'+kind+'|'+c+'|'+(s?.clock?.ticks??0),()=>B27575.market41.call(this,operation,kind,city,...rest));
};
// Прогноз: месяц расчёта — тик внутри at27514. real75 — «сейчас» (тик до сдвига), чтобы разовое попало в один месяц.
let real75=null;
if(B27575.at27514)at27514=function(k,fn,...rest){
 const outer=real75==null;if(outer)real75=s?.clock?.ticks??0;
 try{return B27575.at27514.call(this,k,()=>evict75(fn),...rest);}finally{if(outer)real75=null;}
};
// Выселение за долг (housing42): в месяц после срока адрес уже «временный» — без аренды прежнего договора.
function evict75(fn){
 const h=s?.housing;let a=null;
 try{
  /* первый месяц прогноза (и monthlyBudget) — как месяц: выселение пишет housingMonth42 уже после денег месяца */
  if(h&&real75!=null&&s.clock.ticks>real75+1&&h.mode==='rent'&&typeof housingState42==='function'&&typeof ensureLease40==='function'){
   const id=s.housing.lease40||null,f=s.housing42?.leases||null;
   if(f)for(const x of Object.values(f))if(x&&x.status==='notice'&&Number.isFinite(x.deadline)&&s.clock.ticks>x.deadline&&(id==null||x.lease===id)){a=x;break;}
  }
 }catch(e){a=null;}
 if(!a)return fn();
 /* по проверке: на время подмены ensureHome молчит (иначе он убирал объявление аренды «не по режиму» навсегда), а поля
    жилья возвращаются целиком — как были, с теми же объектами */
 const keep={...h},eh=typeof ensureHome==='function'?ensureHome:null;
 Object.assign(h,{mode:'unstable42',room40:false,occupant:null,propertyId:null,deposit:0});
 if(eh)ensureHome=function(){};
 try{return fn();}finally{if(eh)ensureHome=eh;for(const k of Object.keys(h))if(!(k in keep))delete h[k];Object.assign(h,keep);}
}
// Языковая программа с проживанием: программа и уход за питомцами списываются в месяц отъезда.
function langDue75(){
 try{
  if(typeof languageStayActive53!=='function'||!s.languageStays53)return 0; /* без поездок — ничего; languageStayActive53 заводит состояние, отрисовка не пишет */
  const t=languageStayActive53();if(!t||!['ready','visa'].includes(t.status)||!Number.isFinite(t.review))return 0;
  if(typeof departs2738==='function'&&(!departs2738(t)||(typeof langBlocked2738==='function'&&langBlocked2738(t))))return 0; /* 275.75 по проверке: виза в месяц рассмотрения и отмена месяцем — как в месяце */
  const now=real75==null?s.clock.ticks:real75;
  if(s.clock.ticks!==Math.max(t.review,now+1))return 0;
  let v=fin75(t.fee);
  if(typeof departs2738==='function'&&typeof langPets2738==='function'&&typeof langPlanNow2738==='function'&&departs2738(t)&&langPets2738().length&&!(typeof langBlocked2738==='function'&&langBlocked2738(t)))v+=fin75(langPlanNow2738(t)?.fee);
  return v;
 }catch(e){return 0;}
}
// Прогноз денег родителя, у которого живёте (fcPar27563): наследство, от которого вы не успели отказаться, в месяц после
// срока отходит другим наследникам (estatesMonth58 → respondEstate58(…, false)) — родителю приходит его доля до расходов
// месяца. Раньше прогноз её не видел: родитель «вдруг» платил за больше, и факт расходился с прогнозом.
function estDue75(p,t){
 let v=0;
 try{
  const R=real75==null?s.clock.ticks:real75;
  for(const q of estates58().cases||[]){
   if(!q||q.status!=='ready'||!Number.isFinite(q.expires)||!(q.cash>0))continue;
   if(!q.heirs?.some(h=>h.person==='player'&&h.status==='pending'))continue;
   if(t!==Math.max(R+1,q.expires+1))continue;
   const rec=q.heirs.filter(h=>h.person!=='player'&&(h.person==='community'||estateAlive58(h.person))),sum=rec.reduce((n,h)=>n+h.share,0);
   const me=rec.find(h=>h.person===p.id);if(!me||!(sum>0))continue;
   v+=q.cash*me.share/sum*(typeof fxRate86==='function'?fxRate86(q.country,p.country)||1:1);
  }
 }catch(e){return 0;}
 return v;
}
{
 const inner=household27514;
 household27514=function(...args){
  try{
   const st=typeof fcPar27563!=='undefined'?fcPar27563:null,t=s?.clock?.ticks;
   if(st&&Object.prototype.hasOwnProperty.call(st.cash,t)){
    st.e75=st.e75||{};
    if(!st.e75[t]){st.e75[t]=1;const v=estDue75(st.p,t);if(v>0)st.cash[t]+=v;}
   }
  }catch(e){console.error(e);}
  return inner.apply(this,args);
 };
}
if(B27575.lines27514)lines27514=function(...args){
 const L=B27575.lines27514.apply(this,args);
 try{if(L&&!L.minor&&Array.isArray(L.out)){const v=langDue75();if(v>=.5)L.out.push({id:'lang75',label:'Языковая программа',v,note:'оплата перед отъездом'});}}catch(e){console.error(e);}
 return L;
};

// ---------- 3. Помощь в быту ----------
function elderWhy75(p,mode,helperId){
 const T=T75();
 if(mode==='self'){
  if(typeof travelActive52==='function'&&travelActive52()?.status==='away')return T.elderAway;
  if(typeof languageStayActive53==='function'&&languageStayActive53())return T.elderLang;
  return '';
 }
 if(mode==='relative'||mode==='serviceSelf'){
  const z=typeof generations58==='function'?generations58():null,key=p.id+':'+mode+':'+(helperId||'');
  const until=z?.retry?.[key]||0;
  if(until>s.clock.ticks){
   if(mode==='serviceSelf')return T.elderRetrySelf(when75(until));
   const q=living(helperId);
   return (q?q.name:'Родственник')+' недавно отказал'+(q?.gender==='f'?'а':'')+' — снова спросить можно '+when75(until);
  }
 }
 return '';
}
// Согласие — по h2752 (тот же порог aging58), отказ — запись с датой, когда спросить снова.
if(B27575.setElderCare58)setElderCare58=function(id,mode,helperId=null,...rest){
 if(mode!=='relative'&&mode!=='serviceSelf')return B27575.setElderCare58.call(this,id,mode,helperId,...rest);
 const p=living(id),z=typeof generations58==='function'?generations58():null,key=p?p.id+':'+mode+':'+(helperId||''):'';
 const before=z?.retry?.[key]||0;
 const out=calm27575('elder58|'+key+'|'+(s?.clock?.ticks??0),()=>B27575.setElderCare58.call(this,id,mode,helperId,...rest));
 try{
  const after=z?.retry?.[key]||0;
  if(!out&&p&&after>before&&after>s.clock.ticks){
   const T=T75(),par=p.name;
   if(mode==='relative'){const q=living(helperId);if(q)log(T.elderNoTitle(q.name,p.name),T.elderNoText(q.name,q.gender==='f',par,when75(after)),'Семья');}
   else log(T.elderNoSelfTitle(p.name),T.elderNoSelfText(p.name,p.gender==='f',when75(after)),'Семья');
   save();
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27575.elderMenu58)elderMenu58=function(id,...rest){
 const p=living(id);if(!p)return B27575.elderMenu58.call(this,id,...rest);
 /* 273.10 (fixes27310.js) сам даёт серым кнопкам причины: «в отъезде», «Снова обсудить — дата»; здесь — только они, если её нет */
 const own=!(typeof on27310!=='undefined'&&on27310);
 return patchShow75(()=>B27575.elderMenu58.call(this,id,...rest),opts=>opts.map(o=>{
  if(!o||typeof o.label!=='string')return o;
  if(/^Помогать самому · /.test(o.label)){
   const why=own?elderWhy75(p,'self'):'';
   const label=s.gender==='f'?o.label.replace(/^Помогать самому · /,T75().selfLabelF):o.label;
   return why&&!o.disabled?{...o,label,disabled:true,why}:{...o,label};
  }
  if(!own&&(o.disabled||!/^Договориться с родственником · /.test(o.label)))return o; /* 273.10 не нашёл родственника в списке помощников — дата отказа наша */
  if(/^Договориться с родственником · /.test(o.label)){
   const name=o.label.replace(/^Договориться с родственником · /,'');
   const q=(typeof elderHelpers58==='function'?elderHelpers58(p):[]).find(x=>x.name===name)||s.people.find(x=>x&&x.alive&&x.name===name);
   const why=q?elderWhy75(p,'relative',q.id):'';
   return why?{...o,disabled:true,why,hint:why}:o;
  }
  if(/^Обсудить помощника за счёт близкого/.test(o.label)){const why=elderWhy75(p,'serviceSelf');return why&&!o.disabled?{...o,disabled:true,why}:o;}
  return o;
 }));
};

// ---------- 4. Расставание и переезд: питомец ----------
function petName75(p){return p?.name||'питомец';}
function partnerPets75(partner){return (s.pets||[]).filter(p=>p.alive&&(typeof petAtHome183!=='function'||petAtHome183(p)));}
function sepMenu75(partnerId,petId,back){
 const X=living(partnerId),pet=(s.pets||[]).find(p=>p.id===petId&&p.alive),T=T75();
 if(!X||!pet)return back();
 const cur=pet.sep27575?.p===X.id?pet.sep27575.who:null;
 const set=who=>{if(who)pet.sep27575={p:X.id,who,t:s.clock.ticks};else delete pet.sep27575;save();back();};
 show(T.petSepTitle(pet.name),T.petSepText(pet.name,X.name),[
  {label:T.petSepMine,hint:cur==='player'?'выбрано':'',fn:()=>set('player')},
  {label:T.petSepTheirs(X.name),hint:cur===X.id?'выбрано':'',fn:()=>set(X.id)},
  {label:T.petSepLater,hint:cur?'':'выбрано',fn:()=>set(null)},
  {label:T.petSepBack,fn:()=>back()}
 ]);
}
if(B27575.petSeparationOptions183)petSeparationOptions183=function(partner,...rest){
 const base=B27575.petSeparationOptions183.call(this,partner,...rest)||[];
 if(!partner||!base.length)return base;
 const T=T75();
 return base.map(o=>{
  const name=String(o.label||'').replace(/^Договориться о доме · /,'');
  const pet=(s.pets||[]).find(p=>p.alive&&p.name===name);if(!pet)return o;
  const d=pet.sep27575?.p===partner.id?pet.sep27575.who:null;
  return {...o,hint:d==='player'?T.petSepNote.mine:d?T.petSepNote.theirs(partner.name):'',fn:()=>sepMenu75(partner.id,pet.id,()=>partner.married&&typeof marriageDialog==='function'?marriageDialog(partner.id):breakup(partner.id))};
 });
};
// Решение исполняется, когда пара разъехалась: «останется у вас» — ваш питомец, «заберёт» — уезжает с человеком.
function sepMonth75(){
 for(const pet of [...(s.pets||[])]){
  const d=pet?.sep27575;if(!d||!pet.alive)continue;
  const X=s.people.find(p=>p.id===d.p);
  if(!X||!X.alive){delete pet.sep27575;continue;}
  if(X.role==='Партнер'&&!(X.divorced&&!X.cohabit)){if(s.clock.ticks-d.t>2)delete pet.sep27575;continue;}
  const h=pet.household183||(pet.household183={});
  delete pet.sep27575;
  if(d.who==='player'){Object.assign(h,{owner:'player',keeper:'player',payer:'player'});delete h.with291;delete pet.split291;delete pet.fromPartner291;s.pending=(s.pending||[]).filter(q=>!(q?.type==='petSplit291'&&q.petId===pet.id));continue;}
  if(typeof giveTo291==='function'&&giveTo291(pet,X,'Уехал'+(pet.sex38==='f'?'а':'')+' с '+(X.gender==='f'?'хозяйкой':'хозяином')+': '+X.name+'.')){
   s.pending=(s.pending||[]).filter(q=>!(q?.type==='petSplit291'&&q.petId===pet.id));
   log('Питомец переехал · '+pet.name,'«'+pet.name+'» теперь живёт у '+X.name+', как и договорились при расставании.','Животные',true);
  }
 }
}
if(B27575.splitMonth291)splitMonth291=function(...args){try{sepMonth75();}catch(e){console.error(e);}return B27575.splitMonth291.apply(this,args);};
// Переезд: «Договориться о доме · Кличка» — взять с собой или оставить у близкого здесь, затем — обратно к переезду.
function keepers75(pet){
 const city=typeof residenceCity==='function'?residenceCity():'';
 return (s.people||[]).filter(p=>p.alive&&p.age>=18&&p.country===s.country&&(!p.city18||p.city18===city)&&(p.inner?.trust||0)>=45&&!['Партнер'].includes(p.role)&&(typeof relative2757==='function'?relative2757(p)||p.role==='Друг':true)).slice(0,4);
}
function moveMenu75(petId,back){
 const pet=(s.pets||[]).find(p=>p.id===petId&&p.alive),T=T75();
 if(!pet)return back();
 const list=keepers75(pet);
 show(T.petMoveTitle(pet.name),T.petMoveText(pet.name),[
  {label:T.petMoveTake,fn:()=>back()},
  ...(list.length?list.map(p=>({label:T.petMoveLeave(p.name),hint:typeof kinLabel2757==='function'?kinLabel2757(p):p.role,fn:()=>{
   let ok=false;try{ok=transferPetToNPC58(pet.id,p.id);}catch(e){console.error(e);}
   if(!ok)toast(T.petMoveFail(p.name));
   back();
  }})):[{label:T.petMoveLeave('близкого'),disabled:true,why:T.petMoveNoOne,fn:()=>{}}]),
  {label:T.petMoveBack,fn:()=>back()}
 ]);
}
function relabelMove75(opts,back){
 return opts.map(o=>{
  if(!o||!/^Договориться о доме · /.test(String(o.label||'')))return o;
  const name=o.label.replace(/^Договориться о доме · /,''),pet=(s.pets||[]).find(p=>p.alive&&p.name===name);
  return pet?{...o,fn:()=>moveMenu75(pet.id,back)}:o;
 });
}
if(B27575.movePetsMenu183)movePetsMenu183=function(kind,id,home,parent,...rest){
 const self=this;
 const again=()=>{const r=movePetsMenu183(kind,id,home,parent,...rest);if(r===false&&typeof moveConfirm68==='function')moveConfirm68(kind,id,home,parent,[]);};
 return patchShow75(()=>B27575.movePetsMenu183.call(self,kind,id,home,parent,...rest),(opts,title)=>title==='Питомцы и переезд'?relabelMove75(opts,again):opts);
};
if(B27575.relocateWithFamily)relocateWithFamily=function(country,hostId=null,cost=0,...rest){
 const self=this;
 const again=()=>relocateWithFamily(country,hostId,cost,...rest);
 return patchShow75(()=>B27575.relocateWithFamily.call(self,country,hostId,cost,...rest),(opts,title)=>title==='Питомцы и переезд'?relabelMove75(opts,again):opts);
};

// ---------- 5. Финал 309 ----------
// Пометка шанса вернуться: окно 315 считает его (retParts315), развилка (fork315) берёт из памяти страницы.
const pr75=new Map();
let win75=null;
if(B27575.retParts315)retParts315=function(...args){const r=B27575.retParts315.apply(this,args);try{if(win75&&r&&Number.isFinite(r.p))pr75.set(win75,r.p);}catch(e){}return r;};
if(B27575.win315)win315=function(q,...rest){const keep=win75;win75=q?q.t0+'|'+q.why:null;try{return B27575.win315.call(this,q,...rest);}finally{win75=keep;}};
if(B27575.fork315){ /* 275.75 по проверке: put306 (forks306.js) грузится позже — берётся в момент вызова */
 fork315=function(q,pick,alts,...rest){
  const base=put306,pr=pr75.get(q?.t0+'|'+q?.why);
  put306=function(kind,o,...r){if(kind==='career315'&&o&&o.pick&&Number.isFinite(pr))o={...o,pick:{...o.pick,pr:Math.round(pr*100)/100,k:q?.k||''}};else if(kind==='career315'&&o?.pick)o={...o,pick:{...o.pick,k:q?.k||''}};return base.call(this,kind,o,...r);};
  try{return B27575.fork315.call(this,q,pick,alts,...rest);}finally{put306=base;}
 };
}
function careerView75(L,r){
 const T=T75().career,pick=r.pick||{},A=r.alt||[],c=pick.c;
 if(!T||!c||c==='later'||(r.a??L.ageAt(r.t))<16)return null;
 const Wf=finaleWhatIf309,AP=Wf.approx,sinceY=r.y??L.yearAt(r.t);
 const v={head:f309fill(finaleForkTexts309.head,{Y:sinceY,A:f309yrs(r.a??L.ageAt(r.t))}),pick:'',alt:[],what:'',label:finaleUi309.whatIf,who:null,r:!!r.r,money:true};
 const cc=r.ctx?.cc||L.cc,city=r.ctx?.city||L.H.housing?.city;
 const {months,Y}=stint309(L,r);
 const prof=pick.p?f309prof(pick.p):null,inj=pick.inj?String(pick.inj).toLowerCase():'';
 const kk=pick.k||(typeof injury315Profs!=='undefined'?injury315Profs[pick.p]?.k:'')||'';
 let teach=null;try{teach=typeof teachPid315==='function'&&typeof K315==='function'?teachPid315(K315(kk)):null;}catch(e){teach=null;}
 const tp=teach?f309prof(teach):null;
 const ttl=(x)=>x?f309low(x.title):'';
 v.pick=f309fill(T.pick[c]||'',{T:c==='teach'?ttl(tp):inj||ttl(prof)}).trim();
 for(const a of A.slice(0,2)){const x=a?.c;if(!x||!T.alt[x])continue;v.alt.push(f309fill(T.alt[x],{T:x==='teach'?ttl(tp):inj||ttl(prof)}));}
 const old=pick.p?payAt309(pick.p,cc,city,months,Y,sinceY):null;
 if(c==='teach'||c==='change'){
  if(!old)return null;
  v.what=Number.isFinite(pick.pr)?f309fill(T.whatRet,{P:Math.round(pick.pr*100),P1:f309low(old.title),S1:f309money(old.v,cc),Y,Y0:sinceY,AP}):f309fill(T.whatPrev,{P1:f309low(old.title),S1:f309money(old.v,cc),Y,Y0:sinceY,AP});
  return v;
 }
 // Вернулись (или остались): что было бы, стань вы педагогом.
 if(!teach||!A.some(a=>a?.c==='teach'))return null;
 const t=payAt309(teach,cc,city,months,Y,sinceY);if(!t)return null;
 v.what=f309fill(T.whatTeach,{P2:f309low(t.title),S2:f309money(t.v,cc),Y,Y0:sinceY,AP});
 return v;
}
if(B27575.forkView309)forkView309=function(L,r,...rest){
 if(r?.kind==='career315'){try{return careerView75(L,r);}catch(e){console.error(e);return null;}}
 return B27575.forkView309.call(this,L,r,...rest);
};
// Развилка без «что было бы» не занимает место в отборе (pool): в список идут только те, что можно показать.
if(B27575.forks309)forks309=function(L,list,...rest){
 try{
  const F=list||L.F;
  const ok=F.filter(r=>{
   if(!r||r.kind==='kid'||r.kind==='promo')return true;
   let v=null;try{v=forkView309(L,r);}catch(e){v=null;}
   return !!(v&&v.pick&&v.what);
  });
  if(ok.length!==F.length)return B27575.forks309.call(this,L,ok,...rest);
 }catch(e){console.error(e);}
 return B27575.forks309.call(this,L,list,...rest);
};
// «Бедный» финал: простые итоги — только добором (низкий вес), чтобы на экране было не меньше трёх.
if(B27575.facts309)facts309=function(L,...rest){
 const out=B27575.facts309.call(this,L,...rest);
 try{
  const shown=out.filter(f=>!f.titleOnly).length;
  if(shown>=(C75().finaleMin||3)+2)return out;
  const T=T75().facts,H=L.H,have=new Set(out.map(f=>f.k));
  const add=(k,list,vars,score)=>{if(have.has(k)||!list?.length)return;have.add(k);const t=f309pick(H,list,'fact75|'+k);out.push({k,v:0,score,text:f309cap(f309fill(t,vars))});};
  const dips=(L.x.diplomas||[]).filter(Boolean);
  const order=['phd','master','bachelor','specialist','college','vocational','certificate'];
  const best=dips.slice().sort((a,b)=>order.indexOf(a.level)-order.indexOf(b.level))[0];
  if(!L.child){
   if(best)add('eduPlain75',T.eduPlain,{X:f309low((typeof levels16!=='undefined'&&levels16[best.level])||best.level)+(typeof fields16!=='undefined'&&fields16[best.field]?' · '+f309low(fields16[best.field].name||fields16[best.field]):'')},.05);
   else if((H.age??0)>=25)add('noEdu75',T.noEdu,{},.03);
  }
  const kids=L.kids.length;
  if(kids&&!have.has('kids'))add('kidsPlain75',T.kidsPlain,{N:kids},.06);
  else if(!kids&&(H.age??0)>=45)add('noKids75',T.noKids,{},.02);
  if(!have.has('cities')&&!have.has('oneCity')){
   const res=L.x.residenceHistory||[],cities=[...new Set([H.birthCity,...res.map(r=>r?.city),H.housing?.city].filter(Boolean))];
   if(cities.length===1)add('cityPlain75',T.cityPlain,{X:cities[0]},.04);
   else if(cities.length>1)add('citiesPlain75',T.citiesPlain,{N:cities.length,X:cities.slice(0,4).join(', ')},.04);
  }
  if(!have.has('friends')){const n=(H.people||[]).filter(p=>p&&p.role==='Друг').length;if(n)add('friendsPlain75',T.friendsPlain,{N:n},.03);}
  if(!have.has('pets')){const names=(H.pets||[]).map(p=>p?.name).filter(Boolean);if(names.length)add('petsPlain75',T.petsPlain,{X:f309list(names.slice(0,4))},.03);}
  if(!have.has('tenure')&&!have.has('tenureT')&&!have.has('jobsPlain')&&H.job?.title)add('jobPlain75',T.jobPlain,{X:'«'+H.job.title+'»'},.02);
  out.sort((a,b)=>b.score-a.score||a.k.localeCompare(b.k));
 }catch(e){console.error(e);}
 return out;
};

// ---------- 6. Портреты: дубли id и отрисовка ----------
// Два человека с одним id: rememberVisual49 на каждой отрисовке перекладывал «чей портрет» туда-обратно (s.visual49
// менялся при отрисовке). Второму — новый id при открытии жизни; в отрисовке держатель не перекладывается.
function dedupe27575(){
 if(!s||!Array.isArray(s.people))return 0;
 const seen=new Set(['player']);let n=0;
 for(let i=0;i<s.people.length;i++){
  const p=s.people[i];if(!p)continue;
  if(p.id==null||!seen.has(p.id)){if(p.id!=null)seen.add(p.id);continue;}
  const old=p.id;let id,j=0;
  do{id='d27575-'+Math.floor(h75('dup|'+old+'|'+i+'|'+(j++))*1e9).toString(36);}while(seen.has(id));
  p.id=id;seen.add(id);n++;
  // Ссылки, которые явно принадлежат этому человеку: его портрет в s.visual49.
  try{const v=s.visual49;if(v?.holders&&p.portrait33?.id&&v.holders[old]===p.portrait33.id){v.holders[id]=v.holders[old];}}catch(e){}
  (s.dup27575??=[]).push({old,id,tick:s.clock?.ticks??0});
 }
 return n;
}
sv27575.dedupe=dedupe27575;
try{
 /* на месте файла в списке (перед bootstrap61.js): прежним путём ('ls') этот код идёт в конце файла — тот же порядок */
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');open27569.splice(i<0?open27569.length:i,0,['fixes27575.js',()=>{dedupe27575();}]);}
}catch(e){console.error(e);}
if(B27575.rememberVisual49)rememberVisual49=function(p,asset,...rest){
 try{
  if(render75>0&&p&&asset&&s?.visual49){
   const key=p===s?'player':p.id||p.name,h=s.visual49.holders?.[key];
   // В отрисовке: держатель уже записан другим портретом — не перекладывать (это делает открытие и месяц).
   if(h!=null&&h!==asset.id)return;
  }
 }catch(e){}
 return B27575.rememberVisual49.call(this,p,asset,...rest);
};

// ---------- 7. Учитель: предмет вакансии ----------
let teachN75=0;
if(B27575.teacherVacancy26)teacherVacancy26=function(v,...rest){
 if(!v||v.profession!=='teacher'||v.subject26||typeof teachingSubjects26==='undefined')return B27575.teacherVacancy26.call(this,v,...rest);
 const ids=Object.keys(teachingSubjects26);
 const subj=ids[Math.floor(h75('teach|'+String(v.id).replace(/-fte[\d.]+$/,''))*ids.length)%ids.length];
 v.subject26=subj;v.title=teachingSubjects26[subj].title;
 return v;
};
function ownSubjects75(){try{return Object.keys(teachingSubjects26).filter(k=>teachingQualified26(k));}catch(e){return [];}}
if(B27575.makeVacancies16)makeVacancies16=function(...args){
 teachN75=0;
 const out=B27575.makeVacancies16.apply(this,args);
 try{
  const list=(path16().vacancies||[]).filter(v=>v&&v.profession==='teacher'&&v.subject26&&teachingSubjects26[v.subject26]);
  const own=ownSubjects75();
  if(list.length&&own.length&&!list.some(v=>own.includes(v.subject26))){
   const q=Math.floor((s.clock?.ticks??0)/3);
   if(h75('teachOwn|'+q+'|'+(s.country||''))<(C75().teachOwn??.6)){
    // Вакансия и её варианты ставки (employment28: id + «-fte…») — один пост, предмет у них общий.
    const base=x=>String(x.id).replace(/-fte[\d.]+$/,''),bases=[...new Set(list.map(base))];
    const pickB=bases[Math.floor(h75('teachPick|'+q)*bases.length)%bases.length],subj=own[Math.floor(h75('teachSubj|'+q)*own.length)%own.length];
    for(const v of list.filter(x=>base(x)===pickB)){
     const oldT=teachingSubjects26[v.subject26].title,newT=teachingSubjects26[subj].title;
     v.subject26=subj;v.title=String(v.title||oldT).includes(oldT)?String(v.title).replace(oldT,newT):newT;
    }
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 8. Лагерь 307: язык ----------
function campLang75(dest,home){
 const L=c=>typeof country16!=='undefined'?country16[c]?.[0]:null;
 const own=L(home||s.country),there=L(dest);
 if(there&&there!==own)return there;
 return own==='en'?'fr':'en';
}
if(B27575.finishCamp307)finishCamp307=function(cp,p,...rest){
 const out=B27575.finishCamp307.call(this,cp,p,...rest);
 try{
  const V=cp?.v307;
  if(V&&V.kind==='lang'&&cp.kind!=='abroad'&&p&&p.alive){
   const lang=campLang75(cp.country,cp.home||s.country),G=C75().campLang||{},eff=V.call==='calmed'?'ok':(V.out||'ok');
   p.languages54??={};p.languages54[lang]=Math.min(6,(p.languages54[lang]||0)+(G[eff]??.15)/2);
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27575.heroFinish307)heroFinish307=function(st,pl,...rest){
 let lang=null,keep=null;
 try{
  if(pl&&(pl.kind==='lang'||pl.dest&&pl.dest!==s.country)){
   lang=pl.kind==='lang'?campLang75(pl.dest||s.country,s.country):(()=>{const L=c=>typeof country16!=='undefined'?country16[c]?.[0]:null,th=L(pl.dest);return th&&th!==L(s.country)?th:null;})();
   const native=(typeof country16!=='undefined'?country16[s.country]?.[0]:null);
   if(lang===native)lang=null;
  }
  if(lang&&pl.kind==='lang'&&typeof camps307T!=='undefined'&&camps307T.heroSkill){
   keep=camps307T.heroSkill.lang;
   const nm=typeof lang16!=='undefined'&&lang16[lang]?String(lang16[lang]).toLowerCase():'';
   camps307T.heroSkill.lang=' Вы перестали бояться говорить на чужом языке'+(nm?': '+nm+' теперь звучит привычнее.':'.');
  }
 }catch(e){console.error(e);}
 let out;
 try{out=B27575.heroFinish307.call(this,st,pl,...rest);}
 finally{if(keep!=null)camps307T.heroSkill.lang=keep;}
 try{
  if(lang){
   const G=C75().campLang||{},o=st?.hero?.last?.out||'ok';
   const add=pl.kind==='lang'?(G[o]??.15):(G.abroad??.08);
   const L=path16().languages;L[lang]=Math.min(6,fin75(L[lang])+add);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Пункты «Ожидают ответа» ----------
// Эмиграция 310 — перед мыслями 277.1 (как остальные настоящие решения).
if(B27575.decisionItems24)decisionItems24=function(...args){
 const list=B27575.decisionItems24.apply(this,args);
 try{
  if(Array.isArray(list)){
   const i=list.findIndex(x=>x?.ref?.kind==='emigr310'),t=list.findIndex(x=>x?.ref?.kind==='thought2771');
   for(const it of list)if(it?.ref?.kind==='sitting27571'&&it.q?.pet&&typeof sitShort75==='function')it.title='Передержка · '+sitShort75(it.q.pet);
   if(i>=0&&t>=0&&i>t){const [x]=list.splice(i,1);list.splice(t,0,x);}
  }
 }catch(e){console.error(e);}
 return list;
};
// «Вечные» пункты (длинные жизни): принятая учёба или работа, до которых не дошли за год, и «Книга закончена» через
// два года — не висят; «Можно начать закрывать старые счета» — полгода, снова — не раньше чем через два года (с новой суммой).
if(B27575.decisionActive24)decisionActive24=function(ref,...rest){
 const r=B27575.decisionActive24.call(this,ref,...rest);
 if(!r||!s||!s.clock)return r;
 try{
  const C=C75(),t=s.clock.ticks;
  if((ref?.kind==='study'||ref?.kind==='job')){
   const q=decisionRecord24(ref);
   if(q?.status==='accepted'){
    const at=Number.isFinite(q.expires)?q.expires:Number.isFinite(q.decided)?q.decided:null;
    if(at!=null&&t>at+(C.acceptedMonths||12))return false;
    if(ref.kind==='study'){const p=typeof prog16==='function'?prog16(q.program):null,u=p&&typeof uni16==='function'?uni16(p):null;if(u&&u.country&&u.country!==s.country&&at!=null&&t>at+3)return false;}
   }
  }
 }catch(e){}
 return r;
};
if(B27575.liveNotice61)liveNotice61=function(q,...rest){
 if(!B27575.liveNotice61.call(this,q,...rest))return false;
 try{
  const C=C75(),t=s.clock.ticks,age=t-(q.created??t);
  /* bills: пункт снимает notices75 в месяце (с паузой billsAgain), иначе checkBills61 тут же заводил новый — запись каждые полгода */
  if(q.type==='bookReady'&&age>=(C.bookMonths||24))return false;
 }catch(e){}
 return true;
};
function notices75(){
 try{
  const z=typeof life61==='function'?life61():null;if(!z)return;
  const C=C75(),t=s.clock.ticks;
  for(const q of z.notices||[])if(q&&q.type==='bills'&&q.status==='offered'&&t-(q.created??t)>=(C.billsMonths||6)){q.status='lapsed27575';z.nextBills=Math.max(z.nextBills||0,t+(C.billsAgain||24));}
 }catch(e){console.error(e);}
}
sv27575.notices=notices75;
// Долг щедрому родственнику: напоминание в месяц срока и раз в год, а не каждый месяц десятилетиями.
if(B27575.loans2772)loans2772=function(...args){
 const L=B27575.loans2772.apply(this,args);
 try{const C=C75(),t=s.clock.ticks;return L.filter(l=>{const d=t-l.due;return d<(C.loanFirst||2)||d%12===0;});}catch(e){return L;}
};
// Транспорт в старом городе: первый год после переезда, дальше — раз в год.
if(B27575.allItems27371)allItems27371=function(...args){
 const L=B27575.allItems27371.apply(this,args);
 try{
  const since=s.place27527?.since;if(!Number.isFinite(since))return L;
  const d=s.clock.ticks-since,C=C75();
  if(d<(C.leftFirst||12)||d%12===0)return L;
  return L.filter(i=>i?.q?.type!=='left');
 }catch(e){return L;}
};
// Вторая книга с тем же названием — «Книга вторая».
if(B27575.createBook27)createBook27=function(title,...rest){
 try{const x=creative27();if(title&&x.projects.some(p=>p.title===title))title=T75().bookAgain(title);}catch(e){}
 return B27575.createBook27.call(this,title,...rest);
};

// ---------- Наследство ----------
let estate75=null;
if(B27575.claimEstate58)claimEstate58=function(q,...rest){estate75=q;return B27575.claimEstate58.call(this,q,...rest);};
if(B27575.holdEstate270)holdEstate270=function(q,...rest){estate75=q;return B27575.holdEstate270.call(this,q,...rest);};
if(B27575.finalizePlayerEstate58)finalizePlayerEstate58=function(...args){
 let none=false,pets=false;
 try{
  const z=estates58();
  if(!z.finalized){
   const will=z.will?.filter(h=>estateAlive58(h.person)&&h.share>0)||[];
   const heirs=(will.length?will:heirs58('player')).filter(h=>h.person!=='community');
   none=!heirs.length;
   pets=(z.petOffers||[]).some(q=>q.status==='offered')||(s.pets||[]).some(p=>p.alive);
  }else return B27575.finalizePlayerEstate58.apply(this,args);
 }catch(e){}
 const before=s.ending;
 const out=B27575.finalizePlayerEstate58.apply(this,args);
 try{
  const T=T75();
  // Остальные строки (продажа дела 275.12 и др.) — как были; меняется только фраза о распределении.
  const old=' Имущество распределено между живыми наследниками, для питомцев организован уход.';
  if(estates58().finalized&&typeof s.ending==='string'&&s.ending.includes(old))s.ending=s.ending.replace(old,(none?T.estateNone.replace(/^Жизнь завершилась\./,''):T.estateOk)+(pets?T.estatePets:''));
 }catch(e){console.error(e);}
 return out;
};

// ---------- Записи: тексты и повторы ----------
// «Приглашение на собеседование · …» — рутина: пункт в «Ожидают ответа» и итог собеседования остаются.
try{if(typeof recordRules277!=='undefined')recordRules277.unshift(['routine',{re:/^Приглашение на собеседование( · |$)/}]);}catch(e){}
function textFix75(title,text){
 let t=String(text??'');
 const ti=String(title??'');
 // «Причина смерти: Естественные причины.» — со строчной после двоеточия.
 t=t.replace(/(Причина смерти: )([А-ЯЁ])([а-яё])/,(m,a,b,c)=>a+b.toLowerCase()+c);
 // «Свой человек»: «… и Проверяет все коробки..» — со строчной и одной точкой.
 if(ti==='Свой человек'||ti==='Год под одной крышей'){t=t.replace(/ и ([А-ЯЁ])([а-яё])/,(m,a,b)=>' и '+a.toLowerCase()+b).replace(/\. — и вы/,' — и вы');}
 // Две точки подряд (не многоточие).
 t=t.replace(/([^.])\.\.(?!\.)/g,'$1.');
 // Кредитор счёта — словами: «Жильё · Каир», не «Жильё · eg · Каир · parents».
 if(typeof creditorText2734==='function'&&/(Жиль[её]|Бытовые счета) · [a-z]{2}/.test(t))t=t.replace(/«([^»]+)»/g,(m,x)=>'«'+creditorText2734(x)+'»');
 return t;
}
function estateZero75(title,text){
 const ti=String(title??'');
 if(!/^Наследство( · | принято$| перешло к вам$)/.test(ti))return {skip:false,text};
 const zero=/(^|[ :—])0 [^\d\s.,]+/.test(String(text??''));
 if(!zero)return {skip:false,text};
 const claims=!!(estate75?.claims?.length);
 if(!claims)return {skip:true,text};
 if(ti==='Наследство принято')return {skip:false,text:T75().estateNoCash(estate75?.name||String(text).split(':')[0])};
 return {skip:false,text};
}
const sketchMax75=()=>C75().sketchLife||3;
if(B27575.log)log=function(title,text,tag='',major=false,...rest){
 if(!s||!Array.isArray(s.log))return B27575.log.call(this,title,text,tag,major,...rest);
 try{
  text=textFix75(title,text);
  const e=estateZero75(title,text);if(e.skip)return;text=e.text;
  // «Имя: нужна помощь в быту» — у одного человека не больше elderLife раз за жизнь (дальше — пункт без записи).
  if(/: нужна помощь в быту$/.test(String(title))){
   const z=s.director277?(s.director277.skl27575??={}):null,k='elder|'+String(title);
   if(z&&(z[k]||0)>=(C75().elderLife||3))return;
   const head=s.log[0],out=B27575.log.call(this,title,text,tag,major,...rest);
   if(z&&s.log[0]&&s.log[0]!==head)z[k]=(z[k]||0)+1;
   return out;
  }
  // Зарисовка одна и та же за жизнь — не больше sketchLife раз.
  if(typeof recordClass277==='function'&&typeof titleKey277==='function'&&!window.__bypass277){
   const cls=recordClass277(title,tag,major,typeof ctx277!=='undefined'?ctx277:[],rest[0]&&typeof rest[0]==='object'?rest[0]:null);
   if(cls==='sketch'){
    const k=Math.floor(h75('sk|'+String(title).slice(0,80)+'|'+String(text??'').slice(0,80))*2176782336).toString(36),z=s.director277?.skl27575; /* одна и та же зарисовка — тот же заголовок и тот же текст («Во дворе» страны); «Вас узнали», «Весточка · Имя» — у каждой свой */
    if(z&&(z[k]||0)>=sketchMax75())return;
    const head=s.log[0];
    const out=B27575.log.call(this,title,text,tag,major,...rest);
    if(s.log[0]&&s.log[0]!==head&&window.__cls277==='sketch'){const d=s.director277;if(d){const m=d.skl27575??={};m[k]=(m[k]||0)+1;const ks=Object.keys(m);if(ks.length>300)for(const x of ks.slice(0,ks.length-300))delete m[x];}}
    return out;
   }
  }
 }catch(e){console.error(e);}
 return B27575.log.call(this,title,text,tag,major,...rest);
};
// Инициатива партнёра «встречаться / съехаться / пожениться»: после отказа или молчания — реже, текст живой.
if(B27575.offerInitiative68)offerInitiative68=function(p,kind,...rest){
 const A=C75().again||{};
 try{
  if(p&&(A.kinds||[]).includes(kind)){
   const z=initiatives68(),prev=(z.offers||[]).filter(q=>q.person===p.id&&q.kind===kind&&q.status!=='offered'&&q.status!=='accepted');
   if(prev.length){
    const last=Math.max(...prev.map(q=>fin75(q.created)));
    if(s.clock.ticks<last+Math.min(A.cap||120,(A.wait||36)*prev.length))return null;
   }
  }
 }catch(e){console.error(e);}
 const T=T75().initiative,lg=log;
 if(T&&p){
  log=function(title,text,...r){
   log=lg;
   if(String(title).startsWith(p.name+' ')&&/Автоматически отношения/.test(String(text))){const f=T[kind]||T.other;text=f(p.name,p.gender==='f');}
   return lg.call(this,title,text,...r);
  };
 }
 try{return B27575.offerInitiative68.call(this,p,kind,...rest);}finally{log=lg;}
};
// «Весточка»: «решил написать через расстояние» — живее.
try{if(typeof nostalgiaVariants27527!=='undefined'&&Array.isArray(nostalgiaVariants27527.far)&&nostalgiaVariants27527.far[1])nostalgiaVariants27527.far[1]=T75().nostalgiaFar.slice();}catch(e){}

// ---------- Экран ----------
// Кредитор счёта на экране — словами; дело в минусе — «−», а не дефис; липкие главные кнопки карточки на узком экране,
// когда они закрывают больше трети высоты, — обычным блоком.
function screen75(root){
 if(!root)return;
 const fix=typeof creditorText2734==='function';
 /* кнопки не трогаем: их ловят по подписи (money2734 сам переписывает кнопки счетов, creditorButtons2734) */
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName)||n.parentNode?.closest?.('button,.options')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 for(let n=walk.nextNode();n;n=walk.nextNode()){
  const v=n.nodeValue;
  if(fix&&v.length>8&&(v.indexOf('Жильё · ')>=0||v.indexOf('Жилье · ')>=0||v.indexOf('Бытовые счета · ')>=0)){const w=creditorText2734(v);if(w!==v)n.nodeValue=w;}
 }
}
function sticky75(){
 try{
  const m=document.getElementById('modal');if(!m||!m.open||window.innerWidth>700)return;
  const main=m.querySelector('.main273.stick273');if(!main)return;
  if(main.getBoundingClientRect().height>window.innerHeight*.3)main.classList.remove('stick273');
 }catch(e){}
}
if(B27575.yoScreen269)yoScreen269=function(root,...rest){
 const out=B27575.yoScreen269.call(this,root,...rest);
 try{screen75(root||document.body);if(root&&root.id==='modal'&&typeof requestAnimationFrame==='function')requestAnimationFrame(sticky75);}catch(e){}
 return out;
};
if(B27575.bzMoney272)bzMoney272=function(...args){const t=B27575.bzMoney272.apply(this,args);return typeof t==='string'?t.replace(/^-(?=\d)/,'−'):t;};
if(B27575.bzHireOption272)bzHireOption272=function(b,...rest){
 const o=B27575.bzHireOption272.call(this,b,...rest);
 try{
  if(o&&o.disabled&&!o.why){
   const staff=enterpriseStaff155(b),wage=enterpriseWage155(b),T=T75();
   o.why=staff.length>=(typeof staffLimit330==='function'?staffLimit330(b):3)/* 330 */?(typeof staffWhy330==='function'?staffWhy330(b):T.hireFull):T.hireCash(bzMoney272(b,wage*(staff.length+1)*2),bzMoney272(b,b.cash));
  }
 }catch(e){}
 return o;
};
// Карточка дела: «Нанять сотрудника» серая — с причиной (команда полная или на счёте дела нет двух зарплат).
if(typeof enterpriseMenu152==='function'){
 const base=enterpriseMenu152;
 enterpriseMenu152=function(...args){
  const b=s?.enterprise152;
  if(!b||b.status!=='active')return base.apply(this,args);
  return patchShow75(()=>base.apply(this,args),opts=>opts.map(o=>{
   if(!o||!o.disabled||o.why||!/^Нанять сотрудника/.test(String(o.label||'')))return o;
   try{const staff=enterpriseStaff155(b),wage=enterpriseWage155(b),T=T75();return {...o,why:staff.length>=(typeof staffLimit330==='function'?staffLimit330(b):3)/* 330 */?(typeof staffWhy330==='function'?staffWhy330(b):T.hireFull):T.hireCash(bzMoney272(b,wage*(staff.length+1)*2),bzMoney272(b,b.cash))};}catch(e){return o;}
  }));
 };
}
if(B27575.petDetails)petDetails=function(id,...rest){
 const p=(s.pets||[]).find(x=>x.id===id);
 return patchShow75(()=>B27575.petDetails.call(this,id,...rest),opts=>opts.map(o=>{
  if(!o||o.why||!o.disabled||!/^Доплатить за уход в этом месяце/.test(String(o.label||'')))return o;
  const q=p?.care39,T=T75();
  const why=!(q&&q.tick===s.clock.ticks)?T.topUpNow:q.paid+.01>=q.due?T.topUpPaid:T.topUpMoney;
  return {...o,why};
 }));
};
if(B27575.relationshipLabel255)relationshipLabel255=function(p,...rest){
 const r=B27575.relationshipLabel255.call(this,p,...rest);
 try{if(p?.gender==='f'){const T=T75();if(r==='Тайный партнёр')return T.secretF;return T.relRole[r]||r;}}catch(e){}
 return r;
};
if(B27575.chooseAidBill42)chooseAidBill42=function(...args){
 return patchShow75(()=>B27575.chooseAidBill42.apply(this,args),opts=>opts.map(o=>o&&typeof o.label==='string'&&typeof creditorText2734==='function'?{...o,label:creditorText2734(o.label)}:o));
};

// ---------- Район дома у родителей ----------
// Живёте у близкого: его дом — в районе вашего адреса (у арендованного/своего дома близкого — по объявлению).
if(B27575.normalizeHome288)normalizeHome288=function(...args){
 const out=B27575.normalizeHome288.apply(this,args);
 try{
  const h=s?.housing;
  if(h&&['parents','host'].includes(h.mode)&&h.occupant&&typeof areaOk288==='function'&&areaOk288(h.area,h.city)){
   const P=living(h.occupant),home=P?.home59,l=home?.listing;
   if(l&&!home.asset&&l.city===h.city&&areaOk288(l.area,h.city)&&l.area!==h.area)l.area=h.area;
  }
 }catch(e){console.error(e);}
 return out;
};
// Переезд к родителям или близкому: район — его дома (а не выбранный наугад).
if(B27575.moveHome)moveHome=function(mode,city,area,propertyId=null,personId=null,...rest){
 try{
  if(['parents','host'].includes(mode)&&personId&&typeof npcArea288==='function'){
   const P=living(personId),own=P?.home59?.asset;
   if(P&&!own&&P.home59?.listing?.city===city&&typeof areaOk288==='function'&&areaOk288(P.home59.listing.area,city))area=P.home59.listing.area;
   else if(P&&own){const a=npcArea288(P,city);if(a)area=a;}
  }
 }catch(e){console.error(e);}
 return B27575.moveHome.call(this,mode,city,area,propertyId,personId,...rest);
};

// ---------- Карточка человека не пишет (romance63) ----------
// relationshipProgress63 переносил старые свидания в romance18 при первом показе карточки. Теперь перенос — при
// открытии жизни и в месяце; в отрисовке и окне — тот же результат без записи.
let bridge75=false;
function bridgeAll75(){
 if(!s||!Array.isArray(s.people)||!B27575.relationshipProgress63)return;
 bridge75=true;
 try{for(const p of s.people)if(p&&p.alive&&!p.relationshipBridge63&&typeof relationshipRoles63!=='undefined'&&relationshipRoles63.includes(p.role)&&s.age>=18&&p.age>=18)B27575.relationshipProgress63(p);}
 catch(e){console.error(e);}finally{bridge75=false;}
}
if(B27575.relationshipProgress63)relationshipProgress63=function(p,...rest){
 if(bridge75||!p||p.relationshipBridge63)return B27575.relationshipProgress63.call(this,p,...rest);
 const hadB=Object.prototype.hasOwnProperty.call(p,'relationshipBridge63'),keepB=p.relationshipBridge63;
 const had=Object.prototype.hasOwnProperty.call(p,'romance18'),obj=p.romance18,keepR=had?JSON.stringify(obj):null;
 const r=B27575.relationshipProgress63.call(this,p,...rest);
 const view=r?JSON.parse(JSON.stringify(r)):r;
 if(hadB)p.relationshipBridge63=keepB;else delete p.relationshipBridge63;
 if(!had)delete p.romance18;
 else if(JSON.stringify(p.romance18)!==keepR){p.romance18=obj;if(obj&&typeof obj==='object'){const back=JSON.parse(keepR);for(const k of Object.keys(obj))if(!(k in back))delete obj[k];Object.assign(obj,back);}}
 return view;
};

// Перенос свиданий при открытии — после всех починок открытия (и миграции кошельков 308), как в режиме 'ls', где он идёт в
// конце этого файла: тот же порядок полей у людей при открытии через базу и через прежнее хранилище (verify304 1б).
if(B27575.loadCharacter)loadCharacter=function(...args){
 const before=typeof s!=='undefined'?s:null;
 const out=B27575.loadCharacter.apply(this,args);
 try{if(typeof s!=='undefined'&&s&&s!==before&&!s.dead){const n=JSON.stringify((s.people||[]).map(p=>p.relationshipBridge63||0));bridgeAll75();if(JSON.stringify((s.people||[]).map(p=>p.relationshipBridge63||0))!==n)save();}}catch(e){console.error(e);}
 return out;
};
// ---------- Импорт своей копии после обновления ----------
// Та же жизнь на том же месяце, с тем же числом записей, людей и деньгами — «уже есть», даже если открытие новой
// сборкой дописало служебные поля.
if(B27575.plan27574)plan27574=function(file,...rest){
 const plan=B27575.plan27574.call(this,file,...rest);
 try{
  for(const x of plan||[]){
   if(!x||!x.match||!['older','newer','open'].includes(x.status))continue;
   const a=x.life,b=x.match.life;
   if(+a?.clock?.ticks===+b?.clock?.ticks&&(a.log||[]).length===(b.log||[]).length&&(a.people||[]).length===(b.people||[]).length&&Math.round(+a.cash)===Math.round(+b.cash)&&a.dead===b.dead){x.status='same';x.alt=false;delete x.id;x.bytes=0;}
  }
 }catch(e){console.error(e);}
 return plan;
};

// ---------- Месяц и год ----------
if(B27575.autonomousMonth)autonomousMonth=function(...args){
 const out=B27575.autonomousMonth.apply(this,args);
 try{notices75();bridgeAll75();}catch(e){console.error(e);}
 return out;
};
// Вдова или вдовец — в тот же год, а не месяц спустя (смерть в rollYear, widowsSoc270 — в конце месяца).
if(B27575.rollYear)rollYear=function(...args){
 const out=B27575.rollYear.apply(this,args);
 try{if(s&&!s.dead&&typeof widowsSoc270==='function')widowsSoc270();}catch(e){console.error(e);}
 return out;
};

// ---------- Отзывы 313 и репутация 262 ----------
// Отзывы двигали репутацию сильнее заказов (+3% × (3 − r)/2 за восторг) — рост вдвое. Теперь сдвиг по той же кривой
// 262 и не сильнее одного хорошего заказа; разгромно — как провал, но мягче.
if(B27575.settle313)settle313=function(w,p,...rest){
 let R=null,before=null;
 try{const plan=(p||w)?.rev313,I=typeof info313==='function'?info313(w,p):null;if(I&&typeof reputation262==='function'){R=reputation262(I.track);before=R.value;}}catch(e){R=null;}
 const out=B27575.settle313.call(this,w,p,...rest);
 try{
  const plan=(p||w)?.rev313;
  if(R&&plan&&Number.isFinite(before)&&R.value!==before){
   const G=C75().rep313||{},up=R.value>before;
   R.value=up?Math.min(3,before+(G.up??.004)*(3-before)/2):Math.max(.8,before-(G.down??.012));
   plan.repShift=+(R.value-before).toFixed(4);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Своё дело 312: мягче первый год там, где фирмы закрываются редко ----------
if(typeof rampFactor312==='function'){
 const base=rampFactor312;
 rampFactor312=function(b,...rest){
  const f=base.call(this,b,...rest);
  try{
   const S=C75().rampSoft,row=typeof biz312Country!=='undefined'?biz312Country[b?.country]:null;
   const age=s.clock.ticks-(b.opened159??s.clock.ticks);
   if(!S||!row||!(age<12)||!(row.s1>S.soft||Number.isFinite(S.g?.[b.country])))return f;
   const r=Math.min(1,.35+.65*age/12),g=Number.isFinite(S.g?.[b.country])?S.g[b.country]:Math.max(S.floor,1-(row.s1-S.soft)*S.k);
   const r2=Math.min(1,1-(1-r*f)*g);
   return r2/r;
  }catch(e){return f;}
 };
}

// Режим 'ls' (прежнее хранилище): жизнь открыта saves.js раньше этого файла — дубли id и перенос свиданий здесь.
try{if(typeof s!=='undefined'&&s&&s.clock&&Array.isArray(s.people)){if(dedupe27575())save();bridgeAll75();}}catch(e){console.error(e);}
// Удар 312: там, где фирмы закрываются чаще всего (eg, ma, id), удар не чаще pMax и при k = 5 — закрывалось меньше цели;
// предел шанса удара — свой у страны (sv27575Cfg.pMax312).
if(typeof shockChance312==='function'){
 const base=shockChance312;
 shockChance312=function(b,...rest){
  const pm=C75().pMax312?.[b?.country];
  if(!(pm>0)||typeof biz312Cfg==='undefined')return base.call(this,b,...rest);
  const keep=biz312Cfg.pMax;biz312Cfg.pMax=pm;
  try{return base.call(this,b,...rest);}finally{biz312Cfg.pMax=keep;}
 };
}

// ---------- Передержка (pets38): кто просит и какое животное ----------
// Просьба приходила и от мужа, с которым героиня живёт, а животное было выдуманным (shelterRoll38). Теперь просят только те,
// кто живёт отдельно и сам держит питомца (s.pets с его owner/keeper не у вас дома, питомцы родни estates58); животное в
// просьбе — его настоящий питомец (кличка, вид, порода, возраст, пол, характер). Нет такого человека — просьбы нет.
function livesWith75(p){
 if(!p||!s)return false;
 const h=s.housing||{};
 if(['parents','host'].includes(h.mode)&&h.occupant===p.id)return true;
 if(p.role==='Партнер'&&(p.cohabit||p.married&&p.country===s.country&&(!p.city18||p.city18===residenceCity())))return true;
 /* homeWith303/300 считают «с вами» любого человека в городе, пока вы у родителей, — спрашиваем только о родителях */
 try{const par=typeof parents17==='function'?parents17():[];if((['Мать','Отец'].includes(p.role)||par.includes(p))&&typeof homeWith303==='function'&&homeWith303(p))return true;}catch(e){}
 return false;
}
function ownPets75(p){
 const out=[];if(!p)return out;
 for(const x of s.pets||[]){const h=x?.household183;if(x?.alive&&h&&(h.owner===p.id||h.keeper===p.id)&&h.keeper!=='player'&&!(typeof petAtHome183==='function'&&petAtHome183(x)))out.push(x);}
 try{for(const a of estates58().pets||[])if(a&&a.owner===p.id&&a.status==='owned'&&a.pet&&a.pet.alive!==false&&!out.includes(a.pet))out.push(a.pet);}catch(e){}
 return out.filter(x=>typeof petKinds!=='undefined'&&petKinds[x.kind]);
}
sv27575.livesWith=livesWith75;sv27575.ownPets=ownPets75;
function sitOk75(p){return !!(p&&p.alive&&p.age>=18&&p.country===s.country&&!livesWith75(p)&&ownPets75(p).length);}
if(typeof makeSittingOffer38==='function'){
 const base=makeSittingOffer38;
 makeSittingOffer38=function(owner,kind,duration,...rest){
  if(!s||s.dead||s.age<18)return null;
  if(!sitOk75(owner)){
   const list=s.people.filter(p=>['Друг','Партнер','Брат','Сестра'].includes(p.role)&&(p.inner?.trust||0)>=55&&sitOk75(p));
   if(!list.length)return null;
   owner=list[Math.floor(h75('sit|'+s.clock.ticks)*list.length)%list.length];
  }
  const L=ownPets75(owner),pet=L[Math.floor(h75('sitpet|'+owner.id+'|'+s.clock.ticks)*L.length)%L.length];
  const head=s.log[0];
  const q=calm27575('sit|'+owner.id+'|'+s.clock.ticks,()=>base.call(this,owner,pet.kind,duration,...rest));
  if(q){
   const fake=q.pet?.name;
   q.pet={kind:pet.kind,name:pet.name,sex38:pet.sex38||'f',breed38:pet.breed38||null,breed:pet.breed||null,art38:pet.art38||q.pet?.art38,source38:pet.source38||'shelter',months:pet.months,trait:pet.trait};
   q.petRef75=pet.id;
   if(s.log[0]&&s.log[0]!==head&&s.log[0].petOffer38===q.id&&fake)s.log[0].text=String(s.log[0].text).replace(fake,pet.name);
  }
  return q;
 };
}
const sitWords75={cat:['кошка','кот'],dog:['собака','пёс'],rabbit:['крольчиха','кролик']};
function sitKind75(pet){const w=sitWords75[pet?.kind];return w?(pet.sex38==='m'?w[1]:w[0]):String(petKinds?.[pet?.kind]?.label||'питомец').toLowerCase();}
function sitAge75(pet){const m=Math.max(0,Math.floor(+pet?.months||0));if(!m)return '';return m<12?m+' мес.':(typeof years==='function'?years(Math.floor(m/12)):Math.floor(m/12)+' г.');}
function sitShort75(pet){const a=sitAge75(pet);return pet.name+' ('+sitKind75(pet)+(a?', '+a:'')+')';}
function sitTrait75(pet){const t=Array.isArray(pet?.trait)?pet.trait[1]||pet.trait[0]:pet?.trait;return t?String(t).replace(/\.$/,''):'';}
function sitRows75(q){
 const p=q.pet,rows=[];
 rows.push({label:'Кто',value:sitKind75(p)+(sitAge75(p)?', '+sitAge75(p):'')});
 try{const b=typeof petLabel38==='function'?petLabel38(p):'';if(b)rows.push({label:'Порода',value:b});}catch(e){}
 const tr=sitTrait75(p);if(tr)rows.push({label:'Характер',value:tr});
 rows.push({label:'Уход',value:(petKinds[p.kind]?.hours||0)+' ч/нед. · корм и уход — '+money(q.care)+'/мес., платит владелец'});
 return rows;
}
// Карточка чужого питомца — только чтение, «Назад» — к просьбе.
function sitPetCard75(id){
 const q=petState38().sitting.find(x=>x.id===id);if(!q)return;
 const p=q.pet,owner=living(q.owner);
 const text=[sitShort75(p)+(owner?'. Хозя'+(owner.gender==='f'?'йка':'ин')+' — '+owner.name:'')+'.',...sitRows75(q).map(r=>r.label+': '+r.value+'.')].join('\n');
 petShow38(p.name,text,[{label:'Назад к просьбе',fn:()=>sittingDetails38(id)}],null);
 try{petInsert38(petArtHTML38(p,true));}catch(e){}
}
sv27575.sitPetCard=sitPetCard75;
if(typeof sittingDetails38==='function'){
 const base=sittingDetails38;
 sittingDetails38=function(id,...args){
  const q=typeof petState38==='function'?petState38().sitting.find(x=>x.id===id):null;
  if(!q||!s||s.dead)return base.call(this,id,...args);
  const old=show;
  show=function(title,text,opts,...rest){
   show=old;
   try{
    if(typeof nextCard273!=='undefined'&&nextCard273&&typeof nextCard273.build==='function'){
     const b0=nextCard273.build;
     nextCard273={...nextCard273,build:(...a)=>{const r=b0(...a)||{};r.rows=[...sitRows75(q),...(r.rows||[])];return r;}};
    }else text=String(text||'')+'\n'+sitRows75(q).map(r=>r.label+': '+r.value).join('\n');
    opts=[...(opts||[]),{label:'Карточка · '+q.pet.name,hint:'кто это и какой уход нужен',fn:()=>sitPetCard75(id)}];
   }catch(e){console.error(e);}
   return old.call(this,title,text,opts,...rest);
  };
  try{return base.call(this,id,...args);}finally{show=old;}
 };
}
