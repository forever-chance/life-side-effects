// Проверка установки, когда браузер не обещает постоянное хранение.
'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const source = fs.readFileSync(process.env.GAME || require.resolve('../offline-game.js'), 'utf8');
async function run(storage, {ready=true, service=true, cache=true}={}) {
 let message, requested=false;
 const active = {state:'activated', postMessage(cmd, [port]){
  assert.equal(cmd,'prepare-offline'); requested=true;
  port.postMessage(true);
 }};
 const reg = {active, update: async()=>{}};
 const serviceWorker = service && {register:async()=>reg, ready:Promise.resolve(reg)};
 const caches = cache && {match:async (url, opts)=>{
  assert.equal(url,'./offline-ready');
  assert.equal(opts.cacheName,'life-offline-test');
  return ready;
 }};
 await vm.runInNewContext(source+'\nprepareOffline122()', {
  about(){}, navigator:{storage, serviceWorker}, window:{caches}, caches,
  setTimeout, clearTimeout, MessageChannel, build414:{cache:'test'}, toast:t=>{message=t;}
 });
 assert.equal(requested, Boolean(service && cache));
 return message;
}
(async()=>{
 const ok = 'Игра готова к запуску без интернета.';
 let calls = 0;
 for(const storage of [undefined, {}, {persist:async()=>false},
  {persist:async()=>{throw Error('refused');}}, {persist(){throw Error('refused');}},
  {persist:async()=>{calls++;return true;}}]) assert.equal(await run(storage),ok);
 assert.equal(calls,1);
 assert.match(await run(undefined,{ready:false}),/прервалось/);
 for (const opts of [{service:false},{cache:false}]) assert.match(await run(undefined,opts),/не поддерживает/);
 console.log('OK: 9 сценариев установки и отказа в постоянном хранении');
})().catch(err=>{console.error(err);process.exitCode=1;});
