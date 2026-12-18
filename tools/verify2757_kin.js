// Проверки сборки 275.7 (fixes2757.js): «кто это» одним помощником по древу 274 и просьбы родни о помощи в быту.
//   node tools/verify2757_kin.js          — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes2757.js: видно, что ловят проверки.
// Что проверяется:
//  1. Подпись родства: двоюродные (сестра, муж двоюродной сестры), свёкор и свекровь / тесть и тёща (по полу супруга),
//     муж тёти, племянница, прабабушка — одинаково в карточке человека, списке «Люди», древе (для тех, кто не из
//     прежней жизни), «Ожидают ответа» и записях «Истории»; хранимые роли p.role не меняются.
//  2. Склонение подписей (kinGenitive2757) и roleGenitive268 для «Родственника» и «Партнёра близкого».
//  3. Три вида просьбы о помощи в быту: родня рядом — «Помогать самому», «Нанять помощника» и «Договориться…»; родня в
//     другом городе или стране — без «Помогать самому» (не серой, а совсем нет), с «Нанять помощника» и «Договориться»;
//     друг или знакомый — сообщение в «Истории», без пункта «Ожидают ответа» и без кнопок ухода. Старая просьба друга
//     из сохранения до 275.7 в «Ожидают ответа» не показывается.
//  4. Часы ухода в неделе 276 — только при уходе «сам» (помощник за ваш счёт и договорённость с родным часов не берут);
//     «сам» для родни в другом городе не ставится.
//  5. 24 месяца без NaN и ошибок на странице; хранимые роли не изменились.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes2757\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const errors = [];

