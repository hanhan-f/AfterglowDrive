import * as T from 'three';
import {createCanvas, getTextureContext} from './canvas';
import type {RelayChallenge} from '../simulation/RelayChallenge';

function gateMaterial(color:string, seconds:number) {
  const canvas=createCanvas();
  canvas.width=canvas.height=256;
  const c=getTextureContext(canvas);
  const glow=c.createLinearGradient(0,48,0,256);
  glow.addColorStop(0,color);
  glow.addColorStop(.45,'transparent');
  glow.addColorStop(1,color);
  c.globalAlpha=.32;
  c.fillStyle=glow;
  c.fillRect(28,48,200,208);
  c.globalAlpha=1;
  c.strokeStyle='#10262c';
  c.beginPath();
  c.moveTo(28,256);c.lineTo(28,66);c.lineTo(46,48);
  c.lineTo(210,48);c.lineTo(228,66);c.lineTo(228,256);
  c.lineWidth=16;c.stroke();
  c.strokeStyle=color;c.lineWidth=10;c.stroke();
  c.strokeStyle='#fffde6';c.lineWidth=3;c.stroke();
  c.fillStyle=color;
  c.fillRect(54,4,148,74);
  c.fillStyle='#10262c';
  c.fillRect(59,9,138,64);
  c.textAlign='center';
  c.textBaseline='middle';
  c.font='bold 54px sans-serif';
  c.fillStyle=color;
  c.fillText('+'+seconds+'s',128,43);
  for (const y of [90,115]) {
    c.beginPath();
    c.moveTo(96,y);c.lineTo(128,y+13);c.lineTo(160,y);
    c.lineTo(160,y+13);c.lineTo(128,y+26);c.lineTo(96,y+13);
    c.fill();
  }
  c.fillRect(22,249,212,7);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false});
}

export function createRelayGate(scene:T.Scene) {
  // 两种门共用几何体，过门时只切换可见性，不重新上传纹理。
  const shape=new T.PlaneGeometry(4.2,4.2);
  const regular=new T.Mesh(shape,gateMaterial('#61ffcf',4));
  const combo=new T.Mesh(shape,gateMaterial('#ffc153',6));
  scene.add(regular,combo);
  return (relay:RelayChallenge|null,distance:number)=>{
    regular.visible=combo.visible=false;
    if (!relay || relay.nextDistance-distance>225) return;
    const gate=relay.bonus===6?combo:regular;
    gate.visible=true;
    gate.position.set(relay.gateX,2.1,distance-relay.nextDistance);
  };
}
