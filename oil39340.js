/* 393.40 «Масло: кнопки в ряд». Только вид: после показа окна (MutationObserver на #modal, микрозадача) у группы вариантов,
   где все видимые дети — ленты-кнопки choose(i) без картинок и карточек, ставит класс row39340 и data-c39340 — сколько кнопок
   в ряду (2 или 3), у кнопки неполного последнего ряда — data-w39340 (3 — половина ряда, 6 — весь ряд). Раскладка — oil39340.css,
   только шире 760 px. Правило владелицы (393.18): 2 — в ряд, 3 — тремя, 4 — 2×2, 5+ — по три (8 — по два). По три — только если
   каждая подпись в колонке не длиннее двух строк (подсказка тоже, вместе — трёх), иначе по два (подпись — трёх строк, подсказка — пяти), иначе столбиком,
   как было; ширина — measureText шрифтом кнопки. Нечётный последний — во весь ряд, два последних из трёх — пополам.
   Не трогает: карточку человека (.pic2731 — там свои сетки), списки (больше 9 кнопок, люди на кнопках, три одинаковые подписи), группы с не-кнопками (порог оценок,
   placeReference, div, details), кнопки с картинкой или карточкой, окна обучения 403–406.
   В s ничего не пишется, Math.random не тратится, подписи, порядок вариантов и choose(i) прежние. */
(function(){
  var R=document.documentElement;
  if(!R.classList.contains('oil393')) return;
  var MAX=9, INLINE={SMALL:1,B:1,STRONG:1,EM:1,I:1,SPAN:1,BR:1};
  var LEARN=/^(Помощь|Обучение по разделам|С чего начать|Вопросы и ответы|Уроки по событиям|Что открылось с возрастом)$|как это устроено|что теперь будет|^Новое в \d/i;
  var SKIP='.options.debts27514,.options.life-options21';
  function vis(b){ return !b.hidden && b.style.display!=='none'; }
  function label(b){ var t=''; for(var n=b.firstChild;n;n=n.nextSibling){ if(n.nodeType===3) t+=n.nodeValue; else if(n.nodeType===1&&n.tagName!=='SMALL') t+=n.textContent; } return t.replace(/\s+/g,' ').trim(); }
  function hint(b){ var t=''; b.querySelectorAll('small').forEach(function(x){ t+=(t?'\n':'')+x.textContent; }); return t; }
  function plain(b){
    if(b.tagName!=='BUTTON') return false;
    if(!/^choose\(/.test(b.getAttribute('onclick')||'')) return false;
    var all=b.getElementsByTagName('*');
    for(var i=0;i<all.length;i++) if(!INLINE[all[i].tagName]) return false;
    return true;
  }
  /* сколько строк займёт текст в колонке шириной w: перенос по словам, ширина слов — measureText шрифтом самой кнопки */
  var cv=null;
  function pen(el){
    if(!cv) cv=document.createElement('canvas').getContext('2d');
    var cs=getComputedStyle(el); cv.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
    var ls=parseFloat(cs.letterSpacing)||0, up=cs.textTransform==='uppercase';
    return function(x){ x=up?x.toUpperCase():x; return cv.measureText(x).width+ls*x.length; };
  }
  function lines(t,w,meas){
    var n=0; String(t||'').split('\n').forEach(function(p){
      var ws=p.trim().split(/\s+/).filter(Boolean); if(!ws.length) return;
      var cur=0, sp=meas(' '); n++;
      ws.forEach(function(x){ var k=meas(x); if(k>w){ n+=99; return; } if(cur&&cur+sp+k>w){ n++; cur=k; } else cur=cur?cur+sp+k:k; });
    });
    return n;
  }
  /* 3 в ряд — подпись не больше двух строк, подсказка тоже, вместе — трёх; 2 в ряд — подпись не больше трёх строк, подсказка — пяти */
  function fits(btns,c,W){
    var gap=10, cell=(W-gap*(c-1))/c, text=cell-cell*0.058-40;
    for(var i=0;i<btns.length;i++){
      var b=btns[i], sm=b.querySelector('small');
      var l=lines(label(b),text,pen(b)), h=sm?lines(hint(b),text,pen(sm)):0;
      if(c===3?(l>2||h>2||l+h>3):(l>3||h>5)) return false;
    }
    return true;
  }
  /* строки списка — их не раскладываем: люди (имена из s.people — только чтение — или «Имя · 21 год» у кандидатов),
     три и больше вариантов с одинаковой подписью (программы одной специальности в «Где учиться» и т. п.) */
  function listy(btns){
    if(btns.length<2) return false;
    var labs=btns.map(label), ages=0, same={}, rep=0;
    labs.forEach(function(t){ if(/ · \d+ (год|года|лет)(\s|$)/.test(t)) ages++; same[t]=(same[t]||0)+1; if(same[t]===3) rep=1; });
    if(ages>=2||rep) return true;
    if(btns.length<3||typeof s!=='object'||!s||!Array.isArray(s.people)) return false;
    var names=[]; s.people.forEach(function(p){ if(p&&typeof p.name==='string'&&p.name.indexOf(' ')>0) names.push(p.name); });
    if(!names.length) return false;
    var k=0; labs.forEach(function(t){ if(names.some(function(x){ return t.indexOf(x)>=0; })) k++; });
    return k>=3||k*2>=btns.length;
  }
  function clear(o){
    if(!o.classList.contains('row39340')) return;
    o.classList.remove('row39340'); o.removeAttribute('data-c39340');
    o.querySelectorAll(':scope>button[data-w39340]').forEach(function(b){ b.removeAttribute('data-w39340'); });
  }
  function lay(o,m){
    var kids=[].slice.call(o.children), btns=[];
    for(var i=0;i<kids.length;i++){
      var k=kids[i];
      if(k.tagName==='BUTTON'&&!vis(k)) continue;
      if(!plain(k)) return clear(o);
      btns.push(k);
    }
    var n=btns.length;
    if(n<2||n>MAX||listy(btns)) return clear(o);
    var W=o.clientWidth||(m.clientWidth-60);
    if(W<500) W=Math.max(W,m.clientWidth-60);
    var pref=n===4||n===8?[2]:(n===2?[2]:[3,2]);
    var c=0;
    for(var j=0;j<pref.length;j++) if(fits(btns,pref[j],W)){ c=pref[j]; break; }
    if(!c) return clear(o);
    o.classList.add('row39340'); o.setAttribute('data-c39340',String(c));
    var full=Math.floor(n/c)*c, rest=n-full;
    btns.forEach(function(b,i){
      var w=i<full?null:(rest===1?'6':(c===3?'3':null));
      if(w){ if(b.getAttribute('data-w39340')!==w) b.setAttribute('data-w39340',w); }
      else if(b.hasAttribute('data-w39340')) b.removeAttribute('data-w39340');
    });
  }
  function tidy(){
    var m=document.getElementById('modal'); if(!m||!m.open) return;
    var h2=m.querySelector('h2'), title=h2?h2.textContent.trim():'';
    var skipAll=!!m.querySelector('.pic2731,details.more273[data-kind="start403"]')||LEARN.test(title);
    m.querySelectorAll('.options').forEach(function(o){
      if(skipAll||o.matches(SKIP)||o.closest('.thr27561')) return clear(o);
      lay(o,m);
    });
  }
  var q=false;
  function later(){ if(q) return; q=true; Promise.resolve().then(function(){ q=false; try{ tidy(); }catch(e){} }); }
  function hook(){ var m=document.getElementById('modal'); if(!m) return; new MutationObserver(later).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hook); else hook();
  window.oil39340={tidy:tidy};
})();
