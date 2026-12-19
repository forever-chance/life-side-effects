'use strict';
// 375 «Фон II» (числа и тексты — fixes375-data.js). Замер 19.12 (docs/plans/diversity/report-1912.md): своих записей
// «Истории» около 7,6 в год, а фон — зарисовки, мелочи близких, дни рождения, помощь в быту, «Между делами», «Вернулся»,
// «Весточка» — почти половина, и повторяется из жизни в жизнь. Здесь фон урезается; мир идёт как шёл.
//  1. (баг 350, чинится всегда — в fixes350.js) «Как прошло прощание» и запись ребёнка о прощании: близость к умершему
//     проверяется без условия «жив» (close350(p, true)).
//  2. Зарисовки: общий лимит режиссёра 277 — cfg375.sketch.year в год (было 8). «Между делами» (fixes2739 talk),
//     «Вечер с увлечением» (hobby), «Весточка» (nostalgia27527), «Вернулся/Вернулась» (where2781, только close350) —
//     реже; у каждого — свой набор фраз на жизнь (по зерну), и ни одна фраза дважды.
//  3. Мелочи близких (moments59): жизни достаётся треть карточек (по зерну), одна карточка — один раз за жизнь; детские
//     мелочи братьев, сестёр и родни-детей — так же (свои детства героя — как были).
//  4. Жизнь родни через kinChange277 (feed2722 lifeNotes2722, kinNotes2722) и чужие свадьбы marrySoc270 — записью
//     только о самых близких (close350); остальное — рутина (в «Будни»).
//  5. Помощь в быту: «Имя: нужна помощь в быту» — одна запись на ступень потребности человека (далеко или рядом);
//     «Помощь в быту · Имя» (договорённости людей между собой) — рутина; «Помочь сейчас не получается» (housing42) —
//     без записи (итог и так в окне «Предложение»).
//  6. Дни рождения 359/361: из пунктов о партнёре, родителях и близких в месяц виден один — самый близкий (свои дети —
//     всегда); не показанный — не «забыт» (без обиды); «Забыли» — записью только о партнёре и своих детях;
//     «Тихий день рождения» — записью только в круглые даты.
//     Сцены питомцев (petHomeEpisodes81) — реже, каждая — раз за жизнь: иначе они занимали освободившиеся зарисовки.
//  7. «Перекур с коллегами» / «Ещё по одной?»: окно — только если к этой привычке нет склонности «устойчивый» или
//     привычка уже есть; после трёх отказов подряд — не окном, а мыслью 277.1, не чаще раза в полгода.
//  8. Одиночные фразы-повторы («Восстановление завершено», «Дружеский ответ», «Новое знакомство · … — Соседи»,
//     «Не стало питомца», «Работодатель предлагает новые условия») — варианты по h2752.
//  9. Приглашения друзей (social49) и местные события (local99) вместе — не больше cfg375.inv.max за inv.window
//     месяцев; лишнее тихо не создаётся.
// Состояние s.fon375 {v, seen {talk, hobby, nost, back} — показанные фразы (хеши), mc — карточки 59, el — ступени
// помощи в быту по людям, hb — отказы от перекура, inv — тики приглашений}; пишет только ход месяца и запись.
// Продолжение 274 его снимает. Под navigator.webdriver без window.__fon375On всё выключено. Отрисовка не пишет,
// случайные числа игры не тратятся (h2752), деньги и время не трогаются.
const C375=cfg375;
const B375={};
for(const k of ['sketchOpen277','quiet2739','nostalgia27527','w278Return','momentCandidates59','smallMoment59','kinChange277',
 'marrySoc270','log','decisionItems24','pdMiss359','closeMiss361','queueOnce','candidateList2771','socialInvite49',
 'localEvent99','transformLife274'])
 B375[k]=typeof window[k]==='function'?window[k]:null;

