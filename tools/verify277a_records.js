// Проверки сборки 277a «Опись и записи» (director277-data.js, director277.js). Без сервера:
//   node tools/verify277a_records.js        BASE=1 — без файлов 277 (видно, что проверки ловят старое поведение)
//   LIVES=3 AGE=70 — жизни стенда для лимита 12 (по умолчанию 3 до 70); SKIP_BENCH=1 — без стенда.
// 1. Приглашение: записи о самом приглашении нет (оно в «Ожидают ответа»); сходили — запись; отказ близкому — запись,
//    отказ дальнему знакомому — без записи.
// 2. Рутина не пишется: привычки, «Год в цифрах», «своя жизнь» близких, отказ на резюме, «Новые возможности знакомства».
// 3. Зарисовки пишутся; один заголовок — не чаще раза в полгода; одна в месяц, не больше двух за три месяца и 8 за год.
// 4. «Новости близких» — запись без окна: ни кнопки «Ответить на новость», ни кнопок в окне новости и в «Маленьких
//    затеях».
// 5. «Итоги прожитого года» — текст: без «Поступления за месяцы» и столбика сумм, одно число (остаток), перемены года
//    словами (работа, питомец, партнёр).
// 6. Места, которые читают s.log[0] после записи: просьба о передержке и маленькое событие не помечают чужую запись;
//    веха (notice61) пишется всегда; болезнь из невидимой записи — по-прежнему причина в итоге жизни (fixes2758).
// 7. Смерть фонового знакомого — без записи и без −12 настроения; близкого — как раньше.
// 8. Старое сохранение (без 277) открывается, год идёт, итоги года — новым текстом.
// 9. Стенд: 3 жизни до 70 — записей событий в 90% лет не больше 12 (обычные, важные и ответы — всегда), зарисовок не
//    больше 8 в год, повторов заголовка больше 6 за десятилетие — нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const strip277 = html => html.replace(/<script src="(director277(-data)?|gate277b|thoughts2771(-data)?)\.js[^"]*"><\/script>/g, ''); /* 277b: шлюз без режиссёра не работает — убирается вместе с ним */

