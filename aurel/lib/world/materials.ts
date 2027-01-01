import * as THREE from 'three';
import { bakeSurface, type SurfaceName } from '../gl/recipes';
import { HULL_GLSL } from './hull';
import { SKY_LOOKUP } from '../gl/glsl';
import type { Sky } from './sky';

/** Uniforms shared by everything aboard. */
export const ship = {
  uShipInv: { value: new THREE.Matrix4() },
  uShipRot: { value: new THREE.Matrix3() },
  uCabin: { value: 1 }, // cabin light level
  uCabinTint: { value: new THREE.Color(1, 0.82, 0.62) },
  uDaylight: { value: new THREE.Color(0.3, 0.35, 0.4) }, // what comes in at the windows
  uXray: { value: 0 },
  uDeckLight: { value: 0 },
  uUnderwater: { value: 0 },
  uInside: { value: 0 }, // the camera is in a cabin
  uGlow: { value: new THREE.Vector4() }, // sunlight thrown up off the water: xyz colour, w time
  uSunShip: { value: new THREE.Vector3(0, 1, 0) },
};

const ABOARD_VERT = `attribute float aSky;varying float vSky;varying vec3 vShip;varying vec3 vShipN;uniform mat4 uShipInv;uniform mat3 uShipRot;`;
const ABOARD_FRAG = /* glsl */ `
varying float vSky;varying vec3 vShip;varying vec3 vShipN;uniform float uCabin,uXray,uDeckLight,uUnderwater,uInside;uniform vec4 uGlow;uniform vec3 uSunShip;uniform vec3 uCabinTint,uDaylight;uniform mat3 uShipRot;
// rooms: centre z, half length, half width, floor, ceiling. returns 1 inside, with edge distance to the side windows in w
vec4 room(vec3 p){
  vec4 r=vec4(0.);
  if(p.y>9.16&&p.y<11.6&&p.z>-4.6&&p.z<14.6){float hw=p.z>7.8?2.9:4.08;if(abs(p.x)<hw)r=vec4(1.,9.2,11.45,min(hw-abs(p.x),min(p.z+4.6,14.6-p.z)));}
  else if(p.y>6.5&&p.y<(p.z>8.1?9.45:9.1)&&p.z>-19.35&&p.z<18.05){float bz=max(0.,-12.-p.z);float hw=p.z>8.1?3.1:p.z>-8.6?4.78:p.z>-12.?5.0:4.6-bz*.06-bz*bz*bz*bz*.0006;if(abs(p.x)<hw)r=vec4(1.,6.54,p.z>8.1?9.1:8.92,min(hw-abs(p.x),p.z>8.1?18.05-p.z:p.z+19.3));}
  else if(p.y>3.4&&p.y<6.2&&p.z>-2.2&&p.z<23.45&&abs(p.x)<4.34)r=vec4(1.,3.44,6.12,min(4.34-abs(p.x),23.45-p.z));
  return r;
}
vec3 gCab;vec3 gCabDir;float gIn;
// bright net of light that waves throw on to the topsides
float dapple(vec2 p,float t){p.x*=.55;vec2 q=p;float c=0.;for(int i=0;i<3;i++){float f=float(i);q=p+vec2(cos(t*(.9-f*.17)-q.x*1.1)+sin(t*.7+q.y*1.3),sin(t*(.8+f*.1)-q.y*1.2)+cos(t*.6+q.x*.9));c+=1./length(vec2(p.x/(sin(q.x+t*.5)*9.),p.y/(cos(q.y+t*.4)*9.)+.0001)+1e-3);}c=c/3.*.02;return clamp(pow(c*6.,1.4),0.,1.);}
void cabin(vec3 p,vec3 n){
  vec4 r=room(p+n*.07);gIn=r.x;gCab=vec3(0.);gCabDir=vec3(0.,1.,0.);
  if(gIn<.5)return;
  // recessed downlights on a 1.7 m grid
  vec2 g=(fract(p.xz/1.7+.5)-.5)*1.7;float h=max(r.z-p.y,.12);vec3 L=vec3(-g.x,h,-g.y);float d2=dot(L,L);L/=sqrt(d2);gCabDir=L;
  float cone=pow(L.y,5.);float pool=max(dot(n,L),0.)*cone*3.9/max(d2,.5);
  // light bouncing off the sole and coming out of the ceiling cove
  float fl=(p.y-r.y)/(r.z-r.y);float bounce=.20+.20*max(-n.y,0.)*(1.-.3*fl)+.12*abs(n.x)*fl;
  float cove=exp(-abs(r.z-p.y)*3.2)*.5*(1.-abs(n.y)*.6);
  float corner=smoothstep(0.,.35,r.w)*.3+.7;float foot=smoothstep(0.,.22,p.y-r.y+max(n.y,0.))*.35+.65;
  gCab=uCabinTint*uCabin*(pool+(bounce+cove)*corner*foot);
  float win=exp(-r.w*.5)*(1.-smoothstep(1.3,2.3,p.y-r.y)*.35);gCab+=uDaylight*win*(.30+.62*max(n.y,0.)+.30*abs(n.x)+.20*max(-n.y,0.))*foot*1.35;
}`;

