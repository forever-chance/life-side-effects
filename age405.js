'use strict';
// Сборка 405: «Обучение по возрастам» (план — docs/plans/tutorial/plan-403.md, раздел 3.3). Тексты и пороги — age405-data.js.
// • Окно возраста (showMilestone166: 3, 6, 15, 16, 17, 18, 67 лет) получает блок «Что теперь можно» — вне .options
//   (тесты жмут «Прочитано» по .options), свой узел с data-card273. Окно открывает ход времени — блок в нём только
//   показывается; «Показать, где это» — по нажатию: сначала то же, что «Прочитано» (окно закрывается, как кнопкой
//   игрока), потом проводник 404 до места. Кнопка есть, только если место правда доступно — те же проверки, что у
//   404 (block404: возраст и CHK404), иначе — причина строкой.
// • Возраста без окна (5, 7, 9, 10, 11 — Корея и Япония, 14, пенсионный возраст страны) — кнопка «Новое в N лет →» у
//   часов первые месяцы после дня рождения (рядом с «Что изменилось» 351); нажатие — то же окно с блоком.
//   Только если жизнь началась младше этого возраста; нажатая — больше не показывается (window.localStorage
//   'life403-learn', seen 'age:N'); при режиме обучения «не показывать» — нет.
// • Панель, которая открылась с возрастом (351 ставит ей пометку «новое»), — та же пометка кнопкой «Новое в N лет»:
//   нажатие — окно этого возраста. Пометка 351 остаётся в DOM (её читают тесты 351), только не видна.
// • Тур «Школа» (learn403Tours.school405): «Траектория → Моя учёба» со школой — как туры 403, по режиму обучения
//   (первые три — сами, дальше плашка, «не показывать» — никак); пройден — дальше снова тур «Учёба» (с 16).
// • У ребёнка в «Детство и семья» — «Подработка» (9–15 лет, подработки 298 раньше открывались только мыслью) и
//   «Волонтёрство» (14–17, раньше — только через «Найти действие»).
// • В s ничего: пройденное — localStorage, окна — только по нажатию. Под navigator.webdriver без window.__learn403On
//   выключено. Отрисовка не пишет в s, Math.random нет, верхних let/var нет (проба 351).
const B405={showMilestone166,render,q404,ctx403,toursMenu403,
 childhoodMenu67:typeof childhoodMenu67==='function'?childhoodMenu67:null};

function on405(){try{return on403();}catch(e){return false;}}
function live405(){try{return live403();}catch(e){return false;}}
function fin405(v){return Number.isFinite(v)?v:0;}

// ---------- когда пункт есть (только чтение) ----------
const age405If={
 school:()=>!!s.school,
 friend:()=>{try{return s.age>=7&&s.age<18&&typeof sleepParent323==='function'&&!!sleepParent323();}catch(e){return false;}},
 gig:()=>{try{return s.age>=9&&s.age<16&&typeof gigWhy298==='function'&&(gigActive298()||!gigWhy298());}catch(e){return false;}},
 vol:()=>{try{return s.age>=14&&s.age<18&&typeof volMenu348==='function'&&(typeof on348!=='function'||on348());}catch(e){return false;}},
 teen:()=>{try{return (s.people||[]).some(p=>p&&p.alive&&((typeof teenEligible54==='function'&&teenEligible54(p))||(typeof teenExisting54==='function'&&teenExisting54(p))));}catch(e){return false;}},
 idol:()=>{try{return typeof idol354Country!=='undefined'&&idol354Country[s.country]?.path==='yes'&&(typeof interest354!=='function'||interest354()>0);}catch(e){return false;}}
};
// Проверки «можно ли сейчас» для своих проводников — в общий список 404.
Object.assign(CHK404,{
 school405:()=>age405If.school()?'':age405T.why.school,
 friend405:()=>age405If.friend()?'':age405T.why.friend,
 gig405:()=>age405If.gig()?'':(typeof gigWhy298==='function'&&gigWhy298())||age405T.why.gig,
 vol405:()=>age405If.vol()?'':age405T.why.vol,
 teen405:()=>age405If.teen()?'':age405T.why.teen
});
// Свои проводники ищутся там же, где вопросы 404 (в списках вопросов их нет).
q404=function(id){return B405.q404(id)||age405Q.find(q=>q.id===id)||null;};

