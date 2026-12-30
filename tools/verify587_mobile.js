// 587. node tools/verify587_mobile.js, MOBILE=webkit, INF=off, BASE=1 (стили и форма до 587).
// SHOTS=папка сохраняет экраны. Стартуем настоящими касаниями в чистых профилях.
'use strict';
const fs = require('fs'), http = require('http'), path = require('path');
const { execFileSync } = require('child_process');
const det = require('./det27567'), versions = require('./lib/ver454');
const wp = require('playwright')[process.env.MOBILE || 'chromium'];
const root = path.join(__dirname, '..'), shots = process.env.SHOTS;
const asset = f => fs.readFileSync(path.join(root, f), 'utf8');
const allowed = new Set([...require('../offline-assets.json'), 'offline-assets.json', 'offline-worker.js']);
const before = {};
if (process.env.BASE === '1') {
  // Дерево основного выпуска 317.464, одинаковое в обеих историях Git.
  const ref = process.env.REF || '18398a13a33a005fe21824bffe55bce84e01e999';
  for (const f of ['learn403.css','oil39313.js'])
    before[f] = execFileSync('git', ['show', ref + ':' + f], {cwd:root});
}
const types = {js:'application/javascript', html:'text/html', css:'text/css', json:'application/json',
  webp:'image/webp', png:'image/png', svg:'image/svg+xml', woff2:'font/woff2'};
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1)) || 'index.html';
  if (!allowed.has(name)) { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type', types[name.split('.').pop()] || 'application/octet-stream');
  if (before[name]) res.end(before[name]);
  else fs.createReadStream(path.join(root,name)).on('error', () => res.destroy()).pipe(res);
});
let good = 0, bad = 0;
function check(ok, label, details) {
  if (ok) { good++; return; }
  bad++; console.error('FAIL', label, details || '');
}
async function shot(p, name) {
  if (!shots) return;
  fs.mkdirSync(shots,{recursive:true});
  await p.screenshot({path:path.join(shots, name+'.png')});
}
// Кнопка должна быть видна до того, как Playwright сам прокрутит её в кадр.
function visibleButton(b) {
  const r = b.getBoundingClientRect();
  return r.width > 0 && r.height >= 40 && r.top >= 0 && r.bottom <= innerHeight+1 &&
    r.left >= 0 && r.right <= innerWidth+1 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
}
async function controls(p, selector, tag) {
  const buttons = p.locator(selector);
  const items = await buttons.evaluateAll(list => {
    function light(str) {
      const [r,g,b] = str.match(/[\d.]+/g).slice(0,3).map(v => {
        const c = v/255;
        return c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
      });
      return .2126*r + .7152*g + .0722*b;
    }
    return list.map(b => {
      let node = b;
      while (node.parentElement && getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)') node=node.parentElement;
      const a=light(getComputedStyle(b).color), z=light(getComputedStyle(node).backgroundColor);
      return [b.textContent, (Math.max(a,z)+.05)/(Math.min(a,z)+.05)];
    });
  });
  check(items.length>=2 && items.every(i => i[1]>=4.5), tag+' • контраст', items);
  for (let i=0;i<items.length;i++) check(await buttons.nth(i).evaluate(visibleButton), tag+' • '+items[i][0]);
}
async function layout(p,width,height) {
  await p.setViewportSize({width,height});
  await p.evaluate(() => document.fonts.ready.then(() => true));
  const result = await p.evaluate(() => {
    const logo=document.querySelector('.brand-logo37'), help=document.querySelector('header .help-icon181');
    const date=document.querySelector('.clock-bar strong'), play=document.querySelector('.clock-controls>button.primary');
    const text=document.createRange(); text.selectNodeContents(date);
    const icon=help.getBoundingClientRect();
    const right=logo.getBoundingClientRect().left+logo.scrollWidth;
    const edge=play.getBoundingClientRect().left;
    return {logo:right, help:icon.left, date:text.getBoundingClientRect().right, play:edge,
      hit:help.contains(document.elementFromPoint(icon.x+icon.width/2,icon.y+icon.height/2)),
      doc:document.documentElement.scrollWidth};
  });
  check(result.logo<=result.help+1 && result.hit, width+' • помощь',result);
  check(result.date<=result.play+1 && result.doc<=width, width+' • дата',result);
}
async function art(p) {
  await p.setViewportSize({width:390,height:844});
  for (const theme of ['night','day']) {
    await p.evaluate(t => oilSetTheme393(t), theme);
    for (const age of [0,3,6,15,16,17,18,67]) {
      await p.evaluate(a => {
        if ($('#modal').open) closeModal();
        const [title,note]=ageMilestones166[a]||['Начало жизни','Вы родились.'];
        showMilestone166({milestoneAge:a,title,note,type:'milestone166'});
      },age);
      const css = await p.locator('#modal .milestone-frame200 img.milestone-art178').evaluate(async img => {
        await img.decode();
        const frame=getComputedStyle(img.parentElement);
        return [img.src,frame.backgroundColor,frame.isolation,getComputedStyle(img).mixBlendMode];
      });
      check(css[0].includes('/age-'+age+'.webp') && css[1]==='rgba(0, 0, 0, 0)' &&
        css[2]==='auto' && css[3]===(theme==='day'?'multiply':'screen'),theme+' • '+age,css);
      await shot(p,theme+age);
    }
  }
}
async function profile(browser,age,legacy) {
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  try {
    await ctx.addInitScript(([inf,old])=>{
      if (inf==='off') window.__inf294Off=true;
      if (!old) window.__learn403On=true;
    },[process.env.INF,legacy]);
    await det.install(ctx,{seed:587});
    const p=await ctx.newPage(), errors=[];
    p.on('pageerror', e=>errors.push(e.message));
    const label=legacy?'legacy':age?'adult':'child';
    const cc=age?'ng':'pl';
    p.setDefaultTimeout(20000);
    await p.goto('http://127.0.0.1:'+server.address().port+'/',{timeout:100000});
    await p.waitForFunction(()=>typeof store304!=='undefined' && store304.booted);
    await p.waitForSelector('.side39313 button.primary');
    const original=p.locator('.side39313 button.primary[onclick^="start"]');
    const quick=p.locator('.quickStart587');
    if (age) {
      await p.evaluate(()=>oilSetTheme393('day'));
      await p.locator('.opts39313[data-for=startAge] [data-v="18"]').tap();
    }
    // WebKit успевает измерить ещё не отрисованную форму при первой загрузке.
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    if (wp.name()==='webkit') await p.screenshot();
    await p.locator('#country').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await p.locator('#country').selectOption(cc);
    await p.locator('#name').fill('Лея');
    await p.locator('#name').blur();
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    const hasQuick=await quick.count()===1;
    check(hasQuick && await quick.evaluate(visibleButton), label+' • быстрый старт в первом экране');
    check(await original.isVisible(),label+' • сохранён нижний запуск');
    await shot(p,label+'-form');
    if (legacy) {
      await p.setViewportSize({width:1280,height:850});
      check(!await quick.isVisible() && await original.isVisible(),'широкое окно • только прежний запуск');
      await p.setViewportSize({width:320,height:568});
    }
    await det.beforeBirth(p,{seed:587+age});
    await (legacy || !hasQuick ? original : quick).tap();
    const yes=p.locator('#modal .milestone-options214 > button').first();
    await yes.waitFor();
    await det.afterBirth(p);
    await p.locator('.milestone-art178').evaluate(img=>img.decode());
    const life=await p.evaluate(()=>[s.age,s.country,s.name]);
    check(life[0]===age && life[1]===cc && life[2]==='Лея',label+' • поля формы',life);
    check(await yes.evaluate(visibleButton),label+' • «Понятно» до прокрутки',await yes.boundingBox());
    await shot(p,label+'-birth');
    await p.locator('#modal').evaluate(d=>d.scrollTop=d.scrollHeight);
    await shot(p,label+'-end');
    const skip=p.locator('#modal .milestone-options214 > button').last();
    check(await skip.evaluate(visibleButton),label+' • «Пропускать в будущем» доступна');
    await p.locator('#modal').evaluate(d=>d.scrollTop=0);
    await yes.tap();
    if (legacy) {
      const next=p.locator('#tutorial180 [onclick="nextTutorial180()"]');
      for (let i=0;i<13;i++) {
        await next.waitFor();
        check(await p.evaluate(()=>onboarding180().step)===i,'180 • шаг '+i);
        await controls(p,'#tutorial180 button','180 • '+i);
        if (i<2) await shot(p,'legacy-'+i);
        await next.tap();
      }
      check(await p.locator('#tutorial180').count()===0,'180 • пройдено');
    } else {
      const next=p.locator('#learn403 button.pri403');
      await next.waitFor();
      const steps=await p.evaluate(()=>L403.cur.list.length);
      check(age?steps===5:steps>=3,label+' • длина тура',steps);
      for (let i=0;i<steps;i++) {
        await p.waitForFunction(j=>L403.cur && L403.cur.j===j,i);
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
        await controls(p,'#learn403 button',label+' • '+i);
        if (i===0 || i===steps-1) await shot(p,label+'-tour'+i);
        await next.tap();
      }
      await p.waitForSelector('#learn403',{state:'detached'});
      check(await p.evaluate(()=>!L403.cur && $('#modal').open),label+' • окно после тура');
      await p.evaluate(()=>closeModal());
    }
    for (const [w,h] of [[320,568],[360,740],[390,844],[412,915]]) {
      await layout(p,w,h);
      if (w===320) await shot(p,label+'-header');
    }
    if (!age && !legacy) await art(p);
    check(!errors.length,label+' • без ошибок страницы',errors.slice(0,3));
    console.log(label,good+' ok, '+bad+' FAIL');
  } finally { await ctx.close(); }
}
(async()=>{
  const idx=asset('index.html');
  check(versions.cache(asset('offline-worker.js'),465),'кэш');
  for (const f of ['learn403.css','oil39313.js','launch414-data.js','ui453-data.js'])
    check(versions.fileV(idx,f,587,465) && allowed.has(f),f);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await wp.launch({executablePath:wp.name()==='chromium' ? process.env.CHROMIUM : wp.executablePath()});
    await profile(browser,0,false);
    await profile(browser,18,false);
    await profile(browser,0,true);
  } finally { await browser?.close(); server.close(); }
  if (bad) process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
