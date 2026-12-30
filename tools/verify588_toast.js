// Проверка сообщения о неудачной загрузке в реальном интерфейсе.
// MOBILE=webkit, INF=off, BASE=1 (стили до 588), SHOTS=папка.
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { execFileSync } = require('node:child_process');
const versions = require('./lib/ver454'), engine = require('playwright')[process.env.MOBILE || 'chromium'];
const root = path.resolve(__dirname, '..'), shots = process.env.SHOTS;
const asset = f => fs.readFileSync(path.join(root,f), 'utf8');
const css = 'oil39317.css';
const old = process.env.BASE === '1' ? execFileSync('git',['show',
  (process.env.REF || '1a55e1add0fd14506b147b0867be2f325680ae56') + ':' + css], { cwd:root }) : null;
const files = new Set([...require('../offline-assets.json'),'offline-assets.json','offline-worker.js']);
const types = {js:'application/javascript', html:'text/html; charset=utf-8', css:'text/css',
 json:'application/json', webp:'image/webp', png:'image/png', svg:'image/svg+xml', woff2:'font/woff2'};
const server = http.createServer((req,res)=>{
 const f = decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1)) || 'index.html';
 if (!files.has(f)) return res.writeHead(404).end();
 res.setHeader('Content-Type',types[path.extname(f).slice(1)] || 'application/octet-stream');
 res.end(old && f===css ? old : fs.readFileSync(path.join(root,f)));
});
let good=0,bad=0;
function check(ok,label,extra=''){
 if(ok) good++;
 else {bad++; console.error('FAIL',label,extra);}
}
async function inspect(p,width,height,theme,large,step){
 await p.setViewportSize({width,height});
 const result=await p.evaluate(async ({theme,large})=>{
  oilSetTheme393(theme);
  localStorage.setItem('life453-font',large?'2':'0');
  applyCls453();
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
  toast('Не удалось подготовить игру для офлайна. Попробуйте снова с интернетом.');
  const t=document.querySelector('body > .toast'),fab=document.querySelector('.fab39317');
  const st=getComputedStyle(t),r=t.getBoundingClientRect(),b=fab.getBoundingClientRect();
  const lum=color=>color.match(/[\d.]+/g).slice(0,3).reduce((sum,n,i)=>{
   const x=n/255;
   return sum+[0.2126,0.7152,0.0722][i]*(x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
  },0);
  const a=lum(st.color),c=lum(st.backgroundColor);
  const hit=b.width>0 && fab.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
  return {contrast:(Math.max(a,c)+0.05)/(Math.min(a,c)+0.05),mobile:b.width>0,hit,
   gap:b.top-r.bottom,visible:r.left>=0 && r.right<=innerWidth+0.5 && r.top>=0 && r.bottom<=innerHeight &&
    t.scrollWidth<=t.clientWidth+1 && t.scrollHeight<=t.clientHeight+1 && t.getAttribute('role')==='status',
   pass:st.pointerEvents==='none',current:document.documentElement.classList.contains('day'),
   width:innerWidth,large:document.documentElement.classList.contains('fs453-2')};
 },{theme,large});
 const label=width+' '+theme+' '+(large?'large':'normal');
 check(result.current===(theme==='day') && result.large===large && result.width===width,label+' тема и ширина',result);
 check(result.contrast>=4.5,label+' контраст',result.contrast);
 check(result.visible,label+' статус целиком в пределах экрана');
 check(result.pass,label+' сообщение не перехватывает нажатия');
 check(width>700 ? !result.mobile : result.mobile && result.hit && result.gap>=8,label+' кнопка времени',result.gap);
 console.log(label,'contrast',result.contrast.toFixed(2),'gap',result.mobile?result.gap:'—');
 if(shots && step) {
  fs.mkdirSync(shots,{recursive:true});
  await p.screenshot({path:path.join(shots,engine.name()+'-'+theme+'-'+width+'.png')});
 }
}
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try {
  check(versions.cache(asset('offline-worker.js'),466),'кэш');
  for(const f of [css,'launch414-data.js','ui453-data.js'])check(versions.fileV(asset('index.html'),f,588,466)&&files.has(f),f);
  browser=await engine.launch({executablePath:engine.name()==='webkit'?engine.executablePath():process.env.CHROMIUM});
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:2});
  if(process.env.INF==='off')await ctx.addInitScript(()=>{window.__inf294Off=true});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/',{timeout:150000});
  await p.waitForFunction(()=>typeof store304!=='undefined'&&store304.booted);
  await p.locator('.opts39313[data-for=startAge] [data-v="18"]').tap();
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  if(engine.name()==='webkit') await p.screenshot();
  await p.locator('#country').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await p.selectOption('#country','ng');
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await p.locator('.quickStart587').tap();
  await p.waitForFunction(()=>s?.country==='ng'&&s.age===18);
  await p.evaluate(()=>{
   if(startupNotice180())finishStartup180(false);
   if(tutorialActive180())endTutorial180('skipped');
   if(document.querySelector('#modal').open)closeModal();
   s.clock.running=false;render();
  });
  await p.waitForSelector('.fab39317:visible');
  for(const [w,h] of [[390,844],[320,568],[568,320],[700,820],[844,390],[1280,820]]){
   for(const theme of ['night','day'])for(const large of [false,true])await inspect(p,w,h,theme,large,!large&&w===390);
  }
  check(!errors.length,'ошибки страницы',errors.slice(0,3));
 }catch(e){console.error(e);bad++;}
 finally{await browser?.close();server.close();console.log(good+' ok, '+bad+' FAIL');process.exitCode=bad?1:0;}
});