// ---------- возраст и пункты ----------
function retAge405(){
 try{if(typeof retireAge283!=='function')return null;const r=Math.floor(fin405(retireAge283(s.country,s.year,s.gender)));return r>=45&&r!==67?r:null;}
 catch(e){return null;}
}
function ageN405(key){return key==='ret'?retAge405():Number(key);}
function ageWord405(key){const n=ageN405(key);return n==null?'':(typeof years==='function'?years(n):n+' лет');}
function items405(key){
 const A=age405T.ages[key];if(!A||!s)return [];
 if(A.if&&!(age405If[A.if]&&age405If[A.if]()))return [];
 return A.items.map((it,i)=>({...it,i})).filter(it=>!it.if||(age405If[it.if]&&age405If[it.if]()));
}
function itemText405(key,it){return fill403(it.t,{n:ageWord405(key)});}
// Можно ли показать место: проводник есть и block404 молчит (возраст, работа, дети, школа…).
function itemWhy405(it){
 if(it.act)return '';
 if(!it.go)return null;
 const q=q404(it.go);if(!q)return null;
 try{const b=block404(q);return b?b.why:'';}catch(e){return null;}
}
function blockHTML405(key){
 const U=age405T.ui,list=items405(key);
 if(!list.length)return '';
 return '<div class="age405" data-card273="1" data-age405="'+esc403(key)+'"><div class="h405">'+esc403(U.head)+'</div><ul>'+list.map(it=>{
  const why=itemWhy405(it);
  let tail='';
  if(it.act)tail='<button type="button" class="go405" data-go405="'+it.i+'" onclick="ageGo405(\''+esc403(key)+'\','+it.i+')">'+esc403(it.act==='start'?U.start:U.auto)+'</button>';
  else if(why==='')tail='<button type="button" class="go405" data-go405="'+it.i+'" onclick="ageGo405(\''+esc403(key)+'\','+it.i+')">'+esc403(U.show)+'</button>';
  else if(why)tail='<small class="why405">'+esc403(fill403(U.now,{why}))+'</small>';
  return '<li><p>'+esc403(itemText405(key,it))+'</p>'+tail+'</li>';
 }).join('')+'</ul></div>';
}
// Блок в открытом окне — перед вариантами, один раз.
function putBlock405(key){
 const d=document.getElementById('modal');
 if(!d||!d.open||d.querySelector('.age405'))return false;
 const html=blockHTML405(key);if(!html)return false;
 const at=d.querySelector('.options');if(!at)return false;
 at.insertAdjacentHTML('beforebegin',html);
 return true;
}

// ---------- окно возраста ----------
showMilestone166=function(notice,...a){
 const r=B405.showMilestone166.call(this,notice,...a);
 try{
  if(!live405()||quiet403()||!notice)return r;
  const key=String(notice.milestoneAge);
  if(!age405Cfg.win.includes(key))return r;
  // стартовое окно («На собственный риск» при старте с 18) ведёт тур 403 и «С чего начать»
  if(typeof startupNotice180==='function'&&startupNotice180()===notice)return r;
  const d=document.getElementById('modal'),h=d&&d.querySelector('h2');
  if(!d||!d.open||!h||norm403(h.textContent)!==norm403(notice.title))return r;
  putBlock405(key);
 }catch(e){console.error(e);}
 return r;
};
// Окно возраста без вехи 166 (кнопка у часов, пометка «новое» у панели).
function ageMenu405(key){
 if(!live405())return;
 key=String(key);
 const A=age405T.ages[key];if(!A)return;
 const ms=typeof ageMilestones166!=='undefined'&&ageMilestones166[key];
 const title=ms?ms[0]:A.title||age405T.ui.chipTitle;
 const text=ms?ms[1]:fill403(age405T.ui.newAt,{n:ageWord405(key)})+'.';
 show(title,text,[{label:age405T.ui.close,fn:()=>{}}]);
 putBlock405(key);
}
// «Показать, где это»: окно закрывается тем же, что первая кнопка (у вехи — «Прочитано»), потом — проводник.
function ageGo405(key,i){
 if(!live405())return;
 const it=items405(String(key)).find(x=>x.i===i);if(!it)return;
 const d=document.getElementById('modal');
 try{
  if(d&&d.open){const b=d.querySelector('.options button:not([disabled])');if(b)b.click();else closeModal();}
 }catch(e){console.error(e);}
 const busy=()=>{const m=document.getElementById('modal');return !!(m&&m.open);};
 if(it.act==='start'){if(!busy()&&typeof startCard403==='function')startCard403();return;}
 if(it.act==='auto'){if(!busy()&&typeof autoMenu325==='function')autoMenu325();return;}
 if(it.go)startFaq404(it.go);
}
function ageChip405(key){
 if(!live405())return;
 key=String(key);
 const o=st403();o.seen['age:'+key]=1;put403(o);
 ageMenu405(key);
}

