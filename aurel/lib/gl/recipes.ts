import * as THREE from 'three';
import { NOISE } from './glsl';
import { drawPass, passMaterial } from './pass';

/**
 * Surfaces written as shaders and baked once on the GPU into albedo, normal and roughness maps.
 * `size` is the real tile size in metres; `height` is relief in metres, so normals come out at true strength.
 * Each recipe fills: float H (0..1 relief), vec3 A (linear albedo), float R (roughness), float M (metalness).
 */
export interface Recipe { size: [number, number]; res: number; height: number; body: string }

const WOOD = /* glsl */ `
// one board: q in metres along (y) and across (x)
vec3 board(vec2 q,float id,vec3 a,vec3 b,vec3 c,vec2 per,out float pores){
  float o=id*37.;float wob=pfbm(vec2(q.x*3.+o,q.y*.9+o),vec2(4096.),4);
  float rings=q.x*26.+wob*5.2+id*9.;float ring=abs(fract(rings)-.5)*2.;ring=smoothstep(.0,1.,ring);
  float fib=pfbm(vec2(q.x*420.+o,q.y*7.+o),vec2(4096.),4);float fine=pn(vec2(q.x*1300.+o,q.y*26.),vec2(8192.));
  pores=smoothstep(.12,.55,pn(vec2(q.x*700.+o*3.,q.y*20.+o),vec2(8192.))+fib*.5);
  vec3 col=mix(a,b,ring*.55+fib*.35+.2);col=mix(col,c,smoothstep(.1,.7,wob+fib*.3)*.5);col*=1.-.28*pores+.08*fine;return col;
}`;

