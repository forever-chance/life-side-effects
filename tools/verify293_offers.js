// Проверки сборки 293 «Что за заказ» (creative293.js, creative293-data.js): творческое предложение называет проект.
//   node tools/verify293_offers.js        — свежие жизни (Россия — героиня, США — герой)
//   BASE=1 node tools/verify293_offers.js — index.html без creative293*: проверки нового поведения должны падать
// Виды предложений: подборка «Заказы и кастинги» (заявка → ответ), заказчик вернулся, приглашение в кинопроект (191/269),
// смежный проект (193). Для каждого: окно, «Ожидают ответа», «История» (приход, договор, «в портфолио») и карточка работы
// называют один и тот же проект — название с родовым словом, жанр и формат, уровень, сюжет или темы, кто вы в проекте.
// Стабильно после перезагрузки; случайные числа игры не тратятся; подписи кнопок прежние.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra && !ok ? ' — ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const TAGS = /<script src="creative293(-data)?\.js[^"]*"><\/script>/g;

async function open(browser, ctx = null) {
  ctx = ctx || await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: BASE && rel === 'index.html' ? fs.readFileSync(f, 'utf8').replace(TAGS, '') : rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, errors, ctx };
}
async function life(pg, country, gender) {
  await pg.evaluate(([c, g]) => {
    const e = document.getElementById('country'); e.value = c; e.dispatchEvent(new Event('change', { bubbles: true }));
    const gs = document.getElementById('gender'); if (gs) { gs.value = g; gs.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await pg.click('text=Родиться'); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} if ($('#modal').open) closeModal(); s.pending = []; });
}
// Помощники внутри страницы. Строку о проекте тест собирает сам из x293 — так же, как её должны показать окно,
// запись и карточка: «Фильм «…» — драма, короткий метр».
async function helpers(pg) {
  await pg.evaluate(() => {
    window.T = {
      close() { if ($('#modal').open) closeModal(); s.pending = []; },
      adult() {
        s.age = Math.max(s.age, 32); s.cash = Math.max(s.cash, 5e6); s.job = null; s.clock.running = false; s.clock.fatigue = 0;
        const sp = specialtyState46(); for (const k of Object.keys(formats47)) sp.skills[k] = 80;
        creative47().applications.length = 0; s.clock.tasks = s.clock.tasks.filter(t => !['creativeWork47', 'creativeReview47'].includes(t.kind));
      },
      modal() { /* 373: с 275.53 подробности (уровень, роль) — в «Подробнее» карточки 273: раскрываем перед чтением */ document.querySelectorAll('#modal details').forEach(d => { d.open = true; }); return { title: $('#modal h2')?.textContent || '', all: $('#modal').innerText.replace(/\s+/g, ' '), labels: [...document.querySelectorAll('#modal .options button')].map(b => (b.childNodes[0]?.textContent || b.textContent).trim()) }; },
      x(a) { const p = a?.offer?.plan293 || (a?.task && s.clock.tasks.find(t => t.id === a.task)?.plan2752); return p?.x293 || null; },
      line(x) { const c = t => t.charAt(0).toUpperCase() + t.slice(1); return x ? c(x.what) + (x.kind ? ' — ' + x.kind : '') : '∅'; },
      cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : '∅'; },
      // Предложение-заявка с нулевыми требованиями: принять можно сразу.
      app(track, over = {}) {
        const o0 = creativeMarket47(track)[0];
        const o = { ...o0, ...over, id: id16('t293'), samples: 0, quality: 0, skill: 0, created: s.clock.ticks, expires: s.clock.ticks + 3 }; delete o.plan293;
        const a = { id: id16('creativeApp47'), offer: o, status: 'offered', tick: s.clock.ticks, until: s.clock.ticks + 3, roll: 0, probability: 1 };
        creative47().applications.push(a); return a;
      },
      top(title) { return s.log.find(e => e.title === title)?.text || ''; },
      rnd(fn) { const r0 = Math.random; let n = 0; Math.random = () => { n++; return r0(); }; try { fn(); } finally { Math.random = r0; } return n; }
    };
  });
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 500) }));

