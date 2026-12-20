/* 393.12: главный экран «Масла» — как в прототипе: записи «Истории» с цветными рваными квадратами по теме и пунктиром, давние записи бледнеют и крошатся, «Рассмотреть решение» — красной лентой; «Ожидают ответа» — число красным квадратом справа от плашки, пункты с цветным квадратом и пиксельным крестиком; «Неделя» — полосками-сегментами по видам часов (week276) и делами косыми полосками; вертикальная подпись у края центра. Только вид: в сохранение ничего, Math.random не тратится, подписи, onclick и порядок кнопок прежние. */
(function(){
  var SLOTS=12, PER=4;
  function on(){ return document.documentElement.classList.contains('oil393'); }
  function h(str){ var x=2166136261; for(var i=0;i<str.length;i++){ x^=str.charCodeAt(i); x=Math.imul(x,16777619); } x^=x>>>16; x=Math.imul(x,0x85ebca6b); x^=x>>>13; x=Math.imul(x,0xc2b2ae35); x^=x>>>16; return (x>>>0)/4294967296; }
  function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function S(){ try{ return typeof s!=='undefined'?s:null; }catch(e){ return null; } }
  function wide(){ return !(typeof mobile270==='function'&&mobile270()); }

  /* ---------- тема записи и пункта — цвет квадрата ---------- */
  var TAGS=[
    ['c3',/утрат|здоров|болез|травм|происшеств|правонаруш|кража|расстав|развод|ссор|конфликт|удар|бедств|долг|смерт|горе/i],
    ['c4',/работ|карьер|финанс|деньг|учёб|учеб|школ|образован|граждан|дело|бизнес|самоопредел|профес|документ|переезд/i],
    ['c1',/сем|близк|родит|детств|дет[иь]|ребён|животн|питом|дом|жиль|родн/i],
    ['cp',/годов|история|начало|старт|итог/i],
    ['c2',/./]
  ];
  function tagKind(t){ t=String(t||''); for(var i=0;i<TAGS.length;i++) if(TAGS[i][1].test(t)) return TAGS[i][0]; return 'c2'; }
  var KINDS={health58:'c3',incident56:'c3',justice91:'c3',estate58:'c3',gate277:'c3',ill281:'c3',
    job:'c4',living68:'c4',life61:'c4',vehicle56:'c4',offer:'c4',career:'c4',grad322:'c4',
    elder58:'c1',family:'c1',childhood67:'c1',occasion54:'c1',sitting27571:'c1',pet291:'c1',b361:'c1',w359:'c1'};

  /* ---------- «История» ---------- */
  function events(){
    var g=S(), yNow=(g&&+g.year)||0;
    var list=document.querySelectorAll('#app article.event');
    for(var i=0;i<list.length;i++){
      var a=list[i], tg=a.querySelector('.tag'), k=a.classList.contains('major')&&!tg?'cp':tagKind(tg?tg.textContent:'');
      if(a.getAttribute('data-c312')!==k) a.setAttribute('data-c312',k);
      var d=a.querySelector('.date'), m=d&&d.textContent.match(/(\d{4})/), y=m?+m[1]:yNow;
      var old=yNow&&y<=yNow-2?(y<=yNow-6?'2':'1'):'';
      if((a.getAttribute('data-old312')||'')!==old){ if(old) a.setAttribute('data-old312',old); else a.removeAttribute('data-old312'); }
      var bs=a.querySelectorAll(':scope>button,:scope>.btns>button');
      for(var j=0;j<bs.length;j++){
        var b=bs[j], dec=/openDecision24|resolvePending/.test(b.getAttribute('onclick')||'')||/Рассмотреть решение/.test(b.textContent);
        b.classList.add('rib312'); if(dec) b.classList.add('dec312');
      }
    }
  }

  /* ---------- «Ожидают ответа» ---------- */
  function attention(){
    var secs=document.querySelectorAll('#app section.attention58');
    for(var i=0;i<secs.length;i++){
      var sec=secs[i], h3=sec.querySelector(':scope>h3'), c=h3&&h3.querySelector('.attention-count70');
      if(c){ c.classList.add('cnt312'); h3.insertAdjacentElement('afterend',c); }
      var rows=sec.querySelectorAll('.attention-row59');
      for(var j=0;j<rows.length;j++){
        var b=rows[j].querySelector(':scope>button.small'); if(!b) continue;
        var m=(b.getAttribute('onclick')||'').match(/openDecision24\(\s*['"]([^'"]+)/), k=m&&KINDS[m[1]]||(m?['c2','c1','c4'][Math.floor(h(m[1])*3)]:'c2');
        if(rows[j].getAttribute('data-c312')!==k) rows[j].setAttribute('data-c312',k);
      }
    }
  }

  /* ---------- «Неделя» ---------- */
  var GROUPS=[
    ['work','Работа','var(--a1)'],['practice','Практика','var(--a1)'],['service','Служба','var(--a1)'],['idol','Агентство','var(--a1)'],['vol','Волонтёрство','var(--c3)'],['study','Учёба','var(--a4)'],['business','Своё дело','var(--c2)'],
    ['kids','Дети','var(--a2)'],['elder','Близкие','var(--a4)'],['home','Дом','var(--a2)'],
    ['health','Здоровье','var(--a3)'],['other','Прочее','var(--c3)'],['plans','Планы','var(--dim)']
  ];
  function groupOf(l){
    if(l.kind==='health') return 'health';
    if(l.kind==='plan') return 'plans';
    // 393.23: своя практика, служба, агентство и волонтёрство — своими строками, а не «Работа» (у безработной практика выглядела работой)
    if(l.key==='practice343') return 'practice';
    if(l.key==='draft333') return 'service';
    if(l.key==='idol354') return 'idol';
    if(l.key==='vol348') return 'vol';
    if(l.area==='work') return 'work';
    if(l.area==='study') return 'study';
    if(l.area==='business') return 'business';
    if(l.key==='children'||l.key==='childHealth'||l.key==='childTransport') return 'kids';
    if(l.key==='elder') return 'elder';
    if(l.key==='chores'||l.key==='pets') return 'home';
    return 'other';
  }
  function seg(label,n){
    var f=Math.min(SLOTS,Math.max(n>0?1:0,Math.round(n/PER))), out='';
    for(var i=0;i<SLOTS;i++){
      if(i<f){ var hh=7+Math.floor(h(label+'|h|'+i)*4), r=((h(label+'|r|'+i)*7)-3.5).toFixed(1); out+='<i style="--h:'+hh+'px;--r:'+r+'deg"></i>'; }
      else out+='<i class="o"></i>';
    }
    return out;
  }
  function week(){
    var sec=document.querySelector('#app section.schedule-panel59'); if(!sec) return;
    var g=S(); if(!g||!g.clock||g.dead||typeof week276!=='function'){ sec.classList.remove('wk312'); return; }
    var L=typeof weekView276==='function'?weekView276():week276(); if(!L||!L.lines) return;
    var sum={}; L.lines.forEach(function(l){ if(!(l.hours>0)) return; var g=groupOf(l); sum[g]=(sum[g]||0)+l.hours; });
    var rows=GROUPS.filter(function(g){ return sum[g[0]]>=.5; });
    var P=typeof shortParts276==='function'?shortParts276(L):{N:0};
    var free=P.N>=1?'не хватает '+P.N+' ч':'свободно '+Math.max(0,Math.round(L.free))+' ч'; // 393.19: целиком, не «своб.»
    var html='<span class="free312'+(P.N>=1?' short312':'')+'">'+esc(free)+'</span>'+
      rows.map(function(g){ var n=Math.round(sum[g[0]]); return '<div class="bar312" style="--c:'+g[2]+'"><span>'+esc(g[1])+'</span><span class="sg" aria-hidden="true">'+seg(g[1],n)+'</span><em>'+n+'</em></div>'; }).join('');
    var box=sec.querySelector(':scope>.wk312');
    if(!box){ box=document.createElement('div'); box.className='wk312'; box.setAttribute('aria-hidden','true'); var h3=sec.querySelector(':scope>h3'); if(h3) h3.insertAdjacentElement('afterend',box); else sec.insertBefore(box,sec.firstChild); }
    if(box.getAttribute('data-k')!==html){ box.setAttribute('data-k',html); box.innerHTML=html; }
    sec.classList.add('wk312');
  }

  /* ---------- вертикальная подпись у края центра ---------- */
  function code(){
    var c=document.querySelector('#app section.center.game-panel'); if(!c) return;
    var el=c.querySelector(':scope>.code312');
    var g=S(); if(!wide()||!g){ if(el) el.remove(); return; }
    var t=c.querySelector('.tabs button.active'), name=(t?t.textContent:'История').trim().toUpperCase();
    var gl=Math.floor((+g.age||0)/10)+1, txt=name+' · ГЛ '+(gl<10?'0':'')+gl;
    if(!el){ el=document.createElement('span'); el.className='code312'; el.setAttribute('aria-hidden','true'); c.insertBefore(el,c.firstChild); }
    if(el.textContent!==txt) el.textContent=txt;
  }

  // 393.20: на телефоне возраст тонко рядом с месяцем («Октябрь 2330 · 34»); на широком экране он и так в строке под датой.
  function age(){
    var st=document.querySelector('#app .clock-bar>div:first-child>strong'); if(!st) return;
    var el=st.querySelector('.age39320'), g=S();
    if(wide()||!g||g.dead||!isFinite(+g.age)){ if(el) el.remove(); return; }
    var txt='\u2009·\u2009'+Math.floor(+g.age);
    if(!el){ el=document.createElement('span'); el.className='age39320'; el.setAttribute('aria-label',typeof years==='function'?years(Math.floor(+g.age)):''); st.appendChild(el); }
    if(el.textContent!==txt) el.textContent=txt;
  }

  function tidy(){
    if(!on()) return;
    try{events()}catch(e){} try{attention()}catch(e){} try{week()}catch(e){} try{code()}catch(e){} try{age()}catch(e){}
  }
  var base=window.render;
  window.render=function(){ var r=base.apply(this,arguments); try{ tidy(); }catch(e){} return r; };
  try{ tidy(); }catch(e){}
})();
