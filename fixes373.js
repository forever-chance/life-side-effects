'use strict';
// Сборка 373 «Сверка №22»: находки общей сверки по сборкам 369–372.
// 1) Проекты у коллег для 30 профессий шага 4 (пачки 346, 368, 371): у них не было записи в projectCatalog32 —
//    «Дополнительный проект» у работодателя и приглашение коллеги в проект (275.22) показывали заглушку
//    «Разбор рабочей практики». Три названия и итог — fixes373-data.js, как circleProjects27522.
// 2) Мастер-класс (275.4): с 275.70 круг направления снова заводит новых людей, и когда общий круг направления пуст,
//    приглашал новый «Опытный специалист», хотя прежний наставник по этому делу живёт в вашем городе. Теперь
//    сначала — он (как задумано в 275.4: «приглашает ваш наставник, новых людей нет»).
// 3) Детская студия (272.2): пьеса постановки, которую прервал уход из клуба (возраст, переход в школьную студию),
//    не считалась сыгранной — «Снежная королева» шла второй раз в другой студии. Теперь и она.
// 4) «Живут одной семьёй» (aging58 generationPairs58) у пары одного пола — не брак, если закон страны брака не
//    даёт (law27580: 'none', 'cert'): отметка npcMarried54 не ставится («Жена подруги» у пары в России).
// Случайные числа игры не тратятся (там, где пропущен прежний вызов, — тот не тратил бы их больше, чем
// сейчас), отрисовка не пишет.
const B373={
 masterClassOffer194:typeof masterClassOffer194==='function'?masterClassOffer194:null,
 playHistory2722:typeof playHistory2722==='function'?playHistory2722:null,
 generationPairs58:typeof generationPairs58==='function'?generationPairs58:null
};

// ---------- 1. Проекты у коллег для профессий шага 4 ----------
if(typeof circleProjects373==='object'&&typeof projectCatalog32==='object'){
 for(const [id,list] of Object.entries(circleProjects373))if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');
 try{if(typeof projDone27522==='object'&&projDone27522)for(const list of Object.values(circleProjects373))for(const [t,d] of list)if(!(t in projDone27522))projDone27522[t]=d;}catch(e){}
}

// ---------- 2. Мастер-класс: прежний наставник по этому делу ----------
// Пока общий круг направления пуст (в нём нет никого из вашего города), прежде чем круг заведёт нового человека,
// берём наставника по специализации этого направления из вашего города (контекст 'creative-mentor:страна:направление:…').
function mentor373(track){
 if(typeof classHostFits2754!=='function')return null;
 const scope='creative-mentor:'+s.country+':'+track+':';
 return (s.people||[]).find(p=>classHostFits2754(p)&&Object.entries(p.contexts48||{}).some(([k,role])=>role==='mentor'&&k.startsWith(scope)))||null;
}
if(B373.masterClassOffer194)masterClassOffer194=function(work,...rest){
 const track=work?.track;
 if(!s||!track||typeof formats47!=='object'||!formats47[track]||typeof mentoringScope194!=='function'||typeof circleMember48!=='function')
  return B373.masterClassOffer194.call(this,work,...rest);
 const key=mentoringScope194(track).key,member=circleMember48;
 circleMember48=function(sc,...more){
  try{
   if(sc?.key===key&&typeof classHostFits2754==='function'){
    const own=circleRecord48(sc).roster.map(id=>living(id)).some(p=>classHostFits2754(p));
    if(!own){const m=mentor373(track);if(m)return m;}
   }
  }catch(e){console.error(e);}
  return member.call(this,sc,...more);
 };
 try{return B373.masterClassOffer194.call(this,work,...rest);}
 finally{circleMember48=member;}
};

// ---------- 3. Детская студия: прерванная постановка — тоже сыграна ----------
if(B373.playHistory2722)playHistory2722=function(...a){
 const list=B373.playHistory2722.apply(this,a);
 try{
  const cur=clubState19().memberships.filter(m=>clubKind245(m)==='play'&&m.program245&&m.program245.work)
   .map(m=>({...m.program245,finished:m.program245.started,m}));
  return cur.length?list.concat(cur):list;
 }catch(e){return list;}
};

// ---------- 4. «Живут одной семьёй» — не брак там, где закон его не даёт ----------
if(B373.generationPairs58)generationPairs58=function(...a){
 const U=s?.family27?.unions,before=new Set(Array.isArray(U)?U.map(u=>u.id):[]);
 const was=new Map((s?.people||[]).map(p=>[p.id,p.npcMarried54]));
 const r=B373.generationPairs58.apply(this,a);
 try{
  for(const u of s.family27?.unions||[]){
   if(before.has(u.id)||!u.generation58)continue;
   const x=living(u.a),y=living(u.b);
   if(!x||!y||!x.gender||x.gender!==y.gender)continue;
   const v=typeof law27580==='function'?law27580(x.country||s.country,s.year):'none';
   if(v==='marry'||v==='union')continue;
   for(const p of [x,y]){const w=was.get(p.id);if(w===undefined)delete p.npcMarried54;else p.npcMarried54=w;}
  }
 }catch(e){console.error(e);}
 return r;
};
