// 591: превью ссылки и отступ названия на экране новой жизни. BASE=1 — прежние файлы, должен падать.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=path.join(__dirname,'..');let ok=0,fail=0;
const t=(c,m)=>{if(c){ok++;console.log('ok',m)}else{fail++;console.log('FAIL',m)}};
const read=f=>process.env.BASE?cp.execSync(`git show ${process.env.REF||'14d032b1'}:${f}`,{cwd:root}).toString():fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html');
const meta=p=>{const m=html.match(new RegExp('<meta (?:property|name)="'+p+'" content="([^"]*)"'));return m&&m[1]};
const D='Череда случайностей между роддомом и разделом наследства.';
t(meta('description')===D,'description — новый слоган');
t(meta('og:description')===D,'og:description');
t(meta('og:title')==='Побочные эффекты жизни','og:title');
const img=meta('og:image');t(img&&/^https:\/\//.test(img),'og:image абсолютный');
t(img&&fs.existsSync(path.join(root,img.replace(/^https:\/\/[^/]+\/life-side-effects\//,''))),'файл картинки на месте');
t(meta('twitter:card')==='summary_large_image','twitter:card');
let assets=[];try{assets=JSON.parse(read('offline-assets.json'))}catch(e){}
t(assets.includes('brand/share-591.jpg'),'картинка в offline-assets.json');
const css=read('oil39313.css');
t(/@media \(min-width:761px\)\{[^}]*\.ttl39313\{margin-left:clamp\(/.test(css),'отступ названия на широком экране');
const v=require('./lib/ver454.js');
t(v.cache(read('offline-worker.js'),472),'кэш поднят');
console.log(`\n${ok} ok, ${fail} FAIL`);process.exit(fail?1:0);
