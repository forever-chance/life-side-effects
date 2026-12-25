'use strict';
// 526 «События каталога IV: люди и отношения». Числа и тексты — events526-data.js, что сделано и что нет — CHANGES-526.txt.
// Набор движка 525 (events525.js: reg525): одиннадцать событий E0145–E0155 о людях вокруг — свидетель на свадьбе друга,
// просьба о рекомендации, деньги на лечение родственнику, соседский школьник, сообщение бывшего в ваш день рождения,
// кофейня в долю, спор о политике, давний знакомый, прикрыть коллегу, поручитель по кредиту, совет другу.
// Кто человек окна — функции WHO525 ниже, только чтение того, что игра хранит.
// Под navigator.webdriver набор включает window.__ev526On (без флага событий нет даже в каталоге).
// Отрисовка не пишет в s, Math.random не тратится (h2752), верхних let/var нет.
function h526(k){try{return typeof h2752==='function'?h2752('526|'+k):.5;}catch(e){return .5;}}
function pick526(list,key){return list&&list.length?list[Math.floor(h526(key)*list.length)%list.length]:null;}
function fin526(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
// Живёт с героем — не «человек со стороны»: партнёр, хозяин жилья, свои дети.
function home526(p){
 try{
  if(p.id===s.housing?.occupant)return true;
  if(typeof currentPartner==='function'&&currentPartner()?.id===p.id)return true;
  if(typeof livesWith75==='function'&&livesWith75(p))return true;
 }catch(e){}
 return false;
}
function busy526(p){try{return typeof busy278==='function'&&!!busy278(p,s.clock.ticks);}catch(e){return false;}}
function friends526(){
 const [a,b]=cfg526.who.friendAge;
 return (s.people||[]).filter(p=>typeof catalogFriend245==='function'&&catalogFriend245(p)&&p.age>=a&&p.age<=b&&!home526(p)&&!busy526(p));
}
function wedOf526(id,tk){
 const W=s.social270?.weddings;if(!Array.isArray(W))return null;
 return W.find(w=>w.status==='planned'&&(w.host===id||w.partner===id)&&fin526(w.due)>tk)||null;
}
function rel526(p){try{return typeof relative2757==='function'?!!relative2757(p):['Мать','Отец','Брат','Сестра','Бабушка','Дедушка','Тётя','Дядя','Тетя'].includes(p.role);}catch(e){return false;}}
function pair526(p){const id=p?.agency55?.partner;if(!id)return null;const P=typeof living==='function'?living(id):null;return P&&P.alive!==false?P:null;}

WHO525.friend=(tk,S,id)=>pick526(friends526(),'friend|'+id+'|'+tk);
WHO525.friendWed=(tk,S,id)=>pick526(friends526().filter(p=>wedOf526(p.id,tk)),'wed|'+tk);
WHO525.sickKin=(tk,S,id)=>pick526((s.people||[]).filter(p=>p.alive!==false&&p.id!=='player'&&rel526(p)&&!home526(p)&&p.country===s.country&&p.age>=18&&
 (p.parentHealth143?.status==='active'||fin526(p.health,80)<cfg526.who.sickHealth)),'sick|'+tk);
WHO525.ex=(tk,S,id)=>pick526((s.people||[]).filter(p=>p.alive!==false&&p.role==='Бывший партнер'&&!home526(p)&&!busy526(p)),'ex|'+tk);
WHO525.oldFriend=(tk,S,id)=>pick526((s.people||[]).filter(p=>{
 if(p.alive===false||!['Друг','Знакомый'].includes(p.role)||home526(p)||p.age<16)return false;
 try{return typeof archived27527==='function'&&archived27527(p);}catch(e){return false;}
}),'old|'+tk);
WHO525.colleague=(tk,S,id)=>{let L=[];try{L=typeof colleagues485==='function'?colleagues485():[];}catch(e){}return pick526(L.filter(p=>!home526(p)&&!busy526(p)),'col|'+tk);};
WHO525.friendPair=(tk,S,id)=>pick526(friends526().filter(p=>pair526(p)),'pair|'+tk);
WHO525.friendViews=(tk,S,id)=>{
 try{
  if(typeof on383!=='function'||!on383()||typeof heroAxes383!=='function'||typeof personAxes383!=='function'||typeof gap383!=='function')return null;
  const H=heroAxes383();
  return pick526(friends526().filter(p=>gap383(H,personAxes383(p))>=cfg526.who.views),'views|'+tk);
 }catch(e){return null;}
};

reg525({tag:'526',flag:'ev526',cfg:cfg526,T:T526});