async function page(browser, seed = 2757) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(seed => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', '18'); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    window.__lab = p => typeof kinLabel2757 === 'function' ? kinLabel2757(p) : (kinLabel274(p) || roleWord2731(p));
    window.__btns = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => {
      const own = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('') || b.textContent;
      return { label: (b.classList.contains('fix273') ? (b.querySelector('small')?.textContent || '') : own).replace(/\s+/g, ' ').trim(), off: !!b.disabled };
    });
    // Семья: мама, папа, бабушка (мамина мама) и её мама, тётя с мужем, двоюродная сестра с мужем, сестра и её дочь, супруг
    // игрока с родителями, друг. Роли — как в игре (у двоюродной «Родственник», у мужа тёти «Партнёр близкого»).
    window.__family = spouseGender => {
      const mk = (role, age, g, extra = {}) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); Object.assign(p, extra); p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.privateCash = 20000; p.professionalYears = 5; p.want = Object.keys(personalWants)[0]; s.people.push(p); return p; };
      s.people.length = 0;
      const mother = mk('Мать', 64, 'f'), father = mk('Отец', 66, 'm'), gran = mk('Бабушка', 88, 'f'), ggran = mk('Родственник', 100, 'f'), aunt = mk('Тетя', 60, 'f'),
        auntH = mk('Партнёр близкого', 62, 'm'), cous = mk('Родственник', 35, 'f'), sis = mk('Сестра', 38, 'f'), niece = mk('Племянница', 12, 'f'), cousH = mk('Партнёр близкого', 37, 'm'),
        spouse = mk('Партнер', 38, spouseGender, { married: true, partnerSince: 2020, cohabit: true, sceneFlags: {}, sharedPlace: 'Дома' }),
        mil = mk('Родственник', 68, 'f'), fil = mk('Родственник', 70, 'm'), friend = mk('Друг', 70, 'f', { bond: 70 }), acq = mk('Знакомый', 71, 'm', { bond: 70 });
      familyState27();
      for (const p of s.people) if (!p.bio27 && p !== friend && p !== acq) p.bio27 = { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 };
      for (const p of s.people) if (p.bio27) { p.bio27.parents = []; p.bio27.children = []; }
      const link = (c, ps) => { c.bio27.parents = ps.map(x => x.id); for (const x of ps) if (!x.bio27.children.includes(c.id)) x.bio27.children.push(c.id); };
      link(mother, [gran]); link(gran, [ggran]); link(aunt, [gran]); link(cous, [aunt, auntH]); link(sis, [mother, father]); link(niece, [sis]); link(spouse, [mil, fil]);
      s.family27.unions = [{ id: 'u1', a: aunt.id, b: auntH.id, status: 'together', married270: true, since: 0 }, { id: 'u2', a: cous.id, b: cousH.id, status: 'together', married270: true, since: 0 }];
      enrichLife();
      window.__fam = { mother, father, gran, ggran, aunt, auntH, cous, sis, niece, cousH, spouse, mil, fil, friend, acq };
      window.__roles0 = Object.fromEntries(Object.entries(window.__fam).map(([k, p]) => [k, p.role]));
    };
  }, seed);
  return pg;
}

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 1. Подписи ----------
    for (const sg of ['m', 'f']) {
      const pg = await page(browser, sg === 'm' ? 2757 : 27571);
      await pg.evaluate(sg => __family(sg), sg);
      const want = sg === 'm'
        ? { cous: 'Двоюродная сестра', cousH: 'Муж двоюродной сестры', auntH: 'Муж тёти', aunt: 'Тётя', niece: 'Племянница', ggran: 'Прабабушка', mil: 'Свекровь', fil: 'Свёкор', sis: 'Сестра', gran: 'Бабушка' }
        : { cous: 'Двоюродная сестра', cousH: 'Муж двоюродной сестры', auntH: 'Муж тёти', aunt: 'Тётя', niece: 'Племянница', ggran: 'Прабабушка', mil: 'Тёща', fil: 'Тесть', sis: 'Сестра', gran: 'Бабушка' };
      const got = await pg.evaluate(() => {
        const out = {}, F = __fam;
        for (const [k, p] of Object.entries(F)) {
          if (!['cous', 'cousH', 'auntH', 'aunt', 'niece', 'ggran', 'mil', 'fil', 'sis', 'gran'].includes(k)) continue;
          // карточка
          personDetail(p.id);
          const m = $('#modal'), sub = (m.textContent.match(/Близкие[\s\S]*?(?= · \d)/) || [''])[0];
          const card = sub.replace(/^Близкие/, '').replace(/^.*?[а-яё]{2,}\s[А-ЯЁ][а-яё]+(?=[А-ЯЁ])/, '');
          const html = m.innerHTML;
          closeModal();
          out[k] = { label: __lab(p), cardHas: m.textContent.includes(__lab(p) + ' · '), html: html.length };
        }
        // список «Люди»
        s.showAllPeople = true; tab = 'people'; render();
        const cards = [...document.querySelectorAll('.person-card')];
        for (const [k, p] of Object.entries(F)) {
          const c = cards.find(c => c.getAttribute('data-npc-id') === p.id);
          out[k] && (out[k].list = c ? c.querySelector('.eyebrow').textContent : null);
        }
        // древо (подпись под именем, без прежней жизни)
        const tree = treeView90();
        for (const [k, p] of Object.entries(F)) {
          if (!out[k]) continue;
          const i = tree.indexOf('data-person="' + p.id + '"');
          const m = i >= 0 ? tree.slice(i, i + 900).match(/<small>([^<]*)<\/small>/) : null;
          out[k].tree = m ? m[1] : null;
        }
        return out;
      });
      for (const [k, w] of Object.entries(want)) {
        const g = got[k];
        const treeOk = g.tree === null || g.tree === w || (w === 'Тётя' && g.tree === 'Тетя');
        check(g.label === w && g.cardHas && g.list && g.list.startsWith(w + ' · ') && treeOk, `подпись «${w}» (${sg === 'm' ? 'супруг' : 'супруга'}, ${k}): один и тот же текст в карточке, списке и древе`, JSON.stringify(g));
      }
      // «Ожидают ответа» и «Истории»: просьба о помощи у разных людей называет их одной подписью.
      const asks = await pg.evaluate(() => {
        const F = __fam, ids = ['gran', 'ggran', 'aunt', 'auntH', 'fil', 'mil'];
        for (const k of ids) { F[k].age = Math.max(F[k].age, 82); F[k].bio27.health = 50; }
        const labels = Object.fromEntries(ids.map(k => [k, __lab(F[k])]));
        const seen = {};
        for (let i = 0; i < 5; i++) {
          __months(1);
          for (const it of decisionItems24().filter(i => i.ref.kind === 'elder58')) { const p = living(it.q.person), k = ids.find(k => F[k].id === p.id); if (k) seen[k] = { note: it.note, title: it.title }; }
        }
        const logs = {};
        for (const k of ids) { const e = s.log.find(e => e.title === F[k].name + ': нужна помощь в быту'); if (e) logs[k] = e.text; }
        return { labels, seen, logs };
      });
      const ks = Object.keys(asks.seen);
      check(ks.length >= 4, 'просьбы о помощи пришли минимум четырём пожилым родным', ks.join(','));
      check(ks.every(k => asks.seen[k].note.startsWith(asks.labels[k] + ' · ')), '«Ожидают ответа»: под просьбой та же подпись, что в карточке', JSON.stringify(ks.map(k => [asks.labels[k], asks.seen[k].note])));
      check(Object.keys(asks.logs).length >= 4 && Object.keys(asks.logs).every(k => asks.logs[k].startsWith(asks.labels[k] + '. ')), '«История»: запись о просьбе начинается с той же подписи', JSON.stringify(asks.logs));
      // запись об утрате
      const lost = await pg.evaluate(() => {
        const F = __fam, out = {};
        for (const k of ['cous', 'auntH', 'ggran']) {
          const p = F[k], label = __lab(p);
          p.alive = false;
          log('Умер' + (p.gender === 'f' ? 'ла' : '') + ' ' + p.name, `${p.role}, ${years(p.age)}. Причина смерти: возраст.`, 'Утрата', true);
          out[k] = [label, s.log[0].text];
          p.alive = true;
        }
        return out;
      });
      check(Object.values(lost).every(([l, t]) => t.startsWith(l + ', ')), '«История»: запись об утрате называет человека той же подписью', JSON.stringify(lost));
      const same = await pg.evaluate(() => Object.entries(__fam).every(([k, p]) => p.role === __roles0[k]));
      check(same, 'хранимые роли p.role не изменились', '');
      await pg.context().close();
    }

    // ---------- 2. Склонение ----------
    {
      const pg = await page(browser);
      await pg.evaluate(() => __family('m'));
      const gen = await pg.evaluate(() => {
        const t = {};
        for (const w of ['Двоюродная сестра', 'Сестра по маме', 'Жена брата', 'Бывший муж сестры', 'Родня жены', 'Прапрабабушка', 'Свёкор', 'Тёща', 'Племянница', 'Дальний родственник', 'Мачеха', 'Двоюродный дядя', 'Дочь', 'Тётя'])t[w] = (typeof kinGenitive2757==='function'?kinGenitive2757(w):'');
        t.roleCousH = roleGenitive268(__fam.cousH); t.roleAuntH = roleGenitive268(__fam.auntH); t.roleCous = roleGenitive268(__fam.cous); t.roleMother = roleGenitive268(__fam.mother);
        return t;
      });
      const exp = { 'Двоюродная сестра': 'двоюродной сестры', 'Сестра по маме': 'сестры по маме', 'Жена брата': 'жены брата', 'Бывший муж сестры': 'бывшего мужа сестры', 'Родня жены': 'родни жены', 'Прапрабабушка': 'прапрабабушки', 'Свёкор': 'свёкра', 'Тёща': 'тёщи', 'Племянница': 'племянницы', 'Дальний родственник': 'дальнего родственника', 'Мачеха': 'мачехи', 'Двоюродный дядя': 'двоюродного дяди', 'Дочь': 'дочери', 'Тётя': 'тёти',
        roleCousH: 'мужа двоюродной сестры', roleAuntH: 'мужа тёти', roleCous: 'двоюродной сестры' };
      check(Object.entries(exp).every(([k, v]) => gen[k] === v), 'склонение подписей и roleGenitive268 для «Родственника» / «Партнёра близкого»', JSON.stringify(Object.entries(exp).filter(([k, v]) => gen[k] !== v).map(([k, v]) => [k, gen[k], v])));
      check(gen.roleMother === 'мамы', 'roleGenitive268 для «Мать» прежний');
      const menu = await pg.evaluate(() => {
        const F = __fam; for (const k of ['aunt', 'auntH', 'cous']) F[k].age = Math.max(F[k].age, 70);
        generationsMenu58(); const l = __btns().map(b => b.label); closeModal();
        // 150 человек: список «Люди» рисуется быстро (граф семьи считается один раз)
        for (let i = 0; i < 140; i++) { const p = person('Родственник', 30 + i % 40, i % 2 ? 'f' : 'm', s.country); p.city18 = residenceCity(); p.inner = { trust: 50, affection: 50, strain: 5, desire: 50 }; p.bio27 = { parents: [i % 3 ? __fam.aunt.id : __fam.gran.id], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: 0, born: 0, health: 90 }; s.people.push(p); }
        s.showAllPeople = true; tab = 'people';
        const t0 = performance.now(); render(); const ms = performance.now() - t0;
        return { l, ms: Math.round(ms), cards: document.querySelectorAll('.person-card').length };
      });
      check(menu.l.some(x => / · Муж тёти$/.test(x)) && menu.l.some(x => / · Двоюродная сестра$/.test(x)), '«Семья и поколения»: подписи «Имя · Муж тёти», «Имя · Двоюродная сестра»', JSON.stringify(menu.l.slice(0, 12)));
      check(menu.cards > 140 && menu.ms < 1500, 'список из 150 человек рисуется быстро: ' + menu.ms + ' мс, карточек ' + menu.cards, menu.ms);
      await pg.context().close();
    }

    // ---------- 3–5. Просьбы о помощи в быту ----------
    {
      const pg = await page(browser, 27572);
      await pg.evaluate(() => __family('m'));
      const r = await pg.evaluate(() => {
        const F = __fam, out = { item: {}, menu: {}, log: {}, hours: {} };
        // gran — рядом, aunt — другая страна, friend/acq — не родня
        for (const k of ['gran', 'aunt', 'friend', 'acq']) { F[k].age = k === 'gran' ? 84 : 88; if (F[k].bio27) F[k].bio27.health = 50; }
        F.aunt.country = 'us'; F.aunt.city18 = 'Нью-Йорк';
        F.friend.age = 90; F.acq.age = 90;
        // старая просьба друга «до 275.7»: активной не показывается
        const z = generations58();
        const old = { id: 'old-elder-friend', person: F.friend.id, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 6, title: F.friend.name + ': нужна помощь в быту' };
        z.requests.push(old);
        out.oldVisible = decisionItems24().some(i => i.ref.id === old.id);
        old.status = 'answered';
        /* 364: просьба приходит в случайный месяц (зерно теста не закрепляет имена и Date.now) — ждём до 12 месяцев, пока у друга и знакомого не появится сообщение (было ровно 6 — тест иногда падал без ошибки игры) */
        const seen = k => s.log.some(e => e.title.startsWith(F[k].name + ':') && /помощь в быту|трудно по хозяйству/.test(e.title));
        for (let i = 0; i < 12; i++) {
          __months(1);
          for (const it of decisionItems24().filter(i => i.ref.kind === 'elder58')) { const k = ['gran', 'aunt', 'friend', 'acq'].find(k => F[k].id === it.q.person); if (k) out.item[k] = it.note; }
          if (i >= 5 && ['gran', 'aunt', 'friend', 'acq'].every(seen)) break;
        }
        for (const k of ['gran', 'aunt', 'friend', 'acq']) {
          const e = s.log.find(e => e.title.startsWith(F[k].name + ':') && /помощь в быту|трудно по хозяйству/.test(e.title));
          out.log[k] = e ? [e.title, e.text] : null;
          elderMenu58(F[k].id); out.menu[k] = __btns().map(b => b.label + (b.off ? ' [off]' : '')); closeModal();
        }
        out.requestsOfNotKin = z.requests.filter(q => ['friend', 'acq'].some(k => F[k].id === q.person) && q.id !== old.id).length;
        // часы: «сам» — только у gran (рядом); у aunt «сам» не ставится
        const week = () => schedule23().elder58 || 0;
        const force = fn => typeof forceRun276 === 'function' ? forceRun276(fn) : fn();
        const a = updateAging58(F.gran), need = a.need;
        out.need = need;
        out.hours.start = week();
        setElderCare58(F.gran.id, 'servicePlayer'); out.hours.servicePlayer = [a.care?.mode, week()];
        setElderCare58(F.gran.id, 'none');
        let ok = false;
        /* 275.75: согласие — по зерну (h2752 и месяц): повтор в тот же месяц даёт тот же ответ — пробуем в разные месяцы */
        const t0 = s.clock.ticks;
        for (let i = 0; i < 12 && !ok; i++) { generations58().retry = {}; s.clock.ticks = t0 + i; ok = setElderCare58(F.gran.id, 'relative', elderHelpers58(F.gran)[0]?.id); }
        s.clock.ticks = t0;
        out.hours.relative = [ok, a.care?.mode, week()];
        setElderCare58(F.gran.id, 'none');
        if ($('#modal').open) closeModal();
        let self = setElderCare58(F.gran.id, 'self');
        if (!self) { if ($('#modal').open) closeModal(); self = force(() => setElderCare58(F.gran.id, 'self')); }
        out.hours.self = [self, a.care?.mode, a.care?.status, week(), need];
        const ac = updateAging58(F.aunt);
        out.hours.auntSelf = [setElderCare58(F.aunt.id, 'self'), ac.care?.mode || null];
        if ($('#modal').open) closeModal();
        setElderCare58(F.gran.id, 'none');
        return out;
      });
      check(!r.oldVisible, 'старая просьба друга из сохранения до 275.7 не показывается в «Ожидают ответа»');
      check(/Помочь, оплатить или договориться$/.test(r.item.gran || ''), 'родня рядом: в «Ожидают ответа» — помочь, оплатить или договориться', r.item.gran || '');
      check(/Оплатить или договориться с кем-то рядом$/.test(r.item.aunt || '') && !/Помочь/.test(r.item.aunt || ''), 'родня в другой стране: в «Ожидают ответа» — оплатить или договориться', r.item.aunt || '');
      check(!r.item.friend && !r.item.acq, 'друг и знакомый: пункта «Ожидают ответа» нет', JSON.stringify([r.item.friend, r.item.acq]));
      check(r.log.gran && /помогать сам(ому|ой), оплатить помощника или договориться/.test(r.log.gran[1]), 'родня рядом: в «Истории» три способа', JSON.stringify(r.log.gran));
      check(r.log.aunt && /Живёт далеко/.test(r.log.aunt[1]) && !/помогать сам(ому|ой)/.test(r.log.aunt[1]) && /оплатить помощника или договориться с кем-то рядом/.test(r.log.aunt[1]), 'родня далеко: в «Истории» только оплатить или договориться рядом', JSON.stringify(r.log.aunt));
      check(r.log.friend && /трудно по хозяйству/.test(r.log.friend[0]) && /Вы ничего не должны/.test(r.log.friend[1]) && r.log.acq && /Вы ничего не должны/.test(r.log.acq[1]), 'друг и знакомый: сообщение без обязательства', JSON.stringify([r.log.friend, r.log.acq]));
      check(r.requestsOfNotKin === 0, 'у друга и знакомого просьб-«решений» нет', r.requestsOfNotKin);
      const has = (k, re) => (r.menu[k] || []).some(l => re.test(l));
      check(has('gran', /^Помогать сам(ому|ой) · /) && has('gran', /^Нанять помощника · /) && has('gran', /^Договориться с родственником · /), 'окно близкого рядом: «Помогать самому», «Нанять помощника», «Договориться с родственником»', JSON.stringify(r.menu.gran));
      check(!has('aunt', /^Помогать сам(ому|ой)/) && has('aunt', /^Нанять помощника · /), 'окно близкого в другой стране: нет «Помогать самому» (и серой тоже), есть «Нанять помощника»', JSON.stringify(r.menu.aunt));
      check(['friend', 'acq'].every(k => !has(k, /^Помогать сам(ому|ой)|^Нанять помощника|^Договориться с родственником|^Обсудить помощника/)), 'окно друга и знакомого: кнопок ухода нет', JSON.stringify([r.menu.friend, r.menu.acq]));
      check(r.need > 0 && r.hours.start === 0 && r.hours.servicePlayer[0] === 'servicePlayer' && r.hours.servicePlayer[1] === 0, 'часы недели: помощник за ваш счёт — 0 ч', JSON.stringify(r.hours));
      check(r.hours.relative[0] && r.hours.relative[1] === 'relative' && r.hours.relative[2] === 0, 'часы недели: договорённость с родным — 0 ч', JSON.stringify(r.hours.relative));
      check(r.hours.self[0] && r.hours.self[1] === 'self' && r.hours.self[3] === r.hours.self[4] && r.hours.self[3] > 0, 'часы недели: «сам» — столько часов, сколько нужно', JSON.stringify(r.hours.self));
      check(r.hours.auntSelf[0] === false && r.hours.auntSelf[1] === null, 'родня в другой стране: «сам» не ставится', JSON.stringify(r.hours.auntSelf));
      await pg.context().close();
    }

    // ---------- 5. 24 месяца ----------
    {
      const pg = await page(browser, 27573);
      await pg.evaluate(() => __family('f'));
      const run = await pg.evaluate(() => {
        const F = __fam;
        for (const k of ['gran', 'ggran', 'aunt', 'auntH', 'fil', 'friend']) { F[k].age = Math.max(F[k].age, 80); if (F[k].bio27) F[k].bio27.health = 55; }
        F.aunt.country = 'us';
        const bad = [];
        const walk = (o, path, depth) => { if (depth > 4 || !o) return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(path + '.' + k); else if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, path + '.' + k, depth + 1); } };
        let msgs = 0, items = 0, labels = 0;
        for (let i = 0; i < 24; i++) {
          __months(1);
          for (const it of decisionItems24().filter(i => i.ref.kind === 'elder58')) { items++; if (!/ · /.test(it.note)) labels++; }
          tab = 'people'; render();
          walk(s, 's', 0); for (const p of s.people) walk(p, 'p:' + p.role, 1);
          if (document.body.innerHTML.includes('NaN') || document.body.innerHTML.includes('undefined')) bad.push('html@' + i);
        }
        msgs = s.log.filter(e => /нужна помощь в быту|стало трудно по хозяйству/.test(e.title)).length;
        return { bad: [...new Set(bad)].slice(0, 8), msgs, items, labels, dead: !!s.dead, rolesSame: Object.entries(F).every(([k, p]) => p.role === __roles0[k] || !p.alive) };
      });
      check(run.bad.length === 0, '24 месяца: нет NaN и «undefined» на экране и в состоянии', JSON.stringify(run.bad));
      check(run.msgs >= 3, '24 месяца: просьбы и сообщения о помощи приходили', run.msgs);
      check(run.labels === 0, '24 месяца: у каждой просьбы в «Ожидают ответа» есть подпись родства', run.labels);
      check(run.rolesSame, '24 месяца: хранимые роли прежние');
      await pg.context().close();
    }
  } finally {
    check(errors.length === 0, 'ошибок на странице нет', errors.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(`\n${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
