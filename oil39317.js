/* 393.17: плавающая кнопка «пауза/продолжить» внизу экрана — две черты, когда время идёт, треугольник, когда стоит. Нажатие — toggleClock() (как кнопка у часов и пробел). Перетаскивается влево-вправо; место — в window.localStorage этого браузера ('life39317-x'), в сохранение жизни не пишется. Только вид и прежняя функция, Math.random не тратится. */
(function(){
  var D=document, KEY='life39317-x', btn=null, drag=null, moved=false;
  function getX(){ try{ var v=parseFloat(window.localStorage.getItem(KEY)); return isFinite(v)?Math.min(1,Math.max(0,v)):0.5; }catch(e){ return 0.5; } }
  function setX(v){ try{ window.localStorage.setItem(KEY,String(v)); }catch(e){} }
  function place(fr){ if(!btn) return; var w=window.innerWidth, bw=btn.offsetWidth||48, m=12; btn.style.left=Math.round(m+(w-bw-2*m)*fr)+'px'; }
  function icon(run){ return run
    ? '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="3.5" width="4" height="13" fill="currentColor"/><rect x="11.5" y="3.5" width="4" height="13" fill="currentColor"/></svg>'
    : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5 L16.5 10 L6 16.5 Z" fill="currentColor"/></svg>'; }
  function make(){
    btn=D.createElement('button'); btn.type='button'; btn.className='fab39317';
    btn.addEventListener('pointerdown',function(e){ drag={x0:e.clientX,l0:btn.offsetLeft,id:e.pointerId}; moved=false; try{btn.setPointerCapture(e.pointerId)}catch(_){} });
    btn.addEventListener('pointermove',function(e){ if(!drag) return; var dx=e.clientX-drag.x0; if(Math.abs(dx)>6) moved=true; if(!moved) return;
      var w=window.innerWidth, bw=btn.offsetWidth, m=12, l=Math.min(w-bw-m,Math.max(m,drag.l0+dx)); btn.style.left=l+'px'; });
    btn.addEventListener('pointerup',function(e){ if(!drag) return; if(moved){ var w=window.innerWidth, bw=btn.offsetWidth, m=12; setX((btn.offsetLeft-m)/Math.max(1,w-bw-2*m)); } drag=null; });
    btn.addEventListener('pointercancel',function(){ drag=null; });
    btn.addEventListener('click',function(e){ if(moved){ moved=false; e.preventDefault(); return; } try{ toggleClock(); }catch(_){} sync(); });
    D.body.appendChild(btn); place(getX());
  }
  function sync(){
    var on=D.documentElement.classList.contains('oil393') && typeof s!=='undefined' && s && s.clock && !s.dead && s.age!=null;
    if(!on){ if(btn) btn.hidden=true; return; }
    if(!btn) make();
    var run=!!s.clock.running, m=D.getElementById('modal');
    btn.hidden=!!(m&&m.open);
    var st=run?'run':'stop';
    if(btn.getAttribute('data-st')!==st){ btn.setAttribute('data-st',st); btn.innerHTML=icon(run); btn.setAttribute('aria-label',run?'Пауза':'Продолжить'); btn.title=(run?'Пауза':'Продолжить')+' · можно передвинуть'; }
  }
  function dup(){ D.querySelectorAll('#app .activity-box:not([data-d39317])').forEach(function(b){ b.setAttribute('data-d39317','1'); var h=b.querySelector(':scope>h3'), bs=b.querySelectorAll(':scope>button'); if(h&&bs.length===1&&h.textContent.trim()===bs[0].textContent.trim()) b.classList.add('one39317'); }); }
  /* 393.17.3: число у «Животных» и «Моего дела» — рыжим квадратом справа, рядом с «+» (как у «Ожидают ответа») */
  function badges(){
    D.querySelectorAll('#app .panel-heading70').forEach(function(ph){
      var h=ph.querySelector(':scope>h3'); if(!h) return;
      var tn=null; for(var i=0;i<h.childNodes.length;i++){ if(h.childNodes[i].nodeType===3&&/ · \d+\s*$/.test(h.childNodes[i].nodeValue)){ tn=h.childNodes[i]; break; } }
      var c=ph.querySelector(':scope>.cnt39317');
      if(tn){ var m=tn.nodeValue.match(/^(.*?) · (\d+)\s*$/); tn.nodeValue=m[1]; if(!c){ c=el('span','cnt39317'); ph.appendChild(c); } c.textContent=m[2]; c.hidden=+m[2]<=1; }
      if(!tn && /^Дом/.test((h.firstChild&&h.firstChild.nodeValue)||'')){ /* 393.17.8: у «Дома» — число карточек жилья */
        var sec=ph.closest('section'), n=sec?sec.querySelectorAll('button.home-portrait59').length:0;
        if(!c){ c=el('span','cnt39317'); ph.appendChild(c); } c.textContent=String(n); c.hidden=n<=1;
      }
      ph.classList.add('ph39317');
    });
    D.querySelectorAll('#app section.enterprise-panel152').forEach(function(sec){
      var n=new Set([].map.call(sec.querySelectorAll('button[data-id]'),function(b){return b.getAttribute('data-id')})).size;
      var c=sec.querySelector(':scope>.cnt39317');
      if(!n){ if(c) c.remove(); return; }
      if(!c){ c=el('span','cnt39317 abs39317'); sec.appendChild(c); }
      if(!sec.querySelector(':scope>.plus39317')){ var pb=D.createElement('button'); pb.type='button'; pb.className='panel-plus70 plus39317'; pb.textContent='+'; pb.setAttribute('aria-label','Своё дело'); pb.title='Своё дело'; pb.onclick=function(){ try{ enterpriseMenu152(); }catch(_){} }; sec.appendChild(pb); }
      if(c.textContent!==String(n)) c.textContent=String(n); c.hidden=n<=1;
    });
  }
  function el(t,c){ var e=D.createElement(t); e.className=c; return e; }
  var base=window.render;
  window.render=function(){ var r=base.apply(this,arguments); try{sync()}catch(e){} try{dup()}catch(e){} try{badges()}catch(e){} return r; };
  window.addEventListener('resize',function(){ place(getX()); });
  try{ new MutationObserver(function(){ try{sync()}catch(e){} }).observe(D.getElementById('modal')||D.body,{attributes:true,attributeFilter:['open']}); }catch(e){}
  setInterval(function(){ try{sync()}catch(e){} },1000);
})();
