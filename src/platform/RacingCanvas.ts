import type {Box} from './GaragePanel';

// 共用的斜切色带、旗纹与方向标记。
export function racingCanvas(c:CanvasRenderingContext2D) {
  function band(x:number,y:number,width:number,height:number,slant:number,fill:string|CanvasGradient,edge?:string) {
    c.beginPath();c.moveTo(x+slant,y);c.lineTo(x+width,y);
    c.lineTo(x+width-slant,y+height);c.lineTo(x,y+height);c.closePath();
    c.fillStyle=fill;c.fill();
    if(edge) { c.strokeStyle=edge;c.lineWidth=1;c.stroke(); }
  }
  function chevron(x:number,y:number,size:number,color:string) {
    c.beginPath();c.moveTo(x,y-size);c.lineTo(x+size*.7,y);c.lineTo(x-size*.28,y+size);
    c.lineWidth=size*.48;c.strokeStyle=color;c.stroke();
  }
  function stripes(x:number,y:number) {
    for(let i=0;i<3;i++) band(x+i*8,y,10,13,5,['#ff7550','#ffa655','#ffca73'][i]);
  }
  // 紧接着 band 调用，沿刚画好的轮廓裁切。
  function checks(right:number,y:number,height:number,tile=10,light=false) {
    c.save();c.clip();c.translate(right-7*tile,y);c.transform(1,0,-.26,1,0,0);
    for(let col=0;col<8;col++) {
      c.fillStyle='rgba('+(light?'215,236,255':'177,74,26')+','+(.025*col)+')';
      for(let row=col%2;row*tile<height;row+=2) c.fillRect(col*tile,row*tile,tile,tile);
    }
    c.restore();
  }
  // 暂停与设置使用同一侧栏。背景延伸至屏幕边缘，控件以安全区为原点。
  function sidePanel(screen:Box,w:number,h:number) {
    const scale=Math.min(w/650,h/330,1.65),top=(h-330*scale)/2;
    const panel=c.createLinearGradient(0,0,355*scale,0);
    panel.addColorStop(0,'rgba(9,22,34,.98)');panel.addColorStop(1,'rgba(13,34,46,.92)');
    const edge=365*scale,slant=35*scale;
    band(screen.x-slant,screen.y,edge-screen.x+slant,screen.h,slant,panel);
    band(edge-slant,screen.y,slant+3,screen.h,slant,'#ffb34f');
    band(edge-slant+6,screen.y,slant+2,screen.h,slant,'rgba(255,145,66,.6)');
    c.translate(0,top);c.scale(scale,scale);
    return {scale,top};
  }
  return {band,chevron,stripes,checks,sidePanel};
}
