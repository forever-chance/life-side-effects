'use strict';
/* 275.33: «Моя работа» — ярлыки («Каталог профессий», «Профессиональные навыки», «Проекты и портфолио», «Своё дело»)
   стали частью блока, а не отдельным рядом между блоками. С 273.2 workPanel2732 (work2732.js) опускал ряд под первую
   карточку и сводку 272 (без работы — ещё ниже, под «Следующую работу»), и он терялся. Теперь: на широком экране ряд
   стоит сразу под заголовком «Моя работа»; на телефоне — в конце первой карточки блока («Текущая работа» или «Сейчас без
   работы»). На телефоне под заголовком ряд не помещается: карточка с главной кнопкой («Повышение зарплаты») должна
   оставаться на первом экране с запасом 70 px — это требование 273.2, его держит verify2732_work.js. Подписи и onclick
   кнопок не меняются (button16 из workspaces58.js, их ловят по точной подписи): здесь только место ряда. Обёртка стоит
   последней в цепочке workOverview58 (после work2732.js), видит готовый html и ставит ряд на место; с workPanel2732 не
   спорит. Нет заголовка «Моя работа» в html — ряд остаётся там, где его оставили прежние обёртки. Телефон — mobile270()
   (strip270.js, max-width:1000px; смену ширины strip270 перерисовывает сам). */
const workBase27533 = { workOverview58 };

function phone27533() { try { return typeof mobile270 === 'function' ? !!mobile270() : false; } catch (e) { return false; } }

function workLinks27533(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  const root = t.content, h1 = [...root.querySelectorAll('h1')].find(x => /^\s*Моя работа/.test(x.textContent)),
    row = root.querySelector('.workspace-shortcuts58');
  if (!h1 || !row || !row.querySelector('button')) return html;
  row.classList.add('work-links27533');
  // Телефон: первый экран тесный (карточка работы с главной кнопкой должна остаться на нём, 273.2), поэтому ряд — низ
  // первой карточки блока; на широком экране — сразу под заголовком.
  const card = root.querySelector('section.path-card');
  if (phone27533() && card) { row.classList.add('in-card27533'); card.append(row); }
  else if (h1.nextElementSibling !== row) h1.after(row);
  const d = document.createElement('div');
  d.append(root);
  return d.innerHTML;
}

workOverview58 = function (...a) {
  const html = workBase27533.workOverview58.apply(this, a);
  try { return workLinks27533(html); } catch (e) { console.error(e); return html; }
};

(function workLinksStyle27533() {
  if (typeof document === 'undefined' || document.getElementById('work-links27533-style')) return;
  const st = document.createElement('style');
  st.id = 'work-links27533-style';
  // Ряд — продолжение заголовка: тесный отступ сверху, обычный — снизу; на телефоне кнопки переносятся.
  st.textContent =
    '.work-links27533{display:flex;flex-wrap:wrap;gap:.3rem;margin:-.5rem 0 .7rem;min-width:0}' +
    '.work-links27533.in-card27533{margin:.9rem 0 0}' +
    '.work-links27533 button{margin:0;max-width:100%;padding:.3rem .65rem;font-size:.84rem;line-height:1.25}';
  document.head.appendChild(st);
})();
