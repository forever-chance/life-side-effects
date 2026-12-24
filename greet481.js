'use strict';
// 481 «Поздравления без календаря» (замер 24.12, report-2412: годовщина свадьбы — 28,6 записи на жизнь, «Ваш день
// рождения» — 31, дни рождения своих детей — 23, «Прибавка за стаж» — 18,7). В «Историю» остаются только:
//  - годовщина свадьбы (359) — первая и кратные 5 (5, 10, 15, 20…);
//  - свой день рождения взрослым (359, «Ваш день рождения · N лет» — праздник, в семье, в части, звонок домой) — 18 и
//    кратные 5 с 20 лет, первый с нынешним партнёром (пара началась меньше года назад, s.wed359.pt) и первый в новом
//    городе или стране (s.greet481.bc — где отмечали прошлый); «Тихий день рождения» и «в одиночестве» — как было (375);
//  - день рождения своего ребёнка (361, «День рождения · Имя · N лет», и выбор подарка 401) — с 1 до 7 лет включительно;
//    18-летие взрослого ребёнка — записью (413 делала его тихим: 18 не кратно 5); «Забыли» — как было;
//  - «Прибавка за стаж» (421) — 5, 10 и 20 лет у работодателя и упор в вилку (было 1, 2, 3, 5, 10).
// Остальное — тихо тем же приёмом, что 413: источник greet481 в контексте режиссёра 277 на время записи → класс «рутина»
// (в «Историю» не идёт). Деньги, подарки, отношения, память, «Что изменилось» — прежние: функции зовутся как были, меняется
// только класс записи. Чтобы прежние системы не решили, что записи не было, и не пошли другим путём: rec361 у тихого дня
// рождения ребёнка отвечает «записано» (память текста 361 та же), подарки 361 на тихий свой день рождения дописываются к
// пустой заготовке (без «Перевода на день рождения» вместо неё), 382 не пишет «Вы решили сами» о тихом поздравлении.
// Тихие поздравления копятся в s.greet481.L, «Итоги прожитого года» (yearSummary277) читают их и дописывают одну фразу
// «Отметили годовщину свадьбы и день рождения дочери.» — только чтение; сколько прочитано, помнит страница (Z481.sum),
// список укорачивает ход года (обёртка rollYear).
// Под navigator.webdriver всё выключено, пока тест не задал window.__greet481On. Отрисовка не пишет, случайные числа игры
// не тратятся, верхних let/var нет.
const B481={};
for(const k of ['pdDo359','bday359','heroGifts361','kidDone361','rec361','giftPick401','closeQuiet413','decide382','tenStep421','yearSummary277','rollYear','transformLife274'])B481[k]=typeof window[k]==='function'?window[k]:null;
const Z481={sum:null,bdq:null,kid:false,kidHit:false};
function on481(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__greet481On;}catch(e){return false;}}
function t481(){return s?.clock?.ticks??0;}
function st481(){const z=s.greet481??={v:481,L:[]};z.L??=[];return z;}
function keepAn481(n){return Number.isInteger(n)&&(cfg481.an.keep.includes(n)||n>0&&n%cfg481.an.step===0);}
function keepBdAge481(a){return cfg481.bd.keep.includes(a)||a>=cfg481.bd.from&&a%cfg481.bd.step===0;}
function kidQuiet481(k){return Number.isFinite(k)&&k>cfg481.kid.upTo;}
function place481(){let c='';try{c=residenceCity();}catch(e){}return (s.country||'')+'|'+c;}
function firstPartner481(){
 let P=null;try{P=currentPartner();}catch(e){}
 if(!P)return false;
 const pt=s.wed359?.pt?.[P.id],t=t481();
 return Number.isFinite(pt)&&pt>=0&&t>=pt&&t-pt<12;
}
function note481(k,p){
 try{const z=st481();z.L.push({t:t481(),k,id:p?.id??null,g:p?.gender==='f'?'f':'m'});if(z.L.length>40)z.L.splice(0,z.L.length-40);}catch(e){console.error(e);}
}
// Запись внутри fn с этими заголовками — рутина (в «Историю» не идёт).
function quiet481(fn){
 if(typeof ctx277==='undefined'||!Array.isArray(ctx277))return fn();
 ctx277.push('greet481');
 try{return fn();}finally{const i=ctx277.lastIndexOf('greet481');if(i>=0)ctx277.splice(i,1);}
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['routine',{fn:'greet481',re:/^(Годовщина свадьбы|Ваш день рождения|День рождения) · /}]);}catch(e){console.error(e);}

