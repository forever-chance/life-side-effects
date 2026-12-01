'use strict';
// Сборка 275.23 «Чьё прощание»: на прощание зовут только тех, кому оно близко, и пункт говорит, кто это.
//
// Раньше (events54.js mortalityMonth54): каждая смерть человека, которого вы знали, давала приглашение «Прощание · Имя»
// от самого близкого игроку родственника или друга — даже если тот умершего не знал. В «Ожидают ответа» оставалось
// «Прощание · Мариска Ломбард · Оплата своей части»: кто умер, кем приходится и кто зовёт — не видно.
//
// 1. Кого зовут проститься (funeralTier27523):
//    — родня по древу: родители, дети, братья и сёстры, бабушки и дедушки, внуки, родители партнёра — всегда;
//      остальная родня (тёти, двоюродные, родня партнёра) — если близость от 50;
//    — не родня: друг (от 55), коллега из круга работы (от 55), бывший партнёр, у которого с вами есть общий ребёнок
//      (всегда), любой другой человек с близостью от 65;
//    — партнёр — сам игрок прощание не «посещает»: ему приглашение не нужно (прощание — его дело, наследство и утрата
//      идут своими путями);
//    — фоновое знакомое и родня малознакомого человека — приглашения нет вовсе (277a уже не пишет и крупную запись).
//    Если умерший не близок, а умер родной человек (родитель, ребёнок, брат, сестра, партнёр) того, кто вам близок
//    (родня, друг, коллега, партнёр), — приглашение «поддержать»: по желанию, обычным пунктом на месяц, не чаще раза
//    в полгода; отказ без записи «Вы не пришли».
// 2. Кто зовёт (funeralHost27523): ближайший живой родственник самого умершего — супруг, дети, родители, братья и
//    сёстры, внуки, дедушки и бабушки (по древу от умершего, а не от игрока); игрок — сам родственник — не в счёт.
//    Если из родни в игре никого нет — запасной вариант из тех, кто связан с умершим по древу или по кругу.
//    Хозяин не обязан быть в списке «пригласителей» events54 (близость 40+, роль «Друг/родня»): на время вызова
//    его добавляет обёртка occasionHosts54.
// 3. Подпись пункта: кто умер, кем приходится, кто зовёт и что нужно — «Прощание · Имя · ваша двоюродная тётя»,
//    «Прощание · Имя · мать коллеги Зандиле Дламини»; подсказка — город, цена дороги или своей части и «можно без
//    поездки». q.title (по нему 277 ищет записи) не меняется: подпись только на экране.
// 4. За границей: перед приглашением в поездку проверяется, можно ли поехать (travelWhy52 на пробном приглашении).
//    Нельзя (виза, возраст, хозяин не может ехать и т. п.) — честный пункт «не успеть» без поездки, только
//    «Отправить соболезнования»; можно — прежнее приглашение с кнопкой согласия плюс «Отправить соболезнования».
//    Хозяин-родственник вне узкого списка поездок (invitationAvailable53) допускается: прощание — не прогулка.
// Тест — tools/verify27523_funeral.js.
const base27523={partyCandidate53,offerOccasion54,mortalityMonth54,occasionHosts54,decisionItems24,occasionMenu54,travelInviteMenu53,invitationAvailable53};
const family27523=['Мать','Отец','Брат','Сестра','Ребенок','Сын','Дочь','Бабушка','Дедушка','Внук','Внучка','Приёмный опекун'];
const inlawParents27523=['Свёкор','Свекровь','Тесть','Тёща','Падчерица','Пасынок'];
let extraHost27523=null; // хозяин прощания, которого нет в списке «пригласителей»

