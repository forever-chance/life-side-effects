// 595: лёгкая эмблема в шапке. BASE=1 — прежние файлы (REF, по умолчанию 7f6b78a2), должен падать. INF=off — без браузера.
const fs=require('fs'),path=require('path'),cp=require('child_process'),http=require('http');
const root=path.join(__dirname,'..');let ok=0,fail=0;
const t=(c,m)=>{if(c){ok++;console.log('ok',m)}else{fail++;console.log('FAIL',m)}};
const read=f=>process.env.BASE?cp.execSync(`git show ${process.env.REF||'7f6b78a2'}:${f}`,{cwd:root}).toString():fs.readFileSync(path.join(root,f),'utf8');
const F='brand/logo-eye-192.webp';
const css=read('oil393.css');
t(/\.brand-logo37 img\{[^}]*content:url\(brand\/logo-eye-192\.webp\)/.test(css),'шапка берёт лёгкую эмблему');
t(fs.existsSync(path.join(root,F))&&fs.statSync(path.join(root,F)).size<40000,'файл на месте и легче 40 КБ');
let assets=[];try{assets=JSON.parse(read('offline-assets.json'))}catch(e){}
t(assets.includes(F),'эмблема в offline-assets.json');
t(/oil393\.css\?v=595/.test(read('index.html')),'?v=595 у oil393.css');
const v=require('./lib/ver454.js');
t(v.cache(read('offline-worker.js'),473),'кэш поднят');
(async()=>{
 if(process.env.INF!=='off'&&!process.env.BASE){
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'};
  const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(b)})}).listen(0);
  const port=srv.address().port;const {chromium}=require('playwright');const br=await chromium.launch();
  const pg=await br.newPage({viewport:{width:390,height:800}});const got=[];
  pg.on('response',r=>{if(/logo-eye/.test(r.url()))got.push(r.url().split('/').pop()+':'+r.status())});
  await pg.goto(`http://localhost:${port}/`);await pg.waitForSelector('.brand-logo37 img');await pg.waitForTimeout(800);
  const w=await pg.$eval('.brand-logo37 img',i=>getComputedStyle(i).content);
  t(/logo-eye-192\.webp/.test(w),'в браузере content — лёгкая эмблема');
  t(got.some(x=>/logo-eye-192\.webp:200/.test(x)),'файл загружен');
  await br.close();srv.close();
 }
 console.log(`\n${ok} ok, ${fail} FAIL`);process.exit(fail?1:0);
})();
