import type {Telemetry} from '../game/DrivingGame';
import {racingCanvas} from './RacingCanvas';
import {readout} from './StuntDisplay';
import {goldenSeconds} from '../simulation/RoadEvents';
import {celebrationSeconds} from '../simulation/RunChallenges';

const dark='rgba(10,28,41,.93)',gold='#ffca73',mint='#77f5ce',cream='#fff6df';

export function drawDriveFeedback(c:CanvasRenderingContext2D,hud:Telemetry,w:number,h:number,desktop:boolean,firstPaint:boolean) {
  const {guide,progress:p,distance,relay}=hud;
  const {band,chevron}=racingCanvas(c);
  const middle=w/2;
  c.save();
  if(guide) {
    const step=guide.stage;
    const hint=(x:number,y:number,label:string)=>{
      const bob=3*Math.sin(guide.elapsed*7);
      band(x-37,y-48+bob,74,25,6,gold);
      c.fillStyle='#142534';c.font='bold 14px sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(label,x,y-35+bob);
      c.save();c.translate(x,y-15+bob);c.rotate(Math.PI/2);chevron(0,0,8,gold);c.restore();
    };
    if(step==='gas')hint(w-40,h-98,desktop?'W / ↑':'按住');
    if(step==='steer') {
      hint(46,h-74,desktop?'A / ←':'向左');
      hint(142,h-74,desktop?'D / →':'向右');
    }
    if(step==='brake' || step==='release')hint(w-129,h-66,step==='release'?'松开':desktop?'S / ↓':'轻按');
    // 起飞和落地时把画面中心留给特技读数。
    if(step!=='landing' && !(step==='ramp' && hud.stuntVisible)) {
      const index=guide.aligning?1:step==='steer'?2:3;
      const message=step==='gas'?'按住油门，追上黄色跳板':
        step==='ramp'?'已对准跳板，直行飞跃':step==='steer'?'按左或右，换到旁边车道':
        step==='brake'?'轻按刹车减速':step==='release'?'松开刹车，恢复自动巡航':'松开踏板可自动巡航';
      band(middle-152,6,304,44,10,dark,'#ffffff55');
      band(middle-152,6,80,44,10,step==='free'?mint:gold);
      c.textAlign='center';c.textBaseline='middle';c.font='bold 15px sans-serif';c.fillStyle='#132833';
      c.fillText(step==='free'?'自由驾驶':'首驾 '+index+'/3',middle-112,28);
      c.fillStyle=cream;c.font='bold 17px sans-serif';c.fillText(message,middle+35,28,209);
    }
  }
  const {road,rampAhead}=hud;
  const challenge=p.challenges;
  const free=!guide && !hud.stuntVisible && !p.closePassLeft;
  const celebrate=free && challenge?.celebration && !relay?.feedbackLeft && rampAhead===null;
  if(free && !celebrate && p.goldenLeft>0) {
    const y=27;
    const headline=road.remaining<=120?road.next.name+' '+Math.ceil(road.remaining)+'m':'黄金车流';
    band(middle-118,y,236,30,7,dark,'#ffcb69');
    band(middle-118,y,10,30,7,gold);
    readout(c,headline+'  ·  惊险超车 ×2',middle-16,y+15,14,gold,'center');
    readout(c,Math.ceil(p.goldenLeft)+'s',middle+89,y+15,15,cream,'center');
    band(middle-116,y+29,Math.max(2,226*p.goldenLeft/goldenSeconds),3,1,gold);
  } else if(free && !celebrate && (road.remaining<=120 || rampAhead!==null)) {
    const ramp=rampAhead!==null;
    const label=ramp?'中道双跳 '+rampAhead+'m · 可绕行':road.next.name+'   '+Math.ceil(road.remaining)+' m';
    const y=27;
    band(middle-101,y,202,30,7,dark);
    band(middle-101,y,11,30,7,ramp?gold:mint);
    readout(c,label,middle+3,y+15,15,ramp?gold:cream,'center');
  } else if(celebrate && challenge) {
    const age=celebrationSeconds-challenge.celebration;
    const pop=Math.sin(Math.min(1,age/.36)*Math.PI)*.14;
    c.save();
    c.globalAlpha=Math.min(1,challenge.celebration*4);
    c.translate(middle,44);
    c.scale(1+pop,1+pop);
    band(-109,-22,218,48,13,dark,'#ffda67');
    for(const side of [-1,1]) {
      c.save();c.scale(side,1);
      for(let i=0;i<3;i++)band(106+i*10+pop*30,-12,6,28,4,i===0?cream:gold);
      c.restore();
    }
    readout(c,'刷新个人纪录',0,-4,23,'#ffdb60','center');
    const bonus=challenge.prize?'   首破 +'+challenge.prize+' 币':'';
    readout(c,'原纪录 '+challenge.best+' '+challenge.unit+bonus,0,16,13,cream,'center');
    if(p.goldenLeft>0)readout(c,'惊险超车 ×2  '+Math.ceil(p.goldenLeft)+'s',0,38,13,gold,'center');
    c.restore();
  }
  const {target,start,coins}=p.goal;
  const y=relay?169:92;
  const reached=p.goalLeft>0 && p.reached;
  const color=reached?mint:gold;
  readout(c,reached?reached.target+' m 达成  +'+reached.coins+' 币':'距 '+target+' m 还差 '+(target-distance)+' m',5,y,14,color);
  band(4,y+11,148,6,2,dark);
  const fraction=(distance-start)/(target-start);
  if(fraction>0)band(4,y+11,Math.max(2,148*fraction),6,2,color);
  if(firstPaint && reached && reached.target===500)readout(c,'结算解锁极光紫',159,y+13,13,'#e6ceff');
  else if(!reached)readout(c,'+'+coins+' 币'+(firstPaint && target===500?' · 极光紫':''),159,y+13,13,cream);
  if(challenge && !guide) {
    const g=challenge;
    let line=y+36;
    if(g.best>0 && !g.broken && (g.near || g.chasing)) {
      readout(c,(g.chasing?'追纪录':'破纪录')+'  还差 '+g.remaining+' '+g.unit,5,line,14,gold);
      line+=21;
    }
    if(!relay?.feedbackLeft) {
      const {speedKmh,seconds,safeMeters}=g.config;
      const text=g.highDone && g.safeDone?'高速、无碰撞挑战完成':
        g.completedLeft>0?(g.completed==='speed'?'持续高速达成':safeMeters+' m 无碰撞达成'):
        g.safeDone || (!g.highDone && g.highSeconds>0)?
          '≥'+speedKmh+' km/h  '+(Math.floor(g.highSeconds*10)/10).toFixed(1)+' / '+seconds+' 秒':
          '无碰撞  '+Math.floor(g.safeMeters)+' / '+safeMeters+' m';
      readout(c,text,5,line,13,g.completedLeft>0?gold:mint);
    }
  }
  c.restore();
}
