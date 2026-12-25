// 275.67: общая заготовка детерминизма для браузерных тестов.
// Зерно жизни (visualSeed33, h2752) берётся из Date.now, а до «Родиться» часы игры (pulse раз в 250 мс), таймеры отрисовки
// и обработчики тратят и время, и случайные числа — сколько раз, зависит от нагрузки машины. Отсюда «мигающие» тесты:
// под параллельным прогоном жизнь выходила другой. Между шагами теста (await) часы, если их оставили идущими, сами
// проводили месяцы.
//   const det = require('./det27567.js');
//   await det.install(ctx);                // ПОСЛЕ своих addInitScript, перед newPage: таймеры и кадры — свой поток
//                                          // случайных чисел, счётчики Date.now и performance.now; { seed } — ещё и
//                                          // Math.random по зерну (без него Math.random теста не трогается)
//   await det.beforeBirth(pg);             // прямо перед «Родиться» (start()): счётчики — заново ({ seed } — и Math.random)
//   ... start() / клик «Родиться» ...
//   await det.afterBirth(pg);              // часы игры сами не тикают: pulse — пустой, время стоит
// В браузерном коде теста то же: __now0(v) — Date.now заново, __detBirth(seed?) и __detAfter().
'use strict';
const T0 = 1764000000000;
async function install(ctx, { seed = null } = {}) {
  await ctx.addInitScript(([seed, T0]) => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    window.__detGen = gen;
    if (seed != null) Math.random = gen(seed);
    // Таймеры и кадры берут случайные числа из своего потока: основной поток не зависит от того, сколько раз они сработали.
    const side = gen((seed ?? 27567) ^ 0x5bd1e995);
    // 507–508 по проверке: между beforeBirth и afterBirth (отдельные вызовы теста) таймеры — прежде всего часы игры
    // setInterval(()=>pulse(Date.now()),250) — брали Date.now и сдвигали счётчик: под нагрузкой зерно жизни выходило
    // другим, и сверки «побайтово как без файлов» мигали (verify478 раздел 5). Пока frz, таймеры и кадры видят Date.now
    // и performance.now, но не двигают их (микрозадачи — продолжение того же вызова, от нагрузки не зависят: как были).
    let frz = false;
    const wrap = (f, timer) => typeof f !== 'function' ? f : function (...args) {
      const r = Math.random; Math.random = side;
      const fz = frz && timer, dn = Date.now, pn = performance.now;
      if (fz) { Date.now = () => d; performance.now = () => p; }
      try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; if (fz) { Date.now = dn; performance.now = pn; } }
    };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function' && !o.det27567) { window[k] = function (f, ...rest) { return o.call(window, wrap(f, k !== 'queueMicrotask'), ...rest); }; window[k].det27567 = 1; } }
    let d = T0; Date.now = () => d++;
    let p = 0; performance.now = () => (p += .25);
    window.__now0 = (v = T0) => { d = v; p = 0; };
    window.__detBirth = (sd = null, v = T0) => { d = v; p = 0; frz = true; if (sd != null) Math.random = gen(sd); };
    window.__detAfter = () => { frz = false; try { window.pulse = function () {}; } catch (e) {} try { if (s && s.clock) s.clock.running = false; } catch (e) {} };
  }, [seed, T0]);
}
async function beforeBirth(pg, { seed = null, at = T0 } = {}) { await pg.evaluate(([sd, v]) => window.__detBirth && window.__detBirth(sd, v), [seed, at]); }
async function afterBirth(pg) { await pg.evaluate(() => window.__detAfter && window.__detAfter()); }
module.exports = { install, beforeBirth, afterBirth, T0 };
