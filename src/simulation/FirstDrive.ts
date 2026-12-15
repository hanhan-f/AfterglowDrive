import {trafficBodies,type TrafficCar} from './vehicles.ts';

// 首段仍使用正常的追车、上板、滞空和落地物理。落地后再开放自由转向。
export class FirstDrive {
  stage:'gas'|'ramp'|'landing'|'steer'|'brake'|'release'|'free'='gas';
  elapsed=0;
  get aligning() {return this.stage==='gas' || this.stage==='ramp';}

  traffic():TrafficCar[] {
    const car=(id:number,kind:'sedan'|'carrier',lane:number,z:number):TrafficCar=>({
      id,kind,lane,x:(lane-1)*3.6,z,...trafficBodies[kind],desiredSpeed:11,speed:11,style:0,passed:false
    });
    return [car(0,'sedan',0,-40),car(1,'carrier',1,-78)];
  }

  advance(dt:number,pedal:number,x:number,landed:boolean) {
    this.elapsed+=dt;
    const previous=this.stage;
    switch(this.stage) {
      case 'gas':
        if(pedal>0 || this.elapsed>=2.4)this.stage='ramp';
        break;
      case 'ramp':
        if(landed)this.stage='landing';
        break;
      case 'landing':
        if(this.elapsed>=1.65)this.stage='steer';
        break;
      case 'steer':
        if((Math.abs(x)>2 && this.elapsed>=.6) || this.elapsed>=4)this.stage='brake';
        break;
      case 'brake':
        if(pedal<0)this.stage='release';
        else if(this.elapsed>=3.5)this.stage='free';
        break;
      case 'release':
        if(pedal>=0 || this.elapsed>=3)this.stage='free';
        break;
      case 'free':
        return this.elapsed>=2;
    }
    if(previous!==this.stage)this.elapsed=0;
    return false;
  }
}