function pers27523(id){return s.people.find(p=>p.id===id)||null;}
function graph27523(){try{return typeof kinGraph2757==='function'?kinGraph2757():null;}catch(e){return null;}}
function relFrom27523(rootId,x,g=null){
 try{g??=graph27523();return g&&typeof kinRelation274==='function'?kinRelation274(g,rootId,x.id):null;}catch(e){return null;}
}
function away27523(p){try{return typeof awaySoc270==='function'&&!!awaySoc270(p);}catch(e){return false;}}
function colleague27523(p){
 if(!p)return false;
 if(Object.values(p.contexts48||{}).some(v=>v==='colleague'||v==='mentor'))return true;
 return /^(Коллега|Опытный специалист)/.test(p.occupation||'');
}
function commonChild27523(p){
 return s.people.some(c=>['Ребенок','Сын','Дочь'].includes(c.role)&&((c.bio27?.parents||[]).includes(p.id)||c.parentId===p.id||c.otherParentId===p.id));
}
// Кто из родни умершего ближе: 0 супруг, 1 ребёнок, 2 родитель, 3 брат или сестра, 4 внук, дедушка (null — не ближний круг).
function rank27523(rel){
 if(!rel)return null;
 if(rel.kind==='partner')return rel.status==='former'?null:0;
 if(rel.kind!=='blood')return null;
 const {u,d}=rel;
 if(u===0&&d===1)return 1;
 if(u===1&&d===0)return 2;
 if(u===1&&d===1)return 3;
 if(u===0&&d===2||u===2&&d===0)return 4;
 return null;
}
function nuclear27523(rel){return rel?.kind==='blood'&&rank27523(rel)!==null;}

// Чем умерший (или любой человек) вам приходится: 'self' — ваш партнёр; 'family'; 'kin'; 'close'; null — никем близким.
function funeralTier27523(p){
 if(!p||p.id==='player')return null;
 if(p.role==='Партнер')return 'self';
 const g=graph27523(),rel=relFrom27523('player',p,g),bond=p.bond||0;
 if(rel?.kind==='partner'&&rel.status!=='former')return 'self';
 if(rel?.kind==='blood')return nuclear27523(rel)?'family':bond>=50?'kin':null;
 if(rel?.kind==='spouseKin')return inlawParents27523.includes(rel.label)?'family':bond>=50?'kin':null;
 if(rel?.kind==='inlaw')return bond>=50?'kin':null;
 if(!rel&&family27523.includes(p.role))return 'family'; // старое сохранение без связей в древе
 if(!rel&&['Тетя','Тётя','Дядя','Племянник','Племянница','Потомок'].includes(p.role))return bond>=50?'kin':null;
 if(p.role==='Бывший партнер'||rel?.kind==='partner'){
  if(commonChild27523(p))return 'close';
  return bond>=65?'close':null;
 }
 if(colleague27523(p))return bond>=55?'close':null;
 if(p.role==='Друг')return bond>=55?'close':null;
 if(['Родственник','Партнёр близкого','Партнер близкого'].includes(p.role))return null; // родня кого-то из ваших знакомых, не ваша
 return bond>=65?'close':null;
}
// Тот, кому вы сами близки: к нему идут «поддержать».
function closeToYou27523(p){
 if(!p||!p.alive||p.age<18)return false;
 const t=funeralTier27523(p),bond=p.bond||0;
 return t==='family'&&bond>=40||t==='kin'&&bond>=55||t==='self'&&bond>=40||t==='close';
}