// ---------- 359: годовщина свадьбы ----------
function anQuiet481(x){return !!x&&x.kind==='an'&&!keepAn481(x.n);}
if(B481.pdDo359)pdDo359=function(key,how,...a){
 if(!on481())return B481.pdDo359.call(this,key,how,...a);
 let x=null;try{x=pdNow359().find(y=>y.key===key)||null;}catch(e){console.error(e);}
 if(!anQuiet481(x)||how==='skip')return B481.pdDo359.call(this,key,how,...a);
 const r=quiet481(()=>B481.pdDo359.call(this,key,how,...a));
 if(r)note481('an',x.p);
 return r;
};

// ---------- 359: свой день рождения ----------
if(B481.bday359)bday359=function(age,...a){
 if(!on481()||!s||s.dead||!(age>=18))return B481.bday359.call(this,age,...a);
 const W=s.wed359;
 if(!W||W.bdy===age)return B481.bday359.call(this,age,...a);
 const plan=W.bd?.age===age?W.bd:null,z=st481(),prev=z.bc,here=place481();
 z.bc=here;
 const record=!!plan&&['party','family','unit','call'].includes(plan.how);
 const keep=keepBdAge481(age)||firstPartner481()||prev!=null&&prev!==here;
 if(keep||!record)return B481.bday359.call(this,age,...a);
 Z481.bdq=age;
 const r=quiet481(()=>B481.bday359.call(this,age,...a));
 note481('bd',null);
 return r;
};
// Подарки 361 к тихому своему дню рождения: дописываются к заготовке, как к записи (иначе 361 пошла бы путём «записи нет»).
if(B481.heroGifts361)heroGifts361=function(age,...a){
 if(!on481()||Z481.bdq!==age||typeof newRec361!=='function')return B481.heroGifts361.call(this,age,...a);
 Z481.bdq=null;
 const base=newRec361,dummy={title:'',text:''};
 newRec361=function(head,re){const e=base(head,re);return e||(re&&re.test('Ваш день рождения · ')?dummy:null);};
 try{return B481.heroGifts361.call(this,age,...a);}finally{newRec361=base;}
};

// ---------- 361 и 401: день рождения своего ребёнка ----------
if(B481.kidDone361)kidDone361=function(key,...a){
 if(!on481())return B481.kidDone361.call(this,key,...a);
 const D=s.bday361?.kd?.[key];
 if(!D||D.done||!kidQuiet481(+D.k))return B481.kidDone361.call(this,key,...a);
 const id=String(key).split('|')[1],p=(s.people||[]).find(x=>x.id===id);
 Z481.kid=true;Z481.kidHit=false;
 try{return B481.kidDone361.call(this,key,...a);}
 finally{Z481.kid=false;if(Z481.kidHit)note481('kid',p);Z481.kidHit=false;}
};
if(B481.rec361)rec361=function(c,title,text,...a){
 if(!Z481.kid||!/^День рождения · /.test(String(title||'')))return B481.rec361.call(this,c,title,text,...a);
 quiet481(()=>B481.rec361.call(this,c,title,text,...a));
 Z481.kidHit=true;
 return true; // запись была бы — 361 помнит текст, как помнила
};
if(B481.giftPick401)giftPick401=function(c,kind,...a){
 if(!on481()||c?.m!=='kid')return B481.giftPick401.call(this,c,kind,...a);
 let e=null;try{e=find401(c);}catch(err){console.error(err);}
 if(!e||!kidQuiet481(+e.k))return B481.giftPick401.call(this,c,kind,...a);
 const r=quiet481(()=>B481.giftPick401.call(this,c,kind,...a));
 if(r!==false)note481('kid',e.p);
 return r;
};
// 18-летие взрослого своего ребёнка (дни рождения близких 361, 413 делала тихими всё, что не кратно 5) — записью.
function ownKid481(p){try{return typeof ownChild53==='function'&&!!ownChild53(p);}catch(e){return false;}}
if(B481.closeQuiet413)closeQuiet413=function(e,...a){
 try{if(on481()&&e?.p&&ownKid481(e.p)&&typeof age413==='function'&&age413(e.p)===cfg481.kid.adult)return false;}catch(err){console.error(err);}
 return B481.closeQuiet413.call(this,e,...a);
};

