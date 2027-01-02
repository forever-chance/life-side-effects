// node tools/verify1141_art.js, INF=off, BASE=1 (до подключения изображений)
'use strict';
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const root = path.resolve(__dirname,'..');
const files = require('../offline-assets.json');
const read = f => fs.readFileSync(path.join(root,f));
const base = process.env.BASE === '1';
const extra = 'kz ke ar ae ph pe ng jm mn nz sg tz np'.split(' ');
const expected = require('./lib/countries').ORIG25.concat(extra);
const types = {js:'application/javascript',css:'text/css',html:'text/html',png:'image/png',webp:'image/webp'};
(async () => {
 const browser = await chromium.launch();
 try {
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
   const f = new URL(route.request().url()).pathname.slice(1) || 'index.html';
   if (!files.includes(f)) return route.abort();
   let body = read(f);
   if (base && f === 'index.html') body = body.toString().replace(/<link rel="(?:apple-touch-icon|icon)"[^>]*>/g,'');
   if (base && f === 'countries-registry.js') body = body.toString().replace(/dossierArt:\[[^\]]+\]/,'dossierArt:'+JSON.stringify(expected.slice(0,25)));
   return route.fulfill({body,contentType:types[path.extname(f).slice(1)] || 'application/octet-stream'});
  });
  await page.addInitScript(off=>{if(off)window.__inf294Off=true;},process.env.INF==='off');
  await page.goto('http://game.local/',{timeout:120000});
  assert.deepEqual(await page.evaluate(()=>countriesOf('dossierArt')),expected);
  assert(require('./lib/ver454').cache(read('offline-worker.js').toString(),462));
  assert.equal(new Set(files).size,files.length);
  for (const cc of expected) for(const tier of ['modest','affluent'])
   assert(files.includes('dossier-art114/'+cc+'-'+tier+'.webp'));
  for (const n of [32,180,512]) {
   const src = 'brand/icon-'+n+'.png';
   assert(files.includes(src));
   const link = page.locator('link[rel="'+(n===180?'apple-touch-icon':'icon')+'"][sizes="'+n+'x'+n+'"]');
   assert.equal(await link.getAttribute('href'),src);
   assert.deepEqual(await link.evaluate(async el=>{const i=new Image();i.src=el.href;await i.decode();return [i.naturalWidth,i.naturalHeight];}),[n,n]);
  }
  const lives = await page.evaluate(async list=>{
   intro();
   const picker = document.querySelector('#country');
   const choices = [...picker.options].map(o=>o.value);
   picker.value='ke'; document.querySelector('#startAge').value='0'; start();
   if (startupNotice180()) finishStartup180(false);
   if (tutorialActive180()) endTutorial180('skipped');
   if ($('#modal').open) closeModal();
   s.pending=[]; s.clock.running=false;
   const b = dossier87().birth, result=[];
   const view=document.createElement('main'); document.body.appendChild(view); view.style.cssText='position:absolute;inset:0 0 auto;z-index:99999;background:var(--bg,#242b27)';
   for(const cc of list) {
    b.country=cc; b.city=cities[cc][0];
    for(const level of ['low','mid','high']) {
     b.background=level;
     view.innerHTML=dossierView87();
     const img=view.querySelector('img.dossier-place-art114');
     if(!img) throw new Error(cc+' '+level);
     img.loading='eager'; await img.decode();
     if (!img.clientWidth || img.getBoundingClientRect().right > innerWidth) throw new Error('Ширина досье: '+cc);
     result.push([cc,level,img.getAttribute('src'),img.naturalWidth,img.naturalHeight]);
    }
   }
   return {choices,result};
  },extra);
  for(const [cc,level,src,w,h] of lives.result) {
   assert.equal(src,'dossier-art114/'+cc+'-'+(level==='high'?'affluent':'modest')+'.webp');
   assert.deepEqual([w,h],[960,540]);
  }
  for(const cc of extra) assert.equal(lives.choices.includes(cc),['kz','ke','ar','ae','ph','pe','ng','nz','sg'].includes(cc),cc) /* 598: и sg */;
  if (process.env.SHOT) await page.locator('.dossier-place-art114').first().locator('..').screenshot({path:process.env.SHOT});
  assert.deepEqual(errors,[]);
  console.log('OK: 38 стран, 39 вариантов досье, 3 значка, доступность стран сохранена');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
