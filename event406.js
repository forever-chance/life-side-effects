'use strict';
// Сборка 406: «Уроки по событиям» (план — docs/plans/tutorial/plan-403.md, раздел 3.4). Тексты и свои проводники —
// event406-data.js; стиль — learn403.css.
// • Урок — блок «Как это устроено» (2–4 пункта, у пункта — «Показать, где это»: проводник 404) в окне события, когда
//   окно показано игроку: партнёр предлагает подготовиться к родительству (initiativeMenu68), «А ты вообще хочешь
//   детей?» (chapter.js npcChildren), «Стать родителем», «Подготовка к родительству», объявления аренды (если вы ещё
//   не снимали), карточка свадьбы (wed359), «Наследство · Имя» и «Нотариус».
// • Событие без своего окна (первая работа, первая аренда, ребёнок дома, работа кончилась не по вашей воле, пенсия
//   назначена, не стало близкого) — кнопка «… — как это устроено →» у часов, пока событие свежее (только чтение того,
//   что хранит игра). Нажатие — окно урока.
// • Один раз на игрока: window.localStorage 'life403-learn', seen 'lesson:ключ'. Режим обучения 403: «показывать сразу»
//   (и новый игрок) — блок раскрыт, «предлагать» — свёрнут («Как это устроено · …»), «не показывать» — ни блока,
//   ни кнопки у часов. Все уроки — «Помощь» → «Обучение по разделам» → «Уроки по событиям».
// • Окно, которое открыл не игрок (решение героя 382, шаги 385/386, проба 351) или которое держит шлюз 277b (оно не
//   показывается), урока не получает. Блок — свой узел с data-card273 вне вариантов: подписи кнопок окна, их порядок
//   и choose(i) прежние. «Показать, где это» окна события не закрывает: проводник 404 сам ждёт ответа на окно или
//   предлагает его закрыть; окно урока (кнопка у часов) закрывается его «Понятно».
// • В s ничего: пройденное — localStorage. Под navigator.webdriver без window.__learn403On выключено. Отрисовка не
//   пишет в s, Math.random нет, верхних let/var нет (проба 351).
const B406={show,render,q404,toursMenu403};
const L406={last:null,own:null,force:null};

function on406(){try{return on403();}catch(e){return false;}}
function live406(){try{return live403();}catch(e){return false;}}
function fin406(v){return Number.isFinite(v)?v:0;}
function T406(){return event406T;}

// ---------- когда событие свежее (только чтение) ----------
const lost406=['employment-ended','fixed-contract-ended','illness284','no-work-right2756'];
const event406If={
 job:()=>{
  const x=s.path16,e=x&&x.experience;
  if(!s.job||!e||(e.employment||[]).length||!(fin406(e.total)<3))return false;
  return (x.jobApplications||[]).some(a=>a&&a.status==='employed');
 },
 rent:()=>{
  const h=s.housing;if(!h||h.mode!=='rent'||!h.listing41)return false;
  if((s.housingMarket41?.used||[]).length!==1)return false;
  const q=(s.finance40?.leases||[]).find(q=>q&&q.id===h.lease40&&q.status==='active');
  return !!q&&fin406(s.clock?.ticks)-fin406(q.start)<=3;
 },
 neverRented:()=>!(s.housingMarket41?.used||[]).length&&s.housing?.mode!=='rent',
 baby:()=>(s.people||[]).some(p=>{
  if(!p||p.alive===false||p.age!==0)return false;
  try{if(typeof ownChild53!=='function'||!ownChild53(p))return false;}catch(e){return false;}
  const b=p.bio27?.born;return !Number.isFinite(b)||fin406(s.clock?.ticks)-b<=4;
 }),
 lost:()=>{
  if(s.job||!(s.age<67)||s.pension283?.ret)return false;
  const last=(s.path16?.experience?.employment||[]).filter(e=>e&&Number.isFinite(e.end)).at(-1);
  if(!last||fin406(s.clock?.ticks)-last.end>3)return false;
  return last.type==='redundancy'||lost406.includes(last.reason);
 },
 pension:()=>{const r=s.pension283?.ret;return !!r&&!r.old&&Number.isFinite(r.tick)&&fin406(s.clock?.ticks)-r.tick<=4;},
 loss:()=>(s.people||[]).some(p=>{
  if(!p||p.alive!==false||!p.died54||!Number.isFinite(p.died54.tick))return false;
  if(fin406(s.clock?.ticks)-p.died54.tick>2)return false;
  try{return typeof close350==='function'&&close350(p,true);}catch(e){return false;}
 })
};
function if406(k){try{return !!(event406If[k]&&event406If[k]());}catch(e){return false;}}
// Проверки «можно ли сейчас» для своих проводников — в общий список 404.
Object.assign(CHK404,{
 kid406:()=>{try{return (s.people||[]).some(p=>p.alive!==false&&typeof ownChild53==='function'&&ownChild53(p)&&p.age<18)?'':T406().why.kid;}catch(e){return '';}},
 rent406:()=>s.housing?.mode==='rent'&&s.housing.listing41?'':T406().why.rent
});
// Свои проводники ищутся там же, где вопросы 404 и 405 (в списках вопросов их нет).
q404=function(id){return B406.q404(id)||event406Q.find(q=>q.id===id)||null;};