async function page(browser, { country = 'es', seed = 277, base = BASE, init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  if (init) await ctx.addInitScript(init.fn, init.arg);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && base) body = Buffer.from(strip277(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '18') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    window.__still = () => { s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
    // Очередь окон здесь очищается руками, поэтому отложенный ею год (yearDue) проводим сами, как resolvePending.
    window.__month = () => { s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); if (s.clock.yearDue) { s.pending = []; if ($('#modal').open) closeModal(); rollYear(); } window.__still(); };
    window.__friend = (bond = 70, role = 'Друг') => { const p = person(role, s.age, undefined, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.inner.trust = 60; p.inner.strain = 5; p.social17 = { circles: [], last: s.clock.ticks, ...(p.social17 || {}), meetings: 3 }; return p; };
    window.__titles = (n = 8) => s.log.slice(0, n).map(e => e.title);
  });
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–7: одна жизнь ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    await pg.evaluate(() => { s.age = 30; for (let i = 0; i < 3; i++) __month(); });

    // 1. Приглашение
    const inv = await pg.evaluate(() => {
      const host = __friend(70), far = __friend(20, 'Знакомый');
      const x = social49(); x.lastOffer = -100; x.invitations = [];
      const head = s.log[0], q = socialInvite49(host);
      const wrote = s.log[0] !== head && s.log[0].title === q?.title;
      const panel = decisionItems24().some(i => i.ref?.kind === 'social49' && i.ref.id === q?.id) || (typeof decisionItems24 === 'function' && social49().invitations.some(z => z.id === q?.id && z.status === 'offered'));
      socialRespond49(q.id, true);
      const t = s.clock.tasks.find(t => t.socialInvite49 === q.id);
      if (t) { t.state = 'active'; t.progress = t.duration; finishTask(t); }
      const went = s.log.slice(0, 6).find(e => e.title === q.title && /Удалось провести время вместе|^Вы и /.test(e.text)); /* 277m: итог прогулки — свой текст (meet277.js) */
      // отказ близкому
      s.clock.ticks += 12; x.lastOffer = -100; x.hosts = {};
      const h2 = s.log[0], q2 = socialInvite49(host), wrote2 = s.log[0] !== h2;
      socialRespond49(q2.id, false);
      const declined = s.log[0] !== h2 && s.log[0].title === 'Вы отказались · ' + host.name ? s.log[0] : null;
      // отказ дальнему знакомому
      s.clock.ticks += 12; x.lastOffer = -100; x.hosts = {};
      far.inner.trust = 60;
      const q3 = socialInvite49(far), h3 = s.log[0];
      if (q3) socialRespond49(q3.id, false);
      return { q: q?.title, wrote, panel, went: went?.text, wrote2, declined: declined && declined.title + ' — ' + declined.text, far: !!q3, farWrote: q3 ? s.log[0] !== h3 : null };
    });
    check(!inv.wrote && !inv.wrote2, 'приглашение: записи о самом приглашении в «Истории» нет', inv);
    check(inv.panel, 'приглашение: оно ждёт в «Ожидают ответа»', inv);
    check(!!inv.went, 'приглашение: сходили — запись об итоге (277m: «Вы и … гуляли…»)', inv);
    check(!!inv.declined && /отказались/.test(inv.declined), 'приглашение: отказ близкому другу — запись об итоге', inv);
    check(inv.far && inv.farWrote === false, 'приглашение: отказ дальнему знакомому — без записи', inv);

    // 2. Рутина
    const routine = await pg.evaluate(() => {
      const before = s.log.length, head = s.log[0], out = {};
      for (const [t, x, g] of [['Курение', 'Сигарета после ужина.', 'Привычки'], ['Год в цифрах', 'Доход: 1 €.', 'Бюджет'], ['Лука: своя жизнь', 'Собственный план: учится играть.', 'Жизнь близких'],
        ['Отказ на резюме', 'Бариста · отказ.', 'Работа'], ['Новые возможности знакомства', 'Кто-то рядом.', 'Знакомства'], ['Год без громкого заголовка', 'Работа.', 'Повседневность']]) {
        const h = s.log[0]; log(t, x, g, false); out[t] = s.log[0] !== h;
      }
      return { out, same: s.log[0] === head };
    });
    check(routine.same, 'рутина не пишется: привычки, «Год в цифрах», «своя жизнь», отказ на резюме, знакомства, «Год без громкого заголовка»', routine.out);

    // 3–4. Зарисовки и «Новости близких»
    const sk = await pg.evaluate(() => {
      const p = __friend(80); p.role = 'Друг';
      const cards = everydayNews59.filter(c => c[1] === momentTopic59(p) || c[1] === 'home');
      const res = [], d0 = s.clock.ticks;
      for (let i = 0; i < 24; i++) {
        s.clock.ticks = d0 + i;
        const card = cards[(i + Math.floor(i / 6)) % cards.length], h = s.log[0]; /* 275.75: одна и та же зарисовка — не больше трёх раз за жизнь (sketchLife): карточки по кругу со сдвигом */
        smallMoment59(p.id, card, 'news', true);
        const wrote = s.log[0] !== h;
        // вторая зарисовка в тот же месяц — нет
        const h2 = s.log[0]; smallMoment59(p.id, cards[(i + 3) % cards.length], 'news', true); const second = s.log[0] !== h2;
        res.push({ i, age: s.age, wrote, second, title: wrote ? s.log[0].title : '' });
      }
      s.clock.ticks = d0 + 24;
      const news = s.log.find(e => e.tag === 'Новости близких');
      const btn = news ? eventButtons23(news) : '';
      smallNewsMenu59(news?.moment59 || moments59().history.at(-1).id);
      const modalBtns = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim());
      closeModal(); littleThingsMenu59();
      const menu = document.querySelector('#modal').innerHTML;
      closeModal();
      return { res, btn: String(btn || ''), modalBtns, answer: /Ответить/.test(menu), anyNews: !!news };
    });
    const wrote = sk.res.filter(r => r.wrote);
    const titles = {}; let rep = 0;
    for (const r of wrote) { if (titles[r.title] != null && r.i - titles[r.title] < 6) rep++; titles[r.title] = r.i; }
    const per3 = wrote.some(r => wrote.filter(x => x.i <= r.i && x.i > r.i - 3).length > 2);
    check(wrote.length >= 4, 'зарисовки: «Новости близких» пишутся в «Историю» (у одного человека — раз в полгода)', wrote.length);
    check(!BASE ? (!sk.res.some(r => r.second) && !per3 && wrote.length <= 16) : false, 'зарисовки: одна в месяц, не больше двух за три месяца', sk.res.map(r => +r.wrote + '' + +r.second).join(' '));
    check(rep === 0, 'зарисовки: один заголовок — не чаще раза в полгода', wrote.map(r => r.i + ':' + r.title).join('; '));
    check(sk.anyNews && !/Ответить на новость/.test(sk.btn) && !sk.modalBtns.some(t => /Порадоваться|Расспросить/.test(t)) && !sk.answer, '«Новости близких»: без окна с кнопками «Порадоваться вместе / Расспросить подробнее»', sk);

    // 5. Итоги года
    const sum = await pg.evaluate(() => {
      __month();
      const p = person('Партнер', s.age, s.gender === 'f' ? 'm' : 'f', s.country); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = 'Партнер'; p.bond = 80;
      s.job = { title: 'Бухгалтер', employer: 'Контора', salary: c().wage, tenure: 0 };
      s.pets = s.pets || []; s.pets.push({ id: 'pet-277', name: 'Пончик', kind: 'cat', sex38: 'm', alive: true, months: 3, bond: 50 });
      s.cash = 12345; s.clock.month = s.birthMonth ?? 0; s.clock.yearDue = false; s.pending = [];
      rollYear();
      const e = s.log.find(e => e.title === 'Итоги прожитого года');
      return { text: e?.text || '', partner: p.name };
    });
    const nums = (sum.text.match(/\d[\d\s\u00a0\u202f]*/g) || []).filter(x => x.trim()).length;
    check(!/Поступления за месяцы|Обычные расходы|Разовые переводы|Ещё из этого года|«/.test(sum.text) && nums === 0, '«Итоги года»: не столбик сумм и не цитаты заголовков, деньги словами', sum.text);
    check(/Бухгалтер/.test(sum.text) && /Пончик/.test(sum.text) && sum.text.includes(sum.partner) && sum.text.split('. ').length <= 6, '«Итоги года»: перемены года словами — работа, питомец, партнёр; не больше 5–6 предложений', sum.text);

    // 6. Места, читающие s.log[0]
    const head = await pg.evaluate(() => {
      const out = {};
      const owner = __friend(70); owner.country = s.country;
      /* 275.75: о передержке просит только тот, у кого есть свой питомец */ estates58().pets.push({ id: 'rec277a', owner: owner.id, status: 'owned', pet: { id: 'npc277a', kind: 'cat', name: 'Мурка', sex38: 'f', alive: true, months: 30, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1 } });
      log('Обычная запись для проверки', 'Текст.', 'Тест', false);
      const top = s.log[0], q = typeof makeSittingOffer38 === 'function' ? makeSittingOffer38(owner) : null;
      out.sitting = { offered: !!q, marked: !!top.petOffer38, topSame: s.log[0] === top };
      const p = __friend(80); const card = everydayNews59[0]; s.clock.ticks += 1;
      smallMoment59(p.id, card, 'news', true); const t2 = s.log[0]; smallMoment59(p.id, everydayNews59[5], 'news', true);
      out.moment = { second: s.log[0] !== t2, foreign: s.log.slice(1, 4).some(e => e.moment59 && e.tag !== 'Новости близких' && e.tag !== 'Маленькое событие') };
      const n = notice61('milestone166', 'Проверка вехи', 'Текст вехи.', {});
      out.notice = s.log[0].title === 'Проверка вехи' && s.log[0].decision24?.id === n.id;
      log('Самочувствие мешает планам', 'Грипп. Пришлось лечь.', 'Здоровье', true);
      s.illness = null;
      out.illness = typeof recentIllness2758 === 'function' ? recentIllness2758() : 'нет функции';
      out.illnessInLog = s.log.slice(0, 3).some(e => e.title === 'Самочувствие мешает планам');
      out.stories = typeof suppressed277 === 'number';
      return out;
    });
    check(head.sitting.offered && !head.sitting.marked, 's.log[0]: просьба о передержке не помечает чужую запись', head.sitting);
    check(!head.moment.second && !head.moment.foreign, 's.log[0]: маленькое событие сверх лимита не помечает чужую запись', head.moment);
    check(head.notice, 's.log[0]: веха (notice61) пишется всегда и связана с решением', head.notice);
    check(!head.illnessInLog && head.illness === 'Грипп', 's.log[0]: невидимая запись о болезни остаётся следом для причины в итоге жизни', head);
    const storiesSrc = fs.readFileSync(path.join(ROOT, 'stories.js'), 'utf8');
    check(storiesSrc.includes('suppressed277') && head.stories, 's.log[0]: сюжеты (stories.js) не учащаются от записей, которые режиссёр не пустил', head.stories);

    // 7. Смерть фонового знакомого
    const death = await pg.evaluate(() => {
      const run = (bond, role) => {
        const p = person(role, 60, undefined, s.country); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond;
        const base = window.parentAnnualOutcome143; window.parentAnnualOutcome143 = x => x === p ? '' : null;
        s.mood = 60; const h = s.log[0]; s.pending = [];
        try { s.clock.month = s.birthMonth ?? 0; s.clock.yearDue = false; rollYear(); } finally { if (base) window.parentAnnualOutcome143 = base; else delete window.parentAnnualOutcome143; }
        const e = s.log.slice(0, 12).find(e => e.title.endsWith(p.name));
        return { dead: !p.alive, record: e ? { title: e.title, major: e.major } : null, mood: s.mood };
      };
      return { far: run(10, 'Знакомый'), close: run(75, 'Друг') };
    });
    check(death.far.dead && !death.far.record && death.close.dead && death.close.record?.major, 'смерть фонового знакомого — без записи; близкого — крупная запись', death);
    check(death.close.mood <= death.far.mood - 10, 'смерть фонового знакомого — без −12 настроения', death);
    check(!errors.length, 'одна жизнь: без ошибок страницы', errors.slice(0, 5));
    await ctx.close();
  }

  // ---------- 8. Старое сохранение ----------
  {
    const A = await page(browser, { base: true, seed: 11 });
    await born(A.pg, 'ru', '18');
    const snap = await A.pg.evaluate(() => { for (let i = 0; i < 30; i++) __month(); save(); if (typeof flushSave264 === 'function') flushSave264(); const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return { o, name: s.name, ticks: s.clock.ticks, id: s.saveId }; });
    await A.ctx.close();
    const B = await page(browser, { seed: 12, init: { fn: o => { if (sessionStorage.getItem('__seed277')) return; localStorage.clear(); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); sessionStorage.setItem('__seed277', '1'); }, arg: snap.o } });
    let loaded = await B.pg.evaluate(() => typeof s !== 'undefined' && !!s?.clock);
    if (!loaded) { await B.pg.evaluate(id => { try { loadCharacter(id); } catch (e) {} }, snap.id); loaded = await B.pg.evaluate(() => typeof s !== 'undefined' && !!s?.clock); }
    let r = { loaded };
    if (loaded) {
      await helpers(B.pg);
      r = await B.pg.evaluate(() => { const t = s.clock.ticks, name = s.name; for (let i = 0; i < 14; i++) __month(); const e = s.log.find(e => e.title === 'Итоги прожитого года'); return { loaded: true, name, t, ticks: s.clock.ticks, text: e?.text || '', dir: !!s.director277, err: window.__err277 || null, age: s.age, all: s.log.filter(e => e.title === 'Итоги прожитого года').slice(0, 4).map(e => e.age + ':' + e.text.slice(0, 40)) }; });
    }
    check(r.loaded && r.name === snap.name && r.ticks >= snap.ticks + 14, 'старое сохранение (без 277) открывается, время идёт', { r, snap: { name: snap.name, ticks: snap.ticks } });
    check(BASE || (r.dir && r.text && !/Поступления за месяцы/.test(r.text)), 'старое сохранение: итоги года — новым текстом', r);
    check(!B.errors.length, 'старое сохранение: без ошибок страницы', B.errors.slice(0, 5));
    await B.ctx.close();
  }
  await browser.close();

  // ---------- 9. Стенд: три жизни до 70 ----------
  if (process.env.SKIP_BENCH !== '1') {
    process.env.PAR = process.env.PAR || '2';
    const bench = require('./event_bench.js');
    const { chromium: ch } = require('playwright');
    const b2 = await ch.launch({ args: ['--disable-dev-shm-usage'] });
    const n = +(process.env.LIVES || 3), L = [], todo = Array.from({ length: n }, (_, i) => i);
    await Promise.all([0, 1].map(async () => { while (todo.length) L.push(await bench.life(b2, todo.shift())); }));
    await b2.close();
    const R = bench.report(L);
    console.log(R.text.split('\n').slice(0, 7).map(l => '     ' + l).join('\n'));
    let hardOver = 0, skOver = 0, years = 0;
    for (const r of L) {
      const Y = {};
      /* 277b: итог вашего действия (own) пишется всегда (правило 277a: сверх 12 — только обязательные и ваши итоги) — его здесь не считаем */
      for (const [age, k, , cls, , , , own] of r.tl || []) if (k === 'L' && age >= 18) { const y = Y[age] ??= { soft: 0, sk: 0 }; if (['answer', 'important', 'ordinary'].includes(cls) && !own) y.soft++; if (cls === 'sketch') y.sk++; }
      for (const y of Object.values(Y)) { years++; if (y.soft > 12) hardOver++; if (y.sk > 8) skOver++; }
    }
    check(R.adult.ev.length && R.adult.ev.reduce((a, b) => a + b, 0) / R.adult.ev.length <= 12 && R.adult.over12 / R.adult.years <= .1, 'стенд: записей событий в среднем ≤ 12, в 90% лет ≤ 12', R.text.split('\n')[1]);
    check(!hardOver, 'стенд: обычных, важных и ответов (кроме итогов ваших действий) — не больше 12 ни в одном году', hardOver + ' из ' + years);
    check(!skOver, 'стенд: зарисовок — не больше 8 ни в одном году', R.text.split('\n')[2]);
    check(R.over6 === 0, 'стенд: ни один заголовок не чаще 6 раз за десятилетие (кроме сводок)', R.text.split('\n').find(l => /^Заголовок чаще 6/.test(l)) /* 275.75: строка про заголовки, а не седьмая по счёту */);
    check(!L.some(r => r.fatal || (r.errors || []).length), 'стенд: без ошибок страницы', L.flatMap(r => r.errors || []).slice(0, 3));
    const sums = L.flatMap(r => (r.summaries || []).map((e, i, a) => ({ t: e.text, same: i > 0 && a[i - 1].text === e.text })));
    /* 275.67: строка налога 266 («Налог N% с дохода (…): сумма.») дописывается к итогам с суммой намеренно — её проверяют verify.js, 27512, 27515 */
    const badSum = sums.filter(x => /Ещё из этого года|Из этого года запомнится|Поступления за месяцы|\d{2}[\s\u00a0\u202f]?\d{3}/.test(x.t.replace(/ Налог \d+% с дохода \([^)]*\)[^:]*: [^.]*\./g, '')));
    check(sums.length > 100 && !badSum.length, 'стенд: «Итоги года» без цитат заголовков и сумм до рубля', badSum.slice(0, 3).map(x => x.t));
    check(!sums.some(x => x.same), 'стенд: «Итоги года» не повторяются слово в слово два года подряд', sums.filter(x => x.same).slice(0, 3).map(x => x.t));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
