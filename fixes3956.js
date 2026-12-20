// 395.6: приглашение знакомых (social49: прогулка, кофе, компания, созвон) — карточкой 273.
// Окно 49 оставалось старой таблицей «Встреча» с восемью строками. Теперь: текст приглашения наверху, строки «Кто»,
// «Время», «Расходы», «Ответить», главные — «Согласиться и запланировать» и «Отказаться» (или «Отменить встречу»),
// люди — внизу. Подписи вариантов, их порядок и choose(i) прежние: карточку кладёт обёртка socialEventMenu49 перед
// прежней функцией. Только показ: в s ничего не пишет, случайные числа не тратит.
const B3956={socialEventMenu49:typeof socialEventMenu49==='function'?socialEventMenu49:null};
function card3956(id){
 const q=typeof social49==='function'?social49().invitations.find(q=>q.id===id):null;if(!q)return null;
 return {kind:'social3956',area:'Люди',table:()=>false,build:ctx=>{
  const vis=(ctx&&Array.isArray(ctx.opts)?ctx.opts:[]).filter(o=>o&&!o.hidden&&typeof o.label==='string').map(o=>o.label);
  const people=(q.members||[]).map(id=>s.people.find(p=>p.id===id)).filter(Boolean);
  const task=s.clock.tasks.find(t=>t.id===q.task),hours=q.kind==='call'?1:2,rows=[];
  if(people.length)rows.push({label:'Кто',value:people.map(p=>p.name).join(', ')});
  rows.push({label:'Время',value:hours+' ч/нед. · месяц'});
  rows.push({label:'Расходы',value:q.feeRatio?money(countries[q.country].cost*q.feeRatio):'нет'});
  if(q.status==='offered'){
   const end=Math.max(q.created??0,(q.expires??s.clock.ticks+1)-1);
   rows.push({label:'Ответить',value:typeof monthGen27526==='function'?'до конца '+monthGen27526(end):'ещё '+Math.max(0,q.expires-s.clock.ticks)+' мес.'});
  }else rows.push({label:'Состояние',value:String(circleStatuses48[q.status]||q.status)});
  if(task&&task.blocked49)rows.push({label:'Сейчас',value:task.blocked49});
  if(q.attended&&q.attended.length)rows.push({label:'Пришли',value:q.attended.map(id=>s.people.find(p=>p.id===id)?.name).filter(Boolean).join(', ')});
  const want=['Согласиться и запланировать','Отказаться','Отменить встречу'];
  const main=vis.filter(l=>want.includes(l)).slice(0,2),foot=vis.filter(l=>!main.includes(l));
  if(typeof foot273!=='undefined')foot.push(foot273);
  return {rows,sub:String(q.text||''),main,foot,need:[],more:[],text:false};
 }};
}
if(B3956.socialEventMenu49)socialEventMenu49=function(id){
 let card=null;
 try{if(s&&!s.dead&&typeof nextCard273!=='undefined'&&!nextCard273){card=card3956(id);if(card)nextCard273=card;}}catch(e){console.error(e);card=null;}
 try{return B3956.socialEventMenu49.apply(this,arguments);}
 finally{if(card)Promise.resolve().then(tidy3956);if(card&&typeof nextCard273!=='undefined'&&nextCard273===card)nextCard273=null;}
};
// «Подробнее» без содержимого (вся таблица уже строками наверху) — спрятать.
function tidy3956(){
 const d=typeof document!=='undefined'?document.getElementById('modal'):null,m=d&&d.querySelector('details.more273');if(!m)return;
 const all=m.querySelector('.all-body273'),oth=m.querySelector('.others273'),inf=m.querySelector('.infos273');
 if(all&&!all.textContent.trim()&&(!oth||!oth.textContent.trim())&&(!inf||!inf.textContent.trim()))m.hidden=true;
}
// Хроническое состояние (health25 chronicMenu25: артроз, астма…) — карточкой 273. Наверху — сейчас, помощь, цена;
// главные — доступные из трёх вариантов помощи; «Как менялось» — история и пометка таблицы.
const B3956c={chronicMenu25:typeof chronicMenu25==='function'?chronicMenu25:null};
function chronicCard3956(id){
 const q=typeof condition25==='function'?condition25(id):null,d=typeof chronicCatalog25!=='undefined'?chronicCatalog25[id]:null;if(!q||!d)return null;
 return {kind:'chronic3956',area:'Здоровье',allTitle:'Как менялось',table:(r,g)=>g.title!=='Состояние',build:ctx=>{
  const opts=(ctx&&Array.isArray(ctx.opts)?ctx.opts:[]).filter(o=>o&&!o.hidden&&typeof o.label==='string');
  const v=l=>typeof rowValue273==='function'?rowValue273(ctx.detail,l,'Состояние'):'';
  const rows=[];
  for(const [l,k] of [['Сейчас','Сейчас'],['Помощь','Помощь'],['Тяжесть','Тяжесть в игре'],['Платная помощь','Стоимость платной помощи']]){const x=v(k);if(x)rows.push({label:l,value:x});}
  if(s.age<18)rows.push({label:'Платят',value:'родители'});
  const care=['Подключить регулярную платную помощь','Выбрать помощь без оплаты','Остановить регулярную помощь'];
  const main=opts.filter(o=>!o.disabled&&care.includes(o.label)).slice(0,2).map(o=>o.label);
  const foot=opts.map(o=>o.label).filter(l=>!main.includes(l));
  if(typeof foot273!=='undefined')foot.push(foot273);
  return {rows,main,foot,need:[],more:[],text:false};
 }};
}
if(B3956c.chronicMenu25)chronicMenu25=function(id){
 let card=null;
 try{if(s&&!s.dead&&typeof nextCard273!=='undefined'&&!nextCard273){card=chronicCard3956(id);if(card)nextCard273=card;}}catch(e){console.error(e);card=null;}
 try{return B3956c.chronicMenu25.apply(this,arguments);}
 finally{if(card&&typeof nextCard273!=='undefined'&&nextCard273===card)nextCard273=null;}
};
// 395.7: общее дело с коллегой или одноклассником (circles48 circleEventMenu48: совместный проект, наставник, встреча,
// разногласие) — карточкой 273. Было: старая таблица «Общее дело» на весь экран, кнопки — за краем. Теперь: ситуация
// под заголовком, строками — кто и где, время, что даст и шанс (их считает 275.22), срок ответа, «Если не выйдет»; главные — прежние варианты ответа. Подписи, порядок вариантов и choose(i) прежние. Только показ.
const B3957={circleEventMenu48:typeof circleEventMenu48==='function'?circleEventMenu48:null};
function circleCard3957(id){
 const q=typeof circles48==='function'?circles48().invitations.find(q=>q.id===id):null;if(!q)return null;
 return {kind:'circle3957',area:'Люди',table:()=>false,build:ctx=>{
  const vis=(ctx&&Array.isArray(ctx.opts)?ctx.opts:[]).filter(o=>o&&!o.hidden&&typeof o.label==='string').map(o=>o.label);
  const v=l=>typeof rowValue273==='function'?rowValue273(ctx.detail,l,'Общее дело'):'';
  const p=s.people.find(p=>p.id===q.person),rows=[];
  rows.push({label:'Кто',value:[p&&p.name,q.scopeTitle].filter(Boolean).join(' · ')});
  for(const l of ['Время','Что даст','Шанс','Если не выйдет']){let x=v(l);if(l==='Шанс')x=String(x).replace(/\.\s*$/,'');if(x)rows.push({label:l,value:x});}
  if(q.status==='offered'){
   const end=Math.max(q.created??0,(q.expires??s.clock.ticks+1)-1);
   rows.push({label:'Ответить',value:typeof monthGen27526==='function'?'до конца '+monthGen27526(end):'ещё '+Math.max(0,q.expires-s.clock.ticks)+' мес.'});
  }else{const st=v('Состояние');if(st)rows.push({label:'Состояние',value:st});}
  for(const l of ['Прогресс','Доступность','Результат']){const x=v(l);if(x)rows.push({label:l,value:x});}
  const more=[];
  const ans=['Согласиться и запланировать','Обсудить конкретные задачи','Отказаться','Оставить пока без обсуждения','Отменить совместное занятие'];
  const main=vis.filter(l=>ans.includes(l)).slice(0,2),foot=vis.filter(l=>!main.includes(l));
  if(typeof foot273!=='undefined')foot.push(foot273);
  return {rows,sub:String(v('Ситуация')||q.text||''),main,foot,need:[],more,text:false};
 }};
}
if(B3957.circleEventMenu48)circleEventMenu48=function(id){
 let card=null;
 try{if(s&&!s.dead&&typeof nextCard273!=='undefined'&&!nextCard273){card=circleCard3957(id);if(card)nextCard273=card;}}catch(e){console.error(e);card=null;}
 try{return B3957.circleEventMenu48.apply(this,arguments);}
 finally{if(card&&typeof nextCard273!=='undefined'&&nextCard273===card)nextCard273=null;}
};