export interface AboardOptions { hull?: boolean; glass?: boolean; skyDefault?: number; xray?: boolean }

/** Adds baked sky exposure and cabin lighting to a standard material. */
export function aboard<T extends THREE.MeshStandardMaterial>(mat: T, o: AboardOptions = {}, sky?: Sky): T {
  mat.forceSinglePass = true;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ship, o.hull && sky ? { tAtmos: sky.uniforms.tAtmos } : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${ABOARD_VERT}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 sp_=vec4(transformed,1.);vec3 sn_=objectNormal;
        #ifdef USE_INSTANCING
        sp_=instanceMatrix*sp_;sn_=mat3(instanceMatrix)*sn_;
        #endif
        vShip=(uShipInv*modelMatrix*sp_).xyz;vShipN=mat3(uShipInv)*mat3(modelMatrix)*sn_;vSky=aSky;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ABOARD_FRAG}${o.hull ? HULL_GLSL.replace('uniform vec4 uShip;', '').replace(/vec2 toShip[^\n]*\n/, '') : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.hull ? `
        {// boot stripe and antifouling, painted on the original shape
          float fw=max(fwidth(vShip.y),.004);float bt=smoothstep(.157-fw,.157+fw,vShip.y)*(1.-smoothstep(.317-fw,.317+fw,vShip.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.79,.76),bt);
          float af=1.-smoothstep(-fw,fw,vShip.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.022,.026),af);}` : ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {vec3 sn=normalize(vShipN)*(gl_FrontFacing?1.:-1.);vec3 wn=inverseTransformDirection(normal,viewMatrix);vec3 pn_=normalize(uShipRot*wn);
          cabin(vShip,sn);if(gIn>.5)cabin(vShip,pn_);
          float open=mix(.16,1.,smoothstep(.0,.62,vSky));
          // crevices between the sea and overhangs still catch light off the water
          open=max(open,.34*(1.-gIn)*max(-sn.y,0.));
          ${o.hull ? 'open=max(open,.85);' : ''}
          reflectedLight.indirectDiffuse*=mix(open,.035,gIn);reflectedLight.indirectSpecular*=mix(mix(open,1.,.3),.10,gIn);
          if(gIn>.5){
            reflectedLight.indirectDiffuse+=gCab*material.diffuseContribution;
            vec3 vv=normalize(uShipRot*inverseTransformDirection(normalize(vViewPosition),viewMatrix));vec3 rr=reflect(-vv,pn_);
            float gls=clamp(1.-material.roughness,0.,1.);float ld=pow(max(dot(rr,gCabDir),0.),mix(6.,420.,gls*gls));float fr=pow(1.-max(dot(vv,pn_),0.),5.);
            vec3 f0=material.specularColorBlended+(1.-material.specularColorBlended)*fr*gls;
            reflectedLight.indirectSpecular+=f0*gls*(gCab*.75+uCabinTint*uCabin*ld*mix(1.,16.,gls*gls)*.5);
          }else{
          // light bounced between decks
          reflectedLight.indirectDiffuse+=material.diffuseContribution*uDaylight*(1.-open)*(.13+.30*max(-sn.y,0.)+.08*abs(sn.z))*vec3(1.06,1.,.92)*step(1.5,vShip.y);
          if(uGlow.w>=0.&&sn.y<.55&&vShip.y>0.05){float up_=exp(-vShip.y*.17)*smoothstep(-.35,.5,dot(pn_,normalize(vec3(uSunShip.x,-.55,uSunShip.z))));float dp=mix(.35,1.9*dapple(vec2(vShip.z+vShip.x*.4,vShip.y*1.25+vShip.x*.5),uGlow.w),.62);reflectedLight.indirectDiffuse+=material.diffuseContribution*uGlow.rgb*up_*dp;reflectedLight.indirectSpecular+=uGlow.rgb*up_*dp*(.05+.5*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.))*(1.-material.roughness)*${o.hull ? '1.8' : '.8'};}
          if(uDeckLight>0.&&vSky<.45&&sn.y>-.5){
            // soffit lights under the overhangs after dark
            vec2 g=(fract(vShip.xz/2.4+.5)-.5)*2.4;float a=exp(-dot(g,g)*.9);reflectedLight.indirectDiffuse+=material.diffuseContribution*uCabinTint*uDeckLight*(.10+a*.55*max(sn.y,0.)+.10*abs(sn.x))*smoothstep(.45,.2,vSky);}}
        }`)
      .replace('#include <opaque_fragment>', `
        ${o.xray ? '' : `if(uXray>.001){vec3 sx=normalize(vShipN)*(gl_FrontFacing?1.:-1.);outgoingLight=mix(outgoingLight,material.diffuseColor*(vec3(.55,.75,1.)*(.35+.5*max(sx.y,0.))+vec3(1.,.86,.68)*1.5*max(dot(sx,normalize(vec3(-.6,.55,.5))),0.))+vec3(.3,.5,.7)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*.5,uXray);}`}
        ${o.glass ? `{float fg=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);diffuseColor.a=mix(diffuseColor.a,1.,clamp(fg*.9,0.,1.));
          float sp_l=max(max(reflectedLight.directSpecular.r,reflectedLight.indirectSpecular.r),reflectedLight.indirectSpecular.b);diffuseColor.a=clamp(diffuseColor.a+sp_l*.6,0.,1.);diffuseColor.a*=mix(1.,.22,uInside);}` : ''}
        #include <opaque_fragment>
        ${o.xray ? `if(uXray>.001){float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);float gridy=smoothstep(.47,.5,abs(fract(vShip.z/1.2)-.5))*.35+smoothstep(.47,.5,abs(fract(vShip.y/1.2)-.5))*.2;
          vec3 xc=vec3(.42,.74,1.)*(rim*1.5+gridy*.55+.03);gl_FragColor.rgb=mix(gl_FragColor.rgb,xc,uXray);gl_FragColor.a=mix(gl_FragColor.a,clamp(rim*.8+gridy*.34+.035,0.,1.),uXray);}` : ''}`)
      .replace('#include <tonemapping_fragment>', `if(uUnderwater>.001){float ud=length(vViewPosition);float deep=clamp(-(vShip.y)*.05,0.,1.);vec3 wc=uDaylight*vec3(.06,.33,.44);gl_FragColor.rgb*=mix(vec3(1.),vec3(.45,.85,.95),uUnderwater);gl_FragColor.rgb=mix(gl_FragColor.rgb,wc,(1.-exp(-ud*.016))*uUnderwater*(1.-uXray*.55));}
        #include <tonemapping_fragment>`);
  };
  mat.customProgramCacheKey = () => `aboard-${!!o.hull}-${!!o.glass}-${!!o.xray}`;
  return mat;
}
void SKY_LOOKUP;

