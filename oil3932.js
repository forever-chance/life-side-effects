/* 393.2: на телефоне верх (шапка, полоса последнего события) уходит, когда листаете панель вниз, и возвращается, когда листаете вверх или доходите до начала. Скорость на телефоне — одна кнопка: нажатие переключает на следующую. Только класс на <html>, в сохранение ничего. */
(function(){
  var last = new WeakMap(), lock = 0, SP = [0.5, 1, 2, 4, 8];
  function on(v){ var h = document.documentElement; if (h.classList.contains('cmp393') === v) return; h.classList.toggle('cmp393', v); lock = Date.now(); }
  document.addEventListener('scroll', function(e){
    var t = e.target; if (!t || !t.classList || !t.classList.contains('game-panel')) return;
    if (window.innerWidth > 700) { on(false); return; }
    var y = t.scrollTop, p = last.has(t) ? last.get(t) : y; last.set(t, y);
    if (Date.now() - lock < 250) return;
    if (y < 24) on(false); else if (y - p > 6) on(true); else if (p - y > 14) on(false);
  }, true);
  window.addEventListener('resize', function(){ if (window.innerWidth > 700) on(false); });
  document.addEventListener('click', function(e){
    if (window.innerWidth > 700 || !document.documentElement.classList.contains('oil393')) return;
    var b = e.target && e.target.closest && e.target.closest('.clock-controls>button.selected');
    if (!b || typeof setSpeed !== 'function') return;
    var m = /setSpeed\(([\d.]+)\)/.exec(b.getAttribute('onclick') || ''); if (!m) return;
    var i = SP.indexOf(+m[1]); e.preventDefault(); e.stopImmediatePropagation();
    setSpeed(SP[(i + 1) % SP.length]);
  }, true);
})();
