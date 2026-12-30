'use strict';
// 414: «Отзывы и об игре». Данные и тексты — launch414-data.js.
//  1. «Сообщить о проблеме» — в «Помощи» (перед «Закрыть») и в «Об игре»: что написать, «Скопировать сведения»
//     (номер сборки, кэш, офлайн-версия, страна и возраст героя, месяц и год игры, месяцев в жизни, экран, «Домой»,
//     браузер, последние сбои — без имени героя и людей), «Скачать копию этой жизни» (формат копии 275.74 с одной
//     жизнью — «Восстановить из файла» его принимает; без открытой жизни — копия всех жизней), «Написать» — по адресу
//     feedback414.url; адреса нет — строка «Отправьте сведения и копию тому, кто дал вам ссылку на игру».
//  2. «Сборка 414 · кэш 317.247» — в «Помощи» и «Об игре» (build414 в data-файле).
//  3. «Об игре» — вступление для друзей вместо прежнего абзаца; «Скачать игру для офлайна» (offline-game.js)
//     дописывается к нему как раньше.
//  4. Тосты «пришлите копию» (275.98, 381) — с дописком «как: «Помощь» → «Сообщить о проблеме»».
// Только экран: s не пишется, случайные числа не тратятся. Сбои страницы (error, unhandledrejection) запоминаются в
// памяти страницы (L414) — только для сведений.

const B414={help:typeof helpMenu180==='function'?helpMenu180:null};
// Память страницы: последние сбои, офлайн-версия (читается асинхронно).
const L414={errs:[],seen:new Set(),off:undefined};

function esc414(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function ver414(){return launch414T.ver.replace('{B}',build414.name).replace('{C}',build414.cache);}
function life414(){return typeof s!=='undefined'&&s&&s.clock?s:null;}

// ---------- Сбои ----------
function note414(x){
 const t=String(x||'').split('\n').map(v=>v.trim()).filter(Boolean).slice(0,2).join(' | ').slice(0,220);
 if(!t||L414.seen.has(t))return;
 L414.seen.add(t);L414.errs.push(t);
 if(L414.errs.length>5)L414.errs.shift();
}
try{
 window.addEventListener('error',e=>{try{note414(e&&(e.error&&e.error.stack||e.message));}catch(x){}});
 window.addEventListener('unhandledrejection',e=>{try{const r=e&&e.reason;note414(r&&(r.stack||r.message)||r);}catch(x){}});
}catch(e){}
// Имена героя и людей вокруг в сведения не попадают (сообщение об ошибке может их случайно содержать).
function clean414(t){
 let out=String(t);
 const L=life414();
 if(L){
  const names=new Set([L.name,L.surname]);
  for(const p of (L.people||[]).slice(0,400)){if(p&&p.name)for(const w of String(p.name).split(/\s+/))names.add(w);}
  for(const n of names){const w=String(n||'').trim();if(w.length>=2)out=out.split(w).join('…');}
 }
 return out;
}
function errs414(){
 const out=[...L414.errs];
 try{if(typeof M381==='object'&&M381&&M381.notes)for(const n of M381.notes)out.push('381 '+String(n).slice(0,200));}catch(e){}
 return out.slice(-6).map(clean414);
}

// ---------- Сведения ----------
async function offline414(){
 try{
  if(!window.caches||typeof caches.keys!=='function')return undefined;
  const keys=(await caches.keys()).filter(k=>/^life-offline-/.test(k));
  if(!keys.length)return null;
  const cur='life-offline-'+build414.cache;
  // После оборванного обновления может быть два кэша. Учитываем только
  // завершённую установку, как при загрузке игры в offline-worker.js.
  for(const key of [cur,...keys.filter(k=>k!==cur).reverse()]){
   if(keys.includes(key)&&await caches.match('./offline-ready',{cacheName:key}))return key;
  }
  return null;
 }catch(e){return undefined;}
}
function home414(){try{return navigator.standalone===true||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);}catch(e){return false;}}
function info414(off=L414.off){
 const I=launch414T.info,L=[];
 L.push([I.build,build414.name+' «'+build414.title+'»']);
 L.push([I.cache,'life-offline-'+build414.cache]);
 if(off!==undefined)L.push([I.offline,off?String(off).replace(/^life-offline-/,''):I.offNone]);
 const life=life414();
 if(life){
  const cc=life.country,nm=typeof countries==='object'&&countries&&countries[cc]&&countries[cc].name;
  L.push([I.country,(nm?nm+' ':'')+'('+cc+')']);
  const age=typeof years==='function'?years(life.age):String(life.age);
  L.push([I.age,age+(life.dead?', '+I.dead:'')]);
  const mn=typeof months!=='undefined'&&Array.isArray(months)?months[life.clock.month]:null;
  L.push([I.date,(mn?mn+' ':'')+life.year]);
  L.push([I.ticks,String(life.clock.ticks??'')]);
 }else L.push([I.noLife,'']);
 let w='',h='',dpr='';
 try{w=window.innerWidth;h=window.innerHeight;dpr=window.devicePixelRatio;}catch(e){}
 L.push([I.screen,w+'×'+h+(dpr&&dpr!==1?' · ×'+(Math.round(dpr*100)/100):'')]);
 L.push([I.home,home414()?I.yes:I.no]);
 let ua='';try{ua=navigator.userAgent||'';}catch(e){}
 L.push([I.ua,ua]);
 const E=errs414();
 if(E.length)L.push([I.errs,E.join(' ‖ ')]);
 return L;
}
function infoText414(off){return info414(off).map(([k,v])=>v===''?k:k+': '+v).join('\n');}

