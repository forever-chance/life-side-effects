'use strict';
// Сборка 408 «Первый час» — по отчёту тестировщика-новичка (первый час игры) и решениям владелицы 22.12. Данные — fixes408-data.js.
// Меняет ход жизни (под navigator.webdriver — только с window.__fix408On; тесты прежних сборок побайтово):
//  1. 382: «Вы решили сами» — одна запись вместо пары: если выбранный вариант уже написал запись события, к ней —
//     короткая приписка «Решили сами: почему» (`selfNote408`), отдельной записи нет; тихая развилка, которая поставила дело
//     (встреча, праздник), приписывается к записи этого дела, когда оно пройдёт; иначе одна запись, но короче — без
//     «… ждало ответа до последнего — и».
//  2. Прайд (romance54 offerPride54) — только там, где он законно проходит в этот год (`pride408`, cfg408.pride);
//     висящее приглашение в такой стране снимается.
//  3. Деньги к 18 (gift18Plan27567, 275.67) — по достатку семьи: доля годовых расходов по s.background, ступень бедности
//     298 в 17 лет, годы детства в бедности и сколько детей в семье. Прогноз 275.99 считает ту же функцию — прогноз = факт.
//  4. Ориентация героя при «Узнать по ходу жизни» — по долям cfg408.orient (было — пять вариантов поровну), h2752.
//  5. Сцены детства 298 и жизни у родителей 303 — каждая раз за жизнь, у жизни — свой набор (доля cfg408.scenes.share).
//  6. Записи «Совершеннолетие», «Родители готовят переезд», «Семья отложила переезд» — живым языком; просьба в долг 344
//     в первые полгода после 18 — только от родни и близких; месяц явки в повестке 333 — месяц записи «Служба началась».
// Экран (без флага):
//  7. Обучение 403: пауза перерисовывает часы («Продолжить», а не «❚❚ Пауза», пока время стоит); на сенсорном экране
//     в шаге «Время» нет «пробел — пауза».
//  8. Первый год самостоятельных решений 382: пункт «Ожидают ответа», который герой решит сам в этом месяце, подсвечен.
//  9. Окно вехи 166: подпись «Начало жизни» / «Новый возраст» вместо «Момент выбора», имя в окне рождения, пояснение
//     к «Пропускать в будущем»; старт с 18 — «Что теперь можно» (текст 405 без кнопок).
// 10. «Важные люди 0/5» — что это; «Найти действие»: «финансы», «собаку», «машина», «поступить», «свидание» находятся
//     (слова и основа слова), «Деньги, долги и счета» — в разделе «Деньги», каждый раз открывается на «Действиях».
// 11. Месяцы: у часов «За октябрь: …», в «Финансах» — «Этот месяц по строкам · итог — 1 декабря».
// 12. «Что изменилось»: одинаковые строки людей без причины — одной строкой.
// Отрисовка не пишет в s, случайные числа игры не тратятся (h2752), верхних let/var нет.
const B408={};
for(const k of ['pause403','record382','write382','snap382','finishTask','offerPride54','communityAvailable54','gift18Plan27567',
 'start','pickW298','pickW303','log','askCands344','showMilestone166','pinnedStrip59','actionCatalog24','actionResults24',
 'chipText351','chgCardData351','render','shortcuts23'])B408[k]=typeof window[k]==='function'?window[k]:null;
