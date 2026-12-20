/* 393.5: в окнах длинный текст — не полотном. Абзац со строками через перенос — строками с подписью жирным; абзац длиннее 400 знаков — несколько абзацев по предложениям. Только вид: текст тот же, в сохранение ничего. */
(function(){
  if (!document.documentElement.classList.contains('oil393')) return;
  var LAB=/^([^—:\n]{2,28}?)(\s—\s|:\s)/;
  function esc(t){ return t.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function lines(p){
    var ls=p.textContent.split('\n').map(function(x){return x.trim()}).filter(Boolean);
    if (ls.length<3) return;
    p.classList.add('lns3935');
    p.innerHTML=ls.map(function(l){ var m=l.match(LAB); return '<span class="ln3935">'+(m?'<b>'+esc(m[1])+'</b>'+esc(m[2])+esc(l.slice(m[0].length)):esc(l))+'</span>'; }).join('');
  }
  function split(p){
    var t=p.textContent.trim(), ss=t.match(/[^.!?…]+[.!?…]+["»)]?\s*|[^.!?…]+$/g); if(!ss||ss.length<3) return;
    var out=[], cur='';
    ss.forEach(function(x){ if(cur && (cur+x).length>260){ out.push(cur.trim()); cur=''; } cur+=x; });
    if(cur.trim()) out.push(cur.trim());
    if(out.length<2) return;
    var f=document.createDocumentFragment();
    out.forEach(function(x,i){ var q=document.createElement('p'); q.className=p.className; q.classList.add('par3935'); q.setAttribute('data-t3935','1'); q.textContent=x; f.appendChild(q); });
    p.replaceWith(f);
  }
  function tidy(){
    var m=document.getElementById('modal'); if(!m||!m.open) return;
    m.querySelectorAll('p:not([data-t3935])').forEach(function(p){
      p.setAttribute('data-t3935','1');
      if(p.children.length||p.closest('button,label,.options')) return;
      var t=p.textContent;
      if(t.indexOf('\n')>=0) lines(p); else if(t.length>400) split(p);
    });
  }
  var q=false;
  function later(){ if(q) return; q=true; Promise.resolve().then(function(){ q=false; try{tidy()}catch(e){} }); }
  function hook(){ var m=document.getElementById('modal'); if(!m) return; new MutationObserver(later).observe(m,{childList:true,subtree:true}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hook); else hook();
})();
