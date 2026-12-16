import * as T from 'three';
import {createCanvas,getTextureContext} from './canvas';
import type {HighwayRun} from '../simulation/HighwayRun';

// 仅场景层有这块牌。它不改变 NPC、计时门、跳板或碰撞体。
export function createRecordSign(scene:T.Scene) {
  const board=new T.Group();
  const canvas=createCanvas();
  canvas.width=512;canvas.height=256;
  const c=getTextureContext(canvas);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.PlaneGeometry(3.4,1.7),new T.MeshBasicMaterial({map,toneMapped:false}));
  plate.position.y=2.45;
  const pole=new T.Mesh(new T.BoxGeometry(.16,1.65,.16),new T.MeshBasicMaterial({color:0xffbd4d}));
  pole.position.y=.825;
  board.add(plate,pole);
  board.visible=false;
  scene.add(board);
  let previous='';
  return (run:HighwayRun,hidden:boolean)=>{
    const goals=run.progress.challenges;
    const gate=run.relay;
    board.visible=false;
    if(hidden || !goals?.best || goals.broken || (gate && gate.passed!==goals.best))return;
    const left=(gate?.nextDistance??goals.best)-run.distance;
    if(left>155 || left<0)return;
    const label=gate?'第 '+(goals.best+1)+' 道':goals.best+' m';
    if(previous!==label) {
      previous=label;
      c.fillStyle='#ffbf49';c.fillRect(0,0,512,256);
      c.fillStyle='#10283a';c.fillRect(8,8,496,240);
      c.fillStyle='#ffca54';c.fillRect(8,8,496,91);
      c.fillStyle='#132736';
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)
        c.fillRect(34+i*15,24+j*15,15,15);
      c.textAlign='center';c.textBaseline='middle';
      c.font='bold 61px sans-serif';c.fillText(gate?'破纪录门':'个人最佳',291,56);
      c.fillStyle='#fff9df';c.font='bold 106px sans-serif';c.fillText(label,256,175,455);
      map.needsUpdate=true;
    }
    const side=gate?.lane===2?-1:1;
    board.position.set(side*6.25,0,-left);
    board.rotation.y=-side*.42;
    board.visible=true;
  };
}