/** Gives a mesh the sky-exposure attribute the shader expects. */
export function setSky(g: THREE.BufferGeometry, v: number | THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
  const n = g.attributes.position.count, a = new Float32Array(n);
  if (typeof v === 'number') a.fill(v); else for (let i = 0; i < n; i++) a[i] = v.getX(i);
  g.setAttribute('aSky', new THREE.BufferAttribute(a, 1));
  return g;
}

interface Def extends AboardOptions { surf?: SurfaceName; color?: THREE.ColorRepresentation; rough?: number; metal?: number; normal?: number; opacity?: number; coat?: number; coatRough?: number; sheen?: THREE.ColorRepresentation; emissive?: THREE.ColorRepresentation; emissiveI?: number; side?: THREE.Side; aniso?: number; tile?: number }

const DEFS = {
  hull: { surf: 'gelcoat', color: '#0c1a38', rough: 0.75, normal: 0.5, coat: 1, coatRough: 0.04, hull: true, xray: true, side: THREE.DoubleSide },
  paint: { surf: 'gelcoat', color: '#e9e6df', rough: 1.15, normal: 0.55, coat: 0.3, coatRough: 0.12, xray: true, side: THREE.DoubleSide },
  teak: { surf: 'teak', xray: true, side: THREE.DoubleSide },
  trimwood: { surf: 'walnut', color: '#ffe2c4', side: THREE.DoubleSide, coat: 0.4, coatRough: 0.12 },
  glass: { color: '#0b1316', rough: 0.035, metal: 0, opacity: 0.5, glass: true, side: THREE.DoubleSide, xray: true },
  clearglass: { color: '#8fa6a4', rough: 0.03, opacity: 0.13, glass: true, side: THREE.DoubleSide },
  rail: { surf: 'steel', rough: 0.85, normal: 0.6, side: THREE.DoubleSide, xray: true },
  steel: { surf: 'steel', side: THREE.DoubleSide },
  chrome: { surf: 'steel', color: '#f2f0ec', rough: 0.4, normal: 0.25, side: THREE.DoubleSide },
  brass: { surf: 'steel', color: '#e0b87c', rough: 1, side: THREE.DoubleSide },
  bronze: { surf: 'steel', color: '#a86f3c', rough: 0.9 },
  walnut: { surf: 'walnut', coat: 0.35, coatRough: 0.16, side: THREE.DoubleSide },
  oak: { surf: 'oak', side: THREE.DoubleSide },
  marble: { surf: 'marble', side: THREE.DoubleSide },
  darkstone: { surf: 'darkstone', side: THREE.DoubleSide },
  ceiling: { surf: 'panel', color: '#efeae0', side: THREE.DoubleSide },
  wall: { surf: 'panel', color: '#cfc4b0', side: THREE.DoubleSide },
  carpet: { surf: 'carpet', color: '#b7a88f', side: THREE.DoubleSide },
  carpetDark: { surf: 'carpet', color: '#5b5449', side: THREE.DoubleSide },
  saddle: { surf: 'leather', color: '#8a5430', side: THREE.DoubleSide },
  espresso: { surf: 'leather', color: '#3a2820', side: THREE.DoubleSide },
  ivory: { surf: 'leather', color: '#cfc3ae', side: THREE.DoubleSide },
  black: { surf: 'leather', color: '#17171a', side: THREE.DoubleSide },
  canvas: { surf: 'fabric', color: '#c9c2b2', side: THREE.DoubleSide },
  navy: { surf: 'fabric', color: '#22334e', side: THREE.DoubleSide },
  boucle: { surf: 'boucle', color: '#d8cfbf', sheen: '#fff3df' },
  linen: { surf: 'fabric', color: '#dcd6ca' },
  thread: { surf: 'rope', color: '#d9cbb0', rough: 1 },
  rope: { surf: 'rope', color: '#cfc6b2', side: THREE.DoubleSide },
  rubber: { surf: 'nonskid', color: '#1b1c1f', normal: 0.25, side: THREE.DoubleSide },
  helipad: { surf: 'nonskid', color: '#3c4a46', side: THREE.DoubleSide },
  matte: { color: '#121316', rough: 0.55, side: THREE.DoubleSide },
  ceramic: { color: '#d8d2c6', rough: 0.35 },
  lamp: { color: '#000000', emissive: '#ffd6a0', emissiveI: 5, side: THREE.DoubleSide },
  shade: { surf: 'fabric', color: '#efe2c8', emissive: '#ffbf78', emissiveI: 0.55, side: THREE.DoubleSide },
  engine: { color: '#d8d9d6', rough: 0.38, metal: 0.1 },
  machinery: { color: '#55606a', rough: 0.45, metal: 0.7 },
} satisfies Record<string, Def>;
export type MatName = keyof typeof DEFS;