(async () => {
  const browser = await chromium.launch();
  for (const [cc, g] of [['ru', 'f'], ['us', 'm']]) {
    console.log(`--- ${cc} (${g === 'f' ? 'героиня' : 'герой'})`);
    const { pg, errors, ctx } = await open(browser);
    await life(pg, cc, g); await helpers(pg);

    // 1. Подборка: у каждого предложения — проект; окно называет его; подсказка кнопки в подборке; подписи прежние.
    const r1 = await ev(pg, () => {
      T.adult(); const out = { bad: [], hints: [], labels: [] };
      for (const track of Object.keys(formats47)) {
        for (const o of creativeMarket47(track)) {
          const x = o.plan293?.x293;
          offerMenu47(o.id); const m = T.modal(); T.close();
          if (!x || !m.all.includes(T.line(x)) || (x.prestige && !m.all.includes(T.cap(x.prestige))) || (x.part && !m.all.includes('Вы в проекте: ' + x.part) && !m.all.includes('Вы в проекте ' + T.cap(x.part)) /* 275.53: в тексте окна — только short293, роль — строкой «Проекта» */) || !/Проект/.test(m.all))
            out.bad.push({ title: o.title, line: T.line(x), modal: m.all.slice(0, 300) });
          out.labels.push(m.labels.join('|'));
        }
        creativeTrackMenu47(track);
        const b = [...document.querySelectorAll('#modal .options button')].find(b => /^Заказы и кастинги/.test(b.textContent)); b?.click();
        out.hints.push(...[...document.querySelectorAll('#modal .options button small')].map(s => s.textContent)); T.close();
      }
      out.n = creative47().offers.length;
      out.titles = creative47().offers.map(o => o.plan293?.title);
      return out;
    });
    check(!r1.error && r1.n >= 16 && r1.bad.length === 0, '1. подборка: каждое предложение в окне называет проект, уровень и кто вы в проекте (' + r1.n + ')', r1.error || r1.bad[0]);
    check(!r1.error && r1.labels.every(l => /^(Записаться на пробы · 2 ч\/нед\.|Подать заявку · 2 ч\/нед\.)$/.test(l)), '1. подписи кнопок окна предложения прежние', r1.labels?.find(l => !/^(Записаться|Подать)/.test(l)));
    check(!r1.error && r1.hints.length >= 16 && r1.hints.filter(h => /«[^»]+»/.test(h)).length >= r1.hints.length * .9, '1. в подборке подсказка кнопки называет проект', r1.hints?.slice(0, 4));
    check(!r1.error && new Set(r1.titles).size === r1.titles.length, '1. названия проектов в подборке не повторяются', r1.titles);

    // 2. Все специализации: что за проект и кто вы. Кино-роль — размер и персонаж, театр — роль из пьесы, должность — по уровню.
    const r2 = await ev(pg, () => {
      T.adult(); const out = { bad: [], ex: {} };
      for (const [track, keys] of Object.entries(specialties184)) for (const key of Object.keys(keys)) for (const L of [1, 3]) {
        const a = T.app(track, { specialty184: key, level184: L, title: specialties184[track][key] + ' · ' + formats47[track][L > 1 ? 2 : 1] });
        offerMenu47(a.id, true); const m = T.modal(); T.close();
        const x = T.x(a), p = a.offer.plan293;
        const ok = x && /«[^»]+»/.test(x.what) && x.prestige && m.all.includes(T.line(x)) &&
          (track === 'cinema' && key === 'acting' ? /^(главная роль|роль второго плана|эпизодическая роль) — \S/.test(x.part) :
           track === 'theatre' && key === 'acting' ? (!p.role || x.part.endsWith(' — ' + p.role)) :
           ['literature', 'journalism'].includes(track) ? true : !!x.part) &&
          (['cinema', 'theatre'].includes(track) && !['drama'].includes(key) ? !!x.kind && !!x.plot : true);
        if (!ok) out.bad.push({ track, key, L, x, p: p && { title: p.title, role: p.role, nk: p.nk } });
        if (L === 3 || !out.ex[track + ':' + key]) out.ex[track + ':' + key + ':' + L] = m.all.split(' Гонорар назначен')[0];
      }
      return out;
    });
    check(!r2.error && r2.bad.length === 0, '2. все специализации: проект, жанр/формат, уровень, сюжет (кино, театр), кто вы в проекте', r2.error || r2.bad[0]);
    if (!r2.error && process.env.SHOW) for (const [k, v] of Object.entries(r2.ex)) console.log('   ' + k + ': ' + v);

    // 3. Заявка → ответ → договор → работа: одна строка о проекте везде; «Ожидают ответа»; карточка; перезагрузка.
    const r3 = await ev(pg, () => {
      T.adult(); const out = {};
      const o = creativeMarket47('theatre').find(o => o.kind === 'casting') || creativeMarket47('theatre')[0];
      Object.assign(o, { skill: 0, samples: 0, quality: 0, language: 0 });
      out.applied = applyCreative47(o.id);
      const a = creative47().applications.at(-1); a.roll = 0;
      out.copy = a.offer.plan293?.title === o.plan293?.title;
      const rt = s.clock.tasks.find(t => t.kind === 'creativeReview47' && t.application47 === a.id);
      rt.progress = rt.duration; rt.state = 'active'; finishTask(rt);
      const x = T.x(a); out.line = T.line(x); out.part = x?.part; out.prestige = x?.prestige;
      out.answer = T.top('Предложение по творческому проекту') || (s.log.find(e => /^Утвердили( на другую роль)? · /.test(e.title))?.text || '') /* 373: с 328 итог кастинга театра с ролью — «Утвердили · «…»» */;
      const item = decisionItems24().find(i => i.ref?.kind === 'creative47' && i.ref.id === a.id); out.note = item?.note || ''; out.itemTitle = item?.title;
      offerMenu47(a.id, true); out.window = T.modal().all; out.windowLabels = T.modal().labels; T.close();
      out.acc = acceptCreative47(a.id);
      const t = s.clock.tasks.find(t => t.id === a.task);
      out.same = t?.plan2752?.title === a.offer.plan293?.title;
      out.accept = T.top('Творческий договор принят');
      t.progress = t.duration; t.state = 'active'; finishTask(t);
      out.done = T.top('Работа добавлена в портфолио');
      const w = creative47().works.find(w => w.id === t.id);
      workDetail60(w.id); out.card = T.modal().all; out.cardTitle = T.modal().title; T.close();
      out.title = a.offer.plan293.title; out.aid = a.id; out.wid = w.id;
      // Второе предложение висит без ответа — его окно проверим после перезагрузки.
      const b = T.app('cinema', { specialty184: 'acting', level184: 2 }); offerMenu47(b.id, true); out.bWindow = T.modal().all; T.close(); out.bid = b.id;
      save(); if (typeof flushSave264 === 'function') flushSave264();
      return out;
    });
    const Qt = t => '«' + t + '»';
    check(!r3.error && r3.applied && r3.copy, '3. заявка: у заявки тот же проект, что в подборке', r3.error || r3);
    check(!r3.error && (r3.answer.includes(r3.line) || /[Уу]твердили на/.test(r3.answer) && r3.answer.includes('«' + ((r3.line || '').match(/«([^»]+)»/) || [])[1] + '»') /* 380: запись 328 — название без жанра */) && (!r3.part || r3.answer.includes('Вы в проекте: ' + r3.part) || /[Уу]твердили на (другую )?роль: \S/.test(r3.answer) /* 380: с 328 итог кастинга театра — «Вас утвердили на роль: …» (может быть и другая роль) */), '3. «История»: ответ на пробы называет проект и роль', r3.answer);
    check(!r3.error && r3.note.includes(Qt(r3.title)) && r3.note.endsWith('принять или отклонить') && r3.itemTitle && !r3.itemTitle.includes('«'), '3. «Ожидают ответа»: подсказка называет проект, заголовок пункта прежний', [r3.itemTitle, r3.note]);
    check(!r3.error && r3.window.includes(r3.line) && r3.window.includes(r3.prestige[0].toUpperCase() + r3.prestige.slice(1)) && (!r3.part || r3.window.includes(r3.part.charAt(0).toUpperCase() + r3.part.slice(1))), '3. окно предложения: проект, уровень, роль', r3.window?.slice(0, 400));
    check(!r3.error && JSON.stringify([...(r3.windowLabels || [])].sort()) === JSON.stringify(['Заказчик и история', 'Принять предложение', 'Отклонить'].sort()) /* 373: с 273.10 главная кнопка карточки — первой на экране, подписи прежние */, '3. окно предложения: подписи кнопок прежние', r3.windowLabels);
    check(!r3.error && r3.acc && r3.same, '3. договор: план задачи (275.2) — тот же проект, что в предложении', r3);
    check(!r3.error && r3.accept.includes(r3.line) && (!r3.part || r3.accept.includes(r3.part)) && r3.accept.includes(r3.prestige[0].toUpperCase() + r3.prestige.slice(1)), '3. «История»: договор называет проект, уровень и роль', r3.accept);
    check(!r3.error && r3.done.includes(Qt(r3.title)), '3. «История»: «Работа добавлена в портфолио» — то же название', r3.done);
    check(!r3.error && r3.cardTitle === Qt(r3.title) && r3.card.includes(r3.line) && (!r3.part || r3.card.includes(r3.part.charAt(0).toUpperCase() + r3.part.slice(1))) && r3.card.includes(r3.prestige[0].toUpperCase() + r3.prestige.slice(1)), '3. карточка работы: та же строка о проекте, уровень и роль', r3.card?.slice(0, 500));

    // Перезагрузка: те же тексты.
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock"); await helpers(pg);
    const r4 = await ev(pg, ([aid, wid, bid]) => {
      const out = {};
      workDetail60(wid); out.card = T.modal().all; T.close();
      offerMenu47(bid, true); out.bWindow = T.modal().all; T.close();
      return out;
    }, [r3.aid, r3.wid, r3.bid]);
    check(!r4.error && !r3.error && r4.card === r3.card && r4.bWindow === r3.bWindow, '4. после перезагрузки окно и карточка те же', r4.error || [r4.card?.slice(0, 200), r3.card?.slice(0, 200)]);

    // 5. Кинопроект (191/269): название и сюжет 269, жанр, роль; после согласия — тот же проект.
    const r5 = await ev(pg, () => {
      T.adult(); const out = {}, x0 = creative47(), r0 = Math.random;
      x0.works.push({ id: 'v1-293', track: 'cinema', specialty184: 'acting', quality: 90, level184: 2, title: 'Проба 1', kind: 'paid' }, { id: 'v2-293', track: 'cinema', specialty184: 'acting', quality: 90, level184: 2, title: 'Проба 2', kind: 'paid' }); x0.nextCinema191 = 0;
      Math.random = () => 0.001; try { cinemaInvitation191(x0.works.at(-1)); } finally { Math.random = r0; }
      const a = x0.applications.find(a => a.offer.sourceWork191 === 'v2-293');
      if (!a) return { none: true };
      const x = T.x(a); out.line = T.line(x); out.part = x?.part; out.p269 = a.offer.project269?.title; out.plan = a.offer.plan293?.title;
      out.log = T.top('Приглашение в новый проект');
      offerMenu47(a.id, true); out.window = T.modal().all; T.close();
      out.acc = acceptCreative47(a.id); out.task = s.clock.tasks.find(t => t.id === a.task)?.plan2752?.title;
      out.accept = T.top('Творческий договор принят');
      return out;
    });
    check(!r5.error && !r5.none && r5.p269 && r5.plan === r5.p269 && r5.task === r5.p269, '5. кинопроект: план предложения и задачи — название проекта 269', r5.error || r5);
    check(!r5.error && /предлагают проект «[^»]+»/.test(r5.log) && r5.log.includes('«' + r5.p269 + '»') && r5.log.includes(r5.part) && /^(главная роль|роль второго плана|эпизодическая роль) — /.test(r5.part), '5. кинопроект: запись — проект, жанр, роль с персонажем', r5.log);
    check(!r5.error && r5.window.includes(r5.line) && /Сюжет/.test(r5.window) && (r5.window.match(new RegExp('«' + (r5.p269 || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '»\\. ', 'g')) || []).length === 0, '5. кинопроект: окно — строка о проекте и сюжет, без прежней строки 269 «Название». Сюжет', r5.window?.slice(0, 400));
    check(!r5.error && r5.accept.includes(r5.line), '5. кинопроект: договор — та же строка', r5.accept);

    // 6. Смежный проект (193) и заказчик вернулся (50): запись называет проект.
    const r6 = await ev(pg, () => {
      T.adult(); const out = {}, x0 = creative47(), r0 = Math.random;
      x0.works.push({ id: 'b1-293', track: 'literature', specialty184: 'prose', quality: 95, level184: 1, title: 'Проза 1', kind: 'paid' }, { id: 'b2-293', track: 'literature', specialty184: 'prose', quality: 95, level184: 1, title: 'Проза 2', kind: 'paid' }); x0.nextBridge193 = 0;
      Math.random = () => 0.001; try { creativeBridge193(x0.works.at(-1)); } finally { Math.random = r0; }
      const a = x0.applications.find(a => a.offer.bridge193);
      out.bridge = a ? T.line(T.x(a)) : null; out.bridgeLog = T.top('Приглашение в смежный проект');
      // Заказчик: выполненный заказ полгода назад.
      const c = T.app('finearts'); c.status = 'completed'; c.completed = s.clock.ticks - 7; c.task = 'none293';
      recordClientWork50(c); const client = clients50().clients[c.offer.clientId50];
      client.lastCompleted = s.clock.ticks - 7; client.lastInvite = -100; clients50().lastOffer = -100;
      const n = clientInvitation50(client);
      out.client = n ? T.line(T.x(n)) : null; out.clientLog = s.log.find(e => ['Заказчик вернулся', 'Рекомендация новому заказчику'].includes(e.title))?.text || '';
      return out;
    });
    check(!r6.error && r6.bridge && r6.bridgeLog.includes(r6.bridge), '6. смежный проект: запись называет проект', r6.error || r6);
    check(!r6.error && r6.client && r6.clientLog.includes(r6.client) && r6.clientLog.endsWith('Условия нужно принять отдельно.'), '6. заказчик вернулся: запись называет проект', r6.error || r6);

    // 7. Случайные числа: план, окно, «Ожидают ответа», карточка, подборка — без Math.random.
    const r7 = await ev(pg, () => {
      T.adult(); creativeMarket47();
      const a = T.app('music', { specialty184: 'soundtrack', level184: 2 }), b = T.app('cinema', { specialty184: 'camera', level184: 4 });
      const n = T.rnd(() => { offerMenu47(a.id, true); T.close(); decisionItems24(); offerMenu47(b.id, true); T.close(); });
      return { n, x: !!T.x(a) && !!T.x(b) };
    });
    check(!r7.error && r7.n === 0 && r7.x, '7. текст не тратит случайные числа игры', r7);

    const r8 = await ev(pg, () => ({ e: window.__errors293 || [] }));
    check(!r8.error && r8.e.length === 0 && errors.length === 0, '8. без ошибок страницы и текста', [...(r8.e || []), ...errors].slice(0, 3).join(' | '));
    await ctx.close();
  }
  // 9. Офлайн и подключение.
  if (!BASE) {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('creative293.js'), d = order.indexOf('creative293-data.js');
    check(d >= 0 && i === d + 1 && i > order.indexOf('creative2752.js') && i > order.indexOf('films269.js') && i < order.indexOf('bootstrap61.js'), '9. подключение: creative293-data.js, creative293.js — после 2752 и 269, перед bootstrap61.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['creative293-data.js', 'creative293.js'].every(f => assets.includes(f)) && JSON.stringify(assets) === JSON.stringify([...assets].sort()), '9. офлайн: оба файла в offline-assets.json, по алфавиту');
    check(/'life-offline-(29[3-9]|3\d\d)[.\da-z]*'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '9. офлайн: кэш life-offline-293 или новее');
    check(/creative293-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '9. text_audit: creative293-data.js в LIVE_DATA');
  }
  await browser.close();
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
