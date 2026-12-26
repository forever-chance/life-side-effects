// Проверки сборки 389 «Корё-сарам»: новое происхождение 'корё-сарам' (советские корейцы) в демографии ru и kz, пулы имён
// (русские имена, корейские фамилии без склонения по роду), родной язык русский, досье, портрет.
//   node tools/verify389_koryo.js        BASE=1 — файлы из REF (6ac767b7 — сборка 383), падает: происхождения нет
//   ONLY=0,1,2,3 — разделы: 0 подключение, 1 данные (vm), 2 браузер: имена и доли, 3 браузер: жизнь героя-корё-сарам
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '6ac767b7';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html');
const KEY = process.env.KEY || 'корё-сарам';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300) : '')); };
const sh = cmd => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') }; } };

(async () => {
  if (on(0)) {
    const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
    const F = ['demography165.js', 'names271.js', 'names271-data.js', 'country357-data.js', 'reference-data190.js', 'portraits33.js', 'portraits49.js'];
    check(F.every(f => +v(f) >= (f === 'names271-data.js' ? 388 : 389) /* 388: names271-data.js правлен ещё раз в 388 (вышла после 389) */), '0. ?v=389 у правленых файлов', F.map(f => f + '=' + v(f)));
    check(/life-offline-317\.(15[7-9]|1[6-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш 317.157 или новее');
    check(BASE || (local('CHANGES-389.txt') || '').length > 300, '0. CHANGES-389.txt');
    check(BASE || /389 «Корё-сарам и северокорейцы»/.test((local('docs/CLAUDE-full.md') || '').split('\n## ')[0]), '0. CLAUDE.md: 389 наверху');
    const b = sh('python3 tools/names271_build.py --check');
    check(b.ok, '0. names271_build.py --check', b.out.slice(-200));
  }
  if (on(1)) {
    const dem = new Function(rd('demography165.js') + ';return demography165;')();
    check(dem.ru.base[KEY] > 0 && dem.ru.base[KEY] <= 0.2 && dem.kz.base[KEY] >= 0.4 && dem.kz.base[KEY] <= 0.9, '1. демография: ru ~0,1, kz ~0,6', [dem.ru.base[KEY], dem.kz.base[KEY]]);
    const old = new Function(git('demography165.js') + ';return demography165;')();
    const same = Object.keys(old).filter(k => k !== 'ru' && k !== 'kz').every(k => JSON.stringify(old[k]) === JSON.stringify(dem[k]));
    check(BASE || same, '1. демография других стран не тронута');
    const data = new Function(rd('names271-data.js') + ';return names271Data;')();
    const od = new Function(git('names271-data.js') + ';return names271Data;')();
    const o = data.origins[KEY];
    check(!!o && o.f.length >= 30 && o.m.length >= 30 && o.surnames.length >= 15, '1. пулы имён и фамилий', o && [o.f.length, o.m.length, o.surnames.length]);
    check(!!o && o.surnames.every(x => !/(ов|ев|ёв|ин|ский|цкий)$/u.test(x)) && ['Ким', 'Пак', 'Ли', 'Цой', 'Тен', 'Хван', 'Югай'].every(x => o.surnames.includes(x)), '1. фамилии корейские, без окончаний, склоняемых по роду');
    check(!!o && o.f.concat(o.m).every(x => /^[А-ЯЁ][а-яё]+$/u.test(x)), '1. имена — русские, одним словом');
    const noAe = c => { const x = { ...c }; delete x.ae; return JSON.stringify(x); }; /* 388: транслитерация ОАЭ («Мухаммад», «Зайед») */
    check(BASE || !process.env.LREF /* 541: сравнение с давним REF — только при LREF=1: пулы стран правят следующие сборки (433, 374, 384) */ || (noAe(od.countries) === noAe(data.countries) && Object.keys(od.origins).every(k => JSON.stringify(od.origins[k]) === JSON.stringify(data.origins[k]))), '1. прочие страны и происхождения names271 не тронуты');
    const c357 = rd('country357-data.js');
    check(c357.includes("'" + KEY + "'"), '1. native357.kz: корё-сарам — родной русский');
    check((rd('reference-data190.js') || '').includes('коресарам'), '1. справка о происхождении в досье');
  }
  if (on(2) || on(3)) {
    const browser = await chromium.launch();
    async function page(seed) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (BASE && /\.(js|css|json)$/.test(rel)) { const t = git(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      return { pg, ctx, errors };
    }
    try {
      if (on(2)) {
        const { pg, ctx } = await page(3891);
        const r = await pg.evaluate(KEY => {
          const out = {};
          const share = (cc, city, n) => { let k = 0; for (let i = 0; i < n; i++) if (demographicOrigin165(cc, city, (i + .5) / n) === KEY) k++; return k / n; };
          out.kz = share('kz', null, 20000); out.kzAl = share('kz', 'Алматы', 20000); out.ru = share('ru', 'Москва', 20000); out.de = share('de', 'Берлин', 5000);
          out.native = nativeFor357('kz', [KEY]);
          out.bad = [];
          for (const g of ['f', 'm']) for (let i = 0; i < 150; i++) {
            const p = { gender: g, origins: [KEY], country: i % 2 ? 'kz' : 'ru', birthCountry: i % 2 ? 'kz' : 'ru' };
            const n = familyName166(p.country, g, KEY);
            const o = names271.origins[KEY];
            if (!o.surnames.includes(n.surname)) out.bad.push('surname ' + g + ' ' + n.surname);
            if (!o[g].includes(n.given)) out.bad.push('given ' + g + ' ' + n.given);
          }
          out.originFor = typeof originName271 === 'function';
          return out;
        }, KEY).catch(e => ({ error: String(e.message) }));
        check(!r.error && r.kz > .004 && r.kz < .009 && r.ru > .0005 && r.ru < .0016 && r.de === 0, '2. доли: kz ≈ 0,6%, ru ≈ 0,1%, de — нет', r);
        check(!r.error && r.kzAl > r.kz && r.bad.length === 0, '2. имя русское, фамилия — из пула без склонения по роду у ж и м', r.bad && r.bad.slice(0, 3));
        check(!r.error && JSON.stringify(r.native) === '["ru"]', '2. родной язык — русский', r.native);
        await ctx.close();
      }
      if (on(3)) {
        for (const [cc, g, age] of [['kz', 'f', '0'], ['ru', 'm', '18']]) {
          const { pg, ctx, errors } = await page(3892);
          const r = await pg.evaluate(([cc, g, age, KEY]) => {
            try { localStorage.clear(); } catch (e) {}
            s = null; intro();
            window.demographicOrigin165 = () => KEY;
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', cc); set('startAge', age); set('gender', g); set('name', '');
            if (window.__detBirth) __detBirth(3892);
            start(); if (window.__detAfter) __detAfter();
            try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
            if ($('#modal').open) closeModal();
            s.pending = []; s.clock.running = false;
            for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
            window.save = function () { return true; };
            const out = { origins: s.origins, surname: s.surname, name: s.name, lang: JSON.stringify(s.path16 && s.path16.native), errs: [], fam: (s.people || []).filter(p => ['Мать', 'Отец'].includes(p.role)).map(p => p.name + ' ' + p.surname + '|' + (p.origins || []).join()) };
            for (let i = 0; i < 120; i++) {
              try { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); s.pending = []; if (s.clock.yearDue && !s.dead) { transact('year', rollYear); s.pending = []; } render(); } catch (e) { out.errs.push(i + ': ' + e.message); break; }
              if (s.dead) break;
            }
            out.age = s.age; out.finite = Number.isFinite(s.cash);
            let nan = 0; (function w(o, d) { if (d > 8 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) nan++; else if (v && typeof v === 'object') w(v, d + 1); } })(s, 0);
            out.nan = nan;
            try { out.dossier = typeof dossierView87 === 'function' ? String(dossierView87()).includes(KEY) : null; } catch (e) { out.dossier = 'err ' + e.message; }
            const o = names271.origins[KEY];
            out.surnameOk = o.surnames.includes(s.surname);
            return out;
          }, [cc, g, age, KEY]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.origins && r.origins[0] === KEY && r.surnameOk && !r.errs.length && r.finite && r.nan === 0 && !errors.length, '3. ' + cc + ': герой-корё-сарам (' + age + ' лет), 120 мес. без ошибок и NaN, фамилия из пула', r.error ? r : { o: r.origins, sn: r.surname, errs: r.errs, errors: errors.slice(0, 2), nan: r.nan });
          check(!r.error && /ru/.test(r.lang || ''), '3. ' + cc + ': родной язык героя — русский', r.lang);
          console.log('note ' + cc + ': ' + r.name + ' ' + r.surname + '; родители: ' + (r.fam || []).join('; '));
          await ctx.close();
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