function wd375(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on375(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 return !wd375()||!!window.__fon375On;
}
function h375(k){return typeof h2752==='function'?h2752('375|'+k):.5;}
function t375(){return s?.clock?.ticks??0;}
function fin375(x,d=0){return Number.isFinite(+x)?+x:d;}
function st375(){
 const z=s.fon375??={v:1};
 z.seen??={};z.mc??={};z.el??={};z.inv??=[];
 return z;
}
function hk375(t){let h=0;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))|0;return (h>>>0).toString(36);}
function seenOf375(kind){const z=s.fon375;return Array.isArray(z?.seen?.[kind])?z.seen[kind]:[];}
function markSeen375(kind,tpl){
 if(tpl==null)return;
 const L=st375().seen[kind]??=[],h=hk375(tpl);
 if(!L.includes(h)){L.push(h);if(L.length>C375.keep)L.splice(0,L.length-C375.keep);}
}
// Свой набор фраз жизни (доля set по зерну), без уже показанных. Набор пуст — значит всё сказано: записи нет.
function lifeSet375(kind,list,share){
 if(!Array.isArray(list)||!list.length)return [];
 let L=list.filter(t=>h375(kind+'|set|'+t)<share);
 if(!L.length)L=[list[Math.floor(h375(kind+'|one|'+list.length)*list.length)%list.length]];
 const seen=seenOf375(kind);
 return L.filter(t=>!seen.includes(hk375(t)));
}
// {N} {K} {C}, {м|ж} — по полу человека.
function fill375(text,o={},g=null){
 return String(text||'').replace(/\{N\}/g,o.N??'').replace(/\{K\}/g,o.K??'').replace(/\{C\}/g,o.C??'')
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a);
}
function pickV375(list,k){return Array.isArray(list)&&list.length?list[Math.floor(h375(k)*list.length)%list.length]:'';}
function byName375(name){return (s.people||[]).find(p=>p&&p.alive!==false&&p.name===name)||null;}
function close375(p,dead=false){return typeof close350==='function'?close350(p,dead):false;}

// ======================= 2. Зарисовки: общий лимит =======================
if(B375.sketchOpen277)sketchOpen277=function(...a){
 if(on375()&&typeof year277==='function'){try{if(fin375(year277().sk)>=C375.sketch.year)return false;}catch(e){}}
 return B375.sketchOpen277.apply(this,a);
};

// ======================= 2. «Между делами» и «Вечер с увлечением» =======================
// Шанс раз в год ниже; текст — из своего набора жизни и только тот, что ещё не был.
let pend375=null;
if(B375.quiet2739&&typeof N2739!=='undefined')quiet2739=function(kind,...a){
 if(!on375()||!C375[kind]||!N2739[kind])return B375.quiet2739.call(this,kind,...a);
 const N=N2739[kind],p0=N.p,pk=pick2739;let chosen=null;
 N.p=C375[kind].p;
 pick2739=function(list,k){
  if(Array.isArray(list)&&/^(talk|talkkid|ht|htkid)\|/.test(String(k))){
   const r=pk(lifeSet375(kind,list,C375[kind].set),k);chosen=r||null;return r;
  }
  return pk(list,k);
 };
 let n=null;
 try{n=B375.quiet2739.call(this,kind,...a);}
 finally{N.p=p0;pick2739=pk;}
 if(n&&!String(n.text||'').trim())return null;
 if(n)pend375={kind,tpl:chosen};
 return n;
};

// ======================= 2. «Весточка» =======================
function nostPerson375(t){
 if(typeof archived27527!=='function'||typeof orderH2752!=='function')return null;
 const pool=(s.people||[]).filter(p=>p.alive&&archived27527(p)&&p.id!=='player'&&p.age>=(s.age<18?0:16));
 if(!pool.length)return null;
 return orderH2752(pool.map(x=>x.id),'nost27527pick|'+t).map(id=>pool.find(x=>x.id===id))[0]||null;
}
if(B375.nostalgia27527&&typeof nostalgiaVariants27527!=='undefined')nostalgia27527=function(t,...a){
 if(!on375())return B375.nostalgia27527.call(this,t,...a);
 const n=s.nostalgia27527;
 if(n&&t-fin375(n.last,-100)<C375.nost.gap)return;
 if(typeof h2752!=='function'||h2752('nost27527|'+t)>C375.nost.p)return;
 const p=nostPerson375(t);if(!p)return;
 let kind='other';try{kind=nostalgiaKind27527(p);}catch(e){}
 const full=[...(nostalgiaVariants27527[kind]||[]),...(T375.nost[kind]||[])];
 const avail=lifeSet375('nost',full.map(x=>x[1]),C375.nost.set);
 if(!avail.length)return;
 const keep=nostalgiaVariants27527[kind];
 nostalgiaVariants27527[kind]=full.filter(x=>avail.includes(x[1]));
 const was=fin375(s.nostalgia27527?.last,-100);
 try{B375.nostalgia27527.call(this,t,...a);}
 finally{nostalgiaVariants27527[kind]=keep;}
 if(fin375(s.nostalgia27527?.last,-100)===t&&was!==t){
  const txt=String(s.log?.[0]?.text||'');
  const hit=full.find(x=>txt.includes(x[0])||txt.includes(x[1]));
  if(hit)markSeen375('nost',hit[1]);
 }
};

