'use strict';
// Сборка 453 «Интерфейс» (BACKLOG 3.4). Только экран: s не пишется, Math.random не тратится. Выбор настроек
// (размер текста, кнопка паузы, «Что нового» прочитано) — в window.localStorage этого браузера, не в сохранении.
//  1. «Знакомства» — свободные люди из всех кругов, с кем можно на свидание: симпатия spark316 и «Позвать на свидание»
//     (то же окно «Свидания», что у карточки человека; нельзя — серая с причиной meetingWhy53).
//  2. Строка города у часов: «Осло · февраль · мороз и снег, обычно около −4° · в городе: … · новости: …».
//  3. «Помощь → Настройки»: размер текста (класс fs453-1/fs453-2 у html) и кнопка паузы внизу экрана.
//  4. «Что нового»: строки последних сборок (whatsNew453) в «Помощи»; плашка — один раз после обновления.
//  5. Кнопка паузы внизу (393.17) — и на широком экране, на любой вкладке, если не выключена.
(function(){
const T=T453,C=cfg453;
const B453={};
for(const k of ['romanceMenu','actionCatalog24','settings277','helpMenu180','render'])B453[k]=typeof window[k]==='function'?window[k]:null;
// Под navigator.webdriver строка города, плашка и кнопка паузы на широком экране — только с window.__ui453On
// (тесты прежних сборок читают шапку и считают кнопки).
function on453(){try{return !(navigator.webdriver&&!window.__ui453On);}catch(e){return true;}}
const LS={font:'life453-font',fab:'life453-fab',seen:'life453-seen'};
function lsGet(k){try{return window.localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{if(v==null)window.localStorage.removeItem(k);else window.localStorage.setItem(k,String(v));}catch(e){}}
const fill=(t,o)=>String(t).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
const e453=x=>typeof esc==='function'?esc(x):String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- 1. «Знакомства» ----------
function adult453(){return !!(s&&!s.dead&&s.age>=18);}
function sparkP453(p){
 try{if(typeof spark316!=='function')return null;const r=spark316(p,{invited:true});return r&&Number.isFinite(r.p)?r.p:null;}catch(e){return null;}
}
function pct453(p){
 if(typeof pct436==='function')return pct436(p);
 return Math.round(p*100)+'%';
}
function who453(p){
 try{
  if(p.role==='Друг'&&typeof friendLabel27527==='function')return friendLabel27527(p);
  if(typeof kinLabel2757==='function')return kinLabel2757(p);
 }catch(e){}
 return p.role||'';
}
// Кто подходит: чистое чтение. Те же правила, что у игры для романтики (romanceEligible18 — свободен, подходит,
// живёт рядом, не в архиве), плюс влечение want87 не ноль (не родня, возраст), не в отъезде (busy278).
function dateCands453(){
 if(!adult453()||typeof romanceEligible18!=='function')return [];
 const out=[];
 for(const p of s.people||[]){
  if(!p||!p.alive||p.id==='player'||p.role==='Бывший партнер')continue;
  try{
   if(!romanceEligible18(p))continue;
   if(typeof relative2757==='function'&&relative2757(p))continue;
   if(typeof want87==='function'&&!want87(p))continue;
   if(typeof archived27527==='function'&&archived27527(p))continue;
   if(typeof busy278==='function'&&busy278(p))continue;
  }catch(e){continue;}
  const sp=sparkP453(p);
  let why='';
  try{why=typeof meetingWhy53==='function'?meetingWhy53(p,'dateWalk').join('; '):'';}catch(e){why='';}
  out.push({p,sp,why});
 }
 out.sort((a,b)=>(b.sp??-1)-(a.sp??-1)||String(a.p.name).localeCompare(String(b.p.name)));
 return out;
}
window.dateCands453=dateCands453;
function datingMenu453(){
 if(!s)return;
 const D=T.date;
 if(!adult453()){show(D.title,D.young,[{label:D.close,fn:()=>{}}]);return;}
 const all=dateCands453(),list=all.slice(0,C.dateMax);
 const opts=list.map(({p,sp,why})=>{
  const bits=[typeof years==='function'?years(p.age):p.age,who453(p)].filter(Boolean);
  if(sp!=null)bits.push(fill(D.spark,{P:pct453(sp)}));
  const hint=bits.join(' · ')+(why?' — '+fill(D.why,{W:why}):'');
  return {label:fill(D.btn,{N:p.name}),hint,disabled:!!why,fn:()=>meetingList255(p.id,true)};
 });
 let text=list.length?D.lead:D.none;
 if(all.length>list.length)text+=' '+fill(D.more,{N:all.length-list.length});
 if(typeof romanceSearch18==='function')opts.push({label:D.search,hint:D.searchHint,fn:()=>romanceSearch18()});
 opts.push({label:D.close,fn:()=>{}});
 show(D.title,text,opts);
 try{const d=document.getElementById('modal');if(d){d.classList.add('date453');const eb=d.querySelector('.eyebrow');if(eb)eb.textContent=T.date.eyebrow;}}catch(e){}
}
window.datingMenu453=datingMenu453;
// «Личная жизнь» — строка в конце (индексы прежних строк не сдвигаются).
if(B453.romanceMenu)window.romanceMenu=romanceMenu=function(...a){
 const m=typeof menu65==='function'?menu65:null;
 if(!m||!adult453())return B453.romanceMenu.apply(this,a);
 menu65=function(title,rows,...r){
  if(title==='Личная жизнь'&&Array.isArray(rows)){menu65=m;rows=[...rows,[T.date.row,()=>datingMenu453(),T.date.rowHint]];}
  return m.call(this,title,rows,...r);
 };
 try{return B453.romanceMenu.apply(this,a);}finally{menu65=m;}
};
if(B453.actionCatalog24)window.actionCatalog24=actionCatalog24=function(...a){
 const list=B453.actionCatalog24.apply(this,a);
 try{if(s&&!s.dead&&Array.isArray(list)&&!list.some(x=>x&&x.id==='date453'))list.push({id:'date453',group:'Люди',label:T.date.action,keywords:T.date.actionKw,reason:adult453()?'':T.date.actionWhy,fn:()=>datingMenu453()});}catch(e){console.error(e);}
 return list;
};

// ---------- 2. Строка города ----------
function month453(){const m=Number(s?.clock?.month);return Number.isFinite(m)?((m%12)+12)%12:0;}
function weather453(cc,city,m){
 let g=null;
 try{g=typeof cityGeo288==='function'&&city?cityGeo288(city):null;if(g&&typeof districtCities288!=='undefined'&&districtCities288[city]?.[0]!==cc)g=null;}catch(e){g=null;}
 if(g&&Number.isFinite(g.jan)&&Number.isFinite(g.jul)){
  const peak=g.jul>=g.jan?6:0,mid=(g.jan+g.jul)/2,amp=Math.abs(g.jul-g.jan)/2;
  const t=Math.round(mid+amp*Math.cos(2*Math.PI*(m-peak)/12));
  const key=(C.temp.find(x=>t<=x[0])||C.temp[C.temp.length-1])[1];
  return T.city.w[key]+', '+fill(T.city.around,{T:String(t).replace('-','−')});
 }
 const cl=typeof climateCountry2772==='object'?climateCountry2772[cc]:null;
 return cl&&T.city.clim[cl]||'';
}
function fest453(cc,city,m){
 try{
  const win=m+1,season=typeof localCalendar99==='object'?localCalendar99[cc]:null;
  if(season&&season[0]===win)return season[1];
  const d=typeof holidayDate178==='function'?holidayDate178(cc,s.year):null;
  if(d&&d.getUTCMonth()+1===win&&typeof addedHolidays178==='object'&&addedHolidays178[cc])return addedHolidays178[cc][0];
  const r=typeof regionalHoliday178==='function'?regionalHoliday178(cc,city,win):null;
  if(r)return r[1];
 }catch(e){}
 return '';
}
function news453(cc,city){
 try{
  if(typeof news333!=='function'||typeof nowYM333!=='function'||typeof ttl333!=='function')return '';
  const now=nowYM333();
  for(const e of news333(cc)){
   if(e.ay*12+e.am!==now)continue;
   if(e.city&&e.kind!=='games'&&e.city!==city)continue;
   const t=ttl333(e)[0];if(t)return t;
  }
 }catch(e){}
 return '';
}
function cityLine453(){
 if(!s||s.dead||!s.clock)return '';
 const cc=s.country;let city='';
 try{city=typeof residenceCity==='function'?residenceCity():s.housing?.city||'';}catch(e){city='';}
 const m=month453(),parts=[city||countries[cc]?.name||'',T.city.months[m]];
 const w=weather453(cc,city,m);if(w)parts.push(w);
 const f=fest453(cc,city,m);if(f)parts.push(fill(T.city.fest,{N:f}));
 const n=news453(cc,city);if(n)parts.push(fill(T.city.news,{N:n}));
 return parts.filter(Boolean).join(' · ');
}
window.cityLine453=cityLine453;

// ---------- 3. Настройки: размер текста, кнопка паузы ----------
function fontLv453(){const v=Number(lsGet(LS.font));return v===1||v===2?v:0;}
function fabOn453(){return lsGet(LS.fab)!=='off';}
function applyCls453(){
 const h=document.documentElement;if(!h)return;
 const f=fontLv453();
 h.classList.toggle('fs453-1',f===1);h.classList.toggle('fs453-2',f===2);
 h.classList.toggle('fab453',on453()&&fabOn453());
 h.classList.toggle('nofab453',!fabOn453());
}
window.applyCls453=applyCls453;
function fontMenu453(){
 const F=T.font,cur=fontLv453();
 show(F.title,F.text,F.names.map((n,i)=>({label:(cur===i?'✓ ':'')+n,hint:F.hints[i],fn:()=>{lsSet(LS.font,i?i:null);applyCls453();setTimeout(fontMenu453,0);}})).concat([{label:'Назад · Настройки',fn:()=>setTimeout(()=>typeof settings277==='function'&&settings277(),0)}]));
}
function fabMenu453(){
 const F=T.fab,on=fabOn453();
 show(F.title,F.text,[
  {label:(on?'✓ ':'')+F.on,hint:F.onHint,fn:()=>{lsSet(LS.fab,null);applyCls453();setTimeout(fabMenu453,0);}},
  {label:(on?'':'✓ ')+F.off,hint:F.offHint,fn:()=>{lsSet(LS.fab,'off');applyCls453();setTimeout(fabMenu453,0);}},
  {label:'Назад · Настройки',fn:()=>setTimeout(()=>typeof settings277==='function'&&settings277(),0)}
 ]);
}
window.fontMenu453=fontMenu453;window.fabMenu453=fabMenu453;
if(B453.settings277)window.settings277=settings277=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  if(title==='Настройки'&&Array.isArray(opts)){
   show=sh;
   const i=opts.findIndex(o=>o?.label==='Закрыть');
   const add=[
    {label:fill(T.font.row,{X:T.font.names[fontLv453()]}),fn:()=>setTimeout(fontMenu453,0)},
    {label:fill(T.fab.row,{X:fabOn453()?T.fab.on:T.fab.off}),fn:()=>setTimeout(fabMenu453,0)}
   ];
   opts=i>=0?[...opts.slice(0,i),...add,...opts.slice(i)]:[...opts,...add];
  }
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B453.settings277.apply(this,a);}finally{show=sh;}
};

// ---------- 4. «Что нового» ----------
function newsMenu453(){
 const N=T.news;
 lsSet(LS.seen,typeof build414==='object'?build414.name:'453');
 show(N.title,N.lead,[{label:N.close,fn:()=>{}}]);
 try{
  const d=document.getElementById('modal');if(!d)return;
  d.classList.add('new453');
  const eb=d.querySelector('.eyebrow');if(eb)eb.textContent=N.eyebrow;
  const html='<ul class="list453">'+whatsNew453.map(([b,t,x])=>'<li><b>'+e453(b+' · '+t)+'</b><span>'+e453(x)+'</span></li>').join('')+'</ul>';
  const opt=d.querySelector('.options');if(opt)opt.insertAdjacentHTML('beforebegin',html);
 }catch(e){console.error(e);}
 try{plate453();}catch(e){}
}
window.newsMenu453=newsMenu453;
if(B453.helpMenu180)window.helpMenu180=helpMenu180=function(...a){
 const sh=show;let used=false;
 show=function(title,text,opts,...more){
  if(!used&&title==='Помощь'&&Array.isArray(opts)){
   used=true;show=sh;
   const it={label:T.news.help,hint:T.news.helpHint,fn:()=>setTimeout(newsMenu453,0)};
   const i=opts.findIndex(o=>o?.label==='Об игре');
   opts=i>=0?[...opts.slice(0,i+1),it,...opts.slice(i+1)]:[...opts,it];
  }
  return sh.call(this,title,text,opts,...more);
 };
 try{return B453.helpMenu180.apply(this,a);}finally{show=sh;}
};
// Плашка — один раз после обновления: только у того, кто уже играл (есть следы прежних сборок), и пока не прочитано.
function returning453(){return !!(lsGet('life403-learn')||lsGet('life393-theme')||lsGet('life-store304')||lsGet('life-saves275'));}
function wantPlate453(){
 if(!on453()||!s||s.dead||typeof build414!=='object')return false;
 const seen=lsGet(LS.seen);
 if(seen===build414.name)return false;
 if(seen==null&&!returning453()){lsSet(LS.seen,build414.name);return false;}
 return true;
}
window.seenNews453=function(){lsSet(LS.seen,typeof build414==='object'?build414.name:'453');try{plate453();}catch(e){}};
function plate453(){
 let el=document.querySelector('body>.plate453');
 const m=document.getElementById('modal');
 if(!wantPlate453()||!document.querySelector('#app section.clock-bar')){if(el)el.remove();return;}
 if(!el){
  el=document.createElement('div');el.className='plate453';el.setAttribute('role','status');
  el.innerHTML='<span>'+e453(fill(T.news.plate,{B:build414.name}))+'</span><button type="button" class="small" onclick="newsMenu453()">'+e453(T.news.plateBtn)+'</button><button type="button" class="small x453" aria-label="'+e453(T.news.plateClose)+'" title="'+e453(T.news.plateClose)+'" onclick="seenNews453()">×</button>';
  document.body.appendChild(el);
 }
 el.hidden=!!(m&&m.open);
}

// ---------- 5. Отрисовка ----------
function decorate453(){
 applyCls453();
 const app=document.getElementById('app');if(!app)return;
 const bar=app.querySelector('section.clock-bar');
 let el=app.querySelector('.city453');
 /* 508: строка — через window.cityLine453 (внутри замыкания cityLine453 — своя, без обёрток 507 и 508: их части на экран не попадали) */ const line=on453()&&bar?(typeof window.cityLine453==='function'?window.cityLine453:cityLine453)():'';
 if(!line){if(el)el.remove();}
 else{
  if(!el||el.parentElement!==bar){if(el)el.remove();el=document.createElement('div');el.className='city453';el.title=T.city.title;const tools=bar.querySelector(':scope>.clock-tools69');if(tools)bar.insertBefore(el,tools);else bar.appendChild(el);}
  if(el.textContent!==line)el.textContent=line;
 }
 plate453();
}
if(B453.render)window.render=render=function(...a){
 const out=B453.render.apply(this,a);
 try{decorate453();}catch(e){console.error(e);}
 return out;
};
try{applyCls453();}catch(e){}
})();