// ---------- Копировать ----------
function legacyCopy414(t){
 try{
  const a=document.createElement('textarea');
  a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.top='0';a.style.left='0';a.style.opacity='0';
  // открытое окно (showModal) делает остальную страницу инертной — поле кладём в окно.
  const host=document.getElementById('modal');(host&&host.open?host:document.body).append(a);a.focus();a.select();
  const ok=document.execCommand('copy');a.remove();return !!ok;
 }catch(e){return false;}
}
function copyInfo414(){
 const R=launch414T.report,t=infoText414();
 const done=()=>{try{toast(R.copied);}catch(e){}};
 const fail=()=>{if(legacyCopy414(t))done();else try{toast(R.copyFail);}catch(e){}};
 try{
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){navigator.clipboard.writeText(t).then(done,fail);return t;}
 }catch(e){}
 fail();
 return t;
}

// ---------- Копия этой жизни ----------
// Формат копии 275.74 (оглавление, сумма, жизнь одной строкой) с одной жизнью: «Восстановить из файла» её принимает.
function lifeText414(){
 const L=life414();
 if(!L||typeof fingerprint275!=='function'||typeof tocSum27574!=='function')return null;
 try{if(typeof flushSave264==='function')flushSave264();if(typeof save==='function')save();if(typeof flushSave264==='function')flushSave264();}catch(e){}
 const json=JSON.stringify(L);
 const toc=[{n:1,id:L.saveId??null,name:L.name,surname:L.surname,country:L.country,age:L.age,year:L.year,month:L.clock?.month??null,dead:!!L.dead,size:json.length,sum:fingerprint275(json)}];
 const head={format:'life-side-effects',version:1,build:typeof saves27574Build!=='undefined'?saves27574Build:build414.name,exportedAt:new Date().toISOString(),count:1};
 const text='{\n'+Object.entries(head).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+
  ',\n"toc":[\n'+toc.map(x=>JSON.stringify(x)).join(',\n')+'\n],\n"sum":'+JSON.stringify(tocSum27574(toc))+
  ',\n"lives":[\n'+json+'\n]\n}\n';
 let ok=false;
 try{const back=JSON.parse(text);ok=back.lives.length===1&&fingerprint275(JSON.stringify(back.lives[0]))===toc[0].sum&&back.sum===tocSum27574(back.toc);}catch(e){ok=false;}
 return {text,ok};
}
function lifeName414(){
 const d=new Date(),p=n=>String(n).padStart(2,'0');
 return `life-side-effects-life-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`;
}
function lifeCopy414(){
 const R=launch414T.report;
 const L=life414();
 if(!L||typeof validLife==='function'&&!validLife(L)){if(typeof exportLives==='function')exportLives();return false;}
 const copy=lifeText414();
 if(!copy){if(typeof exportLives==='function')exportLives();return false;}
 if(!copy.ok){try{console.warn('414: копия жизни не прошла самопроверку');toast(R.lifeFail);}catch(e){}return false;}
 const name=lifeName414(),blob=new Blob([copy.text],{type:'application/json'});
 // iPhone и iPad: файл по ссылке иногда не скачивается — «Поделиться файлом», если браузер умеет.
 try{
  const apple=typeof apple304==='function'&&apple304();
  if(apple&&navigator.share&&typeof File==='function'){
   const file=new File([blob],name,{type:'application/json'});
   if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Побочные эффекты жизни — копия'}).catch(()=>{});return true;}
  }
 }catch(e){}
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 try{toast(R.lifeDone);}catch(e){}
 return true;
}

// ---------- «Написать» ----------
function url414(){
 const u=String(feedback414&&feedback414.url||'').trim();
 return /^(https?:\/\/|mailto:|tg:\/\/)/i.test(u)?u:'';
}
function write414(){
 const u=url414();if(!u)return false;
 try{
  // С noopener даже успешно открытое окно может вернуть null. Повторный
  // переход в этом случае закрывал игру и открывал адрес второй раз.
  const link=document.createElement('a');
  link.href=u;
  if(/^https?:/i.test(u)){link.target='_blank';link.rel='noopener noreferrer';}
  document.body.append(link);
  try{link.click();}finally{link.remove();}
 }catch(e){return false;}
 return true;
}

