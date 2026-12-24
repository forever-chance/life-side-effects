/* 485 «Мёртвые окна III» (fixes485-data.js — числа; разбор всех видов — CHANGES-485.txt).
   Сцена черт 277.2 «Конфликтный коллега» (rival2772) не приходила никогда: sceneMonth2772 (traits2772.js) брал людей с
   ролью «Коллега», а с кругов общения 48 коллеги — «Знакомый» с отметкой p.contexts48['work:<id>']==='colleague'.
   Теперь, если прежний месяц сцен ничего не поставил, та же проверка (стаж от полугода, промежуток rival.gap, черта
   trait-19 «Конфликтный», в вашем городе, шанс .06 × темп, canScene2772) — по коллегам нынешней работы. Ключи броска —
   прежние ('rivalWho|'+t, 'rival|'+t), окно — прежнее scenes2772.rival. Только чтение s (кроме самой сцены).
   Под navigator.webdriver — только с window.__fix485On (без флага s побайтово как без файла). */
const B485={sceneMonth2772:typeof sceneMonth2772==='function'?sceneMonth2772:null};
function on485(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix485On;}catch(e){return false;}}
// Коллеги нынешней работы: отметка круга работы 48, живы, не ушли из круга (347), не в архиве 275.27.
function colleagues485(){
 const id=s?.job?.company18?.id;if(id==null)return [];
 const key='work:'+id;
 return (s.people||[]).filter(p=>{
  if(!p||p.alive===false||p.id==='player'||p.contexts48?.[key]!==cfg485.colleague)return false;
  if(p.left347&&p.left347.key===key)return false;
  // archived27527 (275.27) через круги работы сверяет город коллеги с местом работы — поэтому раньше «где живёт».
  try{if(typeof archived27527==='function'&&archived27527(p))return false;}catch(e){}
  if(cfg485.local&&(p.country!==s.country||(p.city18&&p.city18!==residenceCity())))return false;
  return true;
 });
}
function rival485(){
 if(typeof sceneOpen2772!=='function'||!sceneOpen2772())return false;
 const t=tick2772(),st=traits2772(),S=traitScene2772;
 if(!s.job||(s.job.tenure||0)<.5||t-(st.kinds.rival??-99)<S.rival.gap)return false;
 const cs=colleagues485().filter(p=>has2772(p,'trait-19'));
 const p=pickH2772(cs,'rivalWho|'+t);
 if(p&&h2772('rival|'+t)<.06*sceneFreq2772()&&canScene2772('rival',p)){pushScene2772('rival',p);return true;}
 return false;
}
if(B485.sceneMonth2772)sceneMonth2772=function(...a){
 if(!s||!on485())return B485.sceneMonth2772.apply(this,a);
 const st=typeof traits2772==='function'?traits2772():null,n0=st?.st?.scenes??0,q0=(s.pending||[]).length;
 const out=B485.sceneMonth2772.apply(this,a);
 try{if(st&&(st.st?.scenes??0)===n0&&(s.pending||[]).length===q0)rival485();}catch(e){console.error(e);}
 return out;
};
