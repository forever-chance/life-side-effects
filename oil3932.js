/* 393.2: на телефоне верх (шапка, полоса последнего события) уходит, когда листаете панель вниз, и возвращается, когда листаете вверх или доходите до начала. Скорость на телефоне — одна кнопка: нажатие переключает на следующую. Только класс на <html>, в сохранение ничего. */
(function(){
  var last = new WeakMap(), lock = 0, SP = [0.5, 1, 2, 4, 8];
  function on(v){ var h = document.documentElement; if (h.classList.contains('cmp393') === v) return; h.classList.toggle('cmp393', v); lock = Date.now(); }
  /* 393.3: при прокрутке ничего не прячется — просьба владелицы 20.12 */
  window.addEventListener('resize', function(){ if (window.innerWidth > 700) on(false); });
  /* 393.3: переключение скорости по кругу заменено — выбор раскрывается рядом (oil3933.js) */
})();
