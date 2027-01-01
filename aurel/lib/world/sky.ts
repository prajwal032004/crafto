import * as THREE from 'three';
import { NOISE, SKY_LOOKUP } from '../gl/glsl';
import { drawPass, passMaterial } from '../gl/pass';
import type { Env } from './env';

/**
 * A physically based HDR sky made on the GPU: single-scattering air, lit clouds, sun disc.
 * It is rendered to a half-float panorama that the water reflects and the yacht is lit by.
 */
const ATMOS = /* glsl */ `
varying vec2 vUv;uniform vec3 uSun;uniform float uHaze;
const float RE=6371e3,RA=6471e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);
float hit(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;return q<0.?-1.:-b+sqrt(q);}
void main(){
  float e=(vUv.y-.5)*2.;e=sign(e)*e*e*1.5707963;float az=(vUv.x-.5)*6.2831853;
  vec3 d=vec3(cos(e)*cos(az),sin(e),cos(e)*sin(az));
  vec3 dd=normalize(vec3(d.x,max(d.y,.0015),d.z));
  vec3 o=vec3(0.,RE+60.,0.);float L=hit(o,dd,RA);float BM=21e-6*(.25+uHaze*1.5);
  const int N=20;const int M=5;vec3 sr=vec3(0.),sm=vec3(0.),ms=vec3(0.);float oR=0.,oM=0.;float prev=0.;
  for(int i=0;i<N;i++){
    float f=(float(i)+1.)/float(N);float t=L*f*f;float ds=t-prev;vec3 p=o+dd*(prev+ds*.5);prev=t;
    float h=length(p)-RE;float r=exp(-h/8000.)*ds,m=exp(-h/1200.)*ds;oR+=r*.5;oM+=m*.5;
    float l=hit(p,uSun,RA);float dl=l/float(M);float lR=0.,lM=0.;
    for(int j=0;j<M;j++){float hh=max(length(p+uSun*dl*(float(j)+.5))-RE,0.);lR+=exp(-hh/8000.)*dl;lM+=exp(-hh/1200.)*dl;}
    // soft earth shadow
    float b=dot(p,uSun);float alt=sqrt(max(dot(p,p)-b*b,0.))-RE;float sh=b>0.?1.:smoothstep(-6000.,9000.,alt);
    vec3 ozone=vec3(.65e-6,1.88e-6,.085e-6)*1.6;
    vec3 T=exp(-(BR*(oR+lR)+ozone*(oR+lR)+BM*1.1*(oM+lM)))*sh;
    sr+=T*r;sm+=T*m;ms+=exp(-(BR*(oR+lR*.35)+BM*.5*oM))*r*mix(.25,1.,sh);
    oR+=r*.5;oM+=m*.5;
  }
  float mu=dot(dd,uSun);float g=.78;
  float pR=.0596831*(1.+mu*mu);float pM=.1193662*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
  vec3 c=10.*(sr*BR*pR+sm*BM*pM+ms*BR*mix(.030,.014,smoothstep(.05,.5,uSun.y))*smoothstep(-.2,.16,uSun.y)*mix(vec3(1.16,.96,1.),vec3(1.),smoothstep(.0,.4,uSun.y)));
  c+=vec3(.0012,.0022,.005)*(1.+max(d.y,0.));float tw=smoothstep(-.14,-.01,uSun.y)*(1.-smoothstep(.0,.16,uSun.y));c+=tw*mix(vec3(.030,.020,.022),vec3(.010,.024,.062),smoothstep(.0,.45,d.y));
  gl_FragColor=vec4(c,1.);
}`;

const CLOUD_TEX = /* glsl */ `
varying vec2 vUv;${NOISE}
void main(){
  vec2 p=vUv*8.;
  float a=pfbm(p,vec2(8.),7)*.5+.5;
  vec3 w=worley(vUv*12.,vec2(12.));vec3 w2=worley(vUv*28.,vec2(28.));
  float billow=1.-(w.x*.65+w2.x*.35);
  float fine=pfbm(vUv*40.+3.,vec2(40.),5)*.5+.5;
  float wisp=pfbm(vec2(vUv.x*6.,vUv.y*26.)+5.,vec2(6.,26.),6)*.5+.5;
  gl_FragColor=vec4(a,billow,fine,wisp);
}`;

