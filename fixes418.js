/* 418 «Окно животных: свои наверху» (жалоба владелицы 22.12: «в окне животных своё животное запрятано незнамо куда,
   как и найти заводчика где-то в конце под катом»).
   В окне «Животные дома» (petMenu, карточка 273 kind 'pets2738') картинки своих питомцев дописывались после show()
   (petInsert38), а раскладка карточки 273 (adopt273) уносила эти кнопки в «Подробнее → Другие действия»;
   «Взять у прежних хозяев» и «Найти заводчика» тоже лежали там.
   Теперь: сразу под заголовком — плитки питомцев (картинка, кличка, вид и возраст, одна строка состояния; плитка —
   petDetails(id), тот же вызов, что был у картинки); ниже события о питомцах (вязка, помёт, пропажа, животное
   из района), заголовок «Завести животное» и три главные кнопки — «Взять из приюта», «Взять у прежних хозяев»,
   «Найти заводчика»; серые — с причиной (до 18 лет — «Попросить у родителей», пять мест заняты); «Просьбы
   о передержке», гости на передержке и память об умерших — в разделе «Ещё».
   Только раскладка карточки: подписи вариантов, их порядок и choose(i) прежние; в s ничего не пишется, Math.random
   не тратится. Стиль — fixes418.css. */

const B418={
 petMenu:typeof petMenu==='function'?petMenu:null,
 adopt273:typeof adopt273==='function'?adopt273:null
};
const T418={
 get:'Завести животное',
 more:'Ещё',
 none:'Своих животных пока нет.',
 needTitle:'Пока нельзя',
 kid:'Самостоятельно завести животное можно с 18 лет',
 kidShort:'с 18 лет — пока можно попросить родителей',
 kidFix:'Попросить у родителей',
 kidFixHint:'Питомец из приюта или порода',
 full:'Дома уже нет места: пять животных, включая передержку',
 fullShort:'все пять мест заняты',
 foreign:'Питомец {R} — {N}',
 bond:[[30,'Пока присматривается к вам'],[60,'Привыкает к вам'],[101,'Очень к вам {привязан|привязана}']],
 months:'{n} мес.',
 open:'Открыть карточку · {N}'
};
const GET418=[/^Взять из приюта$/,/^Взять у прежних хозяев$/,/^Найти заводчика$/];
const EV418=[/^Предложение о вязке · /,/^Помёт · /,/ · (разыскивается|найден, ждёт возвращения)$/,/^Животное из вашего района$/];
const MORE418=[/^Просьбы о передержке$/,/^На передержке · /,/ · память$/];

