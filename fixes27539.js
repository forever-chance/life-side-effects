'use strict';
// 275.39 «Уличное животное — забрать к себе» (после gate277b.js, thoughts2771.js и prefs2772.js, перед bootstrap61.js).
// Окно «На улице замечено животное» (pet-family79.js: streetDecision79) давало «Сообщить местной службе» и «Пройти
// мимо»; ответ службы лежал только в «Животные дома». Теперь:
//  1. Между прежними кнопками — «Забрать к себе, пока ищут хозяина»: животное сразу ваше (тот же путь, что у «Забрать
//     домой» — placePet79, обустройство списывается там же), служба проверяет чип месяц (z.find.taken27539). Хозяин
//     нашёлся (q.owner) — питомец уходит тем же путём, что «Передать в приют» (убирается из s.pets, дела ухода и план
//     ухода в поездках), деньги не возвращаются; не нашёлся — остаётся без второго окна. Недоступно (petReason38:
//     возраст, жильё, время, деньги, пять мест) — серая кнопка с причиной.
//  2. «Хозяина не нашли» (не забранное) — пунктом «Ожидают ответа» вида street79, открывает прежнее окно streetHome79
//     (срок прежний — q.until, 4 мес.); класс пункта и «Хозяин нашёлся» — в director277-data.js.
//  3. В окне — одна живая фраза, если недавно (2 года) умер или вернулся к хозяину питомец того же вида либо висит
//     мысль 277.1 о питомце; «Забрать к себе» снимает такую мысль и её повтор о тех же питомцах.
// Выбор фразы — h2752 (зерно жизни), случайные числа игры в этом файле не тратятся (placePet79 тратит свои — как у
// «Забрать домой»). Тесты — verify27539_street.js (BASE=1 — без файла).

const streetBase27539={petFamilyMonth79,streetDecision79,decisionItems24,decisionRecord24,decisionActive24,openDecision24,
 topic270:typeof topic270==='function'?topic270:null};
const streetText27539={
 take:'Забрать к себе, пока ищут хозяина',
 // Похожа — «кошку» и «собаку» в тексте окна женского рода. {N} — кличка в именительном падеже.
 like:['Чем-то похожа на питомца, которого вы потеряли, — {N}.','Вы сразу вспомнили: {N}.','Невольно вспоминается {N}.'],
 want:['Вы давно думали о новом питомце.','Дом без питомца давно кажется слишком тихим.','Вы давно скучаете по тому, кто встречал бы вас у двери.'],
 start:{title:'Поиск хозяев',text:'{N} пока живёт у вас. Служба проверит чип и объявления.'},
 found:{title:'Хозяин нашёлся',text:'{N} вернул{ся|ась} домой. В доме стало тише.'},
 stay:{title:'Хозяин не нашёлся',text:'Чипа нет, объявлений о пропаже тоже. {N} остаётся у вас.'},
 noticeTitle:'Животное из вашего района',
 noticeNote:'Хозяина не нашли · ждёт нового дома',
 closed:'Это предложение уже не актуально.'
};

function h27539(key){return typeof h2752==='function'?h2752('27539|'+key):.5;}
function pick27539(list,key){return list[Math.floor(h27539(key)*list.length)%list.length];}
function fill27539(text,pet){
 return String(text).replace('{N}',pet?.name||'').replace(/\{([^|}]*)\|([^}]*)\}/g,(m,a,b)=>pet?.sex38==='f'?b:a);
}
function tick27539(){return s?.clock?.ticks??0;}

// ---------- Фраза о прошлом питомце или мысль ----------
// Умерший питомец того же вида за последние 24 месяца или вернувшийся к хозяину (его кличка), иначе — мысль 277.1 о
// питомце (src 'pet'), иначе ничего.
function pastPet27539(kind){
 const t=tick27539();let best=null;
 for(const p of s.pets||[]){
  if(!p||p.kind!==kind||p.alive)continue;
  const at=Number.isFinite(p.died2771)&&p.died2771>=0?p.died2771:null;
  if(at!=null&&t-at<=24&&(!best||at>best.at))best={p,at};
 }
 try{
  for(const p of (typeof finance39==='function'?finance39().rehomed:null)||[]){
   const r=p?.rehomed39;
   if(!p||p.kind!==kind||!r?.owner27539||!Number.isFinite(r.tick)||t-r.tick>24)continue;
   if(!best||r.tick>best.at)best={p,at:r.tick};
  }
 }catch(e){}
 return best?.p||null;
}
function petThought27539(){
 try{
  const cur=typeof current2771==='function'?current2771():null;
  return cur&&cur.src==='pet'?cur:null;
 }catch(e){return null;}
}
function streetPhrase27539(q){
 const T=streetText27539,key=String(q.findId||q.id||'')+'|'+q.kind;
 const p=pastPet27539(q.kind);
 if(p)return fill27539(pick27539(T.like,'like|'+key+'|'+p.id),p);
 if(petThought27539())return pick27539(T.want,'want|'+key);
 return '';
}
// «Забрать к себе»: мысль о питомце снимается (и о тех же умерших не вернётся), как после ответа по кнопке.
function clearPetThought27539(kind){
 const st=s?.thoughts2771;
 if(!st)return;
 const cur=petThought27539(),t=tick27539();
 if(cur){st.cur=null;st.st.gone=(st.st.gone||0)+1;}
 st.own??={};
 for(const p of s.pets||[])if(p&&!p.alive&&p.kind===kind)st.own['pet:'+p.id]=t+120;
}

