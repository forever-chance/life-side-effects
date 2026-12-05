'use strict';
// Сборка 275.7: «кто это» одним помощником по древу 274 и просьбы родни о помощи в быту.
//  1. kinLabel2757(p) — единственное место, где игра говорит, кем человек вам приходится: по древу (kinRelation274), а если
//     древо ничего не добавляет — по хранимой роли (roleWord2731: пол, ё). Хранимые p.role не меняются. Им пользуются
//     карточка человека («Родство», строка под именем), список «Люди», древо, список семьи, склонение roleGenitive268
//     («Живёте у жены двоюродного брата») и запись о смерти в «Истории»; двоюродные, свёкры и тёщи, муж тёти, племянница,
//     прабабушка называются одинаково везде. Муж или жена двоюродной сестры — «Муж двоюродной сестры», а не «родственницы».
//  2. Просьба о помощи в быту (aging58 elder58): у родни рядом она приходит с вариантами «помочь самому, оплатить помощника,
//     договориться»; у родни в другом городе или стране — только «оплатить» или «договориться с кем-то рядом» (кнопки
//     «Помогать самому · …» нет); у друзей и знакомых — сообщение без обязательства: не пункт «Ожидают ответа», в окне
//     человека нет кнопок ухода. Часы ухода в неделе 276 считаются, как прежде, только при уходе «сам» (elderSelfHours58).
// Подписи кнопок, которые ловятся по точной подписи («Помогать самому · N ч/нед.», «Нанять помощника · …», «Обсудить
// помощника за счёт близкого», «Договориться с родственником · …», «Не сейчас», «Семья и поколения»), не меняются.
// Подключается перед windows273.js (окно «возраст и помощь» отдаёт свои варианты окнам-карточкам уже отфильтрованными).

// ---------- 1. Родство по древу ----------

const GENERIC2757=new Set(['Родственник','Партнёр близкого','Партнер близкого']);
// Не-родня по хранимой роли: никогда не «родня», даже если древо что-то нашло (бывшие, работники, клиенты).
const NOTKIN2757=new Set(['Друг','Знакомый','Знакомство','Бывший партнер','Друг ребёнка','Клиент','Сотрудник своего дела','Няня','Подопечный','Родитель воспитанника','Воспитатель детского дома','Покупатель','Заказчик','Гость','Ученик','Зритель','Хозяин питомца','Турист']);

// Родительный падеж подписи родства: «Двоюродная сестра» → «двоюродной сестры», «Сестра по маме» → «сестры по маме»,
// «Жена брата» → «жены брата», «Родня жены» → «родни жены». Только слова, которые дают kinTitle274, kinRelation274 и
// roleWord2731, — не общий склонятор.
const genExc2757={'мать':'матери','дочь':'дочери','отец':'отца','свёкор':'свёкра','тесть':'тестя','зять':'зятя','свекровь':'свекрови','тёща':'тёщи',
 'невестка':'невестки','мачеха':'мачехи','отчим':'отчима','падчерица':'падчерицы','пасынок':'пасынка','родня':'родни','дядя':'дяди','тётя':'тёти','тетя':'тёти',
 'жена':'жены','муж':'мужа','партнёр':'партнёра','партнёрша':'партнёрши','бывшая':'бывшей','бывший':'бывшего','дедушка':'дедушки','бабушка':'бабушки',
 'ребёнок':'ребёнка','ребенок':'ребёнка','внук':'внука','внучка':'внучки','сын':'сына','брат':'брата','сестра':'сестры'};
function genWord2757(w){
 if(genExc2757[w])return genExc2757[w];
 if(/ая$/.test(w))return w.slice(0,-2)+'ой';
 if(/яя$/.test(w))return w.slice(0,-2)+'ей';
 if(/(ый|ой)$/.test(w))return w.slice(0,-2)+'ого';
 if(/ий$/.test(w))return w.slice(0,-2)+'его';
 if(/[гкхжшчщ]а$/.test(w))return w.slice(0,-1)+'и';
 if(/а$/.test(w))return w.slice(0,-1)+'ы';
 if(/я$/.test(w))return w.slice(0,-1)+'и';
 if(/ь$/.test(w))return w.slice(0,-1)+'и';
 if(/[аеёиоуыэюя]$/.test(w))return w;
 return w+'а';
}
function kinGenitive2757(label){
 const words=String(label||'').toLowerCase().split(' ').filter(Boolean);
 if(!words.length)return '';
 const by=words.indexOf('по');
 let end=by<0?words.length:by;
 // «Жена брата», «Бывший муж сестры», «Родня жены»: меняются только слова до головного, хвост уже в родительном.
 const head=words.findIndex(w=>['жена','муж','партнёрша','партнёр','родня'].includes(w));
 if(head>=0&&head<end-1)end=head+1;
 return [...words.slice(0,end).map(genWord2757),...words.slice(end)].join(' ');
}

