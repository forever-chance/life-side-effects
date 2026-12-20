/* 393.2: на телефоне верх (шапка, часы, полоса последнего события) сжимается, когда листаете панель вниз, и раскрывается, когда листаете вверх или доходите до начала. Только класс на <html>, в сохранение ничего. */
(function(){
  var last = new WeakMap(), lock = 0;
  function on(v){ var h = document.documentElement; if (h.classList.contains('cmp393') === v) return; h.classList.toggle('cmp393', v); lock = Date.now(); }
  document.addEventListener('scroll', function(e){
    var t = e.target; if (!t || !t.classList || !t.classList.contains('game-panel')) return;
    if (window.innerWidth > 700) { on(false); return; }
    var y = t.scrollTop, p = last.has(t) ? last.get(t) : y; last.set(t, y);
    if (Date.now() - lock < 250) return;
    if (y < 24) on(false); else if (y - p > 6) on(true); else if (p - y > 14) on(false);
  }, true);
  window.addEventListener('resize', function(){ if (window.innerWidth > 700) on(false); });
})();
