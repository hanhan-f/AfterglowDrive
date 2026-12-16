// 离线合成单声道 PCM。固定噪声种子，方便按同一套音色重新导出。
import {mkdirSync,writeFileSync} from 'node:fs';
const assets=new URL('../runtime/assets/',import.meta.url);
mkdirSync(new URL('sfx/',assets),{recursive:true});
const rate=22050, tau=2*Math.PI;
const {sin,cos,exp,PI}=Math;
let seed=0;
function noise() {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2147483648-1;
}
function render(name,duration,compose,loop=false) {
  seed=48357;
  const samples=new Float64Array(Math.round(duration*rate));
  // 分层混音，每层有独立的包络、起点和相位。
  function layer(at,span,volume,fn,attack=.002,release=.018) {
    const start=Math.round(at*rate), count=Math.round(span*rate);
    for(let i=0;i<count && start+i<samples.length;i++) {
      const t=i/rate;
      const edge=loop?1:Math.min(1,t/attack,(count-i-1)/(release*rate));
      samples[start+i]+=volume*fn(t,i/count)*edge;
    }
  }
  function glide(at,len,from,to,volume,decay=3) {
    layer(at,len,volume,(t,u)=>sin(tau*t*(from+(to-from)*u/2))*exp(-decay*u));
  }
  function key(at,hz,volume,len=.24) {
    layer(at,len,volume,(t,u)=>{
      const p=tau*hz*t;
      return (sin(p+.58*exp(-42*t)*sin(2*p))+.24*sin(2.003*p)+.09*sin(3*p))*exp(-4*u);
    },.003);
  }
  // 扫动的带通噪声，用于风切声、金属敲击和轮胎触地。
  function air(at,len,lo,hi,volume,shape=u=>sin(PI*u)**2) {
    let a=0,b=0;
    layer(at,len,volume,(t,u)=>{
      const f=lo*(hi/lo)**u;
      a+= (1-exp(-tau*f/rate))*(noise()-a);
      b+= (1-exp(-tau*f*.32/rate))*(a-b);
      return (a-b)*shape(u);
    });
  }
  function click(at,hz,volume) {
    glide(at,.052,hz,hz*.45,volume,5);
    air(at,.036,5600,1500,volume*1.4,u=>exp(-6*u));
  }
  compose({layer,glide,key,air,click});
  let mean=0, peak=.001;
  for(let i=0;i<samples.length;i++) {
    samples[i]=Math.tanh(samples[i]*1.35);
    mean+=samples[i]/samples.length;
  }
  for(let i=0;i<samples.length;i++) {
    if(loop)samples[i]-=mean;
    peak=Math.max(peak,Math.abs(samples[i]));
  }
  const out=Buffer.alloc(44+samples.length*2);
  out.write('RIFF');out.writeUInt32LE(out.length-8,4);out.write('WAVEfmt ',8);
  out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(1,22);
  out.writeUInt32LE(rate,24);out.writeUInt32LE(rate*2,28);
  out.writeUInt16LE(2,32);out.writeUInt16LE(16,34);
  out.write('data',36);out.writeUInt32LE(out.length-44,40);
  samples.forEach((v,i)=>out.writeInt16LE(Math.round(v*26300/peak),44+i*2));
  writeFileSync(new URL(name+'.wav',assets),out);
}

// 相位连续的往复警笛，单周期可无缝循环。
render('sfx/siren',1,({layer})=>{
  layer(0,1,.38,t=>{
    const phase=tau*730*t-215*sin(tau*t);
    return sin(phase)+.19*sin(phase*2);
  });
},true);
render('sfx/boost',.68,({air,glide})=>{
  air(0,.66,350,5800,.74);
  glide(0,.45,115,740,.49,2.8);
});

