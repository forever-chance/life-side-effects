'use strict';
/* Сборка 275.16 «Часы не в названии должности».
   Раньше при найме часы вписывались в само название («Социальный работник · 20 ч/нед.»), потом их меняли
   («Изменить рабочие часы», неделя 276), а название оставалось со старым числом; к тому же неделя считает
   работу вместе с дорогой, а экран показывал одно число. Теперь:
   1. Часы в название не пишутся (employment28.js, careers45.js, rights31.js) — только hours28 у вакансии.
   2. Уже сохранённые названия с хвостом « · N ч/нед.» не переписываются (их сравнивают hoursJob, oldTitle, formatAsk276):
      на экране хвост срезает jobTitle27516, а после каждой отрисовки (yoScreen269) — и в тексте, где такое название
      стоит целиком (записи «Истории», резюме, карточки).
   3. Часы на экране — jobHours27516(): «30 ч/нед. + дорога 10 ч», из того же schedule23(), по которому считает week276. */
/* Помощники TAIL27516, jobTitle27516 и jobHours27516 живут в jobs270.js (рядом с jobTitle270), чтобы экраны не ломались без этого файла. */
if(typeof jobTitle270==='function')jobTitle270=function(title){return jobTitle27516(title);};

// Новое место работы из вакансии, сохранённой до 275.16 (в названии есть хвост): в должность хвост не попадает.
// Ту же очистку получают переносимые названия (hoursJob), чтобы сброс часов на 40 (everyday.js) не сработал.
if(typeof startJob16==='function'){
 const hire27516={startJob16};
 startJob16=function(...args){
  const before=typeof s!=='undefined'&&s?s.job:null,out=hire27516.startJob16.apply(this,args);
  try{
   const j=s&&s.job;
   if(j&&j!==before&&typeof j.title==='string'&&TAIL27516.test(j.title)){
    const was=j.title;j.title=jobTitle27516(was);
    if(s.hoursJob===was)s.hoursJob=j.title;
   }
  }catch(e){console.error(e);}
  return out;
 };
}

// Названия с хвостом, которые могут оказаться на экране: нынешняя должность, прежние места, вакансии и заявки.
function tailTitles27516(){
 const set=new Set(),add=t=>{if(typeof t==='string'&&TAIL27516.test(t)&&jobTitle27516(t))set.add(t);};
 try{
  if(typeof s==='undefined'||!s)return [];
  add(s.job?.title);add(s.hoursJob);
  const x=s.path16;
  for(const e of x?.experience?.employment||[])add(e?.title);
  for(const v of x?.vacancies||[])add(v?.title);
  for(const a of x?.jobApplications||[])add(a?.vacancy?.title);
  for(const o of s.job?.company18?.offers||[]){add(o?.title);add(o?.oldTitle);}
  for(const h of s.job?.company18?.history||[])add(h?.title);
 }catch(e){}
 return [...set].sort((a,b)=>b.length-a.length);
}
function tailText27516(text,list){
 let out=String(text);
 for(const t of list)if(out.indexOf(t)>=0)out=out.split(t).join(jobTitle27516(t));
 return out;
}
function tailScreen27516(root=document.body){
 if(!root||typeof document==='undefined')return;
 const list=tailTitles27516();if(!list.length)return;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode?.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 for(let n=walk.nextNode();n;n=walk.nextNode()){
  const v=n.nodeValue;
  if(v.indexOf('ч/нед')<0)continue;
  const w=tailText27516(v,list);
  if(w!==v)n.nodeValue=w;
 }
}
if(typeof yoScreen269==='function'){
 const yoScreenBase27516=yoScreen269;
 yoScreen269=function(root,...rest){
  const out=yoScreenBase27516.call(this,root,...rest);
  try{tailScreen27516(root||document.body);}catch(e){}
  return out;
 };
}
if(typeof yoText269==='function'){
 const yoTextBase27516=yoText269;
 yoText269=function(text,...rest){
  const out=yoTextBase27516.call(this,text,...rest);
  try{return typeof out==='string'&&out.indexOf('ч/нед')>=0?tailText27516(out,tailTitles27516()):out;}catch(e){return out;}
 };
}
