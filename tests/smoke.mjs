// End-to-end desktop Chromium smoke test. Run with node tests/smoke.mjs.
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const root=resolve(import.meta.dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+(req.url==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root))throw Error();res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}/`;
const profile=await mkdtemp(join(process.env.GYM_TEST_PROFILE_DIR||tmpdir(),'gym-test-'));
const extra=process.env.GYM_TEST_RESTRICTED_ENV==='1'?['--no-sandbox','--disable-breakpad','--disable-crash-reporter']:[];
const chrome=spawn(process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',...extra,'--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:['ignore','ignore','pipe']});
let chromeError=''; chrome.stderr.on('data',d=>chromeError+=d.toString());
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try{
  let port;for(let i=0;i<80;i++){try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];break;}catch{await sleep(100);}}
  assert.ok(port,'Chrome DevTools port: '+chromeError);
  const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0;const pending=new Map();ws.onmessage=event=>{const m=JSON.parse(event.data);if(m.method==='ServiceWorker.workerErrorReported')console.log('SW error',m.params);if(m.id&&pending.has(m.id)){const {r,j}=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result);}};
  const cdp=(method,params={})=>new Promise((r,j)=>{const k=++id;pending.set(k,{r,j});ws.send(JSON.stringify({id:k,method,params}));});
  const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
  const wait=async exp=>{for(let i=0;i<100;i++){if(await evaluate(exp))return;await sleep(100);}throw Error('Timed out: '+exp);};
  const click=sel=>evaluate(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const change=(sel,val,event='input')=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.value=${JSON.stringify(val)};e.dispatchEvent(new Event(${JSON.stringify(event)},{bubbles:true}));})()`);
  await cdp('Page.enable');await cdp('ServiceWorker.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:393,height:852,deviceScaleFactor:1,mobile:true});await cdp('Page.navigate',{url});await wait(`document.querySelector('h1')?.textContent==='Tu entrenamiento'`);
  const fits=()=>evaluate(`document.documentElement.scrollWidth<=window.innerWidth`);assert.ok(await fits(),'Mobile home fits viewport');
  await click('[data-nav=routines]');await click('[data-action=new-routine]');await change('#routine-name','Día A');
  await evaluate(`(()=>{const e=document.querySelector('#routine-add');e.selectedIndex=1;e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await click('#modal button[type=submit]');await wait(`document.body.innerText.includes('Día A')`);
  await click('[data-action=start-routine]');await wait(`document.querySelector('h1')?.textContent==='Día A'`);assert.ok(await fits(),'Mobile training fits viewport');
  await change('[data-field=weight][data-s="0"]','20');await change('[data-field=reps][data-s="0"]','12');await click('[data-action=toggle-set][data-s="0"]');
  assert.equal(await evaluate(`document.querySelector('#set-count').textContent`),'1 series registradas');
  // Reload proves draft persistence.
  await sleep(250);await cdp('Page.reload');await wait(`document.querySelector('[data-action=resume]')!==null`);await click('[data-action=resume]');
  assert.equal(await evaluate(`document.querySelector('[data-field=weight][data-s="0"]').value`),'20');
  await evaluate(`window.confirm=()=>true`);await click('[data-action=finish]');await wait(`document.querySelector('h1')?.textContent==='Historial'`);
  await click('[data-nav=progress]');assert.ok(await evaluate(`document.body.innerText.includes('20 kg')`));assert.equal(await evaluate(`document.querySelectorAll('.chart .point').length`),1);assert.ok(await fits(),'Mobile graph fits viewport');
  assert.ok(await evaluate(`validateImport(JSON.parse(JSON.stringify(state)))`),'Exported state validates');assert.equal(await evaluate(`validateImport({version:1})`),false);
  await click('[data-nav=routines]');await click('[data-action=start-routine]');assert.equal(await evaluate(`document.querySelector('[data-field=weight][data-s="0"]').value`),'20');
  await click('[data-action=cancel-draft]');await wait(`document.querySelector('h1')?.textContent==='Tu entrenamiento'`);
  console.log('PASS: routine creation, session registration, draft persistence, history, progression, previous weight');
  // Confirm all static files are cached and app reloads offline.
  console.log('Service worker:',await evaluate(`navigator.serviceWorker.register('./sw.js').then(r=>({scope:r.scope,active:r.active?.state,installing:r.installing?.state})).catch(e=>({error:String(e)}))`));
  console.log('Asset status:',await evaluate(`Promise.all(['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'].map(async p=>[p,(await fetch(p)).status]))`));
  try{await wait(`navigator.serviceWorker.controller!==null`);}catch(e){console.log('SW diagnostic',await evaluate(`Promise.all([navigator.serviceWorker.getRegistrations().then(rs=>rs.map(r=>({active:r.active?.state,waiting:r.waiting?.state,installing:r.installing?.state}))),caches.keys().catch(e=>String(e))])`));console.log(chromeError);throw e;}
  await cdp('Network.enable');await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await cdp('Page.reload');await wait(`document.querySelector('h1')?.textContent==='Tu entrenamiento'`);
  await click('[data-nav=progress]');assert.ok(await evaluate(`document.body.innerText.includes('20 kg')`));
  console.log('PASS: routine creation, session registration, draft persistence, history, progression, previous weight, offline reload');
}finally{ws?.close();chrome.kill();server.close();}
