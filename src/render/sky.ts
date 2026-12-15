import * as T from 'three';
import type {CoastalWeather} from '../simulation/CoastalWeather';

export function createSky(scene: T.Scene) {
  const uniforms = {
    zenith:{value:new T.Color()}, horizon:{value:new T.Color()},
    sun:{value:new T.Vector2()}, moon:{value:new T.Vector2()}, cloud:{value:0},
    daylight:{value:0}, darkness:{value:0}, mist:{value:0}, aspect:{value:1}, time:{value:0},
  };
  const material = new T.ShaderMaterial({
    uniforms, depthTest:false, depthWrite:false,
    vertexShader: `varying vec2 coord;
      void main() {coord=uv; gl_Position=vec4(position.xy, .9999, 1.);}`,
    fragmentShader: `varying vec2 coord;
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
      }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2,2), material);
  quad.frustumCulled = false;
  quad.renderOrder = -100;
  scene.add(quad);
  return (top:T.Color, bottom:T.Color, phase:number, dark:number, w:CoastalWeather, aspect:number) => {
    uniforms.zenith.value.copy(top);
    uniforms.horizon.value.copy(bottom);
    // 早晨的太阳从海面升起，避免被左侧山壁遮住。
    const morning=1-T.MathUtils.smoothstep(phase,.45,1.5);
    uniforms.sun.value.set(.48-.34*Math.cos(phase)+.58*morning, .34-.29*Math.sin(phase));
    uniforms.moon.value.set(.48+.34*Math.cos(phase), .34+.29*Math.sin(phase));
    uniforms.daylight.value = T.MathUtils.smoothstep(Math.sin(phase),-.18,.02);
    uniforms.darkness.value = dark;
    uniforms.cloud.value = w.cloud;
    uniforms.mist.value = w.mist;
    uniforms.aspect.value = aspect;
    uniforms.time.value = w.elapsed;
  };
}
