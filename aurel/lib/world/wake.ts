import * as THREE from 'three';
import { NOISE } from '../gl/glsl';
import { drawPass, passMaterial } from '../gl/pass';
import { HULL_GLSL } from './hull';

const WAKE = /* glsl */ `
      varying vec2 vUv;uniform sampler2D tPrev;uniform vec2 uShift;uniform vec4 uBox;uniform float uDt;uniform float uSpeed;uniform vec2 uProps;uniform float uT;uniform float uYaw;uniform float uHeave;
      ${NOISE}${HULL_GLSL}
      vec4 P(vec2 u){vec4 c=texture2D(tPrev,u);return all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))?c:vec4(0.);}
      void main(){
        vec2 u=vUv+uShift;float e=uBox.w;vec4 c=P(u);
        vec4 n=P(u+vec2(0,e)),s=P(u-vec2(0,e)),w=P(u-vec2(e,0)),x=P(u+vec2(e,0));
        float dx=uBox.z*uBox.w;float lap=(n.r+s.r+w.r+x.r-4.*c.r)/(dx*dx);
        float sp=abs(uSpeed);
        // wave speed tied to hull speed keeps the arms near the 19.5 degree Kelvin angle
        float cs=clamp(sp*.36,1.5,4.2);
        float v=c.g+cs*cs*lap*uDt;v*=exp(-uDt*.22);float h=c.r+v*uDt;h*=exp(-uDt*.05);
        vec2 wp=uBox.xy+(vUv-.5)*uBox.z;vec2 q=toShip(wp);float d=hullDist(q);
        float k=sp/9.3,k2=k*k;float dir=sign(uSpeed+1e-4);
        float nz=pn(wp*.8+uT*.7,vec2(4096.));float nz2=pn(wp*2.3-uT*1.3,vec2(4096.));
        // pressure: bow shoulder lifts, quarters and transom draw down
        float skin=exp(-max(d,0.)*max(d,0.)*.55)*step(-1.2,d);
        float bow=dir>0.?smoothstep(-31.,-27.,q.y)*(1.-smoothstep(-22.,-8.,q.y)):smoothstep(44.,39.,q.y)*smoothstep(33.,37.,q.y);
        float quarter=smoothstep(18.,34.,q.y)*(1.-smoothstep(39.,42.,q.y));
        v+=uDt*skin*(bow*8.5*k2-quarter*3.4*k2)*(1.+nz*.5);
        // rooster ridge where the flow closes behind the transom
        v+=uDt*2.6*k2*exp(-q.x*q.x*.05-pow(q.y-48.,2.)*.03)*(1.+nz);
        v+=uDt*skin*(1.-bow)*(uHeave*1.3+nz2*.35);
        v-=uDt*skin*uYaw*sign(q.x)*(q.y-4.)*.08;
        if(d<-1.2){h*=.9;v*=.9;}
        float foam=c.b,air=c.a;
        float blur=(n.b+s.b+w.b+x.b)*.25;foam=mix(foam,blur,.02);air=mix(air,(n.a+s.a+w.a+x.a)*.25,.035);
        foam*=exp(-uDt/15.);air*=exp(-uDt/26.);
        float tear=smoothstep(-.25,.6,nz+nz2*.5);
        foam+=uDt*bow*exp(-max(d,0.)*1.1)*step(-.8,d)*k2*9.*tear;
        foam+=uDt*exp(-max(d,0.)*2.4)*step(-.5,d)*(.16+k*1.3)*tear*step(q.y,39.5);
        // crests thrown by the bow wave break
        foam+=uDt*smoothstep(.34,.8,h)*1.6*tear;
        // transom and propeller wash
        float back=smoothstep(38.5,40.,q.y)*(1.-smoothstep(43.,50.,q.y));
        foam+=uDt*back*smoothstep(8.2,5.5,abs(q.x))*k*3.6*(.35+.65*tear);
        vec2 pc=vec2(abs(q.x)-3.1,q.y-41.5);float thr=q.x>0.?uProps.x:uProps.y;
        float jet=exp(-pc.x*pc.x*.32-pc.y*pc.y*.07)*abs(thr);
        foam+=uDt*jet*4.2*(.4+.8*tear);air+=uDt*(jet*3.4+back*smoothstep(8.,5.,abs(q.x))*k*1.5);v+=uDt*jet*nz2*5.;
        vec2 edge=smoothstep(vec2(0.),vec2(.06),vUv)*smoothstep(vec2(0.),vec2(.06),1.-vUv);float ed=edge.x*edge.y;
        gl_FragColor=vec4(clamp(h,-2.,2.)*mix(.9,1.,ed),clamp(v,-6.,6.)*mix(.9,1.,ed),clamp(foam,0.,1.5)*mix(.96,1.,ed),clamp(air,0.,1.2)*mix(.96,1.,ed));
      }`;