// ---------- урок ----------
function mode406(){const m=st403().mode;return m==='off'?'off':m==='offer'?'offer':'auto';}
function seen406(key){return !!st403().seen['lesson:'+key];}
function mark406(key){const o=st403();if(o.seen['lesson:'+key])return;o.seen['lesson:'+key]=1;put403(o);}
function ageOk406(L){return fin406(s.age)>=(L.age||0);}
// Урок окна, которое сейчас открыто (окна раньше кнопок у часов).
function winLesson406(){
 const T=T406();
 for(const key of T.order){
  const L=T.lessons[key];
  if(!L||!L.win||!ageOk406(L))continue;
  if(L.when&&!if406(L.when))continue;
  if(winIs403(L.win))return key;
 }
 return null;
}
function itemWhy406(it){
 if(!it.go)return null;
 const q=q404(it.go);if(!q)return null;
 try{const b=block404(q);if(!b)return '';
  // «Сейчас: Сейчас у вас нет пары» — без повтора
  const w=String(b.why||'').replace(/^Сейчас\s+/,'');if(!w)return null;return w.charAt(0).toLocaleUpperCase('ru')+w.slice(1);}catch(e){return null;}
}
function blockHTML406(key,open){
 const T=T406(),U=T.ui,L=T.lessons[key];if(!L)return '';
 return '<details class="lesson406" data-card273="1" data-lesson406="'+esc403(key)+'"'+(open?' open':'')+'><summary>'+
  esc403(fill403(U.sum,{name:L.name}))+'</summary><ul>'+L.items.map((it,i)=>{
  const why=itemWhy406(it);
  let tail='';
  if(why==='')tail='<button type="button" class="go406" data-go406="'+i+'" onclick="lessonGo406(\''+esc403(key)+'\','+i+')">'+esc403(U.show)+'</button>';
  else if(why)tail='<small class="why406">'+esc403(fill403(U.now,{why}))+'</small>';
  return '<li><p>'+esc403(it.t)+'</p>'+tail+'</li>';
 }).join('')+'</ul></details>';
}
// Место блока: в карточке 273 — сразу после главных кнопок (до «Что поменять» и «Подробнее»: главные остаются на
// первом экране); в обычном окне — после текста, перед вариантами (урок объясняет, что они значат).
function anchor406(d){
 const main=d.querySelector('.options.main273');
 if(main&&main.parentNode)return [main,'afterend'];
 const next=d.querySelector('section.set273')||d.querySelector('details.more273');
 if(next&&next.parentNode)return [next,'beforebegin'];
 const o=d.querySelector('.options');
 return o&&o.parentNode?[o,'beforebegin']:null;
}
function put406(title,force){
 if(!live406())return false;
 const d=document.getElementById('modal');
 if(!d||!d.open||d.querySelector('.lesson406'))return false;
 const h=d.querySelector('h2');
 if(!h||norm403(h.textContent)!==norm403(title))return false;
 const key=force||winLesson406();
 if(!key)return false;
 let open;
 const last=L406.last;
 if(force)open=true;
 else{
  const mode=mode406();if(mode==='off')return false;
  if(seen406(key)){
   // то же окно перерисовалось (выбор формата, гостей): урок остаётся до закрытия
   if(!(last&&last.key===key&&last.title===norm403(title)&&Date.now()-last.at<3000))return false;
   open=last.open;
  }else open=mode==='auto';
 }
 const at=anchor406(d);if(!at)return false;
 at[0].insertAdjacentHTML(at[1],blockHTML406(key,open));
 mark406(key);
 L406.last={key,title:norm403(title),at:Date.now(),open};
 const el=d.querySelector('.lesson406');
 if(el)el.addEventListener('toggle',()=>{if(L406.last&&L406.last.key===key)L406.last.open=el.open;});
 return true;
}
show=function(title,...a){
 let go=false,force=null;
 try{if(on406()){force=L406.force;go=!!force||(live406()&&!quiet403());}}catch(e){}
 if(!force)L406.own=null;
 const r=B406.show.call(this,title,...a);
 if(go){
  const t=String(title??'');
  const put=()=>{try{put406(t,force);}catch(e){console.error(e);}};
  try{if(typeof queueMicrotask==='function')queueMicrotask(put);else put();setTimeout(put,0);}catch(e){}
 }
 return r;
};