export const SKY_COLOR = /* glsl */ `
const vec3 STUDIO=vec3(.010,.026,.055);
uniform sampler2D tAtmos;uniform sampler2D tCloud;uniform vec3 uSun;uniform vec3 uSunCol;uniform float uCloud;uniform float uCloudTime;uniform float uRain;
float cloudDensity(vec2 p){
  vec4 a=texture2D(tCloud,p*.085+uCloudTime*vec2(.0011,.0006));
  vec4 b=texture2D(tCloud,p*.31+uCloudTime*vec2(.0018,.0004));
  float shape=a.r*.62+a.g*.38;shape+=(b.g-.55)*.2+(b.b-.5)*.13;
  float cov=mix(.74,.30,uCloud)-.22*smoothstep(.8,1.,uCloud);
  return smoothstep(cov,cov+mix(.17,.34,uCloud),shape);
}
vec3 skyColor(vec3 d,float disc){
  vec3 air=texture2D(tAtmos,atmosUV(d)).rgb;
  vec3 zen=texture2D(tAtmos,atmosUV(normalize(vec3(uSun.z*.3,1.,-uSun.x*.3)))).rgb;
  float mu=max(dot(d,uSun),0.);vec3 c=air;
  c+=uSunCol*disc*(smoothstep(.99994,.99998,mu)*900.+pow(mu,1800.)*9.)*(1.-uCloud*uCloud);
  if(d.y>.004){
    float pl=1./(d.y+.07);vec2 p=d.xz*pl*1.25;
    // thin high cirrus
    float ci=texture2D(tCloud,p*.045+vec2(.3,.1)+uCloudTime*.0003).a;ci=smoothstep(.5,.86,ci)*.42*(1.-uCloud*.6);
    c=mix(c,c*.75+(uSunCol*(.38+1.7*pow(mu,10.))+zen*1.1)*.62,ci*smoothstep(.02,.2,d.y));
    float den=cloudDensity(p);
    if(den>.002){
      vec2 sd=uSun.xz/(abs(uSun.y)+.35);
      float occ=cloudDensity(p+sd*.16)*.6+cloudDensity(p+sd*.42)*.4;
      float lit=exp(-occ*mix(1.7,3.4,uCloud))*(1.-.35*den);
      float silver=pow(mu,14.)*2.6*(1.-den)+pow(mu,3.)*.35;
      vec3 amb=zen*1.5+air*.35+vec3(dot(zen,vec3(.33)))*.6;
      vec3 cc=uSunCol*(lit*1.05+silver*lit)+amb*(.62+.38*(1.-den));
      cc=mix(cc,vec3(dot(cc,vec3(.3,.5,.2)))*vec3(.92,.97,1.04)*mix(1.,.55,uRain),uCloud*.75);{vec4 bt=texture2D(tCloud,p*.05+uCloudTime*vec2(.0009,.0004));cc*=mix(1.,mix(.5,1.35,smoothstep(.3,.72,bt.r*.6+bt.g*.4)),smoothstep(.7,1.,uCloud));}
      float a=den*smoothstep(.004,.11,d.y)*mix(.93,1.,uCloud);
      c=mix(c,cc,a);
    }
  }
  return c;
}`;

const PANO = /* glsl */ `varying vec2 vUv;uniform float uGrey;${SKY_LOOKUP}${SKY_COLOR}
      void main(){float e=(vUv.y-.5)*3.1415927,a=(vUv.x-.5)*6.2831853;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));
      vec3 c;if(d.y<0.){vec3 up=skyColor(normalize(vec3(d.x,-d.y+.02,d.z)),0.);vec3 zen=texture2D(tAtmos,vec2(.5,.95)).rgb;c=mix(vec3(.012,.045,.07)*(dot(zen,vec3(.33))*4.+uSunCol*max(uSun.y,0.)*1.4),up*.8,pow(1.+d.y,5.));}
      else c=skyColor(d,0.);c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.02,1.,.97),uGrey*(d.y<0.?1.5:1.));gl_FragColor=vec4(min(c,vec3(24.)),1.);}`;
export const skyPasses = () => [passMaterial(ATMOS), passMaterial(CLOUD_TEX), passMaterial(PANO)];

