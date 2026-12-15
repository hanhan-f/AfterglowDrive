"use strict";(()=>{var Jd=Object.defineProperty;var $d=(s,e,t)=>e in s?Jd(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var z=(s,e,t)=>$d(s,typeof e!="symbol"?e+"":e,t);var Fe=class{decode(e){let t=new Uint8Array(e.buffer||e,e.byteOffset||0,e.byteLength),n=[];for(let r=0;r<t.length;r+=8192)n.push(String.fromCharCode(...t.subarray(r,r+8192)));let i=n.join("");return/[^\x00-\x7f]/.test(i)?decodeURIComponent(i.replace(/[\s\S]/g,r=>"%"+r.charCodeAt(0).toString(16).padStart(2,"0"))):i}};function Wt(){return wx.createCanvas()}function An(s){let e=s.getContext("2d");if(!e)throw new Error("Canvas 2D is required to generate scene textures.");return e}var $o={left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],gas:["ArrowUp","KeyW"],brake:["ArrowDown","KeyS"]},ra=class{constructor(){z(this,"keys",new Set);z(this,"pointers",new Map);z(this,"listeners",new Set);z(this,"neutral",null);z(this,"angle",0);z(this,"calibration",0);z(this,"landscapeSign",-1);z(this,"timeout",0);z(this,"mode","manual");z(this,"orient",({value:e})=>{e!=="landscape"&&e!=="landscapeReverse"||(this.landscapeSign=e==="landscape"?-1:1,this.recenter())});z(this,"subscribe",e=>(this.listeners.add(e),()=>{this.listeners.delete(e)}));z(this,"recenter",()=>{this.neutral=null});z(this,"readAcceleration",e=>{var n;if(!("y"in e))return;let{y:t}=e;if(!(this.mode==="manual"||!Number.isFinite(t))&&(this.angle=Math.asin(Math.max(-1,Math.min(1,t*this.landscapeSign)))*180/Math.PI,(n=this.neutral)!=null||(this.neutral=this.angle),this.mode==="waiting")){clearTimeout(this.timeout),this.mode="tilt";let i=this.calibrated;this.calibrated=void 0,i==null||i("\u4F53\u611F\u5DF2\u6821\u51C6")}});z(this,"calibrated");var e;(e=wx.onDeviceOrientationChange)==null||e.call(wx,this.orient)}notifyControls(e){for(let t of this.listeners)t(e)}key(e,t){let n=Object.keys($o).find(r=>$o[r].some(a=>a===e));if(!n)return!1;if(this.keys.has(e)===t)return!0;let i=t&&!this.held(n);return t?this.keys.add(e):this.keys.delete(e),this.notifyControls(i?n:void 0),!0}pointer(e,t){if(this.pointers.get(e)===t)return;let n=t&&!this.held(t);t?this.pointers.set(e,t):this.pointers.delete(e),this.notifyControls(n?t:void 0)}held(e){return $o[e].some(t=>this.keys.has(t))||this.touched(e)}touched(e){return[...this.pointers.values()].includes(e)}get steering(){let e=this.held("left"),t=this.held("right");if(e||t)return Number(t)-Number(e);if(this.mode!=="tilt"||this.neutral===null)return 0;let n=this.angle-this.neutral;return Math.sign(n)*Math.min(1,Math.max(0,Math.abs(n)-2)/18)}get pedal(){return this.held("brake")?-1:Number(this.held("gas"))}clear(){!this.keys.size&&!this.pointers.size||(this.keys.clear(),this.pointers.clear(),this.notifyControls())}cancelMotion(){this.calibration++,clearTimeout(this.timeout),this.mode!=="manual"&&(wx.offAccelerometerChange(this.readAcceleration),wx.stopAccelerometer({})),this.calibrated=void 0,this.mode="manual",this.recenter()}calibrate(e){if(this.cancelMotion(),typeof wx.onAccelerometerChange!="function"||typeof wx.startAccelerometer!="function"){e("\u6B64\u8BBE\u5907\u4E0D\u652F\u6301\u4F53\u611F\uFF0C\u8BF7\u4F7F\u7528\u65B9\u5411\u952E\u6216\u89E6\u63A7");return}let t=this.calibration;this.mode="waiting";let n=()=>{t!==this.calibration||this.mode!=="waiting"||(this.cancelMotion(),e("\u6CA1\u6709\u6536\u5230\u4F53\u611F\u6570\u636E\uFF0C\u53EF\u7528\u65B9\u5411\u952E\u9A7E\u9A76"))};this.calibrated=e,this.timeout=setTimeout(n,2400),wx.onAccelerometerChange(this.readAcceleration),wx.startAccelerometer({interval:"game",fail:n})}dispose(){var e;this.cancelMotion(),(e=wx.offDeviceOrientationChange)==null||e.call(wx,this.orient)}};var ur={coast:"\u6EE8\u6D77\u516C\u8DEF",tunnel:"\u6D77\u5CAC\u96A7\u9053",bridge:"\u8DE8\u6D77\u5927\u6865",city:"\u57CE\u5E02\u9AD8\u67B6",neon:"\u9713\u8679\u591C\u8DEF",storm:"\u66B4\u96E8\u9AD8\u901F",dawn:"\u65E5\u51FA\u6D77\u5CB8"},jd=Object.keys(ur);function hs(s){return()=>{s=s+1831565813|0;let e=Math.imul(s^s>>>15,s|1);return e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function hr(s,e){return e[Math.floor(s()*e.length)]}var Qd=[{id:"coast",tiles:3,hour:17.5,endHour:18},{id:"tunnel",tiles:2,hour:18,endHour:18.5},{id:"bridge",tiles:4,hour:18.5,endHour:19}],zi=class{constructor(e,t=!1,n){z(this,"seed");z(this,"tutorial");z(this,"avoidSecond");z(this,"layout");z(this,"climate");z(this,"window",[]);this.seed=e,this.tutorial=t,this.avoidSecond=n,this.layout=hs(e),this.climate=hs(e^1722551071)}append(){var a;let e=this.window,t=e[e.length-1],n=(a=t==null?void 0:t.end)!=null?a:0,i=this.tutorial?Qd[e.length]:void 0,r;if(i)r={id:i.id,name:ur[i.id],start:n,end:n+i.tiles*160,hour:i.hour,endHour:i.endHour,weather:"clear"};else{let o=t?t.endHour%24:hr(this.climate,[6.5,12,17.5,20.5]),l=e.slice(-3),c=jd.filter(x=>l.some(m=>m.id===x)||e.length===1&&x===this.avoidSecond?!1:x==="neon"?o>=19.5||o<3:x==="dawn"?o>=4.5&&o<7:!0),h=t?hr(this.layout,c):"coast",u=hr(this.layout,!t||h==="tunnel"?[2,3]:[2,3,4]),f=h==="dawn"?1.5:(1.5+this.climate()*1.5)*u/3,d=h==="neon"?Math.min(o+f,o<3?5.5:29.5):o+f,g=h==="storm"?"rain":h==="tunnel"?t.weather:!t||h==="dawn"?hr(this.climate,["clear","clear","cloudy"]):hr(this.climate,["clear","clear","cloudy","rain","fog"]);r={id:h,name:ur[h],start:n,end:n+u*160,hour:o,endHour:d,weather:g}}e.push(r),e.length>4&&e.shift()}at(e){var r;let t=this.window;for(t.length&&e<t[0].end&&t[0].start>0&&(t.length=0,this.layout=hs(this.seed),this.climate=hs(this.seed^1722551071));t.length<2||t[t.length-2].end<=e;)this.append();let n=t.findIndex(a=>e<a.end),i=t[n];return{section:i,previous:(r=t[n-1])!=null?r:i,next:t[n+1],inside:e-i.start,remaining:i.end-e}}};function Gi(s){let e=Math.min(1,Math.max(0,s));return e*e*(3-2*e)}var us={clear:{label:"\u6674",cloud:.1,rain:0,mist:0},cloudy:{label:"\u591A\u4E91",cloud:.76,rain:0,mist:.13},rain:{label:"\u9635\u96E8",cloud:.94,rain:1,mist:.33},fog:{label:"\u6D77\u96FE",cloud:.58,rain:0,mist:1}},fr=class{constructor(){z(this,"minutes",1050);z(this,"elapsed",0);z(this,"mode","auto");z(this,"kind","clear");z(this,"cloud",.1);z(this,"rain",0);z(this,"mist",0);z(this,"tunnel",0);z(this,"manualMinutes",null);z(this,"route",new zi(0,!0));z(this,"road",this.route.at(0))}get autoTime(){return this.manualMinutes===null}reset(e=new zi(0,!0)){this.route=e,this.step(0,0)}choose(e){this.mode=e,this.apply()}setTime(e){this.manualMinutes=e,this.apply()}step(e,t){this.elapsed+=e,this.road=this.route.at(t),this.apply()}apply(){var d;let{section:e,inside:t,remaining:n,previous:i,next:r}=this.road,a=t/(e.end-e.start),o=e.hour+(e.endHour-e.hour)*a;this.minutes=(d=this.manualMinutes)!=null?d:o*60%1440,this.tunnel=e.id==="tunnel"?Gi((t+28)/36)*Gi((n+8)/36):r.id==="tunnel"?Gi((28-n)/36):i.id==="tunnel"?Gi((8-t)/36):0;let l=e.id==="tunnel",c=t<80?i:r;this.kind=this.mode==="auto"?l&&a>=.5?r.weather:e.weather:this.mode;let h=us[this.mode==="auto"?e.weather:this.mode],u=us[l?r.weather:c.weather],f=this.mode!=="auto"?0:l?Gi((a-.2)/.6):c.id==="tunnel"?0:Gi((80-Math.min(t,n))/160);for(let g of["cloud","rain","mist"])this[g]=h[g]+(u[g]-h[g])*f}get clock(){let e=Math.floor(this.minutes);return String(Math.floor(e/60)).padStart(2,"0")+":"+String(e%60).padStart(2,"0")}};var tn={sedan:{halfLength:1.925,halfWidth:.84},truck:{halfLength:3.55,halfWidth:1.1},ambulance:{halfLength:2.85,halfWidth:1.05},carrier:{halfLength:3.8,halfWidth:1.08}},bt={rearZ:tn.carrier.halfLength,frontZ:-1.69,entryDepth:2*tn.carrier.halfLength*.1,rearHeight:.22,frontHeight:2.4,halfWidth:1.01},jo=(bt.frontHeight-bt.rearHeight)/(bt.rearZ-bt.frontZ);function pn(s){return bt.rearHeight+(bt.rearZ-s)*jo}var Ot={sedan:{...tn.sedan,wreckSize:[.96,.69,2.06]},trail:{halfLength:1.71,halfWidth:.94,wreckSize:[1,1.065,1.78]}};var Qo={sedan:[[0,2.05,.2,.89],[.08,.94,.89,1.39]],ambulance:[[-1.91,.95,.22,2.07],[.46,2.4,.3,2.74]],truck:[[-2.59,.96,.22,2.08],[.91,2.66,.29,3.14]],carrier:[[-2.84,.96,.21,2.18],[-1.15,.74,.32,pn(-1.69)],[.1,.53,.32,pn(-.43)],[1.15,.53,.25,pn(.62)],[2.2,.53,.18,pn(1.67)],[3.27,.55,.17,pn(2.72)]]},ep=[[1,0,0],[0,1,0],[0,0,1]],Bh=(s,e)=>s[0]*e[0]+s[1]*e[1]+s[2]*e[2];function aa(s){let e=Math.cos(s.yaw),t=Math.sin(s.yaw),n=Math.cos(s.pitch),i=Math.sin(s.pitch),r=Math.cos(s.roll),a=Math.sin(s.roll);return[[e*r+t*i*a,n*a,-t*r+e*i*a],[-e*a+t*i*r,n*r,t*a+e*i*r],[t*n,-i,e*n]]}function el(s,e){return e.reduce((t,n,i)=>t+n*Math.abs(s[i][1]),0)}function kh(s,e,t,n,i){let[r,a,o,l]=n,c=(l-o)/2,h=[s.x-t.x,s.lift+el(e,i)-(o+c),s.z-t.z-r],u=1/0,f=[];function d(g){let x=Math.hypot(...g);if(x<1e-5)return!0;let m=Bh(h,g),v=(t.kind==="sedan"?1:1.12)*Math.abs(g[0])+c*Math.abs(g[1])+a*Math.abs(g[2]),b=(i.reduce((w,T,I)=>w+T*Math.abs(Bh(e[I],g)),v)-Math.abs(m))/x;if(b<=0)return!1;let A=m<0?-1:1;return b<u&&!(A*g[1]/x<-.7&&s.lift<b)&&(u=b,f=g.map(w=>w*A/x)),!0}for(let g of[...ep,...e])if(!d(g))return null;for(let[g,x,m]of e)if(!d([0,m,-x])||!d([-m,0,g])||!d([x,-g,0]))return null;return{depth:u,normal:f}}var fs=["brake","steering","paintwork","engine"],dr={brake:"\u5236\u52A8",steering:"\u8F6C\u5411",paintwork:"\u8F66\u8EAB\u6D82\u88C5",engine:"\u5F15\u64CE"},Wn=[3,5,7,10,15],En=Wn.length,di={sedan:0,trail:180},Rn={gold:{name:"\u843D\u65E5\u9EC4",color:"#edb44e"},ivory:{name:"\u96FE\u767D",color:"#e3e4d9"},mint:{name:"\u8584\u8377\u7EFF",color:"#88cdb9"},blue:{name:"\u6D77\u6E7E\u84DD",color:"#587caa"},coral:{name:"\u73CA\u745A\u7EA2",color:"#cd7866"}},nn=[null,"gold","ivory","mint","blue","coral"];function pr(){return{levels:{brake:0,steering:0,engine:0,paintwork:0},paint:null}}var tp={sedan:[14,14.3,14.6,15,15.5,16.1],trail:[16,16.3,16.7,17.2,17.8,18.4]},zh=[13,13.25,13.55,13.9,14.4,14.95],Gh=[7,7.1,7.2,7.4,7.6,7.7];function tl(s){return 52+2*s}var nl={brake:"\u5236\u52A8\u51CF\u901F\u5EA6",steering:"\u8F6C\u5411\u54CD\u5E94",engine:"\u52A0\u901F\u5EA6"};function ds(s,e,t){return e==="brake"?tp[s][t]:(e==="steering"?zh:Gh)[t]}function mr(s,e){return{braking:ds(s,"brake",e.levels.brake),steering:zh[e.levels.steering],acceleration:Gh[e.levels.engine],topSpeed:tl(e.levels.engine)}}var oa=class{constructor(e){z(this,"nextDistance",85);z(this,"lane",1);z(this,"passed",0);z(this,"streak",0);z(this,"bestStreak",0);z(this,"lastBonus",0);z(this,"feedbackLeft",0);this.chooseLane(e,-1)}get gateX(){return(this.lane-1)*3.6}get bonus(){return this.streak%3===2?6:4}chooseLane(e,t){let n=(this.nextDistance-e.distance)/Math.max(22,e.speed),i=[24,24,24];for(let a of e.traffic){let o=Math.abs(this.nextDistance-e.distance+a.z-a.speed*n)-a.halfLength;i[a.lane]=Math.min(i[a.lane],o)}let r=[0,1,2].filter(a=>a!==t&&i[a]>8);r.length?this.lane=r[Math.floor(e.random()*r.length)]:this.lane=i.indexOf(Math.max(...i))}advance(e,t,n,i){if(this.feedbackLeft=Math.max(0,this.feedbackLeft-i),e.distance<this.nextDistance)return 0;let r=(this.nextDistance-t)/(e.distance-t),a=n+(e.x-n)*r,o=!e.crashed&&Math.abs(a-this.gateX)<=1.65;return this.lastBonus=o?this.bonus:0,this.feedbackLeft=1.15,o?(this.passed++,this.streak++,this.bestStreak=Math.max(this.bestStreak,this.streak)):this.streak=0,this.nextDistance+=Math.min(330,135+this.passed*12),this.chooseLane(e,this.lane),this.lastBonus}};function il(s,e){return(s+e)*5}var Hh=[[300,2],[500,3],[1e3,5],[2e3,8],[5e3,12]];function sl(s){let e=0;for(let[t,n]of Hh){if(s<t)return{start:e,target:t,coins:n};e=t}return e=Math.floor(s/5e3)*5e3,{start:e,target:e+5e3,coins:20}}function np(s){let e=0;for(let[t,n]of Hh)s>=t&&(e+=n);return e+Math.max(0,Math.floor(s/5e3)-1)*20}function pi({airtimeMs:s,rolls:e}){if(!Number.isSafeInteger(s)||s<0||!Number.isSafeInteger(e)||e<0)throw new Error("\u7279\u6280\u6570\u636E\u65E0\u6548");return Math.floor(s/500)+e*5}function Vh({distance:s,passes:e,version:t,mode:n,gates:i=0,stunts:r,closePasses:a=0,goldenPasses:o=0,passStats:l}){if(![1,2,3,4,5].includes(t))throw new Error("\u672A\u77E5\u5956\u52B1\u89C4\u5219\u7248\u672C");if(!Number.isFinite(s)||s<0||!Number.isSafeInteger(Math.floor(s))||!Number.isSafeInteger(e)||e<0)throw new Error("\u91CC\u7A0B\u6216\u8D85\u8F66\u6570\u65E0\u6548");let c=Math.floor(s/50),h=t<4?e*3:0,u=t>=3?np(s):0,f=0;if(t>=4){if(!Number.isSafeInteger(a)||a<0||a>e)throw new Error("\u60CA\u9669\u8D85\u8F66\u6B21\u6570\u65E0\u6548");if(t>=5&&(!Number.isSafeInteger(o)||o<0||o>a||n==="relay"&&o!==0))throw new Error("\u9EC4\u91D1\u8F66\u6D41\u6B21\u6570\u65E0\u6548");f=il(a,t>=5?o:0)}else if(t===3&&l){let{close:m,extraUnits:p,bestCombo:v}=l;if(![m,p,v].every(_=>Number.isSafeInteger(_)&&_>=0)||m>e||p>e*2||v>e)throw new Error("\u8D85\u8F66\u5956\u52B1\u6570\u636E\u65E0\u6548");f=m*2+p*3}if(!Number.isSafeInteger(i)||i<0)throw new Error("\u8FC7\u95E8\u6B21\u6570\u65E0\u6548");let d=n==="relay"?i*2:0,g=t>=2&&r?pi(r):0,x=c+h+d+g+f+u;if(!Number.isSafeInteger(x))throw new Error("\u5956\u52B1\u8D85\u51FA\u8303\u56F4");return{mileage:c,overtakes:h,gateBonus:d,stuntBonus:g,passBonus:f,milestoneBonus:u,total:x}}var la=1.2,gr=class{constructor(){z(this,"closePasses",0);z(this,"goldenPasses",0);z(this,"goldenLeft",0);z(this,"lastPassGolden",!1);z(this,"closePassLeft",0);z(this,"goal",sl(0));z(this,"reached",null);z(this,"goalLeft",0)}advance(e,t){this.goldenLeft=Math.max(0,this.goldenLeft-e),this.closePassLeft=Math.max(0,this.closePassLeft-e),this.goalLeft=Math.max(0,this.goalLeft-e),t>=this.goal.target&&(this.reached=this.goal,this.goal=sl(t),this.goalLeft=1.7)}recordClosePass(){this.closePasses++,this.lastPassGolden=this.goldenLeft>0,this.lastPassGolden&&this.goldenPasses++,this.closePassLeft=la}};var ca=class{constructor(){z(this,"stage","gas");z(this,"elapsed",0)}get aligning(){return this.stage==="gas"||this.stage==="ramp"}traffic(){let e=(t,n,i,r)=>({id:t,kind:n,lane:i,x:(i-1)*3.6,z:r,...tn[n],desiredSpeed:11,speed:11,style:0,passed:!1});return[e(0,"sedan",0,-40),e(1,"carrier",1,-78)]}advance(e,t,n,i){this.elapsed+=e;let r=this.stage;switch(this.stage){case"gas":(t>0||this.elapsed>=2.4)&&(this.stage="ramp");break;case"ramp":i&&(this.stage="landing");break;case"landing":this.elapsed>=1.65&&(this.stage="steer");break;case"steer":(Math.abs(n)>2&&this.elapsed>=.6||this.elapsed>=4)&&(this.stage="brake");break;case"brake":t<0?this.stage="release":this.elapsed>=3.5&&(this.stage="free");break;case"release":(t>=0||this.elapsed>=3)&&(this.stage="free");break;case"free":return this.elapsed>=2}return r!==this.stage&&(this.elapsed=0),!1}};var ua=12,ha=class{constructor(e,t){z(this,"random");z(this,"nextDistance");z(this,"nextKind");this.random=hs(e^1096595063),this.nextDistance=(t?800:420)+Math.floor(341*this.random()),this.nextKind=t||this.random()>=.5?"twinRamp":"goldenTraffic"}take(e){if(e<this.nextDistance)return null;this.nextDistance=e+1100+Math.floor(801*this.random());let t=this.nextKind;return this.nextKind=t==="twinRamp"?"goldenTraffic":"twinRamp",t}};var fa=16,ip=.3,rl=120;function Wh(s,e,t,n,i){let r=Math.sign(s),a=s*r,o=e*r;return o>=a||a<t||o>t?null:n-i*(t-o)/(a-o)}function Xh(s,e,t){s.phase="air",s.up=e;let n=(e+Math.sqrt(e*e+2*fa*s.height))/fa;s.flight={spin:t,elapsed:0,duration:n,launched:e>0}}var xr=class{constructor(e=Math.random){z(this,"random");z(this,"distance",0);z(this,"speed",22);z(this,"braking",!1);z(this,"playerModel","sedan");z(this,"tuning",mr("sedan",pr()));z(this,"bodyPitch",0);z(this,"pitchVelocity",0);z(this,"x",0);z(this,"vx",0);z(this,"passes",0);z(this,"progress",new gr);z(this,"guide",null);z(this,"roadEvents",null);z(this,"relay",null);z(this,"crashed",!1);z(this,"impact",null);z(this,"jump",null);z(this,"stunts",{airtimeMs:0,rolls:0});z(this,"lastStunt",null);z(this,"landingRoll",0);z(this,"nextId",0);z(this,"traffic",[]);z(this,"vehicleBag",[]);z(this,"cruiseSpeed",0);z(this,"leaders",[]);this.random=e,this.reset()}get rampAhead(){let e=this.traffic.find(t=>t.twinRamp==="first"&&t.z<-20&&t.z>=-145);return e?Math.ceil(-e.z):null}get bulletTime(){var n;let e=(n=this.jump)==null?void 0:n.flight;if(!(e!=null&&e.launched))return 0;let t=Math.min(1,Math.max(0,(e.elapsed-.15)/.35));return 1-t*t*(3-2*t)}reset(e=!1,t=!1,n=0){if(this.distance=0,this.restoreCar(22),this.passes=0,this.progress=new gr,this.guide=t&&!e?new ca:null,this.roadEvents=e?null:new ha(n,t),this.stunts={airtimeMs:0,rolls:0},this.nextId=0,this.traffic=[],this.vehicleBag=[],this.cruiseSpeed=10+this.random()*3,this.leaders=[null,null,null],this.guide){this.relay=null,this.traffic=this.guide.traffic(),this.nextId=this.traffic.length;return}this.addRow(-48,!0),this.addRow(-98),this.addRow(-150),this.addRow(32),this.relay=e?new oa(this):null}extendRoad(){var r,a;let e=this.traffic[0];for(let o of this.traffic)o.z<e.z&&(e=o);let t=Math.min(0,(r=e==null?void 0:e.z)!=null?r:0);if(t<=-145)return;if(e!=null&&e.twinRamp){t>-30&&this.addRow(t-165,!0);return}let i=!this.guide&&!this.jump&&!this.progress.goldenLeft&&!this.traffic.some(o=>o.twinRamp)?(a=this.roadEvents)==null?void 0:a.take(this.distance):null;if(i==="goldenTraffic"&&(this.progress.goldenLeft=ua),i==="twinRamp"){let o=-194;for(let l of this.traffic)l.kind==="carrier"&&(o=Math.min(o,l.z-rl));for(let l of[o,o-rl])this.traffic.push({id:this.nextId++,kind:"carrier",...tn.carrier,lane:1,x:0,z:l,speed:this.cruiseSpeed,desiredSpeed:this.cruiseSpeed,style:0,passed:!1,twinRamp:l===o?"first":"second"})}else this.addRow(t-(46+this.random()*15))}restoreCar(e){this.speed=e,this.braking=!1,this.bodyPitch=this.pitchVelocity=0,this.x=this.vx=0,this.crashed=!1,this.impact=null,this.jump=null,this.lastStunt=null,this.landingRoll=0}revive(){if(this.crashed){this.progress.closePassLeft=0;for(let e of this.traffic)e.closePass=!1;this.relay&&(this.relay.streak=0,this.relay.feedbackLeft=0),this.restoreCar(this.cruiseSpeed),this.traffic=this.traffic.filter(e=>e.lane!==1||e.z<-32||e.z>18)}}addRow(e,t=!1){let n=[0,1,2],i=!t&&this.random()<Math.min(.68,.23+this.distance/4600)?2:1,r=this.cruiseSpeed+(this.random()-.5)*.6,a=i===2?(.55+this.random()*.4)/2:0;for(let o=0;o<i;o++){let l=Math.floor(this.random()*n.length),c=n.splice(l,1)[0],h=r+(o===0?a:-a);this.vehicleBag.length||this.vehicleBag.push("sedan","sedan","truck","ambulance","carrier");let u=Math.floor(this.random()*this.vehicleBag.length),f=this.vehicleBag.splice(u,1)[0];this.traffic.push({id:this.nextId++,kind:f,...tn[f],lane:c,x:(c-1)*3.6,z:e,desiredSpeed:h,speed:h,style:Math.floor(this.random()*5),passed:e>0})}}moveTraffic(e,t){this.leaders.fill(null),this.traffic.sort((n,i)=>n.z-i.z);for(let n of this.traffic){let i=this.leaders[n.lane];if(n.speed=n.crashBraking?Math.max(0,n.speed-8*e):n.desiredSpeed,i){let r=n.z-i.z-(t-i.speed)*e,a=n.halfLength+i.halfLength+5.15;n.speed=Math.min(n.speed,i.speed+.65*Math.max(0,r-a))}n.z+=(t-n.speed)*e,this.leaders[n.lane]=n}}stepSuspension(e,t){let n=Math.max(-.052,Math.min(.04,t*.0045));this.pitchVelocity+=(90*(n-this.bodyPitch)-13*this.pitchVelocity)*e,this.bodyPitch+=this.pitchVelocity*e}stepJump(e,t,n){let i=Ot[this.playerModel],r=bt.halfWidth+i.halfWidth*.7;if(!this.jump)for(let d of this.traffic){if(d.kind!=="carrier")continue;let g=(this.speed-d.speed)*e,x=d.z+bt.rearZ+i.halfLength;if(!(g>0&&x>=0&&x<=g+1e-8&&Math.abs(this.x+(t-this.x)*Math.min(1,x/g)-d.x)<=r)){let p=Wh(t-d.x,this.x-d.x,r,x,g);if(p===null||p<0||p>bt.entryDepth+1e-8)continue}this.jump={phase:"ramp",carrier:d,height:0,pitch:0,up:0,roll:0,flight:null};break}let a=this.jump;if(!a)return;if(a.phase==="ramp"){let d=-a.carrier.z;if(d-i.halfLength>=bt.rearZ&&this.speed<=a.carrier.speed){this.jump=null;return}if(Math.abs(this.x-a.carrier.x)>r){a.height>0?Xh(a,0,0):this.jump=null;return}let g=i.halfLength*.65,x=Math.max(0,pn(d-g)),m=Math.max(0,pn(d+g));a.height=(x+m)*.5,a.pitch=Math.atan2(x-m,2*g);let p=this.x-a.carrier.x,_=Math.abs(p)+i.halfWidth*.7>bt.halfWidth?-Math.sign(p):0,b=_*Math.min(.48,Math.atan2(a.height,i.halfWidth*2));if(a.roll+=(b-a.roll)*(1-Math.exp(-10*e)),d<=bt.frontZ){let A=Math.max(4,Math.min(11,(this.speed-a.carrier.speed)*jo));Xh(a,A,_*(5+Math.min(1,Math.abs(p)/r)*.8))}return}a.height+=a.up*e-.5*fa*e*e,a.up-=fa*e;let o=a.flight;o.elapsed+=e;let l=0;if(o.spin){l=o.spin-2.4*Math.max(-1,Math.min(1,n));let d=o.elapsed/o.duration,g=Math.max(0,Math.min(1,(d-.32)/.25)),x=Math.max(e,o.duration-o.elapsed+e),m=Math.sign(o.spin)*2*Math.PI-a.roll;l+=g*Math.max(-5.7,Math.min(5.7,m/x-l)),a.roll+=l*e}else a.roll*=Math.exp(-8*e);let c=Math.max(-.2,Math.atan2(a.up,Math.max(12,this.speed)));a.pitch+=(c*Math.max(0,Math.min(1,a.height))-a.pitch)*(1-Math.exp(-7*e));let[h,u]=i.wreckSize,f=a.height+u-u*Math.abs(Math.cos(a.roll))-h*Math.abs(Math.sin(a.roll));if(a.up<0&&f<=0){let d=Math.atan2(Math.sin(a.roll),Math.cos(a.roll));Math.abs(d)>35*Math.PI/180?(this.crashed=!0,this.impact={time:0,x:this.x,z:0,lift:0,vx:this.vx,forward:this.speed,up:-a.up*.22,yaw:-this.vx*.021,roll:a.roll,pitch:a.pitch,spin:l*.7,twist:-this.vx*.12,hitX:this.x-Math.sign(Math.sin(d))*h,hitZ:0,grounded:!1,lastHit:0,hitCount:1,contacts:new Set}):this.landingRoll=d,this.jump=null}}recordLanding(e){let t=e.flight,n=Math.floor(Math.min(t.elapsed,t.duration)*1e3),i=Math.round(Math.abs(e.roll)/(2*Math.PI)),r=this.stunts;this.stunts={airtimeMs:r.airtimeMs+n,rolls:r.rolls+i},this.lastStunt={airtimeMs:n,rolls:i,coins:pi(this.stunts)-pi(r),remaining:1.6}}hitsCarrierSide(e,t,n){let i=Ot[this.playerModel],r=(this.speed-e.speed)*n,a=e.halfLength+i.halfLength,o=e.z+a;for(let l of[e.halfWidth+i.halfWidth,bt.halfWidth+i.halfWidth*.7]){let c=Wh(t-e.x,this.x-e.x,l,o,r);if(c!==null&&c>bt.entryDepth+1e-8&&c<2*a)return!0}return!1}jumpClears(e,t){let n=this.jump;if(!n)return!1;if(e===n.carrier&&(n.phase==="ramp"||n.up>0))return!0;let i=Math.tan(n.pitch),[r,a]=Ot[this.playerModel].wreckSize,o=n.height+a-a*Math.abs(Math.cos(n.roll))-r*Math.abs(Math.sin(n.roll));return Qo[e.kind].every(([l,c,,h])=>{let u=Math.max(-t,e.z+l-c),f=Math.min(t,e.z+l+c);return u>f||o-i*(i>=0?f:u)>h})}step(e,t,n=0){var u,f,d,g,x,m,p,v;if(this.crashed)return;(u=this.guide)!=null&&u.aligning&&(t=0,n=Math.max(0,n));let i=22+19*(1-Math.exp(-this.distance/1900)),r=n<0?0:n>0?this.tuning.topSpeed:i,a=n<0?this.tuning.braking:n>0?this.tuning.acceleration:2.5,o=Math.sign(r-this.speed)*Math.min(Math.abs(r-this.speed),a*e);this.braking=n<0||o<0,this.speed+=o,e>0&&this.stepSuspension(e,o/e),this.distance+=this.speed*e,this.progress.advance(e,this.distance),this.vx+=(Math.max(-1,Math.min(1,t))*Math.min(8.6,this.speed*.65)-this.vx)*(1-Math.exp(-this.tuning.steering*e));let l=this.x;this.x=Math.max(-4.45,Math.min(4.45,this.x+this.vx*e)),this.moveTraffic(e,this.speed),this.landingRoll*=Math.exp(-14*e),this.lastStunt&&(this.lastStunt.remaining-=e)<=0&&(this.lastStunt=null);let c=this.jump;if(this.stepJump(e,l,t),this.crashed)return;for(let _ of this.traffic){let b=Ot[this.playerModel],A=b.halfLength+_.halfLength,w=b.halfWidth+_.halfWidth;if(Math.abs(_.z)<A&&Math.abs(_.x-this.x)<w&&(_.kind!=="carrier"||this.hitsCarrierSide(_,l,e))&&!this.jumpClears(_,b.halfLength)){this.crashed=!0;let T=this.x-_.x,I=Math.sign(T)||Math.sign(this.vx)||(_.id%2?-1:1),y=Math.abs(this.speed-_.speed),M=Math.min(1,Math.abs(T)/w),D=I*(2.6+M*3.8);this.impact={time:0,x:this.x,z:0,lift:(d=(f=this.jump)==null?void 0:f.height)!=null?d:0,vx:this.vx*.62+D,forward:this.speed*.68+(_.z>0?y*.6:0),up:5.6+y*.07,yaw:-this.vx*.021,roll:((x=(g=this.jump)==null?void 0:g.roll)!=null?x:0)-this.vx*.009,pitch:(p=(m=this.jump)==null?void 0:m.pitch)!=null?p:0,spin:-I*(4+M*2.1),twist:-I*(1.35+M),hitX:this.x+(_.x-this.x)*b.halfWidth/w,hitZ:_.z*b.halfLength/A,grounded:!1,lastHit:0,hitCount:1,contacts:new Set([_.id])},this.jump=null,_.lastWreckHit=0,_.crashBraking=!0;return}}let h=Ot[this.playerModel];for(let _ of this.traffic){if(_.passed)continue;let b=h.halfLength+_.halfLength;if(this.jump||c||_.z<=-b)_.closePass=!1;else if(_.z<b&&this.speed>_.speed){let A=Math.abs(_.x-this.x)-(h.halfWidth+_.halfWidth);A>=0&&A<=ip+1e-8&&(_.closePass=!0)}_.z>=b&&(_.passed=!0,this.passes++,_.closePass&&this.progress.recordClosePass())}if((v=c==null?void 0:c.flight)!=null&&v.launched&&!this.jump&&this.recordLanding(c),this.guide){if(this.traffic=this.traffic.filter(_=>_.z<12),!this.guide.advance(e,n,this.x,this.stunts.airtimeMs>0))return;this.guide=null,this.addRow(-125,!0),this.addRow(-177)}this.traffic=this.traffic.filter(_=>{let b=_.twinRamp?320+(_.twinRamp==="second"?rl:0):200;return _.z<70&&_.z>-b}),this.extendRoad(),this.traffic.some(_=>_.z>16)||this.addRow(42+this.random()*12)}resolveWreckContacts(){var i;let e=this.impact;if(!e)return;let t=aa(e),n=new Set;for(let r=0;r<4;r++){let a=!1;for(let o of this.traffic)if(!(Math.abs(e.x-o.x)>3.7||Math.abs(e.z-o.z)>o.halfLength+2.6))for(let l of Qo[o.kind]){let c=kh(e,t,o,l,Ot[this.playerModel].wreckSize);if(!c)continue;let[h,u,f]=c.normal,d=c.depth+1e-4,g=!e.contacts.has(o.id)&&!n.has(o.id);n.add(o.id),a=!0,e.x+=h*d,e.lift=Math.max(0,e.lift+u*d),e.z+=f*d;let x=-(e.vx*h+e.up*u+(o.speed-e.forward)*f);if(x<=0)continue;let m=g&&x>2&&e.time-((i=o.lastWreckHit)!=null?i:-10)>.25,p=x*(m?1.22:1);if(e.vx+=p*h,e.forward-=p*f,e.up+=p*u,u>.7&&e.up<.4&&(e.up=0,e.grounded=!0),m){o.lastWreckHit=e.time,o.crashBraking=!0;let v=Math.sign(e.x-o.x)||Math.sign(h)||Math.sign(e.spin)||1;e.grounded=!1,e.up=Math.max(0,e.up)+Math.min(3.8,x*.22),e.spin-=v*Math.min(4,x*.32),e.twist-=v*Math.min(1.6,x*.13),e.lastHit=e.time,e.hitCount++,e.hitX=Math.max(o.x-o.halfWidth,Math.min(e.x,o.x+o.halfWidth)),e.hitZ=Math.max(o.z-o.halfLength,Math.min(e.z,o.z+o.halfLength))}}if(!a)break}e.contacts=n}get wreckSettled(){let e=this.impact;return!e||e.time<2.65||e.time-e.lastHit<1.45||!e.grounded||Math.hypot(e.vx,e.forward)>.35||Math.abs(e.spin)>.35?!1:!this.traffic.some(t=>{let n=t.z-e.z-t.halfLength;return Math.abs(t.x-e.x)<t.halfWidth+1.6&&n>0&&n<t.speed*6+2&&t.speed>2})}stepImpact(e){let t=this.impact;if(!t)return;if(this.stepSuspension(e,0),t.time+=e,this.moveTraffic(e,0),t.x+=t.vx*e,t.z-=t.forward*e,Math.abs(t.x)>5.05){let i=Math.sign(t.x);t.x=i*5.05,i*t.vx>0&&(t.vx*=-.3)}if((!t.grounded||t.lift>.001)&&(t.grounded=!1,t.up-=16*e,t.lift+=t.up*e,t.lift<=0&&t.up<0&&(t.lift=0,t.up*=-.29,t.spin*=.62,t.up<1&&(t.up=0,t.grounded=!0))),t.roll+=t.spin*e,t.yaw+=t.twist*e,t.pitch=.21*Math.sin(3.8*t.time)*Math.exp(-1.6*t.time),t.grounded){let i=Math.round(t.roll/(Math.PI/2))*Math.PI/2;t.roll+=(i-t.roll)*(1-Math.exp(-8*e))}let n=Math.exp(-(t.grounded?3.8:.72)*e);t.vx*=n,t.forward*=n,t.twist*=n,t.spin*=Math.exp(-(t.grounded?6:.33)*e),this.resolveWreckContacts()}};function al(s){function e(r){try{return s(r)}catch(a){return null}}function t(r){let a=Number(e(r));return Number.isSafeInteger(a)&&a>=0?a:0}let n=e("afterglow.vehicle")==="trail"?"trail":"sedan",i=["sedan.vehicle"];return n==="trail"&&i.push("trail.vehicle"),{id:"local",schemaVersion:3,revision:0,balance:0,selected:n,owned:i,loadouts:{sedan:pr(),trail:pr()},best:{endless:t("afterglow.distance"),timed:t("afterglow.timed.distance"),relay:0}}}function sn(s,e){return s.owned.includes(e+".vehicle")}var ol="afterglow.minigame.profile.v1";function qh(){let s="afterglow.minigame.firstDrive";try{return[ol,s,"afterglow.vehicle","afterglow.distance","afterglow.timed.distance"].some(e=>wx.getStorageSync(e)!=="")?!1:(wx.setStorageSync(s,!0),!0)}catch(e){return!1}}function ll(){var e,t,n;let s=wx.getStorageSync(ol);if(s==="")return{profile:al(i=>wx.getStorageSync(i)),receipt:null};if(((e=s==null?void 0:s.profile)==null?void 0:e.schemaVersion)!==3||!Number.isSafeInteger(s.profile.balance)||s.profile.balance<0||!sn(s.profile,s.profile.selected))throw new Error("\u65E0\u6CD5\u8BFB\u53D6\u672C\u673A\u73A9\u5BB6\u6863\u6848");return(n=(t=s.profile.best).relay)!=null||(t.relay=0),s}function Yh(s){s.profile.revision++,wx.setStorageSync(ol,s)}async function da(){return ll().profile}async function Kh(s,e){let t=ll(),{profile:n}=t;if(!Object.prototype.hasOwnProperty.call(di,s))throw new Error("\u672A\u77E5\u8F66\u578B");function i(a){if(n.balance<a)throw new Error(`\u8FD8\u5DEE ${a-n.balance} \u91CC\u7A0B\u5E01`);n.balance-=a}let r=n.loadouts[s];if(e.type!=="buyCar"&&!sn(n,s))throw new Error("\u8BF7\u5148\u89E3\u9501\u8F66\u578B");switch(e.type){case"buyCar":if(sn(n,s))throw new Error("\u5DF2\u8D2D\u4E70");i(di[s]),n.owned.push(s+".vehicle");break;case"selectCar":n.selected=s;break;case"upgrade":{let{part:a,level:o}=e;if(!fs.includes(a)||!Number.isInteger(o)||o<0||r.levels[a]!==o)throw new Error("\u7B49\u7EA7\u5DF2\u53D8\u66F4\uFF0C\u8BF7\u91CD\u65B0\u786E\u8BA4");if(o>=En)throw new Error("\u5DF2\u8FBE\u6700\u9AD8\u7B49\u7EA7");i(Wn[o]),r.levels[a]++;break}case"paint":{let a=nn.indexOf(e.color);if(a<0||a>r.levels.paintwork)throw new Error("\u6B64\u8F66\u6F06\u5C1A\u672A\u89E3\u9501");r.paint=e.color;break}default:throw new Error("\u672A\u77E5\u8F66\u5E93\u64CD\u4F5C")}return Yh(t),n}async function Zh(s){var l,c;let e=ll(),{profile:t}=e;if(((l=e.receipt)==null?void 0:l.runId)===s.runId)return{profile:t,result:e.receipt};let n=wx.getStorageSync("afterglow.receipt."+s.runId);if(n)return{profile:t,result:n};let i=Vh(s),r=t.balance+i.total;if(!Number.isSafeInteger(r))throw new Error("\u94B1\u5305\u4F59\u989D\u8D85\u51FA\u8303\u56F4");let a={...s,...i,balance:r};t.balance=r;let o=s.mode==="relay"?(c=s.gates)!=null?c:0:Math.floor(s.distance);return t.best[s.mode]=Math.max(t.best[s.mode],o),e.receipt&&wx.setStorageSync("afterglow.receipt."+e.receipt.runId,e.receipt),e.receipt=a,Yh(e),{profile:t,result:a}}var sp=0,Jh=1,rp=2;var Hf=1,ap=2,$n=3,Fn=0,Gt=1,Jt=2;var bi=0,Bs=1,ti=2,$h=3,jh=4,op=5,Yi=100,lp=101,cp=102,Qh=103,eu=104,hp=200,up=201,fp=202,dp=203,ql=204,Yl=205,pp=206,mp=207,gp=208,xp=209,_p=210,vp=211,yp=212,Mp=213,bp=214,Sp=0,wp=1,Tp=2,Ka=3,Ap=4,Ep=5,Rp=6,Cp=7,Oc=0,Pp=1,Lp=2,Si=0,Ip=1,Dp=2,Up=3,Np=4,Op=5,Fp=6,tu="attached",Bp="detached",Vf=300,Gs=301,Hs=302,Kl=303,Zl=304,Eo=306,Qi=1e3,on=1001,Nr=1002,Tt=1003,Za=1004;var Rr=1005;var pt=1006,Fc=1007;var Ai=1008;var wi=1009,kp=1010,zp=1011,Bc=1012,Wf=1013,yi=1014,Qn=1015,Or=1016,Xf=1017,qf=1018,Ji=1020,Gp=1021,gn=1023,Hp=1024,Vp=1025,$i=1026,Vs=1027,Wp=1028,Yf=1029,Xp=1030,Kf=1031,Zf=1033,cl=33776,hl=33777,ul=33778,fl=33779,nu=35840,iu=35841,su=35842,ru=35843,Jf=36196,au=37492,ou=37496,lu=37808,cu=37809,hu=37810,uu=37811,fu=37812,du=37813,pu=37814,mu=37815,gu=37816,xu=37817,_u=37818,vu=37819,yu=37820,Mu=37821,dl=36492,bu=36494,Su=36495,qp=36283,wu=36284,Tu=36285,Au=36286;var Ws=2300,es=2301,pl=2302,Eu=2400,Ru=2401,Cu=2402,Yp=2500;var $f=0,Ro=1,$r=2,jf=3e3,ji=3001,Kp=3200,Zp=3201,kc=0,Jp=1,xn="",Qe="srgb",Et="srgb-linear",zc="display-p3",Co="display-p3-linear",Ja="linear",ft="srgb",$a="rec709",ja="p3";var ps=7680;var Pu=519,$p=512,jp=513,Qp=514,Qf=515,em=516,tm=517,nm=518,im=519,Jl=35044,Po=35048;var Lu="300 es",$l=1035,ei=2e3,Qa=2001,Ei=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let i=this._listeners[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}},kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Iu=1234567,Cr=Math.PI/180,Xs=180/Math.PI;function _n(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(kt[s&255]+kt[s>>8&255]+kt[s>>16&255]+kt[s>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]).toLowerCase()}function Nt(s,e,t){return Math.max(e,Math.min(t,s))}function Gc(s,e){return(s%e+e)%e}function sm(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function rm(s,e,t){return s!==e?(t-s)/(e-s):0}function Pr(s,e,t){return(1-t)*s+t*e}function am(s,e,t,n){return Pr(s,e,1-Math.exp(-t*n))}function om(s,e=1){return e-Math.abs(Gc(s,e*2)-e)}function lm(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function cm(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function hm(s,e){return s+Math.floor(Math.random()*(e-s+1))}function um(s,e){return s+Math.random()*(e-s)}function fm(s){return s*(.5-Math.random())}function dm(s){s!==void 0&&(Iu=s);let e=Iu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function pm(s){return s*Cr}function mm(s){return s*Xs}function jl(s){return(s&s-1)===0&&s!==0}function gm(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function eo(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function xm(s,e,t,n,i){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),f=a((e-n)/2),d=r((n-e)/2),g=a((n-e)/2);switch(i){case"XYX":s.set(o*h,l*u,l*f,o*c);break;case"YZY":s.set(l*f,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*f,o*h,o*c);break;case"XZX":s.set(o*h,l*g,l*d,o*c);break;case"YXY":s.set(l*d,o*h,l*g,o*c);break;case"ZYZ":s.set(l*g,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function On(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function st(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var wt={DEG2RAD:Cr,RAD2DEG:Xs,generateUUID:_n,clamp:Nt,euclideanModulo:Gc,mapLinear:sm,inverseLerp:rm,lerp:Pr,damp:am,pingpong:om,smoothstep:lm,smootherstep:cm,randInt:hm,randFloat:um,randFloatSpread:fm,seededRandom:dm,degToRad:pm,radToDeg:mm,isPowerOfTwo:jl,ceilPowerOfTwo:gm,floorPowerOfTwo:eo,setQuaternionFromProperEuler:xm,normalize:st,denormalize:On},ue=class s{constructor(e=0,t=0){s.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ze=class s{constructor(e,t,n,i,r,a,o,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,l,c)}set(e,t,n,i,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],g=n[8],x=i[0],m=i[3],p=i[6],v=i[1],_=i[4],b=i[7],A=i[2],w=i[5],T=i[8];return r[0]=a*x+o*v+l*A,r[3]=a*m+o*_+l*w,r[6]=a*p+o*b+l*T,r[1]=c*x+h*v+u*A,r[4]=c*m+h*_+u*w,r[7]=c*p+h*b+u*T,r[2]=f*x+d*v+g*A,r[5]=f*m+d*_+g*w,r[8]=f*p+d*b+g*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,g=t*u+n*f+i*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(i*c-h*n)*x,e[2]=(o*n-i*a)*x,e[3]=f*x,e[4]=(h*t-i*l)*x,e[5]=(i*r-o*t)*x,e[6]=d*x,e[7]=(n*l-c*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(ml.makeScale(e,t)),this}rotate(e){return this.premultiply(ml.makeRotation(-e)),this}translate(e,t){return this.premultiply(ml.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ml=new Ze;function ed(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Fr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function _m(){let s=Fr("canvas");return s.style.display="block",s}var Du={};function Lr(s){s in Du||(Du[s]=!0,console.warn(s))}var Uu=new Ze().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Nu=new Ze().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),pa={[Et]:{transfer:Ja,primaries:$a,toReference:s=>s,fromReference:s=>s},[Qe]:{transfer:ft,primaries:$a,toReference:s=>s.convertSRGBToLinear(),fromReference:s=>s.convertLinearToSRGB()},[Co]:{transfer:Ja,primaries:ja,toReference:s=>s.applyMatrix3(Nu),fromReference:s=>s.applyMatrix3(Uu)},[zc]:{transfer:ft,primaries:ja,toReference:s=>s.convertSRGBToLinear().applyMatrix3(Nu),fromReference:s=>s.applyMatrix3(Uu).convertLinearToSRGB()}},vm=new Set([Et,Co]),nt={enabled:!0,_workingColorSpace:Et,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(s){if(!vm.has(s))throw new Error(`Unsupported working color space, "${s}".`);this._workingColorSpace=s},convert:function(s,e,t){if(this.enabled===!1||e===t||!e||!t)return s;let n=pa[e].toReference,i=pa[t].fromReference;return i(n(s))},fromWorkingColorSpace:function(s,e){return this.convert(s,this._workingColorSpace,e)},toWorkingColorSpace:function(s,e){return this.convert(s,e,this._workingColorSpace)},getPrimaries:function(s){return pa[s].primaries},getTransfer:function(s){return s===xn?Ja:pa[s].transfer}};function ks(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function gl(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ms,to=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{ms===void 0&&(ms=Fr("canvas")),ms.width=e.width,ms.height=e.height;let n=ms.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=ms}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=Fr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=ks(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ks(t[n]/255)*255):t[n]=ks(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ym=0,no=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ym++}),this.uuid=_n(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(xl(i[a].image)):r.push(xl(i[a]))}else r=xl(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function xl(s){return typeof HTMLImageElement!="undefined"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&s instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&s instanceof ImageBitmap?to.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Mm=0,yt=class s extends Ei{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=on,i=on,r=pt,a=Ai,o=gn,l=wi,c=s.DEFAULT_ANISOTROPY,h=xn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Mm++}),this.uuid=_n(),this.name="",this.source=new no(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ue(0,0),this.repeat=new ue(1,1),this.center=new ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Lr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ji?Qe:xn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Vf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Qi:e.x=e.x-Math.floor(e.x);break;case on:e.x=e.x<0?0:1;break;case Nr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Qi:e.y=e.y-Math.floor(e.y);break;case on:e.y=e.y<0?0:1;break;case Nr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Lr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Qe?ji:jf}set encoding(e){Lr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===ji?Qe:xn}};yt.DEFAULT_IMAGE=null;yt.DEFAULT_MAPPING=Vf;yt.DEFAULT_ANISOTROPY=1;var at=class s{constructor(e=0,t=0,n=0,i=1){s.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(c+1)/2,b=(d+1)/2,A=(p+1)/2,w=(h+f)/4,T=(u+x)/4,I=(g+m)/4;return _>b&&_>A?_<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(_),i=w/n,r=T/n):b>A?b<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(b),n=w/i,r=I/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=T/r,i=I/r),this.set(n,i,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-x)/v,this.z=(f-h)/v,this.w=Math.acos((c+d+p-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ql=class extends Ei{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new at(0,0,e,t),this.scissorTest=!1,this.viewport=new at(0,0,e,t);let i={width:e,height:t,depth:1};n.encoding!==void 0&&(Lr("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===ji?Qe:xn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pt,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new yt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new no(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ni=class extends Ql{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},io=class extends yt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Tt,this.minFilter=Tt,this.wrapR=on,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ec=class extends yt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Tt,this.minFilter=Tt,this.wrapR=on,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var In=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=r[a+0],d=r[a+1],g=r[a+2],x=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=d,e[t+2]=g,e[t+3]=x;return}if(u!==x||l!==f||c!==d||h!==g){let m=1-o,p=l*f+c*d+h*g+u*x,v=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let A=Math.sqrt(_),w=Math.atan2(A,p*v);m=Math.sin(m*w)/A,o=Math.sin(o*w)/A}let b=o*v;if(l=l*m+f*b,c=c*m+d*b,h=h*m+g*b,u=u*m+x*b,m===1-o){let A=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=A,c*=A,h*=A,u*=A}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],f=r[a+1],d=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*d-c*f,e[t+1]=l*g+h*f+c*u-o*d,e[t+2]=c*g+h*d+o*f-l*u,e[t+3]=h*g-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),f=l(n/2),d=l(i/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Nt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-t;return this._w=d*a+t*this._w,this._x=d*n+t*this._x,this._y=d*i+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),i=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(i),n*Math.sin(r),n*Math.cos(r),t*Math.sin(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class s{constructor(e=0,t=0,n=0){s.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ou.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ou.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),h=2*(o*t-r*i),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _l.copy(this).projectOnVector(e),this.sub(_l)}reflect(e){return this.sub(_l.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},_l=new B,Ou=new In,vn=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Cn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Cn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Cn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Cn):Cn.fromBufferAttribute(r,a),Cn.applyMatrix4(e.matrixWorld),this.expandByPoint(Cn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ma.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ma.copy(n.boundingBox)),ma.applyMatrix4(e.matrixWorld),this.union(ma)}let i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,Cn),Cn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(_r),ga.subVectors(this.max,_r),gs.subVectors(e.a,_r),xs.subVectors(e.b,_r),_s.subVectors(e.c,_r),mi.subVectors(xs,gs),gi.subVectors(_s,xs),Hi.subVectors(gs,_s);let t=[0,-mi.z,mi.y,0,-gi.z,gi.y,0,-Hi.z,Hi.y,mi.z,0,-mi.x,gi.z,0,-gi.x,Hi.z,0,-Hi.x,-mi.y,mi.x,0,-gi.y,gi.x,0,-Hi.y,Hi.x,0];return!vl(t,gs,xs,_s,ga)||(t=[1,0,0,0,1,0,0,0,1],!vl(t,gs,xs,_s,ga))?!1:(xa.crossVectors(mi,gi),t=[xa.x,xa.y,xa.z],vl(t,gs,xs,_s,ga))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Cn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Cn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Xn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Xn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Xn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Xn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Xn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Xn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Xn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Xn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Xn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Xn=[new B,new B,new B,new B,new B,new B,new B,new B],Cn=new B,ma=new vn,gs=new B,xs=new B,_s=new B,mi=new B,gi=new B,Hi=new B,_r=new B,ga=new B,xa=new B,Vi=new B;function vl(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Vi.fromArray(s,r);let o=i.x*Math.abs(Vi.x)+i.y*Math.abs(Vi.y)+i.z*Math.abs(Vi.z),l=e.dot(Vi),c=t.dot(Vi),h=n.dot(Vi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var bm=new vn,vr=new B,yl=new B,ln=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):bm.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vr.subVectors(e,this.center);let t=vr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(vr,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(yl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vr.copy(e.center).add(yl)),this.expandByPoint(vr.copy(e.center).sub(yl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},qn=new B,Ml=new B,_a=new B,xi=new B,bl=new B,va=new B,Sl=new B,qs=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qn.copy(this.origin).addScaledVector(this.direction,t),qn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Ml.copy(e).add(t).multiplyScalar(.5),_a.copy(t).sub(e).normalize(),xi.copy(this.origin).sub(Ml);let r=e.distanceTo(t)*.5,a=-this.direction.dot(_a),o=xi.dot(this.direction),l=-xi.dot(_a),c=xi.lengthSq(),h=Math.abs(1-a*a),u,f,d,g;if(h>0)if(u=a*l-o,f=a*o-l,g=r*h,u>=0)if(f>=-g)if(f<=g){let x=1/h;u*=x,f*=x,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ml).addScaledVector(_a,f),d}intersectSphere(e,t){qn.subVectors(e.center,this.origin);let n=qn.dot(this.direction),i=qn.dot(qn)-n*n,r=e.radius*e.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,i=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,i=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,qn)!==null}intersectTriangle(e,t,n,i,r){bl.subVectors(t,e),va.subVectors(n,e),Sl.crossVectors(bl,va);let a=this.direction.dot(Sl),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;xi.subVectors(this.origin,e);let l=o*this.direction.dot(va.crossVectors(xi,va));if(l<0)return null;let c=o*this.direction.dot(bl.cross(xi));if(c<0||l+c>a)return null;let h=-o*xi.dot(Sl);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},qe=class s{constructor(e,t,n,i,r,a,o,l,c,h,u,f,d,g,x,m){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,l,c,h,u,f,d,g,x,m)}set(e,t,n,i,r,a,o,l,c,h,u,f,d,g,x,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/vs.setFromMatrixColumn(e,0).length(),r=1/vs.setFromMatrixColumn(e,1).length(),a=1/vs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,g=o*h,x=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+g*c,t[5]=f-x*c,t[9]=-o*l,t[2]=x-f*c,t[6]=g+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,g=c*h,x=c*u;t[0]=f+x*o,t[4]=g*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-g,t[6]=x+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,g=c*h,x=c*u;t[0]=f-x*o,t[4]=-a*u,t[8]=g+d*o,t[1]=d+g*o,t[5]=a*h,t[9]=x-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,g=o*h,x=o*u;t[0]=l*h,t[4]=g*c-d,t[8]=f*c+x,t[1]=l*u,t[5]=x*c+f,t[9]=d*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,g=o*l,x=o*c;t[0]=l*h,t[4]=x-f*u,t[8]=g*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+g,t[10]=f-x*u}else if(e.order==="XZY"){let f=a*l,d=a*c,g=o*l,x=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+x,t[5]=a*h,t[9]=d*u-g,t[2]=g*u-d,t[6]=o*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Sm,e,wm)}lookAt(e,t,n){let i=this.elements;return rn.subVectors(e,t),rn.lengthSq()===0&&(rn.z=1),rn.normalize(),_i.crossVectors(n,rn),_i.lengthSq()===0&&(Math.abs(n.z)===1?rn.x+=1e-4:rn.z+=1e-4,rn.normalize(),_i.crossVectors(n,rn)),_i.normalize(),ya.crossVectors(rn,_i),i[0]=_i.x,i[4]=ya.x,i[8]=rn.x,i[1]=_i.y,i[5]=ya.y,i[9]=rn.y,i[2]=_i.z,i[6]=ya.z,i[10]=rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],g=n[2],x=n[6],m=n[10],p=n[14],v=n[3],_=n[7],b=n[11],A=n[15],w=i[0],T=i[4],I=i[8],y=i[12],M=i[1],D=i[5],F=i[9],V=i[13],R=i[2],L=i[6],C=i[10],N=i[14],U=i[3],H=i[7],G=i[11],K=i[15];return r[0]=a*w+o*M+l*R+c*U,r[4]=a*T+o*D+l*L+c*H,r[8]=a*I+o*F+l*C+c*G,r[12]=a*y+o*V+l*N+c*K,r[1]=h*w+u*M+f*R+d*U,r[5]=h*T+u*D+f*L+d*H,r[9]=h*I+u*F+f*C+d*G,r[13]=h*y+u*V+f*N+d*K,r[2]=g*w+x*M+m*R+p*U,r[6]=g*T+x*D+m*L+p*H,r[10]=g*I+x*F+m*C+p*G,r[14]=g*y+x*V+m*N+p*K,r[3]=v*w+_*M+b*R+A*U,r[7]=v*T+_*D+b*L+A*H,r[11]=v*I+_*F+b*C+A*G,r[15]=v*y+_*V+b*N+A*K,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],g=e[3],x=e[7],m=e[11],p=e[15];return g*(+r*l*u-i*c*u-r*o*f+n*c*f+i*o*d-n*l*d)+x*(+t*l*d-t*c*f+r*a*f-i*a*d+i*c*h-r*l*h)+m*(+t*c*u-t*o*d-r*a*u+n*a*d+r*o*h-n*c*h)+p*(-i*o*h-t*l*u+t*o*f+i*a*u-n*a*f+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],g=e[12],x=e[13],m=e[14],p=e[15],v=u*m*c-x*f*c+x*l*d-o*m*d-u*l*p+o*f*p,_=g*f*c-h*m*c-g*l*d+a*m*d+h*l*p-a*f*p,b=h*x*c-g*u*c+g*o*d-a*x*d-h*o*p+a*u*p,A=g*u*l-h*x*l-g*o*f+a*x*f+h*o*m-a*u*m,w=t*v+n*_+i*b+r*A;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/w;return e[0]=v*T,e[1]=(x*f*r-u*m*r-x*i*d+n*m*d+u*i*p-n*f*p)*T,e[2]=(o*m*r-x*l*r+x*i*c-n*m*c-o*i*p+n*l*p)*T,e[3]=(u*l*r-o*f*r-u*i*c+n*f*c+o*i*d-n*l*d)*T,e[4]=_*T,e[5]=(h*m*r-g*f*r+g*i*d-t*m*d-h*i*p+t*f*p)*T,e[6]=(g*l*r-a*m*r-g*i*c+t*m*c+a*i*p-t*l*p)*T,e[7]=(a*f*r-h*l*r+h*i*c-t*f*c-a*i*d+t*l*d)*T,e[8]=b*T,e[9]=(g*u*r-h*x*r-g*n*d+t*x*d+h*n*p-t*u*p)*T,e[10]=(a*x*r-g*o*r+g*n*c-t*x*c-a*n*p+t*o*p)*T,e[11]=(h*o*r-a*u*r-h*n*c+t*u*c+a*n*d-t*o*d)*T,e[12]=A*T,e[13]=(h*x*i-g*u*i+g*n*f-t*x*f-h*n*m+t*u*m)*T,e[14]=(g*o*i-a*x*i-g*n*l+t*x*l+a*n*m-t*o*m)*T,e[15]=(a*u*i-h*o*i+h*n*l-t*u*l-a*n*f+t*o*f)*T,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,g=r*u,x=a*h,m=a*u,p=o*u,v=l*c,_=l*h,b=l*u,A=n.x,w=n.y,T=n.z;return i[0]=(1-(x+p))*A,i[1]=(d+b)*A,i[2]=(g-_)*A,i[3]=0,i[4]=(d-b)*w,i[5]=(1-(f+p))*w,i[6]=(m+v)*w,i[7]=0,i[8]=(g+_)*T,i[9]=(m-v)*T,i[10]=(1-(f+x))*T,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,r=vs.set(i[0],i[1],i[2]).length(),a=vs.set(i[4],i[5],i[6]).length(),o=vs.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],Pn.copy(this);let c=1/r,h=1/a,u=1/o;return Pn.elements[0]*=c,Pn.elements[1]*=c,Pn.elements[2]*=c,Pn.elements[4]*=h,Pn.elements[5]*=h,Pn.elements[6]*=h,Pn.elements[8]*=u,Pn.elements[9]*=u,Pn.elements[10]*=u,t.setFromRotationMatrix(Pn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,i,r,a,o=ei){let l=this.elements,c=2*r/(t-e),h=2*r/(n-i),u=(t+e)/(t-e),f=(n+i)/(n-i),d,g;if(o===ei)d=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Qa)d=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,a,o=ei){let l=this.elements,c=1/(t-e),h=1/(n-i),u=1/(a-r),f=(t+e)*c,d=(n+i)*h,g,x;if(o===ei)g=(a+r)*u,x=-2*u;else if(o===Qa)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=x,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},vs=new B,Pn=new qe,Sm=new B(0,0,0),wm=new B(1,1,1),_i=new B,ya=new B,rn=new B,Fu=new qe,Bu=new In,so=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(t){case"XYZ":this._y=Math.asin(Nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Nt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Nt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Fu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Fu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Bu.setFromEuler(this),this.setFromQuaternion(Bu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};so.DEFAULT_ORDER="XYZ";var ro=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Tm=0,ku=new B,ys=new In,Yn=new qe,Ma=new B,yr=new B,Am=new B,Em=new In,zu=new B(1,0,0),Gu=new B(0,1,0),Hu=new B(0,0,1),Rm={type:"added"},Cm={type:"removed"},tt=class s extends Ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Tm++}),this.uuid=_n(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new B,t=new so,n=new In,i=new B(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new qe},normalMatrix:{value:new Ze}}),this.matrix=new qe,this.matrixWorld=new qe,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ro,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.multiply(ys),this}rotateOnWorldAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.premultiply(ys),this}rotateX(e){return this.rotateOnAxis(zu,e)}rotateY(e){return this.rotateOnAxis(Gu,e)}rotateZ(e){return this.rotateOnAxis(Hu,e)}translateOnAxis(e,t){return ku.copy(e).applyQuaternion(this.quaternion),this.position.add(ku.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(zu,e)}translateY(e){return this.translateOnAxis(Gu,e)}translateZ(e){return this.translateOnAxis(Hu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Yn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ma.copy(e):Ma.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),yr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Yn.lookAt(yr,Ma,this.up):Yn.lookAt(Ma,yr,this.up),this.quaternion.setFromRotationMatrix(Yn),i&&(Yn.extractRotation(i.matrixWorld),ys.setFromRotationMatrix(Yn),this.quaternion.premultiply(ys.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(Rm)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Cm)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Yn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Yn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Yn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yr,e,Am),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yr,Em,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++){let r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let i=this.children;for(let r=0,a=i.length;r<a;r++){let o=i[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));i.material=o}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};tt.DEFAULT_UP=new B(0,1,0);tt.DEFAULT_MATRIX_AUTO_UPDATE=!0;tt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ln=new B,Kn=new B,wl=new B,Zn=new B,Ms=new B,bs=new B,Vu=new B,Tl=new B,Al=new B,El=new B,ba=!1,Zi=class s{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Ln.subVectors(e,t),i.cross(Ln);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Ln.subVectors(i,t),Kn.subVectors(n,t),wl.subVectors(e,t);let a=Ln.dot(Ln),o=Ln.dot(Kn),l=Ln.dot(wl),c=Kn.dot(Kn),h=Kn.dot(wl),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-d-g,g,d)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Zn)===null?!1:Zn.x>=0&&Zn.y>=0&&Zn.x+Zn.y<=1}static getUV(e,t,n,i,r,a,o,l){return ba===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ba=!0),this.getInterpolation(e,t,n,i,r,a,o,l)}static getInterpolation(e,t,n,i,r,a,o,l){return this.getBarycoord(e,t,n,i,Zn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Zn.x),l.addScaledVector(a,Zn.y),l.addScaledVector(o,Zn.z),l)}static isFrontFacing(e,t,n,i){return Ln.subVectors(n,t),Kn.subVectors(e,t),Ln.cross(Kn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ln.subVectors(this.c,this.b),Kn.subVectors(this.a,this.b),Ln.cross(Kn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,i,r){return ba===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ba=!0),s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,a,o;Ms.subVectors(i,n),bs.subVectors(r,n),Tl.subVectors(e,n);let l=Ms.dot(Tl),c=bs.dot(Tl);if(l<=0&&c<=0)return t.copy(n);Al.subVectors(e,i);let h=Ms.dot(Al),u=bs.dot(Al);if(h>=0&&u<=h)return t.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Ms,a);El.subVectors(e,r);let d=Ms.dot(El),g=bs.dot(El);if(g>=0&&d<=g)return t.copy(r);let x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(bs,o);let m=h*g-d*u;if(m<=0&&u-h>=0&&d-g>=0)return Vu.subVectors(r,i),o=(u-h)/(u-h+(d-g)),t.copy(i).addScaledVector(Vu,o);let p=1/(m+x+f);return a=x*p,o=f*p,t.copy(n).addScaledVector(Ms,a).addScaledVector(bs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},td={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},vi={h:0,s:0,l:0},Sa={h:0,s:0,l:0};function Rl(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var de=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Qe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=nt.workingColorSpace){return this.r=e,this.g=t,this.b=n,nt.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=nt.workingColorSpace){if(e=Gc(e,1),t=Nt(t,0,1),n=Nt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Rl(a,r,e+1/3),this.g=Rl(a,r,e),this.b=Rl(a,r,e-1/3)}return nt.toWorkingColorSpace(this,i),this}setStyle(e,t=Qe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Qe){let n=td[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ks(e.r),this.g=ks(e.g),this.b=ks(e.b),this}copyLinearToSRGB(e){return this.r=gl(e.r),this.g=gl(e.g),this.b=gl(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Qe){return nt.fromWorkingColorSpace(zt.copy(this),e),Math.round(Nt(zt.r*255,0,255))*65536+Math.round(Nt(zt.g*255,0,255))*256+Math.round(Nt(zt.b*255,0,255))}getHexString(e=Qe){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.fromWorkingColorSpace(zt.copy(this),t);let n=zt.r,i=zt.g,r=zt.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.fromWorkingColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=Qe){nt.fromWorkingColorSpace(zt.copy(this),e);let t=zt.r,n=zt.g,i=zt.b;return e!==Qe?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(vi),this.setHSL(vi.h+e,vi.s+t,vi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(vi),e.getHSL(Sa);let n=Pr(vi.h,Sa.h,t),i=Pr(vi.s,Sa.s,t),r=Pr(vi.l,Sa.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},zt=new de;de.NAMES=td;var Pm=0,Yt=class extends Ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Pm++}),this.uuid=_n(),this.name="",this.type="Material",this.blending=Bs,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ql,this.blendDst=Yl,this.blendEquation=Yi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new de(0,0,0),this.blendAlpha=0,this.depthFunc=Ka,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ps,this.stencilZFail=ps,this.stencilZPass=ps,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Bs&&(n.blending=this.blending),this.side!==Fn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ql&&(n.blendSrc=this.blendSrc),this.blendDst!==Yl&&(n.blendDst=this.blendDst),this.blendEquation!==Yi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ka&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Pu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ps&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ps&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ps&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},et=class extends Yt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new de(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Oc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var St=new B,wa=new ue,vt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Jl,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Qn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)wa.fromBufferAttribute(this,t),wa.applyMatrix3(e),this.setXY(t,wa.x,wa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=On(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=st(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=On(t,this.array)),t}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=On(t,this.array)),t}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=On(t,this.array)),t}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=On(t,this.array)),t}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array),r=st(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Jl&&(e.usage=this.usage),e}};var ao=class extends vt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var oo=class extends vt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var He=class extends vt{constructor(e,t,n){super(new Float32Array(e),t,n)}};var Lm=0,mn=new qe,Cl=new tt,Ss=new B,an=new vn,Mr=new vn,Ut=new B,rt=class s extends Ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Lm++}),this.uuid=_n(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ed(e)?oo:ao)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return mn.makeRotationFromQuaternion(e),this.applyMatrix4(mn),this}rotateX(e){return mn.makeRotationX(e),this.applyMatrix4(mn),this}rotateY(e){return mn.makeRotationY(e),this.applyMatrix4(mn),this}rotateZ(e){return mn.makeRotationZ(e),this.applyMatrix4(mn),this}translate(e,t,n){return mn.makeTranslation(e,t,n),this.applyMatrix4(mn),this}scale(e,t,n){return mn.makeScale(e,t,n),this.applyMatrix4(mn),this}lookAt(e){return Cl.lookAt(e),Cl.updateMatrix(),this.applyMatrix4(Cl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ss).negate(),this.translate(Ss.x,Ss.y,Ss.z),this}setFromPoints(e){let t=[];for(let n=0,i=e.length;n<i;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new He(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];an.setFromBufferAttribute(r),this.morphTargetsRelative?(Ut.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(Ut),Ut.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(Ut)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new B,1/0);return}if(e){let n=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Mr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ut.addVectors(an.min,Mr.min),an.expandByPoint(Ut),Ut.addVectors(an.max,Mr.max),an.expandByPoint(Ut)):(an.expandByPoint(Mr.min),an.expandByPoint(Mr.max))}an.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)Ut.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Ut));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ut.fromBufferAttribute(o,c),l&&(Ss.fromBufferAttribute(e,c),Ut.add(Ss)),i=Math.max(i,n.distanceToSquared(Ut))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.array,i=t.position.array,r=t.normal.array,a=t.uv.array,o=i.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new vt(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let M=0;M<o;M++)c[M]=new B,h[M]=new B;let u=new B,f=new B,d=new B,g=new ue,x=new ue,m=new ue,p=new B,v=new B;function _(M,D,F){u.fromArray(i,M*3),f.fromArray(i,D*3),d.fromArray(i,F*3),g.fromArray(a,M*2),x.fromArray(a,D*2),m.fromArray(a,F*2),f.sub(u),d.sub(u),x.sub(g),m.sub(g);let V=1/(x.x*m.y-m.x*x.y);isFinite(V)&&(p.copy(f).multiplyScalar(m.y).addScaledVector(d,-x.y).multiplyScalar(V),v.copy(d).multiplyScalar(x.x).addScaledVector(f,-m.x).multiplyScalar(V),c[M].add(p),c[D].add(p),c[F].add(p),h[M].add(v),h[D].add(v),h[F].add(v))}let b=this.groups;b.length===0&&(b=[{start:0,count:n.length}]);for(let M=0,D=b.length;M<D;++M){let F=b[M],V=F.start,R=F.count;for(let L=V,C=V+R;L<C;L+=3)_(n[L+0],n[L+1],n[L+2])}let A=new B,w=new B,T=new B,I=new B;function y(M){T.fromArray(r,M*3),I.copy(T);let D=c[M];A.copy(D),A.sub(T.multiplyScalar(T.dot(D))).normalize(),w.crossVectors(I,D);let V=w.dot(h[M])<0?-1:1;l[M*4]=A.x,l[M*4+1]=A.y,l[M*4+2]=A.z,l[M*4+3]=V}for(let M=0,D=b.length;M<D;++M){let F=b[M],V=F.start,R=F.count;for(let L=V,C=V+R;L<C;L+=3)y(n[L+0]),y(n[L+1]),y(n[L+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new vt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new B,r=new B,a=new B,o=new B,l=new B,c=new B,h=new B,u=new B;if(e)for(let f=0,d=e.count;f<d;f+=3){let g=e.getX(f+0),x=e.getX(f+1),m=e.getX(f+2);i.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)i.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ut.fromBufferAttribute(e,t),Ut.normalize(),e.setXYZ(t,Ut.x,Ut.y,Ut.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*h;for(let p=0;p<h;p++)f[g++]=c[d++]}return new vt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,n);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Wu=new qe,Wi=new qs,Ta=new ln,Xu=new B,ws=new B,Ts=new B,As=new B,Pl=new B,Aa=new B,Ea=new ue,Ra=new ue,Ca=new ue,qu=new B,Yu=new B,Ku=new B,Pa=new B,La=new B,De=class extends tt{constructor(e=new rt,t=new et){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(r&&o){Aa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Pl.fromBufferAttribute(u,e),a?Aa.addScaledVector(Pl,h):Aa.addScaledVector(Pl.sub(t),h))}t.add(Aa)}return t}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ta.copy(n.boundingSphere),Ta.applyMatrix4(r),Wi.copy(e.ray).recast(e.near),!(Ta.containsPoint(Wi.origin)===!1&&(Wi.intersectSphere(Ta,Xu)===null||Wi.origin.distanceToSquared(Xu)>(e.far-e.near)**2))&&(Wu.copy(r).invert(),Wi.copy(e.ray).applyMatrix4(Wu),!(n.boundingBox!==null&&Wi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Wi)))}_computeIntersections(e,t,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=a[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let b=v,A=_;b<A;b+=3){let w=o.getX(b),T=o.getX(b+1),I=o.getX(b+2);i=Ia(this,p,e,n,c,h,u,w,T,I),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let g=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=o.getX(m),_=o.getX(m+1),b=o.getX(m+2);i=Ia(this,a,e,n,c,h,u,v,_,b),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=a[m.materialIndex],v=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let b=v,A=_;b<A;b+=3){let w=b,T=b+1,I=b+2;i=Ia(this,p,e,n,c,h,u,w,T,I),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=m,_=m+1,b=m+2;i=Ia(this,a,e,n,c,h,u,v,_,b),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function Im(s,e,t,n,i,r,a,o){let l;if(e.side===Gt?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,e.side===Fn,o),l===null)return null;La.copy(o),La.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(La);return c<t.near||c>t.far?null:{distance:c,point:La.clone(),object:s}}function Ia(s,e,t,n,i,r,a,o,l,c){s.getVertexPosition(o,ws),s.getVertexPosition(l,Ts),s.getVertexPosition(c,As);let h=Im(s,e,t,n,ws,Ts,As,Pa);if(h){i&&(Ea.fromBufferAttribute(i,o),Ra.fromBufferAttribute(i,l),Ca.fromBufferAttribute(i,c),h.uv=Zi.getInterpolation(Pa,ws,Ts,As,Ea,Ra,Ca,new ue)),r&&(Ea.fromBufferAttribute(r,o),Ra.fromBufferAttribute(r,l),Ca.fromBufferAttribute(r,c),h.uv1=Zi.getInterpolation(Pa,ws,Ts,As,Ea,Ra,Ca,new ue),h.uv2=h.uv1),a&&(qu.fromBufferAttribute(a,o),Yu.fromBufferAttribute(a,l),Ku.fromBufferAttribute(a,c),h.normal=Zi.getInterpolation(Pa,ws,Ts,As,qu,Yu,Ku,new B),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new B,materialIndex:0};Zi.getNormal(ws,Ts,As,u.normal),h.face=u}return h}var Dn=class s extends rt{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,i,a,2),g("x","z","y",1,-1,e,n,-t,i,a,3),g("x","y","z",1,-1,e,t,n,i,r,4),g("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new He(c,3)),this.setAttribute("normal",new He(h,3)),this.setAttribute("uv",new He(u,2));function g(x,m,p,v,_,b,A,w,T,I,y){let M=b/T,D=A/I,F=b/2,V=A/2,R=w/2,L=T+1,C=I+1,N=0,U=0,H=new B;for(let G=0;G<C;G++){let K=G*D-V;for(let te=0;te<L;te++){let Y=te*M-F;H[x]=Y*v,H[m]=K*_,H[p]=R,c.push(H.x,H.y,H.z),H[x]=0,H[m]=0,H[p]=w>0?1:-1,h.push(H.x,H.y,H.z),u.push(te/T),u.push(1-G/I),N+=1}}for(let G=0;G<I;G++)for(let K=0;K<T;K++){let te=f+K+L*G,Y=f+K+L*(G+1),J=f+(K+1)+L*(G+1),ce=f+(K+1)+L*G;l.push(te,Y,ce),l.push(Y,J,ce),U+=6}o.addGroup(d,U,y),d+=U,f+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ys(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function qt(s){let e={};for(let t=0;t<s.length;t++){let n=Ys(s[t]);for(let i in n)e[i]=n[i]}return e}function Dm(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function nd(s){return s.getRenderTarget()===null?s.outputColorSpace:nt.workingColorSpace}var Um={clone:Ys,merge:qt},Nm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Om=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,cn=class extends Yt{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nm,this.fragmentShader=Om,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ys(e.uniforms),this.uniformsGroups=Dm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Ks=class extends tt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qe,this.projectionMatrix=new qe,this.projectionMatrixInverse=new qe,this.coordinateSystem=ei}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},At=class extends Ks{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Xs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Cr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Xs*2*Math.atan(Math.tan(Cr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Cr*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,t-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Es=-90,Rs=1,tc=class extends tt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new At(Es,Rs,e,t);i.layers=this.layers,this.add(i);let r=new At(Es,Rs,e,t);r.layers=this.layers,this.add(r);let a=new At(Es,Rs,e,t);a.layers=this.layers,this.add(a);let o=new At(Es,Rs,e,t);o.layers=this.layers,this.add(o);let l=new At(Es,Rs,e,t);l.layers=this.layers,this.add(l);let c=new At(Es,Rs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===ei)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Qa)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,r),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},lo=class extends yt{constructor(e,t,n,i,r,a,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:Gs,super(e,t,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},nc=class extends ni{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];t.encoding!==void 0&&(Lr("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===ji?Qe:xn),this.texture=new lo(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:pt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Dn(5,5,5),r=new cn({name:"CubemapFromEquirect",uniforms:Ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Gt,blending:bi});r.uniforms.tEquirect.value=t;let a=new De(i,r),o=t.minFilter;return t.minFilter===Ai&&(t.minFilter=pt),new tc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}},Ll=new B,Fm=new B,Bm=new Ze,jn=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Ll.subVectors(n,t).cross(Fm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Ll),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Bm.getNormalMatrix(e),i=this.coplanarPoint(Ll).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Xi=new ln,Da=new B,Br=class{constructor(e=new jn,t=new jn,n=new jn,i=new jn,r=new jn,a=new jn){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ei){let n=this.planes,i=e.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],f=i[7],d=i[8],g=i[9],x=i[10],m=i[11],p=i[12],v=i[13],_=i[14],b=i[15];if(n[0].setComponents(l-r,f-c,m-d,b-p).normalize(),n[1].setComponents(l+r,f+c,m+d,b+p).normalize(),n[2].setComponents(l+a,f+h,m+g,b+v).normalize(),n[3].setComponents(l-a,f-h,m-g,b-v).normalize(),n[4].setComponents(l-o,f-u,m-x,b-_).normalize(),t===ei)n[5].setComponents(l+o,f+u,m+x,b+_).normalize();else if(t===Qa)n[5].setComponents(o,u,x,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Xi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Xi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Xi)}intersectsSprite(e){return Xi.center.set(0,0,0),Xi.radius=.7071067811865476,Xi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Xi)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Da.x=i.normal.x>0?e.max.x:e.min.x,Da.y=i.normal.y>0?e.max.y:e.min.y,Da.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Da)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function id(){let s=null,e=!1,t=null,n=null;function i(r,a){t(r,a),n=s.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function km(s,e){let t=e.isWebGL2,n=new WeakMap;function i(c,h){let u=c.array,f=c.usage,d=u.byteLength,g=s.createBuffer();s.bindBuffer(h,g),s.bufferData(h,u,f),c.onUploadCallback();let x;if(u instanceof Float32Array)x=s.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(t)x=s.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else x=s.UNSIGNED_SHORT;else if(u instanceof Int16Array)x=s.SHORT;else if(u instanceof Uint32Array)x=s.UNSIGNED_INT;else if(u instanceof Int32Array)x=s.INT;else if(u instanceof Int8Array)x=s.BYTE;else if(u instanceof Uint8Array)x=s.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)x=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:x,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:d}}function r(c,h,u){let f=h.array,d=h._updateRange,g=h.updateRanges;if(s.bindBuffer(u,c),d.count===-1&&g.length===0&&s.bufferSubData(u,0,f),g.length!==0){for(let x=0,m=g.length;x<m;x++){let p=g[x];t?s.bufferSubData(u,p.start*f.BYTES_PER_ELEMENT,f,p.start,p.count):s.bufferSubData(u,p.start*f.BYTES_PER_ELEMENT,f.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}d.count!==-1&&(t?s.bufferSubData(u,d.offset*f.BYTES_PER_ELEMENT,f,d.offset,d.count):s.bufferSubData(u,d.offset*f.BYTES_PER_ELEMENT,f.subarray(d.offset,d.offset+d.count)),d.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(s.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,i(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}var Mt=class s extends rt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=e/o,f=t/l,d=[],g=[],x=[],m=[];for(let p=0;p<h;p++){let v=p*f-a;for(let _=0;_<c;_++){let b=_*u-r;g.push(b,-v,0),x.push(0,0,1),m.push(_/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<o;v++){let _=v+c*p,b=v+c*(p+1),A=v+1+c*(p+1),w=v+1+c*p;d.push(_,b,w),d.push(b,A,w)}this.setIndex(d),this.setAttribute("position",new He(g,3)),this.setAttribute("normal",new He(x,3)),this.setAttribute("uv",new He(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}},zm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Hm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wm=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Xm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,qm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ym=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Km=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Zm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Jm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,$m=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Qm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,eg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,tg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,ng=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ig=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ag=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,og=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,lg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,cg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,hg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ug=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,fg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,dg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,pg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,mg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,gg="gl_FragColor = linearToOutputTexel( gl_FragColor );",xg=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,_g=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,vg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,yg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Mg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Sg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,wg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Tg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ag=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Eg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Rg=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Cg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Pg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Lg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ig=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Dg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ug=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ng=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Og=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Fg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Bg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,kg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,zg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Hg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vg=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Wg=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xg=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,qg=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Yg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Kg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Jg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$g=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Qg=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,e0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,t0=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,n0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,i0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,s0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,r0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,o0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,l0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,c0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,h0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,u0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,f0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,d0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,p0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,m0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,g0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,x0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,v0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,y0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,M0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,b0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,S0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,w0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,T0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,A0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,E0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,R0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,C0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,P0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,L0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,I0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,D0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,U0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,N0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,O0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,F0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,B0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,k0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,z0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,H0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,V0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,X0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,q0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Y0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,K0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Z0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,J0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,j0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Q0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ex=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ix=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,sx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ax=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ox=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,hx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ux=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,px=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,xx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_x=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:zm,alphahash_pars_fragment:Gm,alphamap_fragment:Hm,alphamap_pars_fragment:Vm,alphatest_fragment:Wm,alphatest_pars_fragment:Xm,aomap_fragment:qm,aomap_pars_fragment:Ym,batching_pars_vertex:Km,batching_vertex:Zm,begin_vertex:Jm,beginnormal_vertex:$m,bsdfs:jm,iridescence_fragment:Qm,bumpmap_pars_fragment:eg,clipping_planes_fragment:tg,clipping_planes_pars_fragment:ng,clipping_planes_pars_vertex:ig,clipping_planes_vertex:sg,color_fragment:rg,color_pars_fragment:ag,color_pars_vertex:og,color_vertex:lg,common:cg,cube_uv_reflection_fragment:hg,defaultnormal_vertex:ug,displacementmap_pars_vertex:fg,displacementmap_vertex:dg,emissivemap_fragment:pg,emissivemap_pars_fragment:mg,colorspace_fragment:gg,colorspace_pars_fragment:xg,envmap_fragment:_g,envmap_common_pars_fragment:vg,envmap_pars_fragment:yg,envmap_pars_vertex:Mg,envmap_physical_pars_fragment:Dg,envmap_vertex:bg,fog_vertex:Sg,fog_pars_vertex:wg,fog_fragment:Tg,fog_pars_fragment:Ag,gradientmap_pars_fragment:Eg,lightmap_fragment:Rg,lightmap_pars_fragment:Cg,lights_lambert_fragment:Pg,lights_lambert_pars_fragment:Lg,lights_pars_begin:Ig,lights_toon_fragment:Ug,lights_toon_pars_fragment:Ng,lights_phong_fragment:Og,lights_phong_pars_fragment:Fg,lights_physical_fragment:Bg,lights_physical_pars_fragment:kg,lights_fragment_begin:zg,lights_fragment_maps:Gg,lights_fragment_end:Hg,logdepthbuf_fragment:Vg,logdepthbuf_pars_fragment:Wg,logdepthbuf_pars_vertex:Xg,logdepthbuf_vertex:qg,map_fragment:Yg,map_pars_fragment:Kg,map_particle_fragment:Zg,map_particle_pars_fragment:Jg,metalnessmap_fragment:$g,metalnessmap_pars_fragment:jg,morphcolor_vertex:Qg,morphnormal_vertex:e0,morphtarget_pars_vertex:t0,morphtarget_vertex:n0,normal_fragment_begin:i0,normal_fragment_maps:s0,normal_pars_fragment:r0,normal_pars_vertex:a0,normal_vertex:o0,normalmap_pars_fragment:l0,clearcoat_normal_fragment_begin:c0,clearcoat_normal_fragment_maps:h0,clearcoat_pars_fragment:u0,iridescence_pars_fragment:f0,opaque_fragment:d0,packing:p0,premultiplied_alpha_fragment:m0,project_vertex:g0,dithering_fragment:x0,dithering_pars_fragment:_0,roughnessmap_fragment:v0,roughnessmap_pars_fragment:y0,shadowmap_pars_fragment:M0,shadowmap_pars_vertex:b0,shadowmap_vertex:S0,shadowmask_pars_fragment:w0,skinbase_vertex:T0,skinning_pars_vertex:A0,skinning_vertex:E0,skinnormal_vertex:R0,specularmap_fragment:C0,specularmap_pars_fragment:P0,tonemapping_fragment:L0,tonemapping_pars_fragment:I0,transmission_fragment:D0,transmission_pars_fragment:U0,uv_pars_fragment:N0,uv_pars_vertex:O0,uv_vertex:F0,worldpos_vertex:B0,background_vert:k0,background_frag:z0,backgroundCube_vert:G0,backgroundCube_frag:H0,cube_vert:V0,cube_frag:W0,depth_vert:X0,depth_frag:q0,distanceRGBA_vert:Y0,distanceRGBA_frag:K0,equirect_vert:Z0,equirect_frag:J0,linedashed_vert:$0,linedashed_frag:j0,meshbasic_vert:Q0,meshbasic_frag:ex,meshlambert_vert:tx,meshlambert_frag:nx,meshmatcap_vert:ix,meshmatcap_frag:sx,meshnormal_vert:rx,meshnormal_frag:ax,meshphong_vert:ox,meshphong_frag:lx,meshphysical_vert:cx,meshphysical_frag:hx,meshtoon_vert:ux,meshtoon_frag:fx,points_vert:dx,points_frag:px,shadow_vert:mx,shadow_frag:gx,sprite_vert:xx,sprite_frag:_x},me={common:{diffuse:{value:new de(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new de(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new de(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new de(16777215)},opacity:{value:1},center:{value:new ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},Nn={basic:{uniforms:qt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:qt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new de(0)}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:qt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new de(0)},specular:{value:new de(1118481)},shininess:{value:30}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:qt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new de(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:qt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new de(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:qt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:qt([me.points,me.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:qt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:qt([me.common,me.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:qt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:qt([me.sprite,me.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distanceRGBA:{uniforms:qt([me.common,me.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distanceRGBA_vert,fragmentShader:Xe.distanceRGBA_frag},shadow:{uniforms:qt([me.lights,me.fog,{color:{value:new de(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Nn.physical={uniforms:qt([Nn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new de(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new de(0)},specularColor:{value:new de(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var Ua={r:0,b:0,g:0};function vx(s,e,t,n,i,r,a){let o=new de(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function g(m,p){let v=!1,_=p.isScene===!0?p.background:null;_&&_.isTexture&&(_=(p.backgroundBlurriness>0?t:e).get(_)),_===null?x(o,l):_&&_.isColor&&(x(_,1),v=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||v)&&s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil),_&&(_.isCubeTexture||_.mapping===Eo)?(h===void 0&&(h=new De(new Dn(1,1,1),new cn({name:"BackgroundCubeMaterial",uniforms:Ys(Nn.backgroundCube.uniforms),vertexShader:Nn.backgroundCube.vertexShader,fragmentShader:Nn.backgroundCube.fragmentShader,side:Gt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,w,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=nt.getTransfer(_.colorSpace)!==ft,(u!==_||f!==_.version||d!==s.toneMapping)&&(h.material.needsUpdate=!0,u=_,f=_.version,d=s.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new De(new Mt(2,2),new cn({name:"BackgroundMaterial",uniforms:Ys(Nn.background.uniforms),vertexShader:Nn.background.vertexShader,fragmentShader:Nn.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,c.material.toneMapped=nt.getTransfer(_.colorSpace)!==ft,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,d=s.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null))}function x(m,p){m.getRGB(Ua,nd(s)),n.buffers.color.setClear(Ua.r,Ua.g,Ua.b,p,a)}return{getClearColor:function(){return o},setClearColor:function(m,p=1){o.set(m),l=p,x(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,x(o,l)},render:g}}function yx(s,e,t,n){let i=s.getParameter(s.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=m(null),c=l,h=!1;function u(R,L,C,N,U){let H=!1;if(a){let G=x(N,C,L);c!==G&&(c=G,d(c.object)),H=p(R,N,C,U),H&&v(R,N,C,U)}else{let G=L.wireframe===!0;(c.geometry!==N.id||c.program!==C.id||c.wireframe!==G)&&(c.geometry=N.id,c.program=C.id,c.wireframe=G,H=!0)}U!==null&&t.update(U,s.ELEMENT_ARRAY_BUFFER),(H||h)&&(h=!1,I(R,L,C,N),U!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function f(){return n.isWebGL2?s.createVertexArray():r.createVertexArrayOES()}function d(R){return n.isWebGL2?s.bindVertexArray(R):r.bindVertexArrayOES(R)}function g(R){return n.isWebGL2?s.deleteVertexArray(R):r.deleteVertexArrayOES(R)}function x(R,L,C){let N=C.wireframe===!0,U=o[R.id];U===void 0&&(U={},o[R.id]=U);let H=U[L.id];H===void 0&&(H={},U[L.id]=H);let G=H[N];return G===void 0&&(G=m(f()),H[N]=G),G}function m(R){let L=[],C=[],N=[];for(let U=0;U<i;U++)L[U]=0,C[U]=0,N[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:C,attributeDivisors:N,object:R,attributes:{},index:null}}function p(R,L,C,N){let U=c.attributes,H=L.attributes,G=0,K=C.getAttributes();for(let te in K)if(K[te].location>=0){let J=U[te],ce=H[te];if(ce===void 0&&(te==="instanceMatrix"&&R.instanceMatrix&&(ce=R.instanceMatrix),te==="instanceColor"&&R.instanceColor&&(ce=R.instanceColor)),J===void 0||J.attribute!==ce||ce&&J.data!==ce.data)return!0;G++}return c.attributesNum!==G||c.index!==N}function v(R,L,C,N){let U={},H=L.attributes,G=0,K=C.getAttributes();for(let te in K)if(K[te].location>=0){let J=H[te];J===void 0&&(te==="instanceMatrix"&&R.instanceMatrix&&(J=R.instanceMatrix),te==="instanceColor"&&R.instanceColor&&(J=R.instanceColor));let ce={};ce.attribute=J,J&&J.data&&(ce.data=J.data),U[te]=ce,G++}c.attributes=U,c.attributesNum=G,c.index=N}function _(){let R=c.newAttributes;for(let L=0,C=R.length;L<C;L++)R[L]=0}function b(R){A(R,0)}function A(R,L){let C=c.newAttributes,N=c.enabledAttributes,U=c.attributeDivisors;C[R]=1,N[R]===0&&(s.enableVertexAttribArray(R),N[R]=1),U[R]!==L&&((n.isWebGL2?s:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](R,L),U[R]=L)}function w(){let R=c.newAttributes,L=c.enabledAttributes;for(let C=0,N=L.length;C<N;C++)L[C]!==R[C]&&(s.disableVertexAttribArray(C),L[C]=0)}function T(R,L,C,N,U,H,G){G===!0?s.vertexAttribIPointer(R,L,C,U,H):s.vertexAttribPointer(R,L,C,N,U,H)}function I(R,L,C,N){if(n.isWebGL2===!1&&(R.isInstancedMesh||N.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;_();let U=N.attributes,H=C.getAttributes(),G=L.defaultAttributeValues;for(let K in H){let te=H[K];if(te.location>=0){let Y=U[K];if(Y===void 0&&(K==="instanceMatrix"&&R.instanceMatrix&&(Y=R.instanceMatrix),K==="instanceColor"&&R.instanceColor&&(Y=R.instanceColor)),Y!==void 0){let J=Y.normalized,ce=Y.itemSize,Se=t.get(Y);if(Se===void 0)continue;let ge=Se.buffer,Ee=Se.type,Ce=Se.bytesPerElement,be=n.isWebGL2===!0&&(Ee===s.INT||Ee===s.UNSIGNED_INT||Y.gpuType===Wf);if(Y.isInterleavedBufferAttribute){let Le=Y.data,O=Le.stride,fe=Y.offset;if(Le.isInstancedInterleavedBuffer){for(let se=0;se<te.locationSize;se++)A(te.location+se,Le.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Le.meshPerAttribute*Le.count)}else for(let se=0;se<te.locationSize;se++)b(te.location+se);s.bindBuffer(s.ARRAY_BUFFER,ge);for(let se=0;se<te.locationSize;se++)T(te.location+se,ce/te.locationSize,Ee,J,O*Ce,(fe+ce/te.locationSize*se)*Ce,be)}else{if(Y.isInstancedBufferAttribute){for(let Le=0;Le<te.locationSize;Le++)A(te.location+Le,Y.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let Le=0;Le<te.locationSize;Le++)b(te.location+Le);s.bindBuffer(s.ARRAY_BUFFER,ge);for(let Le=0;Le<te.locationSize;Le++)T(te.location+Le,ce/te.locationSize,Ee,J,ce*Ce,ce/te.locationSize*Le*Ce,be)}}else if(G!==void 0){let J=G[K];if(J!==void 0)switch(J.length){case 2:s.vertexAttrib2fv(te.location,J);break;case 3:s.vertexAttrib3fv(te.location,J);break;case 4:s.vertexAttrib4fv(te.location,J);break;default:s.vertexAttrib1fv(te.location,J)}}}}w()}function y(){F();for(let R in o){let L=o[R];for(let C in L){let N=L[C];for(let U in N)g(N[U].object),delete N[U];delete L[C]}delete o[R]}}function M(R){if(o[R.id]===void 0)return;let L=o[R.id];for(let C in L){let N=L[C];for(let U in N)g(N[U].object),delete N[U];delete L[C]}delete o[R.id]}function D(R){for(let L in o){let C=o[L];if(C[R.id]===void 0)continue;let N=C[R.id];for(let U in N)g(N[U].object),delete N[U];delete C[R.id]}}function F(){V(),h=!0,c!==l&&(c=l,d(c.object))}function V(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:F,resetDefaultState:V,dispose:y,releaseStatesOfGeometry:M,releaseStatesOfProgram:D,initAttributes:_,enableAttribute:b,disableUnusedAttributes:w}}function Mx(s,e,t,n){let i=n.isWebGL2,r;function a(h){r=h}function o(h,u){s.drawArrays(r,h,u),t.update(u,r,1)}function l(h,u,f){if(f===0)return;let d,g;if(i)d=s,g="drawArraysInstanced";else if(d=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",d===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}d[g](r,h,u,f),t.update(u,r,f)}function c(h,u,f){if(f===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<f;g++)this.render(h[g],u[g]);else{d.multiDrawArraysWEBGL(r,h,0,u,0,f);let g=0;for(let x=0;x<f;x++)g+=u[x];t.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function bx(s,e,t){let n;function i(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");n=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext!="undefined"&&s.constructor.name==="WebGL2RenderingContext",o=t.precision!==void 0?t.precision:"highp",l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);let c=a||e.has("WEBGL_draw_buffers"),h=t.logarithmicDepthBuffer===!0,u=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),f=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),d=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),x=s.getParameter(s.MAX_VERTEX_ATTRIBS),m=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),p=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),_=f>0,b=a||e.has("OES_texture_float"),A=_&&b,w=a?s.getParameter(s.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:i,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:f,maxTextureSize:d,maxCubemapSize:g,maxAttributes:x,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:v,vertexTextures:_,floatFragmentTextures:b,floatVertexTextures:A,maxSamples:w}}function Sx(s){let e=this,t=null,n=0,i=!1,r=!1,a=new jn,o=new Ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!i||g===null||g.length===0||r&&!m)r?h(null):c();else{let v=r?0:n,_=v*4,b=p.clippingState||null;l.value=b,b=h(g,f,_,d);for(let A=0;A!==_;++A)b[A]=t[A];p.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let p=d+x*4,v=f.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,b=d;_!==x;++_,b+=4)a.copy(u[_]).applyMatrix4(v,o),a.normal.toArray(m,b),m[b+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function Tx(s){let e=new WeakMap;function t(a,o){return o===Kl?a.mapping=Gs:o===Zl&&(a.mapping=Hs),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Kl||o===Zl)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new nc(l.height/2);return c.fromEquirectangularTexture(s,a),e.set(a,c),a.addEventListener("dispose",i),t(c.texture,a.mapping)}else return null}}return a}function i(a){let o=a.target;o.removeEventListener("dispose",i);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Ri=class extends Ks{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,a=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ns=4,Zu=[.125,.215,.35,.446,.526,.582],Ki=20,Il=new Ri,Ju=new de,Dl=null,Ul=0,Nl=0,qi=(1+Math.sqrt(5))/2,Cs=1/qi,$u=[new B(1,1,1),new B(-1,1,1),new B(1,1,-1),new B(-1,1,-1),new B(0,qi,Cs),new B(0,qi,-Cs),new B(Cs,0,qi),new B(-Cs,0,qi),new B(qi,Cs,0),new B(-qi,Cs,0)],Zs=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){Dl=this._renderer.getRenderTarget(),Ul=this._renderer.getActiveCubeFace(),Nl=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,i,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ef(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Qu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Dl,Ul,Nl),e.scissorTest=!1,Na(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Gs||e.mapping===Hs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Dl=this._renderer.getRenderTarget(),Ul=this._renderer.getActiveCubeFace(),Nl=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:pt,minFilter:pt,generateMipmaps:!1,type:Or,format:gn,colorSpace:Et,depthBuffer:!1},i=ju(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ju(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Ax(r)),this._blurMaterial=Ex(r,e,t)}return i}_compileMaterial(e){let t=new De(this._lodPlanes[0],e);this._renderer.compile(t,Il)}_sceneToCubeUV(e,t,n,i){let o=new At(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Ju),h.toneMapping=Si,h.autoClear=!1;let d=new et({name:"PMREM.Background",side:Gt,depthWrite:!1,depthTest:!1}),g=new De(new Dn,d),x=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,x=!0):(d.color.copy(Ju),x=!0);for(let p=0;p<6;p++){let v=p%3;v===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):v===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let _=this._cubeSize;Na(i,v*_,p>2?_:0,_,_),h.setRenderTarget(i),x&&h.render(g,o),h.render(e,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=u,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,i=e.mapping===Gs||e.mapping===Hs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=ef()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Qu());let r=i?this._cubemapMaterial:this._equirectMaterial,a=new De(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Na(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,Il)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let i=1;i<this._lodPlanes.length;i++){let r=Math.sqrt(this._sigmas[i]*this._sigmas[i]-this._sigmas[i-1]*this._sigmas[i-1]),a=$u[(i-1)%$u.length];this._blur(e,i-1,i,r,a)}t.autoClear=n}_blur(e,t,n,i,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",r),this._halfBlur(a,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new De(this._lodPlanes[i],c),f=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Ki-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):Ki;m>Ki&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ki}`);let p=[],v=0;for(let T=0;T<Ki;++T){let I=T/x,y=Math.exp(-I*I/2);p.push(y),T===0?v+=y:T<m&&(v+=2*y)}for(let T=0;T<p.length;T++)p[T]=p[T]/v;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-n;let b=this._sizeLods[i],A=3*b*(i>_-Ns?i-_+Ns:0),w=4*(this._cubeSize-b);Na(t,A,w,3*b,2*b),l.setRenderTarget(t),l.render(u,Il)}};function Ax(s){let e=[],t=[],n=[],i=s,r=s-Ns+1+Zu.length;for(let a=0;a<r;a++){let o=Math.pow(2,i);t.push(o);let l=1/o;a>s-Ns?l=Zu[a-s+Ns-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,g=6,x=3,m=2,p=1,v=new Float32Array(x*g*d),_=new Float32Array(m*g*d),b=new Float32Array(p*g*d);for(let w=0;w<d;w++){let T=w%3*2/3-1,I=w>2?0:-1,y=[T,I,0,T+2/3,I,0,T+2/3,I+1,0,T,I,0,T+2/3,I+1,0,T,I+1,0];v.set(y,x*g*w),_.set(f,m*g*w);let M=[w,w,w,w,w,w];b.set(M,p*g*w)}let A=new rt;A.setAttribute("position",new vt(v,x)),A.setAttribute("uv",new vt(_,m)),A.setAttribute("faceIndex",new vt(b,p)),e.push(A),i>Ns&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function ju(s,e,t){let n=new ni(s,e,t);return n.texture.mapping=Eo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Na(s,e,t,n,i){s.viewport.set(e,t,n,i),s.scissor.set(e,t,n,i)}function Ex(s,e,t){let n=new Float32Array(Ki),i=new B(0,1,0);return new cn({name:"SphericalGaussianBlur",defines:{n:Ki,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Hc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Qu(){return new cn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Hc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function ef(){return new cn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Hc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Hc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Rx(s){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Kl||l===Zl,h=l===Gs||l===Hs;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=e.get(o);return t===null&&(t=new Zs(s)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),e.set(o,u),u.texture}else{if(e.has(o))return e.get(o).texture;{let u=o.image;if(c&&u&&u.height>0||h&&u&&i(u)){t===null&&(t=new Zs(s));let f=c?t.fromEquirectangular(o):t.fromCubemap(o);return e.set(o,f),o.addEventListener("dispose",r),f.texture}else return null}}}return o}function i(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Cx(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){let i=t(n);return i===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Px(s,e,t,n){let i={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);for(let g in f.morphAttributes){let x=f.morphAttributes[g];for(let m=0,p=x.length;m<p;m++)e.remove(x[m])}f.removeEventListener("dispose",a),delete i[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return i[f.id]===!0||(f.addEventListener("dispose",a),i[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let g in f)e.update(f[g],s.ARRAY_BUFFER);let d=u.morphAttributes;for(let g in d){let x=d[g];for(let m=0,p=x.length;m<p;m++)e.update(x[m],s.ARRAY_BUFFER)}}function c(u){let f=[],d=u.index,g=u.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let _=0,b=v.length;_<b;_+=3){let A=v[_+0],w=v[_+1],T=v[_+2];f.push(A,w,w,T,T,A)}}else if(g!==void 0){let v=g.array;x=g.version;for(let _=0,b=v.length/3-1;_<b;_+=3){let A=_+0,w=_+1,T=_+2;f.push(A,w,w,T,T,A)}}else return;let m=new(ed(f)?oo:ao)(f,1);m.version=x;let p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Lx(s,e,t,n){let i=n.isWebGL2,r;function a(d){r=d}let o,l;function c(d){o=d.type,l=d.bytesPerElement}function h(d,g){s.drawElements(r,g,o,d*l),t.update(g,r,1)}function u(d,g,x){if(x===0)return;let m,p;if(i)m=s,p="drawElementsInstanced";else if(m=e.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,o,d*l,x),t.update(g,r,x)}function f(d,g,x){if(x===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<x;p++)this.render(d[p]/l,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,o,d,0,x);let p=0;for(let v=0;v<x;v++)p+=g[v];t.update(p,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=f}function Ix(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Dx(s,e){return s[0]-e[0]}function Ux(s,e){return Math.abs(e[1])-Math.abs(s[1])}function Nx(s,e,t){let n={},i=new Float32Array(8),r=new WeakMap,a=new at,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){let f=c.morphTargetInfluences;if(e.isWebGL2===!0){let d=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=d!==void 0?d.length:0,x=r.get(h);if(x===void 0||x.count!==g){let R=function(){F.dispose(),r.delete(h),h.removeEventListener("dispose",R)};x!==void 0&&x.texture.dispose();let v=h.morphAttributes.position!==void 0,_=h.morphAttributes.normal!==void 0,b=h.morphAttributes.color!==void 0,A=h.morphAttributes.position||[],w=h.morphAttributes.normal||[],T=h.morphAttributes.color||[],I=0;v===!0&&(I=1),_===!0&&(I=2),b===!0&&(I=3);let y=h.attributes.position.count*I,M=1;y>e.maxTextureSize&&(M=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let D=new Float32Array(y*M*4*g),F=new io(D,y,M,g);F.type=Qn,F.needsUpdate=!0;let V=I*4;for(let L=0;L<g;L++){let C=A[L],N=w[L],U=T[L],H=y*M*4*L;for(let G=0;G<C.count;G++){let K=G*V;v===!0&&(a.fromBufferAttribute(C,G),D[H+K+0]=a.x,D[H+K+1]=a.y,D[H+K+2]=a.z,D[H+K+3]=0),_===!0&&(a.fromBufferAttribute(N,G),D[H+K+4]=a.x,D[H+K+5]=a.y,D[H+K+6]=a.z,D[H+K+7]=0),b===!0&&(a.fromBufferAttribute(U,G),D[H+K+8]=a.x,D[H+K+9]=a.y,D[H+K+10]=a.z,D[H+K+11]=U.itemSize===4?a.w:1)}}x={count:g,texture:F,size:new ue(y,M)},r.set(h,x),h.addEventListener("dispose",R)}let m=0;for(let v=0;v<f.length;v++)m+=f[v];let p=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(s,"morphTargetBaseInfluence",p),u.getUniforms().setValue(s,"morphTargetInfluences",f),u.getUniforms().setValue(s,"morphTargetsTexture",x.texture,t),u.getUniforms().setValue(s,"morphTargetsTextureSize",x.size)}else{let d=f===void 0?0:f.length,g=n[h.id];if(g===void 0||g.length!==d){g=[];for(let _=0;_<d;_++)g[_]=[_,0];n[h.id]=g}for(let _=0;_<d;_++){let b=g[_];b[0]=_,b[1]=f[_]}g.sort(Ux);for(let _=0;_<8;_++)_<d&&g[_][1]?(o[_][0]=g[_][0],o[_][1]=g[_][1]):(o[_][0]=Number.MAX_SAFE_INTEGER,o[_][1]=0);o.sort(Dx);let x=h.morphAttributes.position,m=h.morphAttributes.normal,p=0;for(let _=0;_<8;_++){let b=o[_],A=b[0],w=b[1];A!==Number.MAX_SAFE_INTEGER&&w?(x&&h.getAttribute("morphTarget"+_)!==x[A]&&h.setAttribute("morphTarget"+_,x[A]),m&&h.getAttribute("morphNormal"+_)!==m[A]&&h.setAttribute("morphNormal"+_,m[A]),i[_]=w,p+=w):(x&&h.hasAttribute("morphTarget"+_)===!0&&h.deleteAttribute("morphTarget"+_),m&&h.hasAttribute("morphNormal"+_)===!0&&h.deleteAttribute("morphNormal"+_),i[_]=0)}let v=h.morphTargetsRelative?1:1-p;u.getUniforms().setValue(s,"morphTargetBaseInfluence",v),u.getUniforms().setValue(s,"morphTargetInfluences",i)}}return{update:l}}function Ox(s,e,t,n){let i=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(i.get(u)!==c&&(e.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;i.get(f)!==c&&(f.update(),i.set(f,c))}return u}function a(){i=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var co=class extends yt{constructor(e,t,n,i,r,a,o,l,c,h){if(h=h!==void 0?h:$i,h!==$i&&h!==Vs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===$i&&(n=yi),n===void 0&&h===Vs&&(n=Ji),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Tt,this.minFilter=l!==void 0?l:Tt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},sd=new yt,rd=new co(1,1);rd.compareFunction=Qf;var ad=new io,od=new ec,ld=new lo,tf=[],nf=[],sf=new Float32Array(16),rf=new Float32Array(9),af=new Float32Array(4);function ir(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=tf[i];if(r===void 0&&(r=new Float32Array(i),tf[i]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function Rt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Ct(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function Lo(s,e){let t=nf[e];t===void 0&&(t=new Int32Array(e),nf[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function Fx(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function Bx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;s.uniform2fv(this.addr,e),Ct(t,e)}}function kx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;s.uniform3fv(this.addr,e),Ct(t,e)}}function zx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;s.uniform4fv(this.addr,e),Ct(t,e)}}function Gx(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;af.set(n),s.uniformMatrix2fv(this.addr,!1,af),Ct(t,n)}}function Hx(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;rf.set(n),s.uniformMatrix3fv(this.addr,!1,rf),Ct(t,n)}}function Vx(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;sf.set(n),s.uniformMatrix4fv(this.addr,!1,sf),Ct(t,n)}}function Wx(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function Xx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;s.uniform2iv(this.addr,e),Ct(t,e)}}function qx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;s.uniform3iv(this.addr,e),Ct(t,e)}}function Yx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;s.uniform4iv(this.addr,e),Ct(t,e)}}function Kx(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function Zx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;s.uniform2uiv(this.addr,e),Ct(t,e)}}function Jx(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;s.uniform3uiv(this.addr,e),Ct(t,e)}}function $x(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;s.uniform4uiv(this.addr,e),Ct(t,e)}}function jx(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r=this.type===s.SAMPLER_2D_SHADOW?rd:sd;t.setTexture2D(e||r,i)}function Qx(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||od,i)}function e_(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||ld,i)}function t_(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||ad,i)}function n_(s){switch(s){case 5126:return Fx;case 35664:return Bx;case 35665:return kx;case 35666:return zx;case 35674:return Gx;case 35675:return Hx;case 35676:return Vx;case 5124:case 35670:return Wx;case 35667:case 35671:return Xx;case 35668:case 35672:return qx;case 35669:case 35673:return Yx;case 5125:return Kx;case 36294:return Zx;case 36295:return Jx;case 36296:return $x;case 35678:case 36198:case 36298:case 36306:case 35682:return jx;case 35679:case 36299:case 36307:return Qx;case 35680:case 36300:case 36308:case 36293:return e_;case 36289:case 36303:case 36311:case 36292:return t_}}function i_(s,e){s.uniform1fv(this.addr,e)}function s_(s,e){let t=ir(e,this.size,2);s.uniform2fv(this.addr,t)}function r_(s,e){let t=ir(e,this.size,3);s.uniform3fv(this.addr,t)}function a_(s,e){let t=ir(e,this.size,4);s.uniform4fv(this.addr,t)}function o_(s,e){let t=ir(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function l_(s,e){let t=ir(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function c_(s,e){let t=ir(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function h_(s,e){s.uniform1iv(this.addr,e)}function u_(s,e){s.uniform2iv(this.addr,e)}function f_(s,e){s.uniform3iv(this.addr,e)}function d_(s,e){s.uniform4iv(this.addr,e)}function p_(s,e){s.uniform1uiv(this.addr,e)}function m_(s,e){s.uniform2uiv(this.addr,e)}function g_(s,e){s.uniform3uiv(this.addr,e)}function x_(s,e){s.uniform4uiv(this.addr,e)}function __(s,e,t){let n=this.cache,i=e.length,r=Lo(t,i);Rt(n,r)||(s.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||sd,r[a])}function v_(s,e,t){let n=this.cache,i=e.length,r=Lo(t,i);Rt(n,r)||(s.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||od,r[a])}function y_(s,e,t){let n=this.cache,i=e.length,r=Lo(t,i);Rt(n,r)||(s.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||ld,r[a])}function M_(s,e,t){let n=this.cache,i=e.length,r=Lo(t,i);Rt(n,r)||(s.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||ad,r[a])}function b_(s){switch(s){case 5126:return i_;case 35664:return s_;case 35665:return r_;case 35666:return a_;case 35674:return o_;case 35675:return l_;case 35676:return c_;case 5124:case 35670:return h_;case 35667:case 35671:return u_;case 35668:case 35672:return f_;case 35669:case 35673:return d_;case 5125:return p_;case 36294:return m_;case 36295:return g_;case 36296:return x_;case 35678:case 36198:case 36298:case 36306:case 35682:return __;case 35679:case 36299:case 36307:return v_;case 35680:case 36300:case 36308:case 36293:return y_;case 36289:case 36303:case 36311:case 36292:return M_}}var ic=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=n_(t.type)}},sc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=b_(t.type)}},rc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(e,t[o.id],n)}}},Ol=/(\w+)(\])?(\[|\.)?/g;function of(s,e){s.seq.push(e),s.map[e.id]=e}function S_(s,e,t){let n=s.name,i=n.length;for(Ol.lastIndex=0;;){let r=Ol.exec(n),a=Ol.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){of(t,c===void 0?new ic(o,s,e):new sc(o,s,e));break}else{let u=t.map[o];u===void 0&&(u=new rc(o),of(t,u)),t=u}}}var zs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let r=e.getActiveUniform(t,i),a=e.getUniformLocation(t,r.name);S_(r,a,this)}}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let a=e[i];a.id in t&&n.push(a)}return n}};function lf(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var w_=37297,T_=0;function A_(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function E_(s){let e=nt.getPrimaries(nt.workingColorSpace),t=nt.getPrimaries(s),n;switch(e===t?n="":e===ja&&t===$a?n="LinearDisplayP3ToLinearSRGB":e===$a&&t===ja&&(n="LinearSRGBToLinearDisplayP3"),s){case Et:case Co:return[n,"LinearTransferOETF"];case Qe:case zc:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",s),[n,"LinearTransferOETF"]}}function cf(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),i=s.getShaderInfoLog(e).trim();if(n&&i==="")return"";let r=/ERROR: 0:(\d+)/.exec(i);if(r){let a=parseInt(r[1]);return t.toUpperCase()+`

`+i+`

`+A_(s.getShaderSource(e),a)}else return i}function R_(s,e){let t=E_(e);return`vec4 ${s}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function C_(s,e){let t;switch(e){case Ip:t="Linear";break;case Dp:t="Reinhard";break;case Up:t="OptimizedCineon";break;case Np:t="ACESFilmic";break;case Fp:t="AgX";break;case Op:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function P_(s){return[s.extensionDerivatives||s.envMapCubeUVHeight||s.bumpMap||s.normalMapTangentSpace||s.clearcoatNormalMap||s.flatShading||s.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(s.extensionFragDepth||s.logarithmicDepthBuffer)&&s.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",s.extensionDrawBuffers&&s.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(s.extensionShaderTextureLOD||s.envMap||s.transmission)&&s.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Os).join(`
`)}function L_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Os).join(`
`)}function I_(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function D_(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function Os(s){return s!==""}function hf(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function uf(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var U_=/^[ \t]*#include +<([\w\d./]+)>/gm;function ac(s){return s.replace(U_,O_)}var N_=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function O_(s,e){let t=Xe[e];if(t===void 0){let n=N_.get(e);if(n!==void 0)t=Xe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return ac(t)}var F_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ff(s){return s.replace(F_,B_)}function B_(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function df(s){let e="precision "+s.precision+` float;
precision `+s.precision+" int;";return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function k_(s){let e="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Hf?e="SHADOWMAP_TYPE_PCF":s.shadowMapType===ap?e="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===$n&&(e="SHADOWMAP_TYPE_VSM"),e}function z_(s){let e="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Gs:case Hs:e="ENVMAP_TYPE_CUBE";break;case Eo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function G_(s){let e="ENVMAP_MODE_REFLECTION";return s.envMap&&s.envMapMode===Hs&&(e="ENVMAP_MODE_REFRACTION"),e}function H_(s){let e="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Oc:e="ENVMAP_BLENDING_MULTIPLY";break;case Pp:e="ENVMAP_BLENDING_MIX";break;case Lp:e="ENVMAP_BLENDING_ADD";break}return e}function V_(s){let e=s.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function W_(s,e,t,n){let i=s.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=k_(t),c=z_(t),h=G_(t),u=H_(t),f=V_(t),d=t.isWebGL2?"":P_(t),g=L_(t),x=I_(r),m=i.createProgram(),p,v,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(Os).join(`
`),p.length>0&&(p+=`
`),v=[d,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(Os).join(`
`),v.length>0&&(v+=`
`)):(p=[df(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Os).join(`
`),v=[d,df(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Si?"#define TONE_MAPPING":"",t.toneMapping!==Si?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Si?C_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,R_("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Os).join(`
`)),a=ac(a),a=hf(a,t),a=uf(a,t),o=ac(o),o=hf(o,t),o=uf(o,t),a=ff(a),o=ff(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,v=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===Lu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Lu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+v);let b=_+p+a,A=_+v+o,w=lf(i,i.VERTEX_SHADER,b),T=lf(i,i.FRAGMENT_SHADER,A);i.attachShader(m,w),i.attachShader(m,T),t.index0AttributeName!==void 0?i.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function I(F){if(s.debug.checkShaderErrors){let V=i.getProgramInfoLog(m).trim(),R=i.getShaderInfoLog(w).trim(),L=i.getShaderInfoLog(T).trim(),C=!0,N=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(C=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,m,w,T);else{let U=cf(i,w,"vertex"),H=cf(i,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Program Info Log: `+V+`
`+U+`
`+H)}else V!==""?console.warn("THREE.WebGLProgram: Program Info Log:",V):(R===""||L==="")&&(N=!1);N&&(F.diagnostics={runnable:C,programLog:V,vertexShader:{log:R,prefix:p},fragmentShader:{log:L,prefix:v}})}i.deleteShader(w),i.deleteShader(T),y=new zs(i,m),M=D_(i,m)}let y;this.getUniforms=function(){return y===void 0&&I(this),y};let M;this.getAttributes=function(){return M===void 0&&I(this),M};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=i.getProgramParameter(m,w_)),D},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=T_++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=w,this.fragmentShader=T,this}var X_=0,oc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new lc(e),t.set(e,n)),n}},lc=class{constructor(e){this.id=X_++,this.code=e,this.usedTimes=0}};function q_(s,e,t,n,i,r,a){let o=new ro,l=new oc,c=[],h=i.isWebGL2,u=i.logarithmicDepthBuffer,f=i.vertexTextures,d=i.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(y){return y===0?"uv":`uv${y}`}function m(y,M,D,F,V){let R=F.fog,L=V.geometry,C=y.isMeshStandardMaterial?F.environment:null,N=(y.isMeshStandardMaterial?t:e).get(y.envMap||C),U=N&&N.mapping===Eo?N.image.height:null,H=g[y.type];y.precision!==null&&(d=i.getMaxPrecision(y.precision),d!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",d,"instead."));let G=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,K=G!==void 0?G.length:0,te=0;L.morphAttributes.position!==void 0&&(te=1),L.morphAttributes.normal!==void 0&&(te=2),L.morphAttributes.color!==void 0&&(te=3);let Y,J,ce,Se;if(H){let Ht=Nn[H];Y=Ht.vertexShader,J=Ht.fragmentShader}else Y=y.vertexShader,J=y.fragmentShader,l.update(y),ce=l.getVertexShaderID(y),Se=l.getFragmentShaderID(y);let ge=s.getRenderTarget(),Ee=V.isInstancedMesh===!0,Ce=V.isBatchedMesh===!0,be=!!y.map,Le=!!y.matcap,O=!!N,fe=!!y.aoMap,se=!!y.lightMap,q=!!y.bumpMap,k=!!y.normalMap,re=!!y.displacementMap,oe=!!y.emissiveMap,E=!!y.metalnessMap,S=!!y.roughnessMap,X=y.anisotropy>0,$=y.clearcoat>0,Q=y.iridescence>0,j=y.sheen>0,le=y.transmission>0,he=X&&!!y.anisotropyMap,xe=$&&!!y.clearcoatMap,Re=$&&!!y.clearcoatNormalMap,Ue=$&&!!y.clearcoatRoughnessMap,ae=Q&&!!y.iridescenceMap,Te=Q&&!!y.iridescenceThicknessMap,Pe=j&&!!y.sheenColorMap,Ae=j&&!!y.sheenRoughnessMap,_e=!!y.specularMap,ve=!!y.specularColorMap,Ne=!!y.specularIntensityMap,Je=le&&!!y.transmissionMap,je=le&&!!y.thicknessMap,We=!!y.gradientMap,pe=!!y.alphaMap,W=y.alphaTest>0,ye=!!y.alphaHash,Me=!!y.extensions,ke=!!L.attributes.uv1,Oe=!!L.attributes.uv2,ot=!!L.attributes.uv3,lt=Si;return y.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(lt=s.toneMapping),{isWebGL2:h,shaderID:H,shaderType:y.type,shaderName:y.name,vertexShader:Y,fragmentShader:J,defines:y.defines,customVertexShaderID:ce,customFragmentShaderID:Se,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:d,batching:Ce,instancing:Ee,instancingColor:Ee&&V.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:ge===null?s.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:Et,map:be,matcap:Le,envMap:O,envMapMode:O&&N.mapping,envMapCubeUVHeight:U,aoMap:fe,lightMap:se,bumpMap:q,normalMap:k,displacementMap:f&&re,emissiveMap:oe,normalMapObjectSpace:k&&y.normalMapType===Jp,normalMapTangentSpace:k&&y.normalMapType===kc,metalnessMap:E,roughnessMap:S,anisotropy:X,anisotropyMap:he,clearcoat:$,clearcoatMap:xe,clearcoatNormalMap:Re,clearcoatRoughnessMap:Ue,iridescence:Q,iridescenceMap:ae,iridescenceThicknessMap:Te,sheen:j,sheenColorMap:Pe,sheenRoughnessMap:Ae,specularMap:_e,specularColorMap:ve,specularIntensityMap:Ne,transmission:le,transmissionMap:Je,thicknessMap:je,gradientMap:We,opaque:y.transparent===!1&&y.blending===Bs,alphaMap:pe,alphaTest:W,alphaHash:ye,combine:y.combine,mapUv:be&&x(y.map.channel),aoMapUv:fe&&x(y.aoMap.channel),lightMapUv:se&&x(y.lightMap.channel),bumpMapUv:q&&x(y.bumpMap.channel),normalMapUv:k&&x(y.normalMap.channel),displacementMapUv:re&&x(y.displacementMap.channel),emissiveMapUv:oe&&x(y.emissiveMap.channel),metalnessMapUv:E&&x(y.metalnessMap.channel),roughnessMapUv:S&&x(y.roughnessMap.channel),anisotropyMapUv:he&&x(y.anisotropyMap.channel),clearcoatMapUv:xe&&x(y.clearcoatMap.channel),clearcoatNormalMapUv:Re&&x(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ue&&x(y.clearcoatRoughnessMap.channel),iridescenceMapUv:ae&&x(y.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&x(y.iridescenceThicknessMap.channel),sheenColorMapUv:Pe&&x(y.sheenColorMap.channel),sheenRoughnessMapUv:Ae&&x(y.sheenRoughnessMap.channel),specularMapUv:_e&&x(y.specularMap.channel),specularColorMapUv:ve&&x(y.specularColorMap.channel),specularIntensityMapUv:Ne&&x(y.specularIntensityMap.channel),transmissionMapUv:Je&&x(y.transmissionMap.channel),thicknessMapUv:je&&x(y.thicknessMap.channel),alphaMapUv:pe&&x(y.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(k||X),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,vertexUv1s:ke,vertexUv2s:Oe,vertexUv3s:ot,pointsUvs:V.isPoints===!0&&!!L.attributes.uv&&(be||pe),fog:!!R,useFog:y.fog===!0,fogExp2:R&&R.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:V.isSkinnedMesh===!0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:K,morphTextureStride:te,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&D.length>0,shadowMapType:s.shadowMap.type,toneMapping:lt,useLegacyLights:s._useLegacyLights,decodeVideoTexture:be&&y.map.isVideoTexture===!0&&nt.getTransfer(y.map.colorSpace)===ft,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Jt,flipSided:y.side===Gt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:Me&&y.extensions.derivatives===!0,extensionFragDepth:Me&&y.extensions.fragDepth===!0,extensionDrawBuffers:Me&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:Me&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:Me&&y.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function p(y){let M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(let D in y.defines)M.push(D),M.push(y.defines[D]);return y.isRawShaderMaterial===!1&&(v(M,y),_(M,y),M.push(s.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function v(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function _(y,M){o.disableAll(),M.isWebGL2&&o.enable(0),M.supportsVertexTextures&&o.enable(1),M.instancing&&o.enable(2),M.instancingColor&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),y.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.skinning&&o.enable(4),M.morphTargets&&o.enable(5),M.morphNormals&&o.enable(6),M.morphColors&&o.enable(7),M.premultipliedAlpha&&o.enable(8),M.shadowMapEnabled&&o.enable(9),M.useLegacyLights&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),y.push(o.mask)}function b(y){let M=g[y.type],D;if(M){let F=Nn[M];D=Um.clone(F.uniforms)}else D=y.uniforms;return D}function A(y,M){let D;for(let F=0,V=c.length;F<V;F++){let R=c[F];if(R.cacheKey===M){D=R,++D.usedTimes;break}}return D===void 0&&(D=new W_(s,M,y,r),c.push(D)),D}function w(y){if(--y.usedTimes===0){let M=c.indexOf(y);c[M]=c[c.length-1],c.pop(),y.destroy()}}function T(y){l.remove(y)}function I(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:b,acquireProgram:A,releaseProgram:w,releaseShaderCache:T,programs:c,dispose:I}}function Y_(){let s=new WeakMap;function e(r){let a=s.get(r);return a===void 0&&(a={},s.set(r,a)),a}function t(r){s.delete(r)}function n(r,a,o){s.get(r)[a]=o}function i(){s=new WeakMap}return{get:e,remove:t,update:n,dispose:i}}function K_(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.z!==e.z?s.z-e.z:s.id-e.id}function pf(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function mf(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(u,f,d,g,x,m){let p=s[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},s[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=m),e++,p}function o(u,f,d,g,x,m){let p=a(u,f,d,g,x,m);d.transmission>0?n.push(p):d.transparent===!0?i.push(p):t.push(p)}function l(u,f,d,g,x,m){let p=a(u,f,d,g,x,m);d.transmission>0?n.unshift(p):d.transparent===!0?i.unshift(p):t.unshift(p)}function c(u,f){t.length>1&&t.sort(u||K_),n.length>1&&n.sort(f||pf),i.length>1&&i.sort(f||pf)}function h(){for(let u=e,f=s.length;u<f;u++){let d=s[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function Z_(){let s=new WeakMap;function e(n,i){let r=s.get(n),a;return r===void 0?(a=new mf,s.set(n,[a])):i>=r.length?(a=new mf,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function J_(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new B,color:new de};break;case"SpotLight":t={position:new B,direction:new B,color:new de,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new de,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new de,groundColor:new de};break;case"RectAreaLight":t={color:new de,position:new B,halfWidth:new B,halfHeight:new B};break}return s[e.id]=t,t}}}function $_(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var j_=0;function Q_(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function ev(s,e){let t=new J_,n=$_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)i.probe.push(new B);let r=new B,a=new qe,o=new qe;function l(h,u){let f=0,d=0,g=0;for(let F=0;F<9;F++)i.probe[F].set(0,0,0);let x=0,m=0,p=0,v=0,_=0,b=0,A=0,w=0,T=0,I=0,y=0;h.sort(Q_);let M=u===!0?Math.PI:1;for(let F=0,V=h.length;F<V;F++){let R=h[F],L=R.color,C=R.intensity,N=R.distance,U=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)f+=L.r*C*M,d+=L.g*C*M,g+=L.b*C*M;else if(R.isLightProbe){for(let H=0;H<9;H++)i.probe[H].addScaledVector(R.sh.coefficients[H],C);y++}else if(R.isDirectionalLight){let H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity*M),R.castShadow){let G=R.shadow,K=n.get(R);K.shadowBias=G.bias,K.shadowNormalBias=G.normalBias,K.shadowRadius=G.radius,K.shadowMapSize=G.mapSize,i.directionalShadow[x]=K,i.directionalShadowMap[x]=U,i.directionalShadowMatrix[x]=R.shadow.matrix,b++}i.directional[x]=H,x++}else if(R.isSpotLight){let H=t.get(R);H.position.setFromMatrixPosition(R.matrixWorld),H.color.copy(L).multiplyScalar(C*M),H.distance=N,H.coneCos=Math.cos(R.angle),H.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),H.decay=R.decay,i.spot[p]=H;let G=R.shadow;if(R.map&&(i.spotLightMap[T]=R.map,T++,G.updateMatrices(R),R.castShadow&&I++),i.spotLightMatrix[p]=G.matrix,R.castShadow){let K=n.get(R);K.shadowBias=G.bias,K.shadowNormalBias=G.normalBias,K.shadowRadius=G.radius,K.shadowMapSize=G.mapSize,i.spotShadow[p]=K,i.spotShadowMap[p]=U,w++}p++}else if(R.isRectAreaLight){let H=t.get(R);H.color.copy(L).multiplyScalar(C),H.halfWidth.set(R.width*.5,0,0),H.halfHeight.set(0,R.height*.5,0),i.rectArea[v]=H,v++}else if(R.isPointLight){let H=t.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity*M),H.distance=R.distance,H.decay=R.decay,R.castShadow){let G=R.shadow,K=n.get(R);K.shadowBias=G.bias,K.shadowNormalBias=G.normalBias,K.shadowRadius=G.radius,K.shadowMapSize=G.mapSize,K.shadowCameraNear=G.camera.near,K.shadowCameraFar=G.camera.far,i.pointShadow[m]=K,i.pointShadowMap[m]=U,i.pointShadowMatrix[m]=R.shadow.matrix,A++}i.point[m]=H,m++}else if(R.isHemisphereLight){let H=t.get(R);H.skyColor.copy(R.color).multiplyScalar(C*M),H.groundColor.copy(R.groundColor).multiplyScalar(C*M),i.hemi[_]=H,_++}}v>0&&(e.isWebGL2?s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2):s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):s.has("OES_texture_half_float_linear")===!0?(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),i.ambient[0]=f,i.ambient[1]=d,i.ambient[2]=g;let D=i.hash;(D.directionalLength!==x||D.pointLength!==m||D.spotLength!==p||D.rectAreaLength!==v||D.hemiLength!==_||D.numDirectionalShadows!==b||D.numPointShadows!==A||D.numSpotShadows!==w||D.numSpotMaps!==T||D.numLightProbes!==y)&&(i.directional.length=x,i.spot.length=p,i.rectArea.length=v,i.point.length=m,i.hemi.length=_,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.pointShadow.length=A,i.pointShadowMap.length=A,i.spotShadow.length=w,i.spotShadowMap.length=w,i.directionalShadowMatrix.length=b,i.pointShadowMatrix.length=A,i.spotLightMatrix.length=w+T-I,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=I,i.numLightProbes=y,D.directionalLength=x,D.pointLength=m,D.spotLength=p,D.rectAreaLength=v,D.hemiLength=_,D.numDirectionalShadows=b,D.numPointShadows=A,D.numSpotShadows=w,D.numSpotMaps=T,D.numLightProbes=y,i.version=j_++)}function c(h,u){let f=0,d=0,g=0,x=0,m=0,p=u.matrixWorldInverse;for(let v=0,_=h.length;v<_;v++){let b=h[v];if(b.isDirectionalLight){let A=i.directional[f];A.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(p),f++}else if(b.isSpotLight){let A=i.spot[g];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(p),A.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(p),g++}else if(b.isRectAreaLight){let A=i.rectArea[x];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(p),o.identity(),a.copy(b.matrixWorld),a.premultiply(p),o.extractRotation(a),A.halfWidth.set(b.width*.5,0,0),A.halfHeight.set(0,b.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),x++}else if(b.isPointLight){let A=i.point[d];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(p),d++}else if(b.isHemisphereLight){let A=i.hemi[m];A.direction.setFromMatrixPosition(b.matrixWorld),A.direction.transformDirection(p),m++}}}return{setup:l,setupView:c,state:i}}function gf(s,e){let t=new ev(s,e),n=[],i=[];function r(){n.length=0,i.length=0}function a(u){n.push(u)}function o(u){i.push(u)}function l(u){t.setup(n,u)}function c(u){t.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:i,lights:t},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function tv(s,e){let t=new WeakMap;function n(r,a=0){let o=t.get(r),l;return o===void 0?(l=new gf(s,e),t.set(r,[l])):a>=o.length?(l=new gf(s,e),o.push(l)):l=o[a],l}function i(){t=new WeakMap}return{get:n,dispose:i}}var cc=class extends Yt{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Kp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},hc=class extends Yt{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},nv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,iv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function sv(s,e,t){let n=new Br,i=new ue,r=new ue,a=new at,o=new cc({depthPacking:Zp}),l=new hc,c={},h=t.maxTextureSize,u={[Fn]:Gt,[Gt]:Fn,[Jt]:Jt},f=new cn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ue},radius:{value:4}},vertexShader:nv,fragmentShader:iv}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new rt;g.setAttribute("position",new vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new De(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Hf;let p=this.type;this.render=function(w,T,I){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let y=s.getRenderTarget(),M=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),F=s.state;F.setBlending(bi),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let V=p!==$n&&this.type===$n,R=p===$n&&this.type!==$n;for(let L=0,C=w.length;L<C;L++){let N=w[L],U=N.shadow;if(U===void 0){console.warn("THREE.WebGLShadowMap:",N,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;i.copy(U.mapSize);let H=U.getFrameExtents();if(i.multiply(H),r.copy(U.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/H.x),i.x=r.x*H.x,U.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/H.y),i.y=r.y*H.y,U.mapSize.y=r.y)),U.map===null||V===!0||R===!0){let K=this.type!==$n?{minFilter:Tt,magFilter:Tt}:{};U.map!==null&&U.map.dispose(),U.map=new ni(i.x,i.y,K),U.map.texture.name=N.name+".shadowMap",U.camera.updateProjectionMatrix()}s.setRenderTarget(U.map),s.clear();let G=U.getViewportCount();for(let K=0;K<G;K++){let te=U.getViewport(K);a.set(r.x*te.x,r.y*te.y,r.x*te.z,r.y*te.w),F.viewport(a),U.updateMatrices(N,K),n=U.getFrustum(),b(T,I,U.camera,N,this.type)}U.isPointLightShadow!==!0&&this.type===$n&&v(U,I),U.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(y,M,D)};function v(w,T){let I=e.update(x);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new ni(i.x,i.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(T,null,I,f,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(T,null,I,d,x,null)}function _(w,T,I,y){let M=null,D=I.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(D!==void 0)M=D;else if(M=I.isPointLight===!0?l:o,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let F=M.uuid,V=T.uuid,R=c[F];R===void 0&&(R={},c[F]=R);let L=R[V];L===void 0&&(L=M.clone(),R[V]=L,T.addEventListener("dispose",A)),M=L}if(M.visible=T.visible,M.wireframe=T.wireframe,y===$n?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:u[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,I.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let F=s.properties.get(M);F.light=I}return M}function b(w,T,I,y,M){if(w.visible===!1)return;if(w.layers.test(T.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===$n)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,w.matrixWorld);let V=e.update(w),R=w.material;if(Array.isArray(R)){let L=V.groups;for(let C=0,N=L.length;C<N;C++){let U=L[C],H=R[U.materialIndex];if(H&&H.visible){let G=_(w,H,y,M);w.onBeforeShadow(s,w,T,I,V,G,U),s.renderBufferDirect(I,null,V,G,w,U),w.onAfterShadow(s,w,T,I,V,G,U)}}}else if(R.visible){let L=_(w,R,y,M);w.onBeforeShadow(s,w,T,I,V,L,null),s.renderBufferDirect(I,null,V,L,w,null),w.onAfterShadow(s,w,T,I,V,L,null)}}let F=w.children;for(let V=0,R=F.length;V<R;V++)b(F[V],T,I,y,M)}function A(w){w.target.removeEventListener("dispose",A);for(let I in c){let y=c[I],M=w.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}function rv(s,e,t){let n=t.isWebGL2;function i(){let W=!1,ye=new at,Me=null,ke=new at(0,0,0,0);return{setMask:function(Oe){Me!==Oe&&!W&&(s.colorMask(Oe,Oe,Oe,Oe),Me=Oe)},setLocked:function(Oe){W=Oe},setClear:function(Oe,ot,lt,It,Ht){Ht===!0&&(Oe*=It,ot*=It,lt*=It),ye.set(Oe,ot,lt,It),ke.equals(ye)===!1&&(s.clearColor(Oe,ot,lt,It),ke.copy(ye))},reset:function(){W=!1,Me=null,ke.set(-1,0,0,0)}}}function r(){let W=!1,ye=null,Me=null,ke=null;return{setTest:function(Oe){Oe?Ce(s.DEPTH_TEST):be(s.DEPTH_TEST)},setMask:function(Oe){ye!==Oe&&!W&&(s.depthMask(Oe),ye=Oe)},setFunc:function(Oe){if(Me!==Oe){switch(Oe){case Sp:s.depthFunc(s.NEVER);break;case wp:s.depthFunc(s.ALWAYS);break;case Tp:s.depthFunc(s.LESS);break;case Ka:s.depthFunc(s.LEQUAL);break;case Ap:s.depthFunc(s.EQUAL);break;case Ep:s.depthFunc(s.GEQUAL);break;case Rp:s.depthFunc(s.GREATER);break;case Cp:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Me=Oe}},setLocked:function(Oe){W=Oe},setClear:function(Oe){ke!==Oe&&(s.clearDepth(Oe),ke=Oe)},reset:function(){W=!1,ye=null,Me=null,ke=null}}}function a(){let W=!1,ye=null,Me=null,ke=null,Oe=null,ot=null,lt=null,It=null,Ht=null;return{setTest:function(ct){W||(ct?Ce(s.STENCIL_TEST):be(s.STENCIL_TEST))},setMask:function(ct){ye!==ct&&!W&&(s.stencilMask(ct),ye=ct)},setFunc:function(ct,Vt,Un){(Me!==ct||ke!==Vt||Oe!==Un)&&(s.stencilFunc(ct,Vt,Un),Me=ct,ke=Vt,Oe=Un)},setOp:function(ct,Vt,Un){(ot!==ct||lt!==Vt||It!==Un)&&(s.stencilOp(ct,Vt,Un),ot=ct,lt=Vt,It=Un)},setLocked:function(ct){W=ct},setClear:function(ct){Ht!==ct&&(s.clearStencil(ct),Ht=ct)},reset:function(){W=!1,ye=null,Me=null,ke=null,Oe=null,ot=null,lt=null,It=null,Ht=null}}}let o=new i,l=new r,c=new a,h=new WeakMap,u=new WeakMap,f={},d={},g=new WeakMap,x=[],m=null,p=!1,v=null,_=null,b=null,A=null,w=null,T=null,I=null,y=new de(0,0,0),M=0,D=!1,F=null,V=null,R=null,L=null,C=null,N=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,H=0,G=s.getParameter(s.VERSION);G.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(G)[1]),U=H>=1):G.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),U=H>=2);let K=null,te={},Y=s.getParameter(s.SCISSOR_BOX),J=s.getParameter(s.VIEWPORT),ce=new at().fromArray(Y),Se=new at().fromArray(J);function ge(W,ye,Me,ke){let Oe=new Uint8Array(4),ot=s.createTexture();s.bindTexture(W,ot),s.texParameteri(W,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(W,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let lt=0;lt<Me;lt++)n&&(W===s.TEXTURE_3D||W===s.TEXTURE_2D_ARRAY)?s.texImage3D(ye,0,s.RGBA,1,1,ke,0,s.RGBA,s.UNSIGNED_BYTE,Oe):s.texImage2D(ye+lt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Oe);return ot}let Ee={};Ee[s.TEXTURE_2D]=ge(s.TEXTURE_2D,s.TEXTURE_2D,1),Ee[s.TEXTURE_CUBE_MAP]=ge(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Ee[s.TEXTURE_2D_ARRAY]=ge(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ee[s.TEXTURE_3D]=ge(s.TEXTURE_3D,s.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Ce(s.DEPTH_TEST),l.setFunc(Ka),oe(!1),E(Jh),Ce(s.CULL_FACE),k(bi);function Ce(W){f[W]!==!0&&(s.enable(W),f[W]=!0)}function be(W){f[W]!==!1&&(s.disable(W),f[W]=!1)}function Le(W,ye){return d[W]!==ye?(s.bindFramebuffer(W,ye),d[W]=ye,n&&(W===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=ye),W===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=ye)),!0):!1}function O(W,ye){let Me=x,ke=!1;if(W)if(Me=g.get(ye),Me===void 0&&(Me=[],g.set(ye,Me)),W.isWebGLMultipleRenderTargets){let Oe=W.texture;if(Me.length!==Oe.length||Me[0]!==s.COLOR_ATTACHMENT0){for(let ot=0,lt=Oe.length;ot<lt;ot++)Me[ot]=s.COLOR_ATTACHMENT0+ot;Me.length=Oe.length,ke=!0}}else Me[0]!==s.COLOR_ATTACHMENT0&&(Me[0]=s.COLOR_ATTACHMENT0,ke=!0);else Me[0]!==s.BACK&&(Me[0]=s.BACK,ke=!0);ke&&(t.isWebGL2?s.drawBuffers(Me):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(Me))}function fe(W){return m!==W?(s.useProgram(W),m=W,!0):!1}let se={[Yi]:s.FUNC_ADD,[lp]:s.FUNC_SUBTRACT,[cp]:s.FUNC_REVERSE_SUBTRACT};if(n)se[Qh]=s.MIN,se[eu]=s.MAX;else{let W=e.get("EXT_blend_minmax");W!==null&&(se[Qh]=W.MIN_EXT,se[eu]=W.MAX_EXT)}let q={[hp]:s.ZERO,[up]:s.ONE,[fp]:s.SRC_COLOR,[ql]:s.SRC_ALPHA,[_p]:s.SRC_ALPHA_SATURATE,[gp]:s.DST_COLOR,[pp]:s.DST_ALPHA,[dp]:s.ONE_MINUS_SRC_COLOR,[Yl]:s.ONE_MINUS_SRC_ALPHA,[xp]:s.ONE_MINUS_DST_COLOR,[mp]:s.ONE_MINUS_DST_ALPHA,[vp]:s.CONSTANT_COLOR,[yp]:s.ONE_MINUS_CONSTANT_COLOR,[Mp]:s.CONSTANT_ALPHA,[bp]:s.ONE_MINUS_CONSTANT_ALPHA};function k(W,ye,Me,ke,Oe,ot,lt,It,Ht,ct){if(W===bi){p===!0&&(be(s.BLEND),p=!1);return}if(p===!1&&(Ce(s.BLEND),p=!0),W!==op){if(W!==v||ct!==D){if((_!==Yi||w!==Yi)&&(s.blendEquation(s.FUNC_ADD),_=Yi,w=Yi),ct)switch(W){case Bs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ti:s.blendFunc(s.ONE,s.ONE);break;case $h:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case jh:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}else switch(W){case Bs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ti:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case $h:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case jh:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}b=null,A=null,T=null,I=null,y.set(0,0,0),M=0,v=W,D=ct}return}Oe=Oe||ye,ot=ot||Me,lt=lt||ke,(ye!==_||Oe!==w)&&(s.blendEquationSeparate(se[ye],se[Oe]),_=ye,w=Oe),(Me!==b||ke!==A||ot!==T||lt!==I)&&(s.blendFuncSeparate(q[Me],q[ke],q[ot],q[lt]),b=Me,A=ke,T=ot,I=lt),(It.equals(y)===!1||Ht!==M)&&(s.blendColor(It.r,It.g,It.b,Ht),y.copy(It),M=Ht),v=W,D=!1}function re(W,ye){W.side===Jt?be(s.CULL_FACE):Ce(s.CULL_FACE);let Me=W.side===Gt;ye&&(Me=!Me),oe(Me),W.blending===Bs&&W.transparent===!1?k(bi):k(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),l.setFunc(W.depthFunc),l.setTest(W.depthTest),l.setMask(W.depthWrite),o.setMask(W.colorWrite);let ke=W.stencilWrite;c.setTest(ke),ke&&(c.setMask(W.stencilWriteMask),c.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),c.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),X(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?Ce(s.SAMPLE_ALPHA_TO_COVERAGE):be(s.SAMPLE_ALPHA_TO_COVERAGE)}function oe(W){F!==W&&(W?s.frontFace(s.CW):s.frontFace(s.CCW),F=W)}function E(W){W!==sp?(Ce(s.CULL_FACE),W!==V&&(W===Jh?s.cullFace(s.BACK):W===rp?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):be(s.CULL_FACE),V=W}function S(W){W!==R&&(U&&s.lineWidth(W),R=W)}function X(W,ye,Me){W?(Ce(s.POLYGON_OFFSET_FILL),(L!==ye||C!==Me)&&(s.polygonOffset(ye,Me),L=ye,C=Me)):be(s.POLYGON_OFFSET_FILL)}function $(W){W?Ce(s.SCISSOR_TEST):be(s.SCISSOR_TEST)}function Q(W){W===void 0&&(W=s.TEXTURE0+N-1),K!==W&&(s.activeTexture(W),K=W)}function j(W,ye,Me){Me===void 0&&(K===null?Me=s.TEXTURE0+N-1:Me=K);let ke=te[Me];ke===void 0&&(ke={type:void 0,texture:void 0},te[Me]=ke),(ke.type!==W||ke.texture!==ye)&&(K!==Me&&(s.activeTexture(Me),K=Me),s.bindTexture(W,ye||Ee[W]),ke.type=W,ke.texture=ye)}function le(){let W=te[K];W!==void 0&&W.type!==void 0&&(s.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function he(){try{s.compressedTexImage2D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function xe(){try{s.compressedTexImage3D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Re(){try{s.texSubImage2D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Ue(){try{s.texSubImage3D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function ae(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Te(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Pe(){try{s.texStorage2D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Ae(){try{s.texStorage3D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function _e(){try{s.texImage2D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function ve(){try{s.texImage3D.apply(s,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Ne(W){ce.equals(W)===!1&&(s.scissor(W.x,W.y,W.z,W.w),ce.copy(W))}function Je(W){Se.equals(W)===!1&&(s.viewport(W.x,W.y,W.z,W.w),Se.copy(W))}function je(W,ye){let Me=u.get(ye);Me===void 0&&(Me=new WeakMap,u.set(ye,Me));let ke=Me.get(W);ke===void 0&&(ke=s.getUniformBlockIndex(ye,W.name),Me.set(W,ke))}function We(W,ye){let ke=u.get(ye).get(W);h.get(ye)!==ke&&(s.uniformBlockBinding(ye,ke,W.__bindingPointIndex),h.set(ye,ke))}function pe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),n===!0&&(s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null)),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),f={},K=null,te={},d={},g=new WeakMap,x=[],m=null,p=!1,v=null,_=null,b=null,A=null,w=null,T=null,I=null,y=new de(0,0,0),M=0,D=!1,F=null,V=null,R=null,L=null,C=null,ce.set(0,0,s.canvas.width,s.canvas.height),Se.set(0,0,s.canvas.width,s.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:Ce,disable:be,bindFramebuffer:Le,drawBuffers:O,useProgram:fe,setBlending:k,setMaterial:re,setFlipSided:oe,setCullFace:E,setLineWidth:S,setPolygonOffset:X,setScissorTest:$,activeTexture:Q,bindTexture:j,unbindTexture:le,compressedTexImage2D:he,compressedTexImage3D:xe,texImage2D:_e,texImage3D:ve,updateUBOMapping:je,uniformBlockBinding:We,texStorage2D:Pe,texStorage3D:Ae,texSubImage2D:Re,texSubImage3D:Ue,compressedTexSubImage2D:ae,compressedTexSubImage3D:Te,scissor:Ne,viewport:Je,reset:pe}}function av(s,e,t,n,i,r,a){let o=i.isWebGL2,l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(E){}function g(E,S){return d?new OffscreenCanvas(E,S):Fr("canvas")}function x(E,S,X,$){let Q=1;if((E.width>$||E.height>$)&&(Q=$/Math.max(E.width,E.height)),Q<1||S===!0)if(typeof HTMLImageElement!="undefined"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&E instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&E instanceof ImageBitmap){let j=S?eo:Math.floor,le=j(Q*E.width),he=j(Q*E.height);u===void 0&&(u=g(le,he));let xe=X?g(le,he):u;return xe.width=le,xe.height=he,xe.getContext("2d").drawImage(E,0,0,le,he),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+le+"x"+he+")."),xe}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function m(E){return jl(E.width)&&jl(E.height)}function p(E){return o?!1:E.wrapS!==on||E.wrapT!==on||E.minFilter!==Tt&&E.minFilter!==pt}function v(E,S){return E.generateMipmaps&&S&&E.minFilter!==Tt&&E.minFilter!==pt}function _(E){s.generateMipmap(E)}function b(E,S,X,$,Q=!1){if(o===!1)return S;if(E!==null){if(s[E]!==void 0)return s[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let j=S;if(S===s.RED&&(X===s.FLOAT&&(j=s.R32F),X===s.HALF_FLOAT&&(j=s.R16F),X===s.UNSIGNED_BYTE&&(j=s.R8)),S===s.RED_INTEGER&&(X===s.UNSIGNED_BYTE&&(j=s.R8UI),X===s.UNSIGNED_SHORT&&(j=s.R16UI),X===s.UNSIGNED_INT&&(j=s.R32UI),X===s.BYTE&&(j=s.R8I),X===s.SHORT&&(j=s.R16I),X===s.INT&&(j=s.R32I)),S===s.RG&&(X===s.FLOAT&&(j=s.RG32F),X===s.HALF_FLOAT&&(j=s.RG16F),X===s.UNSIGNED_BYTE&&(j=s.RG8)),S===s.RGBA){let le=Q?Ja:nt.getTransfer($);X===s.FLOAT&&(j=s.RGBA32F),X===s.HALF_FLOAT&&(j=s.RGBA16F),X===s.UNSIGNED_BYTE&&(j=le===ft?s.SRGB8_ALPHA8:s.RGBA8),X===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),X===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function A(E,S,X){return v(E,X)===!0||E.isFramebufferTexture&&E.minFilter!==Tt&&E.minFilter!==pt?Math.log2(Math.max(S.width,S.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?S.mipmaps.length:1}function w(E){return E===Tt||E===Za||E===Rr?s.NEAREST:s.LINEAR}function T(E){let S=E.target;S.removeEventListener("dispose",T),y(S),S.isVideoTexture&&h.delete(S)}function I(E){let S=E.target;S.removeEventListener("dispose",I),D(S)}function y(E){let S=n.get(E);if(S.__webglInit===void 0)return;let X=E.source,$=f.get(X);if($){let Q=$[S.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&M(E),Object.keys($).length===0&&f.delete(X)}n.remove(E)}function M(E){let S=n.get(E);s.deleteTexture(S.__webglTexture);let X=E.source,$=f.get(X);delete $[S.__cacheKey],a.memory.textures--}function D(E){let S=E.texture,X=n.get(E),$=n.get(S);if($.__webglTexture!==void 0&&(s.deleteTexture($.__webglTexture),a.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(X.__webglFramebuffer[Q]))for(let j=0;j<X.__webglFramebuffer[Q].length;j++)s.deleteFramebuffer(X.__webglFramebuffer[Q][j]);else s.deleteFramebuffer(X.__webglFramebuffer[Q]);X.__webglDepthbuffer&&s.deleteRenderbuffer(X.__webglDepthbuffer[Q])}else{if(Array.isArray(X.__webglFramebuffer))for(let Q=0;Q<X.__webglFramebuffer.length;Q++)s.deleteFramebuffer(X.__webglFramebuffer[Q]);else s.deleteFramebuffer(X.__webglFramebuffer);if(X.__webglDepthbuffer&&s.deleteRenderbuffer(X.__webglDepthbuffer),X.__webglMultisampledFramebuffer&&s.deleteFramebuffer(X.__webglMultisampledFramebuffer),X.__webglColorRenderbuffer)for(let Q=0;Q<X.__webglColorRenderbuffer.length;Q++)X.__webglColorRenderbuffer[Q]&&s.deleteRenderbuffer(X.__webglColorRenderbuffer[Q]);X.__webglDepthRenderbuffer&&s.deleteRenderbuffer(X.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let Q=0,j=S.length;Q<j;Q++){let le=n.get(S[Q]);le.__webglTexture&&(s.deleteTexture(le.__webglTexture),a.memory.textures--),n.remove(S[Q])}n.remove(S),n.remove(E)}let F=0;function V(){F=0}function R(){let E=F;return E>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+i.maxTextures),F+=1,E}function L(E){let S=[];return S.push(E.wrapS),S.push(E.wrapT),S.push(E.wrapR||0),S.push(E.magFilter),S.push(E.minFilter),S.push(E.anisotropy),S.push(E.internalFormat),S.push(E.format),S.push(E.type),S.push(E.generateMipmaps),S.push(E.premultiplyAlpha),S.push(E.flipY),S.push(E.unpackAlignment),S.push(E.colorSpace),S.join()}function C(E,S){let X=n.get(E);if(E.isVideoTexture&&re(E),E.isRenderTargetTexture===!1&&E.version>0&&X.__version!==E.version){let $=E.image;if($===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ce(X,E,S);return}}t.bindTexture(s.TEXTURE_2D,X.__webglTexture,s.TEXTURE0+S)}function N(E,S){let X=n.get(E);if(E.version>0&&X.__version!==E.version){ce(X,E,S);return}t.bindTexture(s.TEXTURE_2D_ARRAY,X.__webglTexture,s.TEXTURE0+S)}function U(E,S){let X=n.get(E);if(E.version>0&&X.__version!==E.version){ce(X,E,S);return}t.bindTexture(s.TEXTURE_3D,X.__webglTexture,s.TEXTURE0+S)}function H(E,S){let X=n.get(E);if(E.version>0&&X.__version!==E.version){Se(X,E,S);return}t.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture,s.TEXTURE0+S)}let G={[Qi]:s.REPEAT,[on]:s.CLAMP_TO_EDGE,[Nr]:s.MIRRORED_REPEAT},K={[Tt]:s.NEAREST,[Za]:s.NEAREST_MIPMAP_NEAREST,[Rr]:s.NEAREST_MIPMAP_LINEAR,[pt]:s.LINEAR,[Fc]:s.LINEAR_MIPMAP_NEAREST,[Ai]:s.LINEAR_MIPMAP_LINEAR},te={[$p]:s.NEVER,[im]:s.ALWAYS,[jp]:s.LESS,[Qf]:s.LEQUAL,[Qp]:s.EQUAL,[nm]:s.GEQUAL,[em]:s.GREATER,[tm]:s.NOTEQUAL};function Y(E,S,X){if(X?(s.texParameteri(E,s.TEXTURE_WRAP_S,G[S.wrapS]),s.texParameteri(E,s.TEXTURE_WRAP_T,G[S.wrapT]),(E===s.TEXTURE_3D||E===s.TEXTURE_2D_ARRAY)&&s.texParameteri(E,s.TEXTURE_WRAP_R,G[S.wrapR]),s.texParameteri(E,s.TEXTURE_MAG_FILTER,K[S.magFilter]),s.texParameteri(E,s.TEXTURE_MIN_FILTER,K[S.minFilter])):(s.texParameteri(E,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(E,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),(E===s.TEXTURE_3D||E===s.TEXTURE_2D_ARRAY)&&s.texParameteri(E,s.TEXTURE_WRAP_R,s.CLAMP_TO_EDGE),(S.wrapS!==on||S.wrapT!==on)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),s.texParameteri(E,s.TEXTURE_MAG_FILTER,w(S.magFilter)),s.texParameteri(E,s.TEXTURE_MIN_FILTER,w(S.minFilter)),S.minFilter!==Tt&&S.minFilter!==pt&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),S.compareFunction&&(s.texParameteri(E,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(E,s.TEXTURE_COMPARE_FUNC,te[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){let $=e.get("EXT_texture_filter_anisotropic");if(S.magFilter===Tt||S.minFilter!==Rr&&S.minFilter!==Ai||S.type===Qn&&e.has("OES_texture_float_linear")===!1||o===!1&&S.type===Or&&e.has("OES_texture_half_float_linear")===!1)return;(S.anisotropy>1||n.get(S).__currentAnisotropy)&&(s.texParameterf(E,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy)}}function J(E,S){let X=!1;E.__webglInit===void 0&&(E.__webglInit=!0,S.addEventListener("dispose",T));let $=S.source,Q=f.get($);Q===void 0&&(Q={},f.set($,Q));let j=L(S);if(j!==E.__cacheKey){Q[j]===void 0&&(Q[j]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,X=!0),Q[j].usedTimes++;let le=Q[E.__cacheKey];le!==void 0&&(Q[E.__cacheKey].usedTimes--,le.usedTimes===0&&M(S)),E.__cacheKey=j,E.__webglTexture=Q[j].texture}return X}function ce(E,S,X){let $=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&($=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&($=s.TEXTURE_3D);let Q=J(E,S),j=S.source;t.bindTexture($,E.__webglTexture,s.TEXTURE0+X);let le=n.get(j);if(j.version!==le.__version||Q===!0){t.activeTexture(s.TEXTURE0+X);let he=nt.getPrimaries(nt.workingColorSpace),xe=S.colorSpace===xn?null:nt.getPrimaries(S.colorSpace),Re=S.colorSpace===xn||he===xe?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re);let Ue=p(S)&&m(S.image)===!1,ae=x(S.image,Ue,!1,i.maxTextureSize);ae=oe(S,ae);let Te=m(ae)||o,Pe=r.convert(S.format,S.colorSpace),Ae=r.convert(S.type),_e=b(S.internalFormat,Pe,Ae,S.colorSpace,S.isVideoTexture);Y($,S,Te);let ve,Ne=S.mipmaps,Je=o&&S.isVideoTexture!==!0&&_e!==Jf,je=le.__version===void 0||Q===!0,We=A(S,ae,Te);if(S.isDepthTexture)_e=s.DEPTH_COMPONENT,o?S.type===Qn?_e=s.DEPTH_COMPONENT32F:S.type===yi?_e=s.DEPTH_COMPONENT24:S.type===Ji?_e=s.DEPTH24_STENCIL8:_e=s.DEPTH_COMPONENT16:S.type===Qn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),S.format===$i&&_e===s.DEPTH_COMPONENT&&S.type!==Bc&&S.type!==yi&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),S.type=yi,Ae=r.convert(S.type)),S.format===Vs&&_e===s.DEPTH_COMPONENT&&(_e=s.DEPTH_STENCIL,S.type!==Ji&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),S.type=Ji,Ae=r.convert(S.type))),je&&(Je?t.texStorage2D(s.TEXTURE_2D,1,_e,ae.width,ae.height):t.texImage2D(s.TEXTURE_2D,0,_e,ae.width,ae.height,0,Pe,Ae,null));else if(S.isDataTexture)if(Ne.length>0&&Te){Je&&je&&t.texStorage2D(s.TEXTURE_2D,We,_e,Ne[0].width,Ne[0].height);for(let pe=0,W=Ne.length;pe<W;pe++)ve=Ne[pe],Je?t.texSubImage2D(s.TEXTURE_2D,pe,0,0,ve.width,ve.height,Pe,Ae,ve.data):t.texImage2D(s.TEXTURE_2D,pe,_e,ve.width,ve.height,0,Pe,Ae,ve.data);S.generateMipmaps=!1}else Je?(je&&t.texStorage2D(s.TEXTURE_2D,We,_e,ae.width,ae.height),t.texSubImage2D(s.TEXTURE_2D,0,0,0,ae.width,ae.height,Pe,Ae,ae.data)):t.texImage2D(s.TEXTURE_2D,0,_e,ae.width,ae.height,0,Pe,Ae,ae.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Je&&je&&t.texStorage3D(s.TEXTURE_2D_ARRAY,We,_e,Ne[0].width,Ne[0].height,ae.depth);for(let pe=0,W=Ne.length;pe<W;pe++)ve=Ne[pe],S.format!==gn?Pe!==null?Je?t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,ve.width,ve.height,ae.depth,Pe,ve.data,0,0):t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,pe,_e,ve.width,ve.height,ae.depth,0,ve.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Je?t.texSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,ve.width,ve.height,ae.depth,Pe,Ae,ve.data):t.texImage3D(s.TEXTURE_2D_ARRAY,pe,_e,ve.width,ve.height,ae.depth,0,Pe,Ae,ve.data)}else{Je&&je&&t.texStorage2D(s.TEXTURE_2D,We,_e,Ne[0].width,Ne[0].height);for(let pe=0,W=Ne.length;pe<W;pe++)ve=Ne[pe],S.format!==gn?Pe!==null?Je?t.compressedTexSubImage2D(s.TEXTURE_2D,pe,0,0,ve.width,ve.height,Pe,ve.data):t.compressedTexImage2D(s.TEXTURE_2D,pe,_e,ve.width,ve.height,0,ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Je?t.texSubImage2D(s.TEXTURE_2D,pe,0,0,ve.width,ve.height,Pe,Ae,ve.data):t.texImage2D(s.TEXTURE_2D,pe,_e,ve.width,ve.height,0,Pe,Ae,ve.data)}else if(S.isDataArrayTexture)Je?(je&&t.texStorage3D(s.TEXTURE_2D_ARRAY,We,_e,ae.width,ae.height,ae.depth),t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,Pe,Ae,ae.data)):t.texImage3D(s.TEXTURE_2D_ARRAY,0,_e,ae.width,ae.height,ae.depth,0,Pe,Ae,ae.data);else if(S.isData3DTexture)Je?(je&&t.texStorage3D(s.TEXTURE_3D,We,_e,ae.width,ae.height,ae.depth),t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,Pe,Ae,ae.data)):t.texImage3D(s.TEXTURE_3D,0,_e,ae.width,ae.height,ae.depth,0,Pe,Ae,ae.data);else if(S.isFramebufferTexture){if(je)if(Je)t.texStorage2D(s.TEXTURE_2D,We,_e,ae.width,ae.height);else{let pe=ae.width,W=ae.height;for(let ye=0;ye<We;ye++)t.texImage2D(s.TEXTURE_2D,ye,_e,pe,W,0,Pe,Ae,null),pe>>=1,W>>=1}}else if(Ne.length>0&&Te){Je&&je&&t.texStorage2D(s.TEXTURE_2D,We,_e,Ne[0].width,Ne[0].height);for(let pe=0,W=Ne.length;pe<W;pe++)ve=Ne[pe],Je?t.texSubImage2D(s.TEXTURE_2D,pe,0,0,Pe,Ae,ve):t.texImage2D(s.TEXTURE_2D,pe,_e,Pe,Ae,ve);S.generateMipmaps=!1}else Je?(je&&t.texStorage2D(s.TEXTURE_2D,We,_e,ae.width,ae.height),t.texSubImage2D(s.TEXTURE_2D,0,0,0,Pe,Ae,ae)):t.texImage2D(s.TEXTURE_2D,0,_e,Pe,Ae,ae);v(S,Te)&&_($),le.__version=j.version,S.onUpdate&&S.onUpdate(S)}E.__version=S.version}function Se(E,S,X){if(S.image.length!==6)return;let $=J(E,S),Q=S.source;t.bindTexture(s.TEXTURE_CUBE_MAP,E.__webglTexture,s.TEXTURE0+X);let j=n.get(Q);if(Q.version!==j.__version||$===!0){t.activeTexture(s.TEXTURE0+X);let le=nt.getPrimaries(nt.workingColorSpace),he=S.colorSpace===xn?null:nt.getPrimaries(S.colorSpace),xe=S.colorSpace===xn||le===he?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);let Re=S.isCompressedTexture||S.image[0].isCompressedTexture,Ue=S.image[0]&&S.image[0].isDataTexture,ae=[];for(let pe=0;pe<6;pe++)!Re&&!Ue?ae[pe]=x(S.image[pe],!1,!0,i.maxCubemapSize):ae[pe]=Ue?S.image[pe].image:S.image[pe],ae[pe]=oe(S,ae[pe]);let Te=ae[0],Pe=m(Te)||o,Ae=r.convert(S.format,S.colorSpace),_e=r.convert(S.type),ve=b(S.internalFormat,Ae,_e,S.colorSpace),Ne=o&&S.isVideoTexture!==!0,Je=j.__version===void 0||$===!0,je=A(S,Te,Pe);Y(s.TEXTURE_CUBE_MAP,S,Pe);let We;if(Re){Ne&&Je&&t.texStorage2D(s.TEXTURE_CUBE_MAP,je,ve,Te.width,Te.height);for(let pe=0;pe<6;pe++){We=ae[pe].mipmaps;for(let W=0;W<We.length;W++){let ye=We[W];S.format!==gn?Ae!==null?Ne?t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W,0,0,ye.width,ye.height,Ae,ye.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W,ve,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ne?t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W,0,0,ye.width,ye.height,Ae,_e,ye.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W,ve,ye.width,ye.height,0,Ae,_e,ye.data)}}}else{We=S.mipmaps,Ne&&Je&&(We.length>0&&je++,t.texStorage2D(s.TEXTURE_CUBE_MAP,je,ve,ae[0].width,ae[0].height));for(let pe=0;pe<6;pe++)if(Ue){Ne?t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ae[pe].width,ae[pe].height,Ae,_e,ae[pe].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ve,ae[pe].width,ae[pe].height,0,Ae,_e,ae[pe].data);for(let W=0;W<We.length;W++){let Me=We[W].image[pe].image;Ne?t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W+1,0,0,Me.width,Me.height,Ae,_e,Me.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W+1,ve,Me.width,Me.height,0,Ae,_e,Me.data)}}else{Ne?t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,Ae,_e,ae[pe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ve,Ae,_e,ae[pe]);for(let W=0;W<We.length;W++){let ye=We[W];Ne?t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W+1,0,0,Ae,_e,ye.image[pe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,W+1,ve,Ae,_e,ye.image[pe])}}}v(S,Pe)&&_(s.TEXTURE_CUBE_MAP),j.__version=Q.version,S.onUpdate&&S.onUpdate(S)}E.__version=S.version}function ge(E,S,X,$,Q,j){let le=r.convert(X.format,X.colorSpace),he=r.convert(X.type),xe=b(X.internalFormat,le,he,X.colorSpace);if(!n.get(S).__hasExternalTextures){let Ue=Math.max(1,S.width>>j),ae=Math.max(1,S.height>>j);Q===s.TEXTURE_3D||Q===s.TEXTURE_2D_ARRAY?t.texImage3D(Q,j,xe,Ue,ae,S.depth,0,le,he,null):t.texImage2D(Q,j,xe,Ue,ae,0,le,he,null)}t.bindFramebuffer(s.FRAMEBUFFER,E),k(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,$,Q,n.get(X).__webglTexture,0,q(S)):(Q===s.TEXTURE_2D||Q>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,$,Q,n.get(X).__webglTexture,j),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Ee(E,S,X){if(s.bindRenderbuffer(s.RENDERBUFFER,E),S.depthBuffer&&!S.stencilBuffer){let $=o===!0?s.DEPTH_COMPONENT24:s.DEPTH_COMPONENT16;if(X||k(S)){let Q=S.depthTexture;Q&&Q.isDepthTexture&&(Q.type===Qn?$=s.DEPTH_COMPONENT32F:Q.type===yi&&($=s.DEPTH_COMPONENT24));let j=q(S);k(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,j,$,S.width,S.height):s.renderbufferStorageMultisample(s.RENDERBUFFER,j,$,S.width,S.height)}else s.renderbufferStorage(s.RENDERBUFFER,$,S.width,S.height);s.framebufferRenderbuffer(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.RENDERBUFFER,E)}else if(S.depthBuffer&&S.stencilBuffer){let $=q(S);X&&k(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,$,s.DEPTH24_STENCIL8,S.width,S.height):k(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,$,s.DEPTH24_STENCIL8,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,s.DEPTH_STENCIL,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.RENDERBUFFER,E)}else{let $=S.isWebGLMultipleRenderTargets===!0?S.texture:[S.texture];for(let Q=0;Q<$.length;Q++){let j=$[Q],le=r.convert(j.format,j.colorSpace),he=r.convert(j.type),xe=b(j.internalFormat,le,he,j.colorSpace),Re=q(S);X&&k(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Re,xe,S.width,S.height):k(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Re,xe,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,xe,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ce(E,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(s.FRAMEBUFFER,E),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(S.depthTexture).__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),C(S.depthTexture,0);let $=n.get(S.depthTexture).__webglTexture,Q=q(S);if(S.depthTexture.format===$i)k(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,$,0,Q):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,$,0);else if(S.depthTexture.format===Vs)k(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,$,0,Q):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function be(E){let S=n.get(E),X=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!S.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");Ce(S.__webglFramebuffer,E)}else if(X){S.__webglDepthbuffer=[];for(let $=0;$<6;$++)t.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[$]),S.__webglDepthbuffer[$]=s.createRenderbuffer(),Ee(S.__webglDepthbuffer[$],E,!1)}else t.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer=s.createRenderbuffer(),Ee(S.__webglDepthbuffer,E,!1);t.bindFramebuffer(s.FRAMEBUFFER,null)}function Le(E,S,X){let $=n.get(E);S!==void 0&&ge($.__webglFramebuffer,E,E.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),X!==void 0&&be(E)}function O(E){let S=E.texture,X=n.get(E),$=n.get(S);E.addEventListener("dispose",I),E.isWebGLMultipleRenderTargets!==!0&&($.__webglTexture===void 0&&($.__webglTexture=s.createTexture()),$.__version=S.version,a.memory.textures++);let Q=E.isWebGLCubeRenderTarget===!0,j=E.isWebGLMultipleRenderTargets===!0,le=m(E)||o;if(Q){X.__webglFramebuffer=[];for(let he=0;he<6;he++)if(o&&S.mipmaps&&S.mipmaps.length>0){X.__webglFramebuffer[he]=[];for(let xe=0;xe<S.mipmaps.length;xe++)X.__webglFramebuffer[he][xe]=s.createFramebuffer()}else X.__webglFramebuffer[he]=s.createFramebuffer()}else{if(o&&S.mipmaps&&S.mipmaps.length>0){X.__webglFramebuffer=[];for(let he=0;he<S.mipmaps.length;he++)X.__webglFramebuffer[he]=s.createFramebuffer()}else X.__webglFramebuffer=s.createFramebuffer();if(j)if(i.drawBuffers){let he=E.texture;for(let xe=0,Re=he.length;xe<Re;xe++){let Ue=n.get(he[xe]);Ue.__webglTexture===void 0&&(Ue.__webglTexture=s.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&E.samples>0&&k(E)===!1){let he=j?S:[S];X.__webglMultisampledFramebuffer=s.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let xe=0;xe<he.length;xe++){let Re=he[xe];X.__webglColorRenderbuffer[xe]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,X.__webglColorRenderbuffer[xe]);let Ue=r.convert(Re.format,Re.colorSpace),ae=r.convert(Re.type),Te=b(Re.internalFormat,Ue,ae,Re.colorSpace,E.isXRRenderTarget===!0),Pe=q(E);s.renderbufferStorageMultisample(s.RENDERBUFFER,Pe,Te,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.RENDERBUFFER,X.__webglColorRenderbuffer[xe])}s.bindRenderbuffer(s.RENDERBUFFER,null),E.depthBuffer&&(X.__webglDepthRenderbuffer=s.createRenderbuffer(),Ee(X.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Q){t.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture),Y(s.TEXTURE_CUBE_MAP,S,le);for(let he=0;he<6;he++)if(o&&S.mipmaps&&S.mipmaps.length>0)for(let xe=0;xe<S.mipmaps.length;xe++)ge(X.__webglFramebuffer[he][xe],E,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+he,xe);else ge(X.__webglFramebuffer[he],E,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);v(S,le)&&_(s.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(j){let he=E.texture;for(let xe=0,Re=he.length;xe<Re;xe++){let Ue=he[xe],ae=n.get(Ue);t.bindTexture(s.TEXTURE_2D,ae.__webglTexture),Y(s.TEXTURE_2D,Ue,le),ge(X.__webglFramebuffer,E,Ue,s.COLOR_ATTACHMENT0+xe,s.TEXTURE_2D,0),v(Ue,le)&&_(s.TEXTURE_2D)}t.unbindTexture()}else{let he=s.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(o?he=E.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(he,$.__webglTexture),Y(he,S,le),o&&S.mipmaps&&S.mipmaps.length>0)for(let xe=0;xe<S.mipmaps.length;xe++)ge(X.__webglFramebuffer[xe],E,S,s.COLOR_ATTACHMENT0,he,xe);else ge(X.__webglFramebuffer,E,S,s.COLOR_ATTACHMENT0,he,0);v(S,le)&&_(he),t.unbindTexture()}E.depthBuffer&&be(E)}function fe(E){let S=m(E)||o,X=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let $=0,Q=X.length;$<Q;$++){let j=X[$];if(v(j,S)){let le=E.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:s.TEXTURE_2D,he=n.get(j).__webglTexture;t.bindTexture(le,he),_(le),t.unbindTexture()}}}function se(E){if(o&&E.samples>0&&k(E)===!1){let S=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],X=E.width,$=E.height,Q=s.COLOR_BUFFER_BIT,j=[],le=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,he=n.get(E),xe=E.isWebGLMultipleRenderTargets===!0;if(xe)for(let Re=0;Re<S.length;Re++)t.bindFramebuffer(s.FRAMEBUFFER,he.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Re,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,he.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Re,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let Re=0;Re<S.length;Re++){j.push(s.COLOR_ATTACHMENT0+Re),E.depthBuffer&&j.push(le);let Ue=he.__ignoreDepthValues!==void 0?he.__ignoreDepthValues:!1;if(Ue===!1&&(E.depthBuffer&&(Q|=s.DEPTH_BUFFER_BIT),E.stencilBuffer&&(Q|=s.STENCIL_BUFFER_BIT)),xe&&s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,he.__webglColorRenderbuffer[Re]),Ue===!0&&(s.invalidateFramebuffer(s.READ_FRAMEBUFFER,[le]),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[le])),xe){let ae=n.get(S[Re]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,ae,0)}s.blitFramebuffer(0,0,X,$,0,0,X,$,Q,s.NEAREST),c&&s.invalidateFramebuffer(s.READ_FRAMEBUFFER,j)}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),xe)for(let Re=0;Re<S.length;Re++){t.bindFramebuffer(s.FRAMEBUFFER,he.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Re,s.RENDERBUFFER,he.__webglColorRenderbuffer[Re]);let Ue=n.get(S[Re]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,he.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Re,s.TEXTURE_2D,Ue,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}}function q(E){return Math.min(i.maxSamples,E.samples)}function k(E){let S=n.get(E);return o&&E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function re(E){let S=a.render.frame;h.get(E)!==S&&(h.set(E,S),E.update())}function oe(E,S){let X=E.colorSpace,$=E.format,Q=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===$l||X!==Et&&X!==xn&&(nt.getTransfer(X)===ft?o===!1?e.has("EXT_sRGB")===!0&&$===gn?(E.format=$l,E.minFilter=pt,E.generateMipmaps=!1):S=to.sRGBToLinear(S):($!==gn||Q!==wi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),S}this.allocateTextureUnit=R,this.resetTextureUnits=V,this.setTexture2D=C,this.setTexture2DArray=N,this.setTexture3D=U,this.setTextureCube=H,this.rebindTextures=Le,this.setupRenderTarget=O,this.updateRenderTargetMipmap=fe,this.updateMultisampleRenderTarget=se,this.setupDepthRenderbuffer=be,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=k}function ov(s,e,t){let n=t.isWebGL2;function i(r,a=xn){let o,l=nt.getTransfer(a);if(r===wi)return s.UNSIGNED_BYTE;if(r===Xf)return s.UNSIGNED_SHORT_4_4_4_4;if(r===qf)return s.UNSIGNED_SHORT_5_5_5_1;if(r===kp)return s.BYTE;if(r===zp)return s.SHORT;if(r===Bc)return s.UNSIGNED_SHORT;if(r===Wf)return s.INT;if(r===yi)return s.UNSIGNED_INT;if(r===Qn)return s.FLOAT;if(r===Or)return n?s.HALF_FLOAT:(o=e.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===Gp)return s.ALPHA;if(r===gn)return s.RGBA;if(r===Hp)return s.LUMINANCE;if(r===Vp)return s.LUMINANCE_ALPHA;if(r===$i)return s.DEPTH_COMPONENT;if(r===Vs)return s.DEPTH_STENCIL;if(r===$l)return o=e.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===Wp)return s.RED;if(r===Yf)return s.RED_INTEGER;if(r===Xp)return s.RG;if(r===Kf)return s.RG_INTEGER;if(r===Zf)return s.RGBA_INTEGER;if(r===cl||r===hl||r===ul||r===fl)if(l===ft)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===cl)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===hl)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===ul)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===fl)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===cl)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===hl)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===ul)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===fl)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===nu||r===iu||r===su||r===ru)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===nu)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===iu)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===su)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===ru)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Jf)return o=e.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===au||r===ou)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(r===au)return l===ft?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===ou)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===lu||r===cu||r===hu||r===uu||r===fu||r===du||r===pu||r===mu||r===gu||r===xu||r===_u||r===vu||r===yu||r===Mu)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(r===lu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===cu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===hu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===uu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===fu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===du)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===pu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===mu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===gu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===xu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===_u)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===vu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===yu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Mu)return l===ft?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===dl||r===bu||r===Su)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(r===dl)return l===ft?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===bu)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Su)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===qp||r===wu||r===Tu||r===Au)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(r===dl)return o.COMPRESSED_RED_RGTC1_EXT;if(r===wu)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Tu)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Au)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Ji?n?s.UNSIGNED_INT_24_8:(o=e.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):s[r]!==void 0?s[r]:null}return{convert:i}}var uc=class extends At{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},it=class extends tt{constructor(){super(),this.isGroup=!0,this.type="Group"}},lv={type:"move"},Ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new it,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new it,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new it,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,n),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lv)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new it;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},fc=class extends Ei{constructor(e,t){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null,x=t.getContextAttributes(),m=null,p=null,v=[],_=[],b=new ue,A=null,w=new At;w.layers.enable(1),w.viewport=new at;let T=new At;T.layers.enable(2),T.viewport=new at;let I=[w,T],y=new uc;y.layers.enable(1),y.layers.enable(2);let M=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let J=v[Y];return J===void 0&&(J=new Ir,v[Y]=J),J.getTargetRaySpace()},this.getControllerGrip=function(Y){let J=v[Y];return J===void 0&&(J=new Ir,v[Y]=J),J.getGripSpace()},this.getHand=function(Y){let J=v[Y];return J===void 0&&(J=new Ir,v[Y]=J),J.getHandSpace()};function F(Y){let J=_.indexOf(Y.inputSource);if(J===-1)return;let ce=v[J];ce!==void 0&&(ce.update(Y.inputSource,Y.frame,c||a),ce.dispatchEvent({type:Y.type,data:Y.inputSource}))}function V(){i.removeEventListener("select",F),i.removeEventListener("selectstart",F),i.removeEventListener("selectend",F),i.removeEventListener("squeeze",F),i.removeEventListener("squeezestart",F),i.removeEventListener("squeezeend",F),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",R);for(let Y=0;Y<v.length;Y++){let J=_[Y];J!==null&&(_[Y]=null,v[Y].disconnect(J))}M=null,D=null,e.setRenderTarget(m),d=null,f=null,u=null,i=null,p=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(b.width,b.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(m=e.getRenderTarget(),i.addEventListener("select",F),i.addEventListener("selectstart",F),i.addEventListener("selectend",F),i.addEventListener("squeeze",F),i.addEventListener("squeezestart",F),i.addEventListener("squeezeend",F),i.addEventListener("end",V),i.addEventListener("inputsourceschange",R),x.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(b),i.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let J={antialias:i.renderState.layers===void 0?x.antialias:!0,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,t,J),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),p=new ni(d.framebufferWidth,d.framebufferHeight,{format:gn,type:wi,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil})}else{let J=null,ce=null,Se=null;x.depth&&(Se=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,J=x.stencil?Vs:$i,ce=x.stencil?Ji:yi);let ge={colorFormat:t.RGBA8,depthFormat:Se,scaleFactor:r};u=new XRWebGLBinding(i,t),f=u.createProjectionLayer(ge),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),p=new ni(f.textureWidth,f.textureHeight,{format:gn,type:wi,depthTexture:new co(f.textureWidth,f.textureHeight,ce,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0});let Ee=e.properties.get(p);Ee.__ignoreDepthValues=f.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),te.setContext(i),te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function R(Y){for(let J=0;J<Y.removed.length;J++){let ce=Y.removed[J],Se=_.indexOf(ce);Se>=0&&(_[Se]=null,v[Se].disconnect(ce))}for(let J=0;J<Y.added.length;J++){let ce=Y.added[J],Se=_.indexOf(ce);if(Se===-1){for(let Ee=0;Ee<v.length;Ee++)if(Ee>=_.length){_.push(ce),Se=Ee;break}else if(_[Ee]===null){_[Ee]=ce,Se=Ee;break}if(Se===-1)break}let ge=v[Se];ge&&ge.connect(ce)}}let L=new B,C=new B;function N(Y,J,ce){L.setFromMatrixPosition(J.matrixWorld),C.setFromMatrixPosition(ce.matrixWorld);let Se=L.distanceTo(C),ge=J.projectionMatrix.elements,Ee=ce.projectionMatrix.elements,Ce=ge[14]/(ge[10]-1),be=ge[14]/(ge[10]+1),Le=(ge[9]+1)/ge[5],O=(ge[9]-1)/ge[5],fe=(ge[8]-1)/ge[0],se=(Ee[8]+1)/Ee[0],q=Ce*fe,k=Ce*se,re=Se/(-fe+se),oe=re*-fe;J.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(oe),Y.translateZ(re),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert();let E=Ce+re,S=be+re,X=q-oe,$=k+(Se-oe),Q=Le*be/S*E,j=O*be/S*E;Y.projectionMatrix.makePerspective(X,$,Q,j,E,S),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}function U(Y,J){J===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(J.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;y.near=T.near=w.near=Y.near,y.far=T.far=w.far=Y.far,(M!==y.near||D!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),M=y.near,D=y.far);let J=Y.parent,ce=y.cameras;U(y,J);for(let Se=0;Se<ce.length;Se++)U(ce[Se],J);ce.length===2?N(y,w,T):y.projectionMatrix.copy(w.projectionMatrix),H(Y,y,J)};function H(Y,J,ce){ce===null?Y.matrix.copy(J.matrixWorld):(Y.matrix.copy(ce.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(J.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(J.projectionMatrix),Y.projectionMatrixInverse.copy(J.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Xs*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(Y){l=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)};let G=null;function K(Y,J){if(h=J.getViewerPose(c||a),g=J,h!==null){let ce=h.views;d!==null&&(e.setRenderTargetFramebuffer(p,d.framebuffer),e.setRenderTarget(p));let Se=!1;ce.length!==y.cameras.length&&(y.cameras.length=0,Se=!0);for(let ge=0;ge<ce.length;ge++){let Ee=ce[ge],Ce=null;if(d!==null)Ce=d.getViewport(Ee);else{let Le=u.getViewSubImage(f,Ee);Ce=Le.viewport,ge===0&&(e.setRenderTargetTextures(p,Le.colorTexture,f.ignoreDepthValues?void 0:Le.depthStencilTexture),e.setRenderTarget(p))}let be=I[ge];be===void 0&&(be=new At,be.layers.enable(ge),be.viewport=new at,I[ge]=be),be.matrix.fromArray(Ee.transform.matrix),be.matrix.decompose(be.position,be.quaternion,be.scale),be.projectionMatrix.fromArray(Ee.projectionMatrix),be.projectionMatrixInverse.copy(be.projectionMatrix).invert(),be.viewport.set(Ce.x,Ce.y,Ce.width,Ce.height),ge===0&&(y.matrix.copy(be.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),Se===!0&&y.cameras.push(be)}}for(let ce=0;ce<v.length;ce++){let Se=_[ce],ge=v[ce];Se!==null&&ge!==void 0&&ge.update(Se,J,c||a)}G&&G(Y,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),g=null}let te=new id;te.setAnimationLoop(K),this.setAnimationLoop=function(Y){G=Y},this.dispose=function(){}}};function cv(s,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,nd(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,v,_,b){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,b)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,v,_):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Gt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Gt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let v=e.get(p).envMap;if(v&&(m.envMap.value=v,m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;let _=s._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*_,t(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=_*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),e.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Gt&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let v=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function hv(s,e,t,n){let i={},r={},a=[],o=t.isWebGL2?s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(v,_){let b=_.program;n.uniformBlockBinding(v,b)}function c(v,_){let b=i[v.id];b===void 0&&(g(v),b=h(v),i[v.id]=b,v.addEventListener("dispose",m));let A=_.program;n.updateUBOMapping(v,A);let w=e.render.frame;r[v.id]!==w&&(f(v),r[v.id]=w)}function h(v){let _=u();v.__bindingPointIndex=_;let b=s.createBuffer(),A=v.__size,w=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,A,w),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,_,b),b}function u(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let _=i[v.id],b=v.uniforms,A=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,_);for(let w=0,T=b.length;w<T;w++){let I=Array.isArray(b[w])?b[w]:[b[w]];for(let y=0,M=I.length;y<M;y++){let D=I[y];if(d(D,w,y,A)===!0){let F=D.__offset,V=Array.isArray(D.value)?D.value:[D.value],R=0;for(let L=0;L<V.length;L++){let C=V[L],N=x(C);typeof C=="number"||typeof C=="boolean"?(D.__data[0]=C,s.bufferSubData(s.UNIFORM_BUFFER,F+R,D.__data)):C.isMatrix3?(D.__data[0]=C.elements[0],D.__data[1]=C.elements[1],D.__data[2]=C.elements[2],D.__data[3]=0,D.__data[4]=C.elements[3],D.__data[5]=C.elements[4],D.__data[6]=C.elements[5],D.__data[7]=0,D.__data[8]=C.elements[6],D.__data[9]=C.elements[7],D.__data[10]=C.elements[8],D.__data[11]=0):(C.toArray(D.__data,R),R+=N.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,F,D.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(v,_,b,A){let w=v.value,T=_+"_"+b;if(A[T]===void 0)return typeof w=="number"||typeof w=="boolean"?A[T]=w:A[T]=w.clone(),!0;{let I=A[T];if(typeof w=="number"||typeof w=="boolean"){if(I!==w)return A[T]=w,!0}else if(I.equals(w)===!1)return I.copy(w),!0}return!1}function g(v){let _=v.uniforms,b=0,A=16;for(let T=0,I=_.length;T<I;T++){let y=Array.isArray(_[T])?_[T]:[_[T]];for(let M=0,D=y.length;M<D;M++){let F=y[M],V=Array.isArray(F.value)?F.value:[F.value];for(let R=0,L=V.length;R<L;R++){let C=V[R],N=x(C),U=b%A;U!==0&&A-U<N.boundary&&(b+=A-U),F.__data=new Float32Array(N.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=b,b+=N.storage}}}let w=b%A;return w>0&&(b+=A-w),v.__size=b,v.__cache={},this}function x(v){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function m(v){let _=v.target;_.removeEventListener("dispose",m);let b=a.indexOf(_.__bindingPointIndex);a.splice(b,1),s.deleteBuffer(i[_.id]),delete i[_.id],delete r[_.id]}function p(){for(let v in i)s.deleteBuffer(i[v]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}var kr=class{constructor(e={}){let{canvas:t=_m(),context:n=null,depth:i=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;let d=new Uint32Array(4),g=new Int32Array(4),x=null,m=null,p=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Qe,this._useLegacyLights=!1,this.toneMapping=Si,this.toneMappingExposure=1;let _=this,b=!1,A=0,w=0,T=null,I=-1,y=null,M=new at,D=new at,F=null,V=new de(0),R=0,L=t.width,C=t.height,N=1,U=null,H=null,G=new at(0,0,L,C),K=new at(0,0,L,C),te=!1,Y=new Br,J=!1,ce=!1,Se=null,ge=new qe,Ee=new ue,Ce=new B,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Le(){return T===null?N:1}let O=n;function fe(P,Z){for(let ne=0;ne<P.length;ne++){let ie=P[ne],ee=t.getContext(ie,Z);if(ee!==null)return ee}return null}try{let P={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r160"),t.addEventListener("webglcontextlost",pe,!1),t.addEventListener("webglcontextrestored",W,!1),t.addEventListener("webglcontextcreationerror",ye,!1),O===null){let Z=["webgl2","webgl","experimental-webgl"];if(_.isWebGL1Renderer===!0&&Z.shift(),O=fe(Z,P),O===null)throw fe(Z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext!="undefined"&&O instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),O.getShaderPrecisionFormat===void 0&&(O.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let se,q,k,re,oe,E,S,X,$,Q,j,le,he,xe,Re,Ue,ae,Te,Pe,Ae,_e,ve,Ne,Je;function je(){se=new Cx(O),q=new bx(O,se,e),se.init(q),ve=new ov(O,se,q),k=new rv(O,se,q),re=new Ix(O),oe=new Y_,E=new av(O,se,k,oe,q,ve,re),S=new Tx(_),X=new Rx(_),$=new km(O,q),Ne=new yx(O,se,$,q),Q=new Px(O,$,re,Ne),j=new Ox(O,Q,$,re),Pe=new Nx(O,q,E),Ue=new Sx(oe),le=new q_(_,S,X,se,q,Ne,Ue),he=new cv(_,oe),xe=new Z_,Re=new tv(se,q),Te=new vx(_,S,X,k,j,f,l),ae=new sv(_,j,q),Je=new hv(O,re,q,k),Ae=new Mx(O,se,re,q),_e=new Lx(O,se,re,q),re.programs=le.programs,_.capabilities=q,_.extensions=se,_.properties=oe,_.renderLists=xe,_.shadowMap=ae,_.state=k,_.info=re}je();let We=new fc(_,O);this.xr=We,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let P=se.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){let P=se.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(P){P!==void 0&&(N=P,this.setSize(L,C,!1))},this.getSize=function(P){return P.set(L,C)},this.setSize=function(P,Z,ne=!0){if(We.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}L=P,C=Z,t.width=Math.floor(P*N),t.height=Math.floor(Z*N),ne===!0&&(t.style.width=P+"px",t.style.height=Z+"px"),this.setViewport(0,0,P,Z)},this.getDrawingBufferSize=function(P){return P.set(L*N,C*N).floor()},this.setDrawingBufferSize=function(P,Z,ne){L=P,C=Z,N=ne,t.width=Math.floor(P*ne),t.height=Math.floor(Z*ne),this.setViewport(0,0,P,Z)},this.getCurrentViewport=function(P){return P.copy(M)},this.getViewport=function(P){return P.copy(G)},this.setViewport=function(P,Z,ne,ie){P.isVector4?G.set(P.x,P.y,P.z,P.w):G.set(P,Z,ne,ie),k.viewport(M.copy(G).multiplyScalar(N).floor())},this.getScissor=function(P){return P.copy(K)},this.setScissor=function(P,Z,ne,ie){P.isVector4?K.set(P.x,P.y,P.z,P.w):K.set(P,Z,ne,ie),k.scissor(D.copy(K).multiplyScalar(N).floor())},this.getScissorTest=function(){return te},this.setScissorTest=function(P){k.setScissorTest(te=P)},this.setOpaqueSort=function(P){U=P},this.setTransparentSort=function(P){H=P},this.getClearColor=function(P){return P.copy(Te.getClearColor())},this.setClearColor=function(){Te.setClearColor.apply(Te,arguments)},this.getClearAlpha=function(){return Te.getClearAlpha()},this.setClearAlpha=function(){Te.setClearAlpha.apply(Te,arguments)},this.clear=function(P=!0,Z=!0,ne=!0){let ie=0;if(P){let ee=!1;if(T!==null){let we=T.texture.format;ee=we===Zf||we===Kf||we===Yf}if(ee){let we=T.texture.type,Ie=we===wi||we===yi||we===Bc||we===Ji||we===Xf||we===qf,Be=Te.getClearColor(),ze=Te.getClearAlpha(),Ye=Be.r,Ge=Be.g,Ve=Be.b;Ie?(d[0]=Ye,d[1]=Ge,d[2]=Ve,d[3]=ze,O.clearBufferuiv(O.COLOR,0,d)):(g[0]=Ye,g[1]=Ge,g[2]=Ve,g[3]=ze,O.clearBufferiv(O.COLOR,0,g))}else ie|=O.COLOR_BUFFER_BIT}Z&&(ie|=O.DEPTH_BUFFER_BIT),ne&&(ie|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(ie)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",pe,!1),t.removeEventListener("webglcontextrestored",W,!1),t.removeEventListener("webglcontextcreationerror",ye,!1),xe.dispose(),Re.dispose(),oe.dispose(),S.dispose(),X.dispose(),j.dispose(),Ne.dispose(),Je.dispose(),le.dispose(),We.dispose(),We.removeEventListener("sessionstart",Ht),We.removeEventListener("sessionend",ct),Se&&(Se.dispose(),Se=null),Vt.stop()};function pe(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function W(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let P=re.autoReset,Z=ae.enabled,ne=ae.autoUpdate,ie=ae.needsUpdate,ee=ae.type;je(),re.autoReset=P,ae.enabled=Z,ae.autoUpdate=ne,ae.needsUpdate=ie,ae.type=ee}function ye(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Me(P){let Z=P.target;Z.removeEventListener("dispose",Me),ke(Z)}function ke(P){Oe(P),oe.remove(P)}function Oe(P){let Z=oe.get(P).programs;Z!==void 0&&(Z.forEach(function(ne){le.releaseProgram(ne)}),P.isShaderMaterial&&le.releaseShaderCache(P))}this.renderBufferDirect=function(P,Z,ne,ie,ee,we){Z===null&&(Z=be);let Ie=ee.isMesh&&ee.matrixWorld.determinant()<0,Be=qd(P,Z,ne,ie,ee);k.setMaterial(ie,Ie);let ze=ne.index,Ye=1;if(ie.wireframe===!0){if(ze=Q.getWireframeAttribute(ne),ze===void 0)return;Ye=2}let Ge=ne.drawRange,Ve=ne.attributes.position,_t=Ge.start*Ye,en=(Ge.start+Ge.count)*Ye;we!==null&&(_t=Math.max(_t,we.start*Ye),en=Math.min(en,(we.start+we.count)*Ye)),ze!==null?(_t=Math.max(_t,0),en=Math.min(en,ze.count)):Ve!=null&&(_t=Math.max(_t,0),en=Math.min(en,Ve.count));let Dt=en-_t;if(Dt<0||Dt===1/0)return;Ne.setup(ee,ie,Be,ne,ze);let Vn,dt=Ae;if(ze!==null&&(Vn=$.get(ze),dt=_e,dt.setIndex(Vn)),ee.isMesh)ie.wireframe===!0?(k.setLineWidth(ie.wireframeLinewidth*Le()),dt.setMode(O.LINES)):dt.setMode(O.TRIANGLES);else if(ee.isLine){let Ke=ie.linewidth;Ke===void 0&&(Ke=1),k.setLineWidth(Ke*Le()),ee.isLineSegments?dt.setMode(O.LINES):ee.isLineLoop?dt.setMode(O.LINE_LOOP):dt.setMode(O.LINE_STRIP)}else ee.isPoints?dt.setMode(O.POINTS):ee.isSprite&&dt.setMode(O.TRIANGLES);if(ee.isBatchedMesh)dt.renderMultiDraw(ee._multiDrawStarts,ee._multiDrawCounts,ee._multiDrawCount);else if(ee.isInstancedMesh)dt.renderInstances(_t,Dt,ee.count);else if(ne.isInstancedBufferGeometry){let Ke=ne._maxInstanceCount!==void 0?ne._maxInstanceCount:1/0,Yo=Math.min(ne.instanceCount,Ke);dt.renderInstances(_t,Dt,Yo)}else dt.render(_t,Dt)};function ot(P,Z,ne){P.transparent===!0&&P.side===Jt&&P.forceSinglePass===!1?(P.side=Gt,P.needsUpdate=!0,sa(P,Z,ne),P.side=Fn,P.needsUpdate=!0,sa(P,Z,ne),P.side=Jt):sa(P,Z,ne)}this.compile=function(P,Z,ne=null){ne===null&&(ne=P),m=Re.get(ne),m.init(),v.push(m),ne.traverseVisible(function(ee){ee.isLight&&ee.layers.test(Z.layers)&&(m.pushLight(ee),ee.castShadow&&m.pushShadow(ee))}),P!==ne&&P.traverseVisible(function(ee){ee.isLight&&ee.layers.test(Z.layers)&&(m.pushLight(ee),ee.castShadow&&m.pushShadow(ee))}),m.setupLights(_._useLegacyLights);let ie=new Set;return P.traverse(function(ee){let we=ee.material;if(we)if(Array.isArray(we))for(let Ie=0;Ie<we.length;Ie++){let Be=we[Ie];ot(Be,ne,ee),ie.add(Be)}else ot(we,ne,ee),ie.add(we)}),v.pop(),m=null,ie},this.compileAsync=function(P,Z,ne=null){let ie=this.compile(P,Z,ne);return new Promise(ee=>{function we(){if(ie.forEach(function(Ie){oe.get(Ie).currentProgram.isReady()&&ie.delete(Ie)}),ie.size===0){ee(P);return}setTimeout(we,10)}se.get("KHR_parallel_shader_compile")!==null?we():setTimeout(we,10)})};let lt=null;function It(P){lt&&lt(P)}function Ht(){Vt.stop()}function ct(){Vt.start()}let Vt=new id;Vt.setAnimationLoop(It),typeof self!="undefined"&&Vt.setContext(self),this.setAnimationLoop=function(P){lt=P,We.setAnimationLoop(P),P===null?Vt.stop():Vt.start()},We.addEventListener("sessionstart",Ht),We.addEventListener("sessionend",ct),this.render=function(P,Z){if(Z!==void 0&&Z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),Z.parent===null&&Z.matrixWorldAutoUpdate===!0&&Z.updateMatrixWorld(),We.enabled===!0&&We.isPresenting===!0&&(We.cameraAutoUpdate===!0&&We.updateCamera(Z),Z=We.getCamera()),P.isScene===!0&&P.onBeforeRender(_,P,Z,T),m=Re.get(P,v.length),m.init(),v.push(m),ge.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),Y.setFromProjectionMatrix(ge),ce=this.localClippingEnabled,J=Ue.init(this.clippingPlanes,ce),x=xe.get(P,p.length),x.init(),p.push(x),Un(P,Z,0,_.sortObjects),x.finish(),_.sortObjects===!0&&x.sort(U,H),this.info.render.frame++,J===!0&&Ue.beginShadows();let ne=m.state.shadowsArray;if(ae.render(ne,P,Z),J===!0&&Ue.endShadows(),this.info.autoReset===!0&&this.info.reset(),Te.render(x,P),m.setupLights(_._useLegacyLights),Z.isArrayCamera){let ie=Z.cameras;for(let ee=0,we=ie.length;ee<we;ee++){let Ie=ie[ee];Ih(x,P,Ie,Ie.viewport)}}else Ih(x,P,Z);T!==null&&(E.updateMultisampleRenderTarget(T),E.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(_,P,Z),Ne.resetDefaultState(),I=-1,y=null,v.pop(),v.length>0?m=v[v.length-1]:m=null,p.pop(),p.length>0?x=p[p.length-1]:x=null};function Un(P,Z,ne,ie){if(P.visible===!1)return;if(P.layers.test(Z.layers)){if(P.isGroup)ne=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(Z);else if(P.isLight)m.pushLight(P),P.castShadow&&m.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||Y.intersectsSprite(P)){ie&&Ce.setFromMatrixPosition(P.matrixWorld).applyMatrix4(ge);let Ie=j.update(P),Be=P.material;Be.visible&&x.push(P,Ie,Be,ne,Ce.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||Y.intersectsObject(P))){let Ie=j.update(P),Be=P.material;if(ie&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Ce.copy(P.boundingSphere.center)):(Ie.boundingSphere===null&&Ie.computeBoundingSphere(),Ce.copy(Ie.boundingSphere.center)),Ce.applyMatrix4(P.matrixWorld).applyMatrix4(ge)),Array.isArray(Be)){let ze=Ie.groups;for(let Ye=0,Ge=ze.length;Ye<Ge;Ye++){let Ve=ze[Ye],_t=Be[Ve.materialIndex];_t&&_t.visible&&x.push(P,Ie,_t,ne,Ce.z,Ve)}}else Be.visible&&x.push(P,Ie,Be,ne,Ce.z,null)}}let we=P.children;for(let Ie=0,Be=we.length;Ie<Be;Ie++)Un(we[Ie],Z,ne,ie)}function Ih(P,Z,ne,ie){let ee=P.opaque,we=P.transmissive,Ie=P.transparent;m.setupLightsView(ne),J===!0&&Ue.setGlobalState(_.clippingPlanes,ne),we.length>0&&Xd(ee,we,Z,ne),ie&&k.viewport(M.copy(ie)),ee.length>0&&ia(ee,Z,ne),we.length>0&&ia(we,Z,ne),Ie.length>0&&ia(Ie,Z,ne),k.buffers.depth.setTest(!0),k.buffers.depth.setMask(!0),k.buffers.color.setMask(!0),k.setPolygonOffset(!1)}function Xd(P,Z,ne,ie){if((ne.isScene===!0?ne.overrideMaterial:null)!==null)return;let we=q.isWebGL2;Se===null&&(Se=new ni(1,1,{generateMipmaps:!0,type:se.has("EXT_color_buffer_half_float")?Or:wi,minFilter:Ai,samples:we?4:0})),_.getDrawingBufferSize(Ee),we?Se.setSize(Ee.x,Ee.y):Se.setSize(eo(Ee.x),eo(Ee.y));let Ie=_.getRenderTarget();_.setRenderTarget(Se),_.getClearColor(V),R=_.getClearAlpha(),R<1&&_.setClearColor(16777215,.5),_.clear();let Be=_.toneMapping;_.toneMapping=Si,ia(P,ne,ie),E.updateMultisampleRenderTarget(Se),E.updateRenderTargetMipmap(Se);let ze=!1;for(let Ye=0,Ge=Z.length;Ye<Ge;Ye++){let Ve=Z[Ye],_t=Ve.object,en=Ve.geometry,Dt=Ve.material,Vn=Ve.group;if(Dt.side===Jt&&_t.layers.test(ie.layers)){let dt=Dt.side;Dt.side=Gt,Dt.needsUpdate=!0,Dh(_t,ne,ie,en,Dt,Vn),Dt.side=dt,Dt.needsUpdate=!0,ze=!0}}ze===!0&&(E.updateMultisampleRenderTarget(Se),E.updateRenderTargetMipmap(Se)),_.setRenderTarget(Ie),_.setClearColor(V,R),_.toneMapping=Be}function ia(P,Z,ne){let ie=Z.isScene===!0?Z.overrideMaterial:null;for(let ee=0,we=P.length;ee<we;ee++){let Ie=P[ee],Be=Ie.object,ze=Ie.geometry,Ye=ie===null?Ie.material:ie,Ge=Ie.group;Be.layers.test(ne.layers)&&Dh(Be,Z,ne,ze,Ye,Ge)}}function Dh(P,Z,ne,ie,ee,we){P.onBeforeRender(_,Z,ne,ie,ee,we),P.modelViewMatrix.multiplyMatrices(ne.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),ee.onBeforeRender(_,Z,ne,ie,P,we),ee.transparent===!0&&ee.side===Jt&&ee.forceSinglePass===!1?(ee.side=Gt,ee.needsUpdate=!0,_.renderBufferDirect(ne,Z,ie,ee,P,we),ee.side=Fn,ee.needsUpdate=!0,_.renderBufferDirect(ne,Z,ie,ee,P,we),ee.side=Jt):_.renderBufferDirect(ne,Z,ie,ee,P,we),P.onAfterRender(_,Z,ne,ie,ee,we)}function sa(P,Z,ne){Z.isScene!==!0&&(Z=be);let ie=oe.get(P),ee=m.state.lights,we=m.state.shadowsArray,Ie=ee.state.version,Be=le.getParameters(P,ee.state,we,Z,ne),ze=le.getProgramCacheKey(Be),Ye=ie.programs;ie.environment=P.isMeshStandardMaterial?Z.environment:null,ie.fog=Z.fog,ie.envMap=(P.isMeshStandardMaterial?X:S).get(P.envMap||ie.environment),Ye===void 0&&(P.addEventListener("dispose",Me),Ye=new Map,ie.programs=Ye);let Ge=Ye.get(ze);if(Ge!==void 0){if(ie.currentProgram===Ge&&ie.lightsStateVersion===Ie)return Nh(P,Be),Ge}else Be.uniforms=le.getUniforms(P),P.onBuild(ne,Be,_),P.onBeforeCompile(Be,_),Ge=le.acquireProgram(Be,ze),Ye.set(ze,Ge),ie.uniforms=Be.uniforms;let Ve=ie.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Ve.clippingPlanes=Ue.uniform),Nh(P,Be),ie.needsLights=Kd(P),ie.lightsStateVersion=Ie,ie.needsLights&&(Ve.ambientLightColor.value=ee.state.ambient,Ve.lightProbe.value=ee.state.probe,Ve.directionalLights.value=ee.state.directional,Ve.directionalLightShadows.value=ee.state.directionalShadow,Ve.spotLights.value=ee.state.spot,Ve.spotLightShadows.value=ee.state.spotShadow,Ve.rectAreaLights.value=ee.state.rectArea,Ve.ltc_1.value=ee.state.rectAreaLTC1,Ve.ltc_2.value=ee.state.rectAreaLTC2,Ve.pointLights.value=ee.state.point,Ve.pointLightShadows.value=ee.state.pointShadow,Ve.hemisphereLights.value=ee.state.hemi,Ve.directionalShadowMap.value=ee.state.directionalShadowMap,Ve.directionalShadowMatrix.value=ee.state.directionalShadowMatrix,Ve.spotShadowMap.value=ee.state.spotShadowMap,Ve.spotLightMatrix.value=ee.state.spotLightMatrix,Ve.spotLightMap.value=ee.state.spotLightMap,Ve.pointShadowMap.value=ee.state.pointShadowMap,Ve.pointShadowMatrix.value=ee.state.pointShadowMatrix),ie.currentProgram=Ge,ie.uniformsList=null,Ge}function Uh(P){if(P.uniformsList===null){let Z=P.currentProgram.getUniforms();P.uniformsList=zs.seqWithValue(Z.seq,P.uniforms)}return P.uniformsList}function Nh(P,Z){let ne=oe.get(P);ne.outputColorSpace=Z.outputColorSpace,ne.batching=Z.batching,ne.instancing=Z.instancing,ne.instancingColor=Z.instancingColor,ne.skinning=Z.skinning,ne.morphTargets=Z.morphTargets,ne.morphNormals=Z.morphNormals,ne.morphColors=Z.morphColors,ne.morphTargetsCount=Z.morphTargetsCount,ne.numClippingPlanes=Z.numClippingPlanes,ne.numIntersection=Z.numClipIntersection,ne.vertexAlphas=Z.vertexAlphas,ne.vertexTangents=Z.vertexTangents,ne.toneMapping=Z.toneMapping}function qd(P,Z,ne,ie,ee){Z.isScene!==!0&&(Z=be),E.resetTextureUnits();let we=Z.fog,Ie=ie.isMeshStandardMaterial?Z.environment:null,Be=T===null?_.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:Et,ze=(ie.isMeshStandardMaterial?X:S).get(ie.envMap||Ie),Ye=ie.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,Ge=!!ne.attributes.tangent&&(!!ie.normalMap||ie.anisotropy>0),Ve=!!ne.morphAttributes.position,_t=!!ne.morphAttributes.normal,en=!!ne.morphAttributes.color,Dt=Si;ie.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Dt=_.toneMapping);let Vn=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,dt=Vn!==void 0?Vn.length:0,Ke=oe.get(ie),Yo=m.state.lights;if(J===!0&&(ce===!0||P!==y)){let dn=P===y&&ie.id===I;Ue.setState(ie,P,dn)}let gt=!1;ie.version===Ke.__version?(Ke.needsLights&&Ke.lightsStateVersion!==Yo.state.version||Ke.outputColorSpace!==Be||ee.isBatchedMesh&&Ke.batching===!1||!ee.isBatchedMesh&&Ke.batching===!0||ee.isInstancedMesh&&Ke.instancing===!1||!ee.isInstancedMesh&&Ke.instancing===!0||ee.isSkinnedMesh&&Ke.skinning===!1||!ee.isSkinnedMesh&&Ke.skinning===!0||ee.isInstancedMesh&&Ke.instancingColor===!0&&ee.instanceColor===null||ee.isInstancedMesh&&Ke.instancingColor===!1&&ee.instanceColor!==null||Ke.envMap!==ze||ie.fog===!0&&Ke.fog!==we||Ke.numClippingPlanes!==void 0&&(Ke.numClippingPlanes!==Ue.numPlanes||Ke.numIntersection!==Ue.numIntersection)||Ke.vertexAlphas!==Ye||Ke.vertexTangents!==Ge||Ke.morphTargets!==Ve||Ke.morphNormals!==_t||Ke.morphColors!==en||Ke.toneMapping!==Dt||q.isWebGL2===!0&&Ke.morphTargetsCount!==dt)&&(gt=!0):(gt=!0,Ke.__version=ie.version);let Bi=Ke.currentProgram;gt===!0&&(Bi=sa(ie,Z,ee));let Oh=!1,cr=!1,Ko=!1,Bt=Bi.getUniforms(),ki=Ke.uniforms;if(k.useProgram(Bi.program)&&(Oh=!0,cr=!0,Ko=!0),ie.id!==I&&(I=ie.id,cr=!0),Oh||y!==P){Bt.setValue(O,"projectionMatrix",P.projectionMatrix),Bt.setValue(O,"viewMatrix",P.matrixWorldInverse);let dn=Bt.map.cameraPosition;dn!==void 0&&dn.setValue(O,Ce.setFromMatrixPosition(P.matrixWorld)),q.logarithmicDepthBuffer&&Bt.setValue(O,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(ie.isMeshPhongMaterial||ie.isMeshToonMaterial||ie.isMeshLambertMaterial||ie.isMeshBasicMaterial||ie.isMeshStandardMaterial||ie.isShaderMaterial)&&Bt.setValue(O,"isOrthographic",P.isOrthographicCamera===!0),y!==P&&(y=P,cr=!0,Ko=!0)}if(ee.isSkinnedMesh){Bt.setOptional(O,ee,"bindMatrix"),Bt.setOptional(O,ee,"bindMatrixInverse");let dn=ee.skeleton;dn&&(q.floatVertexTextures?(dn.boneTexture===null&&dn.computeBoneTexture(),Bt.setValue(O,"boneTexture",dn.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}ee.isBatchedMesh&&(Bt.setOptional(O,ee,"batchingTexture"),Bt.setValue(O,"batchingTexture",ee._matricesTexture,E));let Zo=ne.morphAttributes;if((Zo.position!==void 0||Zo.normal!==void 0||Zo.color!==void 0&&q.isWebGL2===!0)&&Pe.update(ee,ne,Bi),(cr||Ke.receiveShadow!==ee.receiveShadow)&&(Ke.receiveShadow=ee.receiveShadow,Bt.setValue(O,"receiveShadow",ee.receiveShadow)),ie.isMeshGouraudMaterial&&ie.envMap!==null&&(ki.envMap.value=ze,ki.flipEnvMap.value=ze.isCubeTexture&&ze.isRenderTargetTexture===!1?-1:1),cr&&(Bt.setValue(O,"toneMappingExposure",_.toneMappingExposure),Ke.needsLights&&Yd(ki,Ko),we&&ie.fog===!0&&he.refreshFogUniforms(ki,we),he.refreshMaterialUniforms(ki,ie,N,C,Se),zs.upload(O,Uh(Ke),ki,E)),ie.isShaderMaterial&&ie.uniformsNeedUpdate===!0&&(zs.upload(O,Uh(Ke),ki,E),ie.uniformsNeedUpdate=!1),ie.isSpriteMaterial&&Bt.setValue(O,"center",ee.center),Bt.setValue(O,"modelViewMatrix",ee.modelViewMatrix),Bt.setValue(O,"normalMatrix",ee.normalMatrix),Bt.setValue(O,"modelMatrix",ee.matrixWorld),ie.isShaderMaterial||ie.isRawShaderMaterial){let dn=ie.uniformsGroups;for(let Jo=0,Zd=dn.length;Jo<Zd;Jo++)if(q.isWebGL2){let Fh=dn[Jo];Je.update(Fh,Bi),Je.bind(Fh,Bi)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Bi}function Yd(P,Z){P.ambientLightColor.needsUpdate=Z,P.lightProbe.needsUpdate=Z,P.directionalLights.needsUpdate=Z,P.directionalLightShadows.needsUpdate=Z,P.pointLights.needsUpdate=Z,P.pointLightShadows.needsUpdate=Z,P.spotLights.needsUpdate=Z,P.spotLightShadows.needsUpdate=Z,P.rectAreaLights.needsUpdate=Z,P.hemisphereLights.needsUpdate=Z}function Kd(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,Z,ne){oe.get(P.texture).__webglTexture=Z,oe.get(P.depthTexture).__webglTexture=ne;let ie=oe.get(P);ie.__hasExternalTextures=!0,ie.__hasExternalTextures&&(ie.__autoAllocateDepthBuffer=ne===void 0,ie.__autoAllocateDepthBuffer||se.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ie.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(P,Z){let ne=oe.get(P);ne.__webglFramebuffer=Z,ne.__useDefaultFramebuffer=Z===void 0},this.setRenderTarget=function(P,Z=0,ne=0){T=P,A=Z,w=ne;let ie=!0,ee=null,we=!1,Ie=!1;if(P){let ze=oe.get(P);ze.__useDefaultFramebuffer!==void 0?(k.bindFramebuffer(O.FRAMEBUFFER,null),ie=!1):ze.__webglFramebuffer===void 0?E.setupRenderTarget(P):ze.__hasExternalTextures&&E.rebindTextures(P,oe.get(P.texture).__webglTexture,oe.get(P.depthTexture).__webglTexture);let Ye=P.texture;(Ye.isData3DTexture||Ye.isDataArrayTexture||Ye.isCompressedArrayTexture)&&(Ie=!0);let Ge=oe.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Ge[Z])?ee=Ge[Z][ne]:ee=Ge[Z],we=!0):q.isWebGL2&&P.samples>0&&E.useMultisampledRTT(P)===!1?ee=oe.get(P).__webglMultisampledFramebuffer:Array.isArray(Ge)?ee=Ge[ne]:ee=Ge,M.copy(P.viewport),D.copy(P.scissor),F=P.scissorTest}else M.copy(G).multiplyScalar(N).floor(),D.copy(K).multiplyScalar(N).floor(),F=te;if(k.bindFramebuffer(O.FRAMEBUFFER,ee)&&q.drawBuffers&&ie&&k.drawBuffers(P,ee),k.viewport(M),k.scissor(D),k.setScissorTest(F),we){let ze=oe.get(P.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ze.__webglTexture,ne)}else if(Ie){let ze=oe.get(P.texture),Ye=Z||0;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,ze.__webglTexture,ne||0,Ye)}I=-1},this.readRenderTargetPixels=function(P,Z,ne,ie,ee,we,Ie){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Be=oe.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ie!==void 0&&(Be=Be[Ie]),Be){k.bindFramebuffer(O.FRAMEBUFFER,Be);try{let ze=P.texture,Ye=ze.format,Ge=ze.type;if(Ye!==gn&&ve.convert(Ye)!==O.getParameter(O.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ve=Ge===Or&&(se.has("EXT_color_buffer_half_float")||q.isWebGL2&&se.has("EXT_color_buffer_float"));if(Ge!==wi&&ve.convert(Ge)!==O.getParameter(O.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ge===Qn&&(q.isWebGL2||se.has("OES_texture_float")||se.has("WEBGL_color_buffer_float")))&&!Ve){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Z>=0&&Z<=P.width-ie&&ne>=0&&ne<=P.height-ee&&O.readPixels(Z,ne,ie,ee,ve.convert(Ye),ve.convert(Ge),we)}finally{let ze=T!==null?oe.get(T).__webglFramebuffer:null;k.bindFramebuffer(O.FRAMEBUFFER,ze)}}},this.copyFramebufferToTexture=function(P,Z,ne=0){let ie=Math.pow(2,-ne),ee=Math.floor(Z.image.width*ie),we=Math.floor(Z.image.height*ie);E.setTexture2D(Z,0),O.copyTexSubImage2D(O.TEXTURE_2D,ne,0,0,P.x,P.y,ee,we),k.unbindTexture()},this.copyTextureToTexture=function(P,Z,ne,ie=0){let ee=Z.image.width,we=Z.image.height,Ie=ve.convert(ne.format),Be=ve.convert(ne.type);E.setTexture2D(ne,0),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,ne.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ne.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,ne.unpackAlignment),Z.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,ie,P.x,P.y,ee,we,Ie,Be,Z.image.data):Z.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,ie,P.x,P.y,Z.mipmaps[0].width,Z.mipmaps[0].height,Ie,Z.mipmaps[0].data):O.texSubImage2D(O.TEXTURE_2D,ie,P.x,P.y,Ie,Be,Z.image),ie===0&&ne.generateMipmaps&&O.generateMipmap(O.TEXTURE_2D),k.unbindTexture()},this.copyTextureToTexture3D=function(P,Z,ne,ie,ee=0){if(_.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let we=P.max.x-P.min.x+1,Ie=P.max.y-P.min.y+1,Be=P.max.z-P.min.z+1,ze=ve.convert(ie.format),Ye=ve.convert(ie.type),Ge;if(ie.isData3DTexture)E.setTexture3D(ie,0),Ge=O.TEXTURE_3D;else if(ie.isDataArrayTexture||ie.isCompressedArrayTexture)E.setTexture2DArray(ie,0),Ge=O.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,ie.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ie.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,ie.unpackAlignment);let Ve=O.getParameter(O.UNPACK_ROW_LENGTH),_t=O.getParameter(O.UNPACK_IMAGE_HEIGHT),en=O.getParameter(O.UNPACK_SKIP_PIXELS),Dt=O.getParameter(O.UNPACK_SKIP_ROWS),Vn=O.getParameter(O.UNPACK_SKIP_IMAGES),dt=ne.isCompressedTexture?ne.mipmaps[ee]:ne.image;O.pixelStorei(O.UNPACK_ROW_LENGTH,dt.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,dt.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,P.min.x),O.pixelStorei(O.UNPACK_SKIP_ROWS,P.min.y),O.pixelStorei(O.UNPACK_SKIP_IMAGES,P.min.z),ne.isDataTexture||ne.isData3DTexture?O.texSubImage3D(Ge,ee,Z.x,Z.y,Z.z,we,Ie,Be,ze,Ye,dt.data):ne.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),O.compressedTexSubImage3D(Ge,ee,Z.x,Z.y,Z.z,we,Ie,Be,ze,dt.data)):O.texSubImage3D(Ge,ee,Z.x,Z.y,Z.z,we,Ie,Be,ze,Ye,dt),O.pixelStorei(O.UNPACK_ROW_LENGTH,Ve),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,_t),O.pixelStorei(O.UNPACK_SKIP_PIXELS,en),O.pixelStorei(O.UNPACK_SKIP_ROWS,Dt),O.pixelStorei(O.UNPACK_SKIP_IMAGES,Vn),ee===0&&ie.generateMipmaps&&O.generateMipmap(Ge),k.unbindTexture()},this.initTexture=function(P){P.isCubeTexture?E.setTextureCube(P,0):P.isData3DTexture?E.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?E.setTexture2DArray(P,0):E.setTexture2D(P,0),k.unbindTexture()},this.resetState=function(){A=0,w=0,T=null,k.reset(),Ne.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===zc?"display-p3":"srgb",t.unpackColorSpace=nt.workingColorSpace===Co?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Qe?ji:jf}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===ji?Qe:Et}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}},dc=class extends kr{};dc.prototype.isWebGL1Renderer=!0;var ho=class s{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new de(e),this.density=t}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var ii=class extends tt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}},Js=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Jl,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=_n()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=_n()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=_n()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Xt=new B,ts=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix4(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyNormalMatrix(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.transformDirection(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=On(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=On(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=On(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=On(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array),r=st(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new vt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},zr=class extends Yt{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new de(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ps,br=new B,Ls=new B,Is=new B,Ds=new ue,Sr=new ue,cd=new qe,Oa=new B,wr=new B,Fa=new B,xf=new ue,Fl=new ue,_f=new ue,$s=class extends tt{constructor(e=new zr){if(super(),this.isSprite=!0,this.type="Sprite",Ps===void 0){Ps=new rt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Js(t,5);Ps.setIndex([0,1,2,0,2,3]),Ps.setAttribute("position",new ts(n,3,0,!1)),Ps.setAttribute("uv",new ts(n,2,3,!1))}this.geometry=Ps,this.material=e,this.center=new ue(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ls.setFromMatrixScale(this.matrixWorld),cd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Is.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ls.multiplyScalar(-Is.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;Ba(Oa.set(-.5,-.5,0),Is,a,Ls,i,r),Ba(wr.set(.5,-.5,0),Is,a,Ls,i,r),Ba(Fa.set(.5,.5,0),Is,a,Ls,i,r),xf.set(0,0),Fl.set(1,0),_f.set(1,1);let o=e.ray.intersectTriangle(Oa,wr,Fa,!1,br);if(o===null&&(Ba(wr.set(-.5,.5,0),Is,a,Ls,i,r),Fl.set(0,1),o=e.ray.intersectTriangle(Oa,Fa,wr,!1,br),o===null))return;let l=e.ray.origin.distanceTo(br);l<e.near||l>e.far||t.push({distance:l,point:br.clone(),uv:Zi.getInterpolation(br,Oa,wr,Fa,xf,Fl,_f,new ue),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Ba(s,e,t,n,i,r){Ds.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(Sr.x=r*Ds.x-i*Ds.y,Sr.y=i*Ds.x+r*Ds.y):Sr.copy(Ds),s.copy(e),s.x+=Sr.x,s.y+=Sr.y,s.applyMatrix4(cd)}var vf=new B,yf=new at,Mf=new at,uv=new B,bf=new qe,ka=new B,Bl=new ln,Sf=new qe,kl=new qs,uo=class extends De{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=tu,this.bindMatrix=new qe,this.bindMatrixInverse=new qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new vn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ka),this.boundingBox.expandByPoint(ka)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ln),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ka),this.boundingSphere.expandByPoint(ka)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Bl.copy(this.boundingSphere),Bl.applyMatrix4(i),e.ray.intersectsSphere(Bl)!==!1&&(Sf.copy(i).invert(),kl.copy(e.ray).applyMatrix4(Sf),!(this.boundingBox!==null&&kl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,kl)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new at,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===tu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Bp?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;yf.fromBufferAttribute(i.attributes.skinIndex,e),Mf.fromBufferAttribute(i.attributes.skinWeight,e),vf.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=Mf.getComponent(r);if(a!==0){let o=yf.getComponent(r);bf.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(uv.copy(vf).applyMatrix4(bf),a)}}return t.applyMatrix4(this.bindMatrixInverse)}boneTransform(e,t){return console.warn("THREE.SkinnedMesh: .boneTransform() was renamed to .applyBoneTransform() in r151."),this.applyBoneTransform(e,t)}},Gr=class extends tt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Hr=class extends yt{constructor(e=null,t=1,n=1,i,r,a,o,l,c=Tt,h=Tt,u,f){super(null,a,o,l,c,h,i,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},wf=new qe,fv=new qe,fo=class s{constructor(e=[],t=[]){this.uuid=_n(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new qe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:fv;wf.multiplyMatrices(o,t[r]),wf.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Hr(t,e,e,gn,Qn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Gr),this.bones.push(a),this.boneInverses.push(new qe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let a=t[i];e.bones.push(a.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},ns=class extends vt{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Us=new qe,Tf=new qe,za=[],Af=new vn,dv=new qe,Tr=new De,Ar=new ln,Pt=class extends De{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ns(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,dv)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new vn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Us),Af.copy(e.boundingBox).applyMatrix4(Us),this.boundingBox.union(Af)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ln),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Us),Ar.copy(e.boundingSphere).applyMatrix4(Us),this.boundingSphere.union(Ar)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Tr.geometry=this.geometry,Tr.material=this.material,Tr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ar.copy(this.boundingSphere),Ar.applyMatrix4(n),e.ray.intersectsSphere(Ar)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Us),Tf.multiplyMatrices(n,Us),Tr.matrixWorld=Tf,Tr.raycast(e,za);for(let a=0,o=za.length;a<o;a++){let l=za[a];l.instanceId=r,l.object=this,t.push(l)}za.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ns(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var is=class extends Yt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new de(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ef=new B,Rf=new B,Cf=new qe,zl=new qs,Ga=new ln,js=class extends tt{constructor(e=new rt,t=new is){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Ef.fromBufferAttribute(t,i-1),Rf.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Ef.distanceTo(Rf);e.setAttribute("lineDistance",new He(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ga.copy(n.boundingSphere),Ga.applyMatrix4(i),Ga.radius+=r,e.ray.intersectsSphere(Ga)===!1)return;Cf.copy(i).invert(),zl.copy(e.ray).applyMatrix4(Cf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=new B,h=new B,u=new B,f=new B,d=this.isLineSegments?2:1,g=n.index,m=n.attributes.position;if(g!==null){let p=Math.max(0,a.start),v=Math.min(g.count,a.start+a.count);for(let _=p,b=v-1;_<b;_+=d){let A=g.getX(_),w=g.getX(_+1);if(c.fromBufferAttribute(m,A),h.fromBufferAttribute(m,w),zl.distanceSqToSegment(c,h,f,u)>l)continue;f.applyMatrix4(this.matrixWorld);let I=e.ray.origin.distanceTo(f);I<e.near||I>e.far||t.push({distance:I,point:u.clone().applyMatrix4(this.matrixWorld),index:_,face:null,faceIndex:null,object:this})}}else{let p=Math.max(0,a.start),v=Math.min(m.count,a.start+a.count);for(let _=p,b=v-1;_<b;_+=d){if(c.fromBufferAttribute(m,_),h.fromBufferAttribute(m,_+1),zl.distanceSqToSegment(c,h,f,u)>l)continue;f.applyMatrix4(this.matrixWorld);let w=e.ray.origin.distanceTo(f);w<e.near||w>e.far||t.push({distance:w,point:u.clone().applyMatrix4(this.matrixWorld),index:_,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}},Pf=new B,Lf=new B,si=class extends js{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)Pf.fromBufferAttribute(t,i),Lf.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Pf.distanceTo(Lf);e.setAttribute("lineDistance",new He(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},po=class extends js{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Vr=class extends Yt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new de(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},If=new qe,pc=new qs,Ha=new ln,Va=new B,mo=class extends tt{constructor(e=new rt,t=new Vr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ha.copy(n.boundingSphere),Ha.applyMatrix4(i),Ha.radius+=r,e.ray.intersectsSphere(Ha)===!1)return;If.copy(i).invert(),pc.copy(e.ray).applyMatrix4(If);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=f,x=d;g<x;g++){let m=c.getX(g);Va.fromBufferAttribute(u,m),Df(Va,m,l,i,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let g=f,x=d;g<x;g++)Va.fromBufferAttribute(u,g),Df(Va,g,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Df(s,e,t,n,i,r,a){let o=pc.distanceSqToPoint(s);if(o<t){let l=new B;pc.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,object:a})}}var Kt=class extends yt{constructor(e,t,n,i,r,a,o,l,c){super(e,t,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},yn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),i=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],f=n[i+1]-h,d=(a-h)/f;return(i+d)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=t||(a.isVector2?new ue:new B);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new B,i=[],r=[],a=[],o=new B,l=new qe;for(let d=0;d<=e;d++){let g=d/e;i[d]=this.getTangentAt(g,new B)}r[0]=new B,a[0]=new B;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(Nt(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,g))}a[d].crossVectors(i[d],r[d])}if(t===!0){let d=Math.acos(Nt(r[0].dot(r[e]),-1,1));d/=e,i[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(i[g],d*g)),a[g].crossVectors(i[g],r[g])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Wr=class extends yn{constructor(e=0,t=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t){let n=t||new ue,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},mc=class extends Wr{constructor(e,t,n,i,r,a){super(e,t,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Vc(){let s=0,e=0,t=0,n=0;function i(r,a,o,l){s=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,i(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return s+e*r+t*a+n*o}}}var Wa=new B,Gl=new Vc,Hl=new Vc,Vl=new Vc,gc=class extends yn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new B){let n=t,i=this.points,r=i.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(Wa.subVectors(i[0],i[1]).add(i[0]),c=Wa);let u=i[o%r],f=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Wa.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Wa),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),Gl.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,x,m),Hl.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,x,m),Vl.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(Gl.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Hl.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Vl.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Gl.calc(l),Hl.calc(l),Vl.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new B().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Uf(s,e,t,n,i){let r=(n-e)*.5,a=(i-t)*.5,o=s*s,l=s*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*s+t}function pv(s,e){let t=1-s;return t*t*e}function mv(s,e){return 2*(1-s)*s*e}function gv(s,e){return s*s*e}function Dr(s,e,t,n){return pv(s,e)+mv(s,t)+gv(s,n)}function xv(s,e){let t=1-s;return t*t*t*e}function _v(s,e){let t=1-s;return 3*t*t*s*e}function vv(s,e){return 3*(1-s)*s*s*e}function yv(s,e){return s*s*s*e}function Ur(s,e,t,n,i){return xv(s,e)+_v(s,t)+vv(s,n)+yv(s,i)}var go=class extends yn{constructor(e=new ue,t=new ue,n=new ue,i=new ue){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new ue){let n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ur(e,i.x,r.x,a.x,o.x),Ur(e,i.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xc=class extends yn{constructor(e=new B,t=new B,n=new B,i=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new B){let n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ur(e,i.x,r.x,a.x,o.x),Ur(e,i.y,r.y,a.y,o.y),Ur(e,i.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xo=class extends yn{constructor(e=new ue,t=new ue){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ue){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ue){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},_c=class extends yn{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},_o=class extends yn{constructor(e=new ue,t=new ue,n=new ue){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ue){let n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Dr(e,i.x,r.x,a.x),Dr(e,i.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vc=class extends yn{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Dr(e,i.x,r.x,a.x),Dr(e,i.y,r.y,a.y),Dr(e,i.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vo=class extends yn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ue){let n=t,i=this.points,r=(i.length-1)*e,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Uf(o,l.x,c.x,h.x,u.x),Uf(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new ue().fromArray(i))}return this}},yc=Object.freeze({__proto__:null,ArcCurve:mc,CatmullRomCurve3:gc,CubicBezierCurve:go,CubicBezierCurve3:xc,EllipseCurve:Wr,LineCurve:xo,LineCurve3:_c,QuadraticBezierCurve:_o,QuadraticBezierCurve3:vc,SplineCurve:vo}),Mc=class extends yn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new yc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new yc[i.type]().fromJSON(i))}return this}},yo=class extends Mc{constructor(e){super(),this.type="Path",this.currentPoint=new ue,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new xo(this.currentPoint.clone(),new ue(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let r=new _o(this.currentPoint.clone(),new ue(e,t),new ue(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,a){let o=new go(this.currentPoint.clone(),new ue(e,t),new ue(n,i),new ue(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new vo(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,i,r,a),this}absarc(e,t,n,i,r,a){return this.absellipse(e,t,n,n,i,r,a),this}ellipse(e,t,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,r,a,o,l),this}absellipse(e,t,n,i,r,a,o,l){let c=new Wr(e,t,n,i,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var Xr=class s extends rt{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new B,h=new ue;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=n+u/t*i;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new He(a,3)),this.setAttribute("normal",new He(o,3)),this.setAttribute("uv",new He(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ri=class s extends rt{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],f=[],d=[],g=0,x=[],m=n/2,p=0;v(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new He(u,3)),this.setAttribute("normal",new He(f,3)),this.setAttribute("uv",new He(d,2));function v(){let b=new B,A=new B,w=0,T=(t-e)/n;for(let I=0;I<=r;I++){let y=[],M=I/r,D=M*(t-e)+e;for(let F=0;F<=i;F++){let V=F/i,R=V*l+o,L=Math.sin(R),C=Math.cos(R);A.x=D*L,A.y=-M*n+m,A.z=D*C,u.push(A.x,A.y,A.z),b.set(L,T,C).normalize(),f.push(b.x,b.y,b.z),d.push(V,1-M),y.push(g++)}x.push(y)}for(let I=0;I<i;I++)for(let y=0;y<r;y++){let M=x[y][I],D=x[y+1][I],F=x[y+1][I+1],V=x[y][I+1];h.push(M,D,V),h.push(D,F,V),w+=6}c.addGroup(p,w,0),p+=w}function _(b){let A=g,w=new ue,T=new B,I=0,y=b===!0?e:t,M=b===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,m*M,0),f.push(0,M,0),d.push(.5,.5),g++;let D=g;for(let F=0;F<=i;F++){let R=F/i*l+o,L=Math.cos(R),C=Math.sin(R);T.x=y*C,T.y=m*M,T.z=y*L,u.push(T.x,T.y,T.z),f.push(0,M,0),w.x=L*.5+.5,w.y=C*.5*M+.5,d.push(w.x,w.y),g++}for(let F=0;F<i;F++){let V=A+F,R=D+F;b===!0?h.push(R,R+1,V):h.push(R+1,R,V),I+=3}c.addGroup(p,I,b===!0?1:2),p+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var bc=class s extends rt{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new He(r,3)),this.setAttribute("normal",new He(r.slice(),3)),this.setAttribute("uv",new He(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let _=new B,b=new B,A=new B;for(let w=0;w<t.length;w+=3)d(t[w+0],_),d(t[w+1],b),d(t[w+2],A),l(_,b,A,v)}function l(v,_,b,A){let w=A+1,T=[];for(let I=0;I<=w;I++){T[I]=[];let y=v.clone().lerp(b,I/w),M=_.clone().lerp(b,I/w),D=w-I;for(let F=0;F<=D;F++)F===0&&I===w?T[I][F]=y:T[I][F]=y.clone().lerp(M,F/D)}for(let I=0;I<w;I++)for(let y=0;y<2*(w-I)-1;y++){let M=Math.floor(y/2);y%2===0?(f(T[I][M+1]),f(T[I+1][M]),f(T[I][M])):(f(T[I][M+1]),f(T[I+1][M+1]),f(T[I+1][M]))}}function c(v){let _=new B;for(let b=0;b<r.length;b+=3)_.x=r[b+0],_.y=r[b+1],_.z=r[b+2],_.normalize().multiplyScalar(v),r[b+0]=_.x,r[b+1]=_.y,r[b+2]=_.z}function h(){let v=new B;for(let _=0;_<r.length;_+=3){v.x=r[_+0],v.y=r[_+1],v.z=r[_+2];let b=m(v)/2/Math.PI+.5,A=p(v)/Math.PI+.5;a.push(b,1-A)}g(),u()}function u(){for(let v=0;v<a.length;v+=6){let _=a[v+0],b=a[v+2],A=a[v+4],w=Math.max(_,b,A),T=Math.min(_,b,A);w>.9&&T<.1&&(_<.2&&(a[v+0]+=1),b<.2&&(a[v+2]+=1),A<.2&&(a[v+4]+=1))}}function f(v){r.push(v.x,v.y,v.z)}function d(v,_){let b=v*3;_.x=e[b+0],_.y=e[b+1],_.z=e[b+2]}function g(){let v=new B,_=new B,b=new B,A=new B,w=new ue,T=new ue,I=new ue;for(let y=0,M=0;y<r.length;y+=9,M+=6){v.set(r[y+0],r[y+1],r[y+2]),_.set(r[y+3],r[y+4],r[y+5]),b.set(r[y+6],r[y+7],r[y+8]),w.set(a[M+0],a[M+1]),T.set(a[M+2],a[M+3]),I.set(a[M+4],a[M+5]),A.copy(v).add(_).add(b).divideScalar(3);let D=m(A);x(w,M+0,v,D),x(T,M+2,_,D),x(I,M+4,b,D)}}function x(v,_,b,A){A<0&&v.x===1&&(a[_]=v.x-1),b.x===0&&b.z===0&&(a[_]=A/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.vertices,e.indices,e.radius,e.details)}};var Ci=class extends yo{constructor(e){super(e),this.uuid=_n(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new yo().fromJSON(i))}return this}},Mv={triangulate:function(s,e,t=2){let n=e&&e.length,i=n?e[0]*t:s.length,r=hd(s,0,i,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,f,d;if(n&&(r=Av(s,e,r,t)),s.length>80*t){o=c=s[0],l=h=s[1];for(let g=t;g<i;g+=t)u=s[g],f=s[g+1],u<o&&(o=u),f<l&&(l=f),u>c&&(c=u),f>h&&(h=f);d=Math.max(c-o,h-l),d=d!==0?32767/d:0}return qr(r,a,t,o,l,d,0),a}};function hd(s,e,t,n,i){let r,a;if(i===Fv(s,e,t,n)>0)for(r=e;r<t;r+=n)a=Nf(r,s[r],s[r+1],a);else for(r=t-n;r>=e;r-=n)a=Nf(r,s[r],s[r+1],a);return a&&Io(a,a.next)&&(Kr(a),a=a.next),a}function ss(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(Io(t,t.next)||mt(t.prev,t,t.next)===0)){if(Kr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function qr(s,e,t,n,i,r,a){if(!s)return;!a&&r&&Lv(s,n,i,r);let o=s,l,c;for(;s.prev!==s.next;){if(l=s.prev,c=s.next,r?Sv(s,n,i,r):bv(s)){e.push(l.i/t|0),e.push(s.i/t|0),e.push(c.i/t|0),Kr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=wv(ss(s),e,t),qr(s,e,t,n,i,r,2)):a===2&&Tv(s,e,t,n,i,r):qr(ss(s),e,t,n,i,r,1);break}}}function bv(s){let e=s.prev,t=s,n=s.next;if(mt(e,t,n)>=0)return!1;let i=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=i<r?i<a?i:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,f=i>r?i>a?i:a:r>a?r:a,d=o>l?o>c?o:c:l>c?l:c,g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=d&&Fs(i,o,r,l,a,c,g.x,g.y)&&mt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Sv(s,e,t,n){let i=s.prev,r=s,a=s.next;if(mt(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,f=a.y,d=o<l?o<c?o:c:l<c?l:c,g=h<u?h<f?h:f:u<f?u:f,x=o>l?o>c?o:c:l>c?l:c,m=h>u?h>f?h:f:u>f?u:f,p=Sc(d,g,e,t,n),v=Sc(x,m,e,t,n),_=s.prevZ,b=s.nextZ;for(;_&&_.z>=p&&b&&b.z<=v;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=m&&_!==i&&_!==a&&Fs(o,h,l,u,c,f,_.x,_.y)&&mt(_.prev,_,_.next)>=0||(_=_.prevZ,b.x>=d&&b.x<=x&&b.y>=g&&b.y<=m&&b!==i&&b!==a&&Fs(o,h,l,u,c,f,b.x,b.y)&&mt(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;_&&_.z>=p;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=m&&_!==i&&_!==a&&Fs(o,h,l,u,c,f,_.x,_.y)&&mt(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;b&&b.z<=v;){if(b.x>=d&&b.x<=x&&b.y>=g&&b.y<=m&&b!==i&&b!==a&&Fs(o,h,l,u,c,f,b.x,b.y)&&mt(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function wv(s,e,t){let n=s;do{let i=n.prev,r=n.next.next;!Io(i,r)&&ud(i,n,n.next,r)&&Yr(i,r)&&Yr(r,i)&&(e.push(i.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),Kr(n),Kr(n.next),n=s=r),n=n.next}while(n!==s);return ss(n)}function Tv(s,e,t,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Uv(a,o)){let l=fd(a,o);a=ss(a,a.next),l=ss(l,l.next),qr(a,e,t,n,i,r,0),qr(l,e,t,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function Av(s,e,t,n){let i=[],r,a,o,l,c;for(r=0,a=e.length;r<a;r++)o=e[r]*n,l=r<a-1?e[r+1]*n:s.length,c=hd(s,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(Dv(c));for(i.sort(Ev),r=0;r<i.length;r++)t=Rv(i[r],t);return t}function Ev(s,e){return s.x-e.x}function Rv(s,e){let t=Cv(s,e);if(!t)return e;let n=fd(t,s);return ss(n,n.next),ss(t,t.next)}function Cv(s,e){let t=e,n=-1/0,i,r=s.x,a=s.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){let f=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(f<=r&&f>n&&(n=f,i=t.x<t.next.x?t:t.next,f===r))return i}t=t.next}while(t!==e);if(!i)return null;let o=i,l=i.x,c=i.y,h=1/0,u;t=i;do r>=t.x&&t.x>=l&&r!==t.x&&Fs(a<c?r:n,a,l,c,a<c?n:r,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(r-t.x),Yr(t,s)&&(u<h||u===h&&(t.x>i.x||t.x===i.x&&Pv(i,t)))&&(i=t,h=u)),t=t.next;while(t!==o);return i}function Pv(s,e){return mt(s.prev,s,e.prev)<0&&mt(e.next,s,s.next)<0}function Lv(s,e,t,n){let i=s;do i.z===0&&(i.z=Sc(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Iv(i)}function Iv(s){let e,t,n,i,r,a,o,l,c=1;do{for(t=s,s=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(i=t,t=t.nextZ,o--):(i=n,n=n.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;t=n}r.nextZ=null,c*=2}while(a>1);return s}function Sc(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Dv(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function Fs(s,e,t,n,i,r,a,o){return(i-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(i-a)*(n-o)}function Uv(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!Nv(s,e)&&(Yr(s,e)&&Yr(e,s)&&Ov(s,e)&&(mt(s.prev,s,e.prev)||mt(s,e.prev,e))||Io(s,e)&&mt(s.prev,s,s.next)>0&&mt(e.prev,e,e.next)>0)}function mt(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Io(s,e){return s.x===e.x&&s.y===e.y}function ud(s,e,t,n){let i=qa(mt(s,e,t)),r=qa(mt(s,e,n)),a=qa(mt(t,n,s)),o=qa(mt(t,n,e));return!!(i!==r&&a!==o||i===0&&Xa(s,t,e)||r===0&&Xa(s,n,e)||a===0&&Xa(t,s,n)||o===0&&Xa(t,e,n))}function Xa(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function qa(s){return s>0?1:s<0?-1:0}function Nv(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&ud(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Yr(s,e){return mt(s.prev,s,s.next)<0?mt(s,e,s.next)>=0&&mt(s,s.prev,e)>=0:mt(s,e,s.prev)<0||mt(s,s.next,e)<0}function Ov(s,e){let t=s,n=!1,i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function fd(s,e){let t=new wc(s.i,s.x,s.y),n=new wc(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Nf(s,e,t,n){let i=new wc(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Kr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function wc(s,e,t){this.i=s,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Fv(s,e,t,n){let i=0;for(let r=e,a=t-n;r<t;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var Ti=class s{static area(e){let t=e.length,n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let n=[],i=[],r=[];Of(e),Ff(n,e);let a=e.length;t.forEach(Of);for(let l=0;l<t.length;l++)i.push(a),a+=t[l].length,Ff(n,t[l]);let o=Mv.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Of(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function Ff(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Mo=class s extends rt{constructor(e=new Ci([new ue(.5,.5),new ue(-.5,.5),new ue(-.5,-.5),new ue(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,i=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new He(i,3)),this.setAttribute("uv",new He(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:d-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,p=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:Bv,_,b=!1,A,w,T,I;p&&(_=p.getSpacedPoints(h),b=!0,f=!1,A=p.computeFrenetFrames(h,!1),w=new B,T=new B,I=new B),f||(m=0,d=0,g=0,x=0);let y=o.extractPoints(c),M=y.shape,D=y.holes;if(!Ti.isClockWise(M)){M=M.reverse();for(let O=0,fe=D.length;O<fe;O++){let se=D[O];Ti.isClockWise(se)&&(D[O]=se.reverse())}}let V=Ti.triangulateShape(M,D),R=M;for(let O=0,fe=D.length;O<fe;O++){let se=D[O];M=M.concat(se)}function L(O,fe,se){return fe||console.error("THREE.ExtrudeGeometry: vec does not exist"),O.clone().addScaledVector(fe,se)}let C=M.length,N=V.length;function U(O,fe,se){let q,k,re,oe=O.x-fe.x,E=O.y-fe.y,S=se.x-O.x,X=se.y-O.y,$=oe*oe+E*E,Q=oe*X-E*S;if(Math.abs(Q)>Number.EPSILON){let j=Math.sqrt($),le=Math.sqrt(S*S+X*X),he=fe.x-E/j,xe=fe.y+oe/j,Re=se.x-X/le,Ue=se.y+S/le,ae=((Re-he)*X-(Ue-xe)*S)/(oe*X-E*S);q=he+oe*ae-O.x,k=xe+E*ae-O.y;let Te=q*q+k*k;if(Te<=2)return new ue(q,k);re=Math.sqrt(Te/2)}else{let j=!1;oe>Number.EPSILON?S>Number.EPSILON&&(j=!0):oe<-Number.EPSILON?S<-Number.EPSILON&&(j=!0):Math.sign(E)===Math.sign(X)&&(j=!0),j?(q=-E,k=oe,re=Math.sqrt($)):(q=oe,k=E,re=Math.sqrt($/2))}return new ue(q/re,k/re)}let H=[];for(let O=0,fe=R.length,se=fe-1,q=O+1;O<fe;O++,se++,q++)se===fe&&(se=0),q===fe&&(q=0),H[O]=U(R[O],R[se],R[q]);let G=[],K,te=H.concat();for(let O=0,fe=D.length;O<fe;O++){let se=D[O];K=[];for(let q=0,k=se.length,re=k-1,oe=q+1;q<k;q++,re++,oe++)re===k&&(re=0),oe===k&&(oe=0),K[q]=U(se[q],se[re],se[oe]);G.push(K),te=te.concat(K)}for(let O=0;O<m;O++){let fe=O/m,se=d*Math.cos(fe*Math.PI/2),q=g*Math.sin(fe*Math.PI/2)+x;for(let k=0,re=R.length;k<re;k++){let oe=L(R[k],H[k],q);ge(oe.x,oe.y,-se)}for(let k=0,re=D.length;k<re;k++){let oe=D[k];K=G[k];for(let E=0,S=oe.length;E<S;E++){let X=L(oe[E],K[E],q);ge(X.x,X.y,-se)}}}let Y=g+x;for(let O=0;O<C;O++){let fe=f?L(M[O],te[O],Y):M[O];b?(T.copy(A.normals[0]).multiplyScalar(fe.x),w.copy(A.binormals[0]).multiplyScalar(fe.y),I.copy(_[0]).add(T).add(w),ge(I.x,I.y,I.z)):ge(fe.x,fe.y,0)}for(let O=1;O<=h;O++)for(let fe=0;fe<C;fe++){let se=f?L(M[fe],te[fe],Y):M[fe];b?(T.copy(A.normals[O]).multiplyScalar(se.x),w.copy(A.binormals[O]).multiplyScalar(se.y),I.copy(_[O]).add(T).add(w),ge(I.x,I.y,I.z)):ge(se.x,se.y,u/h*O)}for(let O=m-1;O>=0;O--){let fe=O/m,se=d*Math.cos(fe*Math.PI/2),q=g*Math.sin(fe*Math.PI/2)+x;for(let k=0,re=R.length;k<re;k++){let oe=L(R[k],H[k],q);ge(oe.x,oe.y,u+se)}for(let k=0,re=D.length;k<re;k++){let oe=D[k];K=G[k];for(let E=0,S=oe.length;E<S;E++){let X=L(oe[E],K[E],q);b?ge(X.x,X.y+_[h-1].y,_[h-1].x+se):ge(X.x,X.y,u+se)}}}J(),ce();function J(){let O=i.length/3;if(f){let fe=0,se=C*fe;for(let q=0;q<N;q++){let k=V[q];Ee(k[2]+se,k[1]+se,k[0]+se)}fe=h+m*2,se=C*fe;for(let q=0;q<N;q++){let k=V[q];Ee(k[0]+se,k[1]+se,k[2]+se)}}else{for(let fe=0;fe<N;fe++){let se=V[fe];Ee(se[2],se[1],se[0])}for(let fe=0;fe<N;fe++){let se=V[fe];Ee(se[0]+C*h,se[1]+C*h,se[2]+C*h)}}n.addGroup(O,i.length/3-O,0)}function ce(){let O=i.length/3,fe=0;Se(R,fe),fe+=R.length;for(let se=0,q=D.length;se<q;se++){let k=D[se];Se(k,fe),fe+=k.length}n.addGroup(O,i.length/3-O,1)}function Se(O,fe){let se=O.length;for(;--se>=0;){let q=se,k=se-1;k<0&&(k=O.length-1);for(let re=0,oe=h+m*2;re<oe;re++){let E=C*re,S=C*(re+1),X=fe+q+E,$=fe+k+E,Q=fe+k+S,j=fe+q+S;Ce(X,$,Q,j)}}}function ge(O,fe,se){l.push(O),l.push(fe),l.push(se)}function Ee(O,fe,se){be(O),be(fe),be(se);let q=i.length/3,k=v.generateTopUV(n,i,q-3,q-2,q-1);Le(k[0]),Le(k[1]),Le(k[2])}function Ce(O,fe,se,q){be(O),be(fe),be(q),be(fe),be(se),be(q);let k=i.length/3,re=v.generateSideWallUV(n,i,k-6,k-3,k-2,k-1);Le(re[0]),Le(re[1]),Le(re[3]),Le(re[1]),Le(re[2]),Le(re[3])}function be(O){i.push(l[O*3+0]),i.push(l[O*3+1]),i.push(l[O*3+2])}function Le(O){r.push(O.x),r.push(O.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return kv(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new yc[i.type]().fromJSON(i)),new s(n,e.options)}},Bv={generateTopUV:function(s,e,t,n,i){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[i*3],h=e[i*3+1];return[new ue(r,a),new ue(o,l),new ue(c,h)]},generateSideWallUV:function(s,e,t,n,i,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],f=e[i*3],d=e[i*3+1],g=e[i*3+2],x=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new ue(a,1-l),new ue(c,1-u),new ue(f,1-g),new ue(x,1-p)]:[new ue(o,1-l),new ue(h,1-u),new ue(d,1-g),new ue(m,1-p)]}};function kv(s,e,t){if(t.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Qs=class s extends bc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}};var ai=class s extends rt{constructor(e=.5,t=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);let o=[],l=[],c=[],h=[],u=e,f=(t-e)/i,d=new B,g=new ue;for(let x=0;x<=i;x++){for(let m=0;m<=n;m++){let p=r+m/n*a;d.x=u*Math.cos(p),d.y=u*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/t+1)/2,g.y=(d.y/t+1)/2,h.push(g.x,g.y)}u+=f}for(let x=0;x<i;x++){let m=x*(n+1);for(let p=0;p<n;p++){let v=p+m,_=v,b=v+n+1,A=v+n+2,w=v+1;o.push(_,b,w),o.push(b,A,w)}}this.setIndex(o),this.setAttribute("position",new He(l,3)),this.setAttribute("normal",new He(c,3)),this.setAttribute("uv",new He(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},bo=class s extends rt{constructor(e=new Ci([new ue(0,.5),new ue(-.5,-.5),new ue(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new He(i,3)),this.setAttribute("normal",new He(r,3)),this.setAttribute("uv",new He(a,2));function c(h){let u=i.length/3,f=h.extractPoints(t),d=f.shape,g=f.holes;Ti.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,p=g.length;m<p;m++){let v=g[m];Ti.isClockWise(v)===!0&&(g[m]=v.reverse())}let x=Ti.triangulateShape(d,g);for(let m=0,p=g.length;m<p;m++){let v=g[m];d=d.concat(v)}for(let m=0,p=d.length;m<p;m++){let v=d[m];i.push(v.x,v.y,0),r.push(0,0,1),a.push(v.x,v.y)}for(let m=0,p=x.length;m<p;m++){let v=x[m],_=v[0]+u,b=v[1]+u,A=v[2]+u;n.push(_,b,A),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return zv(t,e)}static fromJSON(e,t){let n=[];for(let i=0,r=e.shapes.length;i<r;i++){let a=t[e.shapes[i]];n.push(a)}return new s(n,e.curveSegments)}};function zv(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){let i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}var ut=class extends Yt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new de(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new de(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=kc,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Mn=class extends ut{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ue(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Nt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new de(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new de(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new de(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Pi=class extends Yt{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new de(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new de(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=kc,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Oc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Ya(s,e,t){return!s||!t&&s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function Gv(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Hv(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Bf(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)i[a++]=s[o+l]}return i}function dd(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push.apply(t,a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=s[i++];while(r!==void 0)}var Li=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=t[++n],e<i)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let a=0;a!==i;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Tc=class extends Li{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Eu,endingEnd:Eu}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,a=e+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ru:r=e,o=2*t-n;break;case Cu:r=i.length-2,o=t+i[r]-i[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ru:a=e,l=2*n-t;break;case Cu:a=1,l=n+i[1]-i[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(n-t)/(i-t),x=g*g,m=x*g,p=-f*m+2*f*x-f*g,v=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*g+1,_=(-1-d)*m+(1.5+d)*x+.5*g,b=d*m-d*x;for(let A=0;A!==o;++A)r[A]=p*a[h+A]+v*a[c+A]+_*a[l+A]+b*a[u+A];return r}},Ac=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(i-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Ec=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},bn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ya(t,this.TimeBufferType),this.values=Ya(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ya(e.times,Array),values:Ya(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ec(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Tc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ws:t=this.InterpolantFactoryMethodDiscrete;break;case es:t=this.InterpolantFactoryMethodLinear;break;case pl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ws;case this.InterpolantFactoryMethodLinear:return es;case this.InterpolantFactoryMethodSmooth:return pl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(i!==void 0&&Gv(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===pl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(i)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let g=0;g!==n;++g){let x=t[u+g];if(x!==t[f+g]||x!==t[d+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};bn.prototype.TimeBufferType=Float32Array;bn.prototype.ValueBufferType=Float32Array;bn.prototype.DefaultInterpolation=es;var Ii=class extends bn{};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=Ws;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var So=class extends bn{};So.prototype.ValueTypeName="color";var oi=class extends bn{};oi.prototype.ValueTypeName="number";var Rc=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t),c=e*o;for(let h=c+o;c!==h;c+=4)In.slerpFlat(r,0,a,c-o,a,c,l);return r}},Bn=class extends bn{InterpolantFactoryMethodLinear(e){return new Rc(this.times,this.values,this.getValueSize(),e)}};Bn.prototype.ValueTypeName="quaternion";Bn.prototype.DefaultInterpolation=es;Bn.prototype.InterpolantFactoryMethodSmooth=void 0;var Di=class extends bn{};Di.prototype.ValueTypeName="string";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=Ws;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var li=class extends bn{};li.prototype.ValueTypeName="vector";var wo=class{constructor(e,t=-1,n,i=Yp){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=_n(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Wv(n[a]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(bn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=Hv(l);l=Bf(l,1,h),c=Bf(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new oi(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=i[u];f||(i[u]=f=[]),f.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,f,d,g,x){if(d.length!==0){let m=[],p=[];dd(d,m,p,g),m.length!==0&&x.push(new u(f,m,p))}},i=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let f=c[u].keys;if(!(!f||f.length===0))if(f[0].morphTargets){let d={},g;for(g=0;g<f.length;g++)if(f[g].morphTargets)for(let x=0;x<f[g].morphTargets.length;x++)d[f[g].morphTargets[x]]=-1;for(let x in d){let m=[],p=[];for(let v=0;v!==f[g].morphTargets.length;++v){let _=f[g];m.push(_.time),p.push(_.morphTarget===x?1:0)}i.push(new oi(".morphTargetInfluence["+x+"]",m,p))}l=d.length*a}else{let d=".bones["+t[u].name+"]";n(li,d+".position",f,"pos",i),n(Bn,d+".quaternion",f,"rot",i),n(li,d+".scale",f,"scl",i)}}return i.length===0?null:new this(r,l,i,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Vv(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return oi;case"vector":case"vector2":case"vector3":case"vector4":return li;case"color":return So;case"quaternion":return Bn;case"bool":case"boolean":return Ii;case"string":return Di}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function Wv(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Vv(s.type);if(s.times===void 0){let t=[],n=[];dd(s.keys,t,n,"value"),s.times=t,s.values=n}return e.parse!==void 0?e.parse(s):new e(s.name,s.times,s.values,s.interpolation)}var Mi={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(this.files[s]=e)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}},Cc=class{constructor(e,t,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],g=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null}}},Xv=new Cc,ci=class{constructor(e){this.manager=e!==void 0?e:Xv,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};ci.DEFAULT_MATERIAL_NAME="__DEFAULT";var Jn={},Pc=class extends Error{constructor(e,t){super(e),this.response=t}},Zr=class extends ci{constructor(e){super(e)}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Mi.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Jn[e]!==void 0){Jn[e].push({onLoad:t,onProgress:n,onError:i});return}Jn[e]=[],Jn[e].push({onLoad:t,onProgress:n,onError:i});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||c.body===void 0||c.body.getReader===void 0)return c;let h=Jn[e],u=c.body.getReader(),f=c.headers.get("Content-Length")||c.headers.get("X-File-Size"),d=f?parseInt(f):0,g=d!==0,x=0,m=new ReadableStream({start(p){v();function v(){u.read().then(({done:_,value:b})=>{if(_)p.close();else{x+=b.byteLength;let A=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:d});for(let w=0,T=h.length;w<T;w++){let I=h[w];I.onProgress&&I.onProgress(A)}p.enqueue(b),v()}})}}});return new Response(m)}else throw new Pc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o===void 0)return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new Fe(f);return c.arrayBuffer().then(g=>d.decode(g))}}}).then(c=>{Mi.add(e,c);let h=Jn[e];delete Jn[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=Jn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Jn[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Lc=class extends ci{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Mi.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;let o=Fr("img");function l(){h(),Mi.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}};var To=class extends ci{constructor(e){super(e)}load(e,t,n,i){let r=new yt,a=new Lc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},kn=class extends tt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new de(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},er=class extends kn{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(tt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new de(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Wl=new qe,kf=new B,zf=new B,Jr=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ue(512,512),this.map=null,this.mapPass=null,this.matrix=new qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Br,this._frameExtents=new ue(1,1),this._viewportCount=1,this._viewports=[new at(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;kf.setFromMatrixPosition(e.matrixWorld),t.position.copy(kf),zf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(zf),t.updateMatrixWorld(),Wl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Wl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Wl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ic=class extends Jr{constructor(){super(new At(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Xs*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},tr=class extends kn{constructor(e,t,n=0,i=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(tt.DEFAULT_UP),this.updateMatrix(),this.target=new tt,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Ic}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Gf=new qe,Er=new B,Xl=new B,Dc=class extends Jr{constructor(){super(new At(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ue(4,2),this._viewportCount=6,this._viewports=[new at(2,1,1,1),new at(0,1,1,1),new at(3,1,1,1),new at(1,1,1,1),new at(3,0,1,1),new at(1,0,1,1)],this._cubeDirections=[new B(1,0,0),new B(-1,0,0),new B(0,0,1),new B(0,0,-1),new B(0,1,0),new B(0,-1,0)],this._cubeUps=[new B(0,1,0),new B(0,1,0),new B(0,1,0),new B(0,1,0),new B(0,0,1),new B(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Er.setFromMatrixPosition(e.matrixWorld),n.position.copy(Er),Xl.copy(n.position),Xl.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Xl),n.updateMatrixWorld(),i.makeTranslation(-Er.x,-Er.y,-Er.z),Gf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Gf)}},nr=class extends kn{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Dc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Uc=class extends Jr{constructor(){super(new Ri(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},hi=class extends kn{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(tt.DEFAULT_UP),this.updateMatrix(),this.target=new tt,this.shadow=new Uc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Ui=class{static decodeText(e){if(typeof Fe!="undefined")return new Fe().decode(e);let t="";for(let n=0,i=e.length;n<i;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch(n){return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Ao=class extends ci{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap=="undefined"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch=="undefined"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Mi.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{i&&i(c)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Mi.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),Mi.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Mi.add(e,l),r.manager.itemStart(e)}};var Wc="\\[\\]\\.:\\/",qv=new RegExp("["+Wc+"]","g"),Xc="[^"+Wc+"]",Yv="[^"+Wc.replace("\\.","")+"]",Kv=/((?:WC+[\/:])*)/.source.replace("WC",Xc),Zv=/(WCOD+)?/.source.replace("WCOD",Yv),Jv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xc),$v=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xc),jv=new RegExp("^"+Kv+Zv+Jv+$v+"$"),Qv=["material","materials","bones","map"],Nc=class{constructor(e,t,n){let i=n||ht.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ht=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(qv,"")}static parseTrackName(e){let t=jv.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Qv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[i];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ht.Composite=Nc;ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ht.prototype.GetterByBindingType=[ht.prototype._getValue_direct,ht.prototype._getValue_array,ht.prototype._getValue_arrayElement,ht.prototype._getValue_toArray];ht.prototype.SetterByBindingTypeAndVersioning=[[ht.prototype._setValue_direct,ht.prototype._setValue_direct_setNeedsUpdate,ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_array,ht.prototype._setValue_array_setNeedsUpdate,ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_arrayElement,ht.prototype._setValue_arrayElement_setNeedsUpdate,ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_fromArray,ht.prototype._setValue_fromArray_setNeedsUpdate,ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var yM=new Float32Array(1);typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"160"}}));typeof window!="undefined"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="160");function pd(s){let e={zenith:{value:new de},horizon:{value:new de},sun:{value:new ue},moon:{value:new ue},cloud:{value:0},daylight:{value:0},darkness:{value:0},mist:{value:0},aspect:{value:1},time:{value:0}},t=new cn({uniforms:e,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 coord;
      void main() {coord=uv; gl_Position=vec4(position.xy, .9999, 1.);}`,fragmentShader:`varying vec2 coord;
      uniform vec3 zenith,horizon;
      uniform vec2 sun,moon;
      uniform float cloud,daylight,darkness,mist,aspect,time;
      float hash(vec2 p) {return fract(sin(dot(p,vec2(127.1,311.7)))*4375.5453);}
      float noise(vec2 p) {
        vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main() {
        vec2 p=vec2(coord.x,1.-coord.y), ratio=vec2(aspect,1.);
        vec3 col=mix(zenith,horizon,smoothstep(0.,.54,p.y));
        float sd=length((p-sun)*ratio), md=length((p-moon)*ratio);
        col+=vec3(1.,.65,.26)*daylight*(1.-mist)*(.30*exp(-13.*sd)+1.-smoothstep(.043,.045,sd));
        col+=vec3(.72,.83,.95)*darkness*(1.-smoothstep(.023,.025,md));
        vec2 grid=p*ratio*190.;
        float star=step(.995,hash(floor(grid)))*(1.-smoothstep(.08,.23,length(fract(grid)-.5)));
        col+=vec3(star*darkness*(1.-cloud));
        vec2 q=p*vec2(8.*aspect,22.)+vec2(time*.023,0.);
        float bank=smoothstep(.39,.75,.65*noise(q)+.35*noise(q*2.1));
        col=mix(col,mix(horizon,vec3(.68),.35)*(1.-darkness*.7),bank*cloud*.8);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`}),n=new De(new Mt(2,2),t);return n.frustumCulled=!1,n.renderOrder=-100,s.add(n),(i,r,a,o,l,c)=>{e.zenith.value.copy(i),e.horizon.value.copy(r);let h=1-wt.smoothstep(a,.45,1.5);e.sun.value.set(.48-.34*Math.cos(a)+.58*h,.34-.29*Math.sin(a)),e.moon.value.set(.48+.34*Math.cos(a),.34+.29*Math.sin(a)),e.daylight.value=wt.smoothstep(Math.sin(a),-.18,.02),e.darkness.value=o,e.cloud.value=l.cloud,e.mist.value=l.mist,e.aspect.value=c,e.time.value=l.elapsed}}function md({scene:s,camera:e,ambient:t,sun:n,roadMaterial:i,vehicles:r,rand:a}){let{updateVehicleLights:o,updateBeams:l,beamPaint:c,haloPaint:h}=r,u=new ho(16106140,.0095);s.fog=u;let f=pd(s),d=[[0,1056824,3426660,12441083,.58,.18],[5,1584199,5464192,11978997,.72,.25],[6.5,8426670,16763034,16766636,1.65,1.45],[9,5675978,12837868,16773069,2.15,2.05],[15.5,6397377,14411230,16772025,2.2,2.1],[17.5,5799569,16301706,16768688,2.2,2.15],[19,4740988,14916232,16756102,1.32,1.1],[20.5,1518153,5464444,13228543,.68,.23],[24,1056824,3426660,12441083,.58,.18]].map(([F,V,R,L,C,N])=>({h:F,top:new de(V),horizon:new de(R),light:new de(L),fill:C,direct:N})),g=new de,x=new de,m=new de,p=new de(7571860),v=new de(14544895),_=i.color.clone(),b=new de(2569286),A=490,w=new Float32Array(A*6),T=Array.from({length:A},()=>[a()*26,a()*14,a()*48]),I=new rt;I.setAttribute("position",new vt(w,3).setUsage(Po));let y=new si(I,new is({color:12966376,transparent:!0,depthWrite:!1}));y.frustumCulled=!1,s.add(y);let M=new De(new Mt(11.36,132).rotateX(-Math.PI/2).translate(0,.006,-60),new cn({transparent:!0,depthWrite:!1,blending:ti,uniforms:{travel:{value:0},tunnel:{value:0},neon:{value:0},rain:{value:0}},vertexShader:`varying vec2 road;
        void main(){road=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 road;
        uniform float travel,tunnel,neon,rain;
        void main(){
          float z=travel-road.y;
          float grain=.5+.25*sin(road.x*11.+z*43.+sin(z*13.))+.25*sin(road.x*5.-z*21.+sin(road.x*6.+z*27.));
          float x=abs(road.x);
          float edge=smoothstep(2.1,5.8,x);
          float pool=.5+.5*cos(.392699*z);
          vec3 neonLight=road.x>0.?vec3(1.,.12,.52):vec3(.04,.78,1.);
          vec3 color=neonLight*edge*neon*(.18+.42*pool);
          color+=vec3(.64,.84,1.)*tunnel*exp(-abs(x-3.35))*(.08+.16*pool);
          color+=rain*(vec3(.10,.15,.21)*(.35+pool)*(.4+.6*edge)+vec3(.65,.32,.07)*edge*pool*pool);
          gl_FragColor=vec4(color,(.38+.5*grain)*smoothstep(-70.,-14.,road.y));
        }`}));s.add(M);function D(F,V){let R=F.minutes/60,L=d.findIndex(oe=>oe.h>R)-1,C=d[L],N=d[L+1],U=(R-C.h)/(N.h-C.h),H=Math.sin((R-6)*Math.PI/12),G=1-wt.smoothstep(H,-.48,.18),K=F.cloud*.62+F.mist*.29;m.setRGB(.34,.4,.44).multiplyScalar(1-G*.83),g.lerpColors(C.top,N.top,U).lerp(m,K),x.lerpColors(C.horizon,N.horizon,U).lerp(m,K);let te=F.mode==="auto"?Math.min(F.mist*.02,.011):F.mist*.02;u.color.copy(x),u.density=.0085+te+F.rain*.005,t.intensity=wt.lerp(C.fill,N.fill,U)*(1-F.cloud*.12),t.color.setRGB(1-G*.42,.96-G*.23,.9+G*.1),n.color.lerpColors(C.light,N.light,U),n.intensity=wt.lerp(C.direct,N.direct,U)*(1-F.cloud*.64),n.position.set(-Math.cos((R-6)*Math.PI/12)*48,12+Math.max(H,0)*45,-40);let Y=F.tunnel,J=F.rain*(1-Y),{section:ce,inside:Se,remaining:ge}=F.road,Ee=wt.smoothstep(Math.min(Se,ge),0,54),Ce=ce.id==="neon"?Ee:0,be=ce.id==="storm"?Ee*J:0;M.visible=Y+J+Ce>0;let Le=M.material.uniforms;Le.travel.value=V.distance%4096,Le.tunnel.value=Y,Le.neon.value=Ce,Le.rain.value=J,t.intensity+=.52*Ce+.32*be,u.density+=.002*be,Y>0&&(t.intensity=wt.lerp(t.intensity,1.26,Y),t.color.lerp(v,Y),n.intensity=wt.lerp(n.intensity,.38,Y),u.color.lerp(p,Y),u.density=wt.lerp(u.density,.007,Y)),i.color.copy(_).lerp(b,J*.8),i.roughness=.76-.51*J,f(g,x,(R-6)*Math.PI/12,G,F,e.aspect);let O=wt.smoothstep(-H,.04,.34),fe=wt.smoothstep(F.rain,.42,.88)*.7,se=wt.smoothstep(F.mist,.46,.82)*(1-Y),q=Math.max(O,fe,Y),k=Math.max(q,se);if(o(q,se,V.impact?Math.max(0,1-V.impact.time/.45):1),c.visible=h.visible=k>0,c.opacity=Math.max(q*.45,se*.35),h.opacity=k*.76,l(se),y.visible=J>.015,!y.visible)return;y.position.set(e.position.x,0,e.position.z);let re=Math.ceil(240*J+250*be);for(let oe=0;oe<re;oe++){let E=T[oe],S=oe*6,X=(E[0]+F.elapsed*3)%26-13,$=14-(E[1]+F.elapsed*17)%14,Q=(E[2]+F.elapsed*9)%48-48;w[S]=X,w[S+1]=$,w[S+2]=Q,w[S+3]=X+.06+.11*be,w[S+4]=$-.38-.19*be,w[S+5]=Q+.13+.13*be}I.setDrawRange(0,re*2),I.attributes.position.needsUpdate=!0,y.material.opacity=.52*J}return D}function gd(s,{piece:e,material:t,box:n,cylinder:i},r){e(s,5410454,0,-.57,-100,520,.3,430),e(s,12559233,0,-.23,-98,18,.44,300),e(s,4279129,0,-.065,-98,11.4,.13,300);for(let w of[-5.36,5.36])e(s,16769952,w,.011,-98,.1,.014,300);function l(w,T,I,y,M){let D=[],F=w,V=0;for(let L=1;L<=26;L++){let C=w+(T-w)*L/26,N=(.38+r()*.62)*y*Math.sin(Math.PI*L/26);D.push(F,-1,I,C,-1,I,C,N,I,F,-1,I,C,N,I,F,V,I),F=C,V=N}let R=new rt;R.setAttribute("position",new He(D,3)),R.computeVertexNormals(),s.add(new De(R,new Pi({color:M,side:Jt})))}l(-180,-14,-150,33,10257807),l(-138,-22,-103,19,11307398),l(24,205,-142,14,11836312);let c=new tt,h=new Map;function u(w,T,I,y,M,D,F,V,R=0,L=0,C=0){let N=w.uuid+T,U=h.get(N);U||(U={geo:w,color:T,transforms:[]},h.set(N,U)),c.position.set(I,y,M),c.rotation.set(R,L,C),c.scale.set(D,F,V),c.updateMatrix(),U.transforms.push(c.matrix.clone())}let f=[2381648,3500369,4290139],d=new Qs(1,0),g=new rt;g.setAttribute("position",new He([0,0,0,.55,.19,.13,1,-.16,0,0,0,0,1,-.16,0,.55,.19,-.13,0,0,0,.55,.19,-.13,.55,.29,0,0,0,0,.55,.29,0,.55,.19,.13,.55,.19,.13,.55,.29,0,1,-.16,0,.55,.29,0,.55,.19,-.13,1,-.16,0],3)),g.computeVertexNormals();function x(w,T,I){u(i,7622971,w,I/2-.1,T,.32,I,.34,0,0,-.065);for(let y=0;y<9;y++){let M=y*2*Math.PI/9+r()*.22;u(g,f[y%3],w+I*.032,I-.12,T,2.9+r()*1.1,2.3,3,0,M,.07+r()*.22)}}let m=240;for(let w=-216;w<24;w+=8){for(let T of[-1.8,1.8])u(n,16116174,T,.015,w,.11,.018,3.8);for(let T of[-6.25,6.25])u(n,13024172,T,.4,w,.13,.8,.14),u(n,13944492,T,.67,w,.15,.17,8);for(let T=0;T<3;T++)u(n,10011322,14+r()*55,-.38,w+r()*6,1+r()*5,.03,.1+r()*.28)}for(let w=-156;w<0;w+=8){let T=3+r()*5,I=5+r()*7;u(d,r()>.45?11564375:13143660,-8.8-I-r()*2,T*.22-1,w,I,T,6+r()*5),r()<.56&&x(-8-r()*3,w,3.6+r()*4),r()<.38&&x(8+r()*.8,w+2,3.5+r()*3.5)}let p=new it,v=new it;for(let{geo:w,color:T,transforms:I}of h.values()){let y=t(T);w===g&&(y.side=Jt);let M=new Pt(w,y,I.length);I.forEach((D,F)=>M.setMatrixAt(F,D)),(w===n?p:v).add(M)}let _=p.clone();s.add(p,_);let b=[v,v.clone(),v.clone(),v.clone()];s.add(...b);function A(w,T){let I=(w%m+m)%m;p.position.z=I,_.position.z=I-m;let y=Math.floor(w/160)*160;b.forEach((M,D)=>{let F=y+(D-1)*160,V=T&&(F<T.section.start?T.previous:F>=T.section.end?T.next:T.section);M.visible=!V||V.id==="coast"||V.id==="dawn",M.position.z=w-F})}return{scroll:A,roadMaterial:t(4279129),rocks:d}}function xd(s,e){let t=new Pi,n=new et,i=new et({vertexColors:!0}),r=new Map,a=[],o=new tt,l=new B(0,1,0),c=new B,h=[-1,1],u=3645,f=()=>(u=Math.imul(u,1664525)+1013904223>>>0)/4294967296,d=[],g=[],x=[],m=[],p=[],v=new de;function _(R,L,C,N,U,H,G=0){let K=x.length/3,te=G?0:U/2,Y=G*U/2;x.push(L-te,C-H/2,-N-Y,L+te,C-H/2,-N+Y,L+te,C+H/2,-N+Y,L-te,C+H/2,-N-Y),p.push(K,K+1,K+2,K,K+2,K+3),v.setHex(R);for(let J=0;J<4;J++)m.push(v.r,v.g,v.b)}function b(R){if(!p.length)return;let L=new rt;L.setAttribute("position",new He(x,3)),L.setAttribute("color",new He(m,3)),L.setIndex(p),R.add(new De(L,i)),x.length=m.length=p.length=0}function A(R,L,C,N,U,H,G,K=!1,te=0){o.position.set(L,C,-N),o.rotation.set(0,0,te),o.scale.set(U,H,G),o.updateMatrix(),(K?g:d).push({matrix:o.matrix.clone(),color:R})}function w(R,L,C,N,U,H,G,K,te=!1){c.set(U-L,H-C,N-G),o.position.set((L+U)/2,(C+H)/2,-(N+G)/2),o.scale.set(K,c.length(),K),o.quaternion.setFromUnitVectors(l,c.normalize()),o.updateMatrix(),(te?g:d).push({matrix:o.matrix.clone(),color:R})}function T(R,L,C){if(!L.length)return;let N=new Pt(e,C,L.length),U=new de;L.forEach(({matrix:H,color:G},K)=>{N.setMatrixAt(K,H),N.setColorAt(K,U.setHex(G))}),N.computeBoundingSphere(),R.add(N),L.length=0}function I(R,L,C){let N=R*7;A(4608875,N,3.82,L,.14,7.7,.15),w(4608875,N,7.5,L,N-R*1.9,8.2,L,.16),A(C,N-R*2.45,8.2,L,1.5,.12,.38,!0),A(C,N,1.16,L,.18,.72,.18,!0)}function y(R,L){A(2371647,0,10.6,80,8.6,1,160);for(let C of h){A(5400442,C*7.9,3.2,80,1,6.8,160),A(3688540,C*5.96,8.27,80,.85,5.7,160,!1,C*Math.PI/4),A(1189945,C*7.33,1.45,80,.22,2.8,160),A(1562079,C*7.19,2.8,80,.08,.14,160,!0),A(15109169,C*7.19,.94,80,.08,.11,160,!0);for(let N=0;N<160;N+=8)if(A(1713457,C*7.3,4.64,N,.23,3.32,.18),A(2306880,C*3.35,9.95,N+4,.84,.4,8),A(16773562,C*3.35,9.7,N+4,.55,.12,6.6,!0),A(10346495,C*7.23,5.75,N+4,.18,.24,4.8,!0),A(16757322,C*6.16,.68,N,.13,.18,.58,!0),N%32===0){A(2503747,C*7.24,4.16,N+4,.23,1.92,4.6);for(let U of[-1,1])for(let H of[3,4.6])w(6094821,C*7.08,4.16+U*.57,N+H,C*7.08,4.16,N+H+1,.18,!0)}}for(let C of[0,160])if(!(C===0?!R:!L)){A(4412522,0,12,C,27,3.6,4),A(1978176,0,11,C-2,21,1.6,.4),A(16760924,0,13.5,C-2,26,.22,.3,!0);for(let N of h){A(7438732,N*10.7,5,C,6.4,10.5,4),A(2176067,N*8.4,4.9,C-2,1.64,9.8,.42);for(let U=0;U<8;U++)A(16757056,N*8.4,.8+U*1.16,C-2.25,1.45,.42,.14,!0,-N*.45)}for(let N of[-3.6,0,3.6])for(let U of h)w(5242818,N,10.64,C-2.27,N+U*.5,11.18,C-2.27,.2,!0)}}function M(){for(let L of h){let C=L*8;A(14436653,C,15,80,1.65,31,2.2),A(8073268,C,1,80,2.4,3.5,3.2),A(16736313,C,30.8,80,.55,.42,.55,!0),A(12072747,C,1,80,.46,1.6,160);for(let U of[15,22])w(14436653,C,U,80,-C,U+6,80,.65),A(16760170,C-L*.86,U+2.7,80,.15,4,.23,!0);let N=U=>4.6+24.7*(1-Math.cos(Math.PI*U/80))*.5;for(let U=0;U<160;U+=8)w(14436653,C,N(U),U,C,N(U+8),U+8,.36),A(15188898,C,(N(U)+1)/2,U,.095,N(U)-1,.095),A(16763766,L*6.25,.96,U,.18,.3,.25,!0);for(let U=20;U<160;U+=40)I(L,U,16768916)}for(let L of[14.5,21.5,28.5])A(14436653,0,L,80,16,1.15,1.65);A(16766596,0,14.45,79.13,14,.15,.09,!0)}function D(R){let L=R?[3336703,16337080,10844927,5963707]:[16766361,9756671,16755557,11724268];for(let C of h){let N=R?C<0?1501951:16725913:16757078;A(3687772,C*14,2,80,7,1,160),A(4478054,C*6.94,.76,80,.55,1.6,160),A(N,C*6.62,1.48,80,.1,R?.19:.065,160,!0);for(let U=0;U<160;U+=20){A(2701129,C*14,1,U,1.6,2.5,2.4),A(2437450,C*14,3,U,7,.42,20),A(N,C*10.54,2.62,U,.12,.14,17,!0);let H=L[Math.floor(f()*L.length)],G=8+Math.floor(f()*17)*2,K=C*(24+f()*6);A(R?2306125:4477803,K,G/2,U+10,12,G,16),A(1714240,K,G+1,U+10,8,2,10),A(3160396,C*43,G*.78,U+5,13,G*1.56,18),A(15558727,C*43,G*1.56,U+5,.55,.54,.55,!0);let Y=R?2237252:3160398;for(let J=5;J<G;J+=3){if(f()>.22)if(R)_(H,K-C*6.05,J,U+10,12,.55,C);else for(let ce of[4,7,10,13,16])_(f()<.55?H:Y,K-C*6.05,J,U+ce,2.3,1.3,C);for(let ce of[-3,0,3])f()>.3&&_(H,K+ce,J,U+1.94,2,.9)}R&&(A(H,K-C*5.6,G*.5,U+1.9,.44,G,.32,!0),A(H,K,G-.75,U+1.9,12,.45,.32,!0)),U%40===0&&I(C,U+9,R?N:16770990)}}if(R)for(let C=8;C<160;C+=32)for(let N of h){let U=N===1?16728747:3470079;A(2565710,N*8.1,4,C,.65,8,.76),A(U,N*7.72,4,C,.16,8,.22,!0),w(U,N*7.72,8,C,N*4.5,11,C,.24,!0),A(U,N*2.85,11,C,3.4,.22,.24,!0)}else{A(3161942,0,11,80,95,1.4,8),A(8557474,0,12,80,95,.85,8),A(16764294,0,11.1,75.92,38,.12,.18,!0);for(let C of h)A(4741235,C*9.4,5,80,1.2,11,6)}}function F(R){for(let L of h){A(3427418,L*7,.64,80,.75,1.4,160);for(let G=0;G<160;G+=8)A(16750883,L*6.55,1,G,.15,.59,3.6,!0),A(7394542,L*6.25,.6,G,.17,.16,.52,!0),G%32===0&&I(L,G+3,16757558);let C=L*(28+f()*20),N=L>0?35:117;A(10400443,C,10,N,.9,22,.9),A(16733992,C,21,N,.5,.43,.5,!0);let U=new it;U.position.set(C,20,-N+1);let H=new Pt(e,t,3);for(let G=0;G<3;G++){let K=G*Math.PI*2/3;o.rotation.set(0,0,K),o.scale.set(.72,13,.32),o.position.set(-6.5*Math.sin(K),6.5*Math.cos(K),0),o.updateMatrix(),H.setMatrixAt(G,o.matrix)}U.add(H),R.add(U),a.push(U)}}function V(){A(5785940,34,.24,80,18,1.2,12);for(let R=0;R<5;R++)A(R%2?13322037:16314330,34,2+R*2.5,80,4.6-R*.45,2.5,4.6-R*.45);A(3750225,34,13.3,80,4,.55,4),A(16769957,34,14.65,80,2.4,2.2,2.4,!0),A(13387308,34,16.1,80,3.6,.8,3.6),A(4801109,34,17.5,80,.16,2.5,.16)}for(let R of Object.keys(ur)){if(R==="coast")continue;let L=[];r.set(R,L);for(let C=0;C<(R==="tunnel"?3:4);C++){let N=new it;switch(R){case"tunnel":y(C===0,C===2);break;case"bridge":M();break;case"city":case"neon":D(R==="neon");break;case"storm":F(N);break;case"dawn":C===1&&V();for(let U=10;U<160;U+=32)A(16768924,8+f()*24,-.38,U,2+f()*7,.04,.32,!0),A(16755556,7+f()*12,-.38,U+6,3+f()*4,.04,.24,!0);break}T(N,d,t),T(N,g,n),b(N),L.push(N),s.add(N)}}return(R,L,C)=>{var N;for(let U of r.values())for(let H of U)H.visible=!1;if(C){for(let U of[C.previous,C.section,C.next]){let H=r.get(U.id);if(H)for(let G=U.start;G<U.end;G+=160){let K=R-G;if(K<-246||K>=208)continue;let te=U.id==="tunnel"&&G+160===U.end?2:(G-U.start)/160;H[te].position.z=K,H[te].visible=!0}}for(let U of a)(N=U.parent)!=null&&N.visible&&(U.rotation.z=L*.85+U.position.x)}}}function _d(s,e,t,n){let i=new tt,r=new it,a=new de,o=Wt();o.width=o.height=64;let l=An(o),c=l.createRadialGradient(32,32,0,32,32,32);c.addColorStop(0,"rgba(255,248,196,1)"),c.addColorStop(.22,"rgba(255,205,80,.92)"),c.addColorStop(.52,"rgba(255,108,25,.42)"),c.addColorStop(1,"rgba(255,82,12,0)"),l.fillStyle=c,l.fillRect(0,0,64,64);let h=new $s(new zr({map:new Kt(o),transparent:!0,depthWrite:!1,blending:ti}));r.add(h);function u(M,D,F){let V=new Pt(M,D,F);return V.frustumCulled=!1,V.instanceMatrix.setUsage(Po),r.add(V),V}let f=u(e,new et,16);function d(){let M=new Qs(1,5),D=M.getAttribute("position"),F=M.getAttribute("normal"),V=[],R=new B,L=new B,C=new B,N=[[3.8,1.4,-2.6,.3,.095],[-2.3,4.1,2.7,1.7,.085],[2.9,-3.2,4.8,2.1,.065]];for(let U=0;U<D.count;U++){R.fromBufferAttribute(D,U).normalize();let H=1;L.set(0,0,0);for(let[K,te,Y,J,ce]of N){let Se=K*R.x+te*R.y+Y*R.z+J;H+=ce*Math.sin(Se);let ge=ce*Math.cos(Se);L.x+=K*ge,L.y+=te*ge,L.z+=Y*ge}D.setXYZ(U,R.x*H,R.y*H,R.z*H),C.copy(R).multiplyScalar(H+R.dot(L)).sub(L).normalize(),F.setXYZ(U,C.x,C.y,C.z);let G=.9+.42*(H-1);V.push(G,G,G)}return M.setAttribute("color",new He(V,3)),M}let g=u(d(),new Pi({vertexColors:!0}),13),x=u(t,new et,32),m=[16766823,16751161,16772534,13144144,3619648],p=new de(16773796),v=new de(15879187),_=new de(4736072),b=new de(11115665);function A(M){return Array.from({length:M.count},()=>{let D=n()*Math.PI*2;return{dx:Math.cos(D),dz:Math.sin(D),r:n(),q:n(),turn:n()*6.28}})}let w=A(f),T=A(g),I=A(x);function y(M){if(!M||M.time-M.lastHit>=2.5){r.visible=!1;return}r.visible=!0,r.position.set(M.hitX,.6,M.hitZ);let D=M.time-M.lastHit;h.position.set(0,.5+D,1.2),h.scale.setScalar(4.3+4*D),h.material.opacity=Math.max(0,1-D/.55);function F(V,R,L,C,N,U,H,G,K,te){i.position.set(L,C,N),i.rotation.set(K*.6,K,K*.8),i.scale.set(U,H,G),i.updateMatrix(),V.setMatrixAt(R,i.matrix),V.setColorAt(R,te)}w.forEach((V,R)=>{let L=.28+V.q*.42,C=Math.min(1,D/L),N=(.44+V.r*.65)*(1+.8*C)*(1-C*C),U=(.14+C*1.75)*V.r;F(f,R,V.dx*U,.12+C*(1.2+V.q),V.dz*U,N,N*1.12,N,V.turn,a.copy(p).lerp(v,Math.min(1,C*.78+V.q*.48)))}),T.forEach((V,R)=>{let L=Math.max(0,Math.min(1,(D-.09-V.q*.2)/(1.5+V.r*.65))),C=(1+V.q*.7)*Math.pow(Math.sin(Math.PI*L),.7),N=.45+2.2*L;F(g,R,V.dx*N*V.r,.4+L*(3+V.q),V.dz*N,C,C*.92,C,V.turn+L*.6,a.copy(_).lerp(b,L))}),I.forEach((V,R)=>{let L=.65+V.q*.75,C=Math.min(1,D/L),N=(2.6+5*V.r)*D,U=Math.max(-.55,(3+V.q*5)*D-7.5*D*D),H=(.038+V.r*.07)*(1-C*C);F(x,R,V.dx*N,U,V.dz*N,H,H*(R%4===0?2:5),H,V.turn+D*7,a.setHex(m[R%m.length]))});for(let V of[f,g,x])V.instanceMatrix.needsUpdate=!0,V.instanceColor&&(V.instanceColor.needsUpdate=!0)}return s.add(r),y}var vd="sedan";function Zt(s){return Object.prototype.hasOwnProperty.call(Ot,s)}var Sn={sedan:{name:"\u516C\u8DEF\u8F7F\u8F66",url:"runtime/assets/coastal-sedan.bin",paint:"BodyPaint",wheels:{radius:.355,nodes:["Wheel_Front_L","Wheel_Front_R","Wheel_Rear_L","Wheel_Rear_R"]},headlights:["Socket_Headlamp_L","Socket_Headlamp_R"],lenses:{frontLens:"Headlamp",rearLens:"TailLamp",frontFogLens:"FrontFog",rearFogLens:"RearFog"}},trail:{name:"\u8584\u8377\u8D8A\u91CE",url:"trail/mint-trail.bin",paint:"MT_BodyPaint",wheels:{radius:.45,nodes:["MT_Wheel_Front_L","MT_Wheel_Front_R","MT_Wheel_Rear_L","MT_Wheel_Rear_R"]},headlights:["MT_Lamp_L","MT_Lamp_R"],lenses:{frontLens:"MT_Headlamp",rearLens:"MT_TailLamp",frontFogLens:"MT_FrontFog",rearFogLens:"MT_RearFog"}},truck:{name:"\u53A2\u5F0F\u8D27\u8F66"},ambulance:{name:"\u6551\u62A4\u8F66"},carrier:{name:"\u5E73\u677F\u62D6\u8F66"}};function yd(s,{piece:e,material:t,cylinder:n},i){let r=[3440265,13131849,14997959,7438486,12043374],a=new ut({color:6581618,emissive:16769452,emissiveIntensity:0}),o=new ut({color:5249824,emissive:16722199,emissiveIntensity:0}),l=new ut({color:5260594,emissive:16760148,emissiveIntensity:0}),c=new ut({color:4331549,emissive:16717319,emissiveIntensity:0}),h=[-1.25,1.27],u=new Ci;u.moveTo(-2.04,.76),u.lineTo(-1.97,.5);for(let q of h){u.lineTo(q-.43,.39);for(let k=1;k<=8;k++){let re=Math.PI*(1-k/8);u.lineTo(q+.43*Math.cos(re),.39+.42*Math.sin(re))}}u.lineTo(1.99,.5),u.lineTo(2.04,.78),u.lineTo(1.92,.88),u.lineTo(-1.84,.88),u.closePath();let f=new Mo(u,{depth:1.79,bevelEnabled:!0,bevelThickness:.019,bevelSize:.018,bevelSegments:1,steps:1});f.translate(0,0,-.895),f.rotateY(-Math.PI/2);function d(q){let k=new it;k.add(new De(f,t(q))),e(k,q,0,.86,-1.37,1.79,.13,1.05);let re=e(k,3164241,0,1.04,.08,1.52,.52,1.88);re.rotation.x=.025,e(k,q,0,1.33,.19,1.48,.1,1.2),e(k,q,0,.92,1.48,1.78,.13,.95);for(let oe of[-.88,.88])for(let E of h){let S=e(k,2108980,oe,.39,E,.7,.23,.7,n);S.rotation.z=Math.PI/2;let X=e(k,12500145,oe*1.11,.39,E,.35,.08,.35,n);X.rotation.z=Math.PI/2}e(k,2437434,0,.62,2.055,1.73,.21,.06);for(let oe of[-.61,.61])e(k,16731702,oe,.66,2.095,.42,.14,.04).material=o,e(k,16771780,oe,.71,-2.055,.48,.13,.05).material=a,e(k,5260594,oe,.5,-2.05,.2,.1,.07).material=l;return e(k,16770228,0,.48,2.08,.38,.13,.035),e(k,4331549,-.66,.47,2.08,.19,.09,.045).material=c,k}let g=new it;g.rotation.order="YXZ",s.add(g);let x={frontLens:a,rearLens:o,frontFogLens:l,rearFogLens:c},m=new Map,p=[x],v=[];function _(q,k){let re=new tr(16770741,0,58,.3,.77,1);return re.position.copy(k),re.target.position.set(k.x,.03,-20),q.add(re,re.target),v.push({lamp:re,mountHeight:k.y}),re}function b(q){m.set(q.kind,q),q.model.traverse(k=>{k instanceof De&&(k.castShadow=!0)}),q.model.position.y=-Ot[q.kind].wreckSize[1],q.model.visible=!1,g.add(q.model);for(let k of Object.keys(x))q.lenses[k].emissive.copy(x[k].emissive);p.push(q.lenses);for(let k of q.headlights)_(q.chassis,k)}b(i);function A(q){let k=new it,re=q==="ambulance",oe=q==="carrier",E=re?16774878:oe?15572534:3763575,S=6911868,X=3491405,$=4416882,Q=16117728,j=tn[q].halfLength*2,le=j/2,he=-le+.96,xe=-le+.41,Re=oe?1.99:le-.41;e(k,X,0,.59,(xe+Re)/2,1.48,.26,Re-xe);let Ue=q==="truck"?[he,1.4,2.43]:[he,re?1.75:1.97];for(let Te of Ue)for(let Pe of[-1,1])e(k,2239795,Pe*.99,.46,Te,.92,.22,.92,n).rotation.z=Math.PI/2,e(k,11121326,Pe*1.11,.46,Te,.48,.045,.48,n).rotation.z=Math.PI/2;e(k,E,0,1.02,he,2.03,.64,1.89),e(k,$,0,1.61,he+.08,1.9,.66,1.57),e(k,E,0,1.98,he+.08,2.03,.13,1.67),e(k,X,0,.8,-le,1.85,.17,.1);for(let Te of[-1,1])e(k,Q,Te*.69,1.03,-le,.36,.13,.07).material=a,e(k,5260594,Te*.69,.78,-le-.045,.22,.1,.06).material=l,e(k,E,Te*.955,1.6,he+.62,.05,.61,.18),e(k,X,Te*1.09,1.62,he-.52,.17,.23,.12);if(oe){let Te=bt.frontZ,Pe=bt.rearZ,Ae=pn(Te)-.065,_e=pn(Pe)-.065,ve=Math.atan2(Ae-_e,Pe-Te),Ne=Math.hypot(Pe-Te,_e-Ae),Je=je=>Ae+(_e-Ae)*(je-Te)/(Pe-Te);for(let je of[-1,1])e(k,S,je*.65,(Ae+_e)/2,(Te+Pe)/2,.72,.13,Ne).rotation.x=ve,e(k,E,je*1.035,(Ae+_e)/2+.05,(Te+Pe)/2,.07,.2,Ne).rotation.x=ve;for(let je=Te+.25;je<Pe;je+=.46){e(k,X,0,Je(je)-.1,je,2.04,.08,.09).rotation.x=ve;for(let We of[-1,1])e(k,11384239,We*.65,Je(je)+.078,je,.65,.025,.05).rotation.x=ve}e(k,X,0,1.63,Te,1.98,.36,.13),e(k,14330456,0,1.82,Te,.66,.34,.34,n).rotation.z=Math.PI/2,e(k,E,0,2.12,he+.5,.98,.15,.24)}else{let Te=he+.88,Pe=le-Te,Ae=re?2.63:3.14;e(k,re?Q:8560035,0,(Ae+.82)/2,(le+Te)/2,2.16,Ae-.82,Pe);for(let _e of[-1,1]){let ve=_e*.53;if(e(k,re?Q:12702157,ve,(Ae+.92)/2,le+.015,1.035,Ae-.92,.04),re)e(k,$,ve,2.08,le+.045,.71,.46,.045),e(k,14906672,ve,1.62,le+.055,1.03,.17,.045),e(k,14906672,_e*1.09,1.62,(le+Te)/2,.05,.17,Pe),e(k,2324918,_e*.76,Ae+.1,Te+.5,.44,.16,.36),e(k,2324918,_e*.76,Ae+.1,le-.21,.31,.14,.22);else{e(k,S,ve,1.99,le+.069,.06,1.87,.06),e(k,X,ve+_e*.12,1.48,le+.09,.27,.06,.05);for(let Ne=Te+.28;Ne<le-.12;Ne+=.58)e(k,10926779,_e*1.085,2,Ne,.05,1.94,.06)}}re&&(e(k,2390948,0,1.29,le+.068,.43,.13,.035),e(k,2390948,0,1.29,le+.07,.13,.43,.035),e(k,3887192,0,Ae+.045,Te+.5,1.84,.08,.32))}let ae=oe?.4:.73;oe||e(k,X,0,ae,le,2.15,.2,.17);for(let Te of[-1,1])e(k,16144190,Te*.9,ae,le+.089,.23,.12,.06).material=o;return e(k,4331549,-.62,ae-.03,le+.093,.16,.1,.06).material=c,k}let T=[new ut({vertexColors:!0,flatShading:!0,roughness:.76}),a,o,l,c];function I(q){let k=[],re=[],oe=T.map(()=>[]),E=new B;q.updateMatrixWorld(!0),q.traverse($=>{if(!($ instanceof De))return;let Q=$,{geometry:j,material:le}=Q;if(!(le instanceof ut))throw new Error("Vehicle meshes require standard paint.");let he=j.attributes.position,xe=j.index,Re=oe[Math.max(0,T.indexOf(le))],Ue=xe?xe.count:he.count;for(let ae=0;ae<Ue;ae++)E.fromBufferAttribute(he,xe?xe.getX(ae):ae).applyMatrix4($.matrixWorld),Re.push(k.length/3),k.push(E.x,E.y,E.z),re.push(le.color.r,le.color.g,le.color.b)});let S=new rt;S.setAttribute("position",new He(k,3)),S.setAttribute("color",new He(re,3)),S.setIndex(oe.flat());let X=0;return oe.forEach(($,Q)=>{S.addGroup(X,$.length,Q),X+=$.length}),S.computeVertexNormals(),S.computeBoundingSphere(),S}let y=r.map(q=>I(d(q))),M={truck:I(A("truck")),ambulance:I(A("ambulance")),carrier:I(A("carrier"))},D=[...y,...Object.values(M)],F=[],V=Wt();V.width=64,V.height=128;let R=An(V),L=R.createImageData(64,128);for(let q=0;q<128;q++)for(let k=0;k<64;k++){let re=1-q/127,oe=(k-31.5)/32,E=.17+.73*re,S=$=>Math.exp(-Math.pow((oe-$)/E,2)*2.8),X=Math.min(1,S(-.22)+S(.22))*Math.pow(1-re,1.35)*Math.min(1,(1-re)*12,re*30);L.data.set([255,232,174,Math.round(X*200)],(q*64+k)*4)}R.putImageData(L,0,0);let C=new Kt(V);C.colorSpace=Qe;let N=new et({map:C,transparent:!0,blending:ti,depthWrite:!1,opacity:0}),U=new Mt(6.4,13);U.rotateX(-Math.PI/2);let H=Wt();H.width=128,H.height=32;let G=An(H);for(let q of[32,96]){let k=G.createRadialGradient(q,16,0,q,16,15);k.addColorStop(0,"rgba(255,45,14,.85)"),k.addColorStop(.28,"rgba(255,38,12,.45)"),k.addColorStop(1,"rgba(255,22,8,0)"),G.fillStyle=k,G.fillRect(q-16,0,32,32)}let K=new Kt(H);K.colorSpace=Qe;let te=new et({map:K,blending:ti,transparent:!0,depthWrite:!1}),Y=new Mt(1,1),J=new De(y[0],T);J.castShadow=!0;let ce=[-.69,.69].map(q=>_(J,new B(q,1.03,0)));s.add(J);let Se=new ai(.92,1,32).rotateX(-Math.PI/2),ge=new et({color:16761665,transparent:!0,opacity:.88,depthWrite:!1});function Ee(q){let k=new De(q,T),re=new De(U,N),oe=new De(Y,te),E=new De(Se,ge);return E.position.y=.034,k.add(re,oe,E),s.add(k),{mesh:k,beam:re,halo:oe,ring:E,nose:0}}function Ce(q,k){q.forEach((re,oe)=>{var he;let E=re.kind==="sedan"?y[re.style]:M[re.kind],S=(he=F[oe])!=null?he:F[oe]=Ee(E),{mesh:X,beam:$,halo:Q,ring:j}=S;j.visible=k&&!re.passed&&re.z<0,j.visible&&j.scale.set(re.halfWidth+.28,1,re.halfLength+.4),X.visible=!0,X.geometry=E,X.position.set(re.x,0,re.z);let le=re.kind==="sedan";S.nose=le?2.08:re.halfLength,$.position.y=.023,Q.position.set(0,le?.66:re.kind==="carrier"?.4:.73,le?2.12:re.halfLength+.13),Q.scale.set(le?2.44:3.6,.77,1)});for(let re=q.length;re<F.length;re++)F[re].mesh.visible=!1}function be(q){for(let{mesh:k,beam:re,nose:oe}of F)k.visible&&(re.scale.set(1+.34*q,1,1-.51*q),re.position.z=-oe-6.5*re.scale.z)}function Le(q){let k=Zt(q);if(g.visible=k,J.visible=!k,!k){J.geometry=M[q];for(let re of ce)re.position.z=-tn[q].halfLength-.045}for(let re of m.values())re.model.visible=re.kind===q;return k?m.get(q):void 0}let O=new de(16770741),fe=new de(16761705);function se(q,k,re,oe){for(let{frontLens:E,rearLens:S,frontFogLens:X,rearFogLens:$}of p)E.emissiveIntensity=q*2,S.emissiveIntensity=Math.max(q,k)*1.85,X.emissiveIntensity=k*2.6,$.emissiveIntensity=k*3.2;for(let{lamp:E,mountHeight:S}of v)E.color.copy(O).lerp(fe,k),E.position.y=S-.21*k,E.target.position.z=oe===void 0?-20+10*k:E.position.z-oe,E.distance=58-34*k,E.angle=.3+.21*k,E.intensity=Math.max(q*45*(1-.58*k),k*22)*re;N.color.copy(O).lerp(fe,k)}return{hero:g,preview:J,updateVehicleLights:se,updateBeams:be,beamMap:C,beamPaint:N,haloPaint:te,players:m,addPlayer:b,fleet:D,beamShape:U,haloShape:Y,displayModel:Le,updateTraffic:Ce}}function Md(){let s=new Dn(1,1,1),e=new ri(.5,.5,1,10),t=new Map;function n(r){let a=t.get(r);if(a)return a;let o=new ut({color:r,roughness:.76,flatShading:!0});return t.set(r,o),o}function i(r,a,o,l,c,h,u,f,d=s){let g=new De(d,n(a));return g.position.set(o,l,c),g.scale.set(h,u,f),r.add(g),g}return{box:s,cylinder:e,palette:t,material:n,piece:i}}function bd(s,e){let t=new ii,n=new Ri(-1,1,1,-1,.1,60),i=new it,r=new it,a=new it,o=new it,l=3.3;r.scale.set(l,1,l),a.scale.set(l,1,l),i.add(r,o),t.add(i,a);let c=new ii;c.background=new de(2437180);let h=new De(new Mt(7,2),new et({color:16767910}));h.material.color.multiplyScalar(4),h.position.set(-1,5,-2),h.lookAt(0,0,0),c.add(h);let u=new Zs(s),f=u.fromScene(c);t.environment=f.texture,h.geometry.dispose(),h.material.dispose(),u.dispose();let d=new er(13096427,6312777,.75),g=new hi(16770759,1.42);g.position.set(-3,8,-2),g.castShadow=!0,g.shadow.mapSize.set(1024,1024),Object.assign(g.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:22}),g.shadow.camera.updateProjectionMatrix(),g.shadow.normalBias=.012;let x=new hi(12900337,1.35);x.position.set(3,3,-5);let m=new nr(16768936,19,16);m.position.set(-1.4,3.9,1.6),t.add(d,g,x,m),t.background=new de(2239797);function p($,Q){let j=new yt;j.colorSpace=Qe,j.minFilter=pt,j.generateMipmaps=!1;let le=wx.createImage();return le.onload=()=>{j.image=le,j.needsUpdate=!0,Q==null||Q(j)},le.src="garage/"+$,j}let v=p("inspection-bay.jpg",$=>{t.background=$}),_=p("steel-deck.jpg");_.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy());let b=new ut({color:3752522,metalness:.55,roughness:.55}),A=new ut({color:1119514,metalness:.32,roughness:.78}),w=new ut({color:8160650,metalness:.68,roughness:.44}),T=new ut({color:14802641,roughness:.82}),I=new ut({map:_,metalness:.32,roughness:.57}),y=new De(new ri(1,1,.065,128,1,!0),b);y.position.y=-.033,r.add(y);function M($,Q,j,le){let he=new De(Q,j);return he.rotation.x=-Math.PI/2,he.position.y=le,$.add(he),he}let D=M(r,new Xr(1,128),I,0);D.receiveShadow=!0;let F=Math.PI*.68;r.rotation.y=-F,M(a,new ai(.99,1.068,128),A,-.068),M(a,new ai(1.016,1.066,128),b,-.037),M(a,new ai(1.064,1.068,128),w,-.038);let V=new it;V.position.y=-.068,V.scale.y=l,a.add(V);let R=M(V,new ai(1.008,60,128),new et({colorWrite:!1}),-.015);R.renderOrder=-2;let L=new ri(1.009,1.009,1.85,128,1,!0),C=[],N=L.getAttribute("position"),U=new de(4279638),H=new de(527634);for(let $=0;$<N.count;$++){let Q=N.getY($)>0?U:H;C.push(Q.r,Q.g,Q.b)}L.setAttribute("color",new He(C,3));let G=new De(L,new ut({side:Gt,vertexColors:!0,roughness:.85}));G.position.y=-.925,V.add(G),M(V,new Xr(1.009,128),A,-1.85);let K=new ut({color:5464171,metalness:.55,roughness:.64}),te=new Pt(new Dn(.02,1.78,.007),K,12),Y=new Pt(new Dn(.065,.014,.008),new et({color:13078349}),te.count),J=new tt;for(let $=0;$<te.count;$++){let Q=2*Math.PI*$/te.count;J.position.set(1.004*Math.sin(Q),-.91,1.004*Math.cos(Q)),J.rotation.y=Q,J.updateMatrix(),te.setMatrixAt($,J.matrix),J.position.set(1.001*Math.sin(Q),-.12,1.001*Math.cos(Q)),J.updateMatrix(),Y.setMatrixAt($,J.matrix)}V.add(te,Y);let ce=36,Se=new Pt(new ri(.009,.011,.008,6),w,ce),ge=new Pt(new Dn(.005,.002,.021),T,ce),Ee=new tt;for(let $=0;$<ce;$++){let Q=$*2*Math.PI/ce;Ee.rotation.y=Q,Ee.position.set(1.047*Math.sin(Q),-.033,1.047*Math.cos(Q)),Ee.updateMatrix(),Se.setMatrixAt($,Ee.matrix);let j=Q+Math.PI/ce;Ee.rotation.y=j,Ee.position.set(1.036*Math.sin(j),-.035,1.036*Math.cos(j)),Ee.updateMatrix(),ge.setMatrixAt($,Ee.matrix)}a.add(Se,ge);let Ce=new Ci;Ce.moveTo(0,.027),Ce.lineTo(-.022,-.018),Ce.lineTo(.022,-.018),Ce.closePath(),M(a,new bo(Ce),T,-.029).position.z=1.044;let be=new De(new ri(.019,.019,.078,16),new ut({color:10105381,roughness:.49,metalness:.48}));be.position.set(-.29,-.021,.967),be.rotation.set(0,.29,Math.PI/2,"YXZ"),a.add(be);let Le=Wt();Le.width=Le.height=128;let O=An(Le),fe=O.createRadialGradient(64,64,0,64,64,64);fe.addColorStop(0,"white"),fe.addColorStop(.68,"rgba(255,255,255,.86)"),fe.addColorStop(1,"rgba(255,255,255,0)"),O.fillStyle=fe,O.fillRect(0,0,128,128);let se=new Kt(Le),q=new Mt(1,1),k=new et({map:se,color:1053721,transparent:!0,depthWrite:!1,opacity:.58}),re=M(o,q,k,.006);M(a,q,k,-.072).scale.setScalar(2.36);let E=M(o,q,new et({map:e,transparent:!0,opacity:.34,depthWrite:!1}),-.084);E.scale.set(2.8,4.8,1);function S($,Q,j,le,he,xe,Re,Ue){let ae=Math.max(le*1.72,Math.hypot(le,he)+.45);o.scale.setScalar(l/ae),i.position.y=-Ue*l*1.5,re.scale.set(he*2.65,le*2.48,1),i.rotation.y=F+xe,E.material.opacity=.34*Math.max(0,1-Ue*8),E.visible=Re&&E.material.opacity>0,E.position.z=-le-E.scale.y/2;let Te=Math.max(l*.7,l*1.16/(Q*j.w/j.h)),Pe=2*Te/j.h,Ae=Pe*Q;n.top=Pe*(j.y+j.h/2),n.bottom=n.top-Pe,n.left=-Ae*(j.x+j.w/2),n.right=n.left+Ae;let _e=Te*.32;n.position.set(0,_e+4,10),n.lookAt(0,_e,0),n.updateProjectionMatrix(),$.render(t,n)}function X(){let $=new Set,Q=new Set;t.traverse(j=>{j instanceof De&&($.add(j.geometry),Q.add(j.material)),(j instanceof Pt||j instanceof kn)&&j.dispose()});for(let j of $)j.dispose();for(let j of Q)j.dispose();_.dispose(),v.dispose(),se.dispose(),f.dispose()}return{vehicleMount:o,draw:S,dispose:X}}function Sd(s,e){let t=Wt();t.width=t.height=256;let n=An(t),i=n.createLinearGradient(0,48,0,256);i.addColorStop(0,s),i.addColorStop(.45,"transparent"),i.addColorStop(1,s),n.globalAlpha=.32,n.fillStyle=i,n.fillRect(28,48,200,208),n.globalAlpha=1,n.strokeStyle="#10262c",n.beginPath(),n.moveTo(28,256),n.lineTo(28,66),n.lineTo(46,48),n.lineTo(210,48),n.lineTo(228,66),n.lineTo(228,256),n.lineWidth=16,n.stroke(),n.strokeStyle=s,n.lineWidth=10,n.stroke(),n.strokeStyle="#fffde6",n.lineWidth=3,n.stroke(),n.fillStyle=s,n.fillRect(54,4,148,74),n.fillStyle="#10262c",n.fillRect(59,9,138,64),n.textAlign="center",n.textBaseline="middle",n.font="bold 54px sans-serif",n.fillStyle=s,n.fillText("+"+e+"s",128,43);for(let a of[90,115])n.beginPath(),n.moveTo(96,a),n.lineTo(128,a+13),n.lineTo(160,a),n.lineTo(160,a+13),n.lineTo(128,a+26),n.lineTo(96,a+13),n.fill();n.fillRect(22,249,212,7);let r=new Kt(t);return r.colorSpace=Qe,new et({map:r,transparent:!0,depthWrite:!1,fog:!1,toneMapped:!1})}function wd(s){let e=new Mt(4.2,4.2),t=new De(e,Sd("#61ffcf",4)),n=new De(e,Sd("#ffc153",6));return s.add(t,n),(i,r)=>{if(t.visible=n.visible=!1,!i||i.nextDistance-r>225)return;let a=i.bonus===6?n:t;a.visible=!0,a.position.set(i.gateX,2.1,r-i.nextDistance)}}function ey(){let s=new Uint8Array(16384);for(let n=0;n<64;n++)for(let i=0;i<64;i++){let r=(((i-31.5)/32)**4+((n-31.5)/32)**4)**.25;s[(n*64+i)*4+3]=Math.round(194*(1-wt.smoothstep(r,.56,1)))}let e=new Hr(s,64,64);e.magFilter=e.minFilter=pt,e.needsUpdate=!0;let t=new De(new Mt(1,1),new et({map:e,transparent:!0,depthWrite:!1}));return t.rotation.x=-Math.PI/2,t.position.set(-.08,.022,.1),t}function Td(s,e,t){var U,H;(U=s.addEventListener)!=null||(s.addEventListener=()=>{}),(H=s.removeEventListener)!=null||(s.removeEventListener=()=>{});let n={antialias:!0,alpha:!1,stencil:!0},r=typeof WebGL2RenderingContext!="undefined"&&s.getContext("webgl2",n)||s.getContext("webgl",n);if(!r)throw new Error("\u8BBE\u5907\u65E0\u6CD5\u521D\u59CB\u5316 WebGL");let a=new kr({canvas:s,context:r,...n});a.setClearColor(0,0);let o=new ii,l=new At(56,1,.1,370),c=new B,h=new er(16773845,10125704,2.2);o.add(h);let u=new hi(16768688,2.15);u.position.set(-32,44,-46),o.add(u);let f=4617;function d(){return f=Math.imul(f,1664525)+1013904223>>>0,f/4294967296}let g=Md(),x=gd(o,g,d),m=xd(o,g.box),p=yd(o,g,t),v=ey();o.add(v);let{hero:_}=p,b,A=_d(o,x.rocks,g.box,d),w=wd(o),T=md({scene:o,camera:l,ambient:h,sun:u,roadMaterial:x.roadMaterial,vehicles:p,rand:d}),I=0,y=0,M,D=0,F=0;function V(){var J,ce;let G=wx.getWindowInfo(),K=(J=M==null?void 0:M.windowWidth)!=null?J:G.windowWidth,te=(ce=M==null?void 0:M.windowHeight)!=null?ce:G.windowHeight;if(!(K>0&&te>0))return;K===G.windowWidth&&te===G.windowHeight&&(M=void 0);let Y=Math.min(G.pixelRatio||1,1.65);a.getPixelRatio()!==Y&&a.setPixelRatio(Y),(K!==I||te!==y)&&(I=K,y=te,a.setSize(K,te,!1),l.aspect=K/te,l.updateProjectionMatrix()),e.resize(K,te,Y,G.safeArea)}function R(G){M=G&&G.windowWidth>0&&G.windowHeight>0?G:void 0,V(),F=4,D=Date.now()+80}let L=()=>R();wx.onWindowResize(R),wx.onShow(L),R();function C(G,K,te,Y,J,ce,Se,ge,Ee,Ce,be,Le){var j,le,he,xe,Re,Ue,ae,Te,Pe,Ae;F&&Date.now()>=D&&(V(),F--,D=Date.now()+200*(4-F));let O=p.displayModel(ce!=null?ce:G.playerModel);if(O==null||O.setReviveOpacity(be),O==null||O.setPaint(Le),ce){b!=null||(b=bd(a,p.beamMap)),_.parent!==b.vehicleMount&&(b.vehicleMount.add(_,p.preview),a.shadowMap.enabled=!0);let _e=Zt(ce)?Ot[ce]:tn[ce];_.position.set(0,O?Ot[O.kind].wreckSize[1]:0,0),_.rotation.set(0,0,0),O==null||O.setWheelTravel(0),O==null||O.suspension.rotation.set(0,0,0),p.updateVehicleLights(ge?1:0,0,1,1.8),b.draw(a,l.aspect,e.garageFrame(),_e.halfLength,_e.halfWidth,Se,ge,Ee),e.draw(a);return}_.parent!==o&&(o.add(_,p.preview),a.shadowMap.enabled=!1);let fe=te?null:J.road;x.scroll(K,fe),m(K,J.elapsed,fe);let se=Ot[(j=O==null?void 0:O.kind)!=null?j:G.playerModel].wreckSize,q=G.impact;O==null||O.setWheelTravel(K-((le=q==null?void 0:q.z)!=null?le:0)),O==null||O.suspension.rotation.set(G.bodyPitch,0,q?0:-G.vx*.009),q?(_.position.set(q.x,q.lift+el(aa(q),se),q.z),_.rotation.set(q.pitch,q.yaw,q.roll)):(_.position.set(G.x,se[1]+((xe=(he=G.jump)==null?void 0:he.height)!=null?xe:0),0),_.rotation.set((Ue=(Re=G.jump)==null?void 0:Re.pitch)!=null?Ue:0,-G.vx*.021,(Te=(ae=G.jump)==null?void 0:ae.roll)!=null?Te:G.landingRoll)),A(q),w(q||Ce||te?null:G.relay,G.distance),p.updateTraffic(G.traffic,!te&&!q&&!Ce&&G.progress.goldenLeft>0);let k=l.aspect<.85,re=te&&l.aspect>=1;v.visible=re,re&&v.scale.set(se[0]*3.1,se[2]*2.8,1);let oe=6.1+Math.max(0,1.85-l.aspect)*3.5,E=q?q.x*.72:G.x*.32;l.position.x=re?-3.35:wt.damp(l.position.x,E,5,Y);let S=q?q.z*.72:0,X=((Ae=(Pe=G.jump)==null?void 0:Pe.height)!=null?Ae:0)*.6,$=56-5*G.bulletTime;if($!==l.fov&&(l.fov=wt.damp(l.fov,$,12,Y),Math.abs(l.fov-$)<.01&&(l.fov=$),l.updateProjectionMatrix()),l.position.y=(re?2.05:k?6.6:4.7)+((q==null?void 0:q.lift)||0)*.25+X,l.position.z=(re?oe:k?12.7:9.6)+S,l.lookAt(q?q.x*.76:re?-.8:G.x*.25,(re?-.68:k?.6:1.05)+X,-11+S),Ce){let{x:_e,y:ve,z:Ne}=_.position,Je=Math.max(1,1.25/l.aspect);l.position.set(_e-2.7*Je,ve+1.8*Je,Ne+5.8*Je),l.lookAt(_e,ve+.25,Ne-.6)}T(J,G),O&&G.braking&&(O.lenses.rearLens.emissiveIntensity+=8);let Q=e.paused;if(Q){l.updateMatrixWorld();let _e=c.copy(_.position).project(l);l.setViewOffset(I,y,(_e.x*.5-.23)*I,(-_e.y*.5-.08)*y,I,y)}a.render(o,l),Q&&l.clearViewOffset(),e.draw(a,G)}function N(){e.unbind(),wx.offWindowResize(R),wx.offShow(L),_.parent!==o&&o.add(_,p.preview),b==null||b.dispose();let G=new Set([...p.fleet,p.beamShape,p.haloShape]),K=new Set([...g.palette.values(),p.beamPaint,p.haloPaint]);o.traverse(te=>{if((te instanceof De||te instanceof si)&&G.add(te.geometry),te instanceof De||te instanceof si||te instanceof $s){let Y=te.material;for(let J of Array.isArray(Y)?Y:[Y])K.add(J)}(te instanceof Pt||te instanceof kn)&&te.dispose()});for(let te of G)te.dispose();for(let te of K)"map"in te&&te.map instanceof yt&&te.map.dispose(),te.dispose();a.dispose()}return{draw:C,dispose:N,addPlayer:p.addPlayer,hasPlayer:G=>p.players.has(G)}}function qc(s,e){if(e===$f)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===$r||e===Ro){let t=s.getIndex();if(t===null){let a=[],o=s.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);s.setIndex(a),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===$r)for(let a=1;a<=n;a++)i.push(t.getX(0)),i.push(t.getX(a)),i.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(i.push(t.getX(a)),i.push(t.getX(a+1)),i.push(t.getX(a+2))):(i.push(t.getX(a+2)),i.push(t.getX(a+1)),i.push(t.getX(a)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=s.clone();return r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}var Do=class extends ci{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Qc(t)}),this.register(function(t){return new lh(t)}),this.register(function(t){return new ch(t)}),this.register(function(t){return new hh(t)}),this.register(function(t){return new th(t)}),this.register(function(t){return new nh(t)}),this.register(function(t){return new ih(t)}),this.register(function(t){return new sh(t)}),this.register(function(t){return new jc(t)}),this.register(function(t){return new rh(t)}),this.register(function(t){return new eh(t)}),this.register(function(t){return new oh(t)}),this.register(function(t){return new ah(t)}),this.register(function(t){return new Jc(t)}),this.register(function(t){return new uh(t)}),this.register(function(t){return new fh(t)})}load(e,t,n,i){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Ui.extractUrlBase(e);a=Ui.resolveURL(c,this.path)}else a=Ui.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Zr(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setDDSLoader(){throw new Error('THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".')}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,a={},o={},l=new Fe;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Pd){try{a[$e.KHR_BINARY_GLTF]=new dh(e)}catch(u){i&&i(u);return}r=JSON.parse(a[$e.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new yh(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case $e.KHR_MATERIALS_UNLIT:a[u]=new $c;break;case $e.KHR_DRACO_MESH_COMPRESSION:a[u]=new ph(r,this.dracoLoader);break;case $e.KHR_TEXTURE_TRANSFORM:a[u]=new mh;break;case $e.KHR_MESH_QUANTIZATION:a[u]=new gh;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function ty(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}var $e={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Jc=class{constructor(e){this.parser=e,this.name=$e.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new de(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Et);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new hi(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new nr(h),c.distance=u;break;case"spot":c=new tr(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,Oi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},$c=class{constructor(){this.name=$e.KHR_MATERIALS_UNLIT}getMaterialType(){return et}extendParams(e,t,n){let i=[];e.color=new de(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Et),e.opacity=a[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,Qe))}return Promise.all(i)}},jc=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Qc=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ue(o,o)}return Promise.all(r)}},eh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}},th=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new de(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=i.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Et)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Qe)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}},nh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}},ih=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new de().setRGB(o[0],o[1],o[2],Et),Promise.all(r)}},sh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},rh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new de().setRGB(o[0],o[1],o[2],Et),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Qe)),Promise.all(r)}},ah=class{constructor(e){this.parser=e,this.name=$e.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}},oh=class{constructor(e){this.parser=e,this.name=$e.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Mn}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}},lh=class{constructor(e){this.parser=e,this.name=$e.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},ch=class{constructor(e){this.parser=e,this.name=$e.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},hh=class{constructor(e){this.parser=e,this.name=$e.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},uh=class{constructor(e){this.name=$e.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,f=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,f,i.mode,i.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(d),h,u,f,i.mode,i.filter),d})})}else return null}},fh=class{constructor(e){this.name=$e.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==wn.TRIANGLES&&c.mode!==wn.TRIANGLE_STRIP&&c.mode!==wn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let g of u){let x=new qe,m=new B,p=new In,v=new B(1,1,1),_=new Pt(g.geometry,g.material,f);for(let b=0;b<f;b++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,b),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,b),l.SCALE&&v.fromBufferAttribute(l.SCALE,b),_.setMatrixAt(b,x.compose(m,p,v));for(let b in l)if(b==="_COLOR_0"){let A=l[b];_.instanceColor=new ns(A.array,A.itemSize,A.normalized)}else b!=="TRANSLATION"&&b!=="ROTATION"&&b!=="SCALE"&&g.geometry.setAttribute(b,l[b]);tt.prototype.copy.call(_,g),this.parser.assignFinalMaterial(_),d.push(_)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},Pd="glTF",jr=12,Ad={JSON:1313821514,BIN:5130562},dh=class{constructor(e){this.name=$e.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,jr),n=new Fe;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Pd)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-jr,r=new DataView(e,jr),a=0;for(;a<i;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===Ad.JSON){let c=new Uint8Array(e,jr+a,o);this.content=n.decode(c)}else if(l===Ad.BIN){let c=jr+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},ph=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=$e.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=_h[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=_h[h]||h.toLowerCase();if(a[h]!==void 0){let f=n.accessors[e.attributes[h]],d=sr[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){i.decodeDracoFile(h,function(d){for(let g in d.attributes){let x=d.attributes[g],m=l[g];m!==void 0&&(x.normalized=m)}u(d)},o,c,Et,f)})})}},mh=class{constructor(){this.name=$e.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},gh=class{constructor(){this.name=$e.KHR_MESH_QUANTIZATION}},Uo=class extends Li{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=i-t,u=(n-t)/h,f=u*u,d=f*u,g=e*c,x=g-c,m=-2*d+3*f,p=d-f,v=1-m,_=p-f+u;for(let b=0;b!==o;b++){let A=a[x+b+o],w=a[x+b+l]*h,T=a[g+b+o],I=a[g+b]*h;r[b]=v*A+_*w+m*T+p*I}return r}},ny=new In,xh=class extends Uo{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return ny.fromArray(r).normalize().toArray(r),r}},wn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},sr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Ed={9728:Tt,9729:pt,9984:Za,9985:Fc,9986:Rr,9987:Ai},Rd={33071:on,33648:Nr,10497:Qi},Yc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},_h={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Ni={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},iy={CUBICSPLINE:void 0,LINEAR:es,STEP:Ws},Kc={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function sy(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new ut({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Fn})),s.DefaultMaterial}function rs(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Oi(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function ry(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;a.push(f)}if(i){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;o.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=f),s.morphTargetsRelative=!0,s})}function ay(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function oy(s){let e,t=s.extensions&&s.extensions[$e.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Zc(t.attributes):e=s.indices+":"+Zc(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+Zc(s.targets[n]);return e}function Zc(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function vh(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ly(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":"image/png"}var cy=new qe,yh=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new ty,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=!1,r=-1;typeof navigator!="undefined"&&(n=/^((?!chrome|android).)*safari/i.test(navigator.userAgent)===!0,i=navigator.userAgent.indexOf("Firefox")>-1,r=i?navigator.userAgent.match(/Firefox\/([0-9]+)\./)[1]:-1),typeof createImageBitmap=="undefined"||n||i&&r<98?this.textureLoader=new To(this.options.manager):this.textureLoader=new Ao(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Zr(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return rs(r,o,i),Oi(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let a=t[i].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[$e.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,a){n.load(Ui.resolveURL(t.uri,i.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let a=Yc[i.type],o=sr[i.componentType],l=i.normalized===!0,c=new o(i.count*a);return Promise.resolve(new vt(c,a,l))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=Yc[i.type],c=sr[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,g=i.normalized===!0,x,m;if(d&&d!==u){let p=Math.floor(f/d),v="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,_=t.cache.get(v);_||(x=new c(o,p*d,i.count*d/h),_=new Js(x,d/h),t.cache.add(v,_)),m=new ts(_,l,f%d/h,g)}else o===null?x=new c(i.count*l):x=new c(o,f,i.count*l),m=new vt(x,l,g);if(i.sparse!==void 0){let p=Yc.SCALAR,v=sr[i.sparse.indices.componentType],_=i.sparse.indices.byteOffset||0,b=i.sparse.values.byteOffset||0,A=new v(a[1],_,i.sparse.count*p),w=new c(a[2],b,i.sparse.count*l);o!==null&&(m=new vt(m.array.slice(),m.itemSize,m.normalized));for(let T=0,I=A.length;T<I;T++){let y=A[T];if(m.setX(y,w[T*l]),l>=2&&m.setY(y,w[T*l+1]),l>=3&&m.setZ(y,w[T*l+2]),l>=4&&m.setW(y,w[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let i=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return h.magFilter=Ed[f.magFilter]||pt,h.minFilter=Ed[f.minFilter]||Ai,h.wrapS=Rd[f.wrapS]||Qi,h.wrapT=Rd[f.wrapT]||Qi,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let a=i.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(u){c=!0;let f=new Blob([u],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(f,d){let g=f;t.isImageBitmapLoader===!0&&(g=function(x){let m=new yt(x);m.needsUpdate=!0,f(m)}),t.load(Ui.resolveURL(u,r.path),g,void 0,d)})}).then(function(u){return c===!0&&o.revokeObjectURL(l),u.userData.mimeType=a.mimeType||ly(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[$e.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[$e.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[$e.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Vr,Yt.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new is,Yt.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||r||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return ut}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],a,o={},l=r.extensions||{},c=[];if(l[$e.KHR_MATERIALS_UNLIT]){let u=i[$e.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new de(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],Et),o.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Qe)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Jt);let h=r.alphaMode||Kc.OPAQUE;if(h===Kc.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Kc.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==et&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new ue(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==et&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==et){let u=r.emissiveFactor;o.emissive=new de().setRGB(u[0],u[1],u[2],Et)}return r.emissiveTexture!==void 0&&a!==et&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Qe)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Oi(u,r),t.associations.set(u,{materials:e}),r.extensions&&rs(i,u,r),u})}createUniqueName(e){let t=ht.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(o){return n[$e.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Cd(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=oy(c),u=i[h];if(u)a.push(u.promise);else{let f;c.extensions&&c.extensions[$e.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=Cd(new rt,c,t),i[h]={primitive:c,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?sy(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,g=h.length;d<g;d++){let x=h[d],m=a[d],p,v=c[d];if(m.mode===wn.TRIANGLES||m.mode===wn.TRIANGLE_STRIP||m.mode===wn.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new uo(x,v):new De(x,v),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===wn.TRIANGLE_STRIP?p.geometry=qc(p.geometry,Ro):m.mode===wn.TRIANGLE_FAN&&(p.geometry=qc(p.geometry,$r));else if(m.mode===wn.LINES)p=new si(x,v);else if(m.mode===wn.LINE_STRIP)p=new js(x,v);else if(m.mode===wn.LINE_LOOP)p=new po(x,v);else if(m.mode===wn.POINTS)p=new mo(x,v);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&ay(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),Oi(p,r),m.extensions&&rs(i,p,m),t.assignFinalMaterial(p),u.push(p)}for(let d=0,g=u.length;d<g;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&rs(i,u[0],r),u[0];let f=new it;r.extensions&&rs(i,f,r),t.associations.set(f,{meshes:e});for(let d=0,g=u.length;d<g;d++)f.add(u[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new At(wt.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new Ri(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Oi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),a=i,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let f=new qe;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new fo(o,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,f=i.channels.length;u<f;u++){let d=i.channels[u],g=i.samplers[d.sampler],x=d.target,m=x.node,p=i.parameters!==void 0?i.parameters[g.input]:g.input,v=i.parameters!==void 0?i.parameters[g.output]:g.output;x.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",v)),c.push(g),h.push(x))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],g=u[2],x=u[3],m=u[4],p=[];for(let v=0,_=f.length;v<_;v++){let b=f[v],A=d[v],w=g[v],T=x[v],I=m[v];if(b===void 0)continue;b.updateMatrix&&b.updateMatrix();let y=n._createAnimationTracks(b,A,w,T,I);if(y)for(let M=0;M<y.length;M++)p.push(y[M])}return new wo(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),a})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=i.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,cy)});for(let d=0,g=u.length;d<g;d++)h.add(u[d]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?i.createUniqueName(r.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new Gr:c.length>1?h=new it:c.length===1?h=c[0]:h=new tt,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Oi(h,r),r.extensions&&rs(n,h,r),r.matrix!==void 0){let u=new qe;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return i.associations.has(h)||i.associations.set(h,{}),i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new it;n.name&&(r.name=i.createUniqueName(n.name)),Oi(r,n),n.extensions&&rs(t,r,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(i.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++)r.add(l[h]);let c=h=>{let u=new Map;for(let[f,d]of i.associations)(f instanceof Yt||f instanceof yt)&&u.set(f,d);return h.traverse(f=>{let d=i.associations.get(f);d!=null&&u.set(f,d)}),u};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let a=[],o=e.name?e.name:e.uuid,l=[];Ni[r.path]===Ni.weights?e.traverse(function(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}):l.push(o);let c;switch(Ni[r.path]){case Ni.weights:c=oi;break;case Ni.rotation:c=Bn;break;case Ni.position:case Ni.scale:c=li;break;default:n.itemSize===1?c=oi:c=li;break}let h=i.interpolation!==void 0?iy[i.interpolation]:es,u=this._getArrayFromAccessor(n);for(let f=0,d=l.length;f<d;f++){let g=new c(l[f]+"."+Ni[r.path],t.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),a.push(g)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=vh(t.constructor),i=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Bn?xh:Uo;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function hy(s,e,t){let n=e.attributes,i=new vn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new B(l[0],l[1],l[2]),new B(c[0],c[1],c[2])),o.normalized){let h=vh(sr[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new B,l=new B;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,g=f.max;if(d!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(g[2]))),f.normalized){let x=vh(sr[f.componentType]);l.multiplyScalar(x)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}s.boundingBox=i;let a=new ln;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=a}function Cd(s,e,t){let n=e.attributes,i=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){s.setAttribute(o,l)})}for(let a in n){let o=_h[a]||a.toLowerCase();o in s.attributes||i.push(r(n[a],o))}if(e.indices!==void 0&&!s.index){let a=t.getDependency("accessor",e.indices).then(function(o){s.setIndex(o)});i.push(a)}return nt.workingColorSpace!==Et&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${nt.workingColorSpace}" not supported.`),Oi(s,e),hy(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?ry(s,e.targets,t):s})}var Mh=new Map;function rr(s){let e=Mh.get(s);if(e)return e;let t=new Promise((n,i)=>{wx.loadSubpackage({name:s,success:()=>n(),fail:r=>i(new Error((r==null?void 0:r.errMsg)||`\u5206\u5305 ${s} \u52A0\u8F7D\u5931\u8D25`)),complete:()=>{}})});return Mh.set(s,t),t.catch(()=>Mh.delete(s)),t}function bh(s){let e=new Set,t=new Set;s.traverse(n=>{if(n instanceof De){e.add(n.geometry);for(let i of Array.isArray(n.material)?n.material:[n.material])t.add(i)}});for(let n of e)n.dispose();for(let n of t)n.dispose()}async function No(s=vd){s==="trail"&&await rr("trail");let e=Sn[s],t=await new Promise((l,c)=>{wx.getFileSystemManager().readFile({filePath:e.url,success:h=>l(h.data),fail:c})}),{scene:n}=await new Do().parseAsync(t,"");try{let h=function(y){let M=l.get(y);if(!M)throw new Error(`\u8F66\u8F86\u6A21\u578B\u7F3A\u5C11\u6750\u8D28 ${y}`);return M},x=function(y){y!==g&&(g=y,y?f.color.set(y):f.color.copy(d))},v=function(y){if(y!==p){p=y;for(let{mat:M,opacity:D,transparent:F,depthWrite:V}of m){let R=y<1||F;M.transparent!==R&&(M.transparent=R,M.needsUpdate=!0),M.opacity=D*y,M.depthWrite=y<1?!1:V}}},I=function(y){let M=-y/e.wheels.radius%(2*Math.PI);for(let{pivot:D,rest:F}of T)D.quaternion.copy(F),D.rotateX(M)};var i=h,r=x,a=v,o=I;let l=new Map,c=new Set;n.traverse(y=>{if(y instanceof De)for(let M of Array.isArray(y.material)?y.material:[y.material])c.add(M),M instanceof ut&&l.set(M.name,M)});let u=e.headlights.map(y=>{let M=n.getObjectByName(y);if(!M)throw new Error(`\u8F66\u8F86\u6A21\u578B\u7F3A\u5C11\u706F\u4F4D ${y}`);return n.worldToLocal(M.getWorldPosition(new B))}),f=h(e.paint),d=f.color.clone(),g=null,m=Array.from(c,y=>({mat:y,opacity:y.opacity,transparent:y.transparent,depthWrite:y.depthWrite})),p=1,_={frontLens:h(e.lenses.frontLens),rearLens:h(e.lenses.rearLens),frontFogLens:h(e.lenses.frontFogLens),rearFogLens:h(e.lenses.rearFogLens)},b=e.wheels.nodes.map(y=>{let M=n.getObjectByName(y);if(!M)throw new Error(`\u8F66\u8F86\u6A21\u578B\u7F3A\u5C11\u8F6E\u8F74 ${y}`);return M}),A=new it,w=new it;w.position.y=Ot[s].wreckSize[1],A.add(w),w.attach(n);let T=b.map(y=>(A.attach(y),{pivot:y,rest:y.quaternion.clone()}));return{kind:s,model:A,chassis:n,suspension:w,headlights:u,setWheelTravel:I,setReviveOpacity:v,setPaint:x,lenses:_}}catch(l){throw bh(n),l}}var Qr=class{constructor(e){z(this,"displayed");z(this,"phase","parked");z(this,"travel",0);this.displayed=e}get moving(){return this.phase!=="parked"}get depth(){return this.travel*this.travel*(3-2*this.travel)}get yawOffset(){return this.depth*(this.phase==="raising"?-1:1)*Math.PI/3}step(e,t,n,i){if(i){n==="ready"&&(this.displayed=t),this.phase="parked",this.travel=0;return}if(this.phase==="parked"){if(t===this.displayed||n!=="ready")return;this.phase="lowering"}if(this.phase==="lowering"){if(this.travel=Math.min(1,this.travel+e/.8),this.travel<1||n==="loading")return;n==="ready"&&(this.displayed=t),this.phase="raising";return}this.travel=Math.max(0,this.travel-e/.95),this.travel===0&&(this.phase="parked")}};var Oo=Math.PI*2,uy=Oo/24,Ld=1e3,fy=1200,ea=class{constructor(){z(this,"angle",0);z(this,"resumeAt",-1/0);z(this,"lastDragMs",null);z(this,"dragSpeed",0);z(this,"coast",null)}beginDrag(e){this.coast=null,this.dragSpeed=0,this.lastDragMs=e}rotateBy(e,t,n){if(n&&this.lastDragMs===null||(this.angle=(this.angle+e)%Oo,this.coast=null,this.resumeAt=t+Ld,!n||this.lastDragMs===null||e===0))return;let i=Math.max(.001,(t-this.lastDragMs)/1e3),r=e/i;r*this.dragSpeed<0&&(this.dragSpeed=0),this.dragSpeed+=(r-this.dragSpeed)*-Math.expm1(-i/.035),this.lastDragMs=t}endDrag(e,t){if(this.lastDragMs===null)return;let n=Math.max(0,e-this.lastDragMs),i=Math.min(1,Math.max(0,(120-n)/90)),r=Math.max(-7,Math.min(7,this.dragSpeed*i));if(this.cancel(e),!t||Math.abs(r)<.65)return;let a=Math.min(1050,350+100*Math.abs(r));this.coast={startMs:e,durationMs:a,startAngle:this.angle,speed:r},this.resumeAt+=a}cancel(e){this.coast=null,this.lastDragMs=null,this.dragSpeed=0,this.resumeAt=e+Ld}step(e,t,n){if(n&&this.coast&&this.cancel(t),n||this.lastDragMs!==null)return;if(this.coast){let{startMs:a,durationMs:o,startAngle:l,speed:c}=this.coast,h=Math.min(1,Math.max(0,(t-a)/o)),u=c*(o/1e3)*(1-(1-h)**3)/3;this.angle=(l+u)%Oo,h===1&&(this.coast=null);return}if(t<this.resumeAt)return;let i=Math.min(1,(t-this.resumeAt)/fy),r=i*i*(3-2*i);this.angle=(this.angle+e*uy*r)%Oo}};var dy={menu:"music/coast-at-dusk.mp3",garage:"music/garage-after-hours.mp3",motor:"runtime/assets/motor.wav",road:"runtime/assets/asphalt.wav",traffic:"runtime/assets/passing-tires.wav",skid:"runtime/assets/skid.wav"},py={tap:"sfx/tap",select:"sfx/select",back:"sfx/back",switch:"sfx/switch",lift:"sfx/lift",upgrade:"sfx/upgrade",throttle:"sfx/throttle",count:"sfx/count",go:"sfx/go",launch:"sfx/launch",roll:"sfx/roll",land:"sfx/land",trick:"sfx/trick",combo:"sfx/combo",miss:"sfx/miss",finish:"sfx/finish",closePass:"sfx/close-pass",horn:"horn-tap",impact:"body-hit",brake:"brake-chirp",gate:"relay-chime"},Fo=class{constructor(e){z(this,"voices",new Map);z(this,"effects",new Map);z(this,"played",new Map);z(this,"active",new Set);z(this,"phase","menu");z(this,"foreground",!0);z(this,"started",!1);z(this,"musicReady",!1);z(this,"loading",!1);z(this,"muted",!1);z(this,"lastMix",0);z(this,"rpm",1);z(this,"lastGear",0);z(this,"shiftTime",0);z(this,"duckUntil",0);z(this,"skidGain",0);z(this,"changed");this.changed=e;try{this.muted=!!wx.getStorageSync("afterglow.audio.muted")}catch(t){}}get on(){return!this.muted}voice(e){let t=this.voices.get(e);return t||(t=wx.createInnerAudioContext(),t.src=dy[e],this.voices.set(e,t)),t}sync(){var i;let e=this.foreground&&this.started&&!this.muted,t=this.phase==="menu"||this.phase==="garage"?this.phase:null;e&&t&&!this.musicReady&&!this.loading&&(this.loading=!0,wx.loadSubpackage({name:"music",success:()=>{this.musicReady=!0,this.sync()},fail:r=>console.warn("\u80CC\u666F\u97F3\u4E50\u5206\u5305\u52A0\u8F7D\u5931\u8D25",r.errMsg),complete:()=>{this.loading=!1}}));let n=e?t&&this.musicReady?[t]:this.phase==="running"?["motor","road","traffic"]:[]:[];n.includes("motor")&&this.active.has("skid")?n.push("skid"):this.skidGain=0;for(let r of this.active)n.includes(r)||((i=this.voices.get(r))==null||i.stop(),this.active.delete(r));for(let r of n){if(this.active.has(r))continue;let a=this.voice(r);a.loop=!0,a.volume=t?.31:r==="motor"?.13:0,a.play(),this.active.add(r)}}activate(){this.started||(this.started=!0,this.sync(),this.muted||(this.effect("tap"),this.effect("select")))}toggle(){this.muted=!this.muted;try{wx.setStorageSync("afterglow.audio.muted",this.muted)}catch(e){}this.started=!0,this.stopShots(),this.sync(),this.muted||this.ui("select"),this.changed()}stopShots(){for(let[e,t]of this.effects)this.played.has(e)&&t.stop();this.played.clear(),this.duckUntil=0}setForeground(e){this.foreground=e,e||this.stopShots(),this.sync()}enter(e){let t=this.phase;this.phase=e,this.stopShots(),this.sync(),e==="running"?(this.lastMix=this.lastGear=this.shiftTime=0,this.shot("go",.29)):e==="countdown"?this.count():e==="paused"||e==="menu"?this.ui("back"):e==="garage"?this.ui(t==="menu"?"select":"back"):e==="over"&&this.shot("finish",.36)}effect(e){let t=this.effects.get(e);if(t)this.effects.delete(e);else{if(this.effects.size>=7){let n=this.effects.keys().next().value;this.effects.get(n).destroy(),this.effects.delete(n),this.played.delete(n)}try{t=wx.createInnerAudioContext({useWebAudioImplement:!0})}catch(n){t=wx.createInnerAudioContext()}t.src="runtime/assets/"+py[e]+".wav"}return this.effects.set(e,t),t}shot(e,t,n=1,i=45){if(!this.started||!this.foreground||this.muted)return;let r=Date.now(),a=this.played.get(e);if(a!==void 0&&r>=a&&r-a<i)return;let o=this.effect(e);a!==void 0&&o.stop(),o.volume=t,o.playbackRate=n,o.play(),this.played.set(e,r)}ui(e){e!=="silent"&&this.shot(e,e==="switch"?.27:.25)}control(e){this.phase!=="running"&&this.phase!=="countdown"||(e==="gas"?this.shot("throttle",.24,1,120):e==="brake"?this.shot("brake",.33,1,90):this.shot("switch",.16,e==="left"?1.1:1.22,65))}garageLift(){this.shot("lift",.25,1,300)}purchase(e){this.shot(e?"upgrade":"miss",.32)}count(e=!1){this.shot("count",e?.19:.29,e?1.22:1,350)}horn(){this.phase==="running"&&this.shot("horn",.34,1,160)}gate(e){if(!e){this.shot("miss",.22);return}this.shot(e===6?"combo":"gate",.32),this.duckUntil=Date.now()+260}launch(e){let t=Math.max(0,Math.min(1,(e-22)/26));this.shot("launch",.46+.12*t,.93+.18*t)}roll(){this.shot("roll",.33)}milestone(){this.shot("upgrade",.26,1.15)}closePass(){this.shot("closePass",.52,1,160),this.duckUntil=Date.now()+340}land(e,t){this.shot("land",.41),t&&this.shot("trick",e?.36:.24,e?1.18:.9),this.duckUntil=Date.now()+300}impact(e){this.shot("impact",e?.72:.34,e?1:.8,135)}mixSkid(e,t,n,i,r){let a=Math.min(1,Math.max(0,(e-3)/41)),o=t?.41*a**.7:0,l=this.active.has("skid");if(!l&&(!o||n))return;let c=this.voice("skid"),h=1-Math.exp(-Math.max(40,i)/(t?72:36));if(this.skidGain+=(o-this.skidGain)*h,n||!a||!t&&this.skidGain<.012){this.skidGain=0,c.stop(),this.active.delete("skid");return}c.playbackRate=.71+.43*a,c.volume=this.skidGain*r,l||(c.loop=!0,c.play(),this.active.add("skid"))}update(e,t,n){var x;if(!this.active.has("motor"))return;let i=Date.now(),r=i-this.lastMix;if(this.lastMix&&r>=0&&r<40)return;let a=((x=e.jump)==null?void 0:x.phase)==="air",o=e.bulletTime,l=Math.min(5,Math.floor(e.speed/12)+1);this.lastGear&&l>this.lastGear&&t>0&&!a&&(this.shiftTime=i);let c=this.shiftTime?Math.max(0,1-Math.abs(i-this.shiftTime)/150):0,h=.75+e.speed*.012+(e.speed-(l-1)*12)*.034+(t>0?.16:0);this.rpm+=(Math.min(1.97,h)-this.rpm)*(this.lastMix&&r>0?1-Math.exp(-r/85):1),this.lastGear=l,this.lastMix=i;let u=1-.36*Math.max(0,Math.min(1,(this.duckUntil-i)/160));this.mixSkid(e.speed,t<0,a,r,u);let f=this.voice("motor");f.volume=(.12+Math.max(0,t)*.085+e.speed*65e-5)*u*(a?.68:1)*(1-.42*c),f.playbackRate=Math.max(.55,this.rpm*(1-.17*o)*(e.playerModel==="trail"?.89:1));let d=this.voice("road");d.volume=Math.min(.21,e.speed*.0043)*(1+n*.42)*(a?.08:1)*u,d.playbackRate=.77+Math.min(1,e.speed/60)*.57;let g=0;for(let m of e.traffic)Math.abs(m.z)<16&&(g=Math.max(g,Math.min(1,Math.abs(e.speed-m.speed)/23)/(1+(m.z/3)**2+((m.x-e.x)/4.2)**2)));this.voice("traffic").volume=g*.52*u*(a?.26:1)}dispose(){this.started=!1,this.foreground=!1;for(let e of[...this.voices.values(),...this.effects.values()])e.destroy();this.voices.clear(),this.effects.clear(),this.active.clear(),this.played.clear()}};var $t=1/120,gy=3e3,Id=3,Dd=60,Bo=class{constructor(e,t,n,i,r,a,o){z(this,"input",new ra);z(this,"run",new xr);z(this,"weather",new fr);z(this,"lastSecond");z(this,"view");z(this,"phase","menu");z(this,"audio",new Fo(()=>this.publish()));z(this,"model");z(this,"lift");z(this,"rotation",new ea);z(this,"garageLights",!1);z(this,"garageLoading",!1);z(this,"garageReady",!1);z(this,"workshop",!1);z(this,"foreground",!0);z(this,"resumeTilt",!1);z(this,"loadingModels",new Set);z(this,"failedModels",new Set);z(this,"driveMode","endless");z(this,"previousBest",0);z(this,"profile");z(this,"storageError");z(this,"session",null);z(this,"finalScore",null);z(this,"receipt",null);z(this,"saving",!1);z(this,"saveError","");z(this,"shopping",!1);z(this,"trialReturn",null);z(this,"drivingPaint",null);z(this,"previewPaint");z(this,"ticksLeft",Dd/$t);z(this,"revivesLeft",1);z(this,"startSignal",null);z(this,"signalDeadline",0);z(this,"fadeRemaining",0);z(this,"notice","");z(this,"noticeTimer",0);z(this,"disposed",!1);z(this,"frame",0);z(this,"previous",Date.now());z(this,"accumulator",0);z(this,"previewOffset",0);z(this,"hudElapsed",0);z(this,"onState");z(this,"onTelemetry");z(this,"resume",()=>{this.foreground||this.disposed||(this.foreground=!0,this.previous=Date.now(),this.audio.setForeground(!0),this.resumeTilt&&(this.resumeTilt=!1,this.input.calibrate(e=>{this.notice=e,this.publish()})),this.refreshProfile(),this.frame=requestAnimationFrame(this.draw))});z(this,"suspend",()=>{this.foreground&&(this.foreground=!1,cancelAnimationFrame(this.frame),this.audio.setForeground(!1),this.phase==="garage"&&this.rotation.cancel(Date.now()),this.resumeTilt=this.input.mode==="tilt",this.input.mode!=="manual"&&(this.input.cancelMotion(),this.notice="",this.publish()),this.pause(),this.input.clear())});z(this,"draw",()=>{var l,c,h,u,f,d,g;if(!this.foreground||this.disposed)return;let e=Date.now(),t=Math.min(.12,Math.max(0,(e-this.previous)/1e3));this.previous=e;let n=(this.phase==="revive"||this.phase==="over")&&this.run.impact&&!this.run.wreckSettled;if(this.phase==="running"||this.phase==="impact"||n){if(this.accumulator+=t,this.phase==="running"){this.fadeRemaining=Math.max(0,this.fadeRemaining-t),this.startSignal===0&&e>=this.signalDeadline&&(this.startSignal=null,this.publish());let x=this.input.steering,m=(l=this.run.guide)!=null&&l.aligning?Number(this.input.held("gas")):this.input.pedal,p=Math.ceil(this.ticksLeft*$t);for(;this.accumulator>=$t&&!this.run.crashed&&this.ticksLeft>0;){let{distance:v,x:_,relay:b,stunts:A,jump:w,progress:T}=this.run,{goal:I,closePasses:y}=T,M=(c=w==null?void 0:w.flight)==null?void 0:c.launched,D=Math.abs((h=w==null?void 0:w.roll)!=null?h:0);this.run.step($t*(1-.58*this.run.bulletTime),x,m),!this.trialReturn&&!this.run.crashed&&(y!==T.closePasses?this.audio.closePass():I!==T.goal&&this.audio.milestone());let F=this.run.jump;if(!M&&((u=F==null?void 0:F.flight)!=null&&u.launched)&&this.audio.launch(this.run.speed),(f=F==null?void 0:F.flight)!=null&&f.spin&&D<Math.PI/2&&Math.abs(F.roll)>=Math.PI/2&&this.audio.roll(),this.run.stunts!==A&&this.audio.land(this.run.stunts.rolls>A.rolls,!this.trialReturn),(this.trialReturn||this.driveMode!=="endless")&&this.ticksLeft--,b){let V=this.run.distance>=b.nextDistance,R=b.advance(this.run,v,_,$t);V&&!this.run.crashed&&(this.ticksLeft+=Math.round(R/$t),this.audio.gate(R))}this.accumulator-=$t}if(this.weather.step(t,this.run.distance),this.ticksLeft===0)this.finishRun();else if(this.run.crashed&&this.trialReturn)this.endTrial();else if(this.run.crashed)this.change("impact");else{let v=Math.ceil(this.ticksLeft*$t);v<=3&&v<p&&this.audio.count(!0),this.audio.update(this.run,m,this.weather.rain*(1-this.weather.tunnel))}}else{this.weather.step(t,this.run.distance);let x=(d=this.run.impact)==null?void 0:d.hitCount;for(;this.accumulator>=$t;)this.run.stepImpact($t),this.accumulator-=$t;x!==((g=this.run.impact)==null?void 0:g.hitCount)&&this.audio.impact(!1),this.phase==="impact"&&this.run.impact.time>=1&&(this.revivesLeft>0?this.change("revive"):this.finishRun())}this.hudElapsed+=t,this.hudElapsed>.08&&(this.refreshHud(),this.hudElapsed=0)}else if(this.phase==="countdown"){let x=Math.max(0,Math.ceil((this.signalDeadline-e)/1e3));x===0?(this.signalDeadline=e+550,this.change("running")):x!==this.startSignal&&(this.startSignal=x,this.audio.count(),this.publish())}else if(this.phase==="menu")this.previewOffset+=t*2;else if(this.phase==="garage"){let x=this.lift.displayed,m=this.previewStatus,p=this.lift.moving;this.lift.step(t,this.model,this.modelAvailability,!1),!p&&this.lift.moving&&this.audio.garageLift(),!p&&this.lift.moving&&this.rotation.cancel(e),(x!==this.lift.displayed||m!==this.previewStatus)&&this.publish(),this.lift.moving||this.rotation.step(t,e,!1)}let r=this.phase==="menu",a=this.phase==="running"&&this.fadeRemaining>0?1-.88*Math.sin(Math.PI*(Id-this.fadeRemaining))**2:1,o=this.phase==="garage"?this.garagePaint:r?this.profile.loadouts[this.run.playerModel].paint:this.drivingPaint;this.view.draw(this.run,r?this.previewOffset:this.run.distance,r,t,this.weather,this.phase==="garage"?this.lift.displayed:null,this.rotation.angle+this.lift.yawOffset,this.garageLights,this.lift.depth,this.phase==="revive"||this.phase==="over",a,o?Rn[o].color:null),this.frame=requestAnimationFrame(this.draw)});this.profile=i,this.storageError=r,this.onState=a,this.onTelemetry=o,this.input.subscribe(l=>{var c;!l||(c=this.run.guide)!=null&&c.aligning&&l!=="gas"||this.audio.control(l)}),this.model=this.run.playerModel=n.kind,this.lift=new Qr(this.model),this.view=Td(e,t,n),wx.onHide(this.suspend),wx.onShow(this.resume),this.publish(),this.refreshHud(),this.frame=requestAnimationFrame(this.draw)}get modelAvailability(){return!Zt(this.model)||this.view.hasPlayer(this.model)?"ready":this.failedModels.has(this.model)?"failed":"loading"}get previewStatus(){let e=this.modelAvailability;return e==="ready"&&(this.lift.moving||this.model!==this.lift.displayed)?"switching":e}publish(){this.disposed||this.onState({phase:this.phase,soundOn:this.audio.on,motion:this.input.mode,notice:this.notice,best:this.profile.best[this.driveMode],driveMode:this.driveMode,previousBest:this.previousBest,revivesLeft:this.revivesLeft,startSignal:this.startSignal,clock:this.weather.clock,autoTime:this.weather.autoTime,weather:this.weather.mode,garageModel:this.model,garageLights:this.garageLights,displayedModel:this.lift.displayed,equipped:this.profile.selected,previewStatus:this.previewStatus,workshop:this.workshop,profile:this.profile,storageError:this.storageError,trial:!!this.trialReturn,saving:this.saving,receipt:this.receipt,saveError:this.saveError,shopping:this.shopping,previewPaint:this.garagePaint})}get garagePaint(){return Zt(this.lift.displayed)?this.previewPaint===void 0||this.model!==this.lift.displayed?this.profile.loadouts[this.lift.displayed].paint:this.previewPaint:null}acceptProfile(e){e.revision>=this.profile.revision&&(this.profile=e),this.storageError=""}async refreshProfile(){try{this.acceptProfile(await da())}catch(e){this.storageError=e instanceof Error?e.message:String(e)}this.publish()}refreshHud(){var a;let{distance:e,passes:t,speed:n,impact:i,stunts:r}=this.run;this.onTelemetry({distance:Math.floor(e),passes:t,relay:this.run.relay,stunts:r,road:this.weather.road,rampAhead:this.run.rampAhead,progress:this.run.progress,guide:this.run.guide,stuntVisible:!!((a=this.run.jump)!=null&&a.flight||this.run.lastStunt),clock:this.weather.clock,secondsLeft:Math.ceil(this.ticksLeft*$t),weather:this.weather.kind,speed:Math.round(3.6*(i?Math.hypot(i.forward,i.vx):n))})}change(e){let t=this.phase==="countdown"&&e==="running";this.phase=e,this.audio.enter(e),e==="impact"&&this.audio.impact(!0),t||(this.input.clear(),this.run.braking=!1),e!=="countdown"&&(this.startSignal=t?0:null),this.notice="",clearTimeout(this.noticeTimer),this.publish(),this.refreshHud()}async start(e=!1,t=!1){if(!["menu","garage","over","paused"].includes(this.phase)||this.saving||this.shopping||this.garageLoading)return;if(this.input.mode==="waiting"&&this.input.cancelMotion(),this.phase==="paused"&&!e){this.beginCountdown();return}if(this.trialReturn)return;let n=this.profile.selected;if(!sn(this.profile,n)||this.phase==="garage"&&(this.model!==n||this.previewStatus!=="ready"))return;if(!this.view.hasPlayer(n)){let a=this.phase;if(await this.loadModel(n),this.disposed||a!==this.phase||this.profile.selected!==n||!this.view.hasPlayer(n))return}let i=Math.random(),r=Date.now()^i*4294967296;this.session={runId:Date.now().toString(36)+"-"+i.toString(36).slice(2),version:5,mode:this.driveMode,vehicle:n},this.finalScore=this.receipt=null,this.saveError="",this.run.playerModel=n,this.run.tuning=mr(n,this.profile.loadouts[n]),this.drivingPaint=this.profile.loadouts[n].paint,this.previousBest=this.profile.best[this.driveMode],this.run.reset(this.driveMode==="relay",t,r),this.weather.reset(new zi(r,t,this.lastSecond)),this.lastSecond=this.weather.road.next.id,this.ticksLeft=(this.run.relay?20:Dd)/$t,this.revivesLeft=1,this.fadeRemaining=0,this.accumulator=0,this.previous=Date.now(),this.change("running")}pause(){(this.phase==="running"||this.phase==="countdown")&&this.change("paused")}beginCountdown(e=gy){this.previous=Date.now(),this.accumulator=0,this.signalDeadline=this.previous+e,this.startSignal=e/1e3,this.change("countdown")}revive(){this.phase!=="revive"||this.revivesLeft<1||(this.revivesLeft--,this.run.revive(),this.fadeRemaining=Id,this.beginCountdown(1e3))}declineRevive(){this.phase==="revive"&&this.finishRun()}chooseDriveMode(e){this.phase==="menu"&&(this.driveMode=e,this.publish())}useManualControls(){this.input.cancelMotion(),clearTimeout(this.noticeTimer),this.notice="",this.publish()}calibrate(){if(!["menu","over","paused"].includes(this.phase))return;let e=this.phase==="over";clearTimeout(this.noticeTimer),this.notice="\u4FDD\u6301\u81EA\u7136\u63E1\u59FF\uFF0C\u6B63\u5728\u6821\u51C6\u4F53\u611F\u2026",this.input.calibrate(t=>{e&&this.start(),this.notice=t,this.publish(),this.noticeTimer=setTimeout(()=>{this.notice="",this.publish()},3600)}),this.publish()}async openGarage(e=!1){if(!(this.phase!=="menu"&&this.phase!=="over"||this.saving||this.garageLoading)){if(!this.garageReady){let t=this.phase;this.garageLoading=!0,wx.showLoading({title:"\u6B63\u5728\u52A0\u8F7D\u8F66\u5E93",mask:!0});try{await rr("garage"),this.garageReady=!0}catch(n){console.warn("\u8F66\u5E93\u5206\u5305\u52A0\u8F7D\u5931\u8D25",n)}finally{this.garageLoading=!1,wx.hideLoading()}if(this.disposed||!this.foreground||this.phase!==t)return;if(!this.garageReady){wx.showToast({title:"\u8F66\u5E93\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",icon:"none"});return}}this.input.mode==="waiting"&&this.input.cancelMotion(),this.model=this.profile.selected,this.previewPaint=void 0,this.lift=new Qr(this.model),this.rotation=new ea,this.garageLights=!0,this.workshop=e,this.change("garage"),this.inspectModel(this.model),this.refreshProfile()}}beginGarageDrag(e){this.phase==="garage"&&!this.lift.moving&&this.rotation.beginDrag(e)}endGarageDrag(e,t){this.rotation.endDrag(e,t&&!this.lift.moving)}setGarageLights(e){this.phase==="garage"&&(this.garageLights=e,this.publish())}rotateGarage(e,t){this.phase!=="garage"||this.lift.moving||this.rotation.rotateBy(e,t!=null?t:Date.now(),t!==void 0)}async inspectModel(e){this.phase!=="garage"||this.workshop||(this.previewPaint=void 0,this.notice="",this.model=e,this.publish(),Zt(e)&&await this.loadModel(e))}async loadModel(e){if(!(this.view.hasPlayer(e)||this.loadingModels.has(e))){this.failedModels.delete(e),this.loadingModels.add(e),this.publish();try{let t=await No(e);this.disposed?bh(t.model):this.view.addPlayer(t)}catch(t){this.disposed||(console.error(t),this.failedModels.add(e),this.phase!=="garage"&&this.profile.selected===e&&(this.notice="\u8F66\u8F86\u6A21\u578B\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"))}finally{this.loadingModels.delete(e),this.disposed||this.publish()}}}setWorkshop(e){this.phase!=="garage"||this.shopping||!Zt(this.model)||this.previewStatus!=="ready"||!sn(this.profile,this.model)||(this.workshop=e,this.previewPaint=void 0,this.notice="",this.publish())}previewColor(e){this.phase!=="garage"||!Zt(this.model)||this.previewStatus!=="ready"||!this.workshop&&e&&nn.indexOf(e)>this.profile.loadouts[this.model].levels.paintwork||(this.previewPaint=e,this.notice="",this.publish())}async shop(e,t){if(this.phase!=="garage"||this.shopping||this.storageError||this.previewStatus!=="ready"||e!==this.lift.displayed)return!1;this.shopping=!0,this.publish();try{if(this.acceptProfile(await Kh(e,t)),this.phase==="garage"){this.audio.purchase(!0);let n=Sn[e].name;t.type==="upgrade"?this.notice="":t.type==="paint"?this.notice=n+" \xB7 \u5DF2\u5E94\u7528"+(t.color?Rn[t.color].name:"\u539F\u5382\u8F66\u6F06"):this.notice=n+(t.type==="buyCar"?" \u5DF2\u8D2D\u4E70":" \u5DF2\u9009\u7528")}return!0}catch(n){return this.audio.purchase(!1),await this.refreshProfile(),this.notice=n instanceof Error?n.message:String(n),!1}finally{this.shopping=!1,this.publish()}}startTrial(e){if(this.phase!=="garage"||this.shopping||this.model!==e||this.previewStatus!=="ready"||sn(this.profile,e))return;this.trialReturn={run:this.run,weather:this.weather};let t=4617;this.run=new xr(()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296),this.run.roadEvents=null,this.run.playerModel=e,this.run.tuning=mr(e,this.profile.loadouts[e]),this.drivingPaint=this.garagePaint,this.weather=new fr,this.weather.choose("clear"),this.ticksLeft=30/$t,this.accumulator=this.fadeRemaining=0,this.session=null,this.previous=Date.now(),this.change("running")}endTrial(){this.trialReturn&&(this.input.mode==="waiting"&&this.input.cancelMotion(),this.run=this.trialReturn.run,this.weather=this.trialReturn.weather,this.trialReturn=null,this.change("garage"),this.refreshProfile())}closeGarage(){this.phase!=="garage"||this.shopping||(this.view.hasPlayer(this.profile.selected)&&(this.run.playerModel=this.profile.selected),this.run.reset(),this.weather.reset(),this.change("menu"))}returnToMenu(){this.phase!=="over"&&this.phase!=="paused"||this.saving||this.trialReturn||(this.input.cancelMotion(),this.run.reset(),this.weather.reset(),this.change("menu"))}finishRun(){var e,t;if(this.trialReturn){this.endTrial();return}!this.session||this.finalScore||(this.finalScore={...this.session,distance:this.run.distance,passes:this.run.passes,gates:(t=(e=this.run.relay)==null?void 0:e.passed)!=null?t:0,stunts:this.run.stunts,closePasses:this.run.progress.closePasses,goldenPasses:this.run.progress.goldenPasses,finishedAt:Date.now()},this.change("over"),this.saveResult())}async saveResult(){if(!(this.phase!=="over"||this.saving||this.receipt||!this.finalScore)){this.saving=!0,this.saveError="",this.publish();try{let{profile:e,result:t}=await Zh(this.finalScore);this.acceptProfile(e),this.receipt=t}catch(e){this.saveError=e instanceof Error?e.message:String(e)}finally{this.saving=!1,this.publish()}}}setTime(e){if(e==="auto")this.weather.setTime(null);else{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(e))return;let[t,n]=e.split(":").map(Number);this.weather.setTime(t*60+n)}this.publish(),this.refreshHud()}setWeather(e){this.weather.choose(e),this.publish(),this.refreshHud()}dispose(){cancelAnimationFrame(this.frame),this.disposed=!0,wx.offShow(this.resume),wx.offHide(this.suspend),this.audio.dispose(),this.input.dispose(),clearTimeout(this.noticeTimer),this.view.dispose()}};function Tn(s){function e(a,o,l,c,h,u,f){s.beginPath(),s.moveTo(a+h,o),s.lineTo(a+l,o),s.lineTo(a+l-h,o+c),s.lineTo(a,o+c),s.closePath(),s.fillStyle=u,s.fill(),f&&(s.strokeStyle=f,s.lineWidth=1,s.stroke())}function t(a,o,l,c){s.beginPath(),s.moveTo(a,o-l),s.lineTo(a+l*.7,o),s.lineTo(a-l*.28,o+l),s.lineWidth=l*.48,s.strokeStyle=c,s.stroke()}function n(a,o){for(let l=0;l<3;l++)e(a+l*8,o,10,13,5,["#ff7550","#ffa655","#ffca73"][l])}function i(a,o,l,c=10,h=!1){s.save(),s.clip(),s.translate(a-7*c,o),s.transform(1,0,-.26,1,0,0);for(let u=0;u<8;u++){s.fillStyle="rgba("+(h?"215,236,255":"177,74,26")+","+.025*u+")";for(let f=u%2;f*c<l;f+=2)s.fillRect(u*c,f*c,c,c)}s.restore()}function r(a,o,l){let c=Math.min(o/650,l/330,1.65),h=(l-330*c)/2,u=s.createLinearGradient(0,0,355*c,0);u.addColorStop(0,"rgba(9,22,34,.98)"),u.addColorStop(1,"rgba(13,34,46,.92)");let f=365*c,d=35*c;return e(a.x-d,a.y,f-a.x+d,a.h,d,u),e(f-d,a.y,d+3,a.h,d,"#ffb34f"),e(f-d+6,a.y,d+2,a.h,d,"rgba(255,145,66,.6)"),s.translate(0,h),s.scale(c,c),{scale:c,top:h}}return{band:e,chevron:t,stripes:n,checks:i,sidePanel:r}}var ls=Object.keys(Sn),Th={sedan:[4.17,1.93,1.39],trail:[3.55,2,2.13],truck:[7.3,2.35,3.12],ambulance:[5.9,2.35,2.79],carrier:[7.8,2.35,bt.frontHeight]},xy=[0,1,2].map(s=>Math.max(...ls.map(e=>Th[e][s]))),jt="#fff6df",ar="#c0cbd0",un="#ffca73",fn="#12232e",as="#53636e",os="#203431",zn="#526057",Lt=(s,e,t,n)=>({x:s,y:e,w:t,h:n}),wh=s=>Math.round(tl(s)*3.6);function Ud(s,e,t,n){let i=Math.min(142,Math.max(88,s*.135)),r=n?Math.min(350,Math.max(228,s*.34)):Math.min(242,Math.max(150,s*.22)),a=n?Math.min(90,Math.max(64,e*.19)):64,o=n?0:i+8;return{header:t,roster:i,inspector:r,bottom:a,stage:Lt(o,t,s-r-8-o,e-t-a)}}var ko=class{constructor(e,t,n){z(this,"c",e);z(this,"invalidate",t);z(this,"action",n);z(this,"images",new Map);z(this,"loaded",!1);z(this,"part",null);z(this,"graphics");this.graphics=Tn(e)}reset(e=null){this.part=e}load(){if(!this.loaded){this.loaded=!0;for(let e of[...ls,"workshop-parts"]){let t=wx.createImage();t.onload=()=>{this.images.set(e,t),this.invalidate()},t.src="garage/"+e+(e==="workshop-parts"?".jpg":".png")}}}plate(e,t,n,i,r=3){let a=this.c,{x:o,y:l,w:c,h}=e;if(a.beginPath(),a.moveTo(o+r,l),a.arcTo(o+c,l,o+c,l+h,r),a.arcTo(o+c,l+h,o,l+h,r),a.arcTo(o,l+h,o,l,r),a.arcTo(o,l,o+c,l,r),a.closePath(),i){let u=a.createLinearGradient(o,l,o+c,l+h);u.addColorStop(0,t),u.addColorStop(1,i),a.fillStyle=u}else a.fillStyle=t;a.fill(),n&&(a.strokeStyle=n,a.lineWidth=1,a.stroke())}text(e,t,n,i,r=jt,a=!1,o="left"){let l=this.c;l.textAlign=o,l.textBaseline="middle",l.font=(a?"bold ":"")+i+"px sans-serif",l.fillStyle=r,l.fillText(e,t,n)}rule(e,t,n,i,r){this.c.fillStyle=r,this.c.fillRect(e,t,n,i)}title(e,t,n,i,r=jt,a=!1){let o=this.c;o.save(),o.translate(t,n),o.transform(1,0,-.14,1,0,0),this.text(e,0,0,i,r,!0,a?"center":"left"),o.restore()}tab(e,t){let{x:n,y:i,w:r,h:a}=e,{band:o,checks:l}=this.graphics,c=this.c.createLinearGradient(n,i,n+r,i+a);c.addColorStop(0,t?"#fff4cb":"rgba(34,52,65,.96)"),c.addColorStop(1,t?"#ffb24f":"rgba(11,25,36,.94)"),o(n,i,r,a,9,c,t?"#fff0bb":as),t&&(l(n+r,i,a,7),o(n,i+a-3,r-8,3,1,"#ff7c3c"))}button(e,t,n,i=!1,r=!1,a="tap"){let{x:o,y:l,w:c,h}=t,{band:u,chevron:f}=this.graphics,d=i&&!!n,g=d&&h>=40&&e.length<=5,x=Math.round(h*.24),m=this.c.createLinearGradient(o,l,o,l+h);m.addColorStop(0,d?"#ffe491":"#243c4a"),m.addColorStop(1,d?"#ff9a39":fn),d&&u(o,l+2,c,h-2,x,"#cf572d"),u(o,l,c,d?h-3:h,x,n?m:r?"#dad9cc":"#23333f",d?"#ffefa7":as);let p=l+h/2-(d?1:0);g&&(f(o+c-36,p,9,"#ba632a"),f(o+c-26,p,9,fn)),this.title(e,o+c/2-(g?12:0),p,g?19:14,n?i?fn:jt:r?zn:ar,!0),n&&this.action(e,t,n,a)}drawWallet(e,t,n){let i=e+" \u91CC\u7A0B\u5E01";this.c.font="bold 14px sans-serif";let r=Math.ceil(this.c.measureText(i).width)+22,a=t-r;return this.plate(Lt(a,n-15,r,30),"#102127","#89714c"),this.text(i,a+r/2,n,14,"#ffda9e",!0,"center"),a}draw(e,t,n,i,r,a,o,l,c,h){this.load(),this.rule(-l,-c,h,r.header+c-4,"rgba(10,24,35,.95)"),this.rule(-l,r.header-4,h,1,"#465866");let u=Sn[t.displayedModel].name;this.graphics.stripes(6,o-7),this.title(t.workshop?u+" / \u6539\u88C5":"\u8F66\u5E93",40,o,20);let f=this.drawWallet(t.profile.balance,a,o);this.button(t.workshop?"\u8FD4\u56DE\u8F66\u5E93":"\u8FD4\u56DE\u4E3B\u83DC\u5355",Lt(f-112,o-16,104,32),t.shopping?null:()=>t.workshop?e.setWorkshop(!1):e.closeGarage(),!1,!1,"back"),t.workshop&&Zt(t.displayedModel)?this.workshop(e,t,t.displayedModel,n,i,r):this.showroom(e,t,n,i,r)}badge(e,t,n){let i=this.c;i.save(),i.translate(e,t),i.fillStyle=fn,i.beginPath(),i.arc(0,0,8,0,2*Math.PI),i.fill(),i.strokeStyle=i.fillStyle=n?un:ar,i.lineWidth=1.4,n?(i.beginPath(),i.arc(0,-1,2.5,Math.PI,2*Math.PI),i.stroke(),i.fillRect(-4,-1,8,6)):(i.beginPath(),i.moveTo(-5,0),i.quadraticCurveTo(0,-7,5,0),i.quadraticCurveTo(0,7,-5,0),i.stroke(),i.beginPath(),i.arc(0,0,1.6,0,2*Math.PI),i.fill()),i.restore()}showroom(e,t,n,i,r){let{stage:a,roster:o,header:l,inspector:c}=r,h=t.displayedModel,u=Zt(h)?h:null,f=t.previewStatus==="ready"&&t.garageModel===h&&!t.shopping,d=u&&sn(t.profile,u),g=Math.min(82,(i-l-24-8)/5),x=l+(i-l-(5*g+24))/2;ls.forEach((D,F)=>{let V=x+F*(g+6),R=D===t.garageModel,L=Lt(0,V,o,g),C=Zt(D)&&!sn(t.profile,D),N=!Zt(D);this.tab(L,R);let U=this.images.get(D);if(U){let H=Math.min((o-17)/U.width,(g-20)/U.height),G=o/2+(N||C?-3:2);this.c.globalAlpha=N&&!R?.78:1,this.c.drawImage(U,G-U.width*H/2,V+(g-15-U.height*H)/2,U.width*H,U.height*H),this.c.globalAlpha=1}(C||N)&&this.badge(o-13,V+11,C),this.text(Sn[D].name,o/2-3,V+g-11,12,R?fn:jt,!0,"center"),this.action("model-"+D,L,()=>{e.inspectModel(D)})});let m=t.previewStatus==="failed"?"\u6A21\u578B\u52A0\u8F7D\u5931\u8D25":t.previewStatus==="loading"?"\u6A21\u578B\u52A0\u8F7D\u4E2D":t.previewStatus==="switching"?"\u5C55\u53F0\u6362\u8F66\u4E2D":h===t.equipped?"\u5F53\u524D\u9A7E\u9A76\u8F66\u8F86":u?d?"\u5DF2\u89E3\u9501":"\u5F85\u89E3\u9501":"\u516C\u8DEF\u8F66\u6D41\u8F66\u578B";this.title(Sn[h].name,a.x+12,l+22,26);let p=f&&h===t.equipped?"#87f3cc":un;this.graphics.band(a.x+12,l+42,10,8,3,p),this.text(m,a.x+28,l+46,12,p,!0);for(let D of[-1,1]){let F=D<0?a.x+20:a.x+a.w-20,V=a.y+a.h*.54,R=this.c;R.save(),R.translate(F,V),R.scale(D,1),this.graphics.chevron(-2,0,11,un),R.restore(),this.action(D<0?"\u4E0A\u4E00\u8F86":"\u4E0B\u4E00\u8F86",Lt(F-21,V-24,42,48),()=>{e.inspectModel(ls[(ls.indexOf(t.garageModel)+D+ls.length)%ls.length])})}let v=n-c,_=u?156:128,b=l+Math.max(4,(i-l-112-_)/2);this.plate(Lt(v,b,c,_),"rgba(20,38,51,.97)",as,"rgba(11,25,36,.94)",2),this.graphics.band(v,b,c,33,0,"#263c49"),this.graphics.checks(n,b,33,7,!0),this.rule(v,b,3,33,un),this.title("\u8F66\u8EAB\u5C3A\u5BF8",v+12,b+17,16),["\u8F66\u957F","\u8F66\u5BBD","\u8F66\u9AD8"].forEach((D,F)=>{let V=b+48+28*F;this.text(D,v+12,V,12,ar),this.text(Th[h][F].toFixed(2)+" m",n-12,V,14,jt,!0,"right");let R=c-24;this.rule(v+12,V+10,R,4,"#405464"),this.rule(v+12,V+10,R*Th[h][F]/xy[F],4,un);for(let L=1;L<16;L++)this.rule(v+12+L*R/16-1,V+10,2,4,fn)}),u&&(this.text("\u539F\u5382\u5236\u52A8",v+12,b+137,12,ar),this.text(ds(u,"brake",0)+" m/s\xB2",n-12,b+137,13,jt,!0,"right"));let A=u?nn.slice(0,t.profile.loadouts[u].levels.paintwork+1):[],w=u?Math.max(232,A.length*30+128):128,T=a.x+(a.w-w)/2,I=i-54;if(f){let D=a.x+a.w/2;this.text("\u62D6\u52A8\u65CB\u8F6C",D,I-12,12,jt,!0,"center");for(let F of[-1,1])this.c.save(),this.c.translate(D+F*37,I-12),this.c.scale(F,1),this.graphics.chevron(0,0,5,un),this.c.restore()}if(this.graphics.band(T,I,w,50,10,"rgba(12,27,38,.94)",as),u){let D=A.length===1;this.text("\u8F66\u6F06\u9884\u89C8",T+(D?48:16),I+14,12,jt,!0),this.text(t.previewPaint?Rn[t.previewPaint].name:"\u539F\u5382",T+(D?48:76),I+(D?34:14),12,un),D?this.plate(Lt(T+16,I+12,25,25),u==="sedan"?"#ffb42c":"#70cbb0",jt,void 0,12):A.forEach((F,V)=>this.swatch(T+14+V*30,I+23,25,F,t.previewPaint===F,f?()=>e.previewColor(F):null))}let y=T+w-106;u&&this.rule(y-10,I+9,1,32,as),this.text("\u706F\u5149\u9884\u89C8",y,I+25,12,jt,!0),this.plate(Lt(y+55,I+15,34,20),t.garageLights?un:"#39474e",as,void 0,10),this.plate(Lt(y+(t.garageLights?72:58),I+18,14,14),t.garageLights?fn:ar,void 0,void 0,7),this.action("\u706F\u5149\u9884\u89C8",Lt(y-8,I,106,50),()=>e.setGarageLights(!t.garageLights),"switch");let M=Lt(v,i-46,c,46);if(t.previewStatus==="failed")this.button("\u91CD\u65B0\u52A0\u8F7D\u6A21\u578B",M,()=>{e.inspectModel(t.garageModel)});else if(!f)this.button(t.shopping?"\u6B63\u5728\u4FDD\u5B58\u2026":m,M,null);else if(!u)this.button("\u4EC5\u4F9B\u9884\u89C8",M,null);else if(d)this.button("\u6539\u88C5\u4E0E\u8F66\u6F06",Lt(v,i-92,c,38),()=>e.setWorkshop(!0)),this.button(t.equipped===u?"\u5F00\u59CB\u9A7E\u9A76":"\u9009\u7528\u6B64\u8F66",M,t.equipped===u?()=>{e.start()}:t.storageError?null:()=>{e.shop(u,{type:"selectCar"})},!0);else{let D=di[u],F=D-t.profile.balance;this.button("\u8BD5\u9A7E 30 \u79D2",Lt(v,i-106,c,36),()=>e.startTrial(u)),this.text("\u89E3\u9501"+Sn[u].name+" \xB7 "+D+" \u5E01",v+c/2,i-58,12,jt,!0,"center"),this.button(F>0?"\u8FD8\u5DEE "+F+" \u91CC\u7A0B\u5E01":"\u8D2D\u4E70 \xB7 "+D+" \u91CC\u7A0B\u5E01",M,F>0||t.storageError?null:()=>{e.shop(u,{type:"buyCar"})},!0)}}swatch(e,t,n,i,r,a){let o=Lt(e,t,n,20);if(this.plate(o,i?Rn[i].color:"#29363c",r?un:as,void 0,3),r){let l=this.c;l.save(),l.lineWidth=2.4,l.strokeStyle=i==="ivory"||i==="gold"||i==="mint"?fn:jt,l.beginPath(),l.moveTo(e+n/2-5,t+10),l.lineTo(e+n/2-1,t+14),l.lineTo(e+n/2+6,t+6),l.stroke(),l.restore()}a&&this.action("paint-"+(i||"factory"),o,a,"select")}workshop(e,t,n,i,r,a){let{inspector:o,bottom:l,header:c}=a,h=t.profile.loadouts[n],u=this.part,f=T=>{this.part=T,e.previewColor()},d=Math.min(u?234:202,r-c-l-8),g=i-o,x=c+(r-c-l-d)/2,m=12,p=o-2*m;if(this.plate(Lt(g,x,o,d),"#faf6ed","#a29e8f","#eae3d1",1),this.graphics.band(g,x,o,29,0,fn),this.graphics.checks(i,x,29,7,!0),this.rule(g,x,3,29,un),this.text(u?Sn[n].name:"\u6539\u88C5\u603B\u89C8",g+m,x+15,13,un,!0),u){let T=Lt(i-76,x,76,31);this.text("\u2190 \u603B\u89C8",T.x+T.w/2,T.y+15,13,jt,!0,"center"),t.shopping||this.action("\u603B\u89C8",T,()=>f(null),"back")}let v=u?h.levels[u]:0,_=v>=En;if(this.title(u?dr[u]+"\u5347\u7EA7":Sn[n].name,g+m,x+45,21,os),this.rule(g+m,x+60,p,1,"#a7a89e"),u){let T=_?v:v+1,I=Wn[v],y=!t.shopping&&!t.storageError,M=u==="paintwork",D=H=>x+62+(d-64)*H,F=M&&d<218,V=F?x+77:D(.22),R=F?51:0;if(this.text("\u5F53\u524D\u7B49\u7EA7",g+m,F?V:D(.07),11,zn),this.text("Lv."+v,g+m+R,V,F?16:20,os,!0),!_){let H=g+m+p*.55;this.text("\u2192",g+o/2,V,16,zn,!1,"center"),this.text("\u76EE\u6807\u7B49\u7EA7",H,F?V:D(.07),11,zn),this.text("Lv."+T,H+R,V,F?16:20,"#90500e",!0)}let L=F?x+99:D(.38);this.text(M?_?"\u5DF2\u89E3\u9501":"\u5347\u7EA7\u89E3\u9501":nl[u],g+m,L,12,zn);let C=nn[T],N=M?C?Rn[C].name:"\u539F\u5382\u8F66\u6F06":ds(n,u,v)+(_?"":" \u2192 "+ds(n,u,T))+(u==="steering"?" /\u79D2":" m/s\xB2");if(this.text(N,i-m,L,13,os,!0,"right"),u==="engine"){let H=wh(v)+(_?"":" \u2192 "+wh(T))+" km/h";this.text("\u6781\u901F",g+m,D(.53),12,zn),this.text(H,i-m,D(.53),13,os,!0,"right")}if(M){let H=(p-20)/6;nn.forEach((Y,J)=>this.swatch(g+m+J*(H+4),L+12,H,Y,t.previewPaint===Y,t.shopping?null:()=>e.previewColor(Y)));let G=t.previewPaint,K=nn.indexOf(G)<=v,te=h.paint===G;this.button((K?te?"\u5DF2\u5E94\u7528":"\u5E94\u7528":"Lv."+nn.indexOf(G)+" \u89E3\u9501")+(G?Rn[G].name:"\u539F\u5382\u8F66\u6F06"),Lt(g+m,x+d-32,p,27),K&&!te&&y?()=>{e.shop(n,{type:"paint",color:G})}:null,!1,!0)}else if(T<En){let H=D(u==="engine"?.68:.61);this.text("\u540E\u7EED Lv."+T+" \u2192 Lv."+(T+1),g+m,H,12,zn),this.text(Wn[T]+" \u5E01",i-m,H,13,os,!0,"right")}let U=Lt(g+m,x+d-(M?64:38),p,M?29:32);if(_)this.text("\u5DF2\u8FBE\u6700\u9AD8\u7B49\u7EA7",U.x+p/2,U.y+14,14,zn,!0,"center");else{let H=I-t.profile.balance;this.button(H>0?"\u5347\u7EA7\u9700 "+I+" \u5E01 \xB7 \u8FD8\u5DEE "+H+" \u5E01":"\u5347\u7EA7\u81F3 Lv."+T+" \xB7 "+I+" \u5E01",U,H>0||!y?null:async()=>{await e.shop(n,{type:"upgrade",part:u,level:v})&&M&&this.part===u&&e.previewColor(nn[T])},!0,!0)}}else{let T=(d-64)/5;["brake","steering","engine","topSpeed"].forEach((I,y)=>{let M=x+61+(y+.5)*T,D=I==="topSpeed"?wh(h.levels.engine)+" km/h":ds(n,I,h.levels[I])+(I==="steering"?" /\u79D2":" m/s\xB2");this.text(I==="topSpeed"?"\u6781\u901F":nl[I],g+m,M,13,zn),this.text(D,i-m,M,18,os,!0,"right"),this.rule(g+m,M+T/2,p,1,"#bdbeb0")}),this.text("\u5F53\u524D\u6D82\u88C5",g+m,x+d-T/2,12,zn),this.text(h.paint?Rn[h.paint].name:"\u539F\u5382\u8F66\u6F06",i-m,x+d-T/2,13,os,!0,"right")}let b=r-l+4,A=6,w=(i-A*3)/4;fs.forEach((T,I)=>{let y=Lt(I*(w+A),b+3,w,l-10),M=T===u,D=h.levels[T];this.tab(y,M);let F=this.images.get("workshop-parts"),V=Math.min(y.h-10,w*.35);if(F){let N=F.width/2,U=F.height/2,H=this.c;H.save(),H.beginPath(),H.arc(y.x+11+V/2,y.y+y.h/2,V/2,0,Math.PI*2),H.clip(),H.drawImage(F,I%2*N,Math.floor(I/2)*U,N,U,y.x+11,y.y+(y.h-V)/2,V,V),H.restore()}let R=y.x+V+17,L=y.y+y.h/2;this.text("Lv."+D+" / "+En,R,L-16,11,M?fn:un,!0);let C=Math.min(9,(y.x+w-R-54)/En);for(let N=0;N<En;N++)this.graphics.band(R+40+C*N,L-19,C-1,6,1,N<D?M?fn:un:M?"#d89e52":"#485d68");this.title(dr[T],R,L,16,M?fn:jt),this.text(D===En?"\u5DF2\u6EE1\u7EA7":"\u4E0B\u4E00\u7EA7 \xB7 "+Wn[D]+" \u5E01",R,L+16,11,M?fn:ar),t.shopping||this.action("part-"+T,y,()=>f(T),"select")})}};var Nd="#17232d",zo=312,Ah=112,or=s=>(Math.floor(s/10)/100).toFixed(2);function xt(s,e,t,n,i,r,a="left"){s.font="bold "+i+"px sans-serif",s.textBaseline="middle",s.textAlign=a,s.lineJoin="round",s.strokeStyle=Nd,s.lineWidth=Math.max(3,i*.16),s.strokeText(e,t,n),s.fillStyle=r,s.fillText(e,t,n)}var Go=class{constructor(){z(this,"canvas",Wt());z(this,"c",An(this.canvas));z(this,"texture",new Kt(this.canvas));z(this,"layer",new De(new Mt(2,2),new et({map:this.texture,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1})));this.canvas.width=zo*2,this.canvas.height=Ah*2,this.texture.colorSpace=Qe,this.texture.generateMipmaps=!1,this.texture.minFilter=pt,this.layer.renderOrder=1,this.layer.visible=!1}resize(e,t,n,i,r){this.layer.scale.set(zo*r/e,Ah*r/t,1),this.layer.position.set(2*n/e-1,1-(2*i+Ah*r)/t,0)}draw(e,t){var l;let n=e==null?void 0:e.jump,i=n==null?void 0:n.flight,r=e==null?void 0:e.lastStunt,a=t?0:(l=e==null?void 0:e.progress.closePassLeft)!=null?l:0;if(this.layer.visible=!!(i!=null&&i.launched||r||a>0),!this.layer.visible)return;let o=this.c;if(o.setTransform(1,0,0,1,0,0),o.clearRect(0,0,this.canvas.width,this.canvas.height),o.setTransform(2,0,0,2,zo,0),o.save(),n&&(i!=null&&i.launched)){let c=i.elapsed,h=Math.floor(Math.abs(n.roll)*180/Math.PI),u=(1-c*10%1)**3,f=Math.max(0,1-c%.5/.22)**2,d=38+Math.min(10,c*8)+u*4+f*12;this.score(or(c*1e3),"\u6EDE\u7A7A","\u79D2",d,44-3*u-6*f,c>=1?"#ff9252":"#ffbd47"),this.detail(h?"\u6A2A\u6EDA "+h+"\xB0":"\u5E73\u7A33\u98DE\u8DC3",h>=325?"#80ffd1":"#fff4d7",f)}else if(a>0&&(!r||la-a<1.6-r.remaining))this.closePass(a,!!(e!=null&&e.progress.lastPassGolden));else if(r){let c=1.6-r.remaining,h=Math.max(0,1-c/.32)**2,u=Math.min(1,r.remaining/.35);o.globalAlpha=u,o.translate(0,(u-1)*16),t?xt(o,"\u8BD5\u9A7E\u7279\u6280\u5B8C\u6210",0,40,24,"#81ffd4","center"):this.score("+"+r.coins,"\u7279\u6280","\u91CC\u7A0B\u5E01",46+19*h,40-4*h,"#51f7bd"),this.detail("\u6EDE\u7A7A "+or(r.airtimeMs)+" \u79D2"+(r.rolls?"  \xB7  \u6A2A\u6EDA \xD7"+r.rolls:"  \xB7  \u5E73\u7A33\u843D\u5730"),"#fff4d7",h)}o.restore(),this.texture.needsUpdate=!0}closePass(e,t){let n=this.c,i=la-e,r=Math.min(1,i/.085),a=Math.max(0,i-.085),o=r<1?.42+.84*(1-(1-r)**2):1+.26*Math.exp(-11*a)*Math.cos(30*a),l=1-Math.min(1,e/.22);if(n.globalAlpha=1-l,n.translate(0,43+10*(1-r)-13*l*l),n.rotate(-.065),i<.48){let f=i/.48,d=1-(1-f)**3;n.save(),n.globalAlpha=1-f*f;for(let g of[-1,1])for(let x=0;x<7;x++){let m=g*(39+d*(87+x%3*8)),p=(x-3)*(3+d*10),v=(1-f)*(x%2?35:23);n.fillStyle=["#fffbd4","#ff7934","#ffcf43"][x%3],n.beginPath(),n.moveTo(m,p),n.lineTo(m-g*v,p*.61-3*(1-f)),n.lineTo(m-g*v,p*.61+3*(1-f)),n.fill()}n.restore()}n.scale(o,o),n.transform(1,0,-.15,1,0,0);for(let f of[-1,1])n.save(),n.scale(f,1),n.fillStyle="#ff5a25",n.beginPath(),n.moveTo(50,-14),n.lineTo(109,-22),n.lineTo(89,-4),n.lineTo(115,-7),n.lineTo(78,13),n.lineTo(103,17),n.lineTo(46,20),n.fill(),n.fillStyle="#ffda48",n.beginPath(),n.moveTo(58,-6),n.lineTo(97,-14),n.lineTo(79,1),n.lineTo(101,-1),n.lineTo(55,16),n.fill(),n.restore();n.textAlign="center",n.textBaseline="middle",n.lineJoin="round",n.font="900 36px sans-serif";let c="\u60CA\u9669\u8D85\u8F66";n.lineWidth=9,n.strokeStyle="#141e2e",n.strokeText(c,0,4),n.strokeText(c,0,0),n.lineWidth=2,n.strokeStyle="#df4318",n.strokeText(c,0,4);let h=n.createLinearGradient(0,-16,0,17);h.addColorStop(0,"#ffffff"),h.addColorStop(.47,"#fff7bc"),h.addColorStop(.5,"#ffdb49"),h.addColorStop(1,"#ff9526"),n.fillStyle=h,n.fillText(c,0,0),n.translate(0,31);let u=Math.min(1,Math.max(0,(i-.04)/.12));n.scale(1,.65+.35*u),n.fillStyle="#141e2e",n.fillRect(-50,-11,100,24),n.fillStyle="#ffb32b",n.fillRect(-50,12,100,2),n.fillStyle=t?"#ffdc59":"#80ffdc",n.font="bold 21px sans-serif",n.fillText("+"+5*(t?2:1),-24,1),n.fillStyle="#fff8e3",n.font="bold 15px sans-serif",n.fillText("\u91CC\u7A0B\u5E01",16,1)}score(e,t,n,i,r,a){let o=this.c;o.save(),o.translate(0,r),o.transform(1,0,-.17,1,0,0);let l=o.createLinearGradient(0,-i*.34,0,i*.32);l.addColorStop(0,"#fffce5"),l.addColorStop(.55,a),l.addColorStop(1,a),xt(o,e,0,3,i,Nd,"center"),xt(o,e,0,0,i,l,"center");let c=o.measureText(e).width/2+9;xt(o,t,-c,6,16,"#fff4d7","right"),xt(o,n,c,6,16,"#fff4d7"),o.restore()}detail(e,t,n){let i=this.c;xt(i,e,0,80,17,t,"center");let r=i.measureText(e).width/2+8;for(let a of[-1,1])i.fillStyle="#ffbc59",i.beginPath(),i.moveTo(a*r,78),i.lineTo(a*Math.min(zo/2-2,r+22+12*n),80),i.lineTo(a*r,82),i.fill()}dispose(){this.texture.dispose(),this.layer.material.dispose(),this.layer.geometry.dispose()}};var Fi="#fff6df",Qt="#ffca73",ui="#12232e",Eh=[["endless","\u65E0\u5C3D\u516C\u8DEF","\u6CBF\u6D77\u5CB8\u516C\u8DEF\u5C3D\u53EF\u80FD\u8FDC\u5730\u884C\u9A76"],["timed","\u9650\u65F6\u6311\u6218","60 \u79D2\u5185\u9A76\u51FA\u6700\u8FDC\u91CC\u7A0B"],["relay","\u8FFD\u65F6\u63A5\u529B",20+" \u79D2\u8D77\u6B65\uFF0C\u8FC7\u95E8\u52A0 4 \u79D2\uFF0C\u6BCF\u8FDE\u8FC7 3 \u95E8\u518D\u52A0 2 \u79D2"]];function lr(s,e,t,n,i,r){s.save(),s.translate(t,n),s.scale(i/32,i/32),s.fillStyle=s.strokeStyle=r,s.lineWidth=2.5,s.lineCap="round",s.lineJoin="round";function a(...l){s.beginPath(),s.moveTo(l[0],l[1]);for(let c=2;c<l.length;c+=2)s.lineTo(l[c],l[c+1]);s.stroke()}function o(l,c,h){s.beginPath(),s.arc(l,c,h,0,Math.PI*2),s.stroke()}switch(e){case"endless":s.beginPath(),s.arc(0,-3,10,Math.PI,2*Math.PI),s.fill(),a(-14,0,14,0),a(-5,0,-13,13),a(5,0,13,13),a(0,3,0,4),a(0,9,0,13);break;case"timed":o(0,2,11),a(-3,-14,3,-14),a(0,-14,0,-10),a(8,-6,11,-9),a(0,2,5,-4),s.beginPath(),s.arc(0,2,2,0,Math.PI*2),s.fill();break;case"relay":a(-12,12,-12,-8,-9,-11,-3,-11),a(12,12,12,-8,9,-11,8,-11),s.beginPath(),s.moveTo(0,-12),s.lineTo(6,-12),s.lineTo(1,-2),s.lineTo(8,-2),s.lineTo(-4,14),s.lineTo(-1,3),s.lineTo(-7,3),s.fill();break;case"settings":for(let l of[-1,0,1]){let c=l*10,h=l===0?6:-5;a(-14,c,h-3,c),a(h+3,c,14,c),o(h,c,3)}break;case"restart":s.beginPath(),s.arc(0,0,11,-Math.PI*.77,Math.PI*.98),s.stroke(),a(-8,-14,-9,-6,-1,-5);break;case"home":a(-14,-1,0,-13,14,-1),a(-10,-4,-10,12,-3,12,-3,3,3,3,3,12,10,12,10,-4);break;case"garage":a(-14,12,-14,-6,0,-13,14,-6,14,12),a(-9,10,-9,5,-6,-2,6,-2,9,5,9,10,-9,10),a(-8,4,8,4),a(-7,10,-7,13),a(7,10,7,13);break;case"record":a(-8,-11,8,-11,8,-4),s.beginPath(),s.arc(0,-4,8,0,Math.PI),s.stroke(),a(-8,-4,-8,-11),a(-9,-8,-14,-8,-13,-2,-7,0),a(9,-8,14,-8,13,-2,7,0),a(0,4,0,11),a(-6,12,6,12)}s.restore()}function Od(s,e,t,n,i,r,a){s.save();let o=8,l=s.createLinearGradient(o,0,Math.min(t*.58,380),0);l.addColorStop(0,"rgba(10,21,34,.52)"),l.addColorStop(1,"rgba(10,21,34,0)"),s.fillStyle=l,s.fillRect(i.x,i.y,i.w,i.h);let c=s.createLinearGradient(0,n-106,0,n+4);c.addColorStop(0,"rgba(10,18,30,0)"),c.addColorStop(1,"rgba(10,18,30,.85)"),s.fillStyle=c,s.fillRect(i.x,i.y,i.w,i.h);function h(v,_,b,A,w,T=!1,I=!0,y=!1){s.save(),s.translate(_,b),T&&s.transform(1,0,-.14,1,0,0),s.fillStyle=w,s.font=(I?"bold ":"")+A+"px sans-serif",s.textAlign=y?"center":"left",s.textBaseline="middle",s.fillText(v,0,0),s.restore()}let{band:u,chevron:f,stripes:d,checks:g}=Tn(s);function x(v,_,b,A){let w=r===_;u(b,5,A,36,8,w?Qt:"rgba(13,30,41,.9)","rgba(255,255,255,.33)"),lr(s,v,b+22,23,20,w?ui:Qt),h(_,b+38,24,14,w?ui:Fi),a(_,{x:b,y:1,w:A,h:44},v)}x("settings","\u9A7E\u9A76\u8BBE\u7F6E",o,112),x("garage","\u8F66\u5E93",o+116,84);let m=n-232;d(o+22,m-22),h("\u9A7E\u9A76\u6A21\u5F0F",o+56,m-15,14,Fi,!0),s.fillStyle="rgba(255,245,216,.39)",s.fillRect(o+120,m-16,92,1);for(let[v,[_,b]]of Eh.entries()){let A=_===e.driveMode,w=r===b,T=o+20-v*10,I=m+v*54+(w?2:0),y=A?222:194,M=46,D=s.createLinearGradient(T,I,T+y,I);D.addColorStop(0,A?"#fff4cb":"rgba(13,30,41,.96)"),D.addColorStop(1,A?"#ffbd60":"rgba(16,35,46,.82)"),u(T,I+3,y,M,12,A?"#e16a39":"rgba(14,26,36,.67)"),u(T,I,y,M,12,w?Qt:D,A?"#fff2be":"rgba(255,255,255,.27)"),A&&(g(T+y,I,M),u(T+y-9,I,17,M,12,"#ff8542"),f(T+y-32,I+23,9,ui)),lr(s,_,T+32,I+23,29,A||w?ui:Qt),h(b,T+60,I+24,A?23:19,A||w?ui:Fi,!0),a(b,{x:T,y:m+v*54,w:y+(A?8:0),h:M+3},_)}let p=e.driveMode==="relay";lr(s,"record",o+10,n-47,21,Qt),h(p?"\u8FC7\u95E8\u7EAA\u5F55   "+e.best+" \u9053":"\u4E2A\u4EBA\u7EAA\u5F55   "+e.best+" m",o+28,n-46,16,Qt),h(Eh.find(v=>v[0]===e.driveMode)[2],o,n-19,14,Fi,!1,!1),a("\u5F00\u59CB\u9A7E\u9A76",Fd(s,t,n,"\u5F00\u59CB\u9A7E\u9A76",r),"start"),s.restore()}function Fd(s,e,t,n,i){let{band:r,chevron:a}=Tn(s),o=e-188,l=t-66+(i===n?3:0),c=s.createLinearGradient(0,l,0,l+52);c.addColorStop(0,"#ffe491"),c.addColorStop(1,"#ff9a39");for(let h=0;h<3;h++)r(o-26+h*9,l,21,52,16,["rgba(255,128,68,.44)","rgba(255,128,68,.73)","#ff8644"][h]);return r(o,l+4,180,52,16,"#be4e28"),r(o,l,180,52,16,c,"#ffefa7"),s.save(),s.translate(o+72,l+27),s.transform(1,0,-.14,1,0,0),s.fillStyle=ui,s.font="bold 24px sans-serif",s.textAlign="center",s.textBaseline="middle",s.fillText(n,0,0),s.restore(),a(o+134,l+26,12,"#b05a26"),a(o+147,l+26,12,ui),{x:o,y:t-66,w:180,h:56}}function Bd(s,e,t,n,i,r,a,o,l,c){let{sidePanel:h,band:u,checks:f}=Tn(s);s.save();let{scale:d,top:g}=h(a,i,r);function x(T,I,y,M,D=Fi,F=!1,V=310){s.save(),s.translate(I,y),F&&s.transform(1,0,-.14,1,0,0),s.fillStyle=D,s.font="bold "+M+"px sans-serif",s.textAlign="left",s.textBaseline="middle",s.fillText(T,0,0,V),s.restore()}let m="#b4c9d3";u(221,4,119,42,10,"rgba(0,0,0,0)"),f(338,4,42,11,!0),u(8,15,11,22,5,"#ff9148"),u(19,15,11,22,5,Qt),x("\u5DF2\u6682\u505C",40,26,26,Fi,!0),lr(s,t.trial?"timed":t.driveMode,206,26,24,Qt),x(t.trial?"\u8BD5\u9A7E\u4E2D":Eh.find(([T])=>T===t.driveMode)[1],227,26,17,Qt,!0),s.fillStyle="#415868",s.fillRect(8,50,312,1),s.fillRect(188,66,1,55),x("\u884C\u9A76\u91CC\u7A0B",10,73,14,m),x("\u8D85\u8F66\u6B21\u6570",212,73,14,m),x(n.distance+" m",8,105,34,Qt,!0,166),x(n.passes+" \u6B21",210,105,30,Fi,!0,110);let{relay:p,stunts:v}=n,_=!t.trial&&v.airtimeMs>0,b=_?142:154,A=t.trial||t.driveMode!=="endless";lr(s,A?"timed":"record",19,b,21,Qt),x(A?"\u5269\u4F59 "+n.secondsLeft+" \u79D2":"\u4E2A\u4EBA\u7EAA\u5F55  "+t.best+" m",38,b,15),p&&x("\u8FC7\u95E8 "+p.passed+" \u9053   \xB7   \u6700\u9AD8\u8FDE\u51FB "+p.bestStreak,142,b,14,"#77f5ce",!1,178),_&&x("\u6EDE\u7A7A "+or(v.airtimeMs)+" \u79D2   \xB7   \u6A2A\u6EDA "+v.rolls+" \u5708   \xB7   \u7279\u6280 +"+pi(v)+" \u5E01",10,168,14,"#77f5ce");function w(T,I,y,M,D,F){let V=o===I,R=M+(V?2:0),L=s.createLinearGradient(y,R,y+D,R+44);L.addColorStop(0,"#2a4252"),L.addColorStop(1,"#172c39"),u(y,R,D,44,11,V?Qt:L,V?"#ffe6a3":"#526c7b");let C=y+D/2;lr(s,T,C-I.length*8-5,R+22,21,V?ui:Qt),x(I,C-I.length*8+13,R+22,16,V?ui:Fi),c(I,{x:y*d,y:g+(M-5)*d,w:D*d,h:54*d},F)}w("settings","\u9A7E\u9A76\u8BBE\u7F6E",8,190,312,l),t.trial?(w("garage","\u7ED3\u675F\u8BD5\u9A7E",8,246,312,()=>e.endTrial()),x("\u7ED3\u675F\u8BD5\u9A7E\u540E\u8FD4\u56DE\u8F66\u5E93",10,312,14,m)):(w("restart","\u91CD\u65B0\u5F00\u59CB",8,246,152,()=>{e.start(!0)}),w("home","\u4E3B\u83DC\u5355",168,246,152,()=>e.returnToMenu()),x("\u91CD\u5F00\u6216\u8FD4\u56DE\u4E3B\u83DC\u5355\u5C06\u653E\u5F03\u672C\u5C40\u5956\u52B1",10,312,14,Qt)),s.restore(),s.save(),c("\u7EE7\u7EED\u9A7E\u9A76",Fd(s,i,r,"\u7EE7\u7EED\u9A7E\u9A76",o),()=>{e.start()}),s.restore()}var Ho="rgba(10,28,41,.93)",fi="#ffca73",Rh="#77f5ce",Vo="#fff6df";function kd(s,e,t,n,i){let{guide:r,progress:a,distance:o,relay:l}=e,{band:c,chevron:h}=Tn(s),u=t/2;if(s.save(),r){let w=r.stage,T=(I,y,M)=>{let D=3*Math.sin(r.elapsed*7);c(I-37,y-48+D,74,25,6,fi),s.fillStyle="#142534",s.font="bold 14px sans-serif",s.textAlign="center",s.textBaseline="middle",s.fillText(M,I,y-35+D),s.save(),s.translate(I,y-15+D),s.rotate(Math.PI/2),h(0,0,8,fi),s.restore()};if(w==="gas"&&T(t-40,n-98,i?"W / \u2191":"\u6309\u4F4F"),w==="steer"&&(T(46,n-74,i?"A / \u2190":"\u5411\u5DE6"),T(142,n-74,i?"D / \u2192":"\u5411\u53F3")),(w==="brake"||w==="release")&&T(t-129,n-66,w==="release"?"\u677E\u5F00":i?"S / \u2193":"\u8F7B\u6309"),w!=="landing"&&!(w==="ramp"&&e.stuntVisible)){let I=r.aligning?1:w==="steer"?2:3,y=w==="gas"?"\u6309\u4F4F\u6CB9\u95E8\uFF0C\u8FFD\u4E0A\u9EC4\u8272\u8DF3\u677F":w==="ramp"?"\u5DF2\u5BF9\u51C6\u8DF3\u677F\uFF0C\u76F4\u884C\u98DE\u8DC3":w==="steer"?"\u6309\u5DE6\u6216\u53F3\uFF0C\u6362\u5230\u65C1\u8FB9\u8F66\u9053":w==="brake"?"\u8F7B\u6309\u5239\u8F66\u51CF\u901F":w==="release"?"\u677E\u5F00\u5239\u8F66\uFF0C\u6062\u590D\u81EA\u52A8\u5DE1\u822A":"\u677E\u5F00\u8E0F\u677F\u53EF\u81EA\u52A8\u5DE1\u822A";c(u-152,6,304,44,10,Ho,"#ffffff55"),c(u-152,6,80,44,10,w==="free"?Rh:fi),s.textAlign="center",s.textBaseline="middle",s.font="bold 15px sans-serif",s.fillStyle="#132833",s.fillText(w==="free"?"\u81EA\u7531\u9A7E\u9A76":"\u9996\u9A7E "+I+"/3",u-112,28),s.fillStyle=Vo,s.font="bold 17px sans-serif",s.fillText(y,u+35,28,209)}}let{road:f,rampAhead:d}=e,g=!r&&!e.stuntVisible&&!a.closePassLeft;if(g&&a.goldenLeft>0){let T=f.remaining<=120?f.next.name+" "+Math.ceil(f.remaining)+"m":"\u9EC4\u91D1\u8F66\u6D41";c(u-118,27,236,30,7,Ho,"#ffcb69"),c(u-118,27,10,30,7,fi),xt(s,T+"  \xB7  \u60CA\u9669\u8D85\u8F66 \xD72",u-16,42,14,fi,"center"),xt(s,Math.ceil(a.goldenLeft)+"s",u+89,42,15,Vo,"center"),c(u-116,56,Math.max(2,226*a.goldenLeft/ua),3,1,fi)}else if(g&&(f.remaining<=120||d!==null)){let w=d!==null,T=w?"\u4E2D\u9053\u53CC\u8DF3 "+d+"m \xB7 \u53EF\u7ED5\u884C":f.next.name+"   "+Math.ceil(f.remaining)+" m",I=27;c(u-101,I,202,30,7,Ho),c(u-101,I,11,30,7,w?fi:Rh),xt(s,T,u+3,I+15,15,w?fi:Vo,"center")}let{target:x,start:m,coins:p}=a.goal,v=l?169:92,_=a.goalLeft>0&&a.reached,b=_?Rh:fi;xt(s,_?_.target+" m \u8FBE\u6210  +"+_.coins+" \u5E01":"\u8DDD "+x+" m \u8FD8\u5DEE "+(x-o)+" m",5,v,14,b),c(4,v+11,148,6,2,Ho);let A=(o-m)/(x-m);A>0&&c(4,v+11,Math.max(2,148*A),6,2,b),_||xt(s,"+"+p+" \u5E01",159,v+13,13,Vo),s.restore()}var ta="#12232e",Wo="#fff6df",cs="#ffca73",zd="#aabdc8",vy=["auto","clear","cloudy","rain","fog"];function Gd(s,e,t,n,i){s.save(),s.translate(t,n),s.lineWidth=2,s.lineCap="round",s.lineJoin="round",s.strokeStyle=s.fillStyle=i;function r(...o){s.beginPath(),s.moveTo(o[0],o[1]);for(let l=2;l<o.length;l+=2)s.lineTo(o[l],o[l+1]);s.stroke()}function a(o,l=0,c=2*Math.PI){s.beginPath(),s.arc(0,0,o,l,c),s.stroke()}switch(e){case"auto":for(let o=0;o<2;o++)a(9,Math.PI+.25,2*Math.PI-.26),r(4,-4,9,-2,10,-8),s.rotate(Math.PI);break;case"clear":a(5);for(let o=0;o<8;o++)r(0,-8,0,-11),s.rotate(Math.PI/4);break;case"cloudy":case"rain":if(s.translate(0,e==="rain"?-3:1),s.beginPath(),s.moveTo(-7,5),s.bezierCurveTo(-14,5,-14,-4,-7,-4),s.bezierCurveTo(-5,-12,6,-11,7,-4),s.bezierCurveTo(14,-4,14,5,7,5),s.closePath(),s.stroke(),e==="rain")for(let o of[-5,1,7])r(o,8,o-2,12);break;case"fog":r(-8,-7,6,-7),r(-11,-2,11,-2),r(-7,3,8,3),r(-10,8,3,8);break;case"time":a(9),r(0,-5,0,0,4,2);break;case"steering":a(9),a(2),r(-8,-2,-2,0),r(2,0,8,-2),r(0,2,0,9);break;case"sound":case"mute":r(-10,-3,-6,-3,-1,-8,-1,8,-6,3,-10,3,-10,-3),e==="sound"?(a(5,-.72,.72),a(10,-.72,.72)):(r(4,-3,10,3),r(4,3,10,-3))}s.restore()}function Hd(s,e,t,n,i,r,a,o,l,c){let{band:h,stripes:u,checks:f,chevron:d,sidePanel:g}=Tn(s);s.save();let{scale:x,top:m}=g(r,n,i),p=312,v=8;function _(L,C,N,U,H,G,K){c(L,{x:C*x,y:m+N*x,w:U*x,h:H*x},G,K)}function b(L,C,N,U,H=Wo,G=!1,K=!1){s.save(),s.translate(C,N),K&&s.transform(1,0,-.14,1,0,0),s.textBaseline="middle",s.textAlign=G?"center":"left",s.font="bold "+U+"px sans-serif",s.fillStyle=H,s.fillText(L,0,0),s.restore()}function A(L,C,N,U,H,G,K,te){let Y=o===L,J=s.createLinearGradient(C,N,C+U,N+H);J.addColorStop(0,G?"#fff1bf":"#2a4252"),J.addColorStop(1,G?"#ffb14b":"#172c39"),h(C,N+(Y?2:0),U,H-2,8,Y?cs:J,G?"#ffe6a3":"#496071"),G&&h(C,N+H-3,U-7,3,1,"#ff8040");let ce=C+U/2;te&&Gd(s,te,ce+1,N+17,G||Y?ta:cs),b(L,ce-(te?2:0),N+(te?H-14:H/2),14,G||Y?ta:Wo,!0),_(L,C,N-2,U,H+4,K,te?"select":"tap")}u(v,19),b("\u9A7E\u9A76\u8BBE\u7F6E",v+35,26,24,Wo,!1,!0),h(225,6,110,39,6,"rgba(0,0,0,0)"),f(335,6,39,10,!0),s.fillStyle="#415868",s.fillRect(v,49,p,1),b("\u5929\u6C14",v,66,15);let w=(p-20)/5;vy.forEach((L,C)=>{let N=L==="auto"?"\u81EA\u52A8":us[L].label;A(N,v+C*(w+5),82,w,58,t.weather===L,()=>e.setWeather(L),L)});function T(L,C,N){Gd(s,L,v+11,N,cs),b(C,v+32,N,15),s.fillStyle="#324b5a",s.fillRect(v,N+26,p,1)}A("\u968F\u8DEF\u6BB5",v,148,74,40,t.autoTime,()=>e.setTime("auto")),s.fillStyle="#324b5a",s.fillRect(v,194,p,1);let I=L=>{let[C,N]=t.clock.split(":").map(Number),U=(C*60+N+L+1440)%1440;e.setTime(String(Math.floor(U/60)).padStart(2,"0")+":"+String(U%60).padStart(2,"0"))};A("\u2212 30 \u5206",88,148,72,40,!1,()=>I(-30)),b(t.clock,204,168,23,cs,!0,!0),A("+ 30 \u5206",248,148,72,40,!1,()=>I(30)),T("steering","\u8F6C\u5411\u65B9\u5F0F",220);let y=a?"\u952E\u9F20":"\u89E6\u63A7",M=t.motion==="waiting"?"\u6821\u51C6\u4E2D":"\u4F53\u611F";A(y,130,200,92,40,t.motion==="manual",()=>e.useManualControls()),A(M,228,200,92,40,t.motion!=="manual",()=>{t.motion==="manual"&&e.calibrate()}),T(t.soundOn?"sound":"mute","\u6E38\u620F\u58F0\u97F3",272),b(t.soundOn?"\u5F00":"\u5173",244,272,15,t.soundOn?cs:zd),s.lineWidth=22,s.lineCap="round",s.strokeStyle=t.soundOn?cs:"#506573",s.beginPath(),s.moveTo(280,272),s.lineTo(305,272),s.stroke(),s.fillStyle=t.soundOn?ta:Wo,s.beginPath(),s.arc(t.soundOn?305:280,272,8,0,2*Math.PI),s.fill(),_("\u58F0\u97F3",v,250,p,44,()=>e.audio.toggle(),"silent");let D=a?"W / \u2191 \u52A0\u901F\u3000S / \u2193 \u5239\u8F66\u3000A / D \u6216 \u2190 / \u2192 \u8F6C\u5411":t.motion==="tilt"?"\u5DE6\u53F3\u503E\u659C\u8BBE\u5907\u8F6C\u5411\uFF0C\u8F7B\u89E6\u300C\u89E6\u63A7\u300D\u53EF\u5207\u6362":"\u5F00\u542F\u4F53\u611F\u65F6\uFF0C\u8BF7\u4FDD\u6301\u81EA\u7136\u63E1\u59FF";b(t.notice||D,v,314,12,t.notice?cs:zd),s.restore();let F=n-148*x,V=i-62*x;s.save(),s.translate(F,V),s.scale(x,x);let R=s.createLinearGradient(0,0,0,49);R.addColorStop(0,"#ffe491"),R.addColorStop(1,"#ff9a39"),h(0,4,140,48,14,"#bd512a"),h(0,o==="\u8FD4\u56DE"?3:0,140,48,14,R,"#fff0ad"),b("\u8FD4\u56DE",81,25,22,ta,!0,!0),s.translate(41,24),s.scale(-1,1),d(0,0,10,ta),s.restore(),c("\u8FD4\u56DE",{x:F,y:V,w:140*x,h:52*x},l,"back")}var Xo=-1,Ch="#172d32",Gn="#fff1d4",Hn="#f5b967",Ph="rgba(19,39,43,.91)",na="#77f5ce",Lh={left:"steer-left",right:"steer-right",brake:"brake",gas:"accelerator",pause:"pause"};function Vd(s){let{balance:e,loadouts:t,selected:n}=s.profile,i=t[n].levels,r=i.paintwork===0?"paintwork":fs.filter(l=>i[l]<En).sort((l,c)=>i[l]-i[c])[0];if(!sn(s.profile,"trail")&&e>=di.trail)return{text:"\u5DF2\u53EF\u89E3\u9501\u8584\u8377\u8D8A\u91CE",part:null};if(!r)return{text:"\u5F53\u524D\u8F66\u8F86\u5DF2\u5168\u90E8\u5347\u6EE1",part:null};let a=Wn[i[r]];return{text:(r==="paintwork"?Rn[nn[i[r]+1]].name:dr[r]+" Lv."+(i[r]+1))+(e>=a?"  \xB7  "+a+" \u5E01\u53EF\u5347\u7EA7":"  \xB7  \u8FD8\u5DEE "+(a-e)+" \u5E01"),part:r}}var qo=class{constructor(){z(this,"surface",Wt());z(this,"ctx",this.surface.getContext("2d"));z(this,"texture",new Kt(this.surface));z(this,"scene",new ii);z(this,"camera",new Ks);z(this,"stunt",new Go);z(this,"images",new Map);z(this,"loadingControls",!1);z(this,"hits",[]);z(this,"garagePanel",new ko(this.ctx,()=>{this.dirty=!0},(e,t,n,i)=>this.hits.push({label:e,...t,click:n,cue:i})));z(this,"windowW",1);z(this,"windowH",1);z(this,"fingers",new Map);z(this,"game");z(this,"desktop",!1);z(this,"unsubscribeInput");z(this,"state");z(this,"hud");z(this,"dirty",!0);z(this,"settings",!1);z(this,"scale",1);z(this,"ratio",1);z(this,"left",0);z(this,"top",0);z(this,"toolsY",58);z(this,"walletRight",0);z(this,"walletCenterY",22);z(this,"width",0);z(this,"height",0);z(this,"clearFingers",()=>{this.fingers.clear(),this.dirty=!0});z(this,"keyDown",e=>this.keyboard(e,!0));z(this,"keyUp",e=>this.keyboard(e,!1));z(this,"mouseDown",e=>{e.button===0&&this.pointer("start",Xo,e.x,e.y)});z(this,"mouseMove",e=>{this.fingers.has(Xo)&&this.pointer("move",Xo,e.x,e.y)});z(this,"mouseUp",e=>{e.button===0&&this.pointer("end",Xo,e.x,e.y)});z(this,"touchStart",e=>this.touch("start",e));z(this,"touchMove",e=>this.touch("move",e));z(this,"touchEnd",e=>this.touch("end",e));z(this,"touchCancel",e=>this.touch("cancel",e));z(this,"setState",e=>{var t,n,i,r,a;e.phase!==((t=this.state)==null?void 0:t.phase)&&((e.phase==="menu"||e.phase==="running")&&this.loadControls(),this.settings=!1,((n=this.state)==null?void 0:n.phase)==="countdown"&&e.phase==="running"||this.fingers.clear()),(e.phase!==((i=this.state)==null?void 0:i.phase)||e.workshop!==((r=this.state)==null?void 0:r.workshop))&&this.garagePanel.reset(e.workshop&&((a=this.state)==null?void 0:a.phase)==="over"?Vd(e).part:null),this.state=e,this.dirty=!0});z(this,"setHud",e=>{this.hud=e,this.dirty=!0});this.texture.colorSpace=Qe,this.texture.generateMipmaps=!1,this.texture.minFilter=pt;let e=new De(new Mt(2,2),new et({map:this.texture,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}));e.frustumCulled=!1,this.scene.add(e,this.stunt.layer)}async loadControls(){if(!(this.loadingControls||this.images.size===Object.keys(Lh).length*2)){this.loadingControls=!0;try{await rr("controls");let e=[];for(let t of Object.values(Lh))for(let n of["idle","pressed"]){let i=t+"-"+n;this.images.has(i)||e.push(new Promise(r=>{let a=wx.createImage();a.onload=()=>{this.images.set(i,a),this.dirty=!0,r()},a.onerror=()=>r(),a.src="controls/"+i+".png"}))}await Promise.all(e)}catch(e){console.warn("\u9A7E\u9A76\u6309\u94AE\u5206\u5305\u52A0\u8F7D\u5931\u8D25",e)}finally{this.loadingControls=!1}}}bind(e){var n,i,r,a;this.game=e,this.unsubscribeInput=e.input.subscribe(()=>{this.dirty=!0});let t=(r=(n=wx.getDeviceInfo)==null?void 0:n.call(wx).platform)!=null?r:(i=wx.getSystemInfoSync)==null?void 0:i.call(wx).platform;this.desktop=t==="windows"||t==="mac",this.desktop&&typeof wx.onMouseDown=="function"&&typeof wx.onMouseUp=="function"?(wx.onMouseDown(this.mouseDown),(a=wx.onMouseMove)==null||a.call(wx,this.mouseMove),wx.onMouseUp(this.mouseUp)):(wx.onTouchStart(this.touchStart),wx.onTouchMove(this.touchMove),wx.onTouchEnd(this.touchEnd),wx.onTouchCancel(this.touchCancel)),typeof wx.onKeyDown=="function"&&typeof wx.onKeyUp=="function"&&(wx.onKeyDown(this.keyDown),wx.onKeyUp(this.keyUp)),wx.onHide(this.clearFingers)}keyboard(e,t){var i,r;if(t&&((i=this.state)==null?void 0:i.phase)!=="running"&&((r=this.state)==null?void 0:r.phase)!=="countdown")return;let n=e.code||(/^[wasd]$/i.test(e.key)?"Key"+e.key.toUpperCase():e.key);t&&this.game.audio.activate(),this.game.input.key(n,t)}unbind(){var e,t,n,i,r,a,o,l,c,h;this.stunt.dispose(),(e=this.unsubscribeInput)==null||e.call(this),(t=wx.offKeyDown)==null||t.call(wx,this.keyDown),(n=wx.offKeyUp)==null||n.call(wx,this.keyUp),(i=wx.offMouseDown)==null||i.call(wx,this.mouseDown),(r=wx.offMouseMove)==null||r.call(wx,this.mouseMove),(a=wx.offMouseUp)==null||a.call(wx,this.mouseUp),(o=wx.offTouchStart)==null||o.call(wx,this.touchStart),(l=wx.offTouchMove)==null||l.call(wx,this.touchMove),(c=wx.offTouchEnd)==null||c.call(wx,this.touchEnd),(h=wx.offTouchCancel)==null||h.call(wx,this.touchCancel),wx.offHide(this.clearFingers)}resize(e,t,n,i){var x;this.windowW=e,this.windowH=t;let r=0,a=0,o=e,l=t;i&&i.left>=0&&i.top>=0&&(i.right<=e&&i.bottom<=t&&i.right-i.left>e*.6&&i.bottom-i.top>t*.6?{left:r,top:a,right:o,bottom:l}=i:e>t&&i.right<=t&&i.bottom>t&&i.bottom<=e&&i.right-i.left>t*.6&&i.bottom-i.top>e*.6&&(r=Math.max(i.top,e-i.bottom),o=e-r,a=Math.max(i.left,t-i.right),l=t-a)),this.left=r+10,this.top=a+6;let c=Math.max(1,o-this.left-10),h=Math.max(1,l-this.top-8);this.scale=Math.min(c/640,h/330,1.35),this.width=c/this.scale,this.height=h/this.scale,this.stunt.resize(e,t,this.left+c/2,this.top,this.scale);let u=(x=wx.getMenuButtonBoundingClientRect)==null?void 0:x.call(wx),f=u&&u.left>e/2&&u.right>u.left&&u.right<=e+1&&u.top>=0&&u.bottom>u.top&&u.bottom<t/2;this.toolsY=f?Math.max(48,(u.bottom-this.top)/this.scale+8):58,f?(this.walletRight=Math.min(this.width,(u.left-this.left)/this.scale-8),this.walletCenterY=((u.top+u.bottom)/2-this.top)/this.scale):(this.walletRight=this.width-100,this.walletCenterY=22),this.ratio=Math.min(n||1,1.5);let d=Math.max(1,Math.round(e*this.ratio)),g=Math.max(1,Math.round(t*this.ratio));(this.surface.width!==d||this.surface.height!==g)&&(this.texture.dispose(),this.surface.width=d,this.surface.height=g),this.dirty=!0}touch(e,t){for(let n of t.changedTouches)this.pointer(e,n.identifier,n.clientX,n.clientY)}pointer(e,t,n,i){var l,c,h,u,f,d,g;this.dirty&&this.paint();let r=(n-this.left)/this.scale,a=(i-this.top)/this.scale,o=this.hits.find(x=>r>=x.x&&r<x.x+x.w&&a>=x.y&&a<x.y+x.h);if((((l=this.state)==null?void 0:l.phase)==="menu"||this.paused||this.settings)&&e!=="move"&&(this.dirty=!0),e==="start"){this.game.audio.activate();let x=((c=this.state)==null?void 0:c.phase)==="garage"?this.layout().stage:null,m=!o&&!!x&&r>=x.x&&r<x.x+x.w&&a>=x.y&&a<x.y+x.h&&![...this.fingers.values()].some(p=>p.drag);this.fingers.set(t,{hit:o,x:r,drag:m}),m&&this.game.beginGarageDrag(Date.now()),o!=null&&o.control&&this.game.input.pointer(t,o.control)}else{let x=this.fingers.get(t);if(!x)return;if(e==="move")x.drag&&this.game.rotateGarage((r-x.x)/this.layout().stage.w*Math.PI*2,Date.now()),(h=x.hit)!=null&&h.control&&this.game.input.pointer(t,o==null?void 0:o.control),x.x=r;else if(this.fingers.delete(t),this.game.input.pointer(t),x.drag&&this.game.endGarageDrag(Date.now(),e==="end"),e==="end"&&(o!=null&&o.click)&&((u=x.hit)==null?void 0:u.label)===o.label){let m=(f=this.state)==null?void 0:f.phase;o.click(),((d=this.state)==null?void 0:d.phase)===m&&this.game.audio.ui((g=o.cue)!=null?g:"tap")}}}rect(e,t,n,i,r){this.ctx.fillStyle=r,this.ctx.fillRect(e,t,n,i)}label(e,t,n,i=16,r=Gn,a=!1,o=!1){let l=this.ctx;l.fillStyle=r,l.font=(a?"bold ":"")+i+"px sans-serif",l.textAlign=o?"center":"left",l.textBaseline="middle",l.fillText(e,t,n)}button(e,t,n,i,r,a=!1,o=44,l="tap"){this.rect(t,n,i,o,a?Hn:Ph),this.rect(t,n+o-2,i,2,a?"#d48745":"#57716e"),this.label(e,t+i/2,n+o/2,16,a?Ch:Gn,!0,!0),this.hits.push({label:e,x:t,y:n,w:i,h:o,click:r,cue:l})}control(e,t,n,i,r,a){let o=e==="pause",l=!o&&this.game.input.held(e),c=this.images.get(Lh[e]+(l?"-pressed":"-idle"));if(c){let h=Math.min(r/c.width,a/c.height);this.ctx.drawImage(c,n+(r-c.width*h)/2,i+(a-c.height*h)/2,c.width*h,c.height*h)}else this.rect(n,i,r,a,l?Hn:Ph),this.label(t,n+r/2,i+a/2,18,l?Ch:Gn,!0,!0);this.hits.push({label:t,x:n,y:i,w:r,h:a,control:o?void 0:e,click:o?()=>this.game.pause():void 0})}get fullScreen(){return{x:-this.left/this.scale,y:-this.top/this.scale,w:this.windowW/this.scale,h:this.windowH/this.scale}}get paused(){var e;return((e=this.state)==null?void 0:e.phase)==="paused"}menu(e){var i,r;let t=this.game,n=(r=(i=this.fingers.values().next().value)==null?void 0:i.hit)==null?void 0:r.label;Od(this.ctx,e,this.width,this.height,this.fullScreen,n,(a,o,l)=>{this.hits.push({label:a,...o,cue:l==="garage"?"silent":"select",click:()=>{l==="settings"?(this.settings=!0,this.dirty=!0):l==="garage"?t.openGarage():l==="start"?t.start():t.chooseDriveMode(l)}})}),this.garagePanel.drawWallet(e.profile.balance,this.walletRight,this.walletCenterY)}preferences(e){var n,i;let t=(i=(n=this.fingers.values().next().value)==null?void 0:n.hit)==null?void 0:i.label;Hd(this.ctx,this.game,e,this.width,this.height,this.fullScreen,this.desktop,t,()=>{this.settings=!1,this.dirty=!0},(r,a,o,l)=>this.hits.push({label:r,...a,click:o,cue:l}))}drive(e,t){var o;let n=this.width,i=this.height,r=this.ctx;r.save(),xt(r,t.speed+" km/h",5,17,24,Gn),(e.trial||e.driveMode!=="endless")&&xt(r,"\u5269\u4F59 "+t.secondsLeft+" \u79D2",130,18,15,t.secondsLeft<=5?"#ff927d":Hn),xt(r,t.distance+" m    \xB7    \u8D85\u8F66 "+t.passes,5,43,16,Gn),xt(r,t.clock+"  "+us[t.weather].label+"  \xB7  "+t.road.section.name,5,64,14,Hn);let a=t.relay;if(a&&!e.trial&&e.phase!=="impact"){let l=a.bonus===6?Hn:na;xt(r,["\u5DE6\u9053","\u4E2D\u9053","\u53F3\u9053"][a.lane]+"  "+(a.nextDistance-t.distance)+" m",5,94,17,l),xt(r,"+"+a.bonus+" \u79D2",135,94,16,l),xt(r,"\u8FC7\u95E8 "+a.passed+"   \xB7   \u8FDE\u51FB "+a.streak,5,117,14,Gn);for(let c=0;c<3;c++)this.rect(134+c*16,113,14,8,Ch),this.rect(136+c*16,115,10,4,c<a.streak%3?l:"#94aaa7");if(a.feedbackLeft>0){let c=a.lastBonus?a.streak+" \u8FDE\u51FB  +"+a.lastBonus+" \u79D2":"\u9519\u8FC7\u8BA1\u65F6\u95E8";xt(r,c,5,142,16,a.lastBonus===6?Hn:a.lastBonus?na:"#ff927d")}}r.restore(),(e.phase==="running"||e.phase==="countdown")&&((o=t.guide)!=null&&o.aligning&&(r.globalAlpha=.35),this.control("left","\u5DE6\u8F6C",0,i-74,92,74),this.control("right","\u53F3\u8F6C",96,i-74,92,74),this.control("brake","\u5239\u8F66",n-176,i-66,94,66),r.globalAlpha=1,this.control("gas","\u6CB9\u95E8",n-76,i-98,76,98),this.control("pause","\u6682\u505C",n-50,this.toolsY,50,50),this.button("\u9E23\u7B1B",n-120,this.toolsY+4,64,()=>this.game.audio.horn(),!1,44,"silent"),e.startSignal!==null?xt(r,String(e.startSignal||"\u8D77\u6B65"),n/2,i*.28+27,36,e.startSignal?Hn:na,"center"):e.trial||kd(r,t,n,i,this.desktop))}summary(e,t){var R;let n=e.phase==="revive",{relay:i,progress:r,stunts:a,distance:o}=t,{receipt:l,previousBest:c}=e,h=i?i.passed:o,u=i?" \u9053":" m",f=h>c?c?"\u5237\u65B0\u7EAA\u5F55  +"+(h-c)+u:"\u9996\u4E2A\u7EAA\u5F55":h===c&&c>0?"\u8FFD\u5E73\u7EAA\u5F55":"\u8DDD\u7834\u7EAA\u5F55\u8FD8\u5DEE "+(c-h+1)+u,d=[];if(i&&d.push("\u8FC7\u95E8 "+i.passed+" \u9053   \xB7   \u6700\u9AD8\u8FDE\u51FB "+i.bestStreak+(l?"   \xB7   \u542B\u8FC7\u95E8\u5956\u52B1 "+l.gateBonus+" \u5E01":"")),a.airtimeMs&&d.push("\u6EDE\u7A7A "+or(a.airtimeMs)+" \u79D2   \xB7   \u6A2A\u6EDA "+a.rolls+" \u5708   \xB7   \u7279\u6280 +"+pi(a)+" \u5E01"),r.closePasses){let L=(R=l==null?void 0:l.passBonus)!=null?R:il(r.closePasses,r.goldenPasses),C=r.goldenPasses?"\uFF08\u542B\u53CC\u500D "+r.goldenPasses+" \u6B21\uFF09":"";d.push("\u60CA\u9669\u8D85\u8F66 "+r.closePasses+" \u6B21"+C+"   \xB7   \u5956\u52B1 +"+L+" \u5E01")}let g=this.game,x=this.ctx,m=452,p=(n?188:232)+d.length*22,v=(this.width-m)*.28,_=(this.height-p)/2,{band:b,checks:A,stripes:w}=Tn(x),T=x.createLinearGradient(v,_,v+m,_+p);T.addColorStop(0,"rgba(12,26,42,.98)"),T.addColorStop(1,"rgba(14,40,50,.95)"),b(v,_,m,p,0,T,"#73838b"),b(v,_,m,46,0,"#233d4b"),A(v+m,_,46,10,!0),w(v+16,_+17),this.label(n?"\u8FD8\u53EF\u4EE5\u590D\u6D3B\u4E00\u6B21":i?"\u8FFD\u65F6\u63A5\u529B\u7ED3\u7B97":"\u672C\u5C40\u7ED3\u7B97",v+48,_+24,21,Gn,!0),this.label(n?"\u4FDD\u7559\u91CC\u7A0B\u4E0E\u5956\u52B1":f,v+327,_+24,16,Hn,!0,!0),this.label(o+" m     \xB7     \u8D85\u8F66 "+t.passes+" \u6B21",v+16,_+68,22,Gn,!0);let{target:I,coins:y}=r.goal;this.label(I+" m \u76EE\u6807\u8FD8\u5DEE "+(I-o)+" m  \xB7  \u5956\u52B1 "+y+" \u5E01",v+16,_+96,15,Hn,!0),l!=null&&l.milestoneBonus&&this.label("\u91CC\u7A0B\u7891 +"+l.milestoneBonus+" \u5E01",v+310,_+96,14,na,!0),d.forEach((L,C)=>this.label(L,v+16,_+119+22*C,15,na,!0));let M=_+p-59;if(n){this.button("\u590D\u6D3B",v+16,M,206,()=>g.revive(),!0),this.button("\u7ED3\u675F\u672C\u5C40",v+230,M,206,()=>g.declineRevive());return}if(this.rect(v+16,M-63,m-32,1,"#45606b"),this.label(e.saveError||(l?"\u672C\u5C40 +"+l.total+" \u91CC\u7A0B\u5E01\u3000\xB7\u3000\u4F59\u989D "+l.balance:"\u6B63\u5728\u4FDD\u5B58\u2026"),v+16,M-45,17,Gn,!0),e.saving)return;if(e.saveError){this.button("\u91CD\u8BD5\u4FDD\u5B58",v+16,M,m-32,()=>{g.saveResult()},!0);return}let D=Vd(e),F=di.trail-e.profile.balance,V=F>0&&!sn(e.profile,"trail")?"\u3000\u3000\u8584\u8377\u8D8A\u91CE\u8FD8\u5DEE "+F+" \u5E01":"";this.label(D.text+V,v+16,M-20,15,Hn),this.button("\u518D\u6765\u4E00\u5C40",v+16,M,154,()=>{g.start(!0)},!0),this.button(D.part?"\u53BB\u6539\u88C5":"\u53BB\u8F66\u5E93",v+178,M,132,()=>{g.openGarage(!!D.part)}),this.button("\u4E3B\u83DC\u5355",v+318,M,118,()=>g.returnToMenu())}layout(){var e;return Ud(this.width,this.height,Math.max(38,this.walletCenterY+21),!!((e=this.state)!=null&&e.workshop))}garageFrame(){let e=this.layout().stage;return{x:(this.left+e.x*this.scale)/this.windowW,y:(this.top+e.y*this.scale)/this.windowH,w:e.w*this.scale/this.windowW,h:e.h*this.scale/this.windowH}}garage(e){this.garagePanel.draw(this.game,e,this.width,this.height,this.layout(),this.walletRight,this.walletCenterY,this.left/this.scale,this.top/this.scale,this.windowW/this.scale)}paint(){var r,a;let e=this.state,t=this.hud;if(!e||!t||!this.game)return;let n=this.ctx;n.setTransform(1,0,0,1,0,0),n.clearRect(0,0,this.surface.width,this.surface.height),n.setTransform(this.scale*this.ratio,0,0,this.scale*this.ratio,this.left*this.ratio,this.top*this.ratio),this.hits=[],this.settings?this.preferences(e):e.phase==="menu"?this.menu(e):e.phase==="garage"?this.garage(e):this.paused?Bd(n,this.game,e,t,this.width,this.height,this.fullScreen,(a=(r=this.fingers.values().next().value)==null?void 0:r.hit)==null?void 0:a.label,()=>{this.settings=!0,this.dirty=!0},(o,l,c)=>this.hits.push({label:o,...l,click:c,cue:"select"})):e.phase==="revive"||e.phase==="over"?this.summary(e,t):this.drive(e,t);let i=e.storageError||e.notice;if(i&&!this.settings){let o=Math.min(this.width,n.measureText(i).width+32);this.rect((this.width-o)/2,this.height/2-20,o,40,Ph),this.label(i,this.width/2,this.height/2,16,Gn,!1,!0)}this.texture.needsUpdate=!0,this.dirty=!1}draw(e,t){this.dirty&&this.paint();let n=this.state;this.stunt.draw((n==null?void 0:n.phase)==="running"&&n.startSignal===null?t:void 0,!!(n!=null&&n.trial)),e.autoClear=!1,e.render(this.scene,this.camera),e.autoClear=!0}};var yy=Wt();wx.setPreferredFramesPerSecond(60);async function Wd(){wx.showLoading({title:"\u6B63\u5728\u9A76\u5165\u6D77\u5CB8",mask:!0});try{let s="",e=await da().catch(r=>(s=r.message||"\u672C\u673A\u5B58\u6863\u6682\u65F6\u4E0D\u53EF\u7528",al(()=>null))),t=await No(e.selected),n=new qo,i=new Bo(yy,n,t,e,s,n.setState,n.setHud);n.bind(i),!s&&qh()&&await i.start(!1,!0),wx.hideLoading()}catch(s){console.error("\u843D\u65E5\u516C\u8DEF\u542F\u52A8\u5931\u8D25",s),wx.hideLoading(),wx.showModal({title:"\u6E38\u620F\u542F\u52A8\u5931\u8D25",content:s instanceof Error?s.message:String(s&&typeof s=="object"&&"errMsg"in s?s.errMsg:s),confirmText:"\u91CD\u8BD5",success:e=>{e.confirm&&Wd()}})}}Wd();})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2023 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