const D408={z:null,cur:null};
function wd408(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on408(){try{return !wd408()||!!window.__fix408On;}catch(e){return false;}}
function h408(k){try{return typeof h2752==='function'?h2752('408|'+k):.5;}catch(e){return .5;}}
function fill408(t,o){return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]??'');}
function esc408(t){return String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

// ---------- 7. Пауза обучения перерисовывает часы ----------
if(B408.pause403)pause403=function(...a){
 const r=B408.pause403.apply(this,a);
 try{
  const b=document.querySelector('#app .clock-controls>button.primary');
  if(b&&s&&s.clock&&!s.clock.running&&/Пауза/.test(b.textContent)&&typeof render==='function')queueMicrotask(()=>{try{render();}catch(e){}});
 }catch(e){}
 return r;
};
function noSpace408(t){return String(t).replace(/,\s*пробел — пауза/g,'').replace(/\s*Пробел — пауза\.?/g,'').replace(/ — та же кнопка или пробел\./,' — та же кнопка.');}
try{
 const touch=('ontouchstart' in window)||(window.matchMedia&&(matchMedia('(hover: none)').matches||matchMedia('(pointer:coarse)').matches));
 if(touch&&typeof learn403T==='object'&&learn403T?.tours)for(const t of Object.values(learn403T.tours))for(const st of t?.steps||[])if(Array.isArray(st)&&typeof st[1]==='string')st[1]=noSpace408(st[1]);
 if(touch&&typeof faq404Q!=='undefined'&&Array.isArray(faq404Q))for(const q of faq404Q)if(q&&q.id==='time'){q.ans=noSpace408(q.ans);if(q.end&&typeof q.end.x==='string')q.end.x=noSpace408(q.end.x);}
}catch(e){}

// ---------- 1. «Вы решили сами» ----------
function why408(){
 const c=D408.cur;if(!c)return '';
 try{
  const p=c.res.p,P=typeof person382==='function'?person382(c.it):null;
  const w=(typeof T382==='object'&&(T382.why[p.why]||T382.why[p.grp]))||'';
  return w?fill382(w,{},P):'';
 }catch(e){return '';}
}
function selfNote408(w,key){
 if(!w)return T408.selfNoWhy;
 const L=T408.self;return fill408(L[Math.floor(h408('self|'+key)*L.length)%L.length],{W:w});
}
// Короче: без «… ждало ответа до последнего — и», с заглавной.
function short408(text){
 return String(text||'').replace(/^[^.«]*?(?:до последнего|долго ждало ответа|не шло из головы|срок ответа подош[её]л)\s*—\s*и\s+/,(m)=>'').replace(/^./,c=>c.toUpperCase());
}
// Записи, которые выбранный вариант добавил после снимка snap382.
function added408(){
 const z=D408.z;if(!z||!Array.isArray(s?.log))return [];
 const i=z.h?s.log.indexOf(z.h):s.log.length;
 return i>0?s.log.slice(0,i):[];
}
function amend408(e,w,key){
 if(!e)return false;
 e.text=String(e.text||'').replace(/\s+$/,'')+' '+selfNote408(w,key);
 e.self408=1;
 return true;
}
if(B408.snap382)snap382=function(...a){const z=B408.snap382.apply(this,a);D408.z=z;return z;};
// Отложенные приписки: решение героя поставило дело — приписка ждёт конца дела (s.fix408.self: [{id, w, k, title, text}]).
function selfQ408(){const z=s.fix408??={};z.self??=[];return z.self;}
function selfShort408(K,it,res,w){
 const P=typeof person382==='function'?person382(it):null,lbl=clean382(res.p.label);
 const say=T382.say[K.key]?.[res.p.grp]||T382.say.any;
 return short408(fill382(say,{O:lbl},P))+(w?' '+cap382(w)+'.':'');
}
if(B408.record382)record382=function(K,it,res,...a){
 if(!on408())return B408.record382.call(this,K,it,res,...a);
 D408.cur={K,it,res};
 try{
  const tr=res?.tr,key=String(it?.ref?.kind)+':'+String(it?.ref?.id);
  // Тихая развилка: запись события уже есть — приписка к ней; поставлено дело — приписка к его записи, когда оно пройдёт.
  if(K?.quiet&&tr){
   const L=added408();
   if(tr.logged&&L.length){
    B408.record382.call(this,K,it,res,...a); // счёт решений; своей записи у тихой развилки с записью нет
    amend408(L[L.length-1],why408(),key);
    return;
   }
   const z=D408.z,fresh=(s.clock?.tasks||[]).filter(t=>z&&!z.tasks.has(t)&&Number(t.hours)>0&&t.id!=null);
   if(!tr.logged&&fresh.length&&!(tr.spent>0)){
    const w=why408();
    selfQ408().push({id:String(fresh[0].id),w,k:key,title:fill382(T382.title,{X:topic382(it,res.title)}),text:selfShort408(K,it,res,w)});
    D408.skip=1;
    try{B408.record382.call(this,K,it,res,...a);}finally{D408.skip=0;}
    return;
   }
  }
  // Цепочка работы: «да» на оффер — запись цепочки (st.chain) пишется в конце хода (flushChain382), мимо приписки. Запись
  // предложения есть — приписка к ней сразу, цепочка и выход на работу своей записи не пишут.
  const st=s.char382,ch0=st?.chain;
  if(K?.key==='jobStart'&&res?.p?.grp==='yes'&&ch0&&ch0.done408&&ch0.id===it?.q?.id){
   D408.skip=1;try{return B408.record382.call(this,K,it,res,...a);}finally{D408.skip=0;}
  }
  const r=B408.record382.call(this,K,it,res,...a);
  if(K?.key==='jobOffer'&&res?.p?.grp==='yes'&&st?.chain&&st.chain!==ch0){
   const L=added408();
   // записи предложения нет — цепочка напишет одну короткую запись сама (причина уже в её тексте)
   if(tr?.logged&&L.length&&amend408(L[L.length-1],why408(),key))st.chain.done408=1;
  }
  return r;
 }finally{D408.cur=null;}
};
if(typeof flushChain382==='function'){const base=flushChain382;flushChain382=function(...a){
 const st=s?.char382,c=st?.chain;
 if(on408()&&c&&c.done408){delete st.chain;return;}
 return base.apply(this,a);
};}
if(B408.write382)write382=function(title,text,tag,...a){
 if(!on408())return B408.write382.call(this,title,text,tag,...a);
 if(D408.skip)return;
 const c=D408.cur;
 if(c&&c.res?.tr?.logged){
  const L=added408();
  if(L.length&&amend408(L[L.length-1],why408(),String(c.it?.ref?.kind)+':'+String(c.it?.ref?.id)))return;
 }
 return B408.write382.call(this,title,short408(text),tag,...a);
};
if(B408.finishTask)finishTask=function(t,...a){
 const Q=on408()&&t&&t.id!=null&&s?.fix408?.self,i=Q?Q.findIndex(x=>x.id===String(t.id)):-1,h=s?.log?.[0];
 const r=B408.finishTask.call(this,t,...a);
 if(i>=0){
  try{
   const sf=Q.splice(i,1)[0];
   const k=h?s.log.indexOf(h):s.log.length,L=k>0?s.log.slice(0,k):[];
   const e=L.length?L[L.length-1]:null; // первая запись дела, а не последняя
   if(e&&!e.self408)amend408(e,sf.w,sf.k);
   else if(B408.write382)B408.write382.call(this,sf.title,sf.text,'Жизнь');
  }catch(e){console.error(e);}
 }
 return r;
};
// Дело, к которому ждала приписка, отменено (вами, переездом, сбоем 381) — след решения героя короткой записью.
function selfSweep408(){
 const Q=s?.fix408?.self;if(!Q||!Q.length||!on408())return;
 const ids=new Set((s.clock?.tasks||[]).map(t=>String(t.id)));
 for(let i=Q.length-1;i>=0;i--){
  if(ids.has(Q[i].id))continue;
  const sf=Q.splice(i,1)[0];
  try{if(B408.write382)B408.write382.call(this,sf.title,sf.text,'Жизнь');}catch(e){console.error(e);}
 }
}
if(typeof advanceMonth==='function'){const base=advanceMonth;advanceMonth=function(...a){
 try{tr17_408();}catch(e){}
 const r=base.apply(this,a);
 try{selfSweep408();}catch(e){console.error(e);}
 return r;
};}
if(typeof cancelTask==='function'){const base=cancelTask;cancelTask=function(...a){const r=base.apply(this,a);try{selfSweep408();}catch(e){}return r;};}

// ---------- 8. Первый год: пункт, который герой решит сам ----------
function firstYear408(){
 try{
  if(typeof on382!=='function'||!on382())return false;
  const t=s.clock?.ticks||0,t0=s.char382?.t0;
  return !Number.isFinite(t0)||t-t0<cfg408.first.months;
 }catch(e){return false;}
}
function soon408(kind,id){
 try{
  const it=itemOf382({kind,id});if(!it)return false;
  const K=kindOf382(it);if(!K)return false;
  const d=due382(it,K),t0=s.char382?.t0;
  /* после проверки: до первого хода с 382 (t0 нет) month382 заведёт t0 = нынешний тик и решит только пункт со сроком ровно сейчас */
  return d!=null&&d<=tick382()&&(Number.isFinite(t0)?d>=t0:d===tick382());
 }catch(e){return false;}
}
function decorSoon408(){
 const app=document.getElementById('app');if(!app||!s||s.dead)return;
 const on=firstYear408();
 if(!on&&!app.querySelector('.soon408'))return;
 app.querySelectorAll('section.attention58 button[onclick^="openDecision24"]').forEach(b=>{
  const m=String(b.getAttribute('onclick')||'').match(/openDecision24\('([^']*)','([^']*)'\)/);
  const yes=on&&m&&soon408(m[1],m[2].replace(/&amp;/g,'&'));
  let tag=b.querySelector('.soon408');
  if(yes&&!tag){tag=document.createElement('small');tag.className='soon408';tag.textContent=T408.soon;tag.title=T408.soonTitle;b.appendChild(tag);b.classList.add('soon408b');}
  if(!yes&&tag){tag.remove();b.classList.remove('soon408b');}
 });
}

// Список «Ожидают ответа и внимания» (на телефоне — кнопка «Все»): та же пометка в подсказке пункта.
if(typeof decisionsMenu24==='function'){const base=decisionsMenu24;decisionsMenu24=function(...a){
 let items=null;try{if(firstYear408())items=decisionItems24();}catch(e){items=null;}
 if(!items)return base.apply(this,a);
 const sh=show;
 show=function(t,x,opts,...r){try{if(Array.isArray(opts))opts=opts.map((o,i)=>items[i]&&o&&o.label===items[i].title&&soon408(items[i].ref.kind,items[i].ref.id)?{...o,hint:(o.hint?o.hint+'\n':'')+T408.soon}:o);}catch(e){}return sh.call(this,t,x,opts,...r);};
 try{return base.apply(this,a);}finally{show=sh;}
};}

// ---------- 2. Прайд ----------
function pride408(cc,Y){
 const row=cfg408.pride[cc];if(!row)return false;
 let v=row.s[0][1];for(const [y,x] of row.s)if(Y>=y)v=x;
 return !!v;
}
if(B408.offerPride54)offerPride54=function(...a){
 if(on408()&&s&&!pride408(s.country,s.year))return null;
 return B408.offerPride54.apply(this,a);
};
if(B408.communityAvailable54)communityAvailable54=function(q,...a){
 const ok=B408.communityAvailable54.call(this,q,...a);
 try{if(ok&&on408()&&/^Прайд/.test(String(q?.title||''))&&!pride408(q.country||s.country,s.year))return false;}catch(e){}
 return ok;
};

// ---------- 3. Деньги к 18 ----------
// Снимок месяцев бедности 298 на 17 лет: в начале первого хода с 17 лет, до месяца (kidMonth298 этого хода ещё не прибавил).
function tr17_408(){
 if(!on408()||!s||s.dead||!(s.age>=17)||s.age>=18||s.fix408?.tr17)return;
 const tr=s.child298?.tr;if(!tr)return;
 (s.fix408??={}).tr17={1:+tr[1]||0,2:+tr[2]||0,3:+tr[3]||0};
}
function giftMul408(){
 const G=cfg408.gift18;
 const k=(G.k[s.background]??G.k.mid)/((typeof gift18Cfg27567==='object'&&gift18Cfg27567.k[s.background])||(typeof gift18Cfg27567==='object'?gift18Cfg27567.k.mid:1)||1);
 /* после проверки: годы бедности — по месяцам до 17 лет (снимок s.fix408.tr17), иначе прогноз в 17 не видел
    месяцы бедности, которые месяц 298 ещё прибавит до дня рождения */
 const tr=s.fix408?.tr17||s.child298?.tr||{},fin=v=>Number.isFinite(+v)?+v:0;
 const y=(fin(tr[1])+2*fin(tr[2])+3*fin(tr[3]))/12;
 const hist=Math.max(G.hist.min,1-G.hist.per*y);
 let sib=0;try{sib=(s.people||[]).filter(p=>p&&p.alive!==false&&['Брат','Сестра'].includes(p.role)).length;}catch(e){}
 return {k,hist,sibs:1/(1+G.sib*sib),y,sib};
}
if(B408.gift18Plan27567)gift18Plan27567=function(...a){
 const P=B408.gift18Plan27567.apply(this,a);
 if(!on408()||!P)return P;
 try{
  const G=cfg408.gift18,M=giftMul408();
  const want=P.want*M.k*M.sibs;
  const mul=G.pov17[P.step]??1;
  return {...P,want,mul,hist:M.hist,sib:M.sib,give:Math.max(0,Math.min(want*mul*M.hist,P.pool))};
 }catch(e){console.error(e);return P;}
};

// ---------- 4. Ориентация героя ----------
if(B408.start)start=function(...a){
 const random=(document.getElementById('orientation')?.value||'random')==='random';
 const r=B408.start.apply(this,a);
 try{
  if(random&&on408()&&s&&!s.dead&&(s.clock?.ticks||0)===0){
   const u=h408('orient');let o='hetero';
   for(const [k,p] of cfg408.orient)if(u<p){o=k;break;}
   const was=s.orientation;s.orientation=o;
   /* после проверки: enrichPerson при старте записал влечение людей по прежней ориентации (асексуальность — 0) —
      пересчёт тем же правилом (35–80), по h2752 */
   if((was==='ace')!==(o==='ace'))for(const p of s.people||[])if(p&&p.inner)p.inner.desire=o==='ace'?0:Math.round(35+45*h408('desire|'+p.id));
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 5. Сцены 298 и 303 — раз за жизнь, свой набор ----------
function scenePick408(base,cfg,list,key){
 if(!on408()||!cfg)return base(list,key);
 const m0=cfg.maxShow;
 try{
  cfg.maxShow=Math.min(m0,cfg408.scenes.max);
  const keep=(list||[]).filter(x=>h408('set|'+x[0])<cfg408.scenes.share);
  return keep.length?base(keep,key):null;
 }finally{cfg.maxShow=m0;}
}
if(B408.pickW298)pickW298=function(list,key){return scenePick408(B408.pickW298,typeof child298Cfg==='object'?child298Cfg:null,list,key);};
if(B408.pickW303)pickW303=function(list,key){return scenePick408(B408.pickW303,typeof parents303Cfg==='object'?parents303Cfg.home:null,list,key);};

// ---------- 6. Записи ----------
if(B408.log)log=function(title,text,...a){
 if(on408()&&typeof text==='string'){
  try{
   const A=T408.adult,M=T408.move;
   if(title==='Совершеннолетие'&&text.startsWith(A.budget)){
    let x=A.cash+text.slice(A.budget.length).replace(A.tail,'');
    const g=s.gift18_27567?.give;
    if(g>=1&&typeof money==='function')x=x.replace(/^([^.]*?₽?)\.\s*/,(m,h)=>h+'.'+fill408(A.gift,{M:money(g)})+' ');
    text=x.replace(/\s+$/,'')+A.newTail;
   }else if(title==='Родители готовят переезд'&&text===M.prepOld)text=M.prep;
   else if(title==='Семья отложила переезд'&&text===M.noMoneyOld)text=M.noMoney;
  }catch(e){console.error(e);}
 }
 return B408.log.call(this,title,text,...a);
};
if(B408.askCands344)askCands344=function(...a){
 const L=B408.askCands344.apply(this,a);
 try{
  /* после проверки: по месяцам с 18-летия (s.age целое) */
  const m18=s.age===18?((((+s.clock?.month||0)-(+s.birthMonth||0))%12)+12)%12:99;
  if(on408()&&Array.isArray(L)&&m18<cfg408.loan18.months){
   return L.filter(p=>(typeof kinTree27590==='function'&&kinTree27590(p))||(p.bond||0)>=cfg408.loan18.bond);
  }
 }catch(e){}
 return L;
};
function draftShift408(){return on408()?-1:0;}

// ---------- 9. Окно вехи ----------
if(B408.showMilestone166)showMilestone166=function(notice,...a){
 const r=B408.showMilestone166.call(this,notice,...a);
 try{
  const d=document.getElementById('modal');if(!d||!d.open||!notice)return r;
  const age=+notice.milestoneAge;
  const e=d.querySelector('.eyebrow');if(e&&e.textContent.trim()==='Момент выбора')e.textContent=age===0?T408.kickBirth:T408.kickAge;
  if(age===0&&s){
   const p=d.querySelector('h2+p, .milestone-frame200+p, h2~p');
   const full=[s.name,s.surname].filter(Boolean).join(' ');
   if(p&&full&&!p.textContent.includes(full))p.textContent=p.textContent.replace(/^Вы родились\.\s*/,'Вы родились. '+fill408(T408.named,{N:full})+' ');
  }
  const init=typeof startupNotice180==='function'&&startupNotice180()===notice;
  if(init){
   const btns=d.querySelectorAll('.options button');
   const b=btns[1];if(b&&/Пропускать в будущем/.test(b.textContent)&&!b.querySelector('small'))b.insertAdjacentHTML('beforeend','<small>'+esc408(T408.skipHint)+'</small>');
   // старт с 18: «Что теперь можно» — текстом, без кнопок (кнопки начали бы проводник посреди обучения)
   if(age===18&&!d.querySelector('.age405')&&typeof blockHTML405==='function'&&typeof live405==='function'&&live405()){
    const html=blockHTML405('18').replace(/<button[^>]*>[\s\S]*?<\/button>/g,'');
    const at=d.querySelector('.options');if(html&&at)at.insertAdjacentHTML('beforebegin',html.replace('class="age405"','class="age405 plain408"'));
   }
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 10. «Важные люди», поиск действий ----------
if(B408.pinnedStrip59)pinnedStrip59=function(...a){
 const h=B408.pinnedStrip59.apply(this,a);
 try{if(/· 0\/5/.test(h))return h.replace('<div class="pinned-row59">','<p class="sub pin408">'+esc408(T408.pinEmpty)+'</p><div class="pinned-row59">');}catch(e){}
 return h;
};
const W408=(()=>{const id={},re=[];try{for(const [k,v] of Object.entries(T408.words))if(k[0]==='/')re.push([new RegExp(k.slice(1)),' '+v]);else id[k]=' '+v;}catch(e){}return {id,re};})();
if(B408.actionCatalog24)actionCatalog24=function(...a){
 const L=B408.actionCatalog24.apply(this,a);
 try{
  for(let i=0;i<L.length;i++){
   const x=L[i];if(!x)continue;
   let w=W408.id[x.id]||'';
   for(const [r,v] of W408.re)if(r.test(x.label||''))w+=v;
   const g=T408.group[x.id];
   if(w||g)L[i]={...x,group:g||x.group,keywords:(x.keywords||'')+w};
  }
 }catch(e){}
 return L;
};
// Основа слова: у слов от пяти букв — без двух последних («собаку» → «соба», «финансы» → «финан»).
function stem408(t){t=String(t||'');return t.length>=6?t.slice(0,-2):t.length>=5?t.slice(0,-1):t;}
if(B408.actionResults24)actionResults24=function(query='',group='',...a){
 try{
  const norm=x=>String(x||'').toLocaleLowerCase('ru').replace(/ё/g,'е');
  const terms=norm(query).split(/\s+/).filter(Boolean);
  if(!terms.length)return B408.actionResults24.call(this,query,group,...a);
  const cat=actionCatalog24(),hit=[];
  cat.forEach((x,i)=>{
   if(group&&x.group!==group)return;
   const lab=norm(x.label),all=norm(x.group+' '+x.label+' '+x.keywords);
   let sc=0;
   for(const t of terms){const st=stem408(t);if(lab.includes(st))sc+=3;else if(all.includes(t))sc+=2;else if(all.includes(st))sc+=1;else{sc=-1;break;}}
   if(sc>0)hit.push([sc,i,x]);
  });
  if(!hit.length)return B408.actionResults24.call(this,query,group,...a);
  hit.sort((p,q)=>q[0]-p[0]||p[1]-q[1]);
  return hit.map(([,,a])=>`<button class="action-result24" ${a.reason?'disabled':''} onclick="launchAction24('${a.id}')"><strong>${esc(a.label)}</strong><small>${esc(a.reason||a.group)}</small></button>`).join('');
 }catch(e){console.error(e);return B408.actionResults24.call(this,query,group,...a);}
};
// «Найти действие» открывается на «Действиях», а не на вкладке, где остановились в прошлый раз.
if(B408.shortcuts23)shortcuts23=function(...a){
 try{if(typeof L404==='object'&&L404)L404.mode='act';}catch(e){}
 return B408.shortcuts23.apply(this,a);
};

// ---------- 11. Месяцы ----------
function monthGen408(tick){
 try{const s0=String(dateLabel86(tick)).split(' ')[0].toLowerCase();const i=months.findIndex(m=>String(m).toLowerCase()===s0);return i>=0?T408.gen[i]:s0;}catch(e){return '';}
}
if(B408.chipText351)chipText351=function(...a){
 const t=B408.chipText351.apply(this,a);
 try{const z=s?.chg351;if(z&&t){const m=monthShort351(z.m);if(t.startsWith(m+':'))return fill408(T408.chipFor,{M:String(m).toLowerCase()})+t.slice(m.length);}}catch(e){}
 return t;
};

// ---------- 12. «Что изменилось»: одинаковые строки людей ----------
if(B408.chgCardData351)chgCardData351=function(...a){
 const d=B408.chgCardData351.apply(this,a);
 try{
  if(!d||!Array.isArray(d.rows))return d;
  const z=s.chg351,ppl=z?.ppl||[];
  const names=new Set(ppl.map(r=>typeof personName351==='function'?personName351(r.id):'').filter(Boolean));
  const out=[];
  for(const r of d.rows){
   const prev=out[out.length-1];
   const same=prev&&names.has(r.label)&&!r.note&&(prev.g408?prev.v:names.has(prev.label)&&!prev.note&&prev.value)===r.value;
   if(same){
    if(!prev.g408){prev.g408=[prev.label];prev.v=prev.value;}
    prev.g408.push(r.label);
    continue;
   }
   out.push({...r});
  }
  for(const r of out)if(r.g408){
   r.label=r.g408.length>2?fill408(T408.chgMany,{L:r.g408.slice(0,2).join(', '),N:r.g408.length-2}):r.g408.join(', ');
   r.note=T408.chgSame;delete r.g408;delete r.v;
  }
  d.rows=out;
 }catch(e){console.error(e);}
 return d;
};

// ---------- отрисовка ----------
if(B408.render)render=function(...a){
 const r=B408.render.apply(this,a);
 try{decorSoon408();}catch(e){}
 return r;
};
// Стиль — learn403.css (блок 408).

// «Найти действие» на телефоне: строка поиска «прилипла» — класс stuck408 (фон и тень — только тогда, learn403.css).
function stuck408(){
 try{
  const d=document.getElementById('modal'),b=d&&d.open&&d.querySelector('.action-search24');if(!b)return;
  const on=b.getBoundingClientRect().top<=d.getBoundingClientRect().top+2&&d.scrollTop>0;
  b.classList.toggle('stuck408',on);
 }catch(e){}
}
try{document.addEventListener('scroll',stuck408,true);}catch(e){}
