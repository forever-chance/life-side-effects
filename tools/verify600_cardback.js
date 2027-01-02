// 600: главная кнопка карточки человека без светлой подложки (oil39311.css, .options.stick273). BASE=1 — прежние файлы
// (REF, по умолчанию 5d6328bb), должен падать. INF=off — без браузера.
const fs=require('fs'),path=require('path'),cp=require('child_process'),http=require('http');
const root=path.join(__dirname,'..');let ok=0,fail=0;
const t=(c,m)=>{if(c){ok++;console.log('ok',m)}else{fail++;console.log('FAIL',m)}};
const REF=process.env.REF||'5d6328bb';
const read=f=>process.env.BASE?cp.execSync(`git show ${REF}:${f}`,{cwd:root}).toString():fs.readFileSync(path.join(root,f),'utf8');
const css=read('oil39311.css');
t(/(^|\n)html\.oil393 #modal \.options\.stick273\{background:none\}/.test(css),'oil39311.css: подложка прилипшего главного ряда снята во всех окнах');
t(!/:not\(:has\(\.pic2731\)\) \.options\.stick273/.test(css),'правило больше не исключает карточку с портретом');
const ih=read('index.html');t(/oil39311\.css\?v=600/.test(ih),'?v=600 у oil39311.css');
const v=require('./lib/ver454.js');
t(v.cache(read('offline-worker.js'),478),'кэш поднят');
t(/name:'600'/.test(read('launch414-data.js'))&&/\['600',/.test(read('ui453-data.js')),'build414 и строка «Что нового»');
(async()=>{
 if(process.env.INF!=='off'){
  // Браузер — всегда с файлами рабочей копии; BASE=1 подменяет только oil39311.css (прежний) — подложка должна найтись.
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
  const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const p=path.join(root,u);
   if(!p.startsWith(root)){r.writeHead(404);r.end();return}
   if(process.env.BASE&&u==='/oil39311.css'){r.writeHead(200,{'content-type':'text/css'});r.end(css);return}
   fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(b)})}).listen(0);
  const port=srv.address().port;const {chromium}=require('playwright');const br=await chromium.launch();
  for(const [W,day] of [[390,false],[390,true],[1280,true]]){
   const pg=await br.newPage({viewport:{width:W,height:844},deviceScaleFactor:1});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
   await pg.goto(`http://localhost:${port}/index.html`);
   await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
   const res=await pg.evaluate(day=>{
    try{localStorage.clear()}catch(e){};s=null;intro();document.getElementById('startAge').value='25';start();
    try{if(typeof startupNotice180==='function'&&startupNotice180())finishStartup180(false);if(typeof tutorialActive180==='function'&&tutorialActive180())endTutorial180('skipped');}catch(e){}
    if($('#modal').open)closeModal();s.pending=[];s.clock.running=false;window.save=function(){return true};
    if(day)document.documentElement.classList.add('day');
    const out=[],J=()=>JSON.stringify(s,(k,v)=>k==='clock'||k==='choiceActive'||k==='savedAt'?undefined:v);/* часы окно ставит на паузу само */
    const kin=s.people.filter(p=>p.alive&&/^(Мать|Отец|Бабушка|Дедушка)$/.test(p.role)).slice(0,2);
    const other=['Друг','Партнер','Коллега'].map(r=>{const p=person(r,27);s.people.push(p);return p;});
    for(const p of [...kin,...other]){
     if($('#modal').open)closeModal();
     personDetail(p.id);closeModal();/* первое открытие новой карточки может дописать человека — сверяем второе */
     const snap=J();personDetail(p.id);
     const d=$('#modal'),main=d.querySelector('.main273'),b=main&&[...main.querySelectorAll('button')].find(b=>/Общение и встречи/.test(b.textContent));
     const bg=main?getComputedStyle(main).backgroundColor:'нет .main273';
     out.push({role:p.role,btn:!!b,stick:!!main?.classList.contains('stick273'),pic:!!d.querySelector('.pic2731'),bg,same:J()===snap,diff:(()=>{const a=JSON.parse(snap),b=s,o=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(JSON.stringify(a[k])!==JSON.stringify(b[k]))o.push(k);return o.join(',');})()});
    }
    if($('#modal').open)closeModal();
    return out;
   },day);
   const tag=W+'px'+(day?' день':' ночь');
   t(res.length>=4,tag+': карточек проверено '+res.length);
   for(const r of res){
    t(r.btn&&r.pic,tag+' '+r.role+': «Общение и встречи» и портрет на месте');
    t(r.bg==='rgba(0, 0, 0, 0)',tag+' '+r.role+': без подложки под главной кнопкой ('+r.bg+(r.stick?', sticky':'')+')');
    t(r.same,tag+' '+r.role+': повторная отрисовка не меняет s '+(r.diff||''));
   }
   if(W===390)t(res.some(r=>r.stick),tag+': прилипший ряд (stick273) проверен');
   t(!errs.length,tag+': без ошибок страницы '+errs.slice(0,2).join(' | '));
   await pg.close();
  }
  await br.close();srv.close();
 }
 console.log(`\n${ok} ok, ${fail} FAIL`);process.exit(fail?1:0);
})();