// Ближайший живой родственник умершего (не вы).
function funeralHost27523(dead,tier){
 const g=graph27523();
 let best=null;
 for(const c of s.people){
  if(!c.alive||c.id===dead.id||c.age<18||away27523(c))continue;
  const r=rank27523(relFrom27523(dead.id,c,g));
  if(r===null)continue;
  // При равенстве — тот, кто ближе вам самим (мама, а не дальняя тётя), потом — крепче связь.
  const near=funeralTier27523(c)==='family'?1:0;
  if(!best||r<best.r||r===best.r&&(near>best.near||near===best.near&&(c.bond||0)>(best.p.bond||0)))best={p:c,r,near};
 }
 if(best)return {host:best.p,rank:best.r};
 // Из родни умершего в игре никого: запасной вариант — из «пригласителей» events54 те, кто связан с ним по древу или кругу.
 let pool=[];try{pool=base27523.occasionHosts54().filter(p=>p.id!==dead.id&&!away27523(p));}catch(e){}
 const linked=pool.filter(p=>{
  const rel=relFrom27523(dead.id,p,g);
  if(rel&&rel.kind==='blood'&&rel.u+rel.d<=4)return true;
  const a=Object.keys(dead.contexts48||{}),b=Object.keys(p.contexts48||{});
  return a.some(k=>b.includes(k));
 });
 let pick=null;
 for(const p of linked)if(!pick||(p.bond||0)>(pick.bond||0))pick=p;
 if(!pick&&tier==='close'){
  for(const p of pool)if(p.role==='Друг'&&(p.bond||0)>=55&&(!pick||(p.bond||0)>(pick.bond||0)))pick=p;
 }
 return pick?{host:pick,rank:null}:null;
}
// Умерший вам не близок, а у вашего близкого умер родной.
function supportHost27523(dead){
 const g=graph27523();
 let best=null;
 for(const c of s.people){
  if(!c.alive||c.id===dead.id||c.age<18||away27523(c))continue;
  const r=rank27523(relFrom27523(dead.id,c,g));
  if(r===null||r>3||!closeToYou27523(c))continue;
  if(!best||(c.bond||0)>(best.bond||0))best=c;
 }
 return best;
}
function funeralPlan27523(dead){
 if(!dead||s.dead||s.age<15)return null;
 const tier=funeralTier27523(dead);
 if(tier==='self')return null;
 if(tier){
  const h=funeralHost27523(dead,tier);
  if(h)return {mode:'own',tier,host:h.host};
 }
 const z=events54();
 if(tier===null&&s.age>=18&&s.clock.ticks-(z.support27523??-100)>=6){
  const h=supportHost27523(dead);
  if(h)return {mode:'support',tier:null,host:h};
 }
 return null;
}

// ---------- Подписи ----------
function lc27523(t){t=String(t||'');return /^[А-ЯЁ](?![А-ЯЁ])/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;}
function label27523(p){
 try{
  if(colleague27523(p)&&!['Друг','Партнер'].includes(p.role)&&!relFrom27523('player',p))return 'коллега';
  const l=typeof kinLabel2757==='function'?kinLabel2757(p):'';
  if(['Родственник','Партнёр близкого','Партнер близкого'].includes(l))return p.gender==='f'&&l==='Родственник'?'родственница':lc27523(l);
  if(l)return lc27523(l);
 }catch(e){}
 return lc27523(p?.role||'знакомый');
}
function possessive27523(p){return p?.gender==='f'?'ваша':'ваш';}
function placeOf27523(q){
 const country=q.country,city=q.city;
 return city+(country&&country!==s.country&&typeof travelName103==='function'?' ('+travelName103(country)+')':'');
}
function dead27523(q){return pers27523(q.deceased);}
// Строки пункта: title — подпись, note — что нужно.
function funeralText27523(q){
 const dead=dead27523(q),host=pers27523(q.host);
 if(!dead||!host)return null;
 const hostRole=label27523(host);
 const inv=q.travelInvite&&typeof invite53==='function'?invite53(q.travelInvite):null;
 const place=placeOf27523(q);
 let title,who;
 if(q.support27523){
  let dl='';try{const r=relFrom27523(host.id,dead);dl=r?.label?lc27523(r.label):'';}catch(e){}
  title='Прощание · '+dead.name+' · '+(dl?dl+' ':'близкий человек ')+(hostRole?kinGenitiveWord27523(hostRole)+' ':'')+host.name;
  who=host.name+' ('+hostRole+') зовёт поддержать';
 }else{
  const l=label27523(dead);
  title='Прощание · '+dead.name+' · '+possessive27523(dead)+' '+l;
  who=host.name+' ('+hostRole+') зовёт проститься';
 }
 let need;
 if(q.local){
  need=place+' · '+(q.fee>0?'своя часть '+money(q.fee):'без расходов')+(q.support27523?' · по желанию':'');
 }else if(q.noTrip27523){
  need=place+' · не успеть: '+q.noTrip27523+' · можно отправить соболезнования';
 }else{
  need=place+' · дорога '+money(inv?.quote?.player??q.fee)+' · можно без поездки — отправить слова поддержки';
 }
 return {title,note:who+' · '+need,who,need};
}
function kinGenitiveWord27523(label){try{return typeof kinGenitive2757==='function'?kinGenitive2757(label):label;}catch(e){return label;}}