// ---------- кнопка у часов и пометка «новое» у панели (только DOM) ----------
function chipKey405(){
 if(!s||s.dead||!Number.isFinite(s.age))return null;
 let started=s.age;try{started=typeof startedAge351==='function'?startedAge351():fin405(s.age)-fin405(s.clock?.ticks)/12;}catch(e){}
 const o=st403();
 if(o.mode==='off')return null;
 const m0=(fin405(s.clock?.month)-fin405(s.birthMonth)+12)%12;
 for(const key of age405Cfg.chip){
  const n=ageN405(key);
  if(n==null||s.age!==n||m0>=age405Cfg.months||!(started<n-.5))continue;
  if(o.seen['age:'+key])continue;
  if(!items405(key).length)continue;
  return key;
 }
 return null;
}
function panelAge405(el){
 const A=typeof cfg351!=='undefined'&&cfg351.age;if(!A)return null;
 if(el.closest('section.schedule-panel59'))return A.sched;
 if(el.closest('section.home-panel59'))return A.home;
 if(el.closest('.profile-balance188'))return A.money;
 const box=el.closest('section.activity-box');
 if(box&&/^Работа и учёба/.test(box.querySelector('h3')?.textContent||''))return A.work;
 return null;
}
function decorate405(){
 const app=document.getElementById('app');if(!app||!live405())return;
 const U=age405T.ui;
 // у часов
 const bar=app.querySelector('section.clock-bar > div');
 const key=bar?chipKey405():null;
 let b=bar&&bar.querySelector('.age405-chip');
 if(!key){if(b)b.remove();}
 else{
  if(!b){b=document.createElement('button');b.type='button';b.className='age405-chip';b.title=U.chipTitle;bar.appendChild(b);}
  b.setAttribute('onclick',"ageChip405('"+key+"')");
  const txt=fill403(U.newAt,{n:ageWord405(key)})+' →';if(b.textContent!==txt)b.textContent=txt;
 }
 // у панелей
 for(const mk of app.querySelectorAll('.new351')){
  if(mk.classList.contains('hid405'))continue;
  const n=panelAge405(mk);if(n==null||!age405T.ages[String(n)])continue;
  const nb=document.createElement('button');nb.type='button';nb.className='new405';
  nb.textContent=fill403(U.newAt,{n:typeof years==='function'?years(n):n+' лет'});
  nb.setAttribute('onclick',"event.stopPropagation();ageMenu405('"+n+"')");
  mk.classList.add('hid405');mk.after(nb);
 }
}
render=function(...a){
 const r=B405.render.apply(this,a);
 if(on405()){try{decorate405();}catch(e){console.error(e);}}
 return r;
};

// ---------- «Детство и семья»: подработка и волонтёрство ----------
if(B405.childhoodMenu67)childhoodMenu67=function(...a){
 if(!live405())return B405.childhoodMenu67.apply(this,a);
 const sh=show,C=age405T.child;let used=false;
 show=function(title,text,opts,...more){
  if(!used&&title==='Детство и семья'&&Array.isArray(opts)){
   used=true;show=sh;
   const add=[];
   if(age405If.gig()&&typeof gigMenu298==='function')add.push({label:C.gig[0],hint:(gigActive298()?C.gigOn:'')+C.gig[1],fn:()=>gigMenu298()});
   if(age405If.vol())add.push({label:C.vol[0],hint:C.vol[1],fn:()=>volMenu348()});
   return sh.call(this,title,text,[...opts,...add],...more);
  }
  return sh.call(this,title,text,opts,...more);
 };
 try{return B405.childhoodMenu67.apply(this,a);}finally{show=sh;}
};

// ---------- тур «Школа» ----------
learn403Tours.school405={age:6,max:17,when:()=>!!s.school,
 where:{tab:'trajectory',sec:['education'],box:'.center section[data-state="school-panel"]'},go:'school405',steps:[
 {t:{sel:'.center section[data-state="school-panel"] dl.rows2733'},opt:1},
 {t:{fn:"improveGrades('self'",in:'.center'},opt:1},
 {t:{fn:'schoolEvents67',in:'.center'},opt:1},
 {t:{fn:'schoolMenu()',in:'.center'},opt:1},
 {t:{sel:'.center details.more2733[data-kind="study-panel"] > summary'},opt:1}]};
learn403T.tours.school405=age405T.tour;
if(!learn403Order.includes('school405')){const j=learn403Order.indexOf('trajectory:education');learn403Order.splice(j>=0?j:learn403Order.length,0,'school405');}
ACT403.school405=()=>{closeM403();toPanel403('center');setTab('trajectory');openPath16('education');};
// Раздел, где вы сейчас: у тура «Школа» ещё возраст до 17 и школа; пройденный — не мешает туру «Учёба».
ctx403=function(){
 if(!live403())return null;
 let o=null;
 for(const key of learn403Order){
  const d=learn403Tours[key];
  if(!d||!(s.age>=(d.age||0)))continue;
  if(d.max!=null&&s.age>d.max)continue;
  try{if(d.when&&!d.when())continue;}catch(e){continue;}
  if(!where403(d.where))continue;
  if(key==='school405'){o=o||st403();if(o.seen[key])continue;}
  return key;
 }
 return null;
};
toursMenu403=function(...a){
 const j=learn403Order.indexOf('school405'),d=learn403Tours.school405;
 let off=false;try{off=j>=0&&!!s&&(s.age>d.max||!s.school);}catch(e){}
 if(off)learn403Order.splice(j,1);
 try{return B405.toursMenu403.apply(this,a);}finally{if(off&&!learn403Order.includes('school405'))learn403Order.splice(j,0,'school405');}
};
