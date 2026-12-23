'use strict';
// 419 «Наследство — карточкой» (жалоба владелицы 22.12: окно «Наследство · Имя» — простыня строк «Чья история /
// Состояние / Накопления / Долги 0 / Непокрытые 0 / Ваша доля», кнопки далеко внизу, «×» плавает над строками).
// 1) Окно дела о наследстве (estateCaseMenu58 со всеми обёртками: 270 — опекун до 18, 275.82 — фонд, 341 — налог) —
//    карточка 273 (kind 'estate419'): наверху — кто это вам (kinLabel2757: «Отец — Элиас Винтер»), когда умер, состояние
//    дела; строка «Вам достанется» — деньги по вашей доле за вычетом налога 341 (ровно то, на что вырастет счёт после
//    «Принять свою долю»: claimEstate58 кладёт distributable × доля по курсу (localAmount16), 341 сразу снимает налог —
//    taxPreview341, та же формула), доля имущества, питомец, долги умершего — только если они не нулевые; главные
//    кнопки — «Принять свою долю» и «Отказаться от своей доли» в один ряд; «Все семейные дела» и «Имущество · …» —
//    внизу; прежняя таблица целиком (накопления на дату смерти, долги, непокрытые, все наследники с долями, порядок
//    наследования) — в «Подробнее → Все условия», наследники и «почему ваша доля такая» — в «Подробнее».
//    Подписи вариантов, порядок и choose(i) прежние: двигаются узлы (windows273).
//    «×»: в «Масле» полоса закрытия (.modal-closebar38) — sticky с прозрачным фоном; длинное окно прокручивалось,
//    и тёмный квадрат «×» висел поверх строк. Своей разметки заголовка у окна нет — карточка короче экрана на широком
//    экране, и «×» стоит там же, где во всех карточках.
// 2) Правда о наследниках (heirs58): 100% у героя — законно (единственный ребёнок у родителей, которые не жили вместе;
//    супруг без детей; внук вместо умершего родителя). Нашлась обратная дыра: брат или сестра героя без супруга, детей
//    и живых родителей — наследство уходило «Общественному фонду» или другим братьям и сёстрам, а героя (его нет
//    в s.people) порядок не видел. Теперь герой — наследник наравне с ними (обёртка heirs58, только для родных братьев
//    и сестёр героя по древу или роли). Под navigator.webdriver — только с window.__fix419On.
// Отрисовка и окно не пишут в s, Math.random не тратится, верхних let/var нет.
const B419={};
for(const k of ['estateCaseMenu58','heirs58'])B419[k]=typeof window[k]==='function'?window[k]:null;
function on419(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix419On;}catch(e){return false;}}
function fin419(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill419(t,m){return String(t||'').replace(/\{(\w+)\}/g,(a,k)=>m&&m[k]!=null?String(m[k]):a);}
function money419(v){try{return money(v);}catch(e){return String(Math.round(fin419(v)));}}
function pct419(p){return Math.round(fin419(p)*100)+'%';}
function local419(v,cc){try{return typeof localAmount16==='function'?fin419(localAmount16(v,cc)):fin419(v);}catch(e){return fin419(v);}}
function months419(n){n=Math.max(0,Math.round(fin419(n)));try{return typeof span273==='function'?span273(n):n+' мес.';}catch(e){return n+' мес.';}}
function dead419(q){return q&&q.person!=='player'?(s.people||[]).find(p=>p&&p.id===q.person)||null:null;}
// kinLabel2757 спрашивает о тайных связях 63 — romanceState18 заводит s.romance18, если его не было. Окно не пишет: убираем.
function kin419(p){const had=!!s&&'romance18' in s;try{return p&&typeof kinLabel2757==='function'?String(kinLabel2757(p)||''):'';}catch(e){return '';}finally{if(s&&!had)delete s.romance18;}}
function heroParents419(){try{return typeof heroParents58==='function'?heroParents58():[];}catch(e){return [];}}
// Родной брат или сестра героя: общий родитель по древу или роль.
function heroSib419(p){
 if(!p||p.id==='player')return false;
 if(['Брат','Сестра'].includes(p.role))return true;
 const P=heroParents419();
 return P.length>0&&(p.bio27?.parents||[]).some(x=>P.includes(x));
}
// ---------- 2. Наследники: брат или сестра героя без супруга, детей и родителей ----------
if(B419.heirs58)heirs58=function(id,...a){
 const rows=B419.heirs58.call(this,id,...a);
 try{
  if(id==='player'||!on419()||!s||s.dead||!Array.isArray(rows))return rows;
  if(rows.some(r=>r&&r.person==='player'))return rows;
  const p=estatePerson58(id);if(!heroSib419(p))return rows;
  // Порядок 58: супруг, потомки, родители, братья и сёстры. Герой добавляется только там, где дошло до братьев и сестёр.
  if(spouse58(id))return rows;
  if(familyChildren58(id).some(k=>descendantsShares58(k).length))return rows;
  if((p.bio27?.parents||[]).some(x=>estateAlive58(x)))return rows;
  if(['Брат','Сестра'].includes(p.role)&&heroParents419().some(x=>estateAlive58(x)))return rows;
  const sib=rows.filter(r=>r&&r.person!=='community'),n=sib.length+1;
  return [...sib.map(r=>({...r,share:1/n})),{person:'player',share:1/n}];
 }catch(e){console.error(e);return rows;}
};

// ---------- 1. Окно — карточка ----------
// Что достанется, если сейчас нажать «Принять свою долю». Только чтение.
function get419(q,h){
 const cc=q.country,cash=fin419(q.distributable)*fin419(h.share),cashL=local419(cash,cc);
 const assets=[];
 for(const cl of q.claims||[]){
  let A=null;try{A=estateAsset58(cl.asset);}catch(e){}
  const held=fin419(A?.owners?.['estate:'+q.id]),part=fin419(cl.share)*fin419(h.share);
  if(!A||part<=1e-9||held+1e-7<part)continue;
  let label='';try{label=estateAssetLabel58(A);}catch(e){}
  assets.push({label,part});
 }
 let tax=null;
 try{if(q.v341&&typeof lab341==='function'&&lab341()&&typeof taxPreview341==='function')tax=taxPreview341(q);}catch(e){tax=null;}
 tax=fin419(tax);if(tax<.5)tax=0;
 return {cashL,assets,tax,net:cashL-tax};
}
function heirName419(h){
 if(h.person==='player')return T419.me;
 if(h.person==='community')return T419.community;
 let p=null;try{p=estatePerson58(h.person);}catch(e){}
 const k=p&&p.role?kin419(p):'';
 return (p?.name||T419.heirFallback)+(k?' ('+k.toLowerCase()+')':'');
}
function why419(q,h,p){
 if(!h||!(fin419(h.share)>0))return '';
 let w='other';
 try{
  if(p&&(['Мать','Отец'].includes(p.role)||heroParents419().includes(p.id)))w='child';
  else if(p&&spouse58(p.id)==='player')w='spouse';
  else if(p&&heroSib419(p))w='sib';
  else if(p)w='grand';
 }catch(e){}
 const all=fin419(h.share)>=.999;
 if(w==='grand'||w==='sib')return T419.why[w]+(all?'':T419.whyPart);
 return (T419.why[w]||'')+(all?T419.whyAll:T419.whyPart);
}
function card419(q,ctx){
 const p=dead419(q),h=(q.heirs||[]).find(x=>x&&x.person==='player')||null;
 const labels=(ctx.opts||[]).filter(o=>o&&!o.hidden&&typeof o.label==='string').map(o=>o.label);
 const has=l=>labels.includes(l);
 const ACC='Принять свою долю',DEC='Отказаться от своей доли',ALL='Все семейные дела';
 // Кто это и когда.
 let sub='';
 if(q.person==='player')sub=T419.own;
 else{
  const k=kin419(p);
  sub=fill419(k?T419.who:T419.whoName,{K:k,N:q.name});
  let w='';try{w=typeof inMonth273==='function'?inMonth273(fin419(p?.died54?.tick,fin419(q.created))):'';}catch(e){}
  if(w)sub+=fill419(p?.gender==='f'?T419.diedF:T419.diedM,{W:w});
 }
 // Состояние.
 const T=s.clock?.ticks??0;let status=null;
 const heldRow=(ctx.detail?.sections||[]).flatMap(g=>g.rows||[]).find(r=>r&&r.label==='До 18 лет долю хранит');
 const held=!!(h&&h.held270&&h.released270==null);
 if(q.status==='preparing')status={text:fin419(q.ready)-T>0?fill419(T419.prep,{M:months419(fin419(q.ready)-T)}):T419.prepNow,tone:'wait'};
 else if(!h)status={text:q.status==='settled'?T419.settled:T419.notHeir,tone:'wait'};
 else if(held)status={text:fill419(T419.held,{G:heldRow?.value||T419.guardian}),tone:'wait'};
 else if(h.status==='accepted')status={text:T419.accepted,tone:'ok'};
 else if(h.status==='declined')status={text:T419.declined,tone:'bad'};
 else if(T>fin419(q.expires,1e9))status={text:T419.late,tone:'bad'};
 else{let d='';try{d=untilMonth273(q.expires);}catch(e){}status={text:fill419(T419.ready,{D:d}),tone:'wait'};}
 // Строки наверху.
 const rows=[];
 if(q.status==='preparing'){
  rows.push({label:T419.rowEst,value:money419(local419(q.openingCash,q.country)),note:T419.estNote});
 }else if(held){
  rows.push({label:T419.rowHeld,value:money419(local419(fin419(h.cash),q.country))+(q.claims?.length?T419.andAssets:''),note:T419.heldNote});
 }else if(h&&h.status==='accepted'){
  rows.push({label:T419.rowGot,value:money419(local419(fin419(h.cash),q.country)),note:fin419(h.tax341)>=.5?fill419(T419.noteTaxIn,{S:money419(local419(h.tax341,q.country))}):''});
 }else if(h&&h.status==='pending'&&fin419(h.share)>0){
  const g=get419(q,h);
  const notes=[fin419(h.share)>=.999?T419.noteAll:fill419(T419.noteShare,{P:pct419(h.share)})];
  let value;
  if(g.net>=.5)value=fill419(T419.onAccount,{S:money419(g.net)})+(g.assets.length?T419.andAssets:'');
  else value=g.assets.length?T419.onlyAssets:g.tax>0?fill419(T419.onAccount,{S:money419(0)}):T419.nothing;
  if(g.tax>0&&g.net>=0)notes.push(fill419(T419.noteTaxIn,{S:money419(g.tax)}));
  rows.push({label:T419.rowGet,value,note:notes.join(' · ')});
  if(g.tax>0&&g.net<0){
   const over=-g.net,now=Math.min(over,Math.max(0,fin419(s.cash)));
   rows.push({label:T419.rowTax,value:money419(g.tax),note:over-now>=.5?fill419(T419.taxBill,{S:money419(now),R:money419(over-now)}):fill419(T419.taxOver,{S:money419(over)})});
  }
  for(const A of g.assets)rows.push({label:T419.rowAsset,value:fill419(T419.assetPart,{L:A.label,P:pct419(A.part)})});
 }
 // Питомец умершего ищет дом.
 try{
  for(const o of (estates58().petOffers||[]).filter(o=>o&&o.estate===q.id&&o.status==='offered')){
   const r=petOfferRecord58(o);if(r?.pet?.name)rows.push({label:T419.rowPet,value:fill419(T419.petNote,{L:r.pet.name})});
  }
 }catch(e){}
 // Долги — только если были.
 const debt=fin419(q.debtTotal??(q.debts||[]).reduce((n,d)=>n+fin419(d.amount),0)),unpaid=fin419(q.unpaid);
 if(q.status!=='preparing'&&debt>=.5)rows.push({label:T419.rowDebt,value:money419(local419(debt,q.country)),note:unpaid>=.5?fill419(T419.debtUnpaid,{S:money419(local419(unpaid,q.country))}):T419.debtPaid});
 // «Подробнее»: наследники и почему ваша доля такая.
 const more=[];
 if((q.heirs||[]).length)more.push({title:T419.heirsTitle,text:q.heirs.map(x=>heirName419(x)+' — '+pct419(x.share)+(T419.st[x.status]?' · '+T419.st[x.status]:'')).join('; ')+'.'});
 const why=h&&q.person!=='player'?why419(q,h,p):'';
 if(why)more.push({title:T419.whyTitle,text:why});
 const main=[ACC,DEC].filter(has),foot=labels.filter(l=>l===ALL||/^Имущество · /.test(l));
 return {rows,need:[],more,sub,status,main,side:has(DEC)?[DEC]:[],foot,text:false,moreHint:T419.moreHint,
  disabledWhy:status?.text||'',mainWhy:status&&status.tone!=='ok'?status.text:''};
}
if(B419.estateCaseMenu58)estateCaseMenu58=function(id,...a){
 let q=null;try{q=estates58().cases.find(x=>x.id===id);}catch(e){}
 if(!q||typeof nextCard273==='undefined'||nextCard273)return B419.estateCaseMenu58.call(this,id,...a);
 nextCard273={kind:'estate419',area:T419.area,build:ctx=>card419(q,ctx)};
 try{return B419.estateCaseMenu58.call(this,id,...a);}finally{nextCard273=null;}
};