function fill418(t,o,g){
 t=String(t||'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o&&o[k]!=null?o[k]:'');
 return t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a);
}
// Кто в плитках: живые питомцы окна (как прежняя галерея pets38) — свои дома первыми, потом чужие дома,
// потом в отъезде, потом те, кто живёт не с вами.
function pets418(){
 const rank=p=>{
  let home=true,away=false,mine=true;
  try{home=typeof home2738==='function'?home2738(p):true;away=typeof away2738==='function'?away2738(p):false;mine=typeof mine2738==='function'?mine2738(p):true;}catch(e){}
  return !home?3:away?2:mine?0:1;
 };
 return (s?.pets||[]).filter(p=>p&&p.alive).map((p,i)=>({p,i,r:rank(p)})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.p);
}
function age418(p){
 const m=Math.max(0,Math.floor(Number(p?.months)||0));
 return m<12?fill418(T418.months,{n:m}):(typeof years==='function'?years(Math.floor(m/12)):Math.floor(m/12)+' г.');
}
function kindLine418(p){
 let k='';try{k=petLabel38(p);}catch(e){k=petKinds?.[p.kind]?.label||'';}
 return esc(k)+' <span class="nw418">·\u00a0'+esc(age418(p))+'</span>'; /* 420: точка — с возрастом, не в конце строки */
}
// Одна строка состояния: где, если не с вами; чей, если не ваш; иначе — как привязан.
function status418(p){
 try{
  const home=typeof home2738==='function'?home2738(p):true,away=typeof away2738==='function'?away2738(p):false;
  if((!home||away)&&typeof where2738==='function'){const w=where2738(p);if(w)return w;}
  if(typeof foreign2738==='function'&&foreign2738(p)){
   const X=typeof ownerP2738==='function'?ownerP2738(p):null;
   if(X)return fill418(T418.foreign,{R:typeof rg2738==='function'?rg2738(X):'близкого',N:X.name});
  }
 }catch(e){}
 const b=Number(p?.bond)||0,g=p?.sex38==='f'?'f':'m';
 for(const [lim,t] of T418.bond)if(b<lim)return fill418(t,{},g);
 return '';
}
function tilesHTML418(){
 const list=pets418();
 if(!list.length)return '<p class="none418">'+esc(T418.none)+'</p>';
 return list.map(p=>{
  let art='';try{art=petArtHTML38(p);}catch(e){}
  const id=String(p.id).replace(/[^\w-]/g,'');
  return '<button type="button" class="pet418" data-pet418="'+id+'" onclick="petDetails(\''+id+'\')" title="'+esc(fill418(T418.open,{N:p.name}))+'">'+
   '<span class="art418">'+art+'</span><span class="txt418"><strong>'+esc(p.name)+'</strong><small class="k418">'+kindLine418(p)+'</small>'+
   '<small class="s418">'+esc(status418(p))+'</small></span></button>';
 }).join('');
}
// Почему завести нельзя совсем (не зависит от вида животного): возраст, пять мест.
function getWhy418(){
 if(!s||s.dead)return null;
 if(s.age<18)return {text:T418.kid,short:T418.kidShort,kid:true};
 let queued=0;try{queued=(s.clock?.tasks||[]).filter(t=>t.kind==='queuedAction'&&t.action==='pet').length;}catch(e){}
 let used=0;try{used=petSlots38();}catch(e){}
 if(used+queued>=5)return {text:T418.full,short:T418.fullShort};
 return null;
}
// Раскладка окна: идемпотентно, её зовут после каждой раскладки adopt273 и после petMenu.
function layout418(d){
 d=d||document.getElementById('modal');
 if(!d||!d.querySelector('.more273[data-kind="pets2738"]'))return;
 const h2=d.querySelector('h2'),main=d.querySelector('.main273'),top=d.querySelector('.top273');
 if(!h2||!main)return;
 // Прежняя галерея pets38 (и её кнопки, если раскладка их уже унесла) — вместо неё плитки.
 for(const g of [...d.querySelectorAll('.pet-gallery38')]){const box=g.closest('.card2738');(box&&!box.querySelector('.pet-art38.large38')&&box.children.length===1?box:g).remove();}
 for(const b of [...d.querySelectorAll('.others273 > button[onclick^="petDetails("]:not([data-pet418])')])b.remove();
 let tiles=d.querySelector('.pets418');
 if(!tiles){
  tiles=document.createElement('div');tiles.className='pets418';tiles.dataset.card273='pets418';
  tiles.innerHTML=tilesHTML418();
  tiles.classList.toggle('one418',tiles.querySelectorAll('.pet418').length===1);
 }
 // Плитки — сразу под заголовком (перед строками карточки).
 const anchor=d.querySelector('.status273')||top;
 if(anchor&&tiles.nextElementSibling!==anchor)anchor.before(tiles);
 // Кнопки плиток, которые раскладка унесла, — обратно.
 for(const b of [...d.querySelectorAll('button[data-pet418]')])if(!tiles.contains(b))tiles.append(b);
 // События о питомцах — своим рядом над «Завести животное».
 const ev=[...main.children].filter(b=>b.tagName==='BUTTON'&&EV418.some(r=>r.test(optLabel273(b))));
 let evBox=d.querySelector('.ev418');
 if(ev.length&&!evBox){evBox=document.createElement('div');evBox.className='options ev418';evBox.dataset.card273='ev418';}
 let head=d.querySelector('.get418');
 if(!head){head=document.createElement('h4');head.className='get418';head.dataset.card273='get418';head.textContent=T418.get;}
 const need=d.querySelector('.need273');
 const first=need&&need.nextElementSibling===main?need:main;
 if(head.nextElementSibling!==first)first.before(head);
 if(evBox){for(const b of ev)evBox.append(b);if(evBox.nextElementSibling!==head)head.before(evBox);evBox.hidden=!evBox.children.length;}
}
if(B418.adopt273)adopt273=function(card,ctx,d,h2){
 const r=B418.adopt273.apply(this,arguments);
 if(card&&card.kind==='pets2738')try{layout418(d);}catch(e){console.error(e);}
 return r;
};
// Карточка «Животные дома»: главные — завести; «Ещё» — передержка и память; серые — с причиной.
if(B418.petMenu)petMenu=function(...args){
 if(!s||s.dead)return B418.petMenu.apply(this,args);
 const old=show;let done=false;
 show=function(title,text,opts,...rest){
  if(!done&&title==='Животные дома'){
   done=true;
   try{
    const why=getWhy418();
    if(why&&Array.isArray(opts))opts=opts.map(o=>o&&typeof o.label==='string'&&GET418.some(r=>r.test(o.label))?{...o,disabled:true,why:why.short}:o);
    const card=typeof nextCard273!=='undefined'?nextCard273:null;
    if(card&&card.kind==='pets2738'&&typeof card.build==='function'&&!card.v418){
     const build=card.build;
     card.v418=1;
     card.build=function(...a){
      const c=build.apply(this,a);
      if(!c||typeof c!=='object')return c;
      const ev=(c.main||[]).filter(r=>!(r instanceof RegExp&&/приюта/.test(r.source)));
      c.main=[...ev,...GET418];
      c.settings=MORE418;c.settingsTitle=T418.more;c.moreHint='';
      if(why){
       const n={text:why.text,short:why.short};
       if(why.kid&&s.age>=4&&typeof parentRequests67==='function')n.fix={label:T418.kidFix,hint:T418.kidFixHint,fn:()=>parentRequests67()};
       c.need=[n,...(c.need||[])];c.needTitle=T418.needTitle;c.mainWhy=why.short;
      }
      return c;
     };
    }
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...rest);
 };
 let r;
 try{r=B418.petMenu.apply(this,args);}finally{show=old;}
 try{layout418(document.getElementById('modal'));}catch(e){console.error(e);}
 return r;
};
