/* 393.13 «Масло»: «Новая жизнь», «Персонажи», «Люди» и карточка человека — как в прототипе.
   Только вид: в s ничего не пишется, Math.random не тратится (форма — хешем), подписи, onclick и choose(i) прежние.
   Выпадающие списки экрана новой жизни остаются (их читает start); рядом — ярлыки, клик ставит select.value и шлёт change. */
(function(){
'use strict';
var D=document;
function on(){return D.documentElement.classList.contains('oil393');}
function hh(str){var x=2166136261;str=String(str);for(var i=0;i<str.length;i++)x=Math.imul(x^str.charCodeAt(i),16777619)>>>0;return x/4294967296;}
function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function txt(n){return n?String(n.textContent||'').replace(/\s+/g,' ').trim():'';}
var SVG_RE='<svg class="ico39313" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
var SVG_GO='<svg class="ico39313" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor"/></svg>';

/* ---------- «Новая жизнь» ---------- */
var CHIPS=['startAge','gender','orientation','background','familyHousehold131'];/* 393.15: происхождение семьи — выпадающим списком рядом с характером */
function optVisible(o){return !o.hidden&&o.style.display!=='none';}
function chipSig(sel){var a=[];for(var i=0;i<sel.options.length;i++){var o=sel.options[i];a.push(o.value+'|'+o.text+'|'+(optVisible(o)?1:0)+(o.disabled?1:0));}return a.join('~');}
function buildChips(sel){
 var box=sel.nextElementSibling&&sel.nextElementSibling.classList.contains('opts39313')?sel.nextElementSibling:null;
 var sig=chipSig(sel);
 if(!box){box=el('div','opts39313');box.setAttribute('role','group');box.setAttribute('data-for',sel.id);sel.after(box);}
 if(box.getAttribute('data-sig')!==sig){
  box.setAttribute('data-sig',sig);box.textContent='';
  for(var i=0;i<sel.options.length;i++){var o=sel.options[i];if(!optVisible(o))continue;
   var b=el('button','opt39313',o.text);b.type='button';b.setAttribute('data-v',o.value);if(o.disabled)b.disabled=true;
   b.addEventListener('click',pick);box.appendChild(b);}
  /* 393.15: «Родители из разных стран» — последней */
  var mx=box.querySelector('[data-v="mixed"]');if(mx&&sel.querySelector('option[value="mixed"]')&&/разных стран/.test(mx.textContent))box.appendChild(mx);
 }
 var v=sel.value;[].forEach.call(box.children,function(b){var p=String(b.getAttribute('data-v')===v);if(b.getAttribute('aria-pressed')!==p)b.setAttribute('aria-pressed',p);});
}
function pick(e){
 var b=e.currentTarget,box=b.parentNode,sel=D.getElementById(box.getAttribute('data-for'));if(!sel)return;
 sel.value=b.getAttribute('data-v');
 sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));
 syncIntro();
}
function syncIntro(){
 var main=D.querySelector('#app main.intro');if(!main||!on())return;
 if(!main.classList.contains('nl39313'))main.classList.add('nl39313');
 var form=main.querySelector('.formbox');if(!form)return;
 if(!form.querySelector('.plq39313')){var p=el('span','plq39313','Новая жизнь');p.setAttribute('aria-hidden','true');form.insertBefore(p,form.firstChild);}
 CHIPS.forEach(function(id){var sel=D.getElementById(id);if(sel&&form.contains(sel)){if(!sel.classList.contains('chipsel39313')){sel.classList.add('chipsel39313');sel.tabIndex=-1;}buildChips(sel);}});
 var cs=D.getElementById('country');if(cs&&!cs.classList.contains('bar39313'))cs.classList.add('bar39313');
 var fo=D.getElementById('familyOrigin17');if(fo){if(!fo.classList.contains('bar39313')){fo.classList.add('bar39313');var mo=fo.querySelector('option[value="mixed"]');if(mo&&mo!==fo.lastElementChild)fo.appendChild(mo);}
  var foF=fo.closest('.field'),tpF=form.querySelector('details.traits-pick2772');
  if(foF&&tpF&&!tpF.parentNode.classList.contains('col39316')){var r6=el('div','row39316'),c6=el('div','col39316');tpF.parentNode.insertBefore(r6,tpF);c6.appendChild(tpF);r6.appendChild(c6);r6.appendChild(foF);}}
 var nm=D.getElementById('name');
 if(nm&&!nm.parentNode.querySelector('.rnd39313')){
  var r=el('button','rnd39313');r.type='button';r.title='Имя выберет случай';r.innerHTML='случайно '+SVG_RE;
  r.addEventListener('click',function(ev){ev.preventDefault();nm.value='';nm.dispatchEvent(new Event('input',{bubbles:true}));syncIntro();});
  nm.after(r);nm.addEventListener('input',function(){sideIntro(main);});
 }
 var sn=D.getElementById('surname433');
 if(sn&&!sn.hasAttribute('data-o433')){sn.setAttribute('data-o433','1');sn.addEventListener('input',function(){sideIntro(main);});
 }
 var nmF=D.getElementById('name'),ctF=D.getElementById('country');nmF=nmF&&nmF.closest('.field');ctF=ctF&&ctF.closest('.field');
 var snF=D.getElementById('surname433');snF=snF&&snF.closest('.field');ctF=snF&&ctF?snF:ctF;/* 433: имя и фамилия — одной строкой, место рождения ниже */
 if(nmF&&ctF&&nmF.parentNode===ctF.parentNode&&!nmF.parentNode.classList.contains('row39315')){var rw=el('div','row39315');nmF.parentNode.insertBefore(rw,nmF);rw.appendChild(nmF);rw.appendChild(ctF);}/* 393.15: имя и место рождения — одной строкой на широком экране */
 var tp=form.querySelector('details.traits-pick2772');if(tp&&!tp.hasAttribute('data-o39313')){tp.setAttribute('data-o39313','1');/* 393.15: «По воле случая» первой и выбрана, «Выбрать» раскрывает список черт */
  tp.open=!!tp.querySelector('input:checked');
  var tw=el('div','opts39313 tw39315');tw.setAttribute('role','group');
  var tr=el('button','opt39313');tr.type='button';tr.textContent='По воле случая';
  var tc=el('button','opt39313');tc.type='button';tc.textContent='Выбрать';
  var sm=tp.querySelector('summary');if(sm){sm.addEventListener('click',function(ev){ev.preventDefault();});var f0=sm.firstChild;if(f0&&f0.nodeType===3&&/ · $/.test(f0.nodeValue)){f0.nodeValue=f0.nodeValue.replace(/ · $/,'');var sp=el('span','sep39315',' · ');sm.insertBefore(sp,f0.nextSibling);}}
  var sync=function(){tr.setAttribute('aria-pressed',String(!tp.open));tc.setAttribute('aria-pressed',String(tp.open));if(tp.open){if(sm&&tw.previousSibling!==sm)sm.after(tw);}else if(tp.nextSibling!==tw)tp.after(tw);};
  tr.onclick=function(){var any=false;tp.querySelectorAll('input:checked').forEach(function(x){x.checked=false;any=true;});if(any)tp.dispatchEvent(new Event('change',{bubbles:true}));tp.open=false;sync();};
  tc.onclick=function(){tp.open=true;sync();};
  tp.addEventListener('toggle',sync);
  tw.appendChild(tr);tw.appendChild(tc);
  sync();}
 sideIntro(main);
}
function selText(id){var s0=D.getElementById(id);if(!s0||s0.selectedIndex<0)return '';return txt(s0.options[s0.selectedIndex]);}
function sideIntro(main){
 var side=main.querySelector('.side39313');
 if(!side){
  side=el('section','side39313');
  side.innerHTML='<div class="bigp39313" aria-hidden="true"><img alt="" decoding="async"><span class="ttl39313">Побочные<br>эффекты<br><b>жизни</b></span></div><span class="plq39313 nm39313"></span><p class="note39313"></p>';
  main.appendChild(side);
 }
 var go=main.querySelector('.formbox>button.primary[onclick^="start"]');
 if(go&&go.parentNode!==side){side.appendChild(go);}
 /* 587. На телефоне сводка с кнопкой оказывается на несколько экранов ниже. */
 var ageBox=main.querySelector('.opts39313[data-for="startAge"]');
 ageBox=ageBox&&ageBox.closest('.field');
 if(ageBox&&side.querySelector('button.primary[onclick^="start"]')&&!main.querySelector('.quickStart587')){
  var quick=el('button','quickStart587','Начать жизнь →');
  quick.type='button';
  quick.addEventListener('click',function(){
   var startButton=side.querySelector('button.primary[onclick^="start"]');
   if(startButton)startButton.click();
  });
  ageBox.after(quick);
 }
 var bp=side.querySelector('.bigp39313'),img=bp.querySelector('img');
 var ch=D.querySelector('#creationPortrait36 img'),src=ch?ch.getAttribute('src'):'brand/logo-eye-640.webp'; /* 596: лёгкая копия эмблемы */
 if(img.getAttribute('src')!==src)img.setAttribute('src',src);
 bp.classList.toggle('rnd',!ch);
 var nm=D.getElementById('name'),name=nm&&nm.value.trim()?nm.value.trim():'Имя — по воле случая';
 /* 433: своя фамилия из поля; у jp/kr/cn — впереди имени */
 var sn=D.getElementById('surname433'),sur=sn&&!sn.disabled?sn.value.trim():'';
 if(sur){var cs2=D.getElementById('country'),cc=cs2&&cs2.value!=='random'?cs2.value:'';
  if(!nm||!nm.value.trim())name=sur;else name=typeof fullName256==='function'&&cc?fullName256(name,[sur],cc):name+' '+sur;}
 var ag=D.getElementById('startAge'),av=ag?Number(ag.value)||0:0;
 var plq=side.querySelector('.nm39313'),age=av>0?String(av):'с рождения',t=name+' · '+age;if(plq.textContent!==t){/* 426: имя и «· возраст» — целыми частями, «с рождения» не рвётся */plq.textContent='';plq.appendChild(el('span','nm426',name+' ·'));plq.appendChild(D.createTextNode(' '));plq.appendChild(el('span','ag426',age));}
 var parts=[selText('country'),selText('background')].filter(Boolean),note=parts.join(' · ')+(ch?'':'. Облик выберет случай.');
 if(!/\.$/.test(note))note+='.';
 var n=side.querySelector('.note39313');if(n.textContent!==note)n.textContent=note;
}

