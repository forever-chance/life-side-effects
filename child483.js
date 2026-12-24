'use strict';
// 483 «Детство — пустые годы» (замер 24.12, report-2412: в 0–5 лет 6,5 записи в год, фон 60–64%, 58% лет без своей
// записи; в 6–11 и 12–17 — 25% и 38% «тихих» лет).
//  1. Свои вехи и мелочи детства (ev483 в child483-data.js): первые шаги, первое слово, детский сад по стране (или дома с
//     бабушкой в небогатой семье), игрушка, страх, друг из песочницы, выходные у бабушки, питомец дома, малыш в доме
//     (брат или сестра родились), новый двор после переезда, первая настоящая болезнь; в школьные годы — зуб, книжка,
//     лучший друг, тайник, поход, первая влюблённость, дневник, своя музыка… Всё — по тому, что игра хранит (семья,
//     страна, достаток, бедность 298, братья и сёстры, питомцы, климат города, школа, друзья). У каждой жизни свой набор
//     (h2752 по зерну жизни), каждое событие — раз за жизнь, текст — один из вариантов. Вехи с «at» приходят в свой месяц
//     (по зерну внутри окна возраста), остальные — только когда год тихий: в месяц a1 года жизни, если своих записей за
//     этот год ещё нет, и в месяц a2 — если их меньше двух (своя запись — как у замера: не зарисовка и не итоги года).
//     Запись — обычная (источник child483 в контексте режиссёра 277), тег «Детство».
//  2. Приоритет записей о самом герое до 18 лет: обёртка decide277 — запись о герое (теги детства, школа, секции, своё)
//     проходит годовой лимит режиссёра до cfg483.prio.heroCap своих записей за год; фон и поздравления (теги близких,
//     «Юбилей · Имя», «Новость о близком · Имя»…) уступают — не больше bgCap за год. «Раз в полгода», «6 за 10 лет»,
//     обязательные записи и зарисовки — как были.
// Ход жизни, деньги, люди не меняются: только записи и свой учёт s.child483 {v, base, t0, done, fl, hm, mv, sb, sib}.
// Под navigator.webdriver всё выключено, пока тест не задал window.__child483On. Отрисовка не пишет, случайные числа игры
// не тратятся, верхних let/var нет.
const B483={};
for(const k of ['autonomousMonth','decide277','transformLife274'])B483[k]=typeof window[k]==='function'?window[k]:null;
const C483=cfg483;
function on483(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__child483On;}catch(e){return false;}}
function t483(){return s?.clock?.ticks??0;}
function h483(k){return typeof h2752==='function'?h2752('483|'+k):.5;}
function fin483(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
// Возраст в месяцах: годы и месяцы после дня рождения.
function ageM483(){return fin483(s.age)*12+((fin483(s.clock?.month)-fin483(s.birthMonth)+24)%12);}
function mIdx483(){return ((fin483(s.clock?.month)-fin483(s.birthMonth)+24)%12);}
function alive483(p){return p&&p.alive!==false&&!p.died54;}
function given483(p){let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p?.name||'').split(' ')[0]||'';}
function city483(){try{return typeof residenceCity==='function'?residenceCity():'';}catch(e){return '';}}
function st483(){
 const z=s.child483??={v:483,base:ageM483(),t0:t483(),done:{},fl:{}};
 z.done??={};z.fl??={};
 return z;
}
// В наборе этой жизни.
function inLife483(k){const e=ev483[k];if(!e)return false;return h483('set|'+k)<(e.early?C483.share.early:C483.share.school);}
function target483(k){
 const e=ev483[k];
 if(k==='garden'||k==='gardenSchool'||k==='gardenHome'){const g=C483.garden[s.country]||C483.gardenDef;return Math.max(e.m[0],fin483(g.age,3)*12+Math.floor(h483('tm|'+k)*6));}
 return e.m[0]+Math.floor(h483('tm|'+k)*(e.m[1]-e.m[0]+1));
}