// ---------- Создание приглашения ----------
function z27523(){const z=events54();z.support27523??=-100;return z;}
function tripWhy27523(host,country,city){
 try{
  if(s.age<18)return ['вы пока не можете ехать одни'];
  if(typeof groupQuote53!=='function'||typeof travelWhy52!=='function')return null;
  const draft={country,city,days:travelDays52(country).includes(3)?3:7,comfort:'standard',party53:[host.id],pay53:'split',host53:host.id};
  const quote=groupQuote53(draft),list=familyTravel53().invitations;
  const probe={id:'probe-27523',host:host.id,pay:'split',home:s.country,homeCity:residenceCity(),draft,quote,signature:groupSignature53(draft),status:'offered',created:s.clock.ticks,expires:s.clock.ticks+1,funeral27523:true,title:'Прощание'};
  list.push(probe);
  try{return travelWhy52({...draft,invite53:probe.id});}finally{list.splice(list.indexOf(probe),1);}
 }catch(e){console.error(e);return null;}
}
// Что мешает поехать, словами для пункта (без «на выбранный бюджет не хватает» — деньги можно найти).
function blockWhy27523(why){
 const hard=(why||[]).filter(w=>!/не хватает|Недостаточно накопленных|Сначала завершите/i.test(w));
 if(!hard.length)return '';
 const w=String(hard[0]).replace(/^[^:]{1,40}: /,'');
 const m=w.match(/(\d+) мес/);
 if(/виз/i.test(w))return 'нужна виза, а её оформление занимает '+(m?m[1]:'несколько')+' мес.; прощание — в этом месяце';
 return lc27523(w);
}
function createFuneral27523(dead){
 if(!dead||dead.funeral27523)return null;
 dead.funeral27523=true;
 const plan=funeralPlan27523(dead);
 if(!plan)return null;
 const host=plan.host,z=z27523();
 const country=dead.country||host.country,city=dead.city18||host.city18||cities[country][0];
 const local=country===s.country&&city===residenceCity();
 let q=null;
 const callBase=()=>{extraHost27523=host;try{return base27523.offerOccasion54.call(null,host,'funeral',false,dead);}finally{extraHost27523=null;}};
 if(local){
  q=callBase();
 }else{
  const why=s.age>=18?tripWhy27523(host,country,city):['вы пока не можете ехать одни'];
  const hard=Array.isArray(why)?blockWhy27523(why):'';
  const fits=host.alive&&host.age>=18;
  if(!hard&&fits)q=callBase();
  if(!q||!q.travelInvite){
   // Поездка не складывается: честный пункт без неё. Если база успела создать приглашение — закрываем его.
   if(q?.travelInvite){const inv=invite53(q.travelInvite);if(inv)inv.status='cancelled';q.travelInvite=null;}
   if(!q){
    q={id:id16('occasion'),host:host.id,kind:'funeral',partner132:null,deceased:dead.id,country,city,local:false,paid:false,status:'offered',created:s.clock.ticks,expires:s.clock.ticks+1,fee:0,title:occasionNames54.funeral+' · '+dead.name};
    z.invitations.push(q);z.invitations=z.invitations.slice(-100);z.hosts[host.id]=s.clock.ticks;
    log(q.title,host.name+' сообщает о прощании: '+city+' · '+countries[country].name+'. Поехать не получится: '+(hard||(fits?'сейчас не складывается':host.name+' не сможет поехать с вами'))+'. Можно отправить соболезнования.','Приглашение',false,{kind:'occasion54',id:q.id});
   }
   q.fee=0;
   q.noTrip27523=hard||(fits?'сейчас поездка не складывается':'вместе с хозяином не поехать');
  }
 }
 if(!q)return null;
 q.funeral27523=true;
 if(plan.mode==='support'){q.support27523=true;z.support27523=s.clock.ticks;}
 const inv=q.travelInvite&&invite53(q.travelInvite);
 if(inv)inv.funeral27523=true;
 save();
 return q;
}

