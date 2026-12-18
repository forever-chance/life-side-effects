'use strict';
// Сборка 369.1: хвосты сверки №21.
// 1) Пол питомца и кличка: у нового питомца пол — по кличке, если кличка явно женская или мужская
//    (по спискам кличек стран petNamePools182 и своей таблице для общих списков petKinds); кличку по полу
//    подбирает suggestPetName182 без кличек другого пола. Хранимый пол питомцев не меняется. Math.random —
//    столько же, сколько раньше (выбор клички — тот же один бросок, исправление пола — без бросков).
// 2) «Итоги года»: «Свадьба · Имя» гражданского союза — «заключил(а) гражданский союз», отменённая свадьба —
//    не свадьба (phrase277 читает текст записи года из s.log, в сохранение ничего не пишется).
// 3) «Как стать · Учитель начальных классов» (321): стажировка, которую need305 засчитал (teacherDone369), —
//    пройдена.
// 4) Поездка с ребёнком в месяц лагеря: одна причина вместо двух одинаковых (лагерь 54 и где сейчас 278).
// Отрисовка не пишет, случайные числа игры не тратятся.
const B3691={
 ensurePets38:typeof ensurePets38==='function'?ensurePets38:null,
 suggestPetName182:typeof suggestPetName182==='function'?suggestPetName182:null,
 requestPet38:typeof requestPet38==='function'?requestPet38:null,
 completePet38:typeof completePet38==='function'?completePet38:null,
 chooseNPCPet58:typeof chooseNPCPet58==='function'?chooseNPCPet58:null,
 phrase277:typeof phrase277==='function'?phrase277:null,
 steps321:typeof steps321==='function'?steps321:null,
 travelWhy52:typeof travelWhy52==='function'?travelWhy52:null
};

// ---------- 1. Пол по кличке ----------
// Общие списки petKinds (individual.js) без пола и клички стран из names256 (их кладут в оба пула) —
// здесь род по-русски: от него зависят «прошёлся/прошлась», «появился/появилась». null — кличка годится обоим.
const petNameTable3691={
 f:['Буся','Кнопка','Фрида','Луна','Нора','Ириска','Булка','Плюшка','Клякса','Мрвица','Љубица','Канела','Чиспа','Нувола','Бричола','Фига','Зола','Лулу','Пасока','Пипока','Кахета','Басбуса'],
 m:['Марс','Шафран','Бруно','Арчи','Бублик','Трюфель','Рони','Укроп','Пончик','Мох','Пепел','Ватсон','Шпрот','Шницель','Барс','Айдос','Пушек','Клёцек'],
 any:['Мотя','Плюш','Пиксель','Джой','Тофу']
};
let petSexCache3691=null;
function petSexMap3691(){ // по спискам кличек: только в женских — 'f', только в мужских — 'm'
 if(petSexCache3691)return petSexCache3691;
 const extra=new Set(),f=new Set(),m=new Set();
 try{for(const d of Object.values(typeof extraNames256==='object'?extraNames256:{}))for(const n of d.pets||[])extra.add(n);}catch(e){}
 for(const [k,rows] of Object.entries(typeof petNamePools182==='object'?petNamePools182:{})){
  const sx=k.split(':')[2];for(const [n] of rows||[])if(!extra.has(n))(sx==='f'?f:sx==='m'?m:new Set()).add(n);
 }
 const map=new Map();
 for(const n of f)if(!m.has(n))map.set(n,'f');
 for(const n of m)if(!f.has(n))map.set(n,'m');
 for(const n of petNameTable3691.f)map.set(n,'f');
 for(const n of petNameTable3691.m)map.set(n,'m');
 for(const n of petNameTable3691.any)map.delete(n);
 return petSexCache3691=map;
}
function petNameSex3691(name){return name?petSexMap3691().get(String(name).trim())||null:null;}