export class Sky {
  atmos = new THREE.WebGLRenderTarget(256, 192, { type: THREE.HalfFloatType, depthBuffer: false });
  pano = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  cloud: THREE.WebGLRenderTarget;
  uniforms: Record<string, THREE.IUniform>;
  dome: THREE.Mesh;
  environment: THREE.Texture | null = null;
  private atmosMat; private panoMat; private pmrem; private pmremRT: ReturnType<THREE.PMREMGenerator['fromEquirectangular']> | null = null;
  private key = ''; private envKey = ''; private tick = 0; private lastEnv = -1;

  constructor(private gl: THREE.WebGLRenderer) {
    for (const t of [this.atmos.texture, this.pano.texture]) { t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.LinearSRGBColorSpace; }
    this.pano.texture.mapping = THREE.EquirectangularReflectionMapping;
    this.cloud = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 });
    drawPass(gl, passMaterial(CLOUD_TEX), this.cloud);
    this.uniforms = {
      tAtmos: { value: this.atmos.texture }, tCloud: { value: this.cloud.texture }, tSky: { value: this.pano.texture }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
      uCloud: { value: 0 }, uCloudTime: { value: 0 }, uRain: { value: 0 }, uHaze: { value: 0 }, uBelow: { value: 0 }, uStudio: { value: 0 }, uGrey: { value: 0 }, uBelowC: { value: new THREE.Color() },
    };
    this.atmosMat = passMaterial(ATMOS, this.uniforms);
    this.panoMat = passMaterial(PANO, this.uniforms);
    this.pmrem = new THREE.PMREMGenerator(gl);
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: this.uniforms, fog: false,
      vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_Position.z=p.w*.999999;}`,
      fragmentShader: `varying vec3 vD;uniform float uBelow,uStudio;uniform vec3 uBelowC;${SKY_LOOKUP}${SKY_COLOR}
      float dth(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec3 d=normalize(vD);d.y=max(d.y,0.0005);vec3 c=skyColor(normalize(d),1.);if(uBelow>.5)c=uBelowC*mix(.10,1.25,pow(clamp(vD.y/length(vD)*.5+.5,0.,1.),1.6));c=mix(c,STUDIO*(.55+.9*exp(-abs(vD.y/length(vD)+.05)*3.5)),uStudio);c*=1.+(dth(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
    }));
    this.dome.frustumCulled = false;
    this.dome.renderOrder = -10;
  }

  /** Redraws only what changed: air while the sun moves, panorama a few times a second, lighting when it matters. */
  update(env: Env, dt: number, force = false) {
    const u = this.uniforms, n = env.now;
    u.uSun.value.copy(env.sunDir);
    u.uSunCol.value.copy(env.sunColor).multiplyScalar(3.2);
    u.uCloud.value = n.cloud; u.uRain.value = n.rain; u.uHaze.value = n.haze;
    u.uCloudTime.value += dt * (0.6 + env.windNow * 0.12);
    this.tick++;
    const key = `${n.sunElev.toFixed(2)},${n.sunAz.toFixed(1)},${n.haze.toFixed(2)}`;
    const moved = key !== this.key;
    if (moved || force) { drawPass(this.gl, this.atmosMat, this.atmos); this.key = key; }
    if (force || (moved && this.tick % 3 === 0) || this.tick % 20 === 0) drawPass(this.gl, this.panoMat, this.pano);
    const ek = `${n.sunElev.toFixed(1)},${n.sunAz.toFixed(0)},${n.haze.toFixed(1)},${n.cloud.toFixed(2)},${n.rain.toFixed(1)}`;
    if (force || (ek !== this.envKey && env.time - this.lastEnv > 0.35)) {
      // light reaching the yacht has bounced about; it is greyer than the sky it came from
      u.uGrey.value = 0.42; drawPass(this.gl, this.panoMat, this.pano);
      this.pmremRT = this.pmrem.fromEquirectangular(this.pano.texture, this.pmremRT as never);
      this.environment = this.pmremRT.texture; u.uGrey.value = 0; drawPass(this.gl, this.panoMat, this.pano);
      this.envKey = ek; this.lastEnv = env.time;
    }
  }
  dispose() { this.atmos.dispose(); this.pano.dispose(); this.cloud.dispose(); this.pmrem.dispose(); this.pmremRT?.dispose(); }
}
