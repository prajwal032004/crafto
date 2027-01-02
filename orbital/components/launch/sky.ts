import * as THREE from 'three'; import { noiseTexture } from './effects';
/** Sky, sea, coast, clouds and the whole Earth in one full-screen pass. Every pixel's ray is met with a true-size sphere, so the view runs without a cut from the pad to orbit. Distances in kilometres. */
/** Light read back from the photographed dawn sky (Poly Haven, CC0), turned so its sun matches the scene's. */
export const PHOTO = `uniform sampler2D photo; uniform float turn; vec3 dawn(vec3 d, float lod){ float u=atan(d.z,d.x)/6.2831853+turn, v=asin(clamp(d.y,0.,1.))/1.5707963; return pow(textureLod(photo,vec2(u,.003+v*.994),lod).rgb,vec3(2.6))*6.; }`;
export type Look = { photo: THREE.Texture; turn: number; grass: THREE.Texture; scrub: THREE.Texture; sand: THREE.Texture };
export const skyMaterial = (day: THREE.Texture, maps: THREE.Texture, lite: boolean, look: Look) => new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, defines: { OCT: lite ? 3 : 5 },
  uniforms: { nz: { value: noiseTexture() }, photo: { value: look.photo }, turn: { value: look.turn }, grass: { value: look.grass }, scrub: { value: look.scrub }, sand: { value: look.sand }, day: { value: day }, maps: { value: maps }, cam: { value: new THREE.Matrix3() }, tan: { value: new THREE.Vector2() }, upC: { value: new THREE.Vector3(0, 1, 0) }, h: { value: 0.01 }, M: { value: new THREE.Matrix3() }, off: { value: new THREE.Vector2() }, sun: { value: new THREE.Vector3(0, 1, 0) }, time: { value: 0 }, splash: { value: new THREE.Vector4(0, 0, -1, 0) }, kind: { value: 0 }, shore: { value: 0.42 } },
  vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,1.,1.); }',
  fragmentShader: `precision highp float; varying vec2 p; uniform sampler2D day, maps; uniform mat3 cam, M; uniform vec2 tan, off; uniform vec3 upC, sun; uniform float h, time, kind, shore; uniform vec4 splash; uniform sampler2D grass, scrub, sand, nz;
${PHOTO}
const float R=6371., H=8.; const vec3 B=vec3(.05,.115,.27);
float hash(vec2 q){ vec3 a=fract(vec3(q.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float noise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 q){ float a=.5, s=0.; for(int i=0;i<OCT;i++){ s+=a*noise(q); q=mat2(1.6,1.2,-1.2,1.6)*q+7.3; a*=.5; } return s; }
/** Cloud cover from space. The satellite map says where the weather is; tiling noise from 400 km down to 50 m gives it shape. */
float nzAt(vec2 uv, vec2 du, vec2 dv, float f, float sh){ mat2 m=mat2(f,0.,f*sh,f*.5); return textureGrad(nz,m*uv,m*du,m*dv).r; }
float cloudsAt(vec2 uv, vec2 du, vec2 dv, float drift){ vec2 c=vec2(uv.x+drift,uv.y); float w=nzAt(c,du,dv,150.,1.); vec2 k=c+(vec2(w,nzAt(c,du,dv,131.,-2.))-.5)*.0016; float base=textureGrad(maps,k,du,dv).g; float a=nzAt(k,du,dv,110.,-1.), b=nzAt(k,du,dv,760.,1.), d=nzAt(k,du,dv,5200.,-1.), e=nzAt(k,du,dv,31000.,1.); float n=(a-.5)*.9+(b-.5)*.95+(d-.5)*.62+(e-.5)*.34; float deck=smoothstep(.0,.8,base*1.34-.13+n*(.9-.4*base)); float pop=smoothstep(.06,.5,(b-.5)*.9+(d-.5)*1.25+(e-.5)*.75)*smoothstep(.36,.62,w)*.82; return clamp(max(deck,pop*(1.-deck)),0.,1.); }
float air(float mu){ return 1./(max(mu,0.)+.03); }
vec3 sunCol=vec3(1.,.9,.76);
float photoMix(float hh){ return 1.-smoothstep(1.1,8.,hh); }
vec3 tile(sampler2D t, vec2 m, float s){ vec3 a=texture2D(t,m/s).rgb, b=texture2D(t,mat2(.8,.6,-.6,.8)*m/(s*5.7)).rgb; return a*b/max(textureLod(t,vec2(.5),9.).rgb,vec3(.02)); }
vec3 sky(vec3 d, vec3 u, float hh){ float mu=dot(d,u), m, l; if(mu>=0.){ m=air(mu)*exp(-hh/H); l=dot(u,sun); } else { float ht=max((R+hh)*sqrt(max(1.-mu*mu,0.))-R,0.); m=max(66.*exp(-ht/H)-air(-mu)*exp(-hh/H),0.); l=dot(normalize(u*(R+hh)+d*(-mu*(R+hh))),sun); }
  m=min(m,24.); float lit=smoothstep(-.14,.3,l); vec3 c=(1.-exp(-B*m))*mix(vec3(1.,.55,.34),vec3(1.,.97,.95),smoothstep(-.05,.4,l))*lit*1.25; float s=max(dot(d,sun),0.); c+=sunCol*(pow(s,9.)*.16+pow(s,90.)*.35)*(1.-exp(-.16*m))*lit; return c; }
float seaMask(vec2 q){ float n=(fbm(vec2(q.y*.9,3.1))-.5)*.34+(noise(q*9.)-.5)*.03, x=q.x-shore-n*smoothstep(.1,1.2,abs(q.y)); float s=smoothstep(-.006,.006,x); float w=q.x+(fbm(q*.35)-.5)*5.; float lake=kind<.5?smoothstep(-15.,-14.6,w)*smoothstep(-6.6,-7.,w):smoothstep(-6.,-5.8,w)*smoothstep(-2.6,-2.9,w)+smoothstep(-16.,-15.8,w)*smoothstep(-13.,-13.2,w); return max(s,lake); }
void main(){
  vec3 d=normalize(cam*vec3(p*tan,-1.)); float mu=dot(d,upC), b=(R+h)*mu, c=h*(2.*R+h), D=b*b-c; vec3 col;
  if(mu<0.&&D>0.){ float wideV=smoothstep(900.,9000.,h);
    float t=c/(-b+sqrt(D)); vec3 n=normalize(upC*(R+h)+d*t), e=M*n; vec2 q=off+d.xz*t; float s=dot(n,sun), lit=smoothstep(-.06,.34,s), far=smoothstep(14.,90.,t);
    vec2 uv=vec2(atan(e.x,e.z)/6.2831853+.5,asin(clamp(e.y,-1.,1.))/3.14159265+.5); vec2 du=dFdx(uv), dv=dFdy(uv); if(abs(du.x)>.5) du.x=0.; if(abs(dv.x)>.5) dv.x=0.;
    vec3 tex=textureGrad(day,uv,du,dv).rgb, mp=textureGrad(maps,uv,du,dv).rgb; tex=mix(vec3(dot(tex,vec3(.3,.6,.1))),tex,.76)*1.4; { float gx=max(0.,tex.g-max(tex.r,tex.b)); tex-=gx*vec3(.25,.75,-.05); tex=pow(max(tex,0.),vec3(1.12)); }
    float fade=1.-smoothstep(3.,20.,t), edge=(nzAt(uv,du,dv,1300.,1.)-.5)*.5+(nzAt(uv,du,dv,9000.,-1.)-.5)*.3, w=mix(seaMask(q),smoothstep(.43,.57,mp.b+edge*.55*smoothstep(0.,.3,mp.b)*smoothstep(1.,.7,mp.b)),far); tex*=1.+(edge*1.1)*far*(1.-mp.b);
    vec3 land=vec3(0.); if(w<1.){ float a=fbm(q*2.2), f=fbm(q*14.); vec2 mq=mod(q*1000.,vec2(18000.)); vec3 green=mix(tile(grass,mq,26.)*vec3(.62,.72,.5),tile(scrub,mq,17.)*vec3(.8,.95,.62),smoothstep(.34,.6,f)), sandC; sandC=tile(sand,mq,9.)*vec3(.95,.84,.66); land=mix(green,sandC*.7,smoothstep(.55,.74,a)*.6); land*=.5+.8*fbm(q*5.3); land=mix(vec3(dot(land,vec3(.3,.6,.1)))*vec3(1.04,1.,.84),land,.58)*.86; if(kind<.5){ float strip=smoothstep(.5,.7,fbm(vec2(q.x*7.,q.y*.5)+3.))*smoothstep(-5.,-.9,q.x); strip*=(.16+.5*smoothstep(.42,.7,fbm(q*2.3)))*smoothstep(-3.4,-.6,q.x); float wood=smoothstep(-.1,-1.1,q.x)*(1.-strip); land=mix(land,land*vec3(.5,.62,.5),wood*.8); land=mix(land,sandC*vec3(1.,.9,.74)*.72,clamp(strip,0.,1.)*.8); } float beach=smoothstep(shore-.085,shore-.03,q.x)*step(q.x,shore+.4); float wet=smoothstep(shore-.022,shore-.004,q.x); land=mix(land,sandC*(1.-.5*wet),beach*(1.-far)); land=mix(land,tex,far); }
    vec3 v=-d, sea=vec3(0.); if(w>0.){ vec3 N=n; float amp=mix(.05,.0,smoothstep(.0,40.,t)); vec2 k=q*1000.; float T=time; float a=.9/(1.+t*26.); vec2 g=vec2(noise(k*.05+T*.32)-noise(k*.05+vec2(1.3,.2)+T*.32),noise(k*.05+T*.3)-noise(k*.05+vec2(.2,1.3)+T*.3))*1.2*(1.-smoothstep(1.,9.,t))+vec2(noise(k*.28+T)-noise(k*.28+vec2(1.1,.1)+T),noise(k*.28-T*.8)-noise(k*.28+vec2(.1,1.1)-T*.8))*a; N=normalize(n+vec3(g.x,0.,g.y)*.085);
      float fr=.02+.98*pow(1.-max(dot(N,v),0.),5.); fr=mix(fr,min(fr,.5),.6); vec3 r=reflect(d,N); r=normalize(r+n*max(0.,.03-dot(r,n))); vec3 deep=mix(vec3(.006,.026,.044),vec3(.02,.075,.082),(1.-smoothstep(shore,shore+.5,q.x))*(1.-far)*step(-1.,q.x)); sea=deep*(.35+1.1*lit)+mix(sky(r,n,0.),dawn(r,3.5),photoMix(h))*fr*.8; vec3 hv=normalize(sun+v); sea+=sunCol*pow(max(dot(N,hv),0.),mix(260.,70.,far))*mix(1.6,0.,far)*lit;
      sea=mix(sea,(vec3(.0035,.0125,.034)+tex*.035)*(.08+1.15*lit)+sunCol*(pow(max(dot(n,hv),0.),420.)*1.5+pow(max(dot(n,hv),0.),70.)*.3)*(.75+.5*edge)*lit,far); float sh=q.x-shore; float foam=smoothstep(.05,.0,abs(fract((sh*26.)+T*.07+noise(q*30.)*.5)-.5))*smoothstep(.075,.0,sh)*step(0.,sh); sea+=foam*.5*(1.-far)*fade;
      if(splash.z>=0.){ float rr=length(q-splash.xy)*1000., ag=splash.z; float ring=smoothstep(7.,0.,abs(rr-ag*9.))*exp(-ag*.22)+smoothstep(4.,0.,abs(rr-ag*5.))*exp(-ag*.3)*.7; float patchy=smoothstep(34.+ag*2.,6.,rr)*(.35+.65*noise(k*.5+ag*.3))*exp(-ag*.045); sea=mix(sea,vec3(.86,.92,.95)*(.3+lit),clamp(ring*.6+patchy,0.,.92)); } }
    vec3 amb=mix(vec3(.16,.22,.32)*(.2+.8*lit),textureLod(photo,vec2(.5,.45),9.).rgb*textureLod(photo,vec2(.5,.45),9.).rgb*3.4,photoMix(h)); col=mix(land*(mix(vec3(1.,.62,.34),sunCol,smoothstep(.05,.4,s))*3.*max(s,0.)*.55*mix(1.,3.2,far)*lit+amb),sea,w);
    col=mix(col,col/(1.+max(max(col.r,col.g),col.b)*.55)*1.12,far); float cl=0., shade=1.; if(h>1.2){ vec3 sE=M*sun, eE=normalize(vec3(e.z,0.,-e.x)), eN=cross(e,eE); vec2 sh=vec2(dot(sE,eE)/max(length(e.xz),.15),dot(sE,eN)*2.)/40030.; float dr=time*.0000016, step1=1.3+t*.0022, gate=smoothstep(1.2,7.,h); cl=cloudsAt(uv,du,dv,dr)*gate; float soft=pow(smoothstep(.12,1.,mp.g+(nzAt(uv,du,dv,110.,-1.)-.5)*.22*mp.g+(nzAt(uv,du,dv,420.,1.)-.5)*.18*mp.g),1.25); cl=mix(cl,soft*.92,wideV); float toSun=cloudsAt(uv+sh*step1/max(length(sE-e*s),.2),du*1.5,dv*1.5,dr)*gate; shade=clamp(1.02+(cl-toSun)*1.05*(1.-wideV)-.2*cl*cl,.5,1.3); vec2 ahead=uv+sh*9.; shade=mix(shade,clamp(.96+(mp.g-textureGrad(maps,ahead,du,dv).g)*1.6,.55,1.25),wideV);
#if OCT > 3
      float shd=cloudsAt(uv+sh*4.2/max(s,.16),du*2.,dv*2.,dr)*gate;
#else
      float shd=toSun;
#endif
      col*=1.-.68*shd*lit*(1.-wideV*.7); }
    vec3 warm=mix(vec3(1.,.46,.22),vec3(1.),smoothstep(0.,.42,s)), cloud=mix(vec3(.34,.42,.56),vec3(1.05,1.03,1.),clamp(shade*.9-.12,0.,1.))*(.12+.88*clamp(s*1.9,0.,1.))*lit*warm; col=mix(col,cloud,mix(smoothstep(.02,.85,cl)*.96,cl,wideV));
    float night=(1.-smoothstep(-.2,.07,s))*far; col+=vec3(1.,.66,.34)*pow(smoothstep(.07,1.,mp.r),1.35)*2.4*(1.-cl*.7)*night;
    float m=t/H*(1.-exp(-h/H))/max(h/H,.001); m=min(m,30.); vec3 ex=exp(-B*m*.72); vec3 hz=mix(vec3(1.,.55,.34),vec3(.9,.95,1.),smoothstep(-.05,.4,s))*lit*mix(1.05,mix(mix(.3,.17,wideV),.8,1.-exp(-m*.1)),smoothstep(2.,14.,h)); float gl=pow(max(dot(d,sun),0.),9.); vec3 air3=hz+sunCol*gl*.25; air3=mix(air3,dawn(normalize(vec3(d.x,.02,d.z)),5.),photoMix(h)); col=col*ex+air3*(1.-ex);
  } else {
    col=sky(d,upC,h); float pm=photoMix(h); if(pm>0.){ vec3 dd=normalize(d-upC*mu+upC*max(mu,0.)); col=mix(col,dawn(vec3(dd.x,max(mu,0.),dd.z),0.)+(hash(gl_FragCoord.xy)-.5)*.012,pm); } float dark=exp(-dot(col,vec3(4.)));
    if(h>90000.&&mu>.015){ float tc=(2.4-h)/mu; vec2 qc=off+d.xz*tc; float k=fbm(qc*.16+time*.0006), a=smoothstep(.54,.78,k)*smoothstep(.015,.12,mu)*.85; float th=fbm(qc*.16+sun.xz*.35+time*.0006); col=mix(col,mix(vec3(.5,.56,.66),vec3(1.25,1.2,1.12),clamp(.85-(th-k)*2.2,0.,1.)),a); }
    vec3 g=d*190.; vec3 id=floor(g); float r=hash(id.xy+id.z*17.3); if(r>.9915){ vec3 f=fract(g)-.5; col+=vec3(.85,.92,1.)*smoothstep(.15,.0,length(f))*pow((r-.9915)*118.,3.)*1.7*dark*smoothstep(25.,90.,h); }
    float sd=dot(d,sun); col+=sunCol*(smoothstep(.99993,.99997,sd)*14.+pow(max(sd,0.),1400.)*1.3)*(1.-pm)*step(0.,max(mu,D>0.?-1.:1.));
  }
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
