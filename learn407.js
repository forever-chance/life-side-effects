'use strict';
// Сборка 407: «Вторая волна обучения» (план — docs/plans/tutorial/plan-403.md, разделы 3.2, 3.4, 4). Тексты и данные —
// learn407-data.js; движки — 403 (туры), 404 (вопросы и проводник), 406 (уроки). Новых механик нет.
// • Вопросы 404 — ещё 80 (всего 120): встают в конец faq404Q, разделы «Творчество и досуг» и «Старость и наследство» —
//   в faq404Cats. Поиск, «Найти действие» → «Вопросы», «Помощь → Вопросы и ответы» видят их сами.
// • Туры 403 второй волны — шесть кнопок «Чем заняться» (hub:*), «Детство и семья», «Открыть своё дело», «Портфолио и
//   заказы», «Личная жизнь», «Пенсия и пособия», «Вложения», «Кредитная история и займы»: окна, в learn403Order — после
//   окон 403 (окна раньше экранов). Приходят после нажатия игрока, один раз: «сразу показывать» — тур, по умолчанию и
//   «предлагать» — плашкой «Впервые здесь?» (первые три тура «сразу» остаются турам 403).
// • Уроки 406 второй волны: собеседование, просрочка, ребёнку 6 лет, дети после расставания (окно 275.81), диагноз
//   (окно 281), выгорание (281.1), герой решил сам (382), новая страна, конец жизни. Условия кнопки у часов — в
//   event406If (только чтение). Урок «Что дальше» — кнопкой на экране завершённой жизни: движок 406 при s.dead молчит,
//   здесь своя кнопка (только DOM), окно урока — по нажатию.
// • В s ничего: пройденное — window.localStorage 'life403-learn'. Под navigator.webdriver без window.__learn403On
//   выключено. Отрисовка не пишет в s, Math.random нет, верхних let/var нет (проба 351).
const B407={render,scan403,mode403};
const L407={offer:false};

function on407(){try{return on403();}catch(e){return false;}}
function fin407(v){return Number.isFinite(v)?v:0;}
function tick407(){return fin407(s?.clock?.ticks);}

// ---------- вопросы ----------
for(const k of Object.keys(faq407Cats))if(!faq404Cats[k])faq404Cats[k]=faq407Cats[k];
for(const q of faq407Q)if(!faq404Q.some(x=>x.id===q.id))faq404Q.push(q);

// Снимаете жильё (с объявлением или без) — проверка «можно ли» для вопроса «Как съехать со съёмной квартиры?».
CHK404.rent407=()=>s.housing?.mode==='rent'?'':event406T.why.rent;

// ---------- туры ----------
Object.assign(learn403Tours,learn407Tours);
for(const k of Object.keys(learn407T.tours))learn403T.tours[k]=learn407T.tours[k];
{
 const at=learn403Order.indexOf('win:housing');
 const add=learn407Order.filter(k=>!learn403Order.includes(k));
 learn403Order.splice(at>=0?at+1:0,0,...add);
}
// Туры второй волны — дополнение: при режиме по умолчанию (игрок не выбирал «сразу показывать») они не тратят «первые
// три тура сразу», а приходят плашкой «Впервые здесь?». Выбрано «сразу показывать» — сразу, как туры 403.
mode403=function(o){
 const m=B407.mode403.apply(this,arguments);
 return m==='auto'&&L407.offer&&!(o&&o.mode)?'offer':m;
};
scan403=function(...a){
 let key=null;
 try{if(live403()&&!L403.cur)key=ctx403();}catch(e){}
 L407.offer=!!(key&&learn407Tours[key]);
 try{return B407.scan403.apply(this,a);}finally{L407.offer=false;}
};
Object.assign(ACT403,{
 hubHealth:()=>healthHub65(),hubFamily:()=>familyHub65(),hubContacts:()=>contactsHub65(),hubTravel:()=>travelHub65(),
 hubFinance:()=>financeHub65(),hubLeisure:()=>leisureHub65(),hubChild:()=>familyHub65(),
 enterprise:()=>enterpriseMenu152(),portfolio:()=>creativeMenu47(),
 pension:()=>pensionMenu283(),invest:()=>investMenu378(),credit:()=>creditMenu344()
});