// ---------- Окно «Сообщить о проблеме» ----------
function reportMenu414(){
 const R=launch414T.report,u=url414(),L=life414();
 const hint=/^mailto:/i.test(u)?R.mailHint:/^https:\/\/t\.me\//i.test(u)?R.telegramHint:R.writeHint;
 const opts=[
  {label:R.copyBtn,hint:R.copyHint,fn:()=>{copyInfo414();reportMenu414();}},
  L?{label:R.lifeBtn,hint:R.lifeHint,fn:()=>{lifeCopy414();}}:{label:R.allBtn,hint:R.allHint,fn:()=>{if(typeof exportLives==='function')exportLives();}},
  ...(u?[{label:R.writeBtn,hint,fn:()=>{write414();}}]:[]),
  {label:R.close,fn:()=>{}}
 ];
 show(R.title,R.lead,opts);
 const d=document.getElementById('modal');if(!d)return;
 d.classList.add('report414');
 const eb=d.querySelector('.eyebrow');if(eb)eb.textContent=R.eyebrow;
 const p=d.querySelector(':scope > p'),opt=d.querySelector('.options');
 const html='<div class="report414-body">'+
  '<p class="lead414">'+esc414(R.lead)+'</p>'+
  '<h3>'+esc414(R.howT)+'</h3><ul class="how414">'+R.how.map(x=>'<li>'+esc414(x)+'</li>').join('')+'</ul>'+
  '<h3>'+esc414(R.infoT)+'</h3><p>'+esc414(R.info)+'</p>'+
  '<pre class="info414" id="info414">'+esc414(infoText414())+'</pre>'+
  '<h3>'+esc414(R.copyT)+'</h3><p>'+esc414(R.copy)+'</p>'+
  (u?'':'<p class="nourl414">'+esc414(R.noUrl)+'</p>')+
  '</div>';
 if(p)p.outerHTML=html;else if(opt)opt.insertAdjacentHTML('beforebegin',html);
 verLine414(d);
 // Офлайн-версия — асинхронно; окно могли закрыть или сменить.
 offline414().then(off=>{
  L414.off=off;
  const box=document.getElementById('info414');
  if(box&&d.open&&d.classList.contains('report414'))box.textContent=infoText414(off);
 },()=>{});
}
function verLine414(d){
 if(!d||d.querySelector('.ver414'))return;
 const opt=d.querySelector('.options');
 const html='<p class="ver414">'+esc414(ver414())+'</p>';
 if(opt)opt.insertAdjacentHTML('afterend',html);else d.insertAdjacentHTML('beforeend',html);
}
// Новое окно — без своих классов: report414 снимается при каждом show.
{
 const sh0=show;
 show=function(...a){
  const d=document.getElementById('modal');
  if(d){d.classList.remove('report414');d.classList.remove('about414');}
  return sh0.apply(this,a);
 };
}

// ---------- «Помощь» ----------
if(B414.help)helpMenu180=function(...a){
 const sh=show;let used=false;
 show=function(title,text,opts,...more){
  if(!used&&title==='Помощь'&&Array.isArray(opts)){
   used=true;show=sh;
   const H=launch414T.help,it={label:H.report,hint:H.reportHint,fn:()=>reportMenu414()};
   if(!opts.some(o=>o&&o.label===H.report)){
    const k=opts.findIndex(o=>o&&/^Закрыть$/.test(String(o.label)));
    opts=k>=0?[...opts.slice(0,k),it,...opts.slice(k)]:[...opts,it];
   }
   return sh.call(this,title,text,opts,...more);
  }
  return sh.call(this,title,text,opts,...more);
 };
 let r;
 try{r=B414.help.apply(this,a);}finally{show=sh;}
 try{const d=document.getElementById('modal');if(d&&d.open&&used)verLine414(d);}catch(e){}
 return r;
};

// ---------- «Об игре» ----------
about=function(){
 const A=launch414T.about;
 show(A.title,'',[{label:A.report,hint:A.reportHint,fn:()=>reportMenu414()},{label:A.ok,fn:()=>{}}]);
 const d=document.getElementById('modal');if(!d)return;
 d.classList.add('about414');
 const eb=d.querySelector('.eyebrow');if(eb)eb.textContent=A.eyebrow;
 const p=d.querySelector(':scope > p'),opt=d.querySelector('.options');
 const html='<div class="about414-body">'+A.blocks.map(b=>'<section class="block414"><h3>'+esc414(b.h)+'</h3><p>'+esc414(b.t)+'</p></section>').join('')+'</div>';
 if(p)p.outerHTML=html;else if(opt)opt.insertAdjacentHTML('beforebegin',html);
 verLine414(d);
};

// ---------- Тосты «пришлите копию» ----------
{
 const add=launch414T.toastAdd,re=/Сообщить о проблеме/;
 const fix=t=>String(t).replace(/\.\s*$/,'')+add;
 try{if(typeof T27598==='object'&&T27598&&T27598.toast&&!re.test(T27598.toast))T27598.toast=fix(T27598.toast);}catch(e){}
 try{if(typeof T381==='object'&&T381&&T381.month)for(const k of ['toast','toastNo','toastOut'])if(T381.month[k]&&!re.test(T381.month[k]))T381.month[k]=fix(T381.month[k]);}catch(e){}
}
