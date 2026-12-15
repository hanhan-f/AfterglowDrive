import * as T from 'three';
import {createCanvas,getTextureContext} from '../render/canvas';
import type {HighwayRun} from '../simulation/HighwayRun';

const outline='#17232d';
const width=248, height=108;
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
    this.layer.visible=!!(flight?.launched || landed);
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
