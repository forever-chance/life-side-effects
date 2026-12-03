'use strict';
/* Сборка 291 «Питомцы и семья» (просьба владелицы 92 с дополнениями 02.12; числа и тексты — pets291-data.js, окна
   очереди открывает pets291-win.js — он стоит перед gate277b.js, чтобы шлюз решал, когда окно придёт). Подключается
   последним перед bootstrap61.js. Случайные числа игры не тратятся: решения — по зерну жизни (h2752), новое животное
   создаётся под своим зерном (calm291).
   1. Ребёнок приносит животное (petBring291): котёнок с улицы, щенок, крольчонок из помёта — чаще, когда просить уже
      нельзя (petCapReason46) или просили и получили отказ. Окно: оставить / оставить · ухаживаешь сам / вернуть, где
      взяли / пристроить знакомым / пока ищем хозяина (275.39: z.find.taken27539). Зеркально: герой-подросток приносит
      животное родителям (petTeen291, ответ — по их предпочтениям и чертам), родитель приносит сам (petParent291).
   2. Отношение партнёра, с которым вы живёте, к виду (petView291: prefs2772 pets + черты, исход по зерну): обожает —
      уход берёт на себя, промолчит — пополам, не поможет / поругаетесь / запретит — уход на вас; «запретит» — серая
      кнопка с причиной и «Завести всё равно» (ссора). Часы ухода героя — petHours (доля heroShare291).
   3. Уход как условие: «ухаживаешь сам» — часы в неделе ребёнка (childWeek27526, поле pet291), у вас 0; проверка раз
      в квартал по зерну, возрасту, чертам и усталости; перестал — пункт «Ожидают ответа» (pet291). «Оценки не ниже N до
      конца четверти» — уговор с проверкой (s.pets291.promises, окно petPromise291).
   4. Съезд от родителей: окно «Питомцы и съезд» перед rentHouse41 / enterDorm68 / moveHome('own'|'host'); остальные
      пути — по умолчанию (свой — с вами, семейный — у родителей, в общежитие — без питомцев) в leaveHome. Оставленный
      переходит к родителю (estates58().pets — питомец близкого), из ваших питомцев, часов и расходов уходит.
   5. Свои и общие: household183.owner — 'player' | id человека | 'shared' (with291 — партнёр); keeper — у кого живёт.
      Заведённый вместе с партнёром (обожает или промолчит) — общий; по просьбе ребёнка — его. Партнёр, который
      переезжает к вам, привозит своих (estates58 или по зерну у любителя животных); при расставании своё уходит с
      владельцем, общее — окно «Кто забирает «Кличка»» (petSplit291).
   Старые сохранения: владелец = прежний keeper, ничего задним числом (сожительство, начатое до 291, животных не
   привозит). Тест — tools/verify291_pets.js (BASE=1 — без файлов). */

const pets291B={petHours,completePet38,childRequestMenu55,childWeek27526,weekLine27526,petYes27526,autonomousMonth,
 petAcquireMenu38,petDetails,leaveHome,rentHouse41,enterDorm68,moveHome,requestPet38,advanceMonth,petsHome46,
 decisionItems24,decisionRecord24,decisionActive24,openDecision24,streetDecision79,
 topic270:typeof topic270==='function'?topic270:null,
 openEstate58:typeof openEstate58==='function'?openEstate58:null};

// 275.47: питомцы — своя причина напряжения партнёра (реплика в разговоре о расставании — pets291T.why).
try{
 if(typeof order27547!=='undefined'&&Array.isArray(order27547)&&!order27547.includes('pets'))order27547.splice(Math.max(0,order27547.indexOf('home')),0,'pets');
 if(typeof partnerWhy27547==='object'&&partnerWhy27547&&!partnerWhy27547.pets)partnerWhy27547.pets=pets291T.why;
}catch(e){console.error(e);}

let pets291Busy=0,pets291InMonth=0,leaveDraft291=null,leaveChoice291=null;