/* ---------- «Люди» ---------- */
function npcOf(card){var id=card.getAttribute('data-npc-id');if(!id||typeof s==='undefined'||!s||!s.people)return null;for(var i=0;i<s.people.length;i++)if(s.people[i].id===id)return s.people[i];return null;}
function segs(n,key,crumble){
 var sg=el('span','sg39313');sg.setAttribute('aria-hidden','true');
 var full=Math.max(0,Math.min(12,Math.round(n/100*12)));
 for(var i=0;i<12;i++){var it=el('i');
  if(i<full){ if(crumble&&i>=full-3&&full>3){it.className='cr';it.style.setProperty('--w',(3+Math.round(hh(key+'c'+i)*3))+'px');}
   else{it.style.setProperty('--h',(7+Math.round(hh(key+'h'+i)*3))+'px');it.style.setProperty('--r',((hh(key+'r'+i)*7)-3.5).toFixed(1)+'deg');} }
  else it.className='o';
  sg.appendChild(it);}
 return sg;
}
function doPeople(){
 var cards=D.querySelectorAll('.center article.person-card:not([data-p39313])');
 if(!cards.length)return;
 [].forEach.call(cards,function(card){
  card.setAttribute('data-p39313','1');
  var id=card.getAttribute('data-npc-id')||'';
  var close=null;
  [].forEach.call(card.querySelectorAll(':scope>p'),function(p){
   var t=txt(p);var m=t.match(/близость\s+(\d+)\s*\/\s*100/i);
   if(m&&close==null){close=+m[1];p.classList.add('cl39313');}
   else if(/^Доверие\s+\d/.test(t))p.classList.add('tr39313');
  });
  var p=npcOf(card),far=false,old=false;
  try{if(p&&s){var hc=s.housing&&s.housing.city;far=p.country!==s.country||!!(p.city18&&hc&&p.city18!==hc);}}catch(e){}
  try{if(p&&typeof archived27527==='function')old=!!archived27527(p);}catch(e){}
  if(p&&p.alive===false)old=true;
  if(far)card.classList.add('far39313');
  if(old)card.classList.add('old39313');
  if(close!=null){
   var bar=el('div','bar39313');bar.appendChild(el('span','bl39313','Близость'));bar.appendChild(segs(close,id,far||old));bar.appendChild(el('em','',String(close)));
   card.appendChild(bar);
  }
 });
 /* на широком экране — сетка: карточки группы в обёртке */
 [].forEach.call(D.querySelectorAll('.center .relationship-groups details'),function(d){
  var loose=d.querySelectorAll(':scope>article.person-card');if(!loose.length)return;
  var w=d.querySelector(':scope>.ppl39313');if(!w){w=el('div','ppl39313');d.appendChild(w);}
  [].forEach.call(loose,function(a){w.appendChild(a);});
 });
}

