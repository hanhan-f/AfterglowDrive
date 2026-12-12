// 用 Chromium 的 WebGL 渲染正式产物，微信设备 API 由本地测试替身提供。
import {spawn} from 'node:child_process';
import {mkdtemp, readFile, realpath, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename, dirname, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const browser = process.argv[2];
if (!browser) throw Error('请传入 Chromium 或 Edge 可执行文件路径');
const dir=await mkdtemp(join(tmpdir(),'afterglow-webgl-'));
const fixture=join(dir,'game.html');
const root=new URL('../',import.meta.url).href;
await writeFile(fixture,'<!doctype html><meta charset="utf-8"><style>*{margin:0}</style><body>');
const child=spawn(browser,['--headless','--no-first-run','--disable-extensions','--no-default-browser-check',
  '--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files',
  '--user-data-dir='+join(dir,'profile')],{stdio:'ignore',windowsHide:true});
let id=0, pending=new Map(), socket;
async function connect() {
  for(let attempt=0;attempt<100;attempt++) {
    if(child.exitCode!==null) throw Error('浏览器启动失败 '+child.exitCode);
    const info=await readFile(join(dir,'profile','DevToolsActivePort'),'utf8').catch(()=>null);
    if(info) {
      const [port,path]=info.trim().split(/\\r?\\n/);
      socket=new WebSocket('ws://127.0.0.1:'+port+path);
      await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
      socket.onmessage=event=>{
        const msg=JSON.parse(event.data), done=pending.get(msg.id);
        if(done){pending.delete(msg.id);done(msg);}
      };
      return;
    }
    await new Promise(r=>setTimeout(r,150));
  }
  throw Error('浏览器没有启动本地调试接口');
}
function command(method,params={},sessionId) {
  const seq=++id;
  return new Promise((res,rej)=>{
    const timer=setTimeout(()=>{pending.delete(seq);rej(Error(method+' 超时'));},30000);
    pending.set(seq,msg=>{clearTimeout(timer);msg.error?rej(Error(msg.error.message)):res(msg.result);});
    socket.send(JSON.stringify({id:seq,method,params,sessionId}));
  });
}
function setup(root,useWebGL1,desktop) {
  const nativeNow=Date.now;
  let time=nativeNow(), serial=0, screen;
  const frames=new Map(), callbacks={}, store=new Map(), labels=new Map(), errors=[], images=[];
  const stock=()=>({levels:{brake:0,steering:0,engine:0,paintwork:0},paint:null});
  store.set('afterglow.minigame.profile.v1',{receipt:null,profile:{
    id:'local',schemaVersion:3,revision:0,balance:40,selected:'sedan',owned:['sedan.vehicle'],
    loadouts:{sedan:stock(),trail:stock()},best:{endless:0,timed:0},
  }});
  Date.now=()=>time;
  window.requestAnimationFrame=fn=>{const id=++serial;frames.set(id,fn);return id;};
  window.cancelAnimationFrame=id=>frames.delete(id);
  const record=(...args)=>errors.push(args.map(x=>x?.stack || String(x)).join(' '));
  console.error=record; window.addEventListener('error',e=>record(e.error || e.message));
  const original=CanvasRenderingContext2D.prototype.fillText;
  const drawImage=CanvasRenderingContext2D.prototype.drawImage, held=new Set();
  CanvasRenderingContext2D.prototype.drawImage=function(img,...args) {
    const match=img.src?.match(/controls\/([\w-]+)-pressed\.png$/);
    if(match)held.add(match[1]);
    return drawImage.call(this,img,...args);
  };
  const clear=CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect=function(...args){
    labels.clear();
    held.clear();
    return clear.apply(this,args);
  };
  CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...rest) {
    const pos=this.getTransform().transformPoint(new DOMPoint(x,y));
    labels.set(label,{clientX:pos.x,clientY:pos.y,identifier:1});
    return original.call(this,label,x,y,...rest);
  };
  const wx=window.wx={
    getDeviceInfo:()=>({platform:desktop?'windows':'ios'}),
    createCanvas:()=>{const c=document.createElement('canvas');if(!screen){screen=c;document.body.append(c);}return c;},
    createImage:()=>{const img=new Image();images.push(img);return img;},getWindowInfo:()=>({
      windowWidth:736,windowHeight:360,pixelRatio:1,safeArea:{left:0,top:44,right:360,bottom:716}
    }),
    getMenuButtonBoundingClientRect:()=>({left:264,right:350,top:48,bottom:80}),
    getFileSystemManager:()=>({readFile:({filePath,success,fail})=>fetch(root+filePath).then(r=>r.arrayBuffer()).then(data=>success({data})).catch(fail)}),
    getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v)),
    createInnerAudioContext:()=>({play(){},stop(){},destroy(){}}),
    loadSubpackage:o=>{o.success();o.complete();},setPreferredFramesPerSecond(){},
    showModal:o=>record(o.content),showLoading(){},hideLoading(){},
  };
  const desktopEvents=desktop?['KeyDown','KeyUp','MouseDown','MouseMove','MouseUp']:[];
  for(const name of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show','WindowResize',...desktopEvents]){
    wx['on'+name]=fn=>(callbacks[name]??=[]).push(fn);
    wx['off'+name]=fn=>{callbacks[name]=(callbacks[name]||[]).filter(cb=>cb!==fn);};
  }
  function event(name,info) {for(const cb of callbacks[name]||[])cb(info);}
  window.testGame={
    errors, labels, event, images, held,
    step(n=1,ms=20){for(let i=0;i<n;i++){time+=ms;const batch=Array.from(frames.values());frames.clear();batch.forEach(fn=>fn(time));}},
    click(label){
      const p=labels.get(label);if(!p)throw Error('缺少按钮 '+label);
      if(desktop){
        const mouse={button:0,x:p.clientX,y:p.clientY};
        event('MouseDown',mouse);event('MouseUp',mouse);
      } else {event('TouchStart',{changedTouches:[p]});event('TouchEnd',{changedTouches:[p]});}
    },
    pixels(){const gl=screen.getContext(useWebGL1?'webgl':'webgl2');
      const bytes=new Uint8Array(screen.width*screen.height*4);
      gl.readPixels(0,0,screen.width,screen.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      const colors=new Set();for(let i=0;i<bytes.length;i+=40)colors.add(bytes[i]*65536+bytes[i+1]*256+bytes[i+2]);
      return colors.size;
    }
  };
}
try {
  await connect();
  const {targetId}=await command('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await command('Target.attachToTarget',{targetId,flatten:true});
  await command('Page.navigate',{url:pathToFileURL(fixture).href},sessionId);
  async function evaluate(expression) {
    const {result,exceptionDetails}=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId);
    if(exceptionDetails)throw Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  }
  async function preview(name) {
    const folder=process.env.AFTERGLOW_PREVIEW_DIR;
    if(!folder)return;
    const png=await evaluate('testGame.step();document.querySelector("canvas").toDataURL()');
    await writeFile(join(folder,name+'.png'),Buffer.from(png.split(',')[1],'base64'));
  }
  await evaluate('new Promise(r=>document.readyState==="complete"?r():addEventListener("load",r,{once:true}))');
  const desktop=process.argv.includes('--desktop');
  await evaluate('document.head.appendChild(Object.assign(document.createElement("base"),{href:'+JSON.stringify(root)+'}));('+setup.toString()+')('+JSON.stringify(root)+','+process.argv.includes('--webgl1')+','+desktop+')');
  const bundle=await readFile(new URL('../runtime/afterglow.js',import.meta.url),'utf8');
  const glVersion = process.argv.includes('--webgl1') ? 'undefined' : 'window.WebGL2RenderingContext';
  await evaluate('new Function("window","document","self","WebGL2RenderingContext",'+JSON.stringify(bundle)+')(undefined,undefined,undefined,'+glVersion+')');
  for(let i=0;i<60;i++) {
    if(await evaluate('testGame.step(); testGame.labels.has("开始驾驶") || testGame.errors.length>0'))break;
    await new Promise(r=>setTimeout(r,100));
  }
  assert.deepEqual(await evaluate('testGame.errors'),[]);
  assert.equal(await evaluate('testGame.labels.has("开始驾驶")'),true);
  assert.equal(await evaluate('testGame.labels.has("落日公路") || testGame.labels.has("AFTERGLOW DRIVE")'),false);
  // 横屏窗口与竖屏安全区同时返回时，开始按钮及钱包仍在右侧。
  assert.ok(await evaluate('testGame.labels.get("开始驾驶").clientX>580 && testGame.labels.get("40 里程币").clientX>490'));
  // 仅胶囊和安全区更新，没有后续 resize；应用应自动采用稳定后的坐标。
  await evaluate(`wx.getWindowInfo=()=>({windowWidth:736,windowHeight:360,pixelRatio:1});
    wx.getMenuButtonBoundingClientRect=()=>({left:640,right:726,top:12,bottom:48});testGame.step(2,500)`);
  const wallet=await evaluate('testGame.labels.get("40 里程币")');
  assert.ok(wallet.clientX>736/2 && wallet.clientX<640);
  assert.ok(Math.abs(wallet.clientY-30)<0.5);
  assert.ok(await evaluate('testGame.step(); testGame.pixels()')>100);
  await evaluate('testGame.click("车库"); testGame.step();');
  assert.deepEqual(await evaluate('testGame.labels.get("40 里程币")'),wallet);
  assert.equal(await evaluate('testGame.labels.has("车身尺寸") && testGame.labels.has("当前驾驶车辆")'),true);
  await evaluate('Promise.all(testGame.images.map(img=>img.decode()))');
  assert.ok(await evaluate('testGame.step(); testGame.pixels()')>100);
  await preview('garage');
  await evaluate('testGame.click("灯光预览");testGame.step();testGame.click("改装与车漆");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("改装总览") && testGame.labels.has("制动减速度")'),true);
  assert.equal(await evaluate('testGame.labels.has("极速") && testGame.labels.has("187 km/h")'),true);
  await preview('workshop');
  await evaluate('testGame.click("车身涂装");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("车身涂装升级") && testGame.labels.has("已应用原厂车漆")'),true);
  await preview('paintwork');
  await evaluate('testGame.click("← 总览");testGame.step();testGame.click("引擎");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("引擎升级")'),true);
  assert.equal(await evaluate('testGame.labels.has("7 → 7.1 m/s²") && testGame.labels.has("187 → 194 km/h")'),true);
  const prices=[3,5,7,10,15];
  let balance=40;
  for(const [index,price] of prices.entries()) {
    const label='升级至 Lv.'+(index+1)+' · '+price+' 币';
    await evaluate('testGame.click('+JSON.stringify(label)+')');
    balance-=price;
    assert.ok(await evaluate('testGame.step();testGame.labels.has("Lv.'+(index+1)+'") && testGame.labels.has("'+balance+' 里程币")'));
  }
  assert.ok(await evaluate('testGame.labels.has("已达最高等级") && !testGame.labels.has("目标等级")'));
  await evaluate('testGame.click("返回车库");testGame.step();testGame.click("厢式货车");testGame.step(50,40)');
  assert.equal(await evaluate('testGame.labels.has("公路车流车型") && testGame.labels.has("7.30 m")'),true);
  await evaluate(`wx.getMenuButtonBoundingClientRect=()=>({left:743,right:830,top:12,bottom:44});
    testGame.event("WindowResize",{windowWidth:844,windowHeight:390});testGame.step()`);
  assert.equal(await evaluate('document.querySelector("canvas").width'),844);
  await evaluate(`wx.getWindowInfo=()=>({windowWidth:844,windowHeight:390,pixelRatio:1,safeArea:{left:47,right:797,top:0,bottom:369}});
    testGame.step(2,500)`);
  const garageWallet=await evaluate('testGame.labels.get("0 里程币")');
  assert.ok(garageWallet.clientX<743 && Math.abs(garageWallet.clientY-28)<1);
  await evaluate('testGame.click("公路轿车");testGame.step(50,40);testGame.click("改装与车漆");testGame.step();testGame.click("制动");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("制动升级") && testGame.labels.has("升级需 3 币 · 还差 3 币")'),true);
  await evaluate(`testGame.click("返回车库");testGame.step();
    wx.getWindowInfo=()=>({windowWidth:736,windowHeight:360,pixelRatio:1});
    wx.getMenuButtonBoundingClientRect=()=>({left:640,right:726,top:12,bottom:48});testGame.event("WindowResize");testGame.step()`);
  await evaluate('testGame.click("返回主菜单");testGame.step()');
  await evaluate('testGame.click("限时挑战");testGame.step();testGame.click("开始驾驶");testGame.step(3,110);');
  assert.equal(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("剩余 60 秒"))'),true);
  await evaluate('testGame.event("Hide"); testGame.event("Show"); testGame.step();');
  assert.equal(await evaluate('testGame.labels.has("继续驾驶")'),true);
  await evaluate('testGame.click("继续驾驶");testGame.step()');
  if(desktop) {
    await evaluate('testGame.event("KeyDown",{code:"KeyW",key:"w"});testGame.event("KeyDown",{code:"ArrowLeft",key:"ArrowLeft"});testGame.step()');
    assert.deepEqual(await evaluate('[...testGame.held].sort()'),['accelerator','steer-left']);
    await evaluate('testGame.event("KeyUp",{code:"ArrowLeft"});testGame.event("MouseDown",{button:0,x:153,y:310});testGame.step()');
    assert.deepEqual(await evaluate('[...testGame.held].sort()'),['accelerator','steer-right']);
    await evaluate('testGame.event("MouseUp",{button:0,x:360,y:160})');
  } else await evaluate('testGame.event("TouchStart",{changedTouches:[{identifier:2,clientX:690,clientY:310}]})');
  await evaluate('testGame.step(3,1000)');
  assert.equal(await evaluate('testGame.labels.has("起步")'),true);
  const speed=()=>evaluate('Number([...testGame.labels.keys()].find(s=>s.endsWith(" km/h")).split(" ")[0])');
  const before=await speed();
  await evaluate('testGame.step(4,100);');
  const held=await speed();
  assert.ok(held>before);
  if(desktop){
    await evaluate('testGame.event("KeyUp",{code:"KeyW"});testGame.event("KeyDown",{key:"S"});testGame.step()');
    assert.deepEqual(await evaluate('[...testGame.held]'),['brake']);
  } else await evaluate('testGame.event("TouchEnd",{changedTouches:[{identifier:2,clientX:690,clientY:310}]})');
  await evaluate('testGame.step(4,100)');
  assert.ok(await speed()<held);
  if(desktop) {
    await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step();testGame.click("继续驾驶");testGame.step()');
    assert.deepEqual(await evaluate('[...testGame.held]'),[]);
  }
  assert.deepEqual(await evaluate('testGame.errors'),[]);
  console.log('WebGL 冒烟通过：菜单、公路、车库、改装、限时驾驶、切后台与恢复。');
} finally {
  if(socket?.readyState===1) await command('Browser.close').catch(()=>{});
  socket?.close();
  child.kill();
  const tempRoot=await realpath(tmpdir()), target=await realpath(dir);
  if(dirname(target)===tempRoot && basename(target).startsWith('afterglow-webgl-')) {
    await rm(target,{recursive:true,force:true,maxRetries:6,retryDelay:150});
  }
}