if(B3691.suggestPetName182)suggestPetName182=function(kind,sex,country=s.country,extra=[]){
 if(sex!=='f'&&sex!=='m')return B3691.suggestPetName182.call(this,kind,sex,country,extra);
 const other=sex==='f'?'m':'f',fit=([n])=>petNameSex3691(n)!==other;
 // Та же выборка, что у прежней функции (pet-names182.js), без кличек другого пола; бросок один.
 const used=new Set([...s.pets.filter(p=>p.alive).map(p=>p.name),...extra].map(n=>n.toLocaleLowerCase('ru')));
 const pool=(petNamePools182[country+':'+kind+':'+sex]||[]).filter(fit);
 const fallback=(petKinds[kind]?.names||[]).map(name=>[name,1]).filter(fit);
 const fresh=rows=>rows.filter(([name])=>!used.has(name.toLocaleLowerCase('ru')));
 const local=fresh(pool),spare=fresh(fallback);
 const choices=local.length?local:spare.length?spare:pool.length?pool:fallback;
 if(!choices.length)return B3691.suggestPetName182.call(this,kind,sex,country,extra);
 let ticket=Math.random()*choices.reduce((sum,[,weight])=>sum+weight,0);
 return choices.find(([,weight])=>(ticket-=weight)<0)?.[0]||choices[0][0];
};
// Питомец без записанного пола (новый: пол ставит ensurePets38 хешем id) — пол по кличке, если она однозначна.
if(B3691.ensurePets38)ensurePets38=function(...a){
 if(s&&Array.isArray(s.pets))for(const p of s.pets){if(p&&p.sex38==null){const x=petNameSex3691(p.name);if(x)p.sex38=x;}}
 return B3691.ensurePets38.apply(this,a);
};
// Заявка на питомца: пол выбирался без клички (бросок тот же), кличка — ваша или из общего списка. Если у
// предложения пол не был показан, а кличка однозначна — пол по кличке.
if(B3691.requestPet38)requestPet38=function(kind,name='',sex='random',offer=null,...a){
 const before=new Set((s.clock?.tasks||[]).map(t=>t.id));
 const r=B3691.requestPet38.call(this,kind,name,sex,offer,...a);
 if(r&&!['f','m'].includes(sex)){
  const t=(s.clock?.tasks||[]).find(t=>!before.has(t.id)&&t.action==='pet'&&t.payload);
  const q=t&&(offer||Object.values(petState38().offers||{}).find(x=>x.id===t.payload.id));
  if(t&&!(q&&q.sex38)){const x=petNameSex3691(t.payload.name);if(x)t.payload.sex38=x;}
 }
 return r;
};
// Питомец по команде без пола (adoptPet engine05): пол бросался после клички — исправляем, бросок тот же.
if(B3691.completePet38)completePet38=function(t,...a){
 const had=!!t?.payload?.sex38;
 const r=B3691.completePet38.call(this,t,...a);
 if(r&&!had){const p=s.pets.find(p=>p.command38===t.id);const x=p&&petNameSex3691(p.name);if(x&&p.sex38!==x)p.sex38=x;}
 return r;
};
if(B3691.chooseNPCPet58)chooseNPCPet58=function(...a){
 const pet=B3691.chooseNPCPet58.apply(this,a);
 if(pet&&typeof pet==='object'){const x=petNameSex3691(pet.name);if(x)pet.sex38=x;}
 return pet;
};

// ---------- 2. «Итоги года»: свадьба, союз, отмена ----------
function weddingText3691(r){ // текст записи года из «Истории» — та же запись, что в списке года
 const L=(s.log||[]).filter(e=>e&&e.title===r.t&&(e.age===s.age-1||e.age===s.age));
 if(!L.length)return null;
 if(L.some(e=>/поженились/.test(e.text||'')))return 'wed';
 if(L.some(e=>/гражданский союз/.test(e.text||'')))return 'union';
 if(L.some(e=>/^Свадьбы не будет/.test(e.text||'')))return 'off';
 return null;
}
if(B3691.phrase277)phrase277=function(r,...a){
 const ph=B3691.phrase277.call(this,r,...a);
 const m=ph&&/^Свадьба · (.+)$/.exec(r?.t||'');
 if(!m)return ph;
 const k=weddingText3691(r);
 if(k==='off')return null;
 if(k==='union'){
  const p=ph.who?s.people.find(x=>x.id===ph.who):null,g=p?.gender||r.x;
  return {...ph,text:m[1]+' '+(g==='f'?'заключила':'заключил')+' гражданский союз'};
 }
 return ph;
};

// ---------- 3. «Как стать» 321: стажировка учителя уже засчитана ----------
if(B3691.steps321)steps321=function(pid,cc,...a){
 const S=B3691.steps321.call(this,pid,cc,...a);
 try{
  if(S&&pid==='primaryteacher'&&typeof teacherDone369==='function'&&teacherDone369(cc||S.cc)){
   for(const q of S.list)if(q.k==='resid'&&q.state==='todo'){q.state='done';q.note='засчитана — стаж учителем';q.fix=null;}
  }
 }catch(e){}
 return S;
};

// ---------- 4. Причины поездки: лагерь — одна строка на ребёнка ----------
if(B3691.travelWhy52)travelWhy52=function(...a){
 const why=B3691.travelWhy52.apply(this,a);
 if(!Array.isArray(why)||why.length<2)return why;
 const seen=new Set();
 return why.filter(w=>{
  if(!/лагер/.test(String(w)))return true;
  const p=(s.people||[]).filter(p=>p?.name&&String(w).startsWith(p.name)).sort((x,y)=>y.name.length-x.name.length)[0];
  if(!p)return true;
  if(seen.has(p.id))return false;
  seen.add(p.id);return true;
 });
};
