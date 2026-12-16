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
function setup(root,useWebGL1,desktop,packs) {
  const nativeNow=Date.now;
  let time=nativeNow(), serial=0, screen;
  const frames=new Map(), callbacks={}, store=new Map(), labels=new Map(), errors=[], images=[];
  const stock=()=>({levels:{brake:0,steering:0,engine:0,paintwork:0},paint:null});
  store.set('afterglow.minigame.profile.v1',{receipt:null,profile:{
    id:'local',schemaVersion:3,revision:0,balance:40,selected:'sedan',owned:['sedan.vehicle'],
    loadouts:{sedan:stock(),trail:stock()},best:{endless:0,timed:0},
  }});
  Date.now=()=>time;
  const random=Math.random;
  Math.random=()=>window.testGame?.randomSequence?.shift() ?? window.testGame?.fixedRandom ?? random();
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
  let hudContext;
  const layerLabels=new WeakMap();
  CanvasRenderingContext2D.prototype.clearRect=function(...args){
    // 特技动画单独刷新时保留驾驶层的读数和按键状态。
    if (this===hudContext || !hudContext) {
      labels.clear();
      held.clear();
    } else {
      for (const key of layerLabels.get(this)??[]) labels.delete(key);
      layerLabels.set(this,new Set());
    }
    return clear.apply(this,args);
  };
  CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...rest) {
    if(label==='开始驾驶' || String(label).endsWith(' km/h')) hudContext=this;
    layerLabels.get(this)?.add(label);
    const matrix=this.getTransform();
    const pos=matrix.transformPoint(new DOMPoint(x,y));
    labels.set(label,{clientX:pos.x,clientY:pos.y,identifier:1,font:this.font,color:this.fillStyle,
      scale:Math.hypot(matrix.a,matrix.b),alpha:this.globalAlpha,centerX:this.canvas.width/2});
    return original.call(this,label,x,y,...rest);
  };
  const audioLog=[],events=[];
  const downloads=[],ready=new Set(),toasts=[];
  function checkFile(path) {
    const pack=packs.find(p=>path.startsWith(p.root));
    if(pack && !ready.has(pack.name))record('分包就绪前访问 '+path);
  }
  const imageSrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  Object.defineProperty(HTMLImageElement.prototype,'src',{
    ...imageSrc,set(path){checkFile(path);imageSrc.set.call(this,path);},
  });
  const wx=window.wx={
    reportEvent:(event,data)=>events.push({event,data:structuredClone(data)}),
    removeStorageSync:k=>store.delete(k),
    getDeviceInfo:()=>({platform:desktop?'windows':'ios'}),
    createCanvas:()=>{const c=document.createElement('canvas');if(!screen){screen=c;document.body.append(c);}return c;},
    createImage:()=>{const img=new Image();images.push(img);return img;},getWindowInfo:()=>({
      windowWidth:736,windowHeight:360,pixelRatio:1,safeArea:{left:0,top:44,right:360,bottom:716}
    }),
    getMenuButtonBoundingClientRect:()=>({left:264,right:350,top:48,bottom:80}),
    getFileSystemManager:()=>({readFile:({filePath,success,fail})=>{
      checkFile(filePath);
      fetch(root+filePath).then(r=>r.arrayBuffer()).then(data=>success({data})).catch(fail);
    }}),
    getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v)),
    createInnerAudioContext:()=>({play(){checkFile(this.src);audioLog.push(this.src);},stop(){},destroy(){}}),
    loadSubpackage(o){
      const firstAttempt=!downloads.includes(o.name);
      downloads.push(o.name);
      if (!packs.some(p=>p.name===o.name)) throw Error('未声明的分包 '+o.name);
      if(o.name==='garage' && firstAttempt) o.fail({errMsg:'模拟下载中断'});
      else {ready.add(o.name);o.success();}
      o.complete();
    },setPreferredFramesPerSecond(){},showToast:o=>toasts.push(o.title),
    showModal:o=>record(o.content),showLoading(){},hideLoading(){},
  };
  if(!desktop) {
    wx.startAccelerometer=()=>{};
    wx.stopAccelerometer=()=>{};
  }
  const desktopEvents=desktop?['KeyDown','KeyUp','MouseDown','MouseMove','MouseUp']:['AccelerometerChange'];
  for(const name of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show','WindowResize',...desktopEvents]){
    wx['on'+name]=fn=>(callbacks[name]??=[]).push(fn);
    wx['off'+name]=fn=>{callbacks[name]=(callbacks[name]||[]).filter(cb=>cb!==fn);};
  }
  function event(name,info) {for(const cb of callbacks[name]||[])cb(info);}
  window.testGame={
    errors, labels, event, images, held, audioLog, downloads, toasts,store,events,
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
async function smoke() {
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
  const {subpackages}=JSON.parse(await readFile(new URL('../game.json',import.meta.url),'utf8'));
  for(const pack of subpackages)await readFile(new URL('../'+pack.root+'game.js',import.meta.url));
  await evaluate('document.head.appendChild(Object.assign(document.createElement("base"),{href:'+JSON.stringify(root)+'}));('+setup.toString()+')('+JSON.stringify(root)+','+process.argv.includes('--webgl1')+','+desktop+','+JSON.stringify(subpackages)+')');
  const route=process.argv.includes('--route');
  const modes=process.argv.includes('--goals-modes');
  const career=process.argv.includes('--career');
  const fleet=process.argv.includes('--fleet');
  let bundle=await readFile(new URL('../runtime/afterglow.js',import.meta.url),'utf8');
  if(route || modes || career || fleet) {
    // 测试包只增加局面定位入口，正式产物不暴露游戏对象。
    const {build}=await import('esbuild');
    const source=await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
    const result=await build({stdin:{contents:source.replace('overlay.bind(game);','overlay.bind(game);Object.assign(globalThis.testGame,{game,player});'),
      resolveDir:join(process.cwd(),'src'),loader:'ts'},bundle:true,minify:true,target:'es2018',inject:['src/platform/decoder.js'],write:false});
    bundle=result.outputFiles[0].text;
  }
  const fresh=process.argv.includes('--first-drive');
  const goals=process.argv.includes('--goals');
  if(modes)await evaluate('testGame.store.get("afterglow.minigame.profile.v1").profile.best={endless:300,timed:90,relay:1}');
  if(goals)await evaluate('testGame.store.get("afterglow.minigame.profile.v1").profile.best.endless=100');
  if(fresh)await evaluate('testGame.store.clear()');
  const glVersion = process.argv.includes('--webgl1') ? 'undefined' : 'window.WebGL2RenderingContext';
  await evaluate('new Function("window","document","self","WebGL2RenderingContext",'+JSON.stringify(bundle)+')(undefined,undefined,undefined,'+glVersion+')');
  for(let i=0;i<60;i++) {
    if(await evaluate('testGame.step(); testGame.labels.has("'+(fresh?'首驾 1/3':'开始驾驶')+'") || testGame.errors.length>0'))break;
    await new Promise(r=>setTimeout(r,100));
  }
  assert.deepEqual(await evaluate('testGame.errors'),[]);
  async function inspect(label) {
    await evaluate('testGame.click('+JSON.stringify(label)+')');
    for(let i=0;i<45;i++) {
      await new Promise(resolve=>setTimeout(resolve,40));
      if(await evaluate('testGame.step(4,110);testGame.labels.has('+JSON.stringify(label)+') && (testGame.labels.has("试驾 30 秒") || testGame.labels.has("改装与车漆"))'))return;
    }
    throw Error('模型未就绪 '+label);
  }
  if(fleet) {
    const tap=async label=>{
      await evaluate('testGame.click('+JSON.stringify(label)+')');
      await evaluate('testGame.step()');
    };
    await evaluate(`const g=testGame.game;
      wx.getWindowInfo=()=>({windowWidth:667,windowHeight:320,pixelRatio:1,safeArea:{left:40,right:627,top:0,bottom:300}});
      testGame.event("WindowResize");testGame.step()`);
    await tap('车库');await tap('车库');
    await evaluate('Promise.all(testGame.images.map(img=>img.decode()))');
    await preview('fleet-garage');
    for(const [kind,label] of [['ambulance','救护车'],['nitro','极速跑车'],['truck','厢式货车'],['stunt','特技赛车']]){
      await inspect(label);
      assert.equal(await evaluate('g.lift.displayed'),kind);
      await preview('fleet-'+kind);
      await tap('试驾 30 秒');
      assert.equal(await evaluate('g.run.playerModel'),kind);
      if(kind==='ambulance'){
        await evaluate('testGame.step(37,100)');
        await tap('警笛');
        await evaluate('testGame.step(6,100)');
        assert.ok(await evaluate('g.run.skill.yielded>0 && testGame.audioLog.some(t=>t.endsWith("siren.wav"))'));
      }
      if(kind==='nitro'){
        await tap('氮气');await evaluate('testGame.step(14,100)');
        assert.ok(await evaluate('g.run.skill.active>0 && g.run.speed>45'));
      }
      if(kind==='stunt'){
        await evaluate('testGame.step(73,100)');
        assert.ok(await evaluate('g.run.jump || g.run.landings'));
      }
      if(kind==='truck'){
        await evaluate(`testGame.event("TouchStart",{changedTouches:[{identifier:8,clientX:588,clientY:252}]});
          for(let i=0;i<55 && !g.run.struckSedans.length;i++)testGame.step(1,100);
          testGame.event("TouchEnd",{changedTouches:[{identifier:8,clientX:588,clientY:252}]})`);
        assert.ok(await evaluate('g.run.struckSedans.length===1 && g.phase==="running" && !g.run.skill.shieldUsed'));
        assert.ok(await evaluate('testGame.audioLog.some(t=>t.endsWith("body-hit.wav"))'));
        await evaluate('testGame.step(1,100)');
        await preview('truck-contact');
        await evaluate('testGame.step(3,100)');
        assert.ok(await evaluate('g.run.struckSedans[0].lift>1 && g.run.passes===0'));
        await preview('truck-flight');
        await evaluate('testGame.step(7,100)');
        await preview('truck-bounce');
      }
      await preview('fleet-drive-'+kind);
      await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step()');
      await tap('结束试驾');
      assert.ok(await evaluate('g.profile.selected==="sedan" && g.profile.balance===40 && g.profile.career.total===0'));
    }
    assert.equal(await evaluate('testGame.downloads.filter(t=>t==="fleet").length'),1);
    assert.equal(await evaluate('testGame.events.filter(e=>e.event==="vehicle_trial_end").length'),4);
    await tap('返回主菜单');
    await tap('限时挑战');await tap('开始驾驶');
    // 同一局获得新车和车漆。仅在内存测试包定位到终点附近。
    await evaluate('g.run.traffic=[];g.run.distance=5010;g.ticksLeft=2;testGame.step(1,100)');
    await evaluate('testGame.step()');
    assert.ok(await evaluate('testGame.labels.has("预览极光紫  ›") && g.receipt.unlockedCars.includes("ambulance")'));
    await preview('fleet-reward');
    await tap('新车解锁 · 救护车   查看 ›');
    await evaluate('testGame.step(20,110)');
    await tap('选用此车');await tap('改装与车漆');await tap('引擎');
    await tap('升级至 Lv.1 · 3 币');await tap('装好出发');
    assert.deepEqual(await evaluate('[g.driveMode,g.run.playerModel,g.run.tuning.topSpeed,g.profile.loadouts.ambulance.levels.engine]'),
      ['timed','ambulance',50.6,1]);
    await tap('警笛');
    await evaluate('g.run.traffic=[];g.ticksLeft=2;testGame.step(1,100)');
    await evaluate('testGame.step()');
    await tap('主菜单');await tap('追时接力');await tap('车库');
    await evaluate('testGame.store.get("afterglow.minigame.profile.v1").profile.balance=950;g.refreshProfile()');
    await inspect('极速跑车');await tap('购买 · 600 里程币');
    await tap('选用此车');await tap('开始驾驶');
    assert.deepEqual(await evaluate('[g.run.playerModel,g.profile.balance,g.driveMode,g.run.skill.charge]'),['nitro',350,'relay',0]);
    await evaluate('g.run.traffic=[];g.run.landings=20;g.ticksLeft=2;testGame.step(1,100)');
    await evaluate('testGame.step()');
    assert.ok(await evaluate('g.receipt.unlockedCars.includes("stunt")'));
    await tap('主菜单');await tap('无尽公路');await tap('车库');
    await inspect('厢式货车');await tap('购买 · 300 里程币');
    await tap('选用此车');await tap('开始驾驶');
    assert.deepEqual(await evaluate('[g.run.playerModel,g.profile.balance,g.driveMode]'),['truck',50,'endless']);
    await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step()');
    await tap('主菜单');await preview('fleet-truck-menu');
    await tap('车库');await inspect('特技赛车');await tap('选用此车');await tap('开始驾驶');
    assert.equal(await evaluate('g.run.playerModel'),'stunt');
    assert.deepEqual(await evaluate('testGame.events.filter(e=>e.event==="vehicle_unlock").map(e=>[e.data.vehicle,e.data.source])'),
      [['ambulance','career'],['nitro','shop'],['stunt','career'],['truck','shop']]);
    assert.deepEqual(await evaluate('testGame.events.filter(e=>e.event==="skill_used" && e.data.kind==="active").map(e=>e.data.vehicle)'),
      ['ambulance','nitro','ambulance']);
    assert.deepEqual(await evaluate('testGame.errors'),[]);
    console.log('四款新车分包、展台、技能、试驾隔离、购车、解锁、升级和正式发车通过。');
    return;
  }
  if(career) {
    const click=async label=>{
      await evaluate('testGame.click('+JSON.stringify(label)+')');
      await evaluate('testGame.step()');
    };
    const has=label=>evaluate('testGame.labels.has('+JSON.stringify(label)+')');
    await evaluate(`wx.getWindowInfo=()=>({windowWidth:667,windowHeight:320,pixelRatio:1,safeArea:{left:40,right:627,top:0,bottom:300}});
      wx.getMenuButtonBoundingClientRect=()=>({left:540,right:626,top:12,bottom:48});
      testGame.event("WindowResize");testGame.step();testGame.fixedRandom=.05`);
    await click('限时挑战');
    await click('开始驾驶');
    await evaluate(`const g=testGame.game, run=g.run;
      run.distance=499;run.traffic=[];run.roadEvents=null;testGame.step(2,100)`);
    assert.ok(await has('结算解锁极光紫'));
    await evaluate('g.ticksLeft=3;testGame.step(1,100)');
    await evaluate('testGame.step()');
    await preview('career-result');
    const balance=await evaluate('g.profile.balance');
    await click('预览极光紫  ›');
    assert.ok(await has('本局结算'));
    await click('预览极光紫  ›');
    await preview('career-open');
    assert.ok(await has('免费应用'));
    await click('贴地飞行');
    assert.ok(await has('尚未达成') && !await has('免费应用'));
    await preview('career-locked');
    await click('返回车库');
    assert.equal(await evaluate('g.profile.loadouts.sedan.paint'),null);
    await click('成长成就');
    await evaluate('const save=wx.setStorageSync;wx.setStorageSync=()=>{throw Error("模拟保存失败")}');
    await click('免费应用');
    assert.ok(await has('模拟保存失败') && !await has('装好出发'));
    await evaluate('wx.setStorageSync=save');
    await click('免费应用');
    await preview('career-applied');
    assert.deepEqual(await evaluate('[g.profile.balance,g.profile.loadouts.sedan.paint,g.profile.loadouts.sedan.levels.paintwork]'),[balance,'aurora',0]);
    await click('装好出发');
    assert.deepEqual(await evaluate('[g.phase,g.drivingPaint,g.driveMode,g.run.playerModel]'),['running','aurora','timed','sedan']);
    await evaluate('run.distance=510;g.ticksLeft=3;testGame.step(1,100)');
    await evaluate('testGame.step()');
    assert.ok(!await has('预览极光紫  ›'));
    await click('去改装');
    await click('升级至 Lv.1 · 3 币');
    await preview('career-workshop');
    await click('装好出发');
    assert.deepEqual(await evaluate('[g.phase,g.drivingPaint,g.driveMode,g.profile.loadouts.sedan.levels.paintwork]'),['running','aurora','timed',1]);
    assert.deepEqual(await evaluate('testGame.events.filter(e=>e.event.startsWith("achievement_")).map(e=>e.event)'),['achievement_unlock','achievement_apply']);
    assert.deepEqual(await evaluate('testGame.errors'),[]);
    console.log('成长成就、锁定预览、放弃应用、保存重试、免费换漆和限时改装发车通过。');
    return;
  }
  if(modes) {
    await evaluate(`testGame.fixedRandom=.05;
      wx.getWindowInfo=()=>({windowWidth:667,windowHeight:320,pixelRatio:1,safeArea:{left:40,right:627,top:0,bottom:300}});
      testGame.event("WindowResize",{windowWidth:667,windowHeight:320});testGame.step();
      testGame.click("限时挑战");testGame.step();testGame.click("开始驾驶");testGame.step(3,100)`);
    assert.equal(await evaluate('testGame.game.run.progress.challenges.best'),90);
    await evaluate('testGame.step(43,100)');
    assert.ok(await evaluate('testGame.labels.has("刷新个人纪录")'));
    await preview('best-timed');
    await evaluate(`const r=testGame.game.run;
      r.speed=52;r.roadEvents=null;
      for(let i=0;i<130;i++){r.traffic=[];testGame.step(1,100)}`);
    assert.deepEqual(await evaluate('testGame.events.filter(e=>e.event==="challenge_complete").map(e=>e.data.kind)'),['speed','safe']);
    assert.ok(await evaluate('testGame.labels.has("高速、无碰撞挑战完成")'));
    await preview('best-challenges');
    await evaluate('testGame.game.ticksLeft=3;testGame.step(1,100)');
    assert.ok(await evaluate('testGame.step();testGame.labels.has("首破 +5 币")'));
    await evaluate(`testGame.click('主菜单');testGame.step();testGame.click("追时接力");testGame.step();
      testGame.click("开始驾驶");testGame.step(2,100);
      Object.assign(testGame.game.run.relay,{passed:1,nextDistance:35,lane:1});testGame.step(7,100)`);
    assert.equal(await evaluate('testGame.game.run.progress.challenges.best'),1);
    await preview('best-relay');
    await evaluate('testGame.step(10,100)');
    assert.ok(await evaluate('testGame.game.run.relay.passed===2 && !testGame.labels.has("刷新个人纪录")'));
    await preview('best-gate');
    await evaluate('testGame.step(13,100)');
    assert.ok(await evaluate('testGame.labels.has("刷新个人纪录")'));
    await preview('best-gate-burst');
    assert.deepEqual(await evaluate('testGame.events.filter(e=>e.event==="record_break").map(e=>e.data.mode)'),['timed','relay']);
    assert.deepEqual(await evaluate('testGame.errors'),[]);
    console.log('小屏限时与接力纪录区分、计时门优先通过。');
    return;
  }
  if(goals) {
    await evaluate('testGame.fixedRandom=.05;testGame.click("开始驾驶");testGame.step(32,100)');
    await preview('best-sign');
    await evaluate('testGame.step(18,100)');
    assert.ok(await evaluate('testGame.labels.has("刷新个人纪录")'));
    await preview('best-burst');
    await evaluate('testGame.event("Hide");testGame.step(5,1000);testGame.event("Show");testGame.step()');
    const [hide,show]=await evaluate('testGame.events.filter(x=>x.event==="app_hide"||x.event==="app_show").map(x=>x.data)');
    assert.equal(hide.drive_ms,show.drive_ms);
    assert.equal(hide.fg_ms,show.fg_ms);
    await evaluate('testGame.click("继续驾驶");testGame.step(3,1000);testGame.step(60,100)');
    assert.ok(await evaluate('testGame.labels.has("复活")'));
    await evaluate('testGame.click("结束本局")');
    assert.ok(await evaluate('testGame.step();testGame.labels.has("首破 +5 币")'));
    await preview('best-summary');
    const target=await evaluate('testGame.store.get("afterglow.minigame.profile.v1").profile.best.endless+1');
    await evaluate('testGame.click("追 '+target+' m");testGame.step(3,100)');
    assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("追纪录"))'));
    await preview('best-chase');
    assert.equal(await evaluate('testGame.events.filter(e=>e.event==="record_break").length'),1);
    assert.equal(await evaluate('testGame.events.filter(e=>e.event==="game_start").at(-1).data.source'),'chase');
    assert.equal(await evaluate('testGame.audioLog.filter(t=>t.endsWith("/record.wav")).length'),1);
    assert.deepEqual(await evaluate('testGame.errors'),[]);
    console.log('纪录牌、首次破纪录、切后台计时、追纪录重开通过。');
    return;
  }
  if(route) {
    await evaluate('testGame.fixedRandom=.05;testGame.click("开始驾驶");testGame.step(4,60)');
    const second=await evaluate('testGame.game.weather.road.next.id');
    await evaluate('testGame.game.pause();testGame.step();testGame.click("重新开始");testGame.step(4,60)');
    assert.notEqual(await evaluate('testGame.game.weather.road.next.id'),second);
    await evaluate(`
      const weather=testGame.game.weather;
      weather.reset(new weather.route.constructor(26,true));
      testGame.seek=(distance)=>{
        const g=testGame.game;
        g.run.reset();
        g.run.roadEvents=null;
        g.run.distance=distance;g.run.speed=32;
        g.run.progress.advance(0,distance);g.run.progress.goalLeft=0;
        g.run.traffic.forEach((car,i)=>{if(car.z<0)car.z=-35-i*32;});
        testGame.step(2,50);
      };
      testGame.measure=()=>{
        const gl=document.querySelector('canvas').getContext(${JSON.stringify(process.argv.includes('--webgl1')?'webgl':'webgl2')});
        const sample=new Uint8Array(4),times=[];
        for(let i=0;i<14;i++){
          const start=performance.now();
          testGame.step(1,20);
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);
          if(i>=2)times.push(performance.now()-start);
        }
        return Math.round(10000/times.reduce((a,b)=>a+b,0)*times.length)/10;
      }`);
    for(const [name,distance,id=name] of [['coast',150],['approach',413,'coast'],['tunnel',572],['exit',762,'tunnel'],['bridge',976],
      ['storm',1570],['city',2180],['neon',2490],['bridge-rain',3010,'bridge'],['dawn',3700]]) {
      await evaluate('testGame.seek('+distance+')');
      assert.equal(await evaluate('testGame.game.weather.road.section.id'),id);
      if(name==='approach')assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("海岬隧道 "))'));
      if(name==='storm'||name==='bridge-rain')assert.equal(await evaluate('testGame.game.weather.rain'),1);
      await preview('route-'+name);
      console.log(name,await evaluate('testGame.measure()'),'fps');
    }
    await evaluate('testGame.seek(5910)');
    assert.equal(await evaluate('testGame.game.weather.rain'),0);
    await evaluate('testGame.seek(6205)');
    await preview('route-storm-exit');
    await evaluate('testGame.step(18,100)');
    assert.ok(await evaluate('testGame.game.weather.tunnel===0 && testGame.game.weather.rain===1'));
    await preview('route-after-exit');
    for(const [time,mode] of [['12:00','clear'],['23:00','clear'],['12:00','rain']]) {
      await evaluate(`testGame.game.setTime("${time}");testGame.game.setWeather("${mode}");testGame.seek(565)`);
      assert.equal(await evaluate('testGame.game.weather.clock'),time);
      assert.equal(await evaluate('testGame.game.weather.kind'),mode);
      assert.equal(await evaluate('testGame.player.lenses.frontLens.emissiveIntensity'),2);
      await preview('route-tunnel-'+time.slice(0,2)+'-'+mode);
      await evaluate('testGame.seek(850)');
      assert.equal(await evaluate('testGame.player.lenses.frontLens.emissiveIntensity>0'),time==='23:00'||mode==='rain');
    }
    await evaluate(`testGame.game.setTime("auto");testGame.game.setWeather("auto");
      testGame.game.run.reset();testGame.game.run.traffic=[];testGame.game.run.distance=2210;
      testGame.game.run.speed=52;testGame.step(28,100)`);
    assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("中道双跳"))'));
    await preview('route-ramps');
    await evaluate('testGame.step(38,100)');
    await preview('route-leap');
    await evaluate('testGame.step(90,100)');
    assert.equal(await evaluate('testGame.audioLog.filter(s=>s.endsWith("/launch.wav")).length'),2);
    assert.equal(await evaluate('testGame.game.phase'),'running');
    assert.deepEqual(await evaluate('testGame.errors'),[]);
    return;
  }
  if(fresh) {
    const has=label=>evaluate('testGame.labels.has('+JSON.stringify(label)+')');
    const press=(down,x,code)=>evaluate(desktop?
      'testGame.event("Key'+(down?'Down':'Up')+'",{code:"'+code+'"})':
      'testGame.event("Touch'+(down?'Start':'End')+'",{changedTouches:[{identifier:7,clientX:'+x+',clientY:310}]})');
    assert.ok(await has('首驾 1/3') && !await has('开始驾驶'));
    await evaluate('testGame.fixedRandom=.45;Promise.all(testGame.images.map(img=>img.decode()))');
    await preview('intro-gas');
    await press(true,645,'KeyW');
    await evaluate('testGame.step(25,100)');
    assert.ok(await has('已对准跳板，直行飞跃'));
    await preview('intro-ramp');
    await evaluate('testGame.step(20,100)');
    assert.ok(await has('滞空'));
    await preview('intro-flight');
    await evaluate('testGame.step(28,100)');
    await press(false,645,'KeyW');
    assert.ok(await has('首驾 2/3'));
    await preview('intro-steer');
    await press(true,192,'ArrowRight');
    await evaluate('testGame.step(4,100)');
    await press(false,192,'ArrowRight');
    await evaluate('testGame.step(4,100)');
    assert.ok(await has('首驾 3/3'));
    await preview('intro-brake');
    await press(true,555,'KeyS');
    await evaluate('testGame.step(4,100)');
    await press(false,555,'KeyS');
    assert.ok(await has('松开刹车，恢复自动巡航'));
    await press(true,98,'ArrowLeft');
    await evaluate('testGame.step(4,100)');
    await press(false,98,'ArrowLeft');
    assert.ok(await has('自由驾驶'));
    // 找到撞击首帧，避免用固定车流到达时间推测弹窗时机。
    await evaluate('for(let i=0;i<100 && testGame.labels.has("鸣笛");i++)testGame.step(1,100)');
    await evaluate('testGame.step(7,100)');
    assert.ok(!await has('复活'));
    await evaluate('testGame.step(4,100)');
    assert.ok(await has('复活'));
    await preview('intro-revive');
    await evaluate('testGame.click("复活");testGame.step()');
    assert.ok(await has('1'));
    await evaluate('testGame.step(1,1000)');
    assert.ok(await has('起步'));
    await evaluate('testGame.step(105,115)');
    await evaluate('testGame.step()');
    assert.ok(await has('本局结算') && await has('去改装'));
    await preview('intro-result');
    await evaluate('delete testGame.fixedRandom;testGame.click("去改装")');
    await evaluate('testGame.step();testGame.click("去改装")');
    assert.ok(await evaluate('testGame.step();testGame.labels.has("车身涂装升级")'));
    await preview('intro-paint');
    await evaluate('testGame.click("升级至 Lv.1 · 3 币")');
    await evaluate('testGame.click("返回车库");testGame.step();testGame.fixedRandom=.05;testGame.click("开始驾驶");testGame.step(2,100)');
    assert.ok(!await has('首驾 1/3') && await has('鸣笛'));
    await evaluate('testGame.step(44,100)');
    assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.endsWith("超车 1"))'));
    assert.ok(!await evaluate('[...testGame.labels.keys()].some(t=>/连超|惊险超车|超车.*币/.test(t))'));
    await preview('normal-pass');
    await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step();testGame.click("重新开始");testGame.step()');
    await press(true,98,'ArrowLeft');
    await evaluate('testGame.step(2,100)');
    await press(false,98,'ArrowLeft');
    // 同一条路向左微调 0.2 秒，贴车经过。检查上方特技层的冲击、回弹和淡出。
    await evaluate('testGame.step(37,100)');
    const burst=()=>evaluate('testGame.labels.get("惊险超车")');
    assert.ok(!await burst());
    await evaluate('testGame.step(3,96)');
    const peak=await burst();
    assert.ok(peak && Math.abs(peak.clientX-peak.centerX)<1 && await has('+5'));
    await preview('close-pass');
    await evaluate('testGame.step(1,90)');
    const rebound=await burst();
    await evaluate('testGame.step(4,90)');
    const rest=await burst();
    assert.ok(peak.scale>rest.scale*1.18 && rebound.scale<rest.scale*.98);
    await preview('close-pass-rest');
    await evaluate('testGame.step(5,110)');
    assert.ok((await burst()).alpha<1);
    await evaluate('testGame.step(6,100)');
    assert.ok(!await burst());
    assert.equal(await evaluate('testGame.audioLog.filter(t=>t.endsWith("/close-pass.wav")).length'),1);
    await evaluate('testGame.step(45,100);testGame.click("结束本局")');
    assert.ok(await evaluate('testGame.step();testGame.labels.has("惊险超车 1 次   ·   奖励 +5 币")'));
    await preview('close-pass-result');
    const events=await evaluate('testGame.events');
    const starts=events.filter(e=>e.event==='game_start').map(e=>e.data);
    assert.deepEqual(starts.map(e=>e.source),['tutorial','garage','restart']);
    assert.deepEqual(starts.map(e=>e.run_no),[1,2,3]);
    assert.equal(new Set(starts.map(e=>e.run_id)).size,3);
    assert.ok(events.every(e=>e.data.cohort==='new' && e.data.visit_id===starts[0].visit_id));
    let cursor=-1;
    for(const name of ['visit_start','resource_ready','game_start','first_input','first_landing',
        'tutorial_complete','first_crash','revive_offer','revive_choice','drive_resume','game_over',
        'vehicle_upgrade','game_start','app_hide','app_show','run_exit','game_start','close_pass']) {
      cursor=events.findIndex((e,i)=>i>cursor && e.event===name);
      assert.ok(cursor>=0,'缺少事件或顺序错误 '+name);
    }
    assert.equal(events.find(e=>e.event==='drive_resume').data.run_id,starts[0].run_id);
    assert.deepEqual(await evaluate('testGame.errors'),[]);
    console.log('WebGL 首驾教学、飞跃、快速复活、结算改装与再次开局通过。');
    return;
  }
  assert.equal(await evaluate('testGame.labels.has("开始驾驶")'),true);
  assert.deepEqual(await evaluate('testGame.downloads'),['controls']);
  assert.equal(await evaluate('testGame.labels.has("落日公路") || testGame.labels.has("AFTERGLOW DRIVE")'),false);
  // 横屏窗口与竖屏安全区同时返回时，开始按钮及钱包仍在右侧。
  assert.ok(await evaluate('testGame.labels.get("开始驾驶").clientX>736*.75 && testGame.labels.get("40 里程币").clientX>490'));
  await preview('home-safe');
  // 仅胶囊和安全区更新，没有后续 resize；应用应自动采用稳定后的坐标。
  await evaluate(`wx.getWindowInfo=()=>({windowWidth:736,windowHeight:360,pixelRatio:1});
    wx.getMenuButtonBoundingClientRect=()=>({left:640,right:726,top:12,bottom:48});testGame.step(2,500)`);
  const wallet=await evaluate('testGame.labels.get("40 里程币")');
  assert.ok(wallet.clientX>736/2 && wallet.clientX<640);
  assert.ok(Math.abs(wallet.clientY-30)<0.5);
  assert.ok(await evaluate('testGame.step(); testGame.pixels()')>100);
  await preview('home');
  await evaluate('testGame.click("驾驶设置");testGame.step()');
  await preview('settings');
  const selected=await evaluate('testGame.labels.get("自动").color');
  for(const label of ['多云','海雾','阵雨','晴','自动']) {
    await evaluate('testGame.click("'+label+'");testGame.step()');
    assert.equal(await evaluate('testGame.labels.get("'+label+'").color'),selected);
    if(label==='阵雨')await preview('settings-rain');
  }
  await evaluate('testGame.click("+ 30 分");testGame.step();testGame.click("游戏声音");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("18:00") && testGame.labels.has("关")'));
  await evaluate('testGame.click("− 30 分");testGame.step();testGame.click("关");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("17:30") && testGame.labels.has("开")'));
  assert.notEqual(await evaluate('testGame.labels.get("随路段").color'),selected);
  await evaluate('testGame.click("随路段");testGame.step()');
  assert.equal(await evaluate('testGame.labels.get("随路段").color'),selected);
  await evaluate('testGame.click("返回");testGame.step()');
  await evaluate('testGame.click("限时挑战");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("60 秒内驶出最远里程")'));
  await preview('home-timed');
  for (const [width,height,left] of [[1024,768,0],[844,390,47]]) {
    await evaluate(`wx.getWindowInfo=()=>({windowWidth:${width},windowHeight:${height},pixelRatio:1,
      safeArea:{left:${left},right:${width-left},top:0,bottom:${height-20}}});
      wx.getMenuButtonBoundingClientRect=()=>({left:${width-100},right:${width-14},top:12,bottom:44});
      testGame.event("WindowResize");testGame.step()`);
    const controls=await evaluate('["无尽公路","限时挑战","追时接力","开始驾驶"].map(t=>testGame.labels.get(t))');
    assert.ok(controls.slice(0,3).every(p=>p.clientX>left && p.clientX<width*.4));
    assert.ok(controls[0].clientY<controls[1].clientY && controls[1].clientY<controls[2].clientY);
    assert.ok(controls[3].clientX>width*.75 && controls[3].clientY<height-20);
    await preview('home-'+width);
    await evaluate('testGame.click("驾驶设置");testGame.step()');
    const back=await evaluate('testGame.labels.get("返回")');
    assert.ok(back.clientX<width-left && back.clientY<height-20);
    assert.ok(await evaluate('testGame.labels.get("自动").clientX')>left);
    await preview('settings-'+width);
    await evaluate('testGame.click("返回");testGame.step()');
  }
  await evaluate(`wx.getWindowInfo=()=>({windowWidth:736,windowHeight:360,pixelRatio:1});
    wx.getMenuButtonBoundingClientRect=()=>({left:640,right:726,top:12,bottom:48});testGame.event("WindowResize");testGame.step()`);
  await evaluate('testGame.click("无尽公路");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("沿海岸公路尽可能远地行驶")'));
  await evaluate('testGame.click("车库");testGame.click("车库")');
  assert.ok(await evaluate('testGame.step();testGame.labels.has("开始驾驶") && testGame.toasts.length===1'));
  await evaluate('testGame.click("车库")');
  await evaluate('testGame.step()');
  assert.deepEqual(await evaluate('testGame.downloads'),['controls','music','garage','garage']);
  assert.deepEqual(await evaluate('testGame.labels.get("40 里程币")'),wallet);
  assert.equal(await evaluate('testGame.labels.has("车身尺寸") && testGame.labels.has("当前驾驶车辆")'),true);
  await evaluate('Promise.all(testGame.images.map(img=>img.decode()))');
  assert.ok(await evaluate('testGame.step(); testGame.pixels()')>100);
  await preview('garage');
  await evaluate('testGame.click("薄荷越野")');
  for(let i=0;i<40;i++) {
    if(await evaluate('testGame.step(6,50);testGame.labels.has("试驾 30 秒")')) break;
    await new Promise(r=>setTimeout(r,50));
  }
  assert.ok(await evaluate('testGame.labels.has("待解锁") && testGame.labels.has("还差 140 里程币")'));
  assert.deepEqual(await evaluate('testGame.downloads'),['controls','music','garage','garage','trail']);
  await preview('garage-trail');
  await evaluate('testGame.click("试驾 30 秒");testGame.step(2,100)');
  assert.ok(await evaluate('testGame.labels.has("剩余 30 秒")'));
  await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("试驾中") && !testGame.labels.has("重新开始")'));
  await preview('pause-trial');
  await evaluate('testGame.click("结束试驾");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("试驾 30 秒") && testGame.labels.has("40 里程币")'));
  await evaluate('testGame.click("公路轿车");testGame.step(45,50)');
  assert.ok(await evaluate('testGame.labels.has("当前驾驶车辆") && testGame.labels.has("改装与车漆")'));
  await evaluate('testGame.click("灯光预览");testGame.step();testGame.click("改装与车漆");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("改装总览") && testGame.labels.has("制动减速度")'),true);
  assert.equal(await evaluate('testGame.labels.has("极速") && testGame.labels.has("187 km/h")'),true);
  await preview('workshop');
  await evaluate('testGame.click("车身涂装");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("车身涂装升级") && testGame.labels.has("已应用原厂车漆")'),true);
  await preview('paintwork');
  // 选择尚未解锁的车漆只改变预览，留在当前页面且不扣币。
  await evaluate(`const paintLabel=testGame.labels.get("升级解锁");
    testGame.labels.set("蓝色色块",{clientX:paintLabel.clientX+162,clientY:paintLabel.clientY+22,identifier:3});
    testGame.click("蓝色色块");testGame.step()`);
  assert.ok(await evaluate('testGame.labels.has("Lv.4 解锁海湾蓝") && testGame.labels.has("40 里程币")'));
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
  await preview('garage-engine');
  await evaluate('testGame.click("返回车库");testGame.step()');
  await inspect('厢式货车');
  assert.equal(await evaluate('testGame.labels.has("被动 · 重型防护") && testGame.labels.has("7.37 m")'),true);
  await evaluate(`wx.getMenuButtonBoundingClientRect=()=>({left:743,right:830,top:12,bottom:44});
    testGame.event("WindowResize",{windowWidth:844,windowHeight:390});testGame.step()`);
  assert.equal(await evaluate('document.querySelector("canvas").width'),844);
  await evaluate(`wx.getWindowInfo=()=>({windowWidth:844,windowHeight:390,pixelRatio:1,safeArea:{left:47,right:797,top:0,bottom:369}});
    testGame.step(2,500)`);
  const garageWallet=await evaluate('testGame.labels.get("0 里程币")');
  await preview('garage-truck');
  assert.ok(garageWallet.clientX<743 && Math.abs(garageWallet.clientY-28)<1);
  await evaluate('testGame.click("公路轿车");testGame.step(50,40);testGame.click("改装与车漆");testGame.step();testGame.click("制动");testGame.step()');
  assert.equal(await evaluate('testGame.labels.has("制动升级") && testGame.labels.has("升级需 3 币 · 还差 3 币")'),true);
  await evaluate(`testGame.click("返回车库");testGame.step();
    wx.getWindowInfo=()=>({windowWidth:736,windowHeight:360,pixelRatio:1});
    wx.getMenuButtonBoundingClientRect=()=>({left:640,right:726,top:12,bottom:48});testGame.event("WindowResize");testGame.step()`);
  await evaluate('testGame.click("返回主菜单");testGame.step()');
  await evaluate('testGame.click("追时接力");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("过门纪录   0 道")'));
  await preview('relay-menu');
  // 首排车在左道，第一道门在中道。巡航穿门后倒计时从 16 秒回到 20 秒。
  await evaluate('testGame.fixedRandom=.05;testGame.click("开始驾驶");testGame.step(3,100)');
  assert.ok(await evaluate('testGame.labels.has("剩余 20 秒")'));
  await evaluate('testGame.step(27,100)');
  await preview('relay');
  await evaluate('testGame.step(11,100)');
  assert.ok(await evaluate('testGame.labels.has("1 连击  +4 秒") && testGame.labels.has("剩余 20 秒")'));
  await preview('relay-pass');
  // 继续直行撞上中道车，放弃复活，确认过门奖励与纪录已保存。
  await evaluate('testGame.step(60,110);delete testGame.fixedRandom;testGame.click("结束本局")');
  assert.ok(await evaluate('testGame.step();testGame.labels.has("追时接力结算") && testGame.labels.has("过门 1 道   ·   最高连击 1   ·   含过门奖励 2 币")'));
  await preview('relay-result');
  await evaluate('testGame.click("主菜单");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("过门纪录   1 道")'));
  // 首排中道拖车，短按右转让单侧车轮搭板，检查空中、落地和结算三处反馈。
  await evaluate('testGame.randomSequence=[.05,.05,.05,.5,.99];testGame.fixedRandom=.05;testGame.click("开始驾驶");testGame.step()');
  if(desktop) await evaluate('testGame.event("KeyDown",{code:"ArrowRight"});testGame.step(2,70);testGame.event("KeyUp",{code:"ArrowRight"})');
  else await evaluate('testGame.event("TouchStart",{changedTouches:[{identifier:3,clientX:153,clientY:310}]});testGame.step(2,70);testGame.event("TouchEnd",{changedTouches:[{identifier:3,clientX:153,clientY:310}]})');
  await evaluate('testGame.step(46,100)');
  assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("横滚 ") && t.endsWith("°"))'));
  await preview('stunt-flight');
  const airtime=()=>evaluate('Array.from(testGame.labels).find(([label])=>/^\\d+\\.\\d{2}$/.test(label))');
  const beforePulse=await airtime();
  assert.ok(beforePulse && await evaluate('testGame.labels.has("滞空") && testGame.labels.has("秒")'));
  await evaluate('testGame.step(1,20)');
  assert.ok(Number((await airtime())[0])>Number(beforePulse[0]));
  const fontSize=entry=>parseFloat(entry[1].font.match(/[\d.]+px/)[0]);
  let pulse=await airtime();
  for(let i=0;i<8 && Number(pulse[0])<.5;i++) {
    await evaluate('testGame.step(1,20)');
    pulse=await airtime();
  }
  assert.ok(Number(pulse[0])>=.5 && fontSize(pulse)>fontSize(beforePulse)+6);
  await preview('stunt-pulse');
  await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step();testGame.click("继续驾驶");testGame.step(3,1000)');
  assert.ok(await evaluate('testGame.labels.has("起步") && ![...testGame.labels.keys()].some(t=>t.startsWith("横滚 "))'));
  await evaluate('testGame.step(9,100)');
  assert.ok(await evaluate('testGame.labels.has("特技") && testGame.labels.has("+6") && testGame.labels.has("里程币")'));
  await preview('stunt-landing');
  await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step()');
  assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.endsWith("横滚 1 圈   ·   特技 +6 币"))'));
  await preview('pause-relay');
  await evaluate('testGame.click("继续驾驶");testGame.step(3,1000)');
  await evaluate('testGame.step(52,110);delete testGame.fixedRandom;testGame.click("结束本局")');
  assert.ok(await evaluate('testGame.step();[...testGame.labels.keys()].some(t=>t.endsWith("横滚 1 圈   ·   特技 +6 币"))'));
  await preview('stunt-result');
  await evaluate('testGame.click("主菜单");testGame.step()');
  await evaluate('testGame.click("限时挑战");testGame.step();testGame.click("开始驾驶");testGame.step(3,110);');
  assert.equal(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("剩余 60 秒"))'),true);
  await evaluate('testGame.event("Hide"); testGame.event("Show"); testGame.step();');
  assert.equal(await evaluate('testGame.labels.has("继续驾驶")'),true);
  const pauseControls=await evaluate('["驾驶设置","重新开始","主菜单","继续驾驶"].map(t=>testGame.labels.get(t))');
  assert.ok(pauseControls.slice(0,3).every(p=>p.clientX<368));
  assert.ok(pauseControls[3].clientX>530 && pauseControls[3].clientY>270);
  await preview('pause-timed');
  await evaluate('testGame.click("驾驶设置");testGame.step();testGame.click("体感");testGame.step()');
  if(desktop) {
    assert.ok(await evaluate('testGame.labels.has("此设备不支持体感，请使用方向键或触控")'));
    await evaluate('testGame.click("键鼠");testGame.step()');
  } else {
    assert.ok(await evaluate('testGame.labels.has("校准中")'));
    await evaluate('testGame.event("AccelerometerChange",{y:0});testGame.step()');
    assert.ok(await evaluate('testGame.labels.has("体感已校准")'));
    await preview('settings-tilt');
    await evaluate('testGame.click("触控");testGame.step()');
  }
  await evaluate('testGame.click("返回");testGame.step()');
  assert.ok(await evaluate('testGame.labels.has("继续驾驶")'));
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
  if(!desktop) {
    await evaluate('testGame.event("TouchStart",{changedTouches:[{identifier:3,clientX:600,clientY:324}]});testGame.step(4,100)');
    assert.deepEqual(await evaluate('[...testGame.held]'),['brake']);
    await evaluate('testGame.event("TouchEnd",{changedTouches:[{identifier:3,clientX:600,clientY:324}]})');
  }
  if(desktop) {
    await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step();testGame.click("继续驾驶");testGame.step()');
    assert.deepEqual(await evaluate('[...testGame.held]'),[]);
  }
  assert.deepEqual(await evaluate('testGame.errors'),[]);
  const sounds=await evaluate('testGame.audioLog');
  for(const clip of ['brake-chirp','skid']) {
    assert.equal(sounds.filter(src=>src.endsWith('/'+clip+'.wav')).length,1,'单次按住制动 '+clip);
  }
  for(const clip of ['tap','switch','select','back','upgrade','lift','throttle','go','count','launch','roll','trick','land','finish']) {
    assert.ok(sounds.includes('runtime/assets/sfx/'+clip+'.wav'),'缺少音效 '+clip);
  }
  for(const clip of ['roll','launch','trick','land']) {
    assert.equal(sounds.filter(src=>src.endsWith('/'+clip+'.wav')).length,1,'同一次飞跃重复播放 '+clip);
  }
  // 对每个实际触发的音频文件使用浏览器解码器检查，涵盖主包和音乐分包。
  assert.ok(await evaluate(`(async()=>{
    const ctx=new OfflineAudioContext(1,44100,44100);
    for(const path of new Set(testGame.audioLog)){
      const data=await ctx.decodeAudioData(await (await fetch(path)).arrayBuffer());
      if(!data.length || !data.getChannelData(0).some(v=>Math.abs(v)>.001))return false;
    }
    return true;
  })()`));
  await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step();testGame.click("主菜单");testGame.step()');
  await evaluate('testGame.click("无尽公路");testGame.step();testGame.click("开始驾驶");testGame.step(7,100)');
  await evaluate('testGame.event("Hide");testGame.event("Show");testGame.step()');
  for(const [width,height,left] of [[844,390,47],[1024,768,0],[568,320,0]]) {
    await evaluate(`wx.getWindowInfo=()=>({windowWidth:${width},windowHeight:${height},pixelRatio:1,
      safeArea:{left:${left},right:${width-left},top:0,bottom:${height-20}}});
      wx.getMenuButtonBoundingClientRect=()=>({left:${width-100},right:${width-14},top:12,bottom:44});
      testGame.event("WindowResize");testGame.step()`);
    const resume=await evaluate('testGame.labels.get("继续驾驶")');
    assert.ok(resume.clientX>width*.65 && resume.clientX<width-left && resume.clientY<height-20);
    assert.ok(await evaluate('testGame.labels.has("已暂停") && testGame.labels.has("无尽公路")'));
    await preview('pause-'+width);
  }
  await evaluate('testGame.click("重新开始");testGame.step()');
  assert.ok(await evaluate('[...testGame.labels.keys()].some(t=>t.startsWith("0 m ") && t.endsWith("超车 0"))'));
  assert.deepEqual(await evaluate('testGame.errors'),[]);
  console.log('WebGL 冒烟通过：菜单、暂停、车库、改装、追时接力、特技奖励、限时驾驶、切后台与恢复、音效触发和解码。');
}
try {
  await smoke();
} finally {
  if(socket?.readyState===1) await command('Browser.close').catch(()=>{});
  socket?.close();
  if(child.exitCode===null && child.signalCode===null) {
    const stopped=new Promise(resolve=>child.once('exit',resolve));
    child.kill();
    await Promise.race([stopped,new Promise(resolve=>setTimeout(resolve,3000).unref())]);
  }
  const tempRoot=await realpath(tmpdir()), target=await realpath(dir);
  if(dirname(target)===tempRoot && basename(target).startsWith('afterglow-webgl-')) {
    await rm(target,{recursive:true,force:true,maxRetries:8,retryDelay:200}).catch(error=>{
      // Windows 上的浏览器辅助进程可能延迟释放配置锁，保留原始测试失败信息。
      if(error.code!=='EBUSY')throw error;
      console.warn('临时浏览器目录仍被占用',target);
    });
  }
}
