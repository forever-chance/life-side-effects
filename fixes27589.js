// 275.89 «Сверка №12» — находки пяти проверяющих по сборкам 275.84–275.88 и 318–322 (одной точечной сборкой).
// Точечно «275.89» — continue274.js (продолжение учёбы: программа на другом языке — только при нужном уровне языка),
// prof321.js и prof321-data.js («Как стать»: «Путь пройден» и главная «Вакансии», «обычно — в 26 лет»), grad322.js и
// grad322-data.js (строка «До решения», заголовок не дважды), family61.js («не готова переезжать»), тексты данных
// 275.84, 275.85, 275.87, 275.88, 318, 309; tools/harness.js (законные жёны 275.88 — не «multiple-partners»).
// Здесь: (1) продолжение 274 снимает «слово» и потолок доверия ссор 275.86 (p.q27586) и нити напряжения 275.47;
// (2) предложение после стажировки 320 — зарплата по индексу пересчитывается в месяце, карточка = то, что заплатят;
// (3) содержание второй жены 275.88 при нехватке денег — недоплата копится, напряжение и запись; (4) ребёнок второй
// жены, которая живёт отдельно, живёт у мамы (275.81 + 275.88); (5) фильтр возраста в поиске знакомств не застывает
// на 18–23 (social86); (6) живые брат и сестра наследуют герою без супруга, детей и родителей (estates58);
// (7) жёны 275.88: прежний брак не теряется в финале, повторный брак не оставляет устаревший конец, тексты по числу;
// (8) ссоры 275.86 в длинной жизни — числами в cfg27589.quarrel; (9) цена допуска 295 в другой стране — по её ценам;
// (10) подпись строки карточки 273 не залезает в значение на 360 px.
// Отрисовка не пишет, случайные числа игры не тратятся.
'use strict';
const B27589={};
for(const k of ['transformLife274','advanceMonth','charge88','with27581','datingFilters86','setDatingFilters86','heirs58',
 'forcedRows27582','marry88','facts309','quarrelMonth86','quarrelMenu86','licQuote295','endPair27579'])
 B27589[k]=typeof window[k]==='function'?window[k]:null;
function t89(){return s?.clock?.ticks??0;}
function fin89(x){return Number.isFinite(+x)?+x:0;}
function person89(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}

// ---------- 1. Продолжение 274: ссоры и нити напряжения прежнего героя ----------
// «Слово», данное близкому прежним героем (о привычке — без pt), исполнялось за нового героя, а потолок доверия от ссор
// (cap) держал доверие к новому герою. Как 275.84/85/87/88 — поле людей снимается целиком.
if(B27589.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27589.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)for(const p of F.people||[])if(p){delete p.q27586;delete p.why27547;}}catch(e){console.error(e);}
 return out;
};

// ---------- 2. 320: предложение после стажировки — зарплата по индексу на сегодня ----------
// Раньше пересчёт был только при «Принять»: карточка показывала сумму на день выдачи, а платили больше. Теперь сумма
// приводится к индексу в ходе месяца (январская ступень 294 — тоже в месяце), принятие пересчитывает то же — ничего.
function intern89(){
 if(!s||s.dead||typeof wIdx320!=='function')return;
 for(const a of s.path16?.jobApplications||[]){
  if(!a||!a.intern320||a.status!=='offered')continue;
  const v=a.vacancy;if(!v||!Number.isFinite(v.w320)||v.w320<=0)continue;
  const w=wIdx320(v.country);
  if(Number.isFinite(w)&&w!==v.w320){v.salary=Math.round(fin89(v.salary)*w/v.w320);v.w320=w;}
 }
}