/* ---------- карточка человека ---------- */
function findRow(modal,label){
 var dts=modal.querySelectorAll('.detail-row20 dt');for(var i=0;i<dts.length;i++)if(txt(dts[i])===label)return dts[i].parentNode;return null;
}
function findSection(modal,title){
 var hs=modal.querySelectorAll('.detail-section20>h3');for(var i=0;i<hs.length;i++)if(txt(hs[i])===title)return hs[i].parentNode;return null;
}
function doPerson(){
 var M=D.getElementById('modal');if(!M||!M.open||!on())return;
 var pic=M.querySelector('.pic2731');if(!pic)return;
 if(M.querySelector('.mt39313,.pw39313'))return;
 var sub=pic.closest('.sub273');
 var top=M.querySelector(':scope>dl.top273');
 var mk=el('i','pw39313');mk.hidden=true;M.appendChild(mk);
 if(sub){var mt=el('span','mt39313');[].slice.call(sub.childNodes).forEach(function(n){if(n!==pic&&!(n.contains&&n.contains(pic)))mt.appendChild(n);});sub.appendChild(mt);}
 var wrap=sub||pic;
 var kind=(M.querySelector('details.more273')||{}).getAttribute?M.querySelector('details.more273').getAttribute('data-kind'):'';
 if(kind&&kind!=='person'){M.classList.add('p39313');return;}
 /* три числа: близость / доверие / напряжение */
 var rel=null;if(top)[].forEach.call(top.querySelectorAll('.row273'),function(r){if(txt(r.querySelector('dt'))==='Отношения')rel=r;});
 if(rel){
  var all=txt(rel.querySelector('dd'));
  var mc=all.match(/Близость\s+(\d+)/),mt=all.match(/доверие\s+(\d+)/i),mn=all.match(/напряжение\s+(\d+)/i);
  if(mc&&mt&&mn){
   var dd=rel.querySelector('dd'),first=dd&&dd.childNodes[0]?String(dd.childNodes[0].textContent||''):'';
   var word=(first.split(' · ')[1]||'').trim();
   var st=el('div','stats39313');
   [['Близость',mc[1],'var(--a1)',''],['Доверие',mt[1],'var(--a2)','inv'],['Напряж.',mn[1],'var(--a3)','']].forEach(function(x){
    var d=el('div',x[3]);d.style.setProperty('--m39313',x[2]);d.appendChild(el('b','',x[1]));d.appendChild(el('span','',x[0]));d.appendChild(el('i'));st.appendChild(d);});
   if(word){var cap=el('p','cap39313',word);st.appendChild(cap);}
   rel.classList.add('rel39313');
   (top||wrap).before(st);
  }
 }
 /* «Характер» ярлыками, «Взгляды» */
 var ext=el('dl','ext39313');
 var ch=findRow(M,'Характер');
 if(ch){var v=txt(ch.querySelector('dd'));if(v){var r=el('div','r39313');r.appendChild(el('dt','','Характер'));var d2=el('dd','chips39313');v.split(' · ').forEach(function(t){if(t)d2.appendChild(el('span','chip39313',t));});r.appendChild(d2);ext.appendChild(r);}}
 var vw=null;[].forEach.call(M.querySelectorAll('h3,h4'),function(h){if(!vw&&txt(h)==='Взгляды'&&!h.closest('.ext39313'))vw=h;});
 if(vw){var box=vw.parentNode,vt=txt(box).replace(/^Взгляды\s*/,'');if(vt){var r2=el('div','r39313');r2.appendChild(el('dt','','Взгляды'));r2.appendChild(el('dd','',vt));ext.appendChild(r2);}}
 if(ext.children.length){if(top)top.after(ext);else wrap.after(ext);}
 /* «Общая история» — справа на широком экране */
 var sec=findSection(M,'Общая история');
 var rows=sec?sec.querySelectorAll('.detail-row20'):[];
 if(rows.length){
  var yr=(typeof s!=='undefined'&&s&&+s.year)||0;
  var as=el('aside','hist39313');as.setAttribute('aria-hidden','true');
  as.appendChild(el('span','plq39313','Общая история'));
  var cols=['var(--a2)','var(--a1)','var(--a4)','var(--a3)'];
  [].slice.call(rows,0,7).forEach(function(r,i){
   var dt=txt(r.querySelector('dt')),dv=txt(r.querySelector('dd'));if(!dv)return;
   var e=el('div','ent39313');e.style.setProperty('--c',cols[i%4]);
   var y=(dt.match(/\d{4}/)||[])[0];if(y&&yr&&yr-(+y)>=12)e.classList.add('old');
   if(dt)e.appendChild(el('span','d',dt));e.appendChild(el('p','',dv));as.appendChild(e);
  });
  if(as.children.length>1){M.appendChild(as);M.classList.add('h39313');}
 }
 M.classList.add('p39313');
}

