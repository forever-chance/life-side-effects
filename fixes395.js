// 395 «Чистка мёртвых окон». Окна очереди, которые игра больше не создаёт, но которые могли остаться
// в старом сохранении: при открытии жизни (шаг open27569 — и при открытии страницы, и через «Персонажи»)
// они тихо снимаются из очереди s.pending и из отложенных шлюза 277b (g.held). Только после этого шага
// у вида можно убрать обработчик.
//   conflict    — «Мы вообще видимся?» (game.js): ставился только без annualLife (chapter.js), то есть никогда;
//                 с 275.86 разговор о том, что отдалились, — своё окно quarrel27586. Обработчик и строка
//                 pendingClass277 убраны в 395.
//   petPair2772 — сцена «Собака или кошка?» (277.2): с 275.46 её никто не ставит, окно отдаёт null
//                 (fixes27546.js — остаётся: его проверяет verify27546). Строка pendingClass277 убрана в 395.
// Новый мёртвый вид: сначала сюда, потом — обработчик и строки таблиц.
const dead395 = ['conflict', 'petPair2772'];
function deadQ395(q) { return !!(q && typeof q === 'object' && dead395.includes(q.type)); }
function clean395() {
  if (typeof s === 'undefined' || !s) return 0;
  let n = 0;
  if (Array.isArray(s.pending)) {
    const k = s.pending.filter(q => !deadQ395(q));
    n += s.pending.length - k.length;
    if (k.length !== s.pending.length) s.pending = k;
  }
  const g = s.director277 && s.director277.g;
  if (g && Array.isArray(g.held)) {
    const k = g.held.filter(x => !deadQ395(x && x.q));
    n += g.held.length - k.length;
    if (k.length !== g.held.length) g.held = k;
  }
  if (n && typeof navigator !== 'undefined' && navigator.webdriver) window.__dead395 = (window.__dead395 || 0) + n;
  return n;
}
try {
  if (typeof open27569 !== 'undefined' && Array.isArray(open27569)) {
    const i = open27569.findIndex(x => x[0] === 'bootstrap61.js');
    open27569.splice(i < 0 ? open27569.length : i, 0, ['fixes395.js', () => clean395()]);
  }
} catch (e) { console.error(e); }
// Режим 'ls': активную жизнь saves.js открыл раньше этого файла.
try { if (typeof s !== 'undefined' && s && s.clock) clean395(); } catch (e) { console.error(e); }