// ======================= 2. «Вернулся / Вернулась» =======================
if(B375.w278Return&&typeof where2781Cfg!=='undefined'&&typeof where2781T!=='undefined')w278Return=function(e,...a){
 if(!on375())return B375.w278Return.call(this,e,...a);
 const C=where2781Cfg,B=where2781T.back,p=e?.p;
 const k=e&&Array.isArray(B[e.k])?e.k:'vac',keep={chance:C.chance,gapAll:C.gapAll},list=B[k];
 const full=[...(list||[]),...(T375.back[k]||[])],avail=lifeSet375('back',full,C375.back.set);
 C.chance=C375.back.chance;C.gapAll=C375.back.gapAll;
 // Не самый близкий или все фразы уже были — записи нет (мысль «позвать» прежняя).
 if(!p||!close375(p)||!avail.length)C.chance=0;
 if(avail.length)B[k]=avail;
 let r=null;
 try{r=B375.w278Return.call(this,e,...a);}
 finally{C.chance=keep.chance;C.gapAll=keep.gapAll;B[k]=list;}
 if(r&&p){try{markSeen375('back',pick2781(avail,'b|'+p.id+'|'+t375()));}catch(er){}}
 return r;
};

// ======================= 2. Сцены питомцев =======================
// Освободившееся место в лимите зарисовок занимали сцены питомцев («Пятно солнца», «Пропавший носок» — раз в два
// года по кругу): реже (доля месяцев pet.p) и каждая сцена — один раз за жизнь.
if(typeof petHomeEpisodes81==='function'&&typeof petScenes277!=='undefined'){
 const base=petHomeEpisodes81;
 petHomeEpisodes81=function(...a){
  if(!on375())return base.apply(this,a);
  if(h375('pet|'+t375())>=C375.pet.p)return;
  const seen=seenOf375('pet'),keep=petScenes277.slice();
  const titles=new Set(keep.map(x=>String(x.title)));
  petScenes277.length=0;petScenes277.push(...keep.filter(x=>!seen.includes(hk375(x.title))));
  const head=s.log?.[0];
  try{return base.apply(this,a);}
  finally{
   petScenes277.length=0;petScenes277.push(...keep);
   const e=s.log?.[0];
   if(e&&e!==head&&titles.has(String(e.title)))markSeen375('pet',e.title);
  }
 };
}

// ======================= 3. Мелочи близких =======================
if(B375.momentCandidates59)momentCandidates59=function(...a){
 const rows=B375.momentCandidates59.apply(this,a);
 if(!on375()||!Array.isArray(rows))return rows;
 const mc=s.fon375?.mc||{};
 // Детские мелочи — свои детства героя как были; у братьев, сестёр, родни-детей — тот же набор и раз за жизнь
 // (иначе «Башня выше колена» приходила по разу о каждом ребёнке в семье).
 const key=r=>(r.kind==='child'?'c:':'')+r.card[0];
 return rows.filter(r=>!Array.isArray(r?.card)||r.kind!=='news'&&!(r.kind==='child'&&r.actor!=='player')||
  h375('mset|'+r.card[0])<C375.mom.share&&fin375(mc[key(r)])<C375.mom.perLife);
};
if(B375.smallMoment59)smallMoment59=function(actor,card,kind,...rest){
 const q=B375.smallMoment59.call(this,actor,card,kind,...rest);
 try{if(q&&on375()&&Array.isArray(card)&&(kind==='news'||kind==='child'&&actor!=='player')){const z=st375(),k=(kind==='child'?'c:':'')+card[0];z.mc[k]=fin375(z.mc[k])+1;}}catch(e){}
 return q;
};

