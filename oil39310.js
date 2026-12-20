/* 393.10: «Масло» — как в прототипе: три больших числа героя (здоровье, настроение, усталость), в «Итогах жизни» крупная цифра у факта, который с неё начинается. Только вид: в сохранение ничего, Math.random не тратится. */
(function(){
  var NAMES=[['Здоровье','Здор','var(--c2)'],['Настроение','Настр','var(--a2)'],['Усталость','Уст','var(--c1)']];
  function stats(){
    var v=document.querySelector('.left .profile-vitals188'); if(!v) return;
    var ms=v.querySelectorAll('.profile-meter188'); if(ms.length<3) return;
    var key=[].map.call(ms,function(m){return m.getAttribute('aria-valuenow')}).join('|');
    var box=v.querySelector('.stats310');
    if(box&&box.getAttribute('data-k')===key) return;
    if(!box){ box=document.createElement('div'); box.className='stats310'; box.setAttribute('aria-hidden','true'); v.insertBefore(box,v.firstChild); }
    box.setAttribute('data-k',key);
    box.innerHTML=NAMES.map(function(n,i){ return '<div'+(i===1?' class="inv"':'')+' style="--m310:'+n[2]+'"><b>'+(+ms[i].getAttribute('aria-valuenow')||0)+'</b><span>'+n[0]+'</span><i></i></div>'; }).join(''); // 393.20: подписи целиком («Здоровье», а не «Здор»)
  }
  function name(){
    var h=document.querySelector('.left section.profile h2'); if(!h) return;
    var w=Math.max.apply(null,h.textContent.split(/\s+/).map(function(x){return x.length}));
    var k=w>14?'l3':w>11?'l2':w>9?'l1':'';
    if(h.getAttribute('data-l310')!==k){ h.setAttribute('data-l310',k); }
  }
  function facts(){
    document.querySelectorAll('.finale309-facts li:not([data-n310])').forEach(function(li){
      li.setAttribute('data-n310','1');
      if(li.children.length) return;
      var m=li.textContent.match(/^(\d[\d\s\u00a0]*)(\s)/); if(!m) return;
      var rest=li.textContent.slice(m[0].length).replace(/&/g,'&amp;').replace(/</g,'&lt;');
      li.innerHTML='<b class="n393">'+m[1].trim()+'</b>'+rest;
    });
  }
  function tidy(){ if(!document.documentElement.classList.contains('oil393')) return; try{stats()}catch(e){} try{facts()}catch(e){} try{name()}catch(e){} }
  var base=window.render;
  window.render=function(){ var r=base.apply(this,arguments); tidy(); return r; };
  tidy();
})();
