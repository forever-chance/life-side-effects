'use strict';
// Сборка 426 «Интерфейс: хвосты» — пять мелких пунктов бэклога 3.4 и 3.24. Только экран: s не пишется, Math.random
// не тратится; действия из списка людей — те же функции, что в окне «Встречи».
//  1. «Люди»: «Ещё фильтры» — пол, возраст, кто, где познакомились, близость, «можно позвать на свидание».
//  2. «Люди»: в карточке списка «Позвать погулять» и «На свидание»; нельзя — серые с причиной из игры.
//  3. «Вакансии» и фоновый поиск: у фильтра «Страна» — «Как там живут» (справка 391).
//  4. Панели «Персонаж» и центр: пока ниже есть продолжение, строки уходят под полосу бумаги, а не режутся краем.
//     (Остальное по «Маслу» — fixes426.css и точечно oil39313.js.)
(function(){
const T=T426;
const B426={
 people:typeof people==='function'?people:null,
 contactResults64:typeof contactResults64==='function'?contactResults64:null,
 contactMatches64:typeof contactMatches64==='function'?contactMatches64:null,
 resetContacts64:typeof resetContacts64==='function'?resetContacts64:null,
 npcCard:typeof npcCard==='function'?npcCard:null,
 vacanciesView58:typeof vacanciesView58==='function'?vacanciesView58:null,
 workOverview58:typeof workOverview58==='function'?workOverview58:null
};
const KEYS=['sex426','age426','kin426','met426','bond426','date426'];
const M426={list:false};
function has426(f){return KEYS.some(k=>f[k]);}

// ---------- кто этот человек ----------
function kin426(p){
 if(p.role==='Бывший партнер'||p.divorced&&!p.married)return 'ex';
 if(p.role==='Партнер'||p.married&&p.alive)return 'partner';
 if(typeof relative2757==='function'&&relative2757(p))return 'family';
 return p.role==='Друг'?'friend':'other';
}
// Где познакомились — по тем же записям, что чипы 275.27, но без обращения к circles48() (оно заводит состояние).
function met426(p){
 const out=new Set();
 const clubs=new Set(Object.values(typeof clubsCatalog19!=='undefined'?clubsCatalog19:{}).map(c=>c?.name).filter(Boolean));
 const keys=[...Object.keys(p.contexts48||{}),...(p.circles19||[]).map(x=>x?.key)];
 for(const k of keys){
  if(typeof k!=='string')continue;
  if(k.startsWith('work:'))out.add('work');
  else if(k.startsWith('school:'))out.add('school');
  else if(k.startsWith('study:'))out.add('study');
  else if(k.startsWith('course:'))out.add('course');
  else if(k.startsWith('neighbors:'))out.add('neighbors');
  else if(k.startsWith('partner:'))out.add('partner');
  else if(clubs.has(k))out.add('club');
 }
 for(const l of p.social17?.circles||[]){
  if(clubs.has(l))out.add('club');
  else if(l==='Работа')out.add('work');
  else if(l==='Учеба')out.add('study');
  else if(l==='Соседи')out.add('neighbors');
  else if(l==='Круг партнера')out.add('partner');
  else if(l==='Друзья друзей')out.add('friends');
  else if(/^Совместные поездки|^В гостях/.test(l))out.add('trip');
  else if(/^Творческие заказы/.test(l))out.add('orders');
 }
 if(!out.size)out.add('none');
 return out;
}
const bond426=p=>Math.round(p.inner?.affection||p.bond||0);

// ---------- погулять и свидание: та же проверка, что в окне «Встречи» ----------
// null — кнопки нет; '' — можно; строка — причина.
function walkWhy426(p){
 if(!p?.alive||s.dead||p.id==='player'||typeof meetingWhy53!=='function'||typeof meetingKinds53!=='object')return null;
 const cfg=meetingKinds53.park255;
 if(!cfg||!(s.age>=18&&p.age>=18||typeof safeSocial255==='function'&&safeSocial255(p,cfg)))return null;
 return meetingWhy53(p,'park255').join('; ');
}
function dateWhy426(p){
 if(!p?.alive||s.dead||p.id==='player'||typeof relative2757==='function'&&relative2757(p))return null;
 if(s.age>=18&&p.age>=18)return typeof meetingList255==='function'?meetingWhy53(p,'dateWalk').join('; '):null;
 if(typeof teenDateMenu54!=='function'||typeof teenWhy68!=='function')return null;
 return teenEligible54(p)||teenExisting54(p)?teenWhy68(p,'walk')||'':null;
}
const hidden426=p=>typeof archived27527==='function'&&archived27527(p); // архиву — прежнее «Написать»
function acts426(p){
 if(!p?.alive||s.dead||hidden426(p))return '';
 let walk=null,date=null;
 try{walk=walkWhy426(p);date=dateWhy426(p);}catch(e){console.error(e);}
 if(walk===null&&date===null)return '';
 const id=esc(p.id);
 const btn=(cls,fn,label,why)=>why===null?'':'<button type="button" class="small '+cls+'" onclick="'+fn+'(\''+id+'\')"'+(why?' disabled title="'+esc(why)+'"':'')+'>'+esc(label)+'</button>';
 const line=(label,why)=>'<span>'+esc(label)+': '+esc(why)+'</span>';
 const notes=walk&&walk===date?line(T.whyBoth,walk):(walk?line(T.whyWalk,walk):'')+(date?line(T.whyDate,date):'');
 return '<div class="act426">'+btn('walk426','walk426',T.walk,walk)+btn('date426','date426',T.dateBtn,date)+(notes?'<p class="why426">'+notes+'</p>':'')+'</div>';
}
window.walk426=function(id){
 const p=living(id);if(!p||walkWhy426(p)!=='')return;
 const ok=planMeeting53(id,'park255');
 // Неделя не сходится — открыто её окно, оно всё скажет само.
 if(!document.querySelector('#modal')?.open)toast((ok?T.planned:T.refused).replace('{N}',p.name));
 render();
};
window.date426=function(id){
 const p=living(id);if(!p||dateWhy426(p)!=='')return;
 if(s.age>=18&&p.age>=18)meetingList255(id,true);else teenDateMenu54(id);
};
if(B426.npcCard)npcCard=function(p,...rest){
 let html=B426.npcCard.call(this,p,...rest);
 if(!M426.list||!s||!p)return html;
 const a=acts426(p);
 return a?html.replace(/<\/article>\s*$/,()=>a+'</article>'):html;
};

// ---------- фильтры «Людей» ----------
if(B426.contactMatches64)contactMatches64=function(p,f=contactState64()){
 if(!B426.contactMatches64.call(this,p,f))return false;
 if(!f||!has426(f))return true;
 if(f.sex426&&p.gender!==f.sex426)return false;
 if(f.age426){const a=T.ages.find(x=>x[0]===f.age426);if(a&&!(p.age>=a[2]&&p.age<=a[3]))return false;}
 if(f.kin426&&kin426(p)!==f.kin426)return false;
 if(f.met426&&!met426(p).has(f.met426))return false;
 if(f.bond426&&!(p.alive&&bond426(p)>=Number(f.bond426)))return false;
 if(f.date426&&(hidden426(p)||dateWhy426(p)!==''))return false;
 return true;
};
if(B426.contactResults64)contactResults64=function(){
 const f=contactState64(),name=f.name,open=has426(f);
 // С фильтрами 426 список показывается так же, как с именем и городом: разделы открыты. Пробел в поле имени
 // подходит всем; поле — память экрана, в сохранение не идёт, и тут же возвращается.
 if(open&&!name)f.name=' ';
 M426.list=true;
 try{return B426.contactResults64.apply(this,arguments);}
 finally{M426.list=false;f.name=name;}
};
function words426(f){
 const out=[];
 if(f.sex426)out.push(f.sex426==='f'?T.sexF:T.sexM);
 if(f.age426)out.push(T.ages.find(x=>x[0]===f.age426)?.[1]||'');
 if(f.kin426)out.push(T.kins[f.kin426]);
 if(f.met426)out.push(T.mets[f.met426]);
 if(f.bond426)out.push(T.bond+' '+String(T.bonds.find(x=>x[0]===f.bond426)?.[1]||'').toLowerCase());
 if(f.date426)out.push(T.date);
 return out.filter(Boolean).map((w,i)=>i?w.charAt(0).toLowerCase()+w.slice(1):w).join(' · ');
}
function select426(f,key,label,entries,any){
 const cur=f[key]||'';
 return '<label>'+esc(label)+'<select id="contact-'+key+'" onchange="updateContacts426(\''+key+'\',this.value)"><option value="">'+esc(any)+'</option>'+
  entries.map(([v,n])=>'<option value="'+v+'"'+(cur===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
}
function filters426(){
 const f=contactState64();
 const present=new Set();for(const p of s.people)for(const k of met426(p))present.add(k);
 if(f.met426)present.add(f.met426);
 const word=words426(f);
 return '<details class="more426"'+(f.open426?' open':'')+' ontoggle="toggleFilters426(this.open)"><summary>'+esc(T.more)+'<small>'+esc(word)+'</small></summary>'+
  '<div class="contact-filters64 filters426" role="search" aria-label="'+esc(T.more)+'">'+
  select426(f,'sex426',T.sex,[['f',T.sexF],['m',T.sexM]],T.sexAny)+
  select426(f,'age426',T.age,T.ages.map(a=>[a[0],a[1]]),T.ageAny)+
  select426(f,'kin426',T.kin,Object.entries(T.kins),T.kinAny)+
  select426(f,'met426',T.met,Object.entries(T.mets).filter(([k])=>present.has(k)),T.metAny)+
  select426(f,'bond426',T.bond,T.bonds,T.bondAny)+
  '<label class="check426"><input type="checkbox" id="contact-date426"'+(f.date426?' checked':'')+' onchange="updateContacts426(\'date426\',this.checked?\'1\':\'\')">'+esc(T.date)+'</label>'+
  '</div></details>';
}
window.toggleFilters426=function(open){contactState64().open426=!!open;};
window.updateContacts426=function(key,value){
 if(!KEYS.includes(key))return;
 const f=contactState64();f[key]=value;
 const out=document.querySelector('#contact-results64');if(out)out.innerHTML=contactResults64();
 const word=document.querySelector('.more426>summary small');if(word)word.textContent=words426(f);
};
if(B426.people)people=function(...a){
 const html=B426.people.apply(this,a);
 try{return html.replace('<div id="contact-results64">',()=>filters426()+'<div id="contact-results64">');}
 catch(e){console.error(e);return html;}
};
if(B426.resetContacts64)resetContacts64=function(...a){
 const f=contactState64();for(const k of KEYS)delete f[k];
 for(const k of KEYS){const e=document.querySelector('#contact-'+k);if(e){if(e.type==='checkbox')e.checked=false;else e.value='';}}
 const word=document.querySelector('.more426>summary small');if(word)word.textContent='';
 return B426.resetContacts64.apply(this,a);
};

// ---------- «Как там живут» у фильтра «Страна» в вакансиях ----------
function refs426(html,label){
 if(typeof countryLife391!=='function'||!s||!String(html).includes('aria-label="'+label+'"'))return html;
 const t=document.createElement('template');t.innerHTML=html;
 let n=0;
 for(const sel of t.content.querySelectorAll('select[aria-label="'+label+'"]')){
  const box=sel.closest('label');if(!box||box.querySelector('.ref426'))continue;
  const cc=(sel.querySelector('option[selected]')||sel.querySelector('option'))?.getAttribute('value');
  if(!countries[cc])continue;
  const b=document.createElement('button');b.type='button';b.className='ref426';
  b.textContent=cc===s.country?T.refHere:T.ref;b.setAttribute('onclick',"countryLife391('"+cc+"')");
  box.append(b);n++;
 }
 return n?t.innerHTML:html;
}
if(B426.vacanciesView58)vacanciesView58=function(...a){
 const html=B426.vacanciesView58.apply(this,a);
 try{return refs426(html,'Страна');}catch(e){console.error(e);return html;}
};
if(B426.workOverview58)workOverview58=function(...a){
 const html=B426.workOverview58.apply(this,a);
 try{return refs426(html,'Фоновый поиск · Страна');}catch(e){console.error(e);return html;}
};

// ---------- панели: «есть продолжение ниже» ----------
function under426(){
 for(const p of document.querySelectorAll('#app .left.game-panel,#app .center.game-panel'))
  p.classList.toggle('under426',p.clientHeight>0&&p.scrollHeight-p.clientHeight-p.scrollTop>2);
}
const F426={raf:0};
function later426(){if(F426.raf)return;F426.raf=requestAnimationFrame(()=>{F426.raf=0;under426();});}
if(typeof document!=='undefined'){
 document.addEventListener('scroll',later426,{capture:true,passive:true});
 document.addEventListener('toggle',later426,true);
 document.addEventListener('click',later426,true);
 window.addEventListener('resize',later426);
 const app=document.querySelector('#app');
 if(app&&typeof MutationObserver==='function')new MutationObserver(later426).observe(app,{childList:true,subtree:true});
 later426();
}
})();