// ======================= 4. Жизнь родни и чужие свадьбы =======================
if(B375.kinChange277)kinChange277=function(title,text,tag,...rest){
 const r=B375.kinChange277.call(this,title,text,tag,...rest);
 if(!r||!on375())return r;
 try{
  // Договорённости людей между собой о помощи — в «Будни».
  if(r==='Помощь в быту')return false;
  const m=/^(.+): (своя жизнь|новости)$/.exec(String(title));
  const p=m?byName375(m[1]):null;
  if(!p||!close375(p))return false;
 }catch(e){}
 return r;
};
let wedMute375=null;
if(B375.marrySoc270)marrySoc270=function(host,partner,w=null,q=null,...rest){
 if(!on375()||!host||!partner||q||['Мать','Отец'].includes(host.role)||close375(host)||close375(partner))
  return B375.marrySoc270.call(this,host,partner,w,q,...rest);
 const keep=wedMute375;wedMute375='Свадьба · '+host.name;
 try{return B375.marrySoc270.call(this,host,partner,w,q,...rest);}finally{wedMute375=keep;}
};

// ======================= 5. Помощь в быту =======================
// Можно ли записать просьбу «нужна помощь в быту»: только на новой ступени потребности человека (о том, кто далеко, —
// как просила задача; о том, кто рядом, — тоже: «Бабушка. Живёт рядом…» приходила записью каждый год). Пункт — как был.
function elderRec375(title){
 const m=/^(.+): нужна помощь в быту$/.exec(String(title));if(!m)return null;
 const q=(s.generations58?.requests||[]).slice().reverse().find(x=>x&&x.title===String(title));
 const p=q?(s.people||[]).find(x=>x.id===q.person):byName375(m[1]);
 if(!p)return null;
 const need=fin375(p.aging58?.need),last=s.fon375?.el?.[p.id];
 return {p,need,ok:last==null||need>fin375(last)};
}

// ======================= 8. Варианты одиночных фраз =======================
function variant375(title,text){
 const T=t375(),tt=String(title),x=String(text??'');
 if(tt==='Восстановление завершено'&&x==='Обычная нагрузка снова доступна.')return pickV375(T375.recover,'rec|'+T);
 if(tt==='Дружеский ответ'){
  const m=/^(.+): приглашение отклонено\.$/.exec(x);
  if(m){const p=byName375(m[1]);return fill375(pickV375(T375.friendly,'fr|'+T+'|'+m[1]),{N:m[1]},p?.gender);}
 }
 if(/^Новое знакомство · /.test(tt)&&x==='Соседи. Теперь можно продолжить общение.')return pickV375(T375.neighbors,'nb|'+T+'|'+tt);
 if(tt==='Работодатель предлагает новые условия'){
  const m=/^([^.]+)\. Можно принять или отклонить в разделе текущей работы\. До согласия условия не меняются\.$/.exec(x);
  if(m)return m[1]+'. '+pickV375(T375.offer,'of|'+T);
 }
 return null;
}
// «Не стало питомца»: варианты в самой строке lifeNotes2722 (её текст идёт в запись через feed2722).
if(typeof lifeNotes2722!=='undefined'){
 const row=lifeNotes2722.find(r=>r&&r[1]==='Не стало питомца'&&typeof r[2]==='function');
 if(row){
  const plain=row[2];
  row[2]=function(a,b,name,...rest){
   if(!on375())return plain.call(this,a,b,name,...rest);
   const p=byName375(name);
   return fill375(pickV375(T375.pet,'pet|'+t375()+'|'+name+'|'+a),{N:name,K:a},p?.gender);
  };
 }
}