// ---------- общее ----------
function h291(k){return typeof h2752==='function'?h2752('291|'+k):.5;}
function tick291(){return s?.clock?.ticks??0;}
function on291(){try{return typeof traitsOn2772==='function'?traitsOn2772():false;}catch(e){return false;}}
function has291(p,id){try{return typeof has2772==='function'&&has2772(p,id);}catch(e){return false;}}
function fmtH291(x){return String(Math.round(x*10)/10).replace('.',',');}
function forms291(kind){const T=pets291T,ya=T.youngAcc[kind]||'';return {X:T.kindAcc[kind],G:T.kindGen[kind],Y:T.kindPl[kind],Y1:T.young[kind],YA:ya,YAc:ya.charAt(0).toUpperCase()+ya.slice(1),kind:T.kindNom[kind]};}
const keys291=['YAc','YA','Y1','age','kind','C','N','P','K','F','R','X','G','Y','h','g','n','m','a','b','f'];
function fill291(text,o={},gender){
 let t=String(text??'');
 for(const k of keys291)if(o[k]!=null)t=t.split('{'+k+'}').join(String(o[k]));
 t=t.replace(/\{([^|{}]*)\|([^{}]*)\}/g,(m,a,b)=>gender==='f'?b:a);
 return t.charAt(0).toUpperCase()+t.slice(1);
}
function pickT291(list,key){return Array.isArray(list)?list[Math.floor(h291(key)*list.length)%list.length]:list;}
function mood291(d){if(d&&s)s.mood=clamp((s.mood??50)+d);}
function freq291(){try{return typeof freq277==='function'?freq277('pets291'):1;}catch(e){return 1;}}
function st291(){
 if(!s)return null;
 if(!s.pets291){const P=cohabPartner291();s.pets291={v:1,cohab:P?.id||null,bring:{},teen:-100,parent:-100,promises:[],last:-1,moved:{}};}
 const st=s.pets291;st.bring??={};st.promises??=[];st.moved??={};
 return st;
}
// Детёныш под своим зерном: случайные числа игры не тратятся, повтор даёт то же.
function calm291(key,fn){
 const keep=Math.random;let a=Math.floor(h291('rng|'+key)*4294967296)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function force291(fn){return typeof forceRun276==='function'?forceRun276(fn):fn();}
function petAt291(p){return !!p&&p.alive!==false&&(typeof petAtHome183!=='function'||petAtHome183(p));}
function parentWord291(p){return p?.role==='Отец'?'Папа':'Мама';}
function ownerOf291(p){return p?.household183?.owner??'player';}

// ---------- 2. Партнёр и вид животного ----------
function cohabPartner291(){
 if(!s||typeof currentPartner!=='function')return null;
 const P=currentPartner();
 return P&&P.alive&&P.cohabit&&(typeof childLocal55!=='function'||childLocal55(P))?P:null;
}
// love — уход берёт на себя; silent — промолчит, пополам; nohelp — не станет помогать; quarrel — поругаетесь;
// forbid — напрочь запретит. С «Характер · только подписи» предпочтений нет: промолчит.
function petView291(P,kind){
 if(!P)return null;
 if(!on291())return 'silent';
 let pr='indiff';
 try{pr=prefs2772(P)?.pets||'indiff';}catch(e){}
 if(pr==='all'||pr===kind)return 'love';
 const V=pets291N.view;let shift=0;
 if(V.calm.some(t=>has291(P,t)))shift-=V.shift;
 if(V.hot.some(t=>has291(P,t)))shift+=V.shift;
 if(V.help.some(t=>has291(P,t)))shift-=V.shift;
 if(V.lazy.some(t=>has291(P,t)))shift+=V.shift;
 const r=h291('view|'+P.id+'|'+kind)+shift;
 if(pr==='none')return r<V.none[0]?'nohelp':r<V.none[1]?'quarrel':'forbid';
 return r<V.other?'silent':'nohelp';
}
function viewText291(P,kind){const v=petView291(P,kind);return v?fill291(pets291T.view[v],{N:P.name,...forms291(kind)},P.gender):'';}
// Доля часов ухода, которая лежит на герое, для нового животного этого вида.
function shareFor291(kind,self=false){
 if(self)return 0;
 const P=cohabPartner291();if(!P)return 1;
 return pets291N.share[petView291(P,kind)]??1;
}
// Ребёнок, который сам ухаживает за питомцем (уговор жив).
function careChild291(pet){
 const c=pet?.care291;if(!c||c.status!=='ok')return null;
 const k=living(c.child);
 return k&&k.age<18&&ownChild53(k)&&childLocal55(k)?k:null;
}
function heroShare291(pet){
 if(careChild291(pet))return 0;
 const h=pet.household183||{};
 // Питомец, которого принёс родитель (petParent291), — его забота, пока вы живёте вместе.
 if(pet.parent291&&h.owner===pet.parent291&&living(pet.parent291))return 0;
 const P=cohabPartner291();if(!P)return 1;
 if(h.owner===P.id)return 0;
 return pets291N.share[petView291(P,pet.kind)]??1;
}
petHours=function(...args){
 const base=pets291B.petHours.apply(this,args);
 try{
  if(!s||!Array.isArray(s.pets))return base;
  let cut=0;
  for(const p of s.pets){
   if(!p||!p.alive||!petKinds[p.kind]||p.away57||p.tripCare57?.status==='active'||!petAt291(p))continue;
   const sh=heroShare291(p);
   if(sh<1)cut+=petKinds[p.kind].hours*(1-sh);
  }
  return Math.max(0,base-cut);
 }catch(e){console.error(e);return base;}
};
// Дома 3 животных — считаются и те, что живут с вами у партнёра (его собака).
petsHome46=function(...args){
 const list=pets291B.petsHome46.apply(this,args);
 try{
  const P=cohabPartner291();if(!P||!Array.isArray(list))return list;
  const more=(s.pets||[]).filter(p=>p&&p.alive&&!list.includes(p)&&p.household183?.keeper===P.id&&petAt291(p));
  return more.length?list.concat(more):list;
 }catch(e){return list;}
};
// После решения «завести» при партнёре: поругаетесь — спор; запрещал — ссора.
function partnerReact291(kind){
 const P=cohabPartner291();if(!P)return;
 if(typeof withCause27547==='function')return withCause27547('pets',react291,null,[P,kind]);
 return react291(P,kind);
}
function react291(P,kind){
 const v=petView291(P,kind),T=pets291T,N=pets291N,o={N:P.name,...forms291(kind)};
 if(v==='quarrel'){rel(P,{strain:N.quarrel.strain});remember(P,fill291(T.quarrel.text,o,P.gender));log(T.quarrel.title,fill291(T.quarrel.text,o,P.gender),'Животные');}
 if(v==='forbid'){rel(P,{strain:N.anyway.strain,trust:N.anyway.trust});remember(P,fill291(T.fight.text,o,P.gender));log(T.fight.title,fill291(T.fight.text,o,P.gender),'Животные');}
}
// Подсказка на кнопке «завести» и «запретит»: серая с причиной + «Завести всё равно».
function hoursHint291(kind,self=false){
 const h=petKinds[kind]?.hours||0,T=pets291T,sh=shareFor291(kind,self);
 return fill291(T.hours,{h:fmtH291(h)})+(h?': '+(sh>0?fill291(T.hoursYou,{h:fmtH291(h*sh)}).replace(/^./,x=>x.toLowerCase()) /* 275.53: строчная после двоеточия */:T.hoursNone):'');
}
function partnerOpts291(kind,opts,label,extra=''){
 const P=cohabPartner291();if(!P||!Array.isArray(opts))return opts;
 const i=opts.findIndex(o=>o&&o.label===label);if(i<0)return opts;
 const o=opts[i],v=petView291(P,kind),vt=viewText291(P,kind);
 const hint=[vt,hoursHint291(kind),extra||o.hint].filter(Boolean).join(' · ');
 const out=[...opts];
 if(v==='forbid'){
  out[i]={...o,disabled:true,hint:o.disabled?o.hint:vt};
  /* «Завести всё равно» — в конец: индексы прежних вариантов (окно улицы 275.39 и др.) не сдвигаются */
  if(!o.disabled)out.push({label:pets291T.anyway.label,hint:fill291(pets291T.anyway.hint,{N:P.name}),fn:o.fn});
 }else out[i]={...o,hint};
 return out;
}

// ---------- 5. Владелец ----------
function settleOwner291(pet,t){
 const h=petHousehold183(pet);
 if(h.keeper!=='player')return;
 const st=s.pets291,pr=st?.promises?.find(x=>x.command&&x.command===t?.id);
 const child=living(pet.child55)||(pr&&living(pr.child))||(t?.payload?.child291&&living(t.payload.child291))||null;
 const P=cohabPartner291();
 if(child){
  h.owner=child.id;pet.child55=child.id;
  const q=typeof childhood55==='function'?childhood55().requests.find(x=>x.pet===pet.id&&x.person===child.id):null;
  if(q?.cond291==='self'||pr?.self||t?.payload?.self291)startCare291(pet,child);
  if(pr){pr.status='kept';pr.pet=pet.id;rel(child,pets291N.kid.kept);childNote55(child,pets291T.promise.keptNote);}
 }else if(P&&['love','silent'].includes(petView291(P,pet.kind))){h.owner='shared';h.with291=P.id;}
 else h.owner='player';
}
completePet38=function(t,...args){
 const r=pets291B.completePet38.call(this,t,...args);
 try{if(r&&s){const pet=(s.pets||[]).find(p=>p.command38===t?.id);if(pet&&!pet.owner291){pet.owner291=1;settleOwner291(pet,t);}}}catch(e){console.error(e);}
 return r;
};
function ownerText291(pet){
 const h=pet.household183||{},T=pets291T.owner;
 if(h.owner==='player'||!h.owner)return T.player;
 if(h.owner==='shared'){const X=s.people.find(p=>p.id===h.with291);return X?fill291(T.shared,{N:X.name}):T.sharedOld;}
 const X=s.people.find(p=>p.id===h.owner);if(!X)return T.player;
 if(ownChild53(X)&&X.age<18)return fill291(T.child,{C:X.name,R:String(typeof kinLabel2757==='function'?kinLabel2757(X):X.role).toLowerCase()});
 return fill291(T.person,{N:X.name});
}
petDetails=function(id,...args){
 const pet=(s?.pets||[]).find(p=>p.id===id&&p.alive);
 if(!pet)return pets291B.petDetails.call(this,id,...args);
 const old=show;
 show=function(title,text,opts,...rest){
  try{
   if(typeof text==='string'&&/Владелец: /.test(text)){
    text=text.replace(/Владелец: [^.]*\./,'Владелец: '+ownerText291(pet)+'.');
    const k=careChild291(pet);
    if(k)text+=' Ухаживает: '+k.name+'.';
   }
  }catch(e){console.error(e);}
  return old.call(this,title,text,opts,...rest);
 };
 try{return pets291B.petDetails.call(this,id,...args);}finally{show=old;}
};

// Карточка питомца (pet-cards189): «Владелец» — чей (общий, ребёнка), «Ухаживает» — ребёнок по уговору.
if(typeof petProfile189==='function'){
 const profileBase291=petProfile189;
 petProfile189=function(p,...args){
  let html=profileBase291.call(this,p,...args);
  try{
   if(p&&p.alive&&p.household183&&typeof html==='string'){
    const k=careChild291(p);
    html=html.replace(/(<dt>Владелец<\/dt><dd>)[^<]*(<\/dd><\/div>)/,(m,a,b)=>a+esc(fill291(ownerText291(p)))+b+(k?'<div><dt>Ухаживает</dt><dd>'+esc(k.name)+'</dd></div>':''));
   }
  }catch(e){console.error(e);}
  return html;
 };
}

// ---------- Новое животное ----------
// Детёныш, которого не покупают (подросток, родитель, партнёр): объект как у completePet38, без списаний.
function makePet291(o){
 return calm291('pet|'+o.key,()=>{
  if(typeof ensurePets38==='function')ensurePets38();
  const d=petKinds[o.kind],sex38=o.sex38||(h291('sex|'+o.key)<.5?'f':'m');
  const name=o.name||(typeof suggestPetName182==='function'?suggestPetName182(o.kind,sex38):pick(d.names));
  const p={id:id16('pet'),command38:'pets291:'+o.key,kind:o.kind,name,sex38,breed38:null,breed:null,
   art38:o.art38||petArtFor38(o.kind,null,o.key),source38:o.source||'street',months:o.months??12,withYou:0,
   trait:pick(d.traits),bond:25,alive:true,life:rnd(...d.life),lastCare:-1,notes:[...(o.notes||[])]};
  if(typeof petTrait189==='function'){p.trait=petTrait189(p)?.[1]||p.trait;if(typeof petWeight189==='function')petWeight189(p);}
  p.household183={owner:o.owner,keeper:o.keeper,payer:o.payer,country:s.country,city:residenceCity()};
  p.owner291=1;
  s.pets.push(p);
  return p;
 });
}
// Детёныш, которого оставляет взрослый герой: completePet38 (обустройство списывается, запись «Дома появился новый
// жилец»), под своим зерном и без проверки часов (часы — окном «Неделя не сходится» до этого).
function adoptNow291(key,payload){
 const id='pets291:'+key;
 const name=calm291('name|'+key,()=>typeof suggestPetName182==='function'?suggestPetName182(payload.kind,payload.sex38):pick(petKinds[payload.kind].names));
 const ok=calm291('adopt|'+key,()=>force291(()=>completePet38({id,country:s.country,payload:{id:'pets291-offer:'+key,name,...payload}})));
 return ok?(s.pets||[]).find(p=>p.command38===id)||null:null;
}
// Животное уходит к человеку (питомец близкого: estates58), как при передаче близкому — без броска.
function cleanPet291(pet){
 s.clock.tasks=(s.clock.tasks||[]).filter(t=>!(t&&t.petId===pet.id&&(t.kind==='petCare38'||!['completed','cancelled'].includes(t.state))));
 try{for(const t of travel52().trips){const j=t.journey57;if(j&&Array.isArray(j.pets)&&!['completed','interrupted','cancelled','declined'].includes(t.status))j.pets=j.pets.filter(x=>x?.pet!==pet.id);}}catch(e){}
 try{if(s.trips272?.pets)delete s.trips272.pets[pet.id];}catch(e){}
}
function giveTo291(pet,person,note){
 const i=(s.pets||[]).indexOf(pet);if(i<0||!person)return false;
 s.pets.splice(i,1);cleanPet291(pet);
 pet.household183={...(pet.household183||{}),owner:person.id,keeper:person.id,payer:person.id,country:person.country,city:(typeof personCity62==='function'&&personCity62(person))||residenceCity()};
 delete pet.care291;
 if(note)pet.notes=[...(pet.notes||[]),note];
 const z=estates58(),old=z.pets.find(a=>a.pet===pet||a.pet?.id===pet.id);
 if(old){old.owner=person.id;old.status='owned';old.pet=pet;}
 else z.pets.push({id:id16('family-pet'),owner:person.id,pet,status:'owned'});
 return true;
}

// ---------- 1. Ребёнок приносит животное ----------
function refusedPet291(c){
 const t=tick291(),N=pets291N.bring;
 try{return childhood55().requests.some(q=>q.person===c.id&&q.kind==='pet'&&(q.choice==='forbid'||q.status==='expired'||q.promise291==='failed')&&t-(q.answered??q.expires??q.created)<=N.refusedWithin);}catch(e){return false;}
}
function bringKind291(c){
 try{if(typeof petAskKind46==='function')return petAskKind46(c);}catch(e){}
 return ['cat','dog','rabbit'][Math.floor(h291('kind|'+c.id)*3)%3];
}
function lovesPets291(p){if(!on291())return false;try{const pr=prefs2772(p)?.pets;return pr==='all'||['dog','cat','rabbit'].includes(pr)||has291(p,'trait-47');}catch(e){return false;}}
function bringMonth291(st){
 const N=pets291N.bring,t=tick291();
 if(s.age<18||s.pending.some(q=>q.type==='petBring291'))return;
 /* свой список детей (не ownChildren55: тот заводит родне bio27 и тратит случайные числа) */
 for(const c of (s.people||[]).filter(p=>p&&p.alive&&p.age<18&&ownChild53(p))){
  if(c.age<N.minAge||c.age>N.maxAge||!childLocal55(c)||c.child55?.illness?.status==='active')continue;
  if(t-(st.bring[c.id]??-999)<N.gap)continue;
  const kind=bringKind291(c),refused=refusedPet291(c);
  let cap=null;try{cap=typeof petCapReason46==='function'?petCapReason46(kind):null;}catch(e){}
  let p=N.base*freq291();
  if(refused)p*=N.refused;
  if(cap)p*=N.cap;
  if(lovesPets291(c))p*=N.loves;
  if(!(h291('bring|'+c.id+'|'+t)<p))continue;
  st.bring[c.id]=t;
  const key=c.id+'|'+t,src=kind==='rabbit'?'litter':kind==='dog'&&h291('src|'+key)<.4?'litter':'street';
  s.pending.push({type:'petBring291',personId:c.id,kind,src,key,sex38:h291('sex|'+key)<.5?'f':'m',art38:petArtFor38(kind,null,'b291|'+key),refused:!!refused,cap:!!cap,t});
  return;
 }
}
function bringValid291(q){const c=living(q.personId);return !!c&&c.age<18&&ownChild53(c)&&childLocal55(c)&&s.age>=18&&!s.dead&&!!petKinds[q.kind];}
function done291(q){if(s.pending[0]===q)s.pending.shift();save();render();if(s.pending.length)resolvePending();}
// Окно устарело (ребёнок вырос, питомца нет…): убрать; очередь пуста и окна нет — время идёт, как после выбора.
function skip291(q){
 if(s.pending[0]===q)s.pending.shift();
 save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function bringMenu291(q){
 const c=living(q.personId),T=pets291T.bring,N=pets291N,kind=q.kind,F=forms291(kind),o={C:c.name,...F},g=c.gender;
 const h=petKinds[kind].hours,cost=c0291(kind),P=cohabPartner291();
 const lines=[fill291(pickT291(T.text[q.src]?.[kind]||T.text.street.cat,'bt|'+q.key),o,g)];
 if(q.refused)lines.push(fill291(T.refused,o,g));else if(q.cap)lines.push(fill291(T.cap,o,g));
 let why='';try{why=petReason38(kind,cost)||'';}catch(e){}
 const selfWhy=selfWhy291(c,kind);
 const keepHint=[P?viewText291(P,kind):'',hoursHint291(kind),'обустройство '+money(cost)].filter(Boolean).join(' · ');
 let opts=[
  {label:T.keep,disabled:!!why,hint:why||keepHint,fn:()=>bringKeep291(q,'keep')},
  {label:fill291(T.keepSelf,{},g) /* 275.53: {сам|сама} по полу ребёнка */,disabled:!!(why||selfWhy),hint:why||selfWhy||fill291(pets291T.self.hint,{h:fmtH291(h)}),fn:()=>bringKeep291(q,'self')},
  {label:T.back,hint:T.backHint,fn:()=>bringBack291(q)},
  {label:T.friends,hint:fill291(T.friendsHint,o),fn:()=>bringFriends291(q)}
 ];
 if(q.src==='street'){
  const busy=['checking','available'].includes(petFamily79().find?.status);
  opts.splice(4,0,{label:T.search,disabled:!!(why||busy),hint:why||(busy?T.searchBusy:T.searchHint),fn:()=>bringKeep291(q,'search')});
 }
 if(P&&!why&&petView291(P,kind)==='forbid'){
  const vt=viewText291(P,kind);
  opts[0]={...opts[0],disabled:true,hint:vt};
  opts[1]={...opts[1],disabled:true,hint:vt};
  opts.splice(1,0,{label:pets291T.anyway.label,hint:fill291(pets291T.anyway.hint,{N:P.name}),fn:()=>bringKeep291(q,'keep')});
  if(q.src==='street'){const i=opts.findIndex(x=>x.label===T.search);if(i>=0)opts[i]={...opts[i],disabled:true,hint:vt};}
 }
 petShow38(fill291(T.title[q.src]?.[kind]||T.title.street.cat,o,g),lines.join('\n'),opts,null);
 petInsert38(petArtHTML38(q,true));
}
function c0291(kind){return c().cost*(petKinds[kind]?.adopt||0);}
function selfWhy291(c,kind){
 const min=pets291N.selfAge[kind]??10,h=petKinds[kind]?.hours||0;
 if(c.age<min)return fill291(pets291T.self.age,{age:min});
 try{const w=childWeek27526(c,{pet291:h});if(w.slack<0){const w0=childWeek27526(c);return fill291(pets291T.self.week,{h:fmtH291(h),f:fmtH291(Math.max(0,w0.slack))});}}catch(e){}
 return '';
}
function bringKeep291(q,mode){
 if(s.pending[0]!==q||!bringValid291(q))return done291(q);
 const c=living(q.personId),kind=q.kind,h=petKinds[kind].hours,self=mode==='self';
 const heroH=h*shareFor291(kind,self);
 const go=()=>{
  if(s.pending[0]!==q)return false;
  const pet=adoptNow291(q.key,{kind,sex38:q.sex38,art38:q.art38,source38:q.src==='street'?'street':'litter',price:petKinds[kind].adopt,months:pets291N.months[kind],child291:c.id,self291:self});
  if(!pet){bringMenu291(q);return false;}
  const T=pets291T.bring,o={C:c.name,K:pet.name,...forms291(kind)};
  pet.bring291={child:c.id,src:q.src,tick:tick291()};
  partnerReact291(kind);
  rel(c,pets291N.kid[mode==='search'?'search':'keep']);
  if(self)rel(c,pets291N.kid.self);
  if(mode==='search'){
   const z=petFamily79(),fid='b291-'+q.key;
   z.find={type:'street79',findId:fid,id:fid,kind,art38:q.art38,country:s.country,city:residenceCity(),owner:h291('owner|'+q.key)<.35,
    due:tick291()+1,status:'checking',taken27539:true,petId27539:pet.id};
   log(streetText27539.start.title,fill27539(streetText27539.start.text,pet),'Животные');
   childNote55(c,fill291(T.searchNote,o,c.gender));
  }else childNote55(c,fill291(T.keepNote,o,c.gender));
  if(self)childNote55(c,fill291(pets291T.self.note,{},c.gender));
  done291(q);return true;
 };
 if(heroH>0&&typeof gate276==='function'&&!gate276({label:'Питомец · '+petKinds[kind].label,hours:heroH,area:'family',go,back:()=>bringMenu291(q)}))return false;
 return force291(go);
}
function bringBack291(q){
 if(s.pending[0]!==q)return;
 const c=living(q.personId);
 if(c){
  const T=pets291T.bring,o={C:c.name,...forms291(q.kind)};
  rel(c,pets291N.kid.back);
  childNote55(c,fill291(T.backNote,o,c.gender));
  log(fill291(T.backTitle,o,c.gender),fill291(T.backText[q.src]||T.backText.street,o,c.gender),'Дети');
 }
 done291(q);
}
function friendFor291(key){
 const out=(s.people||[]).filter(p=>p&&p.alive&&p.age>=18&&!ownChild53(p)&&p.role!=='Партнер'&&childLocal55(p)&&
  ['Друг','Знакомый','Коллега','Мать','Отец','Брат','Сестра'].includes(p.role)&&(typeof archived27527!=='function'||!archived27527(p)));
 if(!out.length)return null;
 return out[Math.floor(h291('friend|'+key)*out.length)%out.length];
}
function bringFriends291(q){
 if(s.pending[0]!==q)return;
 const c=living(q.personId);
 if(c){
  const T=pets291T.bring,F=friendFor291(q.key),o={C:c.name,...forms291(q.kind)};
  rel(c,pets291N.kid.friends);
  let text;
  if(F){const r=String(typeof kinLabel2757==='function'?kinLabel2757(F):F.role).toLowerCase();text=fill291(T.friendsText,{...o,F:F.name,R:(F.gender==='f'?'ваша ':'ваш ')+r},F.gender);}
  else text=fill291(T.friendsNone,o,c.gender);
  childNote55(c,fill291(T.friendsNote,o,c.gender));
  log(fill291(T.friendsTitle,o,c.gender),text,'Дети');
 }
 done291(q);
}

// ---------- 1. Подросток приносит родителям ----------
function heroKind291(){
 try{if(on291()){const pr=prefs2772(s)?.pets;if(['dog','cat','rabbit'].includes(pr))return pr;}}catch(e){}
 return ['cat','dog','rabbit'][Math.floor(h291('heroKind|'+(s.visualSeed33||''))*3)%3];
}
function heroRefused291(){
 const t=tick291();
 try{const r=childhood67().requests;return ['cat','dog','rabbit'].some(k=>r[k]?.status==='declined'&&t-r[k].tick<=pets291N.bring.refusedWithin);}catch(e){return false;}
}
// Родитель, с которым вы живёте (s.housing.occupant), иначе — родители в вашем городе (ребёнку жильё не записывают).
function homeParents291(){
 const list=typeof parents17==='function'?parents17().filter(p=>p.age>=18&&childLocal55(p)):[];
 const o=list.find(p=>p.id===s?.housing?.occupant);
 return o?[o]:list;
}
function teenMonth291(st){
 const N=pets291N.teen,t=tick291();
 if(s.age<N.minAge||s.age>N.maxAge||s.housing?.mode!=='parents'||!homeParents291().length)return;
 if(t-st.teen<N.gap||s.pending.some(q=>q.type==='petTeen291'))return;
 const kind=heroKind291(),refused=heroRefused291();
 let cap=null;try{cap=typeof petCapReason46==='function'?petCapReason46(kind):null;}catch(e){}
 let p=N.base*freq291();
 if(refused)p*=N.refused;
 if(cap)p*=N.cap;
 if(!(h291('teen|'+t)<p))return;
 st.teen=t;
 const key='teen|'+t;
 s.pending.push({type:'petTeen291',kind,key,sex38:h291('sex|'+key)<.5?'f':'m',art38:petArtFor38(kind,null,'t291|'+key),src:kind==='rabbit'?'litter':'street',refused:!!refused,cap:!!cap,t});
}
function teenValid291(q){return !s.dead&&s.age<18&&s.housing?.mode==='parents'&&homeParents291().length>0&&!!petKinds[q.kind];}
function teenMenu291(q){
 const T=pets291T.teen,F=forms291(q.kind),lines=[T.text[q.kind]];
 if(q.refused)lines.push(T.refused);else if(q.cap)lines.push(T.cap);
 petShow38(T.title[q.kind],lines.join('\n'),[
  {label:T.bring,hint:T.bringHint,fn:()=>teenBring291(q)},
  {label:T.leave[q.kind]||T.leave.cat,fn:()=>{if(s.pending[0]!==q)return;mood291(-1);done291(q);}}
 ],null);
 petInsert38(petArtHTML38(q,true));
}
// Ответ родителей: предпочтение к животным и черты родителя, полный дом — «нет».
function teenAnswer291(q,parent){
 let cap=null;try{cap=typeof petCapReason46==='function'?petCapReason46(q.kind):null;}catch(e){}
 if(cap||typeof petSlots38==='function'&&petSlots38()>=5)return 'noCap';
 let p=.45;
 if(on291()){
  let pr='indiff';try{pr=prefs2772(parent)?.pets||'indiff';}catch(e){}
  if(pr==='all'||pr===q.kind)p+=.35;else if(pr==='none')p-=.35;
  for(const t of ['trait-43','trait-41','trait-23','trait-47'])if(has291(parent,t))p+=.1;
  for(const t of ['trait-19','trait-40','trait-06'])if(has291(parent,t))p-=.1;
 }
 if(q.refused)p-=.15;
 const r=h291('teenYes|'+q.key);
 return r<p?(r<p*.6?'yes':'grumble'):'no';
}
function teenBring291(q){
 if(s.pending[0]!==q)return;
 if(!teenValid291(q))return done291(q);
 s.pending.shift();
 const T=pets291T.teen,list=homeParents291(),parent=list[Math.floor(h291('teenP|'+q.key)*list.length)%list.length];
 const ans=teenAnswer291(q,parent),o={P:parentWord291(parent),...forms291(q.kind)},g=s.gender;
 const next=()=>{save();render();if(s.pending.length)resolvePending();};
 if(ans==='yes'||ans==='grumble'){
  const pet=makePet291({key:q.key,kind:q.kind,sex38:q.sex38,art38:q.art38,months:pets291N.months[q.kind],source:q.src,
   owner:'player',keeper:parent.id,payer:parent.id,notes:['Вы принесли домой, родители разрешили оставить.']});
  pet.familyGift67=true;pet.bring291={hero:1,tick:tick291()};
  mood291(ans==='yes'?6:4);
  if(ans==='grumble')rel(parent,{strain:1});
  log(fill291(pets291T.newTitle,{K:pet.name}),fill291(T.keptText,{...o,K:pet.name},g),'Животные',true);
  show(T.homeTitle,fill291(T[ans],o,parent.gender),[{label:T.thanks,fn:next}]);
  return;
 }
 const say=fill291(ans==='noCap'?T.noCap:T.no,o,g);
 show(T.homeTitle,say,[
  {label:T.backBtn,fn:()=>{mood291(-6);log(T.backTitle,fill291(T.backText,o,g),'Детство');next();}},
  {label:T.friendsBtn,fn:()=>{mood291(-3);log(T.backTitle,fill291(T.friendsText,o,g),'Детство');next();}}
 ]);
}

// ---------- 1. Родитель приносит сам ----------
function parentMonth291(st){
 const N=pets291N.parent,t=tick291();
 if(s.age<6||s.housing?.mode!=='parents'||t-st.parent<N.gap||s.pending.some(q=>q.type==='petParent291'))return;
 const home=(s.pets||[]).filter(p=>p&&p.alive&&petAt291(p));
 if(home.length>N.maxHome||typeof petSlots38==='function'&&petSlots38()>=5)return;
 const list=homeParents291().filter(p=>p.age>=25&&(on291()?lovesPets291(p):h291('pl|'+p.id)<.3));
 if(!list.length)return;
 if(!(h291('parent|'+t)<N.base*freq291()))return;
 st.parent=t;
 const parent=list[Math.floor(h291('parentP|'+t)*list.length)%list.length];
 let kind='cat';
 try{const pr=on291()?prefs2772(parent)?.pets:null;kind=['dog','cat','rabbit'].includes(pr)?pr:['cat','dog','rabbit'][Math.floor(h291('pk|'+t)*3)%3];}catch(e){}
 const key='parent|'+parent.id+'|'+t;
 const pet=makePet291({key,kind,months:pets291N.months[kind],source:'street',owner:parent.id,keeper:parent.id,payer:parent.id,notes:[(parent.gender==='f'?'Принесла':'Принёс')+' домой '+parentWord291(parent).toLowerCase()+'.']});
 pet.parent291=parent.id;
 const o={P:parentWord291(parent),K:pet.name,...forms291(kind)};
 log(fill291(pets291T.newTitle,o),fill291(pets291T.parent.record,o,parent.gender),'Животные',true);
 s.pending.push({type:'petParent291',personId:parent.id,petId:pet.id,kind,t});
}
function parentMenu291(q){
 const parent=living(q.personId),pet=(s.pets||[]).find(p=>p.id===q.petId&&p.alive);
 if(!parent||!pet||s.dead)return skip291(q);
 const T=pets291T.parent,o={P:parentWord291(parent),K:pet.name,...forms291(pet.kind)},g=parent.gender;
 const fav=(()=>{try{const pr=prefs2772(s)?.pets;return pr==='all'||pr===pet.kind?1:pr==='none'?-1:0;}catch(e){return 0;}})();
 petShow38(fill291(T.title,o,g),fill291(T.text[pet.kind]||T.text.cat,o,g),[
  {label:T.glad,fn:()=>{if(s.pending[0]!==q)return;mood291(fav>0?4:fav<0?0:2);rel(parent,{affection:1});done291(q);}},
  {label:T.quiet,fn:()=>{if(s.pending[0]!==q)return;done291(q);}},
  {label:T.against,hint:fill291(T.againstHint,o,g),fn:()=>{if(s.pending[0]!==q)return;rel(parent,{strain:2});mood291(-1);done291(q);}}
 ],null);
 petInsert38(petArtHTML38(pet,true));
}

// ---------- 2. Окна «завести»: просьба ребёнка, приют, улица ----------
petAcquireMenu38=function(q,...args){
 if(!q||q.status!=='available'||!cohabPartner291())return pets291B.petAcquireMenu38.call(this,q,...args);
 const old=show;let done=false;
 show=function(title,text,opts,...rest){
  if(!done&&Array.isArray(opts)){done=true;opts=partnerOpts291(q.kind,opts,'Подготовить переезд домой');}
  return old.call(this,title,text,opts,...rest);
 };
 try{return pets291B.petAcquireMenu38.call(this,q,...args);}finally{show=old;}
};
requestPet38=function(kind,...args){
 if(!s||pets291Busy||!petKinds[kind])return pets291B.requestPet38.call(this,kind,...args);
 const h=petKinds[kind].hours||0,share=shareFor291(kind);
 if(share>=1){
  const ok=pets291B.requestPet38.call(this,kind,...args);
  if(ok)partnerReact291(kind);
  return ok;
 }
 const run=()=>{const ok=force291(()=>pets291B.requestPet38.call(this,kind,...args));if(ok)partnerReact291(kind);return ok;};
 const heroH=h*share;
 if(heroH>0&&typeof gate276==='function'&&!gate276({label:'Питомец · '+petKinds[kind].label,hours:heroH,area:'family',go:run}))return false;
 return run();
};
// Просьба ребёнка о питомце: часы с учётом партнёра и «ухаживаешь сам».
petYes27526=function(id){
 const q=typeof kidRequest27526==='function'?kidRequest27526(id):null;if(!q)return false;
 const k=q.petKind,h=petKinds[k]?.hours||0,self=q.cond291==='self',heroH=h*shareFor291(k,self);
 const run=()=>force291(()=>respondChild55(id,'support'));
 if(heroH>0&&typeof gate276==='function'&&!gate276({label:'Питомец · '+(petKinds[k]?.label||k),hours:heroH,area:'family',go:()=>respondChild55(id,'support'),back:()=>childRequestMenu55(id)}))return false;
 return run();
};
childRequestMenu55=function(id,...args){
 const q=typeof childhood55==='function'?childhood55().requests.find(x=>x.id===id):null;
 if(!(q?.kind==='pet'&&childRequestActive55(q)&&petKinds[q.petKind]))return pets291B.childRequestMenu55.call(this,id,...args);
 const old=show;let done=false;
 show=function(title,text,opts,...rest){
  if(!done&&title===q.title&&Array.isArray(opts)){done=true;try{opts=kidPetOpts291(q,opts);}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...rest);
 };
 try{return pets291B.childRequestMenu55.call(this,id,...args);}finally{show=old;}
};
function kidPetOpts291(q,opts){
 const c=living(q.person),k=q.petKind,h=petKinds[k].hours,i=opts.findIndex(o=>o?.label==='Разрешить и организовать');
 if(!c||i<0)return opts;
 const o=opts[i],P=cohabPartner291(),forbid=P&&petView291(P,k)==='forbid',vt=P?viewText291(P,k):'';
 const cost='обустройство '+money(c0291(k));
 const out=[...opts];
 out[i]={...o,hint:o.disabled?o.hint:[vt,hoursHint291(k),cost].filter(Boolean).join(' · '),
  fn:()=>{delete q.cond291;return petYes27526(q.id);}};
 const add=[];
 if(forbid&&!o.disabled){out[i]={...out[i],disabled:true,hint:vt};add.push({label:pets291T.anyway.label,hint:fill291(pets291T.anyway.hint,{N:P.name}),fn:()=>{delete q.cond291;return petYes27526(q.id);}});}
 const sw=selfWhy291(c,k);
 add.push({label:fill291(pets291T.self.label,{},c.gender) /* 275.53 */,disabled:!!(o.disabled||forbid||sw),hint:o.disabled?o.hint:forbid?vt:sw||fill291(pets291T.self.hint,{h:fmtH291(h)})+' · '+cost,
  fn:()=>{q.cond291='self';const ok=petYes27526(q.id);if(!ok&&q.status==='offered')delete q.cond291;return ok;}});
 if(c.age>=6&&c.school&&Number.isFinite(c.school.grades)){
  const n=promiseMin291(c),due=tick291()+pets291N.promise.months;
  add.push({label:fill291(pets291T.promise.label,{n}),hint:fill291(pets291T.promise.hint,{g:Math.round(c.school.grades),n,m:monthNom291(due),...forms291(k)}),fn:()=>promise291(q.id)});
 }
 out.splice(i+1,0,...add);
 return out;
}
function monthNom291(t){try{return typeof month273==='function'?month273(t,{}):String(dateLabel86(t)).toLowerCase();}catch(e){return '';}}
function monthGen291(t){try{return typeof month273==='function'?month273(t,monthOf273):String(dateLabel86(t)).toLowerCase();}catch(e){return '';}}
// Улица (275.39): «Забрать к себе» — с отношением партнёра.
streetDecision79=function(q,...args){
 if(!q||q.type!=='street79'||!cohabPartner291()||typeof streetText27539!=='object')return pets291B.streetDecision79.call(this,q,...args);
 const old=show;let done=false;
 show=function(title,text,opts,...rest){
  if(!done&&Array.isArray(opts)){
   done=true;
   const i=opts.findIndex(o=>o?.label===streetText27539.take);
   if(i>=0){const fn=opts[i].fn;opts=[...opts];opts[i]={...opts[i],fn:()=>{const n=(s.pets||[]).length;fn();if((s.pets||[]).length>n)partnerReact291(q.kind);}};}
   opts=partnerOpts291(q.kind,opts,streetText27539.take);
  }
  return old.call(this,title,text,opts,...rest);
 };
 try{return pets291B.streetDecision79.call(this,q,...args);}finally{show=old;}
};

// ---------- 3. Уход как условие ----------
function startCare291(pet,child){pet.care291={child:child.id,since:tick291(),check:tick291()+pets291N.check,status:'ok',checks:0,insist:0};}
function kidPetHours291(child,extra=0){
 let h=extra||0;
 for(const p of s?.pets||[])if(p&&p.alive&&p.care291?.status==='ok'&&p.care291.child===child.id&&petKinds[p.kind]&&!p.away57&&petAt291(p))h+=petKinds[p.kind].hours;
 return h;
}
childWeek27526=function(p,opt={},...rest){
 const w=pets291B.childWeek27526.call(this,p,opt,...rest);
 try{
  const ph=kidPetHours291(p,Number.isFinite(opt?.pet291)?opt.pet291:0);
  if(!(ph>0)||!w)return w;
  const W=week27526,fixed=w.sleep+w.lessons+w.road+w.homework+w.life+ph,free=W.total-fixed-w.clubs,avail=W.total-fixed-w.restBase;
  const tgt=kidTarget27526(w.clubs,avail),n=w.list.length,eq=n?Math.min(100,tgt+(2*n-1)*(1-W.pull)/W.pull):0;
  const f=opt?.now?w.fatigue:Math.max(w.fatigue,eq),tired=Math.max(0,Math.round((f-W.tiredFrom)/W.tiredStep)),r=w.restBase+tired;
  return {...w,pet291:ph,free,eq,f,tired,rest:r,slack:free-r,base:free-w.restBase,target:free-w.restBase<0?100:tgt};
 }catch(e){console.error(e);return w;}
};
weekLine27526=function(p,w,...rest){
 const line=pets291B.weekLine27526.call(this,p,w,...rest);
 return w?.pet291>0?String(line).replace('Неделя ребёнка: ','Неделя ребёнка: уход за питомцем '+fmtH291(w.pet291)+' ч, '):line;
};
function keepChance291(child,pet,c){
 const K=pets291N.keep;let p=K.age[0][1];
 for(const [a,v] of K.age)if(child.age>=a)p=v;
 if(!c.checks)p+=K.first;
 if(pet.kind==='dog')p+=K.dog;if(pet.kind==='rabbit')p+=K.rabbit;
 if(on291())for(const [t,v] of Object.entries(K.traits))if(has291(child,t))p+=v;
 const f=Number.isFinite(child.child55?.fatigue)?child.child55.fatigue:30;
 if(f>K.tiredFrom)p-=(f-K.tiredFrom)/K.tiredDiv;
 p+=K.insist*(c.insist||0);
 return Math.max(K.min,Math.min(K.max,p));
}
function careMonth291(){
 const t=tick291();
 for(const pet of s.pets||[]){
  const c=pet?.care291;if(!c||!pet.alive||c.status==='ended'||c.status==='parent')continue;
  const k=living(c.child);
  if(!k||k.age>=18||!ownChild53(k)||!childLocal55(k)){c.status='ended';c.ended=t;continue;}
  if(c.status==='stopped'){
   if(!Number.isFinite(c.expires))c.expires=c.until;
   if(t>=c.until){c.status='parent';c.expired=t;rel(k,pets291N.kid.expire);childNote55(k,pets291T.stop.expireNote);}
   continue;
  }
  if(c.status!=='ok'||t<c.check||pet.away57||!petAt291(pet))continue;
  const keep=keepChance291(k,pet,c),r=h291('care|'+pet.id+'|'+t);
  c.checks=(c.checks||0)+1;c.last=t;
  if(r<keep){c.check=t+pets291N.check;continue;}
  c.status='stopped';c.stopped=t;c.until=t+pets291N.stopTerm;c.expires=c.until; /* срок на самом объекте — его видит quickDismiss59 */
 }
}
function careOpen291(id){
 const pet=(s?.pets||[]).find(p=>p.id===id&&p.alive),c=pet?.care291;
 if(!pet||c?.status!=='stopped'||!(tick291()<c.until)||s.dead)return null;
 const k=living(c.child);
 return k&&k.age<18&&childLocal55(k)?pet:null;
}
function careItems291(){
 const out=[];
 for(const pet of s?.pets||[]){
  if(!careOpen291(pet.id))continue;
  const c=pet.care291,k=living(c.child);
  out.push({ref:{kind:'pet291',id:pet.id},q:c,title:fill291(pets291T.stop.title,{C:k.name},k.gender),note:fill291(pets291T.stop.note,{K:pet.name}),expires:c.until});
 }
 return out;
}
function careMenu291(id){
 const pet=careOpen291(id);if(!pet)return toast(pets291T.stop.closed);
 const c=pet.care291,k=living(c.child),T=pets291T.stop,o={C:k.name,K:pet.name},g=k.gender,h=petKinds[pet.kind].hours;
 const sh=(()=>{const P=cohabPartner291();if(!P)return 1;if(pet.household183?.owner===P.id)return 0;return pets291N.share[petView291(P,pet.kind)]??1;})();
 show(fill291(T.title,o,g),fill291(T.text[pet.kind]||T.text.cat,o,g)+'\n'+fill291(T.answer,{m:monthGen291(c.until-1)}),[
  {label:T.take,hint:fill291(T.takeHint,{h:fmtH291(h*sh)}),fn:()=>{if(!careOpen291(id))return;
   const go=()=>{if(!careOpen291(id))return false;c.status='parent';c.answered=tick291();childNote55(k,T.takeNote);save();return true;};
   /* 276: новое обязательство по решению игрока — через окно «Неделя не сходится» */
   if(h*sh>0&&typeof gate276==='function'&&!gate276({label:'Питомец · '+pet.name,hours:h*sh,area:'family',go,back:()=>careMenu291(id)}))return;
   go();}},
  {label:T.insist,hint:T.insistHint,fn:()=>{if(!careOpen291(id))return;c.status='ok';c.insist=(c.insist||0)+1;c.check=tick291()+pets291N.check;c.answered=tick291();
   rel(k,pets291N.kid.insist);const a=childState55(k);a.fatigue=Math.min(100,(a.fatigue??30)+pets291N.kid.insistTired);childNote55(k,fill291(T.insistNote,{},k.gender));}},
  {label:T.rehome,hint:T.rehomeHint,fn:()=>{if(!careOpen291(id))return;careRehome291(pet,k);}}
 ]);
 petInsert38(petArtHTML38(pet,true));
}
function careRehome291(pet,k){
 const T=pets291T.stop,o={C:k.name,K:pet.name},F=friendFor291('care|'+pet.id);
 rel(k,pets291N.kid.rehome);childNote55(k,fill291(T.rehomeNote,o,k.gender));
 pet.care291.status='ended';pet.care291.rehomed=tick291();
 if(F)giveTo291(pet,F,'Пристроен'+(pet.sex38==='f'?'а':'')+' знакомым: '+F.name+'.');
 else if(typeof sendBack27539==='function'){sendBack27539(pet);if(pet.rehomed39)delete pet.rehomed39.owner27539;}
 log(fill291(T.rehomeTitle,o,k.gender),fill291(T.rehomeText,o,k.gender),'Дети');
}
decisionItems24=function(...args){
 const list=pets291B.decisionItems24.apply(this,args);
 try{
  const add=careItems291().filter(i=>!(typeof snoozed270==='function'&&snoozed270(i.ref,i.q)));
  if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){return ref?.kind==='pet291'?careOpen291(ref.id)?.care291||null:pets291B.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='pet291'?!!careOpen291(ref.id):pets291B.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){return kind==='pet291'?careMenu291(id):pets291B.openDecision24.call(this,kind,id,...a);};
if(pets291B.topic270)topic270=function(ref,q,...a){return ref?.kind==='pet291'?'pet291:'+ref.id:pets291B.topic270.call(this,ref,q,...a);};

// Уговор «оценки не ниже N до конца четверти».
function promiseMin291(c){const P=pets291N.promise;return Math.max(P.min,Math.min(P.max,Math.round(c.school.grades)+P.plus));}
function promise291(id){
 const q=childhood55().requests.find(x=>x.id===id),c=q&&living(q.person);
 if(!childRequestActive55(q)||!c?.school)return false;
 const st=st291(),n=promiseMin291(c),pr={id:'pr291-'+q.id,child:c.id,kind:q.petKind,min:n,from:Math.round(c.school.grades),since:tick291(),due:tick291()+pets291N.promise.months,status:'active',request:q.id};
 st.promises.push(pr);
 q.status='answered';q.choice='promise';q.answered=tick291();q.promise291=pr.id;
 rel(c,{trust:1});
 childNote55(c,fill291(pets291T.promise.note,{n,...forms291(q.petKind)}));
 save();return true;
}
function promiseMonth291(st){
 const t=tick291();
 for(const pr of st.promises){
  if(!['active','planned'].includes(pr.status))continue;
  const c=living(pr.child);
  if(!c||c.age>=18||!ownChild53(c)||!childLocal55(c)){pr.status='void';continue;}
  if(pr.status==='planned'){
   const pet=(s.pets||[]).find(p=>p.command38===pr.command);
   if(pet){if(pr.status!=='kept'){pr.status='kept';pr.pet=pet.id;}continue;}
   if(!s.clock.tasks.some(x=>x.id===pr.command))promiseBroken291(pr,c);
   continue;
  }
  if(t<pr.due||s.pending.some(q=>q.type==='petPromise291'&&q.promiseId===pr.id))continue;
  const g=pr.passed&&Number.isFinite(pr.g)?pr.g:Math.round(c.school?.grades??0);pr.g=g;pr.status='due';
  s.pending.push({type:'petPromise291',personId:c.id,promiseId:pr.id,ok:!!pr.passed||g>=pr.min,t});
 }
}
function promiseBroken291(pr,c){
 const T=pets291T.promise,o={C:c.name};
 pr.status='broken';pr.broken=tick291();
 rel(c,pets291N.kid.broken);childNote55(c,T.brokenNote);
 log(fill291(T.brokenTitle,o,c.gender),fill291(T.brokenText,o,c.gender),'Дети');
}
function promiseMenu291(q){
 const st=st291(),pr=st.promises.find(x=>x.id===q.promiseId),c=living(q.personId);
 if(!pr||!c||pr.status!=='due'||c.age>=18||!childLocal55(c)){if(pr&&pr.status==='due')pr.status='void';return skip291(q);}
 const T=pets291T.promise,F=forms291(pr.kind),o={C:c.name,g:pr.g,n:pr.min,...F},g=c.gender;
 if(!q.ok){
  return show(fill291(T.failTitle,o,g),fill291(T.failText,o,g),[
   {label:T.refuse,hint:T.refuseHint,fn:()=>{if(s.pending[0]!==q)return;pr.status='failed';rel(c,pets291N.kid.fail);
    const r=childhood55().requests.find(x=>x.id===pr.request);if(r)r.promise291='failed';
    log(fill291(T.failTitle,o,g),fill291(T.failRecord,o,g),'Дети');done291(q);}},
   {label:T.retry,hint:fill291(T.retryHint,{m:monthNom291(tick291()+pets291N.promise.months)}),fn:()=>{if(s.pending[0]!==q)return;
    pr.status='active';pr.due=tick291()+pets291N.promise.months;pr.retry=(pr.retry||0)+1;childNote55(c,fill291(T.retryNote,o,g));done291(q);}}
  ]);
 }
 let why='';try{why=petReason38(pr.kind,c0291(pr.kind))||'';}catch(e){}
 const P=cohabPartner291(),forbid=P&&petView291(P,pr.kind)==='forbid',vt=P?viewText291(P,pr.kind):'',sw=selfWhy291(c,pr.kind);
 const get=self=>()=>promiseGet291(q,pr,c,self);
 const opts=[{label:fill291(T.get,F),disabled:!!(why||forbid),hint:why||(forbid?vt:[vt,hoursHint291(pr.kind),'обустройство '+money(c0291(pr.kind))].filter(Boolean).join(' · ')),fn:get(false)}];
 if(forbid&&!why)opts.push({label:pets291T.anyway.label,hint:fill291(pets291T.anyway.hint,{N:P.name}),fn:get(false)});
 opts.push({label:fill291(pets291T.self.label,{},c.gender) /* 275.53 */,disabled:!!(why||forbid||sw),hint:why||(forbid?vt:sw)||fill291(pets291T.self.hint,{h:fmtH291(petKinds[pr.kind].hours)}),fn:get(true)});
 /* «Завести» серая (деньги, места) — уговор можно отложить: спросим через месяц, оценки уже не проверяются */
 if(why)opts.push({label:T.later,hint:T.laterHint,fn:()=>{if(s.pending[0]!==q)return;pr.status='active';pr.passed=true;pr.due=tick291()+1;pr.later=(pr.later||0)+1;done291(q);}});
 opts.push({label:T.noGet,hint:T.noGetHint,fn:()=>{if(s.pending[0]!==q)return;promiseBroken291(pr,c);done291(q);}});
 show(fill291(T.okTitle,o,g),fill291(T.okText,o,g),opts);
}
function promiseGet291(q,pr,c,self){
 if(s.pending[0]!==q)return false;
 const kind=pr.kind,h=petKinds[kind].hours,heroH=h*shareFor291(kind,self);
 const go=()=>{
  if(s.pending[0]!==q)return false;
  const offer=petOffer38(kind);
  let ok=false;pets291Busy++;
  try{ok=force291(()=>requestPet38(kind,'','random',offer));}finally{pets291Busy--;}
  if(!ok){promiseMenu291(q);return false;}
  partnerReact291(kind);
  const task=s.clock.tasks.filter(x=>x.kind==='queuedAction'&&x.action==='pet'&&x.payload?.id===offer.id).at(-1);
  pr.status='planned';pr.command=task?.id||null;pr.self=!!self;
  if(self)childNote55(c,fill291(pets291T.self.note,{},c.gender));
  done291(q);return true;
 };
 if(heroH>0&&typeof gate276==='function'&&!gate276({label:'Питомец · '+petKinds[kind].label,hours:heroH,area:'family',go,back:()=>promiseMenu291(q)}))return false;
 return force291(go);
}

// ---------- 4. Съезд от родителей ----------
function petsAtParents291(){
 if(!s||s.housing?.mode!=='parents')return [];
 // И те, кого держит родитель, хотя сейчас «не дома» (подросток вырос, а жилец в записи не указан).
 const ids=new Set((typeof parents17==='function'?parents17():[]).filter(p=>childLocal55(p)).map(p=>p.id));
 return (s.pets||[]).filter(p=>p&&p.alive&&!p.away57&&(petAt291(p)||ids.has(p.household183?.keeper)));
}
function parentOfPet291(pet,occupant){
 const h=pet.household183||{},list=homeParents291();
 return list.find(p=>p.id===h.owner)||list.find(p=>p.id===h.keeper)||list.find(p=>p.id===occupant)||list[0]||null;
}
function familyPet291(pet){const h=pet.household183||{};return !!h.owner&&h.owner!=='player'&&h.owner!=='shared'&&homeParents291().some(p=>p.id===h.owner);}
function consent291(pet,parent){
 if(!familyPet291(pet))return true;
 const C=pets291N.consent;let p=C.base+((parent.inner?.trust??50)-50)*C.trust;
 if(on291()){
  try{const pr=prefs2772(parent)?.pets;if(pr==='all'||pr===pet.kind)p+=C.loves;}catch(e){}
  for(const [t,v] of Object.entries(C.traits))if(has291(parent,t))p+=v;
 }
 return h291('consent|'+pet.id+'|'+parent.id)<p;
}
function takeWhy291(pet,home){
 const T=pets291T.leave;
 if(home==='dorm')return T.dorm;
 const parent=parentOfPet291(pet,s.housing?.occupant);
 if(parent&&!consent291(pet,parent))return fill291(T.refuse,{P:parentWord291(parent),K:pet.name});
 return '';
}
function leaveMenu291(home,go){
 const pets=petsAtParents291(),T=pets291T.leave;
 if(!leaveDraft291||leaveDraft291.go!==go)leaveDraft291={home,go,take:new Set(pets.filter(p=>!takeWhy291(p,home)&&!familyPet291(p)).map(p=>p.id))};
 const d=leaveDraft291;
 const opts=pets.map(p=>{
  const why=takeWhy291(p,home),on=d.take.has(p.id)&&!why,parent=parentOfPet291(p,s.housing?.occupant);
  const fam=familyPet291(p)&&parent?' · '+fill291(T.agree,{P:parentWord291(parent)},parent.gender):'';
  return {label:fill291(T.take,{K:p.name}),disabled:!!why,hint:why||(on?T.on:T.off)+fam,fn:()=>{if(on)d.take.delete(p.id);else d.take.add(p.id);leaveMenu291(home,go);}};
 });
 const a=pets.filter(p=>d.take.has(p.id)&&!takeWhy291(p,home)).map(p=>p.name),b=pets.filter(p=>!a.includes(p.name)).map(p=>p.name);
 opts.push({label:T.go,hint:fill291(T.goHint,{a:a.join(', ')||T.nobody,b:b.join(', ')||T.nobody}),fn:()=>{
  leaveChoice291={tick:tick291(),home,take:pets.filter(p=>d.take.has(p.id)&&!takeWhy291(p,home)).map(p=>p.id)};
  leaveDraft291=null;pets291Busy++;
  try{return go();}finally{pets291Busy--;leaveChoice291=null;}
 }});
 show(T.title,T.text,opts);
}
function leaveGate291(home,go){
 if(!s||pets291Busy||pets291InMonth||typeof executingCommand05!=='undefined'&&executingCommand05)return go();
 if(s.housing?.mode!=='parents'||s.age<16||!homeParents291().length||!petsAtParents291().length)return go();
 leaveMenu291(home,go);
 return false;
}
rentHouse41=function(...args){return leaveGate291('rent',()=>pets291B.rentHouse41.apply(this,args));};
enterDorm68=function(...args){return leaveGate291('dorm',()=>pets291B.enterDorm68.apply(this,args));};
moveHome=function(mode,...args){
 if(!['own','host'].includes(mode))return pets291B.moveHome.call(this,mode,...args);
 return leaveGate291(mode,()=>pets291B.moveHome.call(this,mode,...args));
};
// Любой путь из родительского дома: запоминаем, кто жил с вами; решение окна — сразу, без окна — по умолчанию.
leaveHome=function(...args){
 let snap=null;
 try{
  if(s&&s.housing?.mode==='parents'){
   const pets=petsAtParents291();
   if(pets.length)snap={tick:tick291(),ids:pets.map(p=>p.id),occupant:s.housing.occupant||null,
    take:leaveChoice291?leaveChoice291.take:null,home:leaveChoice291?.home||null,
    parents:Object.fromEntries(pets.map(p=>[p.id,parentOfPet291(p,s.housing.occupant)?.id||null]))};
  }
 }catch(e){console.error(e);}
 const out=pets291B.leaveHome.apply(this,args);
 if(snap){const st=st291();st.leave=snap;setTimeout(()=>{try{finishLeave291();}catch(e){console.error(e);}},0);}
 return out;
};
function dormNow291(){try{const d=typeof students68==='function'?students68().dorm:null;return !!d&&d.status==='active'&&d.started===tick291();}catch(e){return false;}}
function finishLeave291(){
 const st=s?.pets291,L=st?.leave;if(!L)return;
 delete st.leave;
 if(s.dead||s.housing?.mode==='parents')return; // переезд всей семьёй или вернулись — съезда не было
 const dorm=L.home==='dorm'||dormNow291();
 for(const id of L.ids){
  const pet=(s.pets||[]).find(p=>p.id===id&&p.alive);if(!pet)continue;
  const h=petHousehold183(pet),parent=living(L.parents?.[id])||null,fam=!!parent&&h.owner===parent.id;
  // Переезд за границу: перевозку питомцев решает свой путь (movePetsMenu183, petMovePlan183) — своего не трогаем,
  // семейный остаётся у родителя.
  const abroad=!!h.country&&h.country!==s.country;
  if(abroad&&h.keeper==='player')continue;
  let take=Array.isArray(L.take)?L.take.includes(id):!fam;
  if(dorm||abroad)take=false;
  if(!parent)take=true;
  if(abroad&&take)continue;
  if(take){
   if(fam)h.owner='player'; // семейный становится вашим; питомец ребёнка и общий — как были
   Object.assign(h,{keeper:'player',payer:'player',country:s.country,city:residenceCity()});
   delete pet.familyGift67;
   continue;
  }
  const T=pets291T.leave,o={K:pet.name,P:parent.name,R:typeof roleGenitive268==='function'?roleGenitive268(parent):'родителей'};
  giveTo291(pet,parent,'Остал'+(pet.sex38==='f'?'ась':'ся')+' у родителей: '+parent.name+'.');
  log(fill291(T.stayTitle,o),fill291(T.stayText,o),'Животные',true);
 }
 save();
}

// ---------- 5. Сожительство и расставание ----------
function moveInMonth291(st){
 const P=cohabPartner291(),id=P?.id||null;
 if(st.cohab===id)return;
 st.cohab=id;
 if(!P||s.age<18||st.moved[P.id]!=null)return;
 st.moved[P.id]=tick291();
 const z=estates58(),theirs=z.pets.filter(a=>a.owner===P.id&&a.status==='owned'&&a.pet?.alive),list=[];
 for(const a of theirs){
  if(typeof petSlots38==='function'&&petSlots38()>=5)break;
  a.status='withPlayer291';
  const pet=a.pet;
  pet.household183={owner:P.id,keeper:P.id,payer:P.id,country:s.country,city:residenceCity()};
  pet.fromPartner291=P.id;pet.owner291=1;
  s.pets.push(pet);list.push(pet);
 }
 if(!theirs.length&&on291()&&(typeof petSlots38!=='function'||petSlots38()<5)){
  let pr='indiff';try{pr=prefs2772(P)?.pets||'indiff';}catch(e){}
  if(['dog','cat','rabbit','all'].includes(pr)&&h291('movein|'+P.id)<pets291N.moveIn.share){
   const kind=pr==='all'?['cat','dog'][Math.floor(h291('mik|'+P.id)*2)%2]:pr;
   const pet=makePet291({key:'movein|'+P.id,kind,months:24+Math.floor(h291('mim|'+P.id)*72),source:'legacy',owner:P.id,keeper:P.id,payer:P.id,notes:['Переезд вместе с '+(P.gender==='f'?'хозяйкой':'хозяином')+'.']});
   pet.fromPartner291=P.id;
   list.push(pet);
  }
 }
 for(const pet of list){
  const o={N:P.name,K:pet.name,kind:pets291T.kindNom[pet.kind]||'питомец'};
  log(fill291(pets291T.newTitle,o),fill291(pets291T.moveIn.text,o,P.gender),'Животные',true);
 }
}
function splitMonth291(){
 const t=tick291();
 for(const pet of [...(s.pets||[])]){
  if(!pet?.alive)continue;
  const h=pet.household183;if(!h)continue;
  if(h.owner==='shared'&&h.with291){
   const X=s.people.find(p=>p.id===h.with291);
   if(!X||!X.alive){h.owner='player';delete h.with291;delete pet.split291;continue;}
   if(X.role==='Партнер'){delete pet.split291;continue;} // снова вместе — окно не нужно
   if(!pet.split291){
    pet.split291=t;
    if(h.keeper==='player')s.pending.push({type:'petSplit291',personId:X.id,petId:pet.id,t});
    else{h.owner=h.keeper===X.id?X.id:'player';delete h.with291;}
    continue;
   }
   // Окно ждёт (в очереди или отложено шлюзом) — ждём, но не дольше 4 месяцев; окна нет (устарело) — остаётся у того,
   // у кого живёт, без «общий — вы и …» навсегда.
   const held=(s.director277?.g?.held||[]).some(x=>x?.q?.type==='petSplit291'&&x.q.petId===pet.id);
   const waiting=held||s.pending.some(q=>q.type==='petSplit291'&&q.petId===pet.id);
   if(!waiting||t-pet.split291>=4){h.owner=h.keeper===X.id?X.id:'player';delete h.with291;}
   continue;
  }
  if(pet.fromPartner291&&h.owner===pet.fromPartner291){
   const X=s.people.find(p=>p.id===h.owner);
   if(!X||!X.alive){Object.assign(h,{owner:'player',keeper:'player',payer:'player'});delete pet.fromPartner291;continue;}
   if(X.role==='Партнер')continue;
   const o={N:X.name,K:pet.name};
   if(giveTo291(pet,X,'Уехал'+(pet.sex38==='f'?'а':'')+' с хозя'+(X.gender==='f'?'йкой':'ином')+': '+X.name+'.'))
    log(fill291(pets291T.split.recTitle,o),fill291(pets291T.split.own,o,X.gender),'Животные',true);
  }
 }
}
function splitValid291(q){
 const X=living(q.personId),pet=(s.pets||[]).find(p=>p.id===q.petId&&p.alive);
 return !!X&&!!pet&&pet.household183?.owner==='shared'&&pet.household183.with291===X.id&&X.role!=='Партнер'&&!s.dead?{X,pet}:null;
}
function splitWants291(X,pet){
 const v=petView291(X,pet.kind);
 if(v==='love')return true;
 if(['quarrel','forbid'].includes(v))return false;
 return h291('want|'+X.id+'|'+pet.id)<pets291N.split.wantOther;
}
function splitMenu291(q){
 const v=splitValid291(q);if(!v)return skip291(q);
 const {X,pet}=v,T=pets291T.split,o={N:X.name,K:pet.name,R:typeof roleGenitive268==='function'?roleGenitive268(X):'бывшего партнёра'},g=X.gender;
 const wants=splitWants291(X,pet),far=X.country!==s.country||!childLocal55(X),cold=(X.inner?.trust??0)<pets291N.split.visitsTrust;
 const text=fill291(T.text,o,g)+' '+fill291(String(wants?T.wants:T.free).split('{ним|ней}').join(g==='f'?'ней':'ним'),o,pet.sex38==='f'?'f':'m');
 petShow38(fill291(T.title,o),text,[
  {label:T.keep,hint:fill291(wants?T.keepWants:T.keepFree,o,g),fn:()=>splitKeep291(q,wants)},
  {label:T.give,hint:fill291(T.giveHint,o,g),fn:()=>splitGive291(q)},
  {label:T.visits,disabled:far||cold,hint:far?fill291(T.far,o,g):cold?fill291(T.cold,o,g):fill291(T.visitsHint,o,g),fn:()=>splitVisits291(q)}
 ],null);
 petInsert38(petArtHTML38(pet,true));
}
function splitKeep291(q,wants){
 const v=splitValid291(q);if(!v||s.pending[0]!==q)return;
 const {X,pet}=v,T=pets291T.split,o={N:X.name,K:pet.name},h=pet.household183;
 let text=fill291(T.yielded,o,X.gender);
 if(wants){
  let p=pets291N.split.yield+(X.inner?.trust??50)*pets291N.split.trust;
  if(on291()){if(pets291N.view.calm.some(t=>has291(X,t)))p+=.2;if(pets291N.view.hot.some(t=>has291(X,t)))p-=.2;}
  if(h291('yield|'+X.id+'|'+pet.id)<p)rel(X,{strain:2});
  else{rel(X,{strain:8,trust:-4});text=fill291(T.fought,o,X.gender);}
 }
 h.owner='player';delete h.with291;
 log(fill291(T.recTitle,o),text,'Животные',true);
 done291(q);
}
function splitGive291(q){
 const v=splitValid291(q);if(!v||s.pending[0]!==q)return;
 const {X,pet}=v,T=pets291T.split,o={N:X.name,K:pet.name,R:typeof roleGenitive268==='function'?roleGenitive268(X):'бывшего партнёра'};
 let fav=false;try{const pr=on291()?prefs2772(s)?.pets:null;fav=pr==='all'||pr===pet.kind;}catch(e){}
 mood291(fav?-6:-3);rel(X,{trust:3});
 giveTo291(pet,X,'Живёт у '+o.R+': '+X.name+'.');
 log(fill291(T.recTitle,o),fill291(T.gave,o,X.gender),'Животные',true);
 done291(q);
}
function splitVisits291(q){
 const v=splitValid291(q);if(!v||s.pending[0]!==q)return;
 const {X,pet}=v,T=pets291T.split,o={N:X.name,K:pet.name};
 pet.visit291=X.id;rel(X,{strain:-1,trust:1});remember(X,'Договорились: '+pet.name+' живёт с вами, видеться можно.');
 log(fill291(T.recTitle,o),fill291(T.visited,o,X.gender),'Животные',true);
 done291(q);
}

// ---------- Смерть героя: наследство питомцев ----------
// openEstate58('player') записывает питомцев в estates58 по владельцу. Общий — тому из пары, кто жив (иначе вашему
// наследству), питомец вашего несовершеннолетнего ребёнка, который живёт с вами, — вашему: так он проходит обычный
// путь наследства (предложение близким, keepDeceasedPets274 при продолжении), а не теряется.
if(pets291B.openEstate58){
 openEstate58=function(id,...args){
  try{
   if(id==='player'&&s&&Array.isArray(s.pets))for(const pet of s.pets){
    if(!pet||!pet.alive||!pet.household183)continue;
    const h=pet.household183;
    if(h.owner==='shared'){const X=living(h.with291);h.owner=X?X.id:'player';delete h.with291;continue;}
    const k=h.owner&&h.owner!=='player'?living(h.owner):null;
    if(k&&k.age<18&&ownChild53(k)&&h.keeper==='player')h.owner='player';
   }
  }catch(e){console.error(e);}
  return pets291B.openEstate58.call(this,id,...args);
 };
}

// ---------- Окна очереди (их открывает pets291-win.js) ----------
function openPet291(q){
 try{
  if(q.type==='petBring291')return bringValid291(q)?bringMenu291(q):skip291(q);
  if(q.type==='petTeen291')return teenValid291(q)?teenMenu291(q):skip291(q);
  if(q.type==='petParent291')return parentMenu291(q);
  if(q.type==='petSplit291')return splitMenu291(q);
  if(q.type==='petPromise291')return promiseMenu291(q);
 }catch(e){console.error(e);window.__err291=String(e?.stack||e);}
 return skip291(q);
}

// ---------- Месяц ----------
function month291(){
 const st=st291(),t=tick291();
 if(!st||st.last===t)return;
 st.last=t;
 if(st.leave)finishLeave291();
 moveInMonth291(st);
 splitMonth291();
 careMonth291();
 promiseMonth291(st);
 bringMonth291(st);
 teenMonth291(st);
 parentMonth291(st);
}
autonomousMonth=function(...args){
 const out=pets291B.autonomousMonth.apply(this,args);
 try{if(s&&!s.dead)month291();}catch(e){console.error(e);window.__err291=String(e?.stack||e);}
 return out;
};
advanceMonth=function(...args){pets291InMonth++;try{return pets291B.advanceMonth.apply(this,args);}finally{pets291InMonth--;}};