// ---------- 382: «Вы решили сами» о тихом поздравлении ----------
function itemQuiet481(it){
 const k=it?.ref?.kind,id=String(it?.ref?.id??'');
 if(k==='w359')return anQuiet481(pdNow359().find(y=>y.key===id));
 if(k==='b361'&&id.startsWith('k|')){const e=(typeof kidList361==='function'?kidList361(t481()):[]).find(x=>x.key===id);return !!e&&kidQuiet481(+e.k);}
 return false;
}
if(B481.decide382)decide382=function(it,K,...a){
 let q=false;try{q=on481()&&itemQuiet481(it);}catch(e){console.error(e);}
 const res=B481.decide382.call(this,it,K,...a);
 if(q&&res?.tr&&!res.tr.logged)res.tr={...res.tr,logged:true,spent:0,hours:0};
 return res;
};

// ---------- 421: прибавка за стаж ----------
if(B481.tenStep421)tenStep421=function(...a){
 if(!on481()||typeof cfg421==='undefined'||!cfg421?.tenure)return B481.tenStep421.apply(this,a);
 const old=cfg421.tenure.rec;
 cfg421.tenure.rec=cfg481.tenure;
 try{return B481.tenStep421.apply(this,a);}finally{cfg421.tenure.rec=old;}
};

// ---------- «Итоги прожитого года»: одна фраза вместо тихих записей ----------
function phrase481(text){
 const L=s?.greet481?.L||[];if(!L.length)return '';
 const parts=[],kids=new Map();
 for(const e of L)if(e.k==='kid'&&!kids.has(e.id))kids.set(e.id,e.g);
 if(L.some(e=>e.k==='an')&&!/годовщину свадьбы/.test(text))parts.push(T481.an);
 if(L.some(e=>e.k==='bd')&&!/Отметили день рождения|свой день рождения/.test(text))parts.push(T481.bd);
 if(kids.size){const k=kids.size>1?T481.kid.many:T481.kid[[...kids.values()][0]==='f'?'f':'m'];if(!text.includes(k))parts.push(k);}
 if(!parts.length)return '';
 const list=typeof listRu277==='function'?listRu277(parts):parts.join(', ');
 return T481.lead.replace('{L}',list);
}
if(B481.yearSummary277)yearSummary277=function(oldText,...a){
 const text=B481.yearSummary277.call(this,oldText,...a);
 if(!on481()||typeof text!=='string')return text;
 try{
  Z481.sum=(s?.greet481?.L||[]).length;
  const ph=phrase481(text);
  return ph?text+' '+ph:text;
 }catch(e){console.error(e);return text;}
};
if(B481.rollYear)rollYear=function(...a){
 Z481.sum=null;
 try{return B481.rollYear.apply(this,a);}
 finally{
  try{
   const z=on481()&&s?.greet481;
   if(z&&Array.isArray(z.L)){
    if(Z481.sum!=null)z.L.splice(0,Z481.sum);
    const t=t481();z.L=z.L.filter(e=>t-e.t<=cfg481.keep);
   }
  }catch(e){console.error(e);}
  Z481.sum=null;Z481.bdq=null;
 }
};

// Продолжение 274: у нового героя — свой счёт.
if(B481.transformLife274)transformLife274=function(F,O,...rest){
 const out=B481.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.greet481)delete F.greet481;}catch(e){console.error(e);}
 return out;
};