// Граф семьи строится на каждое окно списка заново, а подписей в нём 150: держим его, пока не поменялись месяц, число людей,
// союзы и пары.
let graphCache2757=null;
function kinGraph2757(){
 const sig=[s.saveId,s.clock?.ticks,s.people.length,s.family27?.unions?.length||0,s.people.reduce((n,p)=>n+(p.married?1:0)+(p.divorced?2:0)+(p.alive===false?4:0)+(p.role==='Партнер'?8:0),0)].join('|');
 if(graphCache2757&&graphCache2757.s===s&&graphCache2757.sig===sig)return graphCache2757.g;
 const g=kinGraph274(s);
 graphCache2757={s,sig,g};
 return g;
}
function kinRelation2757(p,g=null){
 if(!p?.id||p.id==='player'||!s?.people||typeof kinGraph274!=='function'||typeof kinRelation274!=='function')return null;
 try{return kinRelation274(g||kinGraph2757(),'player',p.id);}catch(e){console.error(e);return null;}
}
function roleBase2757(p){
 const r=typeof roleWord2731==='function'?roleWord2731(p):String(p?.role||'');
 return r==='Тетя'?'Тётя':r;
}
// Кем человек приходится вам — именительный падеж, по полу, с ё. Роль в игре не меняется.
function kinLabel2757(p,g=null){
 if(!p)return '';
 const base=roleBase2757(p);
 if(typeof sideRelationship63==='function'&&sideRelationship63(p.id))return base;
 if(typeof former2731==='function'&&former2731(p))return base;
 if(NOTKIN2757.has(p.role)&&p.role!=='Бывший партнер')return base; // бывшая жена по древу — «Бывшая жена», а не «Бывшая партнёрша»
 const rel=kinRelation2757(p,g);
 if(!rel||rel.kind==='self'||!rel.label)return base;
 // Общая роль («Родственник», «Партнёр близкого») — только древо знает, кто это; точная роль («Сестра», «Тётя», «Партнёр»)
 // уточняется тем, что древо знает больше («Сестра по маме», «Бывшая жена»), если роль в игре и по древу одна.
 if(GENERIC2757.has(p.role))return rel.label;
 if(rel.role===p.role&&rel.label!==rel.role)return rel.label;
 return base;
}
// Ближний круг по древу и роли: можно ли говорить об уходе как о семейном деле.
function relative2757(p,g=null){
 if(!p||p.id==='player')return false;
 if(NOTKIN2757.has(p.role))return false;
 if(typeof kinRoles27!=='undefined'&&kinRoles27.includes(p.role)||['Тетя','Тётя','Дядя','Партнер','Партнёр близкого','Приёмный опекун'].includes(p.role)||p.married)return true;
 const rel=kinRelation2757(p,g);
 return !!rel&&rel.kind!=='self'&&!(rel.kind==='partner'&&rel.status==='former');
}

// Подпись родства 274: считается по древу для любого человека (раньше — только у перенесённых из прошлой жизни, p.kin274).
// Возвращает подпись, только если она точнее роли («Двоюродная сестра» вместо «Родственник») или человек перенесён из прежней жизни (p.kin274); иначе пусто, как раньше.
kinLabel274=function(p,g=null){
 if(!p||!s?.people)return '';
 const l=kinLabel2757(p,g),b=roleBase2757(p);
 return l&&(p.kin274||l!==b)?l:'';
};
// «Муж двоюродной сестры» вместо «Муж родственницы»: родительный берётся от подписи, а не от хранимой роли.
kinPartnerLabel274=function(x,y,yTitle,link){
 const f=x.gender==='f',current=link.status!=='former';
 if(current&&(yTitle.role==='Мать'||yTitle.role==='Отец'))return f?'Мачеха':'Отчим';
 if(current&&link.married&&['Ребенок','Брат','Сестра','Внук','Внучка'].includes(yTitle.role))return f?'Невестка':'Зять';
 const prefix=link.status==='former'?(link.married?(f?'Бывшая жена':'Бывший муж'):(f?'Бывшая партнёрша':'Бывший партнёр')):link.married?(f?'Жена':'Муж'):(f?'Партнёрша':'Партнёр');
 return prefix+' '+(yTitle.label&&yTitle.role!=='Вы'?kinGenitive2757(yTitle.label):roleGenitive268({role:yTitle.role,gender:y.gender}));
};
// Склонение роли в «Живёте у …», «Будет жить у …»: у «Родственника» и «Партнёра близкого» роль пустая — берём подпись.
const roleGenBase2757=roleGenitive268;
roleGenitive268=function(p){
 if(p&&GENERIC2757.has(p.role)&&p.id&&s?.people){
  const real=s.people.find(x=>x.id===p.id);
  if(real){const l=kinLabel2757(real);if(l&&!GENERIC2757.has(l))return kinGenitive2757(l);}
 }
 return roleGenBase2757.call(this,p);
};