// ======================= log: заглушки и пометки =======================
let forgot375=0;
if(B375.log)log=function(title,text,...rest){
 if(!on375()||!s||!Array.isArray(s.log))return B375.log.call(this,title,text,...rest);
 const tt=String(title);
 // 4. Чужая свадьба не о самых близких — без записи.
 if(wedMute375&&tt===wedMute375)return;
 // 6. «Забыли» — записью только о партнёре и своих детях.
 if(forgot375&&/^Забыли · /.test(tt))return;
 // 5. «Помочь сейчас не получается» — итог и так в окне «Предложение».
 if(tt==='Помочь сейчас не получается')return;
 const el=elderRec375(tt);
 if(el&&!el.ok)return;
 const v=variant375(tt,text);
 if(v)text=v;
 const isQ=tt==='Разговор между делами'||tt==='Увлечение на свободный вечер';
 if(isQ)pend375=null;
 const head=s.log[0];
 const out=B375.log.call(this,title,text,...rest);
 const e=s.log[0];
 try{
  if(e&&e!==head){
   if(el)st375().el[el.p.id]=el.need;
   if(isQ&&pend375)markSeen375(pend375.kind,pend375.tpl);
  }
 }catch(er){}
 if(isQ)pend375=null;
 return out;
};

// ======================= 6. Дни рождения 359 / 361 =======================
// Из пунктов «Ожидают ответа» о партнёре (годовщины, день рождения), родителях и близких (361) месяц показывает один —
// самый близкий: партнёр, потом родители, потом близкие по близости. Свои дети (361 k|…) — всегда.
function bdCands375(T,month,year){
 const out=[];
 let P=null;try{P=currentPartner();}catch(e){P=null;}
 try{if(typeof on359==='function'&&on359()&&typeof pdList359==='function')
  for(const x of pdList359(T,month,year)||[])out.push({id:x.key,pr:P&&x.p?.id===P.id?1:2,b:fin375(x.p?.bond)});}catch(e){}
 try{if(typeof on361==='function'&&on361()&&typeof closeCur361==='function')
  for(const x of closeCur361(T)||[])out.push({id:x.key,pr:3,b:fin375(x.p?.bond)});}catch(e){}
 return out;
}
function bdWinner375(T,month,year){
 const L=bdCands375(T,month,year);if(!L.length)return null;
 return L.slice().sort((a,b)=>a.pr-b.pr||b.b-a.b)[0].id;
}
function bdItem375(it){
 const k=it?.ref?.kind,id=String(it?.ref?.id??'');
 return k==='w359'&&/^(pb|an|mt)\|/.test(id)||k==='b361'&&/^c\|/.test(id);
}
if(B375.decisionItems24)decisionItems24=function(...a){
 const list=B375.decisionItems24.apply(this,a);
 if(!on375()||!Array.isArray(list)||!list.some(bdItem375))return list;
 try{
  const w=bdWinner375(t375(),fin375(s.clock.month),s.year);
  if(!w)return list;
  return list.filter(it=>!bdItem375(it)||String(it.ref.id)===w);
 }catch(e){return list;}
};
// Конец месяца: не показанный пункт не «забыт»; показанный о родителе или близком — обида как была, записи нет.
function partnerKey375(p){try{return !!p&&currentPartner()?.id===p.id;}catch(e){return false;}}
if(B375.pdMiss359)pdMiss359=function(x,chosen,...rest){
 if(!on375()||chosen||!x)return B375.pdMiss359.call(this,x,chosen,...rest);
 const w=bdWinner375(t375()-1,fin375(s.clock.month),s.year);
 if(w&&x.key!==w){try{st359().dt[x.key]='q375';}catch(e){}return false;}
 if(partnerKey375(x.p))return B375.pdMiss359.call(this,x,chosen,...rest);
 forgot375++;
 try{return B375.pdMiss359.call(this,x,chosen,...rest);}finally{forgot375--;}
};
if(B375.closeMiss361)closeMiss361=function(e,chosen,...rest){
 if(!on375()||chosen||!e)return B375.closeMiss361.call(this,e,chosen,...rest);
 const w=bdWinner375(t375()-1,fin375(s.clock.month),s.year);
 if(w&&e.key!==w){try{st361().cd[e.key]={how:'q375',t:t375()};}catch(er){}return false;}
 forgot375++;
 try{return B375.closeMiss361.call(this,e,chosen,...rest);}finally{forgot375--;}
};

