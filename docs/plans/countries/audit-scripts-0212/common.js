const fs=require('fs'),path=require('path');
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const ROOT='/home/user/life-side-effects';
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const CC=['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
async function open(browser,{country,age=18,seed=7,width=390,height=844,fresh=true}={}){
  const ctx=await browser.newContext({viewport:{width,height}});
  await ctx.addInitScript(seed=>{let a=seed>>>0;Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};},seed);
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='game.local')return r.abort();
    const rel=decodeURIComponent(u.pathname).replace(/^\/+/,'')||'index.html';const f=path.join(ROOT,rel);
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
    const body=rel==='offline-game.js'?'':fs.readFileSync(f);
    r.fulfill({status:200,body,headers:{'content-type':TYPES[path.extname(f)]||'application/octet-stream'}});});
  const pg=await ctx.newPage();const errors=[];
  pg.on('pageerror',e=>errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  if(country){
    await pg.evaluate(([c,a])=>{for(const [k,v] of [['startAge',String(a)],['country',c]]){const e=document.getElementById(k);if(!e)continue;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));}},[country,age]);
    await pg.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/Родиться/.test(b.textContent)).click());
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await pg.evaluate(()=>{try{if(typeof startupNotice180==='function'&&startupNotice180())finishStartup180(false);if(typeof tutorialActive180==='function'&&tutorialActive180())endTutorial180('skipped');}catch(e){}if($('#modal').open)closeModal();try{localStorage.clear();}catch(e){}});
  }
  return {pg,ctx,errors};
}
module.exports={fs,path,chromium,ROOT,CC,open};