// ---------- окно урока (кнопка у часов, «Помощь») ----------
function lessonMenu406(key){
 if(!live406())return;
 const T=T406(),L=T.lessons[key];if(!L)return;
 L406.force=key;
 try{show(L.title,L.intro,[{label:T.ui.close,fn:()=>{}}]);}finally{L406.force=null;}
 L406.own=L.title;
 mark406(key);
}
function lessonChip406(key){
 if(!live406())return;
 mark406(key);
 lessonMenu406(key);
}
// «Показать, где это»: окно урока закрывается его «Понятно»; окно события остаётся — проводник 404 подождёт ответа.
function lessonGo406(key,i){
 if(!live406())return;
 const L=T406().lessons[key],it=L&&L.items[i];if(!it||!it.go)return;
 const d=document.getElementById('modal');
 try{
  if(d&&d.open&&L406.own&&norm403(d.querySelector('h2')?.textContent)===norm403(L406.own)){
   const b=d.querySelector('.options button:not([disabled])');if(b)b.click();else closeModal();
  }
 }catch(e){console.error(e);}
 L406.own=null;
 startFaq404(it.go);
}
function lessonsMenu406(){
 if(!live406())return;
 const T=T406(),U=T.ui;
 show(U.menuTitle,U.menuText,[...T.order.map(key=>{
  const L=T.lessons[key],young=!ageOk406(L);
  return {label:L.name,hint:young?fill403(learn403T.toursMenu.age,{n:L.age}):seen406(key)?U.seen:U.fresh,disabled:young,fn:()=>lessonMenu406(key)};
 }),{label:U.back,fn:()=>toursMenu403()}]);
}
toursMenu403=function(...a){
 if(!live406())return B406.toursMenu403.apply(this,a);
 const sh=show,U=T406().ui;let used=false;
 show=function(title,text,opts,...more){
  if(!used&&title===learn403T.toursMenu.title&&Array.isArray(opts)){
   used=true;show=sh;
   const list=[...opts],add={label:U.menu,hint:U.menuHint,fn:()=>lessonsMenu406()};
   list.splice(Math.max(0,list.length-1),0,add);
   return sh.call(this,title,text,list,...more);
  }
  return sh.call(this,title,text,opts,...more);
 };
 try{return B406.toursMenu403.apply(this,a);}finally{show=sh;}
};

// ---------- кнопка у часов (только DOM) ----------
function chipKey406(){
 if(!s||s.dead||mode406()==='off')return null;
 const T=T406(),o=st403();
 for(const key of T.order){
  const L=T.lessons[key];
  if(!L||!L.chip||!ageOk406(L)||o.seen['lesson:'+key])continue;
  if(if406(L.chip))return key;
 }
 return null;
}
function decorate406(){
 const app=document.getElementById('app');if(!app||!live406())return;
 const bar=app.querySelector('section.clock-bar > div');
 const key=bar?chipKey406():null;
 let b=bar&&bar.querySelector('.lesson406-chip');
 if(!key){if(b)b.remove();return;}
 const U=T406().ui;
 if(!b){b=document.createElement('button');b.type='button';b.className='lesson406-chip';b.title=U.chipTitle;bar.appendChild(b);}
 b.setAttribute('onclick',"lessonChip406('"+key+"')");
 const txt=fill403(U.chip,{name:T406().lessons[key].name});if(b.textContent!==txt)b.textContent=txt;
}
render=function(...a){
 const r=B406.render.apply(this,a);
 if(on406()){try{decorate406();}catch(e){console.error(e);}}
 return r;
};