// ---------- Окно ----------
function strayPet27539(find){return (s.pets||[]).find(p=>p.command38==='placement79:'+find.id)||null;}
streetDecision79=function(q){
 if(!q||q.type!=='street79')return streetBase27539.streetDecision79.call(this,q);
 const z=petFamily79(),cat=q.kind==='cat',name=cat?'кошку':'собаку';
 const price=petKinds[q.kind].adopt,cost=c().cost*price,why=petReason38(q.kind,cost);
 const answer=check=>()=>{
  if(s.pending[0]!==q)return;
  s.pending.shift();
  if(check){
   z.find={...q,id:q.findId,due:s.clock.ticks+1,status:'checking'};
   log('Поиск хозяев','Местная служба проверит чип и объявления.','Животные');
  }
  if(s.pending.length)resolvePending();
 };
 const take=()=>{
  if(s.pending[0]!==q)return;
  const find={...q,id:q.findId,due:s.clock.ticks+1,status:'checking',taken27539:true};
  if(!placePet79(find,'street',price)){streetDecision79(q);return;}
  s.pending.shift();
  z.find=find;
  const pet=strayPet27539(find);
  if(pet)find.petId27539=pet.id;
  clearPetThought27539(q.kind);
  log(streetText27539.start.title,fill27539(streetText27539.start.text,pet),'Животные');
  if(s.pending.length)resolvePending();
 };
 const phrase=streetPhrase27539(q);
 petShow38('На улице замечено животное','Во дворе вы заметили '+name+' без видимого хозяина.'+(phrase?' '+phrase:''),[
  {label:'Сообщить местной службе',fn:answer(true)},
  {label:streetText27539.take,disabled:!!why,hint:why||('Обустройство — '+money(cost)),fn:take},
  {label:'Пройти мимо',fn:answer(false)}
 ],null);
 petInsert38(petArtHTML38(q,true));
};

// ---------- Месяц: ответ службы по забранному животному ----------
function sendBack27539(pet){
 const i=(s.pets||[]).indexOf(pet);
 if(i<0)return false;
 s.pets.splice(i,1);
 pet.rehomed39={tick:s.clock.ticks,year:s.year,country:s.country,owner27539:true};
 try{const f=finance39();f.rehomed??=[];f.rehomed.push(pet);}catch(e){}
 // Дела ухода и показы с этим питомцем, место в планах поездок и память выбора ухода.
 s.clock.tasks=(s.clock.tasks||[]).filter(t=>!(t&&t.petId===pet.id&&(t.kind==='petCare38'||!['completed','cancelled'].includes(t.state))));
 try{
  for(const t of travel52().trips){
   const j=t.journey57;
   if(j&&Array.isArray(j.pets)&&!['completed','interrupted','cancelled','declined'].includes(t.status))j.pets=j.pets.filter(x=>x?.pet!==pet.id);
  }
 }catch(e){}
 try{if(s.trips272?.pets)delete s.trips272.pets[pet.id];}catch(e){}
 return true;
}
function takenResult27539(z,q){
 const T=streetText27539,pet=(s.pets||[]).find(p=>p.id===q.petId27539);
 if(!pet||!pet.alive){q.status='placed';return;} // питомца уже нет (смерть — своим окном прощания)
 // Не дома (поездка, передержка) — ответ службы подождёт до возвращения.
 if(pet.away57||pet.tripCare57?.status==='active'||typeof petAtHome183==='function'&&!petAtHome183(pet)){q.due=s.clock.ticks+1;return;}
 if(q.owner){
  const text=fill27539(T.found.text,pet);
  if(sendBack27539(pet)){
   q.status='returned';
   log(T.found.title,text,'Животные');
  }
 }else{
  q.status='placed';
  log(T.stay.title,fill27539(T.stay.text,pet),'Животные');
 }
}
petFamilyMonth79=function(...args){
 try{
  const z=s&&!s.dead&&s.age>=18?s.petFamily79:null,q=z?.find;
  if(q&&q.taken27539&&q.status==='checking'&&s.clock.ticks>=q.due)takenResult27539(z,q);
 }catch(e){window.__err27539=String(e&&e.stack||e);console.error(e);}
 return streetBase27539.petFamilyMonth79.apply(this,args);
};

// ---------- «Ожидают ответа»: хозяина не нашли ----------
function openFind27539(id){
 const q=s?.petFamily79?.find;
 if(!s||s.dead||s.age<18||!q||q.status!=='available'||q.taken27539||q.country!==s.country||q.city!==residenceCity()||!(s.clock.ticks<q.until))return null;
 return id==null||q.id===id?q:null;
}
decisionItems24=function(...args){
 const list=streetBase27539.decisionItems24.apply(this,args);
 try{
  const q=openFind27539();
  if(!Array.isArray(list)||!q)return list;
  const ref={kind:'street79',id:q.id};
  if(typeof snoozed270==='function'&&snoozed270(ref,q))return list;
  const item={ref,q,title:streetText27539.noticeTitle,note:streetText27539.noticeNote,expires:q.until};
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),item,...list.slice(i)]:[...list,item];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){return ref?.kind==='street79'?openFind27539(ref.id):streetBase27539.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='street79'?!!openFind27539(ref.id):streetBase27539.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){
 if(kind!=='street79')return streetBase27539.openDecision24.call(this,kind,id,...a);
 const q=openFind27539(id);
 if(!q)return toast(streetText27539.closed);
 return streetHome79(q);
};
// «×» — тема, а не id: животное не возвращается в панель три месяца (но не позже срока ответа службы).
if(streetBase27539.topic270)topic270=function(ref,q,...a){return ref?.kind==='street79'?'street79':streetBase27539.topic270.call(this,ref,q,...a);};