// 两秒整周期的排气脉冲，保留低音，也给手机扬声器留下中频谐波。
render('motor',2,({layer})=>{
  layer(0,2,1,t=>{
    const p=tau*53*t+.16*sin(tau*2*t)+.08*sin(tau*6.5*t);
    const exhaust=.36*sin(p)+.44*sin(2*p+.3)+.21*cos(3*p)+.16*sin(4*p+.7);
    const intake=.11*sin(6*p)+.07*sin(8*p+.6)+.05*cos(11*p)+.03*sin(17*p);
    return exhaust*(.93+.07*cos(p/2)) + intake*(.7+.3*sin(tau*4.5*t));
  });
},true);
// 踏板压下的短促机械声，和随车速变化的轮胎摩擦分开播放。
render('brake-chirp',.15,({click,air})=>{
  click(0,385,.62);
  air(.003,.11,1150,260,.98,u=>exp(-3*u));
  air(.009,.14,4600,850,.84,u=>sin(PI*u**.42)**2);
  click(.028,196,.47);
});
render('skid',1.2,({layer})=>{
  // 两条轮胎的共振频率略微错开，用同一段粗糙路噪激励，避免固定音高的长鸣。
  function resonance(hz,bandwidth) {
    const radius=exp(-PI*bandwidth/rate);
    let a=0,b=0;
    return (input,bend)=>{
      const y=2*radius*cos(tau*hz*bend/rate)*a-radius*radius*b+(1-radius)*input;
      b=a;a=y;
      return y;
    };
  }
  const tread=resonance(220,155),front=resonance(905,45),rear=resonance(1020,60);
  const rasp=resonance(1870,210);
  let hiss=0,drift=0;
  function scrub(t) {
    const n=noise();
    hiss+=.53*(n-hiss);
    drift+=.012*(noise()-drift);
    const bend=1+.028*sin(tau*4.3*t)+.014*cos(tau*13*t)+drift*.43;
    const grip=.81+.13*sin(tau*11.3*t)+.06*sin(tau*18*t);
    return .31*hiss+.15*tread(n,1)+grip*(1.16*front(n,bend)+.9*rear(n,2-bend)+.67*rasp(n,bend));
  }
  // 额外合成 80 毫秒，用等功率交叉淡化衔接循环首尾。
  const fade=Math.round(.08*rate),length=Math.round(1.2*rate);
  const data=Float64Array.from({length:length+fade},(_,i)=>scrub(i/rate));
  layer(0,1.2,1.45,t=>{
    const i=Math.round(t*rate);
    if(i>=fade)return data[i];
    const angle=PI*.5*i/fade;
    return cos(angle)*data[length+i]+sin(angle)*data[i];
  });
},true);
render('body-hit',.48,({air,glide,click})=>{
  glide(0,.32,148,43,.9,3.9);air(0,.38,3400,320,2.3,u=>exp(-5*u));
  for(const f of [237,386,672,1304])glide(.016,.27,f,f*.69,.15,4.6);
  click(.065,384,.54);click(.106,725,.36);
  glide(.115,.32,103,60,.36);air(.105,.35,5800,600,.85,u=>exp(-3*u));
});
render('sfx/tap',.087,({click,key})=>{
  click(0,830,.7);click(.023,410,.32);key(0,659,.23,.085);
});
render('sfx/switch',.086,({click,air})=>{
  click(0,466,.8);click(.032,238,.56);air(0,.075,4200,600,.8);
});
render('sfx/select',.176,({click,key})=>{
  click(0,670,.72);key(0,554,.45,.108);key(.047,831,.44,.129);
});
render('sfx/back',.17,({click,key})=>{
  click(0,475,.62);key(0,622,.42,.10);key(.041,415,.46,.129);
});
render('sfx/lift',.48,({click,air,glide})=>{
  click(0,260,.5);air(0,.39,420,2500,1);
  glide(.01,.33,152,381,.19,1.6);glide(.31,.15,163,72,.55,4);click(.32,522,.32);
});
render('sfx/upgrade',.45,({click,key,air})=>{
  for(let i=0;i<4;i++)click(i*.024,460+i*90,.55);
  air(.01,.17,650,3400,.62);
  [440,659,880,1319].forEach((f,i)=>key(.075+.052*i,f,.42-i*.045,.215));
});
render('sfx/throttle',.22,({click,air,glide})=>{
  click(0,312,.58);air(.003,.2,500,1700,.73);
  for(let i=1;i<=4;i++)glide(.012,.205,105*i,193*i,.33/i,1.9);
});
render('sfx/count',.13,({key,click})=>{
  click(0,420,.32);key(0,587,.52,.129);
});
render('sfx/go',.35,({key,air,glide})=>{
  key(0,880,.54,.25);key(.044,1175,.41,.28);
  air(.006,.30,430,2600,.62);glide(0,.31,118,56,.56);
});
render('sfx/launch',.76,({layer,air})=>{
  // 离板瞬间的排气爆发。脉冲越来越密，随风声抬升后快速收尾。
  air(0,.10,4100,720,1.75,u=>exp(-5*u));
  air(0,.32,560,130,3.4,u=>exp(-3.5*u));
  layer(0,.28,.45,(t,u)=>{
    const p=tau*t*(91+71*u)+.23*sin(tau*16*t);
    const bark=Math.tanh(2.4*sin(p)+1.6*sin(2*p+.4)+.9*sin(5*p));
    return bark*(.78+.22*noise())*exp(-2.7*u);
  });
  // 先掠过车顶，再拉出宽频的风压尾音，给随后的横滚留空间。
  air(.008,.20,540,5700,2.4,u=>sin(PI*u)**1.4);
  air(.085,.39,4900,620,1.85,u=>sin(PI*u**.58)**2);
  air(.03,.72,1050,180,3.6,u=>sin(PI*u**.55)**1.6);
});
render('sfx/roll',.43,({air})=>{
  air(0,.27,300,4200,1.35);air(.12,.31,3800,220,1.75);
  air(.035,.36,930,210,2.4);
});
render('sfx/land',.29,({air,click,glide})=>{
  for(const at of [0,.058]) {
    glide(at,.21,167,53,.63);click(at,321,.28);
    air(at,.22,2400,500,1.25,u=>exp(-5*u));
  }
});
render('sfx/trick',.4,({key,air})=>{
  air(0,.20,1350,4600,.35);
  [554,831,1109].forEach((f,i)=>key(.056+i*.046,f,.52-i*.08,.25));
});
render('sfx/combo',.51,({key,air})=>{
  air(0,.26,510,2800,.55);
  [659,988,1319,1661].forEach((f,i)=>key(.060*i,f,.48-i*.06,.32));
});
// 惊险超车：气流快速掠过，字形放大到峰值时敲响短低音和带弹性的泛音。
render('sfx/close-pass',.56,({air,layer,click,glide})=>{
  air(0,.108,750,4900,1.3);
  click(.067,890,.45);
  glide(.066,.155,162,53,.82,3.8);
  layer(.066,.49,.78,(t,u)=>{
    // 主音快速下滑到 174 Hz，保留手机扬声器更容易还原的中频。
    const p=tau*(174*t+4.8*(1-exp(-35*t))+.1*exp(-12*t)*sin(tau*9*t));
    return (sin(p)+.55*sin(2.01*p+.1)+.29*sin(3.06*p)*exp(-9*t))*exp(-5*u);
  });
  glide(.07,.36,967,894,.21,5);
  air(.067,.16,3100,360,.85,u=>exp(-6*u));
});
render('sfx/record',.73,({key,glide,air})=>{
  glide(0,.18,170,66,.66);
  air(0,.21,720,5900,.39);
  for(const [i,hz] of [523.25,659.25,784,1046.5].entries())key(.066*i,hz,.45,.34);
  key(.204,1568,.16,.48);
});
render('sfx/miss',.2,({key,glide})=>{
  key(0,330,.38,.135);glide(.062,.13,276,187,.36);
});
render('sfx/finish',.69,({key,air})=>{
  air(0,.42,450,2900,.55);
  [330,494,659,831,988].forEach((f,i)=>key(i*.08,f,.41-i*.03,.36));
  key(.32,494,.25,.36);
});
