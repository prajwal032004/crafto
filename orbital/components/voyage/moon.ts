import * as THREE from 'three';
/** Surface light for bare lunar soil: it scatters evenly to the eye, so the disc is flat and bright rather than shaded like a ball. */
const SOIL = `float soil(float mu0, float mu){ return 2.*mu0/(mu0+mu+.12); }`;
const RELIEF = `uniform sampler2D tone, relief; vec3 slopeN(vec3 e, vec2 uv, vec2 du, vec2 dv, float k){ vec2 g=(textureGrad(relief,uv,du,dv).rg*255.-128.)/230.; vec3 E=normalize(vec3(e.z,0.,-e.x)), N=cross(e,E); return normalize(e-(E*g.x+N*g.y)*k); }`;
/** The Moon for the wide views, a plain sphere */
export const globe = (tone: THREE.Texture, relief: THREE.Texture, sun: THREE.Vector3) => new THREE.ShaderMaterial({ uniforms: { tone: { value: tone }, relief: { value: relief }, sun: { value: sun }, eye: { value: new THREE.Vector3() }, shine: { value: 0.012 } }, vertexShader: 'varying vec3 P; void main(){ P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 P; uniform vec3 sun, eye; uniform float shine; ${SOIL} ${RELIEF}
void main(){ vec3 o=normalize(P), e=vec3(-o.z,o.y,o.x); vec2 uv=vec2(atan(e.x,e.z)/6.2831853+.5,asin(clamp(e.y,-1.,1.))/3.14159265+.5), du=dFdx(uv), dv=dFdy(uv); if(abs(du.x)>.5) du.x=0.; if(abs(dv.x)>.5) dv.x=0.; vec3 S=vec3(-sun.z,sun.y,sun.x), v=normalize(eye-P); v=vec3(-v.z,v.y,v.x); vec3 n=slopeN(e,uv,du,dv,2.1); float g=dot(e,S), mu0=max(dot(n,S),0.)*smoothstep(-.03,.06,g); vec3 a=textureGrad(tone,uv,du,dv).rgb; a=pow(a,vec3(1.25)); vec3 c=a*(soil(mu0,max(dot(n,v),0.))*1.25+shine); gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
/** The Moon seen from a few metres to a few hundred kilometres up. Real NASA colour and relief, with craters smaller than the map can hold added by rule. Kilometres. */
export const ground = (tone: THREE.Texture, relief: THREE.Texture, day: THREE.Texture, lite: boolean) => new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, defines: { OCT: lite ? 7 : 11 }, uniforms: { tone: { value: tone }, relief: { value: relief }, day: { value: day }, cam: { value: new THREE.Matrix3() }, tan: { value: new THREE.Vector2() }, upC: { value: new THREE.Vector3(0, 1, 0) }, h: { value: 1 }, M: { value: new THREE.Matrix3() }, off: { value: new THREE.Vector2() }, sun: { value: new THREE.Vector3(0, 1, 0) }, earth: { value: new THREE.Vector3(0, 1, 0) } },
  vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,1.,1.); }',
  fragmentShader: `precision highp float; varying vec2 p; uniform sampler2D day; uniform mat3 cam, M; uniform vec2 tan, off; uniform vec3 upC, sun, earth; uniform float h; ${SOIL} ${RELIEF}
const float R=1737.4;
vec3 h3(vec2 q){ vec3 a=fract(vec3(q.xyx)*vec3(.1031,.103,.0973)); a+=dot(a,a.yxz+33.33); return fract((a.xxy+a.yzz)*a.zyx); }
float noise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h3(i).x,h3(i+vec2(1,0)).x,f.x),mix(h3(i+vec2(0,1)).x,h3(i+vec2(1,1)).x,f.x),f.y); }
vec3 pits(vec2 q, float s, float keep){ vec2 c=floor(q/s), f=q/s-c; vec3 r=h3(c+s*17.); if(r.z>keep) return vec3(0.); float rad=mix(.1,.4,r.x*r.x), fresh=fract(r.z*91.7); vec2 o=vec2(mix(rad,1.-rad,r.y),mix(rad,1.-rad,fract(r.x*57.3))), d=(f-o)/rad; float l=length(d); if(l>1.35) return vec3(0.); vec2 u=d/max(l,.001); float g=l<1.?l*mix(.16,.52,fresh)*smoothstep(1.,.82,l):-.3*(1.35-l)*smoothstep(1.,1.08,l)*fresh; return vec3(u*g, l<1.?fresh*.5:-(1.35-l)*fresh); }
void main(){
  vec3 d=normalize(cam*vec3(p*tan,-1.)), col=vec3(0.); float mu=dot(d,upC), b=(R+h)*mu, c=h*(2.*R+h), D=b*b-c;
  if(mu<0.&&D>0.){
    float t=c/(-b+sqrt(D)); vec3 n=normalize(upC*(R+h)+d*t), e=M*n; vec2 q=off+d.xz*t; vec2 uv=vec2(atan(e.x,e.z)/6.2831853+.5,asin(clamp(e.y,-1.,1.))/3.14159265+.5), du=dFdx(uv), dv=dFdy(uv); if(abs(du.x)>.5) du.x=0.; if(abs(dv.x)>.5) dv.x=0.;
    vec3 a=textureGrad(tone,uv,du,dv).rgb; vec3 nn=slopeN(e,uv,du,dv,1.5)*M; float px=t*tan.y/500./max(.16,-dot(d,n)); vec2 g=vec2(0.); float s=34., al=0.; for(int i=0;i<OCT;i++){ float w=smoothstep(.16,.03,px/s); if(w>0.){ vec3 k=pits(q+s*3.7,s,.8)+pits(q*mat2(.8,.6,-.6,.8)+s*9.1,s*.62,.6); g+=k.xy*w*(s>12.?.55:1.); al+=k.z*w*.05; } s*=.43; }
    float soft=noise(q*.21)*.6+noise(q*.9)*.4; g+=(vec2(noise(q*1.3),noise(q*1.3+41.))-.5)*.1*smoothstep(.6,.05,px); nn=normalize(nn+vec3(-g.x,0.,-g.y));
    float G=dot(n,sun), mu0=max(dot(nn,sun),0.)*smoothstep(-.02,.05,G); a=pow(a,vec3(1.2))*(.86+.28*soft+al); col=a*(soil(mu0,max(-dot(nn,d),0.))*1.3+.006);
  } else {
    vec3 g=d*210., id=floor(g); float r=h3(id.xy+id.z*17.3).x; if(r>.992){ vec3 f=fract(g)-.5; col+=vec3(.85,.92,1.)*smoothstep(.16,.0,length(f))*pow((r-.992)*125.,3.)*.55; }
    float ed=dot(d,earth), rad=.0166; if(ed>cos(rad)){ vec3 X=normalize(cross(vec3(0.,1.,0.),earth)), Y=cross(earth,X); vec2 w=vec2(dot(d,X),dot(d,Y))/rad; float z=sqrt(max(1.-dot(w,w),0.)); vec3 nE=normalize(X*w.x+Y*w.y-earth*z); float s=max(dot(nE,sun),0.); vec3 T=textureLod(day,vec2(.72+atan(w.x,z)/6.2831853,.5-asin(clamp(w.y,-1.,1.))/3.1415927),1.).rgb; T=mix(T*1.5,vec3(1.),smoothstep(.45,.7,noise(w*4.+3.)*.65+noise(w*11.)*.35)*.8); col=mix(T,vec3(.35,.6,1.),pow(1.-z,2.5)*.7)*s*1.6; }
    float sd=dot(d,sun); col+=vec3(1.,.97,.92)*(smoothstep(.99996,.99999,sd)*16.+pow(max(sd,0.),2600.)*1.5);
  }
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });

/* ---------- The landing site: real geometry for the last few kilometres ---------- */
const hash = (x: number, y: number, k: number) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x: number, y: number, k: number) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hash(X, Y, k) * (1 - a) + hash(X + 1, Y, k) * a) * (1 - b) + (hash(X, Y + 1, k) * (1 - a) + hash(X + 1, Y + 1, k) * a) * b; };
const SIZES = [1500, 640, 300, 150, 74, 38, 19, 9.5, 4.8, 2.4, 1.2];
function raw(x: number, z: number, lod: number) {
  let h = (vnoise(x / 900, z / 900, 1) - 0.5) * 46 + (vnoise(x / 210, z / 210, 2) - 0.5) * 9 + (vnoise(x / 46, z / 46, 3) - 0.5) * 1.5 + (vnoise(x / 9, z / 9, 4) - 0.5) * 0.2; const near = Math.hypot(x, z);
  SIZES.forEach((s, i) => { if (s < lod) return; const X = Math.floor(x / s), Y = Math.floor(z / s); if (hash(X, Y, 10 + i) > 0.74) return; const q = hash(X, Y, 40 + i), rad = 0.1 + q * q * 0.32, cx = X + rad + hash(X, Y, 70 + i) * (1 - 2 * rad), cy = Y + rad + hash(X, Y, 100 + i) * (1 - 2 * rad), clear = Math.hypot(cx * s, cy * s) - rad * s * 1.4; if (clear < 7 && s < 200) return; const l = Math.hypot(x / s - cx, z / s - cy) / rad, fresh = 0.35 + 0.65 * hash(X, Y, 130 + i); if (l > 1.9) return; h += rad * s * fresh * (l < 1 ? 0.3 * (l * l - 1) + 0.055 * l * l * l * l : 0.055 * ((1.9 - l) / 0.9) ** 2); });
  return h - Math.min(1, near) * 0;
}
const H0 = raw(0, 0, 0);
/** metres above the landing spot */
export const heightAt = (x: number, z: number, lod = 0) => { const r = Math.hypot(x, z), flat = Math.min(1, Math.max(0, (r - 3) / 26)); return (raw(x, z, lod) - H0) * flat * flat * (3 - 2 * flat) - (r * r) / 3474800; };
export function terrain(nor: THREE.Texture, sun: THREE.Vector3, lite: boolean) {
  const A = lite ? 220 : 420, B = lite ? 190 : 330, r0 = 0.5, r1 = 7000, q = Math.pow(r1 / r0, 1 / (B - 1)), n = A * B, P = new Float32Array(n * 3 + 3), C = new Float32Array(n * 4 + 4), U = new Float32Array(n * 2 + 2), I = new Uint32Array((A * (B - 1) * 2 + A) * 3), rr = Array.from({ length: B }, (_, i) => r0 * q ** i);
  for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const a = (j / A) * Math.PI * 2, x = Math.cos(a) * rr[i], z = Math.sin(a) * rr[i], k = i * A + j; P.set([x, heightAt(x, z, rr[i] * 0.03), z], k * 3); U.set([x, z], k * 2); }
  const at = (x: number, z: number) => { const r = Math.hypot(x, z); if (r < r0 || r >= r1) return -1e3; const u = Math.log(r / r0) / Math.log(q), i = Math.min(B - 2, u | 0), v = ((Math.atan2(z, x) / (Math.PI * 2) + 1) % 1) * A, j = (v | 0) % A, f = u - i, g = v - (v | 0), y = (a: number, b: number) => P[(a * A + (b % A)) * 3 + 1]; return (y(i, j) * (1 - f) + y(i + 1, j) * f) * (1 - g) + (y(i, j + 1) * (1 - f) + y(i + 1, j + 1) * f) * g; };
  const sl = Math.hypot(sun.x, sun.z), sx = sun.x / sl, sz = sun.z / sl, tg = sun.y / sl; for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const k = i * A + j, x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2]; let lit = 1; if (rr[i] > 30) { let s = rr[i] * 0.045; for (let m = 0; m < 20; m++) { const over = at(x + sx * s, z + sz * s) - (y + tg * s); lit = Math.min(lit, 1 - (over / (s * 0.02) + 0.5)); if (lit <= 0) break; s *= 1.28; } lit = Math.min(1, Math.max(0, lit)); lit = 1 + (lit - 1) * Math.min(1, (rr[i] - 30) / 40); } const tone = 0.86 + 0.28 * vnoise(x / 60, z / 60, 8), c = tone * (0.03 + 0.97 * lit), e = Math.min(1, Math.max(0, (r1 * 0.98 - rr[i]) / (r1 * 0.55))); C.set([c, c, c, e], k * 4); }
  C.set([0.95, 0.95, 0.95, 1], n * 4); let w = 0; for (let i = 0; i < B - 1; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + ((j + 1) % A), c = a + A, d = b + A; I.set([a, b, c, b, d, c], w); w += 6; } for (let j = 0; j < A; j++) { I.set([n, (j + 1) % A, j], w); w += 3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals();
  nor.wrapS = nor.wrapT = THREE.RepeatWrapping; nor.anisotropy = lite ? 4 : 16; const m = new THREE.MeshStandardMaterial({ color: '#85827e', roughness: 1, metalness: 0, vertexColors: true, normalMap: nor, transparent: true }); m.envMapIntensity = 0;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `{ vec2 q=vNormalMapUv; float far=length(vViewPosition); vec2 a=(texture2D(normalMap,q/2.3).xy*2.-1.)*1.05+(texture2D(normalMap,mat2(.8,.6,-.6,.8)*q/17.).xy*2.-1.)*.75*smoothstep(3.,30.,far)+(texture2D(normalMap,q/130.).xy*2.-1.)*.6*smoothstep(60.,500.,far); normal=normalize(normal+(viewMatrix*vec4(a.x,0.,a.y,0.)).xyz*.62); }`); };
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.renderOrder = -5; return mesh;
}
/** Dust driven outwards along the ground by the engines. There is no air, so it leaves in straight streaks and never billows. */
export function dust() { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 0 }, light: { value: 0.5 } }, vertexShader: 'varying vec2 q; uniform float k; void main(){ q=position.xz; vec3 p=position; float r=length(q); p.y=.05+uv.y*r*.13*k; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: `varying vec2 q; uniform float t,k,light; float h(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(q), a=abs(atan(q.y,q.x)); float s=n(vec2(a*9.,r*.28-t*7.))*.6+n(vec2(a*31.,r*.5-t*11.))*.4; float d=smoothstep(.28,.85,s)*smoothstep(1.,3.2,r)*smoothstep(34.,6.,r)*k; gl_FragColor=vec4(vec3(.60,.585,.57)*light,d*.5);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const geo = new THREE.RingGeometry(0.8, 36, 96, 14); geo.rotateX(-Math.PI / 2); const uv = geo.getAttribute('uv'); for (let j = 0; j < uv.count; j++) uv.setXY(j, 0, (i + 1) / 4); const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = 4; g.add(q); } return { g, u: m.uniforms }; }