export const RECIPES = {
  // laid deck: 90 mm planks, 5 mm black caulking, butt joints, lightly weathered
  teak: { size: [1.08, 4.32], res: 2048, height: 0.0016, body: `
    vec2 q=uv*vec2(1.08,4.32);float pl=floor(q.x/.09);float px=fract(q.x/.09)*.09;float off=h11(pl+3.)*2.16;float yy=q.y+off;float seg=floor(yy/2.16);float py=fract(yy/2.16)*2.16;
    float id=h21(vec2(pl,mod(seg,2.))+5.);float po;vec3 w=board(vec2(px+id*3.,py),id,vec3(.36,.215,.115),vec3(.245,.138,.07),vec3(.43,.285,.17),vec2(0.),po);
    w*=mix(.78,1.16,h11(id*91.));w=mix(w,vec3(dot(w,vec3(.35,.45,.2)))*vec3(1.13,1.06,.96),.30+.18*h11(id*17.));
    float wear=pfbm(uv*vec2(4.,9.),vec2(4.,9.),5);w*=1.+wear*.16;
    float e=min(min(px,.09-px),min(py,2.16-py)*1.0);float caulk=1.-smoothstep(.0021,.0029,e);float soft=smoothstep(.0025,.0055,e);
    A=mix(w,vec3(.012,.012,.013),caulk);H=mix(.25,.72+.20*soft-.30*po,1.-caulk);R=mix(.66+.12*po-.07*wear,.48,caulk);` },
  // book-matched crown-cut walnut, satin lacquer
  walnut: { size: [1.2, 2.4], res: 1024, height: 0.00022, body: `
    vec2 q=uv*vec2(1.2,2.4);float lf=floor(q.x/.3);float x=fract(q.x/.3)*.3;if(mod(lf,2.)>.5)x=.3-x;
    float wob=pfbm(vec2(x*5.,uv.y*6.),vec2(4096.,6.),5);float arch=(x-.15)*(x-.15)*30.+wob*.55+.1*sin(uv.y*6.2831*2.);float rg=abs(fract(arch*9.)-.5)*2.;
    float fib=pfbm(vec2(x*380.,uv.y*18.),vec2(4096.,18.),4);float po=smoothstep(.2,.6,pn(vec2(x*600.,uv.y*44.),vec2(4096.,44.)));
    A=mix(vec3(.118,.060,.032),vec3(.052,.026,.014),rg*.6+fib*.35+.1);A=mix(A,vec3(.19,.108,.060),smoothstep(.15,.6,wob)*.35);A*=1.-.3*po;
    float seam=1.-smoothstep(0.,.0012,min(x,.3-x));A*=1.-.25*seam;H=.6-.35*po+.12*fib;R=.34+.09*po+.05*fib;` },
  oak: { size: [1.2, 2.4], res: 1024, height: 0.0003, body: `
    vec2 q=uv*vec2(1.2,2.4);float lf=floor(q.x/.2);float x=fract(q.x/.2)*.2;float id=h11(lf+2.);
    float wob=pfbm(vec2(x*4.+id*9.,uv.y*5.),vec2(4096.,5.),5);float rg=abs(fract((x*9.+wob*1.1+id)*6.)-.5)*2.;float fib=pfbm(vec2(x*420.+id*50.,uv.y*16.),vec2(4096.,16.),4);float po=smoothstep(.15,.55,pn(vec2(x*640.+id*70.,uv.y*40.),vec2(4096.,40.)));
    A=mix(vec3(.50,.375,.245),vec3(.36,.25,.15),rg*.45+fib*.4);A*=1.-.26*po;A*=.92+.16*id;float seam=1.-smoothstep(0.,.0012,min(x,.2-x));A*=1.-.35*seam;H=.6-.4*po-.3*seam;R=.46+.1*po;` },
  // honed-to-polished slabs, 1.2 m joints
  marble: { size: [2.4, 2.4], res: 2048, height: 0.0002, body: `
    vec2 p=uv*3.;vec2 wa=vec2(pfbm(p*1.,vec2(3.),6),pfbm(p*1.+11.,vec2(3.),6));vec2 pp=p+wa*.95;
    float v1=1.-abs(pn(pp*1.,vec2(3.)));v1=pow(v1,13.);float v2=1.-abs(pfbm(pp*2.+wa*.6,vec2(6.),4));v2=pow(v2,24.);float v3=pow(1.-abs(pn(pp*5.+wa*3.,vec2(15.))),30.);
    float cloudy=pfbm(p*2.+wa*2.,vec2(6.),6);
    A=mix(vec3(.80,.775,.735),vec3(.66,.635,.60),smoothstep(-.25,.5,cloudy));A=mix(A,vec3(.30,.275,.25),v1*.62);A=mix(A,vec3(.42,.33,.215),v2*.5*smoothstep(-.1,.3,cloudy));A=mix(A,vec3(.40,.38,.36),v3*.22);
    vec2 j=abs(fract(uv*2.)-.5);float jt=smoothstep(.4991,.4996,max(j.x,j.y));A=mix(A,vec3(.42,.40,.37),jt);H=.8-.5*jt;R=.11+.05*smoothstep(-.3,.4,pfbm(uv*9.,vec2(9.),5))+.06*v1+.4*jt;` },
  darkstone: { size: [1.6, 1.6], res: 1024, height: 0.0001, body: `
    vec2 p=uv*3.;vec2 wa=vec2(pfbm(p,vec2(3.),6),pfbm(p+7.,vec2(3.),6));float v=pow(1.-abs(pn(p*2.+wa*1.7,vec2(6.))),20.);float c=pfbm(p*3.+wa*3.,vec2(9.),6);
    A=mix(vec3(.030,.022,.017),vec3(.085,.058,.040),smoothstep(-.3,.5,c));A=mix(A,vec3(.55,.48,.40),v*.55);H=.5;R=.10+.05*c;` },
  // full-grain hide with pebbling, pores and faint creases
  leather: { size: [0.5, 0.5], res: 1024, height: 0.0005, body: `
    vec2 w=uv+.006*vec2(pn(uv*22.,vec2(22.)),pn(uv*22.+5.,vec2(22.)));vec3 a=worley(w*90.,vec2(90.)),b=worley(w*210.,vec2(210.));
    float crease=pow(1.-abs(pfbm(uv*7.,vec2(7.),5)),14.);float peb=smoothstep(0.,.34,a.y-a.x);float fine=smoothstep(0.,.4,b.y-b.x);
    float mot=pfbm(uv*6.,vec2(6.),5);H=.25+peb*.5+fine*.22-crease*.22;A=vec3(1.)*(.84+.12*peb+mot*.14-crease*.1);R=.50-.07*peb+.07*mot+.05*a.z;` },
  // upholstery weave with a loose, uneven thread
  fabric: { size: [0.3, 0.3], res: 1024, height: 0.0009, body: `
    vec2 q=uv*96.;vec2 c=floor(q);vec2 f=fract(q)-.5;float ov=mod(c.x+c.y,2.);float t1=cos(f.x*3.14159)*(.55+.45*cos(f.y*3.14159*(ov>.5?1.:.35)));float t2=cos(f.y*3.14159)*(.55+.45*cos(f.x*3.14159*(ov>.5?.35:1.)));
    float th=ov>.5?t1:t2;float slub=pn(vec2(uv.x*96.,uv.y*6.),vec2(96.,6.))*.5+pn(vec2(uv.x*6.,uv.y*96.),vec2(6.,96.))*.5;float fz=pn(uv*420.,vec2(420.));
    H=clamp(th*.8+slub*.25+fz*.12,0.,1.);A=vec3(1.)*(.70+.26*th+slub*.13+fz*.05);R=.93;` },
  boucle: { size: [0.4, 0.4], res: 1024, height: 0.0035, body: `
    vec2 w=uv+.012*vec2(pfbm(uv*18.,vec2(18.),3),pfbm(uv*18.+4.,vec2(18.),3));vec3 a=worley(w*58.,vec2(58.));float l=1.-a.x*1.15;float th=pn(w*330.,vec2(330.));H=clamp(l*.85+th*.14,0.,1.);A=vec3(1.)*(.62+.36*smoothstep(0.,.8,l)+.06*th+.06*(a.z-.5));R=.97;` },
  carpet: { size: [1.0, 1.0], res: 1024, height: 0.003, body: `
    vec3 a=worley(uv*150.,vec2(150.));float t=1.-a.x;float fz=pn(uv*480.,vec2(480.));float br=pfbm(uv*5.,vec2(5.),4);float rib=.5+.5*sin(uv.x*6.2831*50.);H=clamp(t*.6+rib*.3+fz*.15,0.,1.);A=vec3(1.)*(.68+.26*t+.05*fz+br*.07+.04*rib+.06*(a.z-.5));R=.98;` },
  // linen-look wall panel
  panel: { size: [0.6, 0.6], res: 1024, height: 0.0002, body: `
    float a=pfbm(vec2(uv.x*240.,uv.y*9.),vec2(240.,9.),3),b=pfbm(vec2(uv.x*9.,uv.y*240.),vec2(9.,240.),3);H=.5+a*.3+b*.3;A=vec3(1.)*(.93+a*.05+b*.05);R=.82;` },
  // 400-grit directional finish, with handling marks
  steel: { size: [0.5, 0.5], res: 1024, height: 0.00003, body: `
    float s=pfbm(vec2(uv.x*900.,uv.y*3.),vec2(900.,3.),3)*.6+pn(vec2(uv.x*260.,uv.y*2.),vec2(260.,2.))*.4;float sm=pfbm(uv*5.,vec2(5.),6);H=.5+s*.5;A=vec3(.60,.595,.58)*(1.+s*.06);M=1.;R=.27+.10*s+.09*smoothstep(0.,.5,sm);` },
  // sprayed topcoat: slight orange peel, salt film, soft swirl marks
  gelcoat: { size: [2.0, 2.0], res: 1024, height: 0.00005, body: `
    float peel=pfbm(uv*160.,vec2(160.),3);float fair=pn(uv*3.,vec2(3.));float salt=pfbm(uv*6.,vec2(6.),7);float run=pfbm(vec2(uv.x*36.,uv.y*2.),vec2(36.,2.),5);
    H=.5+peel*.4+fair*9.;A=vec3(1.)*(.985+salt*.022+run*.014);R=.20+.07*smoothstep(-.1,.5,salt)+.045*smoothstep(0.,.5,run)+peel*.015;` },
  nonskid: { size: [0.5, 0.5], res: 1024, height: 0.0012, body: `
    vec3 a=worley(uv*120.,vec2(120.));float g=smoothstep(.5,.1,a.x)*a.z;float w=pfbm(uv*5.,vec2(5.),6);H=g;A=vec3(1.)*(.84+.2*g+w*.16);R=.84;` },
  rope: { size: [0.06, 0.06], res: 512, height: 0.004, body: `
    float d=fract((uv.x+uv.y)*3.);float st=sin(d*3.14159);float fib=pfbm(vec2((uv.x-uv.y)*40.,(uv.x+uv.y)*9.),vec2(4096.),3);H=st*.85+fib*.15;A=vec3(1.)*(.55+.4*st+fib*.12);R=.9;` },
} satisfies Record<string, Recipe>;
export type SurfaceName = keyof typeof RECIPES;
export interface Surface { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture; metalnessMap: THREE.Texture }

