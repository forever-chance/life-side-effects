// 593: внешность по происхождению. С индексом; INF=off по умолчанию не нужен (денег нет). BASE=1 — без файлов 593, должен падать.
const path=require('path'),fs=require('fs'),http=require('http');const {chromium}=require('playwright');
const root=path.join(__dirname,'..');let ok=0,fail=0;const t=(c,m)=>{if(c){ok++;console.log('ok',m)}else{fail++;console.log('FAIL',m)}};
const ver=require('./lib/ver454.js');
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}let b=d;if((process.env.BASE||q.url.includes('strip=1'))&&f.endsWith('index.html'))b=Buffer.from(d.toString().replace(/<script src="portraits593[^"]*"><\/script>/g,''));r.writeHead(200);r.end(b)})}).listen(0);
(async()=>{const port=srv.address().port;const b=await chromium.launch();
 const born=async(F,cc)=>{const p=await b.newPage();await p.addInitScript(f=>{window.__portrait593On=f},F);await p.goto(`http://localhost:${port}/index.html`);await p.waitForTimeout(1500);
  await p.evaluate(cc=>{const c=document.querySelector('#country');c.value=cc;c.dispatchEvent(new Event('change'));[...document.querySelectorAll('button')].find(x=>/Родиться/i.test(x.textContent)).click()},cc);await p.waitForTimeout(1200);return p};
 const p=await born(true,'ke');
 const r=await p.evaluate(()=>{const miss=[];const all=new Set();for(const d of Object.values(demography165||{})){for(const k of Object.keys(d.base||{}))all.add(k);for(const c of Object.values(d.cities||{}))for(const k of Object.keys(c))all.add(k)}
  for(const l of Object.values(origins17||{}))for(const k of l)all.add(k);
  for(const o of all)if(!(typeof portraitProfile593==='function'&&portraitProfile593(o)))miss.push(o);
  const dist={};for(const o of ['кикуйю','йоруба','зулусское','индийское','китайское','русское']){const c={};for(let i=0;i<60;i++){const q=person('Знакомый',30,i%2?'f':'m','ke');q.origins=[o];delete q.portrait33;assignPortrait33(q);const a=portraitAsset33(q);const k=a.tone+(a.style==='east-asian'?'E':'');c[k]=(c[k]||0)+1}dist[o]=c}
  return {miss,dist,n:all.size}});
 t(r.miss.length===0,'профиль у каждого происхождения игры ('+r.n+')'+(r.miss.length?': нет '+r.miss.join(', '):''));
 const only=(o,k)=>Object.keys(r.dist[o]).every(x=>k.includes(x));
 t(only('кикуйю',['deep'])&&only('йоруба',['deep'])&&only('зулусское',['deep']),'народы Африки — только тёмные портреты');
 t(only('индийское',['medium','deep']),'индийское — смуглые и тёмные, без восточноазиатских черт');
 t(only('китайское',['lightE','mediumE']),'китайское — восточноазиатские черты');
 t(only('русское',['light']),'русское — светлые');
 console.log(JSON.stringify(r.dist));
 // без флага — как без файлов: s побайтово при одном зерне
 const snap=async (F,strip)=>{const q=await b.newPage();await q.addInitScript(f=>{window.__portrait593On=f;let n=0;Math.random=()=>{n=(n*9301+49297)%233280;return n/233280};Date.now=()=>1767225600000},F);
  await q.goto(`http://localhost:${port}/index.html${strip?'?strip=1':''}`);await q.waitForTimeout(1200);
  const s=await q.evaluate(()=>{const c=document.querySelector('#country');c.value='ke';c.dispatchEvent(new Event('change'));[...document.querySelectorAll('button')].find(x=>/Родиться/i.test(x.textContent)).click();if(typeof toggleClock==='function'&&s.clock&&s.clock.running)toggleClock();return JSON.stringify((s.people||[]).map(p=>[p.id,p.portrait33&&p.portrait33.id]))});await q.close();return s};
 const a=await snap(false),bb=await snap(false,true);t(a===bb&&!process.env.BASE,'без флага — портреты как без файлов 593');
 const fl=await snap(true);t(fl!==a&&!process.env.BASE,'с флагом портреты родни другие (проверка флага)');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 t(/portraits593\.js\?v=593/.test(html)&&!process.env.BASE,'файлы подключены');
 t(ver.cache(fs.readFileSync(path.join(root,'offline-worker.js'),'utf8'),471),'кэш поднят');
 await b.close();srv.close();console.log(`\n${ok} ok, ${fail} FAIL`);process.exit(fail?1:0)})();
