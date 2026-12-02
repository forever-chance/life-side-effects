'use strict';
/* 275.42: «Характер героя под катом». В профиле героя (вкладка «Персонаж») блок, который traits2772.js дописывает
   к profile05, был голым списком с маркерами и жирными «Ценности: …». Теперь это свёрнутый раздел «Характер и
   предпочтения» в стиле соседних («Родители», «Братья и сёстры»: <details>/<summary>), а внутри — строки в том же
   виде, что «Образование» и «Профессия» выше: подпись серым мелким сверху, значение обычным под ней, тонкая
   линия между строками (тот же dl.biography). Сначала черты («Перфекционистка» — что она меняет), затем ценности и
   предпочтения. Тексты не менялись: черта — traitCard2772 (в режиме «Только подписи» — offCard), ценности —
   valuesText2772, предпочтения — строки prefsHTML2772 (prefs2772.js), разбираются из его же вывода. Чипы и цитата
   выше не тронуты: раздел стоит под ними, перед «Отношения». Раскрыт ли раздел — помнит браузер (localStorage,
   как «Подробнее» в окнах), в сохранение не пишется. Показ по возрасту героя: до 6 лет — только черты, 6–15 — черты, «Животные», «Климат», с 16 — всё. */
const heroOpenKey27542 = 'life27542-open';

function heroOpen27542() { try { return localStorage.getItem(heroOpenKey27542) === '1'; } catch (e) { return false; } }
function heroRemember27542(open) { try { localStorage.setItem(heroOpenKey27542, open ? '1' : '0'); } catch (e) { } }
function cap27542(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }

// Строки раздела: [подпись, значение] — готовая разметка (текст экранирован).
function heroRows27542() {
  const rows = [], ids = s.character43?.ids || [], on = typeof traitsOn2772 === 'function' ? traitsOn2772() : true;
  const labels = typeof characterLabels43 === 'function' ? characterLabels43(s) : [];
  ids.forEach((id, i) => {
    const name = characterCatalog43.find(r => r.id === id)?.name || '';
    const text = on ? (traitCard2772[id] || '') : traitLines2772.offCard;
    rows.push([esc(labels[i] || name), esc(text)]);
  });
  // Только показ, данные не трогаем: до 6 лет — одни черты; 6–15 — ещё «Животные» и «Климат»; с 16 — всё.
  const age = +s.age || 0;
  const vals = age >= 16 && typeof valuesText2772 === 'function' ? valuesText2772(s) : '';
  if (vals) rows.push([esc(traitLines2772.values), esc(cap27542(vals))]);
  // Предпочтения — те же строки, что отдаёт prefsHTML2772 («<p><b>Животные</b>: …</p>», текст уже экранирован).
  const prefs = age >= 6 && typeof prefsHTML2772 === 'function' ? prefsHTML2772(s) : '';
  const kidOk = [prefLine2772.pets, prefLine2772.climate];
  const re = /<p><b>([\s\S]*?)<\/b>: ([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(prefs))) if (age >= 16 || kidOk.includes(m[1])) rows.push([m[1], cap27542(m[2])]);
  return rows;
}

heroTraitsHTML2772 = function () {
  const rows = heroRows27542();
  if (!rows.length) return '';
  const dl = rows.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('');
  return '<div class="traits2772 traits27542"><details class="traits27542-box"' + (heroOpen27542() ? ' open' : '') + '><summary>'
    + 'Характер и предпочтения</summary><dl class="biography traits-rows27542">' + dl + '</dl></details></div>';
};

(function style27542() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('fixes27542-style')) {
    const st = document.createElement('style'); st.id = 'fixes27542-style';
    st.textContent = '.traits27542{margin:0 0 6px}.traits27542 details{border-bottom:1px solid var(--line);padding:10px 0}.traits27542 summary{cursor:pointer;font-size:13px;font-weight:600;line-height:1.6}'
      + '.traits27542 .traits-rows27542{margin:8px 0 0}.traits27542 .traits-rows27542>div:last-child{border-bottom:0}.traits27542 dt,.traits27542 dd{overflow-wrap:anywhere}';
    (document.head || document.documentElement).appendChild(st);
  }
  // toggle не всплывает — ловим на перехвате; состояние — только в браузере, в сохранение не пишется.
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (d && d.classList && d.classList.contains('traits27542-box')) heroRemember27542(d.open);
  }, true);
})();