/* ---------- «Персонажи» ---------- */
var lastLives=null;
function lifeImg(life){
 try{if(typeof portraitAsset33!=='function'||typeof portraitImage34!=='function')return '';var a=portraitAsset33(life);if(!a)return '';var f=portraitImage34(life,a);return f?f+'?v='+(a.imageVersion==null?166:a.imageVersion):'';}catch(e){return '';}
}
function yrs(n){try{return typeof years==='function'?years(n):n+' лет';}catch(e){return n+' лет';}}
function doLives(){
 var M=D.getElementById('modal');if(!M||!M.open||!on())return;
 var cards=M.querySelectorAll('.life-card21');if(!cards.length)return;
 if(M.querySelector('.life-card21[data-l39313]'))return;
 var lives=lastLives&&lastLives.length===cards.length?lastLives:null;
 M.classList.add('lv39313');M.classList.remove('n1','n2');if(cards.length<3)M.classList.add('n'+cards.length);
 var cur=(typeof s!=='undefined'&&s&&s.saveId)||'';
 [].forEach.call(cards,function(card,i){
  card.setAttribute('data-l39313','1');
  var x=lives?lives[i]:null,life=x&&x.life,id=x&&x.id;
  var btn=card.querySelector('.life-open21');
  var lab=btn?txt(btn.childNodes[0]):'';
  var nameTxt=life?((life.name||'')+' '+(life.surname||'')).trim():lab.split(' · ')[0];
  var box=el('div','lc39313');box.setAttribute('aria-hidden','true');
  var pic=el('div','pic39313'),src=life?lifeImg(life):'';
  if(src){var im=el('img');im.alt='';im.decoding='async';im.loading='lazy';im.src=src;pic.appendChild(im);}
  else pic.appendChild(el('span','ini39313',(nameTxt||'·').charAt(0)));
  box.appendChild(pic);
  if(life&&isFinite(+life.year)&&isFinite(+life.age)){
   var by=Math.round(+life.year-(+life.age));box.appendChild(el('span','yrs39313',by+' — '+(life.dead?life.year:'…')));
  }
  box.appendChild(el('span','plq39313',nameTxt));
  var bits=[];if(life){bits.push(yrs(life.age));var city=life.housing&&life.housing.city;if(city)bits.push(city);bits.push(life.dead?'жизнь завершена':(life.job&&life.job.title||'без работы'));}
  else{var sm=btn&&btn.querySelector('small');if(sm)bits.push(txt(sm));}
  box.appendChild(el('p','note39313',bits.join(' · ')));
  card.insertBefore(box,card.firstChild);
  if(life&&life.dead)card.classList.add('dead39313');
  if(btn){btn.setAttribute('data-go39313',life&&id&&id===cur&&!life.dead?'Продолжить':'Открыть');}
 });
}
if(typeof openLives==='function'){
 var baseLives=openLives;
 openLives=function(){
  var seen=[],rb=typeof readLife==='function'?readLife:null;
  if(rb)readLife=function(id){var life=rb.apply(this,arguments);if(life&&!seen.some(function(x){return x.id===id;}))seen.push({id:id,life:life});return life;};
  var r;try{r=baseLives.apply(this,arguments);}finally{if(rb)readLife=rb;}
  lastLives=seen.sort(function(a,b){return String(b.life.savedAt||'').localeCompare(String(a.life.savedAt||''));});
  try{doLives();}catch(e){console.error(e);}
  return r;
 };
}

/* ---------- обёртки и наблюдатель ---------- */
if(typeof intro==='function'){var baseIntro=intro;intro=function(){var r=baseIntro.apply(this,arguments);try{syncIntro();}catch(e){console.error(e);}return r;};}
var queued=false;
function tick(){queued=false;if(!on())return;
 var M=D.getElementById('modal');if(M){if(!M.open||!M.querySelector('.pw39313'))M.classList.remove('p39313','h39313');if(!M.open||!M.querySelector('.life-card21'))M.classList.remove('lv39313','n1','n2');}try{if(D.querySelector('#app main.intro'))syncIntro();}catch(e){console.error(e);}try{doPeople();}catch(e){console.error(e);}try{doPerson();}catch(e){console.error(e);}try{doLives();}catch(e){console.error(e);}}
function later(){if(!queued){queued=true;requestAnimationFrame(tick);}}
function start(){
 new MutationObserver(later).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
 D.addEventListener('change',function(e){if(e.target&&e.target.closest&&e.target.closest('main.intro'))later();},true);
 later();
}
if(D.body)start();else D.addEventListener('DOMContentLoaded',start);
})();