export const wakePasses = () => [passMaterial(WAKE)];

/**
 * A moving window of simulated water around the yacht. R height, G velocity, B foam, A aeration.
 * The hull pushes on it, propellers churn it, and what they leave behind stays in the world and fades.
 */
export class Wake {
  size: number; res: number;
  private a: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget;
  private mat: THREE.ShaderMaterial;
  centre = new THREE.Vector2(1e6, 0);
  uniforms: { tWake: THREE.IUniform<THREE.Texture>; uWakeBox: THREE.IUniform<THREE.Vector4> };
  private acc = 0;

  constructor(private gl: THREE.WebGLRenderer, res = 512, size = 300) {
    this.res = res; this.size = size;
    const mk = () => new THREE.WebGLRenderTarget(res, res, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter });
    this.a = mk(); this.b = mk();
    this.uniforms = { tWake: { value: this.a.texture }, uWakeBox: { value: new THREE.Vector4(0, 0, size, 1 / res) } };
    this.mat = passMaterial(WAKE, {
      tPrev: { value: null }, uShift: { value: new THREE.Vector2() }, uBox: { value: new THREE.Vector4() }, uDt: { value: 1 / 60 }, uSpeed: { value: 0 },
      uProps: { value: new THREE.Vector2() }, uShip: { value: new THREE.Vector4(0, 0, 0, 1) }, uT: { value: 0 }, uYaw: { value: 0 }, uHeave: { value: 0 },
    });
    this.clear();
  }
  clear() {
    const prev = this.gl.getRenderTarget(), c = this.gl.getClearColor(new THREE.Color()), al = this.gl.getClearAlpha();
    this.gl.setClearColor(0, 0);
    for (const t of [this.a, this.b]) { this.gl.setRenderTarget(t); this.gl.clear(); }
    this.gl.setClearColor(c, al); this.gl.setRenderTarget(prev);
  }
  update(dt: number, s: { x: number; z: number; sin: number; cos: number; speed: number; propS: number; propP: number; yaw: number; heave: number; time: number }) {
    this.acc = Math.min(this.acc + dt, 1 / 20);
    const step = 1 / 60;
    while (this.acc >= step) {
      this.acc -= step;
      const u = this.mat.uniforms, texel = this.size / this.res;
      // the window trails the yacht so more of the wake is kept
      const back = 46 * Math.min(1, Math.abs(s.speed) / 5);
      const cx = Math.round((s.x + s.sin * back) / texel) * texel, cz = Math.round((s.z + s.cos * back) / texel) * texel;
      u.uShift.value.set((cx - this.centre.x) / this.size, (cz - this.centre.y) / this.size);
      this.centre.set(cx, cz);
      u.tPrev.value = this.a.texture;
      u.uBox.value.set(cx, cz, this.size, 1 / this.res);
      u.uDt.value = step; u.uSpeed.value = s.speed; u.uProps.value.set(s.propS, s.propP);
      u.uShip.value.set(s.x, s.z, s.sin, s.cos); u.uT.value = s.time % 500; u.uYaw.value = s.yaw; u.uHeave.value = s.heave;
      drawPass(this.gl, this.mat, this.b);
      [this.a, this.b] = [this.b, this.a];
    }
    this.uniforms.tWake.value = this.a.texture;
    this.uniforms.uWakeBox.value.set(this.centre.x, this.centre.y, this.size, 1 / this.res);
  }
  dispose() { this.a.dispose(); this.b.dispose(); }
}
