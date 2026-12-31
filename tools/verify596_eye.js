// 596: лёгкий большой глаз (старт и экран новой жизни). BASE=1 — прежние файлы (REF, по умолчанию 7f6b78a2), должен падать. INF=off — без браузера.
const fs=require('fs'),path=require('path'),cp=require('child_process'),http=require('http');
const root=path.join(__dirname,'..');let ok=0,fail=0;
const t=(c,m)=>{if(c){ok++;console.log('ok',m)}else{fail++;console.log('FAIL',m)}};
const read=f=>process.env.BASE?cp.execSync(`git show ${process.env.REF||'25adcb08'}:${f}`,{cwd:root}).toString():fs.readFileSync(path.join(root,f),'utf8');
const F='brand/logo-eye-640.webp';
t(read('game.js').includes('href="brand/logo-eye-640.webp"'),'стартовый экран — лёгкий глаз');
t(read('oil39313.js').includes(":'brand/logo-eye-640.webp';"),'экран новой жизни — лёгкий глаз');
t(fs.existsSync(path.join(root,F))&&fs.statSync(path.join(root,F)).size<200000,'файл на месте и легче 200 КБ');
let assets=[];try{assets=JSON.parse(read('offline-assets.json'))}catch(e){}
t(assets.includes(F),'глаз в offline-assets.json');
const ih=read('index.html');t(/"game\.js\?v=596/.test(ih)&&/oil39313\.js\?v=596/.test(ih),'?v=596 у game.js и oil39313.js');
const v=require('./lib/ver454.js');
t(v.cache(read('offline-worker.js'),474),'кэш поднят');
(async()=>{
 if(process.env.INF!=='off'&&!process.env.BASE){
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'};
  const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(b)})}).listen(0);
  const port=srv.address().port;const {chromium}=require('playwright');const br=await chromium.launch();
  const pg=await br.newPage({viewport:{width:390,height:800}});const got=[];
  pg.on('response',r=>{if(/logo-eye/.test(r.url()))got.push(r.url().split('/').pop()+':'+r.status())});
  await pg.goto(`http://localhost:${port}/`);await pg.waitForSelector('.brand-logo37 img');await pg.waitForTimeout(800);
  const n=await pg.$eval('.bigp39313 img',i=>i.complete&&i.naturalWidth);
  t(n===512,'глаз на экране загружен из лёгкой копии: '+n);
  t(!got.some(x=>/logo-eye-restored/.test(x)),'тяжёлый файл не грузится: '+got.join(' '));
  await br.close();srv.close();
 }
 console.log(`\n${ok} ok, ${fail} FAIL`);process.exit(fail?1:0);
})();
