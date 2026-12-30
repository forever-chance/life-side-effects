// Проверяем настоящий prepareOffline122 с управляемыми переходами воркера.
// BASE=1 воспроизводит зависание на версии 317.465 без минутной паузы.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'), versions=require('./lib/ver454');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const source=process.env.BASE==='1'?execFileSync('git',['show',
 (process.env.REF||'1a55e1add0fd14506b147b0867be2f325680ae56')+':offline-game.js'],{cwd:root,encoding:'utf8'}):read('offline-game.js');
const ok='Игра готова к запуску без интернета.';
const fail='Не удалось подготовить игру для офлайна. Попробуйте снова с интернетом.';
const partial='Скачивание прервалось. Нажмите кнопку ещё раз, чтобы продолжить.';
async function trial({slot='active',state='activated',next=[],ack=true,marker=true,end=ok,sent=1}){
 const messages=[],calls=[],lookups=[],changes=new Set(),reg={update:async()=>{}};
 let persist=0;
 const old={state:'activated',postMessage(){calls.push('old')}};
 const worker={state,postMessage(cmd,[port]){
  calls.push(cmd);
  if(ack!==null)port.postMessage(ack);
 },addEventListener(key,fn){
  if(key!=='statechange')return;
  changes.add(fn);
  queueMicrotask(()=>{
   for(const to of next){
    worker.state=to;
    if(to==='activated'||to==='activating'){reg[slot]=null;reg.active=worker;}
    for(const f of changes)f();
   }
  });
 },removeEventListener(key,fn){if(key==='statechange')changes.delete(fn)}};
 if(slot!=='active')reg.active=old;
 reg[slot]=worker;
 const serviceWorker={register:async()=>reg,ready:Promise.resolve(reg),controller:reg.active};
 const caches={match:async(url,opt)=>{lookups.push([url,opt.cacheName]);return marker}};
 await vm.runInNewContext(source+'\nprepareOffline122()',{
  about(){},toast:t=>messages.push(t),MessageChannel,window:{caches},caches,
  build414:{cache:'317.test'},navigator:{serviceWorker,storage:{persist:async()=>{persist++}}},
  setTimeout:f=>setTimeout(f,100),clearTimeout
 });
 assert.equal(messages.at(-1),end);
 assert.deepEqual(calls,sent?['prepare-offline']:[]);
 assert.deepEqual(lookups,(sent&&ack)?[['./offline-ready','life-offline-317.test']]:[]);
 assert.equal(persist,end===ok?1:0);
 assert.equal(changes.size,0);
}
(async()=>{
 const index=read('index.html');
 assert(versions.cache(read('offline-worker.js'),467)&&versions.dv(index,467));
 for(const f of ['offline-game.js','launch414-data.js','ui453-data.js']){
  assert(versions.fileV(index,f,589,467)&&require('../offline-assets.json').includes(f),f);
 }
 const cases=[
  ['activated',{}],
  ['WebKit: активный воркер отвечает в состоянии activating',{state:'activating'}],
  ['обновление со старым активным воркером',{slot:'installing',state:'installing',next:['installed','activating','activated']}],
  ['новый воркер отвечает до события activated',{slot:'waiting',state:'installed',next:['activating']}],
  ['воркер заменён',{slot:'installing',state:'installing',next:['redundant'],end:fail,sent:0}],
  ['воркер так и не активирован',{slot:'waiting',state:'installed',end:fail,sent:0}],
  ['ответ есть, маркера этой версии нет',{state:'activating',marker:false,end:partial}],
  ['ошибка при скачивании',{ack:false,end:partial}],
  ['нет ответа от воркера',{ack:null,end:partial}]
 ];
 let failed=0;
 for(const [label,opts] of cases){
  try{await trial(opts);console.log('ok',label)}
  catch(e){failed++;console.error('FAIL',label,e.message)}
 }
 console.log(cases.length-failed,'ok,',failed,'FAIL');
 if(failed)process.exitCode=1;
})().catch(err=>{console.error(err);process.exitCode=1});