// ---------- Кто рядом ----------
function parents483(){try{return typeof parents17==='function'?parents17():s.people.filter(p=>alive483(p)&&['Мать','Отец'].includes(p.role));}catch(e){return [];}}
function grand483(){
 const c=city483();
 const L=(s.people||[]).filter(p=>alive483(p)&&['Бабушка','Дедушка'].includes(p.role)&&(!p.country||p.country===s.country)&&(!p.city18||!c||p.city18===c));
 if(!L.length)return null;
 return L.slice().sort((a,b)=>h483('gr|'+a.id)-h483('gr|'+b.id))[0];
}
function sibs483(){return (s.people||[]).filter(p=>alive483(p)&&['Брат','Сестра','Сиблинг'].includes(p.role)&&(!p.country||p.country===s.country));}
function pets483(){try{return (typeof petsHome46==='function'?petsHome46():(s.pets||[]).filter(p=>p&&p.alive)).filter(p=>p&&p.alive!==false);}catch(e){return [];}}
function pet483(kind){const L=pets483().filter(p=>!kind||p.kind===kind);return L.length?L.slice().sort((a,b)=>h483('pt|'+a.id)-h483('pt|'+b.id))[0]:null;}
function friend483(){
 const L=(s.people||[]).filter(p=>alive483(p)&&p.role==='Друг'&&Math.abs(fin483(p.age,99)-fin483(s.age))<=2);
 return L.length?L.slice().sort((a,b)=>h483('fr|'+a.id)-h483('fr|'+b.id))[0]:null;
}
function poor483(){
 if(s.background==='low')return true;
 try{return typeof pov298==='function'&&fin483(pov298().step)>=2;}catch(e){return false;}
}
function climate483(){try{return typeof climateOf288==='function'?climateOf288(s.country,city483()):(typeof climateCountry2772==='object'?climateCountry2772[s.country]:null);}catch(e){return null;}}
function school483(){return !!(s.school&&!s.school.left452);}

// Условие события → контекст текста (человек или питомец) или null.
function need483(k){
 const e=ev483[k];if(!e)return null;
 const n=e.need,z=s.child483||{};
 if(!n)return {};
 if(n==='garden'){const g=C483.garden[s.country]||C483.gardenDef;if(g.w==='school')return null;if(poor483()&&grand483())return null;return {};}
 if(n==='gardenSchool'){const g=C483.garden[s.country]||C483.gardenDef;return g.w==='school'?{}:null;}
 if(n==='gardenHome'){const g=C483.garden[s.country]||C483.gardenDef;if(g.w==='school'||!poor483())return null;const p=grand483();return p?{p,role:p.role}:null;}
 if(n==='grand'){const p=grand483();return p?{p,role:p.role}:null;}
 if(n==='pet'){const p=pet483(null);return p?{p,pet:1}:null;}
 if(n==='dog'){const p=pet483('dog');return p?{p,pet:1}:null;}
 if(n==='sib'){const p=(s.people||[]).find(x=>x.id===z.sib?.id&&alive483(x));return p?{p,role:p.role==='Сиблинг'?(p.gender==='f'?'Сестра':'Брат'):p.role}:null;}
 if(n==='move')return z.mv!=null?{}:null;
 if(n==='ill')return s.illness?{}:null;
 if(n==='school')return school483()?{}:null;
 if(n==='friend'){const p=friend483();return p?{p}:null;}
 if(n==='nofriend')return friend483()?null:{};
 if(n==='cold')return climate483()==='cold'?{}:null;
 if(n==='hot')return climate483()==='hot'?{}:null;
 if(n==='tall'){if(s.gender==='f')return null;const p=parents483().find(x=>x.role==='Мать');return p?{p,role:'Мать'}:null;}
 if(n==='sibRoom'){const p=sibs483().filter(x=>Math.abs(fin483(x.age,99)-fin483(s.age))<=4).sort((a,b)=>h483('sr|'+a.id)-h483('sr|'+b.id))[0];return p?{p,role:p.role==='Сиблинг'?(p.gender==='f'?'Сестра':'Брат'):p.role}:null;}
 if(n==='lonely')return (s.people||[]).some(p=>alive483(p)&&p.role==='Друг')?null:{};
 return null;
}