const cache = new Map<string, { s: Surface; t: THREE.WebGLRenderTarget[] }>();

const surfaceMat = (name: SurfaceName) => passMaterial(`varying vec2 vUv;layout(location=1) out highp vec4 pcData;${NOISE}${WOOD}
  void surf(vec2 uv,out float H,out vec3 A,out float R,out float M){H=.5;A=vec3(.5);R=.5;M=0.;${(RECIPES[name] as Recipe).body}}
  void main(){float H,R,M;vec3 A;surf(vUv,H,A,R,M);gl_FragColor=vec4(clamp(A,0.,1.),1.);pcData=vec4(H,R,M,1.);}`);
const FINISH = `varying vec2 vUv;uniform sampler2D tD;uniform vec3 uK;void main(){
  #if MODE==0
  float e=uK.z;float h=texture2D(tD,vUv).r;vec2 g=vec2(texture2D(tD,vUv+vec2(e,0.)).r-h,texture2D(tD,vUv+vec2(0.,e)).r-h)*uK.xy;gl_FragColor=vec4(normalize(vec3(-clamp(g,-1.5,1.5),1.))*.5+.5,1.);
  #else
  vec4 d=texture2D(tD,vUv);gl_FragColor=vec4(1.,clamp(d.g,.04,1.),d.b,1.);
  #endif
}`;
const finishMat = (mode: number) => passMaterial(FINISH, { tD: { value: null }, uK: { value: new THREE.Vector3() } }, { MODE: mode });
/** Every baking shader, for compiling side by side before any of them is needed. */
export const surfacePasses = () => [...(Object.keys(RECIPES) as SurfaceName[]).map(surfaceMat), finishMat(0), finishMat(1)];

