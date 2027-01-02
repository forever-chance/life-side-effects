'use strict';
// 601: на карточке матери и отца — строка о том, что у родителей друг с другом: в браке и живут вместе, в разводе
// с такого-то года, живут отдельно с вашего рождения, вдова или вдовец, новая пара. Только чтение того, что игра уже
// записала: союз родителей в s.family27.unions (together / separated / divorced / widowed, ended132 — год развода 132,
// changed55 — когда решили жить отдельно, married270 — брак 270), s.family17.childhood131 (один родитель с рождения),
// смерть (died54 / died274), нынешний партнёр agency55.partner и брак 270 (spouseSoc270). Отрисовка не пишет в s и не
// тратит Math.random. Под navigator.webdriver без window.__par601On выключено.
(function(){
 if(typeof personBuild2731!=='function'||typeof T601!=='object')return;
 const on=()=>{try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__par601On;}catch(e){return true;}};
 const ROLES=['Мать','Отец'];
 const fill=(t,v)=>String(t||'').replace(/\{(\w)\}/g,(m,k)=>v[k]!=null?v[k]:m);
 const g=p=>p&&p.gender==='f'?'f':'m';
 const year=tick=>{try{return Number.isFinite(tick)&&typeof travelDate86==='function'?travelDate86(tick).year:null;}catch(e){return null;}};
 const alive=id=>(s.people||[]).find(x=>x&&x.id===id&&x.alive)||null;
 const diedYear=p=>{const d=p&&(p.died274||p.died54);return d&&Number.isFinite(d.year)?d.year:null;};
 const original=u=>!!u&&(typeof originalParents132==='function'?originalParents132(u):!!u.legacy);
 // Второй родитель: тот, с кем у человека союз, иначе другой человек с ролью матери или отца.
 function other601(p){
  const ps=(s.people||[]).filter(x=>x&&x!==p&&ROLES.includes(x.role));
  const us=s.family27?.unions||[];
  return ps.find(x=>us.some(u=>u&&[u.a,u.b].includes(p.id)&&[u.a,u.b].includes(x.id)))||ps[0]||null;
 }
 function union601(p,o){
  const us=(s.family27?.unions||[]).filter(u=>u&&[u.a,u.b].includes(p.id)&&[u.a,u.b].includes(o.id));
  return us.find(u=>u.status==='together')||us[us.length-1]||null;
 }
 // Новая пара родителя (не второй родитель): партнёр из 55 или общий союз; в браке — брак 270 или отметки у обоих.
 function newPair601(p,o){
  let x=p.agency55?.partner&&p.agency55.partner!==o?.id?alive(p.agency55.partner):null;
  if(!x){const u=(s.family27?.unions||[]).find(u=>u&&u.status==='together'&&[u.a,u.b].includes(p.id)&&![u.a,u.b].includes(o?.id));if(u)x=alive(u.a===p.id?u.b:u.a);}
  if(!x||x.id==='player')return null;
  if(typeof knows460==='function'&&!knows460(p,'pair'))return null;
  let sp=null;try{sp=typeof spouseSoc270==='function'?spouseSoc270(p):null;}catch(e){sp=null;}
  const wed=sp===x||!!(p.npcMarried54&&x.npcMarried54&&(x.agency55?.partner===p.id||p.agency55?.partner===x.id||(s.family27?.unions||[]).some(u=>u&&u.status==='together'&&[u.a,u.b].includes(p.id)&&[u.a,u.b].includes(x.id))));
  return {x,wed};
 }
 function home601(p,o){
  if(p.country&&o.country&&p.country!==o.country)return T601.country;
  if(p.city18&&o.city18&&p.city18!==o.city18)return T601.city;
  return T601.home;
 }
 // {label, value, note, pair — упомянута новая пара} или null, если записать нечего.
 function parentsRow601(p){
  if(!p||!p.alive||!ROLES.includes(p.role))return null;
  const c131=s.family17?.childhood131;
  const o=other601(p);
  if(!o){
   if(c131?.unknown&&c131.caregiverId===p.id)return {label:T601.unknownLabel,value:T601.unknown,note:'',pair:false};
   return null;
  }
  const label=T601.label[o.role]||T601.label[g(o)==='f'?'Мать':'Отец'];
  const u=union601(p,o),oAlive=!!o.alive,notes=[];
  const married=!!u&&(Number.isFinite(u.married270)&&u.married270!==0||original(u)||!!(p.npcMarried54&&o.npcMarried54))||u?.status==='divorced';
  const dY=diedYear(o),died=fill(dY?T601.died[g(o)]:T601.diedNoYear[g(o)],{O:o.name,Y:dY});
  const np=newPair601(p,o);
  let value='';
  if(!u){
   let sp=null;try{sp=typeof spouseSoc270==='function'?spouseSoc270(p):null;}catch(e){sp=null;}
   if(sp===o){value=T601.married;notes.push(home601(p,o));}
   else if(c131&&[c131.caregiverId,c131.otherParentId].includes(p.id)&&[c131.caregiverId,c131.otherParentId].includes(o.id)){
    value=T601.apart;notes.push(T601.fromBirth);if(!oAlive)notes.push(died);
   }else return null;
  }else if(u.status==='together'||u.status==='widowed'){
   if(oAlive&&u.status==='together'){
    const y=!u.legacy&&Number.isFinite(u.married270)&&u.married270>1?year(u.married270):null;
    value=married?(y?fill(T601.marriedSince,{Y:y}):T601.married):T601.together;
    notes.push(home601(p,o));
   }else if(married&&!(np&&np.wed)){value=T601.widow[g(p)];notes.push(died);}
   else{value=died;if(!married)notes.push(T601.unwed);}
  }else{
   // Развод 132 пишет год, решение жить отдельно (55, 274.2) — тик; брак был — «в разводе».
   const y=Number.isFinite(u.ended132?.year)?u.ended132.year:year(u.changed55);
   value=married?(y?fill(T601.divorcedSince,{Y:y}):T601.divorced):(y?fill(T601.apartSince,{Y:y}):T601.apart);
   if(married&&oAlive)notes.push(T601.apartNote);
   if(!oAlive)notes.push(died);
  }
  if(np)notes.push(fill(np.wed?T601.newSpouse[g(np.x)]:T601.newPair,{N:np.x.name}));
  return {label,value,note:notes.filter(Boolean).join(' · '),pair:!!np};
 }
 window.parentsRow601=parentsRow601;
 const B={personBuild2731};
 personBuild2731=function(p,...rest){
  const card=B.personBuild2731.call(this,p,...rest);
  if(!on())return card;
  try{
   const row=card&&Array.isArray(card.rows)&&parentsRow601(p);
   if(!row)return card;
   const now=card.rows.findIndex(r=>r&&r.label==='Сейчас');
   // Новая пара уже в строке родителей — из «Сейчас» её убираем, чтобы не повторять.
   if(row.pair&&now>=0){
    const r=card.rows[now],bad=x=>/^(в паре|в браке): /i.test(String(x||'').trim());
    const items=String(r.note||'').split(' · ').map(x=>x.trim()).filter(x=>x&&!bad(x));
    let val=String(r.value||'');
    if(bad(val)){val=items.shift()||'';val=val?val.charAt(0).toUpperCase()+val.slice(1):'';}
    if(val){r.value=val;r.note=items.join(' · ');}else card.rows.splice(now,1);
   }
   const at=card.rows.findIndex(r=>r&&r.label==='Сейчас'),rel=card.rows.findIndex(r=>r&&r.label==='Отношения');
   const pos=at>=0?at+1:rel>=0?rel+1:card.rows.length;
   card.rows.splice(pos,0,{label:row.label,value:row.value,note:row.note});
  }catch(e){console.error(e);}
  return card;
 };
})();