// Отказ от приглашения в поездку на прощание (запись пишет director277.js): по желанию — без записи.
function declineFuneral27523(q,p){
 const o=events54().invitations.find(x=>x.id===q.occasion54);
 if(o?.support27523||q.condolence27523)return null;
 return ['Прощание прошло без вас.','Вы не пришли · '+p.name];
}

// ---------- Обёртки ----------
occasionHosts54=function(...args){
 const r=base27523.occasionHosts54.apply(this,args);
 if(extraHost27523&&!r.includes(extraHost27523))r.push(extraHost27523);
 return r;
};
offerOccasion54=function(host=null,kind=null,paid=null,deceased=null,...rest){
 if(kind==='funeral'&&deceased)return createFuneral27523(deceased);
 return base27523.offerOccasion54.call(this,host,kind,paid,deceased,...rest);
};
// Приглашающих по базе бывает «никого» (пул events54 пуст) — прощание всё равно нужно разобрать.
mortalityMonth54=function(...args){
 let fresh=[];
 try{const z=events54();fresh=s.people.filter(p=>z.known[p.id]===true&&!p.alive&&!z.deaths.includes(p.id));}catch(e){}
 const r=base27523.mortalityMonth54.apply(this,args);
 try{for(const p of fresh)if(!p.funeral27523)createFuneral27523(p);}catch(e){console.error(e);}
 return r;
};
// Хозяин прощания едет с вами, даже если по роли или близости он не из списка «поездок с близкими» (тётя, двоюродный брат).
function funeralHosts27523(){
 const ids=new Set();
 try{for(const q of familyTravel53().invitations)if(q.funeral27523&&['offered','accepted'].includes(q.status))ids.add(q.host);}catch(e){}
 return ids;
}
partyCandidate53=function(p,...rest){
 if(p?.alive&&p.age>=18&&funeralHosts27523().has(p.id))return true;
 return base27523.partyCandidate53.call(this,p,...rest);
};
// Хозяин прощания в поездке: достаточно, что он жив, взрослый и вы дома (узкий список «пригласителей» — для прогулок).
invitationAvailable53=function(q,...rest){
 if(q?.funeral27523){
  const host=living(q.host);
  return !!(q.status==='offered'&&q.expires>s.clock.ticks&&!s.dead&&q.home===s.country&&q.homeCity===residenceCity()&&host&&host.age>=18);
 }
 return base27523.invitationAvailable53.call(this,q,...rest);
};

// «Ожидают ответа»: подпись и подсказка.
decisionItems24=function(...args){
 const items=[...base27523.decisionItems24.apply(this,args)];
 try{
  const have=new Set(items.map(i=>i?.ref?.kind==='occasion54'?i.ref.id:null));
  for(const q of events54().invitations){
   if(!q.funeral27523||q.local||!q.noTrip27523||have.has(q.id)||!occasionAvailable54(q))continue;
   items.push({ref:{kind:'occasion54',id:q.id},q,title:q.title,note:'',expires:q.expires});
  }
  return items.map(i=>{
   const k=i?.ref?.kind;
   let o=null;
   if(k==='occasion54')o=i.q;
   else if(k==='tripInvite53'&&i.q?.occasion54)o=events54().invitations.find(x=>x.id===i.q.occasion54);
   if(!o||o.kind!=='funeral'||!o.funeral27523)return i;
   const t=funeralText27523(o);
   return t?{...i,title:t.title,note:t.note}:i;
  });
 }catch(e){console.error(e);return items;}
};