/** Paints a material once on the GPU: colour, relief, roughness and metal, in real metres. */
export function bakeSurface(gl: THREE.WebGLRenderer, name: SurfaceName, scale = 1): Surface {
  const hit = cache.get(name);
  if (hit) return hit.s;
  const r: Recipe = RECIPES[name], res = Math.max(256, Math.round(r.res * scale));
  const opt = { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8 } as const;
  const raw = new THREE.WebGLRenderTarget(res, res, { ...opt, count: 2 }); raw.textures[0].colorSpace = THREE.SRGBColorSpace;
  const d = raw.textures[1]; d.type = THREE.HalfFloatType; d.generateMipmaps = false; d.minFilter = THREE.NearestFilter; d.magFilter = THREE.NearestFilter;
  const m = surfaceMat(name); drawPass(gl, m, raw); m.dispose();
  const [n, o] = [0, 1].map((mode) => { const t = new THREE.WebGLRenderTarget(res, res, opt), f = finishMat(mode); f.uniforms.tD.value = d; f.uniforms.uK.value.set((r.height * res) / r.size[0], (r.height * res) / r.size[1], 1 / res); drawPass(gl, f, t); f.dispose(); return t; });
  for (const t of [raw.textures[0], n.texture, o.texture]) t.repeat.set(1 / r.size[0], 1 / r.size[1]);
  const s = { map: raw.textures[0], normalMap: n.texture, roughnessMap: o.texture, metalnessMap: o.texture };
  cache.set(name, { s, t: [raw, n, o] });
  return s;
}
export function disposeSurfaces() { for (const { t } of cache.values()) t.forEach((x) => x.dispose()); cache.clear(); }