// ---------- Текст ----------
function word483(){
 const pet=pet483(null);
 if(pet&&h483('wpet')<.25&&T483.word[pet.kind])return T483.word[pet.kind];
 const P=parents483(),G=grand483();
 const L=[...P,...(G?[G]:[])];
 if(!L.length)return T483.word.def;
 const p=L.slice().sort((a,b)=>h483('w|'+a.id)-h483('w|'+b.id))[0];
 return T483.word[p.role]||T483.word.def;
}
function toy483(){const L=T483.toy[poor483()?'low':s.background==='high'?'high':'mid']||T483.toy.mid;return L[Math.floor(h483('toy')*L.length)%L.length];}
function fill483(k,str,ctx){
 const p=ctx?.p,role=ctx?.role,g=p?(ctx.pet?p.sex38:p.gender):null;
 let t=String(str||'');
 t=t.replace(/\{N\}/g,p?(ctx.pet?String(p.name||''):given483(p)):'')
  .replace(/\{W\}/g,word483()).replace(/\{T\}/g,toy483())
  .replace(/\{Rc\}/g,role?((T483.role[role]||'').charAt(0).toUpperCase()+(T483.role[role]||'').slice(1)):'')
  .replace(/\{Ri\}/g,role?(T483.roleIns[role]||''):'').replace(/\{Rg\}/g,role?(T483.roleGen[role]||''):'')
  .replace(/\{Ra\}/g,role?(T483.roleAcc[role]||''):'').replace(/\{R\}/g,role?(T483.role[role]||''):'');
 t=t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a);
 t=t.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s.gender==='f'?b:a);
 return t.charAt(0).toUpperCase()+t.slice(1);
}
function rec483(title,text){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('child483');
 try{log(title,text,'Детство');}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('child483');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function write483(k,ctx){
 const e=ev483[k],z=st483();
 const L=e.t||[];if(!L.length)return false;
 const text=fill483(k,L[Math.floor(h483('t|'+k)*L.length)%L.length],ctx);
 const title=fill483(k,e.title,ctx);
 const ok=rec483(title,text);
 if(ok)z.done[k]=t483();
 return ok;
}

// ---------- Месяц ----------
function detect483(z){
 const t=t483(),am=ageM483();
 // Переезд: город или страна сменились.
 const hm=s.country+'|'+city483();
 if(z.hm==null)z.hm=hm;
 else if(z.hm!==hm){z.hm=hm;if(am<72&&!z.done.move&&z.mv==null)z.mv=t+C483.after.move[0]+Math.floor(h483('mv|'+t)*(C483.after.move[1]-C483.after.move[0]+1));}
 // Брат или сестра родились: младенец, которого не было при снимке.
 const sb=sibs483();
 if(!Array.isArray(z.sb))z.sb=sb.map(p=>p.id);
 else for(const p of sb)if(!z.sb.includes(p.id)){
  z.sb.push(p.id);if(z.sb.length>30)z.sb.splice(0,z.sb.length-30);
  if(fin483(p.age,9)<=1&&am<72&&!z.done.sib&&!z.sib)z.sib={id:p.id,t:t+C483.after.sib[0]+Math.floor(h483('sb|'+p.id)*(C483.after.sib[1]-C483.after.sib[0]+1))};
 }
}
function month483(){
 if(!s||s.dead||!(fin483(s.age,99)<18))return;
 const fresh=!s.child483,z=st483();
 if(fresh){detect483(z);return;}
 detect483(z);
 const t=t483(),am=ageM483();
 let wrote=0;
 // Найденные события.
 if(z.sib&&t>=z.sib.t){if(inLife483('sib')&&need483('sib'))wrote+=write483('sib',need483('sib'))?1:0;z.done.sib??=-1;z.sib=null;}
 if(!wrote&&z.mv!=null&&t>=z.mv){if(inLife483('move')&&am<72+C483.grace)wrote+=write483('move',{})?1:0;z.done.move??=-1;z.mv=null;}
 if(!wrote&&am<72&&s.illness&&!z.done.ill){z.done.ill=-1;if(inLife483('ill'))wrote+=write483('ill',{})?1:0;}
 // Вехи в свой месяц.
 if(!wrote)for(const k of Object.keys(ev483)){
  const e=ev483[k];if(!e.at||z.done[k]!=null)continue;
  const tm=target483(k);
  if(tm<z.base){z.done[k]=-1;continue;}
  if(am<tm)continue;
  if(am>Math.max(tm,e.m[1])+C483.grace){z.done[k]=-1;continue;}
  if(!inLife483(k)){z.done[k]=-1;continue;}
  const ctx=need483(k);if(!ctx)continue;
  if(write483(k,ctx)){wrote++;break;}
 }
 // Тихий год: свои записи за этот год жизни.
 const age=fin483(s.age),fl=z.fl[age]??={a:0};
 const mi=mIdx483(),a1=C483.fill.a1[0]+Math.floor(h483('a1|'+age)*(C483.fill.a1[1]-C483.fill.a1[0]+1)),a2=C483.fill.a2[0]+Math.floor(h483('a2|'+age)*(C483.fill.a2[1]-C483.fill.a2[0]+1));
 const slot=fl.a===0&&mi>=a1?1:fl.a<=1&&mi>=a2?2:0;
 if(slot&&!wrote){
  fl.a=slot;
  let n=0;try{n=fin483(year277().n);}catch(e){n=0;}
  if(n<slot){
   const L=Object.keys(ev483).filter(k=>{const e=ev483[k];return !e.at&&!['sib','move','ill'].includes(k)&&z.done[k]==null&&am>=e.m[0]&&am<=e.m[1]&&inLife483(k);})
    .sort((a,b)=>h483('pk|'+a)-h483('pk|'+b));
   for(const k of L){const ctx=need483(k);if(!ctx)continue;if(write483(k,ctx))break;}
  }
 }
 for(const k of Object.keys(z.fl))if(+k<age-1)delete z.fl[k];
}
if(B483.autonomousMonth)autonomousMonth=function(...a){
 const out=B483.autonomousMonth.apply(this,a);
 if(on483())try{month483();}catch(e){window.__err483=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Приоритет записей о герое до 18 лет ----------
function kind483(title,tag){
 const P=C483.prio;title=String(title??'');tag=String(tag??'');
 if(typeof ctx277!=='undefined'&&Array.isArray(ctx277)&&ctx277.includes('child483'))return 'hero';
 if(P.bgTitle.test(title)||P.bgTags.includes(tag))return 'bg';
 if(P.heroTags.includes(tag))return 'hero';
 return '';
}
if(B483.decide277)decide277=function(cls,title,direct=false,tag='',text='',own=false){
 const ok=B483.decide277.apply(this,arguments);
 try{
  if(!on483()||!s||s.dead||!(fin483(s.age,99)<C483.prio.age))return ok;
  if(direct||!['ordinary','important','answer'].includes(cls))return ok;
  const kind=kind483(title,tag),y=year277();
  if(kind==='hero'&&!ok){
   const d=director277(),t=tick277(),k=titleKey277(title,text);
   if(!own&&d.last[k]!=null&&t-d.last[k]<cooldownOf277(title))return false;
   if(repFull277(k))return false;
   return fin483(y.n)<C483.prio.heroCap;
  }
  if(kind==='bg'&&ok){const cap=C483.prio.bgCap[cls];if(cap!=null&&fin483(y.n)>=cap)return false;}
 }catch(e){console.error(e);}
 return ok;
};

if(B483.transformLife274)transformLife274=function(F,O,...r){
 const out=B483.transformLife274.call(this,F,O,...r);
 try{if(F&&F!==O&&F.child483)delete F.child483;}catch(e){console.error(e);}
 return out;
};