// «Семья и поколения» (aging58): в подписи «Имя · Роль» роль — та же подпись, что в карточке. Кнопка и её обработчик прежние.
const generationsBase2757=generationsMenu58;
generationsMenu58=function(...args){
 const old=show;
 show=function(title,text,opts,...rest){
  const list=Array.isArray(opts)?opts.map(o=>{
   const p=o&&s?.people?.find(x=>o.label===x.name+' · '+x.role);
   const l=p&&kinLabel2757(p);
   return l&&l!==p.role?{...o,label:p.name+' · '+l}:o;
  }):opts;
  return old.call(this,title,text,list,...rest);
 };
 try{return generationsBase2757.apply(this,args);}finally{show=old;}
};

// Список «Люди»: подпись над именем — та же, что в карточке. «Тайный партнёр» и прочее kinLabel2757 берёт из roleWord2731.
const npcCardBase2757=npcCard;
npcCard=function(p,...args){
 const html=npcCardBase2757.call(this,p,...args);
 if(!p||p.id==='player')return html;
 return html.replace(/<div class="eyebrow">([^<]*)<\/div>/,(m,inner)=>{
  const parts=inner.split(' · '),age=esc(years(p.age)),i=parts.indexOf(age);
  if(i<1)return m;
  const label=kinLabel2757(p);
  if(!label)return m;
  const tail=parts.slice(i).filter(x=>!(x==='супруг'));
  return '<div class="eyebrow">'+[esc(label),...tail].join(' · ')+'</div>';
 });
};
// «Семья»: подсказка под именем в списке родителей, братьев и сестёр, бабушек и дедушек.
familyContacts65=function(group){
 menu65(group.label,group.list.map(p=>[p.name,()=>personDetail(p.id),kinLabel2757(p)]));
};
// Древо: у тех, кто не переносился из другой жизни (p.kin274), подпись под именем тоже по древу.
const treeCardBase2757=treeCard90;
treeCard90=function(graph,id,pos){
 const html=treeCardBase2757.call(this,graph,id,pos);
 const p=graph?.people?.get?.(id);
 if(!p||id==='player'||p.kin274||p.married||p.divorced||!p.id)return html;
 const real=s.people.find(x=>x.id===p.id);
 if(!real)return html;
 const label=kinLabel2757(real);
 return label&&label!==roleBase2757(real)?html.replace(/<small>[^<]*<\/small>/,'<small>'+esc(label)+'</small>'):html;
};
// «Истории»: запись об утрате называет, кем был человек, так же, как карточка («Двоюродная сестра, 83 года.»).
const logBase2757=log;
log=function(title,text,tag,major,...rest){
 if(tag==='Утрата'&&typeof title==='string'&&typeof text==='string'&&/^Умер(?:ла)? /.test(title)&&s?.people){
  const name=title.replace(/^Умер(?:ла)? /,''),p=s.people.find(x=>x.name===name&&x.alive===false&&text.startsWith(String(x.role)+', '));
  if(p){const label=kinLabel2757(p);if(label&&label!==p.role)text=label+text.slice(String(p.role).length);}
 }
 return logBase2757.call(this,title,text,tag,major,...rest);
};

// ---------- 2. Просьбы о помощи в быту ----------