// ---------- уроки ----------
for(const k of learn407T.order){
 if(!event406T.lessons[k])event406T.lessons[k]=learn407T.lessons[k];
 if(!event406T.order.includes(k))event406T.order.push(k);
}
function own407(p){try{return typeof ownChild53==='function'&&!!ownChild53(p);}catch(e){return false;}}
Object.assign(event406If,{
 // позвали на собеседование (обычная заявка или входящее предложение)
 interview:()=>(s.path16?.jobApplications||[]).some(a=>a&&a.status==='interview'),
 // просроченный платёж за последние три месяца или неоплаченный счёт без рассрочки
 late:()=>{
  const T=tick407();
  if((s.money344?.late||[]).some(x=>x&&Number.isFinite(x.t)&&T-x.t<=3))return true;
  return (s.debts||[]).some(d=>d&&d.type==='bill32'&&fin407(d.balance)>.01&&(d.repayment35?.status!=='active'||d.repayment35.c578!=null/* 578 */));
 },
 // своему ребёнку исполнилось 6 (первые 4 месяца), он живёт с вами
 school6:()=>(s.people||[]).some(p=>{
  if(!p||p.alive===false||p.age!==6||!own407(p))return false;
  const b=p.bio27?.born;return !Number.isFinite(b)||tick407()-b-72<=4;
 }),
 burn:()=>!!s.habits2811?.burn?.on,
 // герой решил сам (382) — последние три месяца
 decided:()=>{const h=s.char382?.h||[],x=h[h.length-1];return !!x&&Number.isFinite(x.t)&&tick407()-x.t<=3;},
 // переехали в другую страну — первые три месяца
 abroad:()=>{
  const r=s.path16?.residenceHistory||[];
  const last=r[r.length-1];if(!last||last.country!==s.country||!Number.isFinite(last.from)||tick407()-last.from>3)return false;
  return r.slice(0,-1).some(x=>x&&x.country&&x.country!==s.country);
 }
});

// ---------- «Что дальше» на экране завершённой жизни ----------
function deadOk407(){
 try{return on407()&&typeof s!=='undefined'&&!!s&&!!s.dead&&mode406()!=='off'&&!seen406('death');}catch(e){return false;}
}
function deathLesson407(){
 if(!on407()||!s)return;
 const L=event406T.lessons.death;if(!L)return;
 mark406('death');
 show(L.title,L.intro,[{label:event406T.ui.close,fn:()=>{}}]);
 const d=document.getElementById('modal');
 if(!d||!d.open||d.querySelector('.lesson406'))return;
 const at=anchor406(d);
 if(at)at[0].insertAdjacentHTML(at[1],blockHTML406('death',true));
 document.querySelectorAll('.lesson407-end').forEach(e=>e.remove());
}
function decorate407(){
 const app=document.getElementById('app');if(!app)return;
 const box=app.querySelector('.end');
 let b=box&&box.querySelector('.lesson407-end');
 if(!box||!deadOk407()){if(b)b.remove();return;}
 if(b)return;
 const U=learn407T.ui;
 b=document.createElement('button');b.type='button';b.className='lesson407-end';b.title=U.endTitle;b.textContent=U.end;
 b.setAttribute('onclick','deathLesson407()');
 // перед «Продолжить за близкого →» / «Другая жизнь →» (прямые кнопки блока; кнопки итогов 309 — глубже)
 const first=box.querySelector(':scope > button');
 if(first)box.insertBefore(b,first);else box.appendChild(b);
}
render=function(...a){
 const r=B407.render.apply(this,a);
 if(on407()){try{decorate407();}catch(e){console.error(e);}}
 return r;
};
