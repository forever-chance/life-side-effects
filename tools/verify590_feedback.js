// Проверяет переход из игры. Внешние адреса не открывает, файлы и текст никуда не отправляет.
// MOBILE=webkit или chromium. BASE=1 подставляет обработчик выпуска 589.
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const pw=require('playwright'),driver=pw[process.env.MOBILE||'chromium'];
const ver=require('./lib/ver454'),root=path.join(__dirname,'..');
const files=new Set([...require('../offline-assets.json'),'offline-assets.json','offline-worker.js']);
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const base=process.env.BASE==='1'?execFileSync('git',['show',
 (process.env.REF||'e9e3a20f7d6b090f8419d6f9bdb15598122e01d7')+':launch414.js'],{cwd:root}):null;
const types={js:'application/javascript',html:'text/html; charset=utf-8',css:'text/css',json:'application/json',
 webp:'image/webp',png:'image/png',woff2:'font/woff2',svg:'image/svg+xml'};
const received=[];
const server=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(file==='contact'){
  received.push([req.method,req.url]);
  return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Contact</title>');
 }
 if(!files.has(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',types[path.extname(file).slice(1)]||'application/octet-stream');
 res.end(file==='launch414.js'&&base?base:fs.readFileSync(path.join(root,file)));
});
let pass=0,fail=0;
function check(value,label,detail){
 if(value){pass++;return;}
 fail++;console.error('FAIL',label,detail||'');
}
const options='#modal .options button';
const button=(p,re)=>p.locator(options).filter({hasText:re});
async function openReport(p){
 await p.getByRole('button',{name:'Помощь',exact:true}).tap();
 await button(p,/Сообщить о проблеме/i).tap();
 const more=p.locator('#modal details.more420:not([open]) summary');
 if(await more.count())await more.tap();
 await p.waitForSelector('#info414');
}
async function size(p,w,h,large){
 await p.setViewportSize({width:w,height:h});
 const q=await p.evaluate(async big=>{
  localStorage.setItem('life453-font',big?'2':'0');applyCls453();
  oilSetTheme393(big?'day':'night');
  const dialog=document.querySelector('#modal');dialog.scrollTop=dialog.scrollHeight;
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
  const info=document.querySelector('#info414');
  const rows=[...dialog.querySelectorAll('.options button')].map(b=>{
   const r=b.getBoundingClientRect();
   return [Math.floor(r.width),Math.floor(r.height),b.scrollWidth-b.clientWidth];
  });
  return {page:document.documentElement.scrollWidth-innerWidth,dialog:dialog.scrollWidth-dialog.clientWidth,
    info:info.scrollWidth-info.clientWidth,rows,width:innerWidth};
 },large);
 const label=w+'×'+h+(large?' large':' normal');
 check(q.width===w&&q.page<=1&&q.dialog<=1&&q.info<=1,label+' ширина',q);
 check(q.rows.length===4&&q.rows.every(r=>r[0]>=44&&r[1]>=44&&r[2]<=1),label+' кнопки',q.rows);
}
async function test(browser,model,origin,withLife){
 const ctx=await browser.newContext({...pw.devices[model],acceptDownloads:true});
 if(process.env.INF==='off')await ctx.addInitScript(()=>{window.__inf294Off=true;});
 const p=await ctx.newPage(),errors=[];
 p.setDefaultTimeout(25000);
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(origin+'/',{timeout:150000});
  await p.waitForFunction(()=>typeof store304!=='undefined'&&store304.booted);
  if(driver.name()==='webkit')await p.screenshot();
  if(withLife){
   await p.locator('.opts39313[data-for=startAge] [data-v="18"]').tap();
   await p.locator('#country').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await p.selectOption('#country','ng');
   await p.locator('#name').fill('Лея');await p.locator('#name').blur();
   await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await p.locator('.quickStart587').tap();
   await p.waitForFunction(()=>s?.country==='ng'&&s.age===18);
   await p.evaluate(()=>{
    if(startupNotice180())finishStartup180(false);
    if(tutorialActive180())endTutorial180('skipped');
    if(document.querySelector('#modal').open)closeModal();
    s.clock.running=false;render();
   });
  }
  await openReport(p);
  const init=await p.evaluate(()=>({target:url414(),config:feedback414.url,info:infoText414(),apple:apple304()}));
  check(init.apple&&init.target===init.config,'адрес из настроек и мобильный профиль');
  check(await button(p,/Написать/i).count()===Number(!!init.target),'реальный адрес и кнопка');
  const expected=process.env.EXPECT_CONTACT||'https://t.me/lifesideeffectsgame';
  check(init.target===expected,'адрес для выпуска');
  check(!init.info.includes('Лея')&&(withLife?/\(ng\)/.test(init.info):init.info.includes('Жизнь не открыта')),'сведения для отзыва');
  const statuses=await p.evaluate(async()=>{
   const cur='life-offline-'+build414.cache,old='life-offline-317.450';
   const before=await offline414();
   const c=await caches.open(cur),empty=await offline414();
   await (await caches.open(old)).put('./offline-ready',new Response('ready'));
   const fallback=await offline414();
   await c.put('./offline-ready',new Response('ready'));
   const ready=await offline414();
   return {before,empty,fallback,ready,cur,old};
  });
  check(statuses.before===null&&statuses.empty===null,'пустой кэш не считается готовым',statuses);
  check(statuses.fallback===statuses.old&&statuses.ready===statuses.cur,'только завершённые версии',statuses);
  if(!base&&init.target===expected&&expected.startsWith('https://t.me/')){
   // Перехватываем на уровне контекста, чтобы поймать первый запрос новой вкладки.
   const calls=[];
   await ctx.route('https://t.me/**',async route=>{
    const r=route.request();
    calls.push({url:r.url(),method:r.method(),body:r.postData(),ref:r.headers().referer});
    await route.fulfill({contentType:'text/html',body:'<title>Telegram</title>'});
   });
   const write=button(p,/Написать/i);
   check((await write.textContent()).includes('канал игры в Telegram'),'подсказка о канале');
   await size(p,pw.devices[model].viewport.width,pw.devices[model].viewport.height,false);
   const [tab]=await Promise.all([ctx.waitForEvent('page'),write.tap()]);
   await tab.waitForLoadState('load');
   check(calls.length===1&&calls[0].method==='GET'&&calls[0].url===expected&&!calls[0].body&&!calls[0].ref,
     'один запрос в Telegram без данных игры',calls);
   check(p.url()===origin+'/'&&tab.url()===expected&&await tab.evaluate(()=>window.opener===null),
     'канал в отдельной вкладке, игра на месте');
   await tab.close();
  }
  await p.evaluate(()=>{
   closeModal();feedback414.url='mailto:feedback@example.invalid';
   document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a&&a.protocol==='mailto:'){e.preventDefault();window.mail590=a.href;}
   },true);
  });
  await openReport(p);
  const {width:w,height:h}=pw.devices[model].viewport;
  await size(p,w,h,false);await size(p,h,w,true);await size(p,w,h,true);
  // Старая сборка вызывает внешний почтовый обработчик напрямую. Его не запускаем.
  if(!base){
   await button(p,/Написать/i).tap();
   check(await p.evaluate(()=>window.mail590==='mailto:feedback@example.invalid'),'письмо открывается без данных игры');
  }
  await p.evaluate(()=>{
   if(document.querySelector('#modal').open)closeModal();
   feedback414.url=location.origin+'/contact';
  });
  await openReport(p);
  if(withLife){
   await p.evaluate(()=>{
    Object.defineProperty(navigator,'canShare',{configurable:true,value:d=>d.files?.length===1});
    Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{
     const file=d.files[0],j=JSON.parse(await file.text());
     window.share590=j.count===1&&j.lives[0].saveId===s.saveId&&!file.name.includes(s.name);
    }});
   });
   await button(p,/Скачать копию этой жизни/i).tap();
   await p.waitForFunction(()=>window.share590===true);
   check(true,'передача одной жизни в имитацию системного меню');
   await p.evaluate(()=>{if(document.querySelector('#modal').open)closeModal()});
   await openReport(p);
  }
  const count=received.length;
  const [next]=await Promise.all([ctx.waitForEvent('page'),button(p,/Написать/i).tap()]);
  await next.waitForLoadState('load');
  check(next.url()===origin+'/contact'&&await next.evaluate(()=>window.opener===null),'внешняя вкладка изолирована');
  check(p.url()===origin+'/'&&received.length===count+1&&received[count].join(' ')==='GET /contact','один переход без данных, игра на месте',received);
  check(!errors.length,'нет ошибок страницы',errors.slice(0,2));
  console.log(driver.name(),model,withLife?'ng':'start',pass,'ok,',fail,'FAIL');
 }finally{await ctx.close();}
}
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try{
  const idx=read('index.html');
  assert(ver.cache(read('offline-worker.js'),468)&&ver.dv(idx,468));
  for(const f of ['launch414.js','launch414-data.js','ui453-data.js'])assert(ver.fileV(idx,f,590,468)&&files.has(f),f);
  browser=await driver.launch({executablePath:driver.name()==='webkit'?driver.executablePath():process.env.CHROMIUM});
  for(const [model,life] of [['iPhone SE',false],['iPhone 15 Pro',true],['iPhone 17 Pro Max',false]]){
   await test(browser,model,'http://127.0.0.1:'+server.address().port,life);
  }
 }catch(e){console.error(e);fail++;}
 finally{await browser?.close();server.close();console.log(pass+' ok, '+fail+' FAIL');process.exitCode=fail?1:0;}
});