function cap2757(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
// Новая просьба (aging58 elderCareMonth58 → log с {kind:'elder58'}) пишется по правилам 275.7; взрослые просьбы детей и
// подростков (teen270) не трогаем. Просьбы друзей и знакомых — сообщением, и пункта «Ожидают ответа» у них нет.
const elderMonthBase2757=elderCareMonth58;
elderCareMonth58=function(p,...rest){
 const prev=log,silent=[];
 log=function(title,text,tag,major,ref,...more){
  if(ref?.kind==='elder58'&&p?.alive){
   const q=generations58().requests.find(r=>r.id===ref.id);
   if(q&&!q.teen270){
    const label=cap2757(kinLabel2757(p));
    if(!relative2757(p)){
     silent.push(q.id);
     return prev.call(this,p.name+': стало трудно по хозяйству',label+'. Признаётся, что по дому всё тяжелее. Вы ничего не должны: можно просто позвонить или зайти в гости.',tag||'Семья',false);
    }
    const text2=elderLocal58(p)
     ?label+'. Живёт рядом с вами: можно помогать '+(s.gender==='f'?'самой':'самому')/* 275.75 */+', оплатить помощника или договориться с родными.'
     :label+'. Живёт далеко от вас: приезжать каждую неделю не получится. Можно оплатить помощника или договориться с кем-то рядом.';
    return prev.call(this,title,text2,tag,major,ref,...more);
   }
  }
  return prev.call(this,title,text,tag,major,ref,...more);
 };
 try{return elderMonthBase2757.call(this,p,...rest);}
 finally{
  log=prev;
  // Убираем уже после обёртки notices270: её «не больше одной просьбы в месяц» смотрит на число просьб.
  if(silent.length){const z=generations58();z.requests=z.requests.filter(q=>!silent.includes(q.id));}
 }
};
// Старые просьбы друзей и знакомых (сохранения до 275.7) в «Ожидают ответа» не показываются.
const elderActiveBase2757=decisionActive24;
decisionActive24=function(ref,...rest){
 const ok=elderActiveBase2757.call(this,ref,...rest);
 if(ok&&ref?.kind==='elder58'){
  const q=typeof decisionRecord24==='function'?decisionRecord24(ref):null,p=q&&living(q.person);
  if(p&&!relative2757(p))return false;
 }
 return ok;
};
// В «Ожидают ответа» под просьбой — кто это и что можно сделать: рядом — помочь, оплатить, договориться; далеко — оплатить
// или договориться.
const elderItemsBase2757=decisionItems24;
decisionItems24=function(...args){
 const items=elderItemsBase2757.apply(this,args);
 if(!s||s.dead)return items;
 return items.map(i=>{
  if(i.ref?.kind!=='elder58'||!i.q)return i;
  const p=living(i.q.person);
  if(!p)return i;
  const label=kinLabel2757(p);
  if(i.q.teen270)return {...i,note:label+' · '+i.note};
  return {...i,note:label+' · '+(elderLocal58(p)?'Помочь, оплатить или договориться':'Оплатить или договориться с кем-то рядом')};
 });
};
// Окно «… · возраст и помощь»: у родни в другом городе кнопки «Помогать самому» нет (а не серая), у не-родни — нет
// никаких кнопок ухода, кроме «Остановить помощь» для договорённостей старых сохранений.
const careWords2757=[/^Помогать сам(ому|ой) · / /* 275.75 */,/^Нанять помощника · /,/^Договориться с родственником · /,/^Обсудить помощника за счёт близкого$/];
const elderMenuBase2757=elderMenu58;
elderMenu58=function(id,...rest){
 const p=living(id);
 if(!p)return elderMenuBase2757.call(this,id,...rest);
 const old=show,rel=relative2757(p),near=elderLocal58(p);
 show=function(title,text,opts,...more){
  let list=Array.isArray(opts)?opts:[];
  if(!rel)list=list.filter(o=>!careWords2757.some(re=>re.test(String(o?.label||''))));
  else if(!near)list=list.filter(o=>!careWords2757[0].test(String(o?.label||'')));
  if(rel&&!near&&!text&&s.age>=18&&agingPerson58(p).need)text='Вы живёте далеко: приезжать каждую неделю не получится. Можно оплатить помощника или договориться с кем-то рядом.';
  if(!rel&&!text)text='Вы ничего не должны: это решают семья и сам человек. Можно просто позвонить или зайти в гости.';
  return old.call(this,title,text,list,...more);
 };
 try{return elderMenuBase2757.call(this,id,...rest);}finally{show=old;}
};
