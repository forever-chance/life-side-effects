/* 393.3: на телефоне «…» в шапке — список «Сохранить» (со статусом) и «Помощь»; нажатие на выбранную скорость раскрывает все пять, выбор сворачивает. Только вид, в сохранение ничего. */
(function(){
  function phone(){ return window.innerWidth <= 700 && document.documentElement.classList.contains('oil393'); }
  function menu(){
    var nav = document.querySelector('#app header .toplinks'); if (!nav || !nav.querySelector('.more393')) return;
    var m = nav.querySelector('.menu393');
    if (!m) { m = document.createElement('div'); m.className = 'menu393'; m.setAttribute('role', 'menu'); nav.appendChild(m); }
    var st = nav.querySelector('.save-status275'), sv = nav.querySelector('.save-box275>button'), hp = nav.querySelector('.help-icon181');
    var h = '';
    if (sv) h += '<button type="button" role="menuitem" onclick="saveManually()">Сохранить</button>' + (st && st.textContent.trim() ? '<small>' + st.textContent.trim().replace(/[<&]/g, '') + '</small>' : '');
    if (hp) h += '<button type="button" role="menuitem" onclick="helpMenu180()">Помощь</button>';
    if (m.innerHTML !== h) m.innerHTML = h;
  }
  var base = window.render;
  if (typeof base === 'function') window.render = function(){ var r = base.apply(this, arguments); try { menu(); } catch (e) {} return r; };
  function open(v){ document.documentElement.classList.toggle('spd393', v); }
  document.addEventListener('click', function(e){
    var h = document.documentElement;
    if (!phone()) { if (h.classList.contains('spd393')) open(false); return; }
    var b = e.target && e.target.closest && e.target.closest('.clock-controls>button:not(.primary)');
    if (!h.classList.contains('spd393')) {
      if (b && b.classList.contains('selected')) { e.preventDefault(); e.stopImmediatePropagation(); open(true); }
      return;
    }
    setTimeout(function(){ open(false); }, 0);
  }, true);
  window.addEventListener('resize', function(){ if (window.innerWidth > 700) open(false); });
})();