// ---------- Окно: кто это и «Отправить соболезнования» ----------
function condolence27523(occId){
 const z=events54(),q=z.invitations.find(x=>x.id===occId);
 if(!q||q.status!=='offered'||!q.funeral27523)return false;
 const host=pers27523(q.host),dead=dead27523(q);
 q.status='declined';q.condolence27523=true;
 if(q.travelInvite){const inv=invite53(q.travelInvite);if(inv&&inv.status==='offered')inv.status='declined';}
 if(host&&host.alive){
  try{rel(host,{affection:1,trust:1});remember(host,'Вы отправили слова поддержки: '+(dead?.name||'прощание'));}catch(e){}
  log('Слова поддержки · '+host.name,'Вы отправили слова поддержки: '+host.name+' прощается с человеком по имени '+(dead?.name||'—')+'. Приехать не получилось, но вы были рядом.','Общение');
 }
 save();render();
 return true;
}
function funeralOf27523(inviteOrOcc,isInvite){
 const z=events54();
 return isInvite?z.invitations.find(x=>x.id===inviteOrOcc.occasion54):inviteOrOcc;
}
function wrapShow27523(o,fn){
 const old=show;
 show=function(title,text,opts,...rest){
  try{
   const t=funeralText27523(o);
   if(t){
    title=t.title;
    if(typeof nextDetail20==='object'&&nextDetail20?.sections&&typeof section20==='function'){
     const dead=dead27523(o),host=pers27523(o.host);
     nextDetail20.sections=[section20('Прощание',[fact20('Кто умер',dead?.name||'—'),fact20('Кем приходится',dead?label27523(dead):'—'),fact20('Кто зовёт',host?host.name+' ('+label27523(host)+')':'—'),fact20('Где',placeOf27523(o)),...(o.support27523?[fact20('Как',' по желанию — прийти поддержать')]:[]),...(o.noTrip27523?[fact20('Не успеть',o.noTrip27523)]:[])]),...nextDetail20.sections];
    }
    text=(o.local||o.noTrip27523?t.title.replace(/^Прощание · /,'')+'. '+t.who+'. '+t.need+'.':t.who+'. '+t.need+'.');
    if(Array.isArray(opts)){
     const mine={label:'Отправить соболезнования',hint:'Написать слова поддержки, не приезжая',fn:()=>condolence27523(o.id)};
     const idx=opts.findIndex(x=>x&&typeof x.label==='string'&&/^Отказаться/.test(x.label));
     const list=[...opts];
     if(o.noTrip27523){list.length=0;list.push(mine,{label:'Закрыть без ответа',hint:'Приехать всё равно не получится',fn:()=>{if(o.status==='offered'){o.status='declined';save();render();}}});}
     else if(idx>=0)list.splice(idx,0,mine);
     else list.push(mine);
     opts=list;
    }
   }
  }catch(e){console.error(e);}
  return old.call(this,title,text,opts,...rest);
 };
 try{return fn();}finally{show=old;}
}
occasionMenu54=function(id,...rest){
 const o=events54().invitations.find(x=>x.id===id);
 if(!o?.funeral27523||o.travelInvite&&invite53(o.travelInvite))return base27523.occasionMenu54.call(this,id,...rest);
 return wrapShow27523(o,()=>base27523.occasionMenu54.call(this,id,...rest));
};
travelInviteMenu53=function(id,...rest){
 const inv=typeof invite53==='function'?invite53(id):null,o=inv?.funeral27523?events54().invitations.find(x=>x.id===inv.occasion54):null;
 if(!o?.funeral27523)return base27523.travelInviteMenu53.call(this,id,...rest);
 return wrapShow27523(o,()=>base27523.travelInviteMenu53.call(this,id,...rest));
};
// Для проверок.
window.funeral27523={tier:funeralTier27523,plan:funeralPlan27523,text:funeralText27523,condolence:condolence27523,close:closeToYou27523};
