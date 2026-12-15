import * as T from 'three';
import {createCanvas,getTextureContext} from '../render/canvas';
import type {HighwayRun} from '../simulation/HighwayRun';
import {closePassSeconds} from '../simulation/DriveProgress';
import {closePassCoins} from '../economy/rewards';

const outline='#17232d';
const width=312, height=112;
export const airTime = (ms:number) => (Math.floor(ms/10)/100).toFixed(2);

export function readout(c:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,
  color:string|CanvasGradient,align:CanvasTextAlign='left') {
  c.font='bold '+size+'px sans-serif';
  c.textBaseline='middle';
  c.textAlign=align;
  c.lineJoin='round';
  c.strokeStyle=outline;
  c.lineWidth=Math.max(3,size*.16);
  c.strokeText(text,x,y);
  c.fillStyle=color;
  c.fillText(text,x,y);
}

// 特技数字按渲染帧更新。单独上传小纹理，避免每帧重绘全屏操作层。
export class StuntDisplay {
  private canvas=createCanvas();
  private c=getTextureContext(this.canvas);
  private texture=new T.CanvasTexture(this.canvas);
  readonly layer=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
    map:this.texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
  }));

  constructor() {
    this.canvas.width=width*2;
    this.canvas.height=height*2;
    this.texture.colorSpace=T.SRGBColorSpace;
    this.texture.generateMipmaps=false;
    this.texture.minFilter=T.LinearFilter;
    this.layer.renderOrder=1;
    this.layer.visible=false;
  }
  resize(w:number,h:number,cx:number,top:number,scale:number) {
    this.layer.scale.set(width*scale/w,height*scale/h,1);
    this.layer.position.set(2*cx/w-1,1-(2*top+height*scale)/h,0);
  }
  draw(run:HighwayRun|undefined,trial:boolean) {
    const jump=run?.jump, flight=jump?.flight, landed=run?.lastStunt;
    const closeLeft=trial ? 0 : run?.progress.closePassLeft ?? 0;
    this.layer.visible=!!(flight?.launched || landed || closeLeft>0);
    if (!this.layer.visible) return;
    const c=this.c;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,this.canvas.width,this.canvas.height);
    c.setTransform(2,0,0,2,width,0);
    c.save();
    if (jump && flight?.launched) {
      const t=flight.elapsed, degrees=Math.floor(Math.abs(jump.roll)*180/Math.PI);
      // 每十分之一秒轻弹，计入一档滞空奖励时放大并回落。
      const beat=(1-(t*10)%1)**3;
      const burst=Math.max(0,1-(t%.5)/.22)**2;
      const size=38+Math.min(10,t*8)+beat*4+burst*12;
      this.score(airTime(t*1000),'滞空','秒',size,44-3*beat-6*burst,t>=1?'#ff9252':'#ffbd47');
      this.detail(degrees?'横滚 '+degrees+'°':'平稳飞跃',degrees>=325?'#80ffd1':'#fff4d7',burst);
    } else if (closeLeft>0 && (!landed || closePassSeconds-closeLeft<1.6-landed.remaining)) {
      this.closePass(closeLeft,!!run?.progress.lastPassGolden);
    } else if (landed) {
      const age=1.6-landed.remaining;
      const pop=Math.max(0,1-age/.32)**2;
      const fade=Math.min(1,landed.remaining/.35);
      c.globalAlpha=fade;
      c.translate(0,(fade-1)*16);
      if (trial) readout(c,'试驾特技完成',0,40,24,'#81ffd4','center');
      else this.score('+'+landed.coins,'特技','里程币',46+19*pop,40-4*pop,'#51f7bd');
      this.detail('滞空 '+airTime(landed.airtimeMs)+' 秒'+
        (landed.rolls?'  ·  横滚 ×'+landed.rolls:'  ·  平稳落地'),'#fff4d7',pop);
    }
    c.restore();
    this.texture.needsUpdate=true;
  }
  private closePass(left:number,doubled:boolean) {
    const c=this.c,t=closePassSeconds-left;
    // 快速砸入，回弹两次后定住。时钟来自驾驶模拟，暂停时冻结。
    const hit=Math.min(1,t/.085),after=Math.max(0,t-.085);
    const scale=hit<1 ? .42+.84*(1-(1-hit)**2) : 1+.26*Math.exp(-11*after)*Math.cos(30*after);
    const exit=1-Math.min(1,left/.22);
    c.globalAlpha=1-exit;
    c.translate(0,43+10*(1-hit)-13*exit*exit);
    c.rotate(-.065);

    // 放射线在字停住之后继续向两边飞出，和字形分开缩放。
    if(t<.48) {
      const u=t/.48,travel=1-(1-u)**3;
      c.save();
      c.globalAlpha=1-u*u;
      for(const side of [-1,1]) {
        for(let i=0;i<7;i++) {
          const x=side*(39+travel*(87+i%3*8));
          const y=(i-3)*(3+travel*10);
          const length=(1-u)*(i%2?35:23);
          c.fillStyle=['#fffbd4','#ff7934','#ffcf43'][i%3];
          c.beginPath();
          c.moveTo(x,y);
          c.lineTo(x-side*length,y*.61-3*(1-u));
          c.lineTo(x-side*length,y*.61+3*(1-u));
          c.fill();
        }
      }
      c.restore();
    }
    c.scale(scale,scale);
    c.transform(1,0,-.15,1,0,0);
    // 两侧切角和底部亮边用与主菜单相同的赛道配色。
    for(const side of [-1,1]) {
      c.save();c.scale(side,1);
      c.fillStyle='#ff5a25';
      c.beginPath();c.moveTo(50,-14);c.lineTo(109,-22);c.lineTo(89,-4);
      c.lineTo(115,-7);c.lineTo(78,13);c.lineTo(103,17);c.lineTo(46,20);c.fill();
      c.fillStyle='#ffda48';
      c.beginPath();c.moveTo(58,-6);c.lineTo(97,-14);c.lineTo(79,1);
      c.lineTo(101,-1);c.lineTo(55,16);c.fill();
      c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.font='900 36px sans-serif';
    const title='惊险超车';
    c.lineWidth=9;c.strokeStyle='#141e2e';
    c.strokeText(title,0,4);c.strokeText(title,0,0);
    c.lineWidth=2;c.strokeStyle='#df4318';c.strokeText(title,0,4);
    const gold=c.createLinearGradient(0,-16,0,17);
    gold.addColorStop(0,'#ffffff');gold.addColorStop(.47,'#fff7bc');
    gold.addColorStop(.5,'#ffdb49');gold.addColorStop(1,'#ff9526');
    c.fillStyle=gold;c.fillText(title,0,0);
    c.translate(0,31);
    const bonus=Math.min(1,Math.max(0,(t-.04)/.12));
    c.scale(1,.65+.35*bonus);
    c.fillStyle='#141e2e';c.fillRect(-50,-11,100,24);
    c.fillStyle='#ffb32b';c.fillRect(-50,12,100,2);
    c.fillStyle=doubled?'#ffdc59':'#80ffdc';c.font='bold 21px sans-serif';
    c.fillText('+'+closePassCoins*(doubled?2:1),-24,1);
    c.fillStyle='#fff8e3';c.font='bold 15px sans-serif';c.fillText('里程币',16,1);
  }
  private score(value:string,left:string,right:string,size:number,y:number,color:string) {
    const c=this.c;
    c.save();
    c.translate(0,y);
    c.transform(1,0,-.17,1,0,0);
    const fill=c.createLinearGradient(0,-size*.34,0,size*.32);
    fill.addColorStop(0,'#fffce5');
    fill.addColorStop(.55,color);
    fill.addColorStop(1,color);
    readout(c,value,0,3,size,outline,'center');
    readout(c,value,0,0,size,fill,'center');
    const edge=c.measureText(value).width/2+9;
    readout(c,left,-edge,6,16,'#fff4d7','right');
    readout(c,right,edge,6,16,'#fff4d7');
    c.restore();
  }
  private detail(text:string,color:string,pulse:number) {
    const c=this.c;
    readout(c,text,0,80,17,color,'center');
    const edge=c.measureText(text).width/2+8;
    for (const side of [-1,1]) {
      c.fillStyle='#ffbc59';
      c.beginPath();
      c.moveTo(side*edge,78);
      c.lineTo(side*Math.min(width/2-2,edge+22+12*pulse),80);
      c.lineTo(side*edge,82);
      c.fill();
    }
  }
  dispose() {
    this.texture.dispose();
    this.layer.material.dispose();
    this.layer.geometry.dispose();
  }
}