// ---------- 3. 275.88: содержание жены — недоплата не пропадает без следа ----------
if(B27589.charge88)charge88=function(...a){
 let list=null,cash0=0;
 try{
  if(s&&!s.dead&&typeof wives88==='function'&&wives88().length>=2&&s.poly27588?.paid!==t89()&&typeof maintAll88==='function'){
   list=maintAll88();cash0=Math.max(0,fin89(s.cash));
  }
 }catch(e){console.error(e);list=null;}
 const out=B27589.charge88.apply(this,a);
 try{
  if(list&&list.length&&s.poly27588?.paid===t89()){
   let cash=cash0;
   for(const z of list){
    const pay=Math.min(z.v,Math.max(0,cash));cash-=pay;
    const short=z.v-pay;if(short<cfg27589.owed.min)continue;
    const st=s.poly27588,o=st.owed??={};
    o[z.w.id]=Math.round((fin89(o[z.w.id])+short)*100)/100;
    if(typeof rel88==='function')rel88(z.w,{strain:cfg27589.owed.strain},'money');
    if(typeof rec88==='function')rec88(T27589.owedRec,{N:z.w,M:typeof money88==='function'?money88(short):Math.round(short)},'Семья');
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 4. Ребёнок второй жены, которая живёт отдельно, — у мамы ----------
// marry88 закрывает дело 275.81 (st 'over') и снимает side27585.own: ребёнок «переезжал» к герою, хотя мама живёт
// отдельно и получает содержание. Пока жена в браке и живёт отдельно — ребёнок у неё (алиментов нет: она жена).
function sepWife89(M){
 return !!(M&&M.alive!==false&&M.role==='Партнер'&&M.married&&M.wife27588&&M.wife27588.end==null&&
  !(M.cohabit||s.housing?.occupant===M.id));
}
if(B27589.with27581)with27581=function(p,...a){
 const w=B27589.with27581.call(this,p,...a);
 if(w)return w;
 try{
  if(!p||!s||p.alive===false||(p.age??0)>=18)return w;
  let mid=null;
  const x=typeof caseOf27581==='function'?caseOf27581(p):null;
  if(x&&x[1]&&x[1].st==='over'&&x[1].over27588!=null&&x[1].w===x[0])mid=x[0];
  else if(p.side27585&&p.side27585.wh89)mid=p.side27585.mom;
  if(mid){const M=person89(mid);if(sepWife89(M))return M;}
 }catch(e){console.error(e);}
 return w;
};

// Развод с женой, которая жила отдельно: новое дело 275.81 (newCase27581) берёт «где жили до» только у решённого дела,
// а дело брак закрыл (st 'over') — дети «переезжали» к герою. Где дети жили до конца пары (у неё) — запоминается до
// базы и ставится в новое дело (prev), как у решённого.
if(B27589.endPair27579)endPair27579=function(P,...a){
 let kids=[];
 try{if(P&&P.id&&typeof with27581==='function')kids=(s.people||[]).filter(k=>k&&k.alive!==false&&(k.age??0)<18&&with27581(k)?.id===P.id).map(k=>k.id);}catch(e){kids=[];}
 const out=B27589.endPair27579.call(this,P,...a);
 try{
  const c=out&&kids.length?s.div27581?.c?.[P.id]:null;
  if(c&&c.st==='open'&&!c.prev&&(c.kids||[]).some(id=>kids.includes(id)))c.prev=P.id;
 }catch(e){console.error(e);}
 return out;
};

// ---------- 5. Поиск знакомств: возраст по умолчанию не застывает ----------
// social86 записывал умолчание {18…23} в сохранение при первом показе (в 18 лет) — и в 80 лет поиск давал 20-летних.
// Умолчание считается на лету и не пишется; своё значение — только после «Сохранить» (set89). Старое сохранение:
// записанное значение, похожее на прежнее умолчание (любой пол, 18…23–28 или ровно ±5 лет), — умолчание.
function dflt89(f){const a=fin89(s?.age);return {gender:f&&['any','f','m'].includes(f.gender)?f.gender:'any',min:Math.max(18,a-5),max:Math.max(23,a+5)};}
function frozen89(f){
 if(!f||f.set89||f.gender!=='any')return false;
 const mn=+f.min,mx=+f.max;
 return (mn===18&&mx>=23&&mx<=28)||(mx-mn===10&&mn>=18);
}
if(B27589.datingFilters86)datingFilters86=function(){
 const r=typeof romanceState18==='function'?romanceState18():null,f=r?.filters86;
 if(f&&typeof f==='object'&&!frozen89(f))return f;
 return dflt89(f);
};
// Базовый «Сохранить» сам перерисовывает поиск (romanceSearch18) — до отметки set89 подпись «Фильтры · …» показала бы
// умолчание, если сохранённое похоже на него: перерисовка — после отметки.
if(B27589.setDatingFilters86)setDatingFilters86=function(...a){
 const rs=romanceSearch18;let out;
 romanceSearch18=function(){};
 try{out=B27589.setDatingFilters86.apply(this,a);}finally{romanceSearch18=rs;}
 if(out===true){
  try{const f=romanceState18().filters86;if(f&&typeof f==='object'){f.set89=1;if(typeof save==='function')save();}}catch(e){console.error(e);}
  try{romanceSearch18();}catch(e){console.error(e);}
 }
 return out;
};

// ---------- 6. Наследство героя: живые брат и сестра ----------
// estates58 искал братьев и сестёр только у людей игры: при живой сестре имущество героя «отходило государству».
function heroSiblings89(){
 let par=[];try{par=typeof heroParents58==='function'?heroParents58():[];}catch(e){}
 const P=new Set(par);
 let G=null;try{if(P.size&&typeof kinGraph274==='function')G=kinGraph274(s);}catch(e){}
 const alive=id=>{try{return typeof estateAlive58==='function'?estateAlive58(id):!!person89(id)?.alive;}catch(e){return false;}};
 return (s.people||[]).filter(q=>{
  if(!q||q.id==='player'||!alive(q.id))return false;
  if(P.size){
   const qp=G?.parents?.get(q.id);
   if(qp&&[...qp].some(x=>P.has(x)))return true;
   if((q.bio27?.parents||[]).some(x=>P.has(x)))return true;
   return false;
  }
  return ['Брат','Сестра'].includes(q.role);
 }).map(q=>q.id);
}
if(B27589.heirs58)heirs58=function(id,...a){
 const rows=B27589.heirs58.call(this,id,...a);
 try{
  if(id==='player'&&Array.isArray(rows)&&rows.length===1&&rows[0].person==='community'){
   const sib=heroSiblings89();
   if(sib.length)return sib.map(person=>({person,share:1/sib.length}));
  }
 }catch(e){console.error(e);}
 return rows;
};
// Обязательной доли у братьев и сестёр нет (275.82 считал бы их «детьми»).
if(B27589.forcedRows27582)forcedRows27582=function(...a){
 const out=B27589.forcedRows27582.apply(this,a);
 try{
  if(Array.isArray(out)&&out.length){
   let h=[];try{h=heirs58('player');}catch(e){}
   if(h.length&&h.every(r=>r.person!=='community')){
    const sib=new Set(heroSiblings89()),sp=(()=>{try{return spouse58('player');}catch(e){return null;}})();
    return out.filter(r=>r.person===sp||!sib.has(r.person));
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 7. Жёны 275.88: история браков и тексты по числу ----------
// marry88 перезаписывал p.wife27588 и не обновлял запись с концом у жены, на которой снова женились обычным браком:
// прежний период пропадал из финала, а «живая» жена переставала быть женой для currentPartner. Прежние периоды —
// в wife27588.h89 [{t,end}], запись с концом у нынешней жены заводится заново.
if(B27589.marry88){
 const wrap=function(p,Q,...rest){
  const keep=new Map(),orig=new Map(),side=[];let W=[];
  try{
   W=typeof wives88==='function'?wives88().filter(w=>w!==p):[];
   for(const w of s.people||[]){
    const m=w?.wife27588;if(!m||typeof m!=='object')continue;
    const live=w.alive!==false&&w.role==='Партнер'&&w.married;
    if(w===p||(m.end!=null&&live)){
     const h=Array.isArray(m.h89)?m.h89.slice():[];
     if(m.end!=null||w===p)h.push({t:fin89(m.t),end:m.end!=null?fin89(m.end):t89()});
     keep.set(w,h);
     if(w!==p){orig.set(w,m);delete w.wife27588;} // marry88 заведёт запись заново (номер по старшинству)
    }
   }
   for(const k of s.people||[])if(k?.side27585?.mom===p?.id&&k.side27585.own)side.push(k);
  }catch(e){console.error(e);}
  const T=typeof T27588==='object'?T27588.poly:null,m0=T?.recMarry,m1=T?.recMarryCustom;
  const n0=typeof names88==='function'?names88:null;
  if(T&&W.length>=2){T.recMarry=T27589.recMarryMany;T.recMarryCustom=T27589.recMarryManyCustom;}
  if(n0)names88=list=>join89((list||[]).map(x=>x?.name).filter(Boolean)); /* «Анна и Белла», а не «Анна, Белла» */
  let out;
  try{out=B27589.marry88.call(this,p,Q,...rest);}
  finally{
   if(T){T.recMarry=m0;T.recMarryCustom=m1;}
   if(n0)names88=n0;
   for(const [w,m] of orig)if(!w.wife27588)w.wife27588=m; // marry88 не дошёл до записи — прежняя остаётся
  }
  try{
   if(out)for(const [w,h] of keep){
    const m=w.wife27588;if(!h.length||!m||typeof m!=='object')continue;
    if(orig.has(w)&&m===orig.get(w))continue; // запись прежняя — история уже в ней
    m.h89=h;
   }
   if(out)for(const k of side)if(k.side27585&&k.side27585.mom===p.id)k.side27585.wh89=1;
  }catch(e){console.error(e);}
  return out;
 };
 marry88=wrap;window.marry27588=wrap;
}
function periods89(w){
 const m=w?.wife27588;if(!m)return [];
 const out=(Array.isArray(m.h89)?m.h89:[]).map(x=>({t:fin89(x.t),end:x.end==null?Infinity:fin89(x.end)}));
 out.push({t:fin89(m.t),end:m.end==null?Infinity:fin89(m.end)});
 return out;
}
function join89(names){return names.length<2?names.join(''):names.slice(0,-1).join(', ')+T27589.and+names[names.length-1];}
if(B27589.facts309)facts309=function(L,...rest){
 const out=B27589.facts309.call(this,L,...rest);
 try{
  const H=L?.H;
  if(H&&!L.child&&Array.isArray(out)){
   const i=out.findIndex(f=>f&&f.k==='poly27588');
   const W=(H.people||[]).filter(p=>p?.wife27588).sort((a,b)=>fin89(a.wife27588.n)-fin89(b.wife27588.n));
   const P=new Map(W.map(w=>[w,periods89(w)]));
   const over=(a,b)=>P.get(a).some(x=>P.get(b).some(y=>Math.max(x.t,y.t)<Math.min(x.end,y.end)));
   const both=W.filter(w=>W.some(v=>v!==w&&over(w,v)));
   if(i>=0)out.splice(i,1);
   if(both.length>=2){
    // Сколько жён было одновременно — наибольшее число по границам периодов (конец раньше начала в тот же месяц);
    // меньше, чем жён, совпадавших когда-либо, — «на двух одновременно — и не раз: …».
    const ev=[];for(const w of both)for(const x of P.get(w))if(x.end>x.t){ev.push([x.t,1]);ev.push([x.end,-1]);}
    ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    let cur=0,n=0;for(const e of ev){cur+=e[1];if(cur>n)n=cur;}
    n=Math.max(2,n);
    const tbl=n<both.length?T27589.polyFactAgain:T27589.polyFact;
    const txt=(tbl[n]||tbl.many).replace('{A}',join89(both.map(w=>w.name).filter(Boolean)));
    out.push({k:'poly27588',v:1,score:1.6,text:typeof f309cap==='function'?f309cap(txt):txt});
   }
   out.sort((a,b)=>b.score-a.score||String(a.k).localeCompare(String(b.k)));
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- 8. Ссоры 275.86 в длинной жизни (калибровка по умолчанию, числа — cfg27589.quarrel) ----------
try{if(typeof cfg27586==='object'&&cfg27586.quarrel&&Number.isFinite(cfg27589.quarrel.hi))cfg27586.quarrel.hi=cfg27589.quarrel.hi;}catch(e){}
function lastThread89(P){
 const th=P?.q27586?.th;if(!th||typeof th!=='object')return null;
 let best=null;for(const k of Object.keys(th)){const x=th[k];if(x&&(!best||fin89(x.t)>fin89(best.x.t)))best={k,x};}
 return best;
}
// Почему к психологу сейчас нельзя — те же причины, что у кнопки в окне 275.85 (терапия уже идёт, не хватает денег).
function therapyWhy89(){
 try{
  const T=TX85.therapy,th=st85r().th,t=t85(),tot=therapyFee85()*C27585.therapy.months;
  return th&&t<th.until?tx85(T.why.going,{T:until85(th.until)}):fin89(s.cash)<tot?T.why.money:'';
 }catch(e){return '';}
}
function stuck89(x){return !!(x&&fin89(x.n)>=cfg27589.quarrel.repeat-1&&x.how==='deal');}
if(B27589.quarrelMonth86)quarrelMonth86=function(...a){
 try{
  const P=typeof partner86==='function'?partner86():null,L=P?lastThread89(P):null;
  if(L&&stuck89(L.x)&&t89()-fin89(L.x.t)<fin89(cfg27586.quarrel.gap)*cfg27589.quarrel.gapMul)return;
 }catch(e){console.error(e);}
 return B27589.quarrelMonth86.apply(this,a);
};
if(B27589.quarrelMenu86)quarrelMenu86=function(q,P,...a){
 let x=null;try{x=P?.q27586?.th?.[q?.topic];}catch(e){}
 if(!stuck89(x)||typeof therapyMenu85!=='function')return B27589.quarrelMenu86.call(this,q,P,...a);
 const old=show;
 show=function(title,text,opts,...r){
  show=old;
  const why=therapyWhy89();
  const mark=()=>{try{const th=q86(P).th;th[q.topic]={n:fin89(x.n)+1,t:t89(),k:x.k||'',how:'therapy'};}catch(e){}};
  const add={label:T27589.therapyBtn,hint:why||T27589.therapyHint,disabled:!!why,why:why||undefined,fn:()=>{
   if(s.pending[0]===q)s.pending.shift();
   // Нить ссоры закрывается, только когда в окне психолога нажали «Записаться вдвоём» (согласие и деньги — там).
   const o2=show;
   show=function(t2,x2,opts2,...r2){
    show=o2;
    const btn=typeof TX85==='object'?TX85.therapy?.btn:null;
    const l2=(Array.isArray(opts2)?opts2:[]).map(o=>o&&o.label===btn&&typeof o.fn==='function'&&!o.disabled?{...o,fn:(...z)=>{const r=o.fn(...z);mark();return r;}}:o);
    return o2.call(this,t2,x2,l2,...r2);
   };
   try{return therapyMenu85(P);}finally{show=o2;}
  }};
  const list=Array.isArray(opts)?opts.slice():[];
  list.splice(Math.min(1,list.length),0,add);
  return old.call(this,title,String(text||'')+'\n'+T27589.repeatLine,list,...r);
 };
 try{return B27589.quarrelMenu86.call(this,q,P,...a);}finally{show=old;}
};

// ---------- 9. Допуск 295 в другой стране — цена по её ценам ----------
// licQuote295 брал c().cost (страна, где вы живёте): «путь в профессию в Мексике» стоил как в Германии. Цена и
// списание license295 — одна функция (license295 зовёт licQuote295), как feeIn310.
if(B27589.licQuote295)licQuote295=function(id,cc,...rest){
 const q=B27589.licQuote295.call(this,id,cc,...rest);
 try{
  if(q&&cc&&s&&cc!==s.country&&countries[cc]&&typeof licData295==='function'){
   const L=licData295(id,cc),fx=typeof fxRate86==='function'?fxRate86(cc,s.country):1;
   const fee=fin89(countries[cc].cost)*fin89(L.fee)*(Number.isFinite(fx)?fx:1);
   if(fee>0){
    q.fee=fee;
    const was=q.money;q.money=typeof expenseAvailable231==='function'?expenseAvailable231()<fee:fin89(s.cash)<fee;
    if(q.money)q.ready=false;
    else if(was)q.ready=!q.has&&!q.live&&!q.noDiploma&&!q.langShort&&!q.wait&&!q.resid305;
   }
  }
 }catch(e){console.error(e);}
 return q;
};

// ---------- 10. Подпись строки карточки 273 на 360 px ----------
try{
 if(typeof document!=='undefined'&&document.head&&!document.getElementById('fix27589-style')){
  const st=document.createElement('style');st.id='fix27589-style';
  st.textContent='#modal .row273 dt{overflow-wrap:anywhere;hyphens:auto;-webkit-hyphens:auto;min-width:0}';
  document.head.appendChild(st);
 }
}catch(e){}

// ---------- Месяц ----------
if(B27589.advanceMonth)advanceMonth=function(...a){
 const out=B27589.advanceMonth.apply(this,a);
 try{intern89();}catch(e){console.error(e);}
 return out;
};