// «Тихий день рождения» и «в одиночестве» (359) — записью только в круглые даты (было ещё раз в 3–5 лет).
if(typeof bday359==='function'&&typeof wed359Cfg!=='undefined'&&wed359Cfg.bday){
 const base=bday359;
 bday359=function(...a){
  if(!on375())return base.apply(this,a);
  const C=wed359Cfg.bday,keep=C.recGap;C.recGap=[999,999];
  try{return base.apply(this,a);}finally{C.recGap=keep;}
 };
}

// ======================= 7. «Перекур с коллегами» / «Ещё по одной?» =======================
function bent375(kind){try{return typeof habitBent2772==='function'?habitBent2772(s)?.[kind]||null:null;}catch(e){return null;}}
function habitHas375(kind){try{return fin375(habits78()[kind]?.strength)>0;}catch(e){return false;}}
if(B375.queueOnce)queueOnce=function(ev,...rest){
 if(!ev||ev.type!=='habit78'||!['work','social'].includes(ev.context)||!on375()||!['smoke','drink'].includes(ev.kind))
  return B375.queueOnce.call(this,ev,...rest);
 const z=st375(),hb=z.hb??={no:0},T=t375();
 // Прошлое приглашение: привычка была в тот месяц или позже — согласились, иначе отказ.
 const used=k=>{try{return fin375(habits78()[k]?.used,-1);}catch(e){return -1;}};
 if(hb.t!=null&&hb.t!==T){hb.no=used(hb.k)>=hb.t?0:fin375(hb.no)+1;hb.t=null;}
 // После трёх отказов окна нет; снова согласились сами (по мысли или без неё) — счёт сначала.
 if(fin375(hb.no)>=C375.habit.no&&hb.b!=null&&used(hb.k)>=hb.b){hb.no=0;hb.b=null;}
 if(bent375(ev.kind)==='resist'&&!habitHas375(ev.kind))return;
 if(fin375(hb.no)>=C375.habit.no){hb.k=ev.kind;hb.b??=T;return;}
 hb.t=T;hb.k=ev.kind;
 return B375.queueOnce.call(this,ev,...rest);
};
// Мысль вместо окна: та же «соблазн» 277.1 (кнопка «Закурить»/«Выпить»), не чаще раза в полгода.
if(B375.candidateList2771)candidateList2771=function(...a){
 const out=B375.candidateList2771.apply(this,a);
 try{
  if(!on375()||!Array.isArray(out)||s.age<18)return out;
  const hb=s.fon375?.hb,kind=hb?.k;
  if(!hb||fin375(hb.no)<C375.habit.no||!['smoke','drink'].includes(kind))return out;
  if(kind==='smoke'&&!s.job)return out;
  const st=typeof thoughts2771==='function'?thoughts2771():null,T=t375(),key='tempt:375'+kind;
  if(st&&T-fin375(st.own?.[key],-999)<C375.habit.thought)return out;
  try{if(s.cash<habitCost78(kind))return out;}catch(e){}
  out.push({src:'tempt',key,w:1,make:()=>({kind,text:pickV375(T375.habit[kind],'hb|'+T)})});
 }catch(e){}
 return out;
};

// ======================= 9. Приглашения друзей и местные события =======================
function invOk375(){
 const z=s.fon375,T=t375();
 const L=(z?.inv||[]).filter(t=>T-t<C375.inv.window);
 return L.length<C375.inv.max;
}
function invMark375(){const z=st375(),T=t375();z.inv=z.inv.filter(t=>T-t<C375.inv.window);z.inv.push(T);}
if(B375.socialInvite49)socialInvite49=function(...a){
 if(!on375())return B375.socialInvite49.apply(this,a);
 if(!invOk375())return null;
 const q=B375.socialInvite49.apply(this,a);
 if(q)invMark375();
 return q;
};
if(B375.localEvent99)localEvent99=function(...a){
 if(!on375())return B375.localEvent99.apply(this,a);
 if(!invOk375())return;
 const was=s.localEvent99?.id;
 const r=B375.localEvent99.apply(this,a);
 if(s.localEvent99?.id&&s.localEvent99.id!==was)invMark375();
 return r;
};

// ======================= Продолжение 274 =======================
if(B375.transformLife274)transformLife274=function(F,O,...rest){
 const out=B375.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object')delete F.fon375;}catch(e){}
 return out;
};
