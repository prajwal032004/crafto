import * as THREE from 'three';
import { NOISE, SKY_LOOKUP } from '../gl/glsl';
import { drawPass, passMaterial } from '../gl/pass';
import { makeRippleMap } from '../gl/spectrum';
import { HULL_GLSL } from './hull';
import { WAVES_GLSL, waveAmp, waveChop, waveUniform } from './waves';
import type { Sky } from './sky';
import type { Wake } from './wake';
import type { Env } from './env';

/** Rings that widen with distance, so triangles stay about the same size on screen out to the horizon. */
function polarGrid(rings: number, segs: number) {
  const pos = new Float32Array((rings * segs + 1) * 3), idx: number[] = [];
  const r0 = 0.6, r1 = 38000, p = Math.pow(r1 / r0, 1 / (rings - 1));
  for (let i = 0; i < rings; i++) { const r = r0 * Math.pow(p, i); for (let j = 0; j < segs; j++) { const a = ((j + (i % 2) * 0.5) / segs) * Math.PI * 2, o = (i * segs + j + 1) * 3; pos[o] = Math.cos(a) * r; pos[o + 1] = r * Math.max(p - 1, (2 * Math.PI) / segs); pos[o + 2] = Math.sin(a) * r; } }
  for (let j = 0; j < segs; j++) idx.push(0, 1 + ((j + 1) % segs), 1 + j);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) { const a = 1 + i * segs + j, b = 1 + i * segs + ((j + 1) % segs), c = a + segs, d = b + segs; if (i % 2) idx.push(a, d, c, a, b, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

const FOAM_TEX = /* glsl */ `varying vec2 vUv;${NOISE}
void main(){
  vec2 w=vUv+.018*vec2(pfbm(vUv*6.,vec2(6.),4),pfbm(vUv*6.+9.,vec2(6.),4));
  vec3 a=worley(w*9.,vec2(9.)),b=worley(w*22.,vec2(22.)),c=worley(w*52.,vec2(52.));
  float lace=(1.-smoothstep(0.,.22,a.y-a.x))*.5+(1.-smoothstep(0.,.25,b.y-b.x))*.45+(1.-smoothstep(0.,.3,c.y-c.x))*.35;
  float patchy=pfbm(vUv*5.,vec2(5.),6)*.5+.5;float bub=1.-c.x;
  gl_FragColor=vec4(clamp(lace,0.,1.),patchy,clamp(bub,0.,1.),b.x);
}`;

export const oceanPasses = () => [passMaterial(FOAM_TEX)];
export interface OceanQuality { rings: number; segs: number; fine: boolean }

export class Ocean {
  mesh: THREE.Mesh; uniforms: Record<string, THREE.IUniform>;
  material: THREE.ShaderMaterial;
  foam: THREE.WebGLRenderTarget;
  ripple = makeRippleMap(256);

  constructor(gl: THREE.WebGLRenderer, sky: Sky, wake: Wake, q: OceanQuality) {
    this.foam = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8 });
    drawPass(gl, passMaterial(FOAM_TEX), this.foam);
    this.uniforms = {
      ...sky.uniforms, ...wake.uniforms,
      uWave: { value: waveUniform }, uWaveAmp: { value: waveAmp }, uChop: waveChop, uTime: { value: 0 },
      tRipple: { value: this.ripple }, tFoam: { value: this.foam.texture }, uWind: { value: 5 }, uWindVec: { value: new THREE.Vector2(0, 1) },
      uShip: { value: new THREE.Vector4(0, 0, 0, 1) }, uDeep: { value: new THREE.Color() }, uScatter: { value: new THREE.Color() }, uTropic: { value: 0 },
      tLand: { value: null }, uLandBox: { value: new THREE.Vector4(0, 0, 1, 0) },
      tRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 0 }, uUnder: { value: 0 }, uPixel: { value: 0.001 },
    };
    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms, side: THREE.DoubleSide, transparent: true, defines: q.fine ? { FINE: 1 } : {},
      vertexShader: /* glsl */ `
        ${WAVES_GLSL}
        uniform sampler2D tWake;uniform vec4 uWakeBox;uniform sampler2D tLand;uniform vec4 uLandBox;
        varying vec3 vW;varying vec2 vP;varying float vLift;
        void main(){
          vec2 p=position.xz+cameraPosition.xz;float cell=position.y;
          vec2 lu=(p-uLandBox.xy)/uLandBox.z+.5;float land=uLandBox.w>0.?texture2D(tLand,lu).r:-60.;
          float shoal=smoothstep(1.,-14.,land)*.9+.1;
          vec3 o=waveOffset(p,cell)*shoal;
          vec2 u=(p-uWakeBox.xy)/uWakeBox.z+.5;
          if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.))))o.y+=texture2D(tWake,u).r*smoothstep(7.,2.,cell);
          vP=p;vLift=o.y;vW=vec3(p.x+o.x,o.y,p.y+o.z);
          gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE}${SKY_LOOKUP}${WAVES_GLSL}${HULL_GLSL}
        uniform sampler2D tSky,tAtmos,tRipple,tFoam,tWake,tLand,tRefl;uniform vec4 uWakeBox,uLandBox;uniform vec3 uSun,uSunCol,uDeep,uScatter;
        uniform float uWind,uTropic,uHaze,uReflOn,uUnder,uPixel,uCloud,uStudio;uniform vec3 uBelowC;uniform vec2 uWindVec;uniform mat4 uReflM;
        varying vec3 vW;varying vec2 vP;varying float vLift;
        float landAt(vec2 p){vec2 u=(p-uLandBox.xy)/uLandBox.z+.5;if(uLandBox.w<.5||any(lessThan(u,vec2(.002)))||any(greaterThan(u,vec2(.998))))return -60.;return texture2D(tLand,u).r;}
        float caustic(vec2 p){
          vec2 a=texture2D(tRipple,p*.11+uTime*.013).xy,b=texture2D(tRipple,p*.083-uTime*.011+.4).xy;
          float c=texture2D(tFoam,p*.055+(a+b)*.011+uTime*.004).r*texture2D(tFoam,p*.047-(a-b)*.011-uTime*.005+.3).r;return pow(c*1.55,1.7)*2.6;
        }
        void main(){
          vec2 sp=toShip(vW.xz);float hd=hullDist(sp);
          // no sea inside the hull
          if(hd<-.45&&vW.y<2.2)discard;
          vec3 toCam=cameraPosition-vW;float dist=length(toCam);vec3 V=toCam/dist;
          bool below=!gl_FrontFacing&&uUnder>.5;
          float foot=dist*uPixel/max(abs(V.y),.06);// size of a pixel on the water
          float land=landAt(vP);float depth=max(vW.y-land,0.);
          vec4 ws=waveSlope(vP,max(dist*uPixel*2.5,foot*.35));
          float shoal=smoothstep(1.,-14.,land)*.9+.1;ws.xy*=shoal;
          vec2 slope=ws.xy;float fold=mix(1.,ws.z,shoal);float var=ws.w;
          vec2 wd=normalize(uWindVec);mat2 WR=mat2(wd.y,wd.x,-wd.x,wd.y);vec2 rp=WR*vP;
          float breeze=texture2D(tFoam,vP*.0021+uTime*.0009).g;// cat's paws: gusts roughen the sea in patches
          float rs=(.022+.0088*uWind)*mix(.55,1.35,smoothstep(.3,.7,breeze));
          vec4 r1=texture2D(tRipple,rp*.041+vec2(.0,-.021)*uTime*1.0);
          vec4 r2=texture2D(tRipple,mat2(.921,-.389,.389,.921)*rp*.137+vec2(.011,-.052)*uTime);
          vec2 rip=r1.xy*1.1+r2.xy*.95;float re=(r1.a-dot(r1.xy,r1.xy))*1.2+(r2.a-dot(r2.xy,r2.xy))*.9;
          #ifdef FINE
          vec4 r3=texture2D(tRipple,mat2(.819,.574,-.574,.819)*rp*.47+vec2(-.03,-.14)*uTime);rip+=r3.xy*.75;re+=(r3.a-dot(r3.xy,r3.xy))*.56;
          #else
          re+=.4;
          #endif
          rip=rip*WR;
          slope+=rip*rs;var+=max(re,0.)*rs*rs;
          // wake
          float wFoam=0.,wAir=0.;vec2 wu=(vP-uWakeBox.xy)/uWakeBox.z+.5;
          if(all(greaterThan(wu,vec2(0.)))&&all(lessThan(wu,vec2(1.)))){
            float e=uWakeBox.w;vec4 k=texture2D(tWake,wu);float dx=2.*e*uWakeBox.z;
            vec2 g=vec2(texture2D(tWake,wu+vec2(e,0)).r-texture2D(tWake,wu-vec2(e,0)).r,texture2D(tWake,wu+vec2(0,e)).r-texture2D(tWake,wu-vec2(0,e)).r)/dx;
            slope+=clamp(g,-1.,1.)*1.15;wFoam=k.b;wAir=k.a;
            // churned water is lumpy
            slope+=(r2.yx*WR)*clamp(wAir+wFoam*.5,0.,1.)*.16;var+=clamp(wAir,0.,1.)*.006;
          }
          vec3 N=normalize(vec3(-slope.x,1.,-slope.y));if(below)N=-N;
          // distant facets that tilt away from the eye are never seen
          float nv=dot(N,V);if(!below&&nv<.02){N=normalize(N+V*(.03-nv));nv=max(dot(N,V),.02);}
          nv=abs(nv);
          float rough=sqrt(.0009+var*2.);

          if(below){
            // looking up at the surface from under the water
            vec3 T=refract(-V,N,1.333);vec3 deep=uDeep*1.6+uScatter*.5;
            float f=dot(T,T)<.01?1.:.02+.98*pow(1.-abs(dot(N,V)),5.);
            vec3 up=dot(T,T)<.01?deep:texture2DLodEXT(tSky,equirectUV(T),1.).rgb*vec3(.55,.85,.95);
            vec3 c=mix(up,deep,f);float foamU=clamp(wFoam,0.,1.);c=mix(c,(uSunCol*max(uSun.y,0.)*.35+.15)*vec3(.7,.9,1.),foamU*.6);
            c=mix(uBelowC*mix(.5,1.15,pow(abs(V.y),.5)),c,exp(-dist*.022));gl_FragColor=vec4(c,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            return;
          }

          float F=.02+.98*pow(1.-nv,5.)/(1.+rough*9.);
          vec3 R=reflect(-V,N);R.y=abs(R.y)+.004+rough*.12;R=normalize(R);
          vec3 refl=texture2DLodEXT(tSky,equirectUV(R),clamp(log2(rough*90.),0.,6.)).rgb;
          if(uReflOn>.5){
            vec4 q=uReflM*vec4(vW.x,0.,vW.z,1.);vec2 ru=q.xy/q.w;float near=1./(1.+dist*.006);
            vec3 vs=mat3(viewMatrix)*vec3(slope.x,0.,slope.y);ru+=vec2(vs.x*.10,(vs.y*.35-vs.z*.5)*.30)*near*vec2(1.,-1.)*(1.+rough*2.);
            if(q.w>0.&&all(greaterThan(ru,vec2(.001)))&&all(lessThan(ru,vec2(.999)))){
              float bl=(rough*.16+.004)*near;float jt=h21(gl_FragCoord.xy)*.5;vec4 m=vec4(0.);for(int i=0;i<5;i++){float q5=(float(i)+jt-2.)*bl;m+=texture2D(tRefl,ru+vec2(q5*.18,q5))*.2;}
              refl=mix(refl,m.rgb/max(m.a,.001),m.a*mix(.92,.62,smoothstep(3.,11.,uWind)));}
          }
          // light inside the water
          float sunUp=max(uSun.y,0.);vec3 skyAmb=texture2DLodEXT(tSky,vec2(.5,.9),7.).rgb;
          vec3 light=uSunCol*(.25+sunUp)*.62*(1.-uCloud*.55)+skyAmb*1.3;
          vec3 body=uDeep*light;
          // thin crests glow when the sun is behind them
          float back=pow(max(dot(V,-normalize(vec3(uSun.x,uSun.y*.3-.05,uSun.z))),0.),3.);
          float crest=max(vLift+.25,0.);
          body+=uScatter*uSunCol*(crest*back*.42*(1.-nv*.6)+.05*max(dot(N,uSun),0.)+crest*.045);
          body+=uScatter*light*pow(max(dot(N,vec3(-uSun.x*.3,.9,-uSun.z*.3)),0.),2.)*.10;
          // clear shallows: refract to the sea bed, absorb red first
          float clear=0.;
          if(depth<32.){
            vec3 T=refract(-V,N,.75);float path=min(depth/max(-T.y,.25),60.);vec2 bp=vP+T.xz*path*.9;
            float bl=landAt(bp);float bd=max(-bl,0.);
            vec4 st=texture2D(tFoam,bp*.021);float weed=smoothstep(.5,.66,st.g+(-bd*.004))*smoothstep(1.5,6.,bd);
            vec3 sand=mix(vec3(.66,.58,.43),vec3(.80,.74,.60),st.a)*(.9+.2*texture2D(tRipple,bp*.3).b*.2);sand=mix(sand,vec3(.07,.10,.06),weed*.8);
            sand*=1.+caustic(bp)*exp(-bd*.12)*(1.-uCloud)*sunUp*.9;
            vec3 ab=exp(-vec3(.36,.062,.042)*(path+bd*.6)*mix(1.5,.8,uTropic));
            clear=exp(-depth*mix(.15,.072,uTropic));
            body=mix(body,uScatter*light*.34,1.-exp(-max(8.-depth*.2,0.)*.25));
            body=mix(body,sand*light*.62*ab+body*(1.-ab)*.8,clear);
          }
          // milky turquoise where propellers mixed in air
          float mix_=clamp(wAir,0.,1.);body=mix(body,(uScatter*.55+vec3(.10,.19,.20))*light*.8,mix_*.62);
          vec3 c=mix(body,refl,F);
          // sun glitter, spread by every ripple too small to draw
          vec3 H=normalize(V+uSun);float nh=max(dot(N,H),0.);float a=clamp(rough*rough*1.1+.00006,.00006,.09);float dd=nh*nh*(a-1.)+1.;
          float D=min(a/(3.14159*dd*dd),9000.);float Fs=.02+.98*pow(1.-max(dot(V,H),0.),5.);
          c+=uSunCol*3.1416*D*Fs*.25/max(nv+.12,.2)*smoothstep(-.01,.05,uSun.y)*(1.-uCloud*uCloud*.96)*step(0.,hd+.3);

          // foam: whitecaps, wake, hull skirt, surf
          vec4 f1=texture2D(tFoam,(rp+slope*1.5)*vec2(.085,.06)+vec2(0.,-.006)*uTime),f2=texture2D(tFoam,vP*.31+slope*.1);
          float windy=smoothstep(5.,15.,uWind);
          float cap=smoothstep(mix(.52,.74,windy),mix(.18,.34,windy),fold)*smoothstep(.1,.5,vLift/max(.3,uWind*.05)+.2);
          cap*=smoothstep(.34,.62,f1.g+.12*windy);
          float streak=windy*windy*smoothstep(.62,.86,texture2D(tFoam,rp*vec2(.05,.008)).g)*.35;
          float skirt=exp(-max(hd,0.)*1.9)*.34*smoothstep(.2,.6,f1.g+.1*sin(uTime*.9+vP.x*.4));
          float surf=0.;
          if(depth<7.){float bands=sin(depth*2.1+uTime*.85+f1.g*5.)*.5+.5;surf=smoothstep(2.4,.1,depth)*(.35+.65*bands)+smoothstep(.55,.0,depth)*.8;surf*=step(-.2,vW.y-land+.3);}
          float amt=cap*1.1+streak+min(wFoam*1.1,.62+.5*smoothstep(.25,.75,f1.g))+skirt+surf;
          float tex=f1.r*.55+f2.r*.6+f2.b*.15;
          float foam=smoothstep(1.02-amt,1.55-amt*.72,tex+.34)*smoothstep(0.,.12,amt);foam=clamp(foam,0.,1.);
          // far away the lace averages out
          foam=mix(foam,clamp(amt*.55,0.,.85),smoothstep(.05,.5,foot*.25));
          float fd=.62+.38*max(dot(normalize(N+vec3(0,.4,0)),uSun),0.);
          vec3 fc=(uSunCol*(.12+sunUp*.75)*(1.-uCloud*.5)*fd+skyAmb*1.15)*vec3(.86,.9,.92)*(.50+.34*f2.r+.22*f1.r+.16*f1.g);
          c=mix(c,fc,foam*.93);

          // air between here and there
          vec3 hz=texture2D(tAtmos,atmosUV(normalize(vec3(-V.x,.012,-V.z)))).rgb;
          float ext=1.-exp(-dist*mix(.000045,.00042,uHaze*uHaze));
          float cl=uCloud*uCloud;hz=mix(hz,vec3(dot(hz,vec3(.3,.5,.2)))*vec3(.94,.98,1.03)*.85,cl*.8);
          c=mix(c,hz,ext);c=mix(c,hz,smoothstep(9000.,32000.,dist));
          // the painted hull shows through the first metres beside it
          float thru=exp(-max(hd,0.)*1.5/max(.25,1.-V.y*V.y))*(1.-F)*(1.-foam)*step(-.45,hd)*.72;
          gl_FragColor=vec4(mix(c,vec3(.010,.026,.055)*.8+refl*.10*F,uStudio),(1.-thru)*mix(1.,.34,uStudio));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`.replaceAll('texture2DLodEXT', 'textureLod'),
    });
    this.mesh = new THREE.Mesh(polarGrid(q.rings, q.segs), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }
  setQuality(q: OceanQuality) {
    this.mesh.geometry.dispose(); this.mesh.geometry = polarGrid(q.rings, q.segs);
    const d = q.fine ? { FINE: 1 } : {};
    if (!!this.material.defines.FINE !== q.fine) { this.material.defines = d; this.material.needsUpdate = true; }
  }
  update(env: Env, cam: THREE.PerspectiveCamera, pxHeight: number, ship: { x: number; z: number; sin: number; cos: number }) {
    const u = this.uniforms, n = env.now;
    u.uTime.value = env.time; u.uWind.value = env.windNow;
    const d = THREE.MathUtils.degToRad(env.windDirNow); u.uWindVec.value.set(Math.sin(d), Math.cos(d));
    u.uShip.value.set(ship.x, ship.z, ship.sin, ship.cos); u.uTropic.value = n.tropic;
    u.uDeep.value.setRGB(0.0022, 0.0135, 0.0295).lerp(C1, n.tropic * 0.75).lerp(C3, n.cloud * n.cloud * 0.5);
    u.uScatter.value.setRGB(0.012, 0.115, 0.135).lerp(C2, n.tropic);
    u.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / pxHeight;
  }
  dispose() { this.mesh.geometry.dispose(); this.material.dispose(); this.foam.dispose(); this.ripple.dispose(); }
}
const C1 = new THREE.Color(0.002, 0.03, 0.05), C2 = new THREE.Color(0.02, 0.24, 0.24), C3 = new THREE.Color(0.006, 0.014, 0.02);