export class Materials {
  private m = new Map<string, THREE.MeshStandardMaterial>();
  constructor(private gl: THREE.WebGLRenderer, private sky: Sky, private scale: number, private rich: boolean) {}
  get(name: MatName): THREE.MeshStandardMaterial {
    const hit = this.m.get(name); if (hit) return hit;
    const d: Def = DEFS[name], coat = d.coat && this.rich;
    const m = coat || d.sheen ? new THREE.MeshPhysicalMaterial() : new THREE.MeshStandardMaterial();
    m.name = name; m.color.set(d.color ?? '#ffffff'); m.roughness = d.rough ?? (d.surf ? 1 : 0.6); m.metalness = d.metal ?? (d.surf === 'steel' ? 1 : 0); m.side = d.side ?? THREE.FrontSide;
    if (d.surf) { const s = bakeSurface(this.gl, d.surf, this.scale); m.map = s.map; m.normalMap = s.normalMap; m.roughnessMap = s.roughnessMap; if (d.surf === 'steel') m.metalnessMap = s.metalnessMap; m.normalScale.setScalar(d.normal ?? 1); }
    if (d.opacity != null) { m.transparent = true; m.opacity = d.opacity; m.depthWrite = false; }
    if (coat) { const p = m as THREE.MeshPhysicalMaterial; p.clearcoat = d.coat!; p.clearcoatRoughness = d.coatRough ?? 0.1; }
    if (d.sheen) { const p = m as THREE.MeshPhysicalMaterial; p.sheen = 0.35; p.sheenRoughness = 0.6; p.sheenColor.set(d.sheen); }
    if (d.emissive) { m.emissive.set(d.emissive); m.emissiveIntensity = d.emissiveI ?? 1; }
    aboard(m, d, this.sky);
    this.m.set(name, m); return m;
  }
  all() { return this.m; }
  dispose() { for (const m of this.m.values()) m.dispose(); this.m.clear(); }
}
