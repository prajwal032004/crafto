(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,29262,a=>{a.s(["D",()=>o,"H",()=>t,"d",()=>m,"e",()=>j,"i",()=>k,"j",()=>l,"k",()=>n,"s",()=>s],29262);var b=a.i(25750),c=a.i(90072),d=a.i(52260),e=a.i(90263);let f=new Map;function g(a,b,d,e=0,f=0,h=0){let i=new c.kG(a,b,d),j=i.getAttribute("uv"),k=[[d,b],[d,b],[a,d],[a,d],[a,b],[a,b]];for(let a=0;a<24;a++){let[c,d]=k[a>>2];j.setXY(a,(j.getX(a)*c+.37*e)/16,(j.getY(a)*d+f-b/2)/16)}return i.translate(e,f,h)}let h=(a,b,d=0)=>{let e=new c.Jy(new c.Ow(a.map(([a,b])=>new c.wq(a,b))),{depth:b,bevelEnabled:!1}).translate(0,0,d-b/2),f=e.getAttribute("uv");for(let a=0;a<f.count;a++)f.setXY(a,f.getX(a)/16,f.getY(a)/16);return e},i=(a,b,c)=>[.55,1.1].flatMap(d=>[j(a,.05,.05,0,c+d,b/2),j(a,.05,.05,0,c+d,-b/2),j(.05,.05,b,a/2,c+d,0),j(.05,.05,b,-a/2,c+d,0)]).concat(Array.from({length:Math.ceil(a/2.5)+1},(d,e)=>[-1,1].map(d=>j(.05,1.1,.05,-a/2+e*a/Math.ceil(a/2.5),c+.55,d*b/2))).flat()),j=(a,b,d,e=0,f=0,g=0)=>new c.kG(a,b,d).translate(e,f,g),k=(a,b,d,e,f,g=24,h="")=>{let i=new c.o1(a,a,b,g);return"x"===h&&i.rotateZ(Math.PI/2),"z"===h&&i.rotateX(Math.PI/2),i.translate(d,e,f)},l=(a,b,d)=>{let e=new c.cE(...a),f=new c.cE(...b),g=e.distanceTo(f),h=new c.kG(d,g,d),i=new c.as().setFromUnitVectors(new c.cE(0,1,0),f.clone().sub(e).normalize());return h.applyQuaternion(i).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};function m(a,b,c,d,e,f=[0,0,0],g=1){let h=[],i=Math.round(c/d),j=(d,e,h)=>{let j=1-d/i*(1-g);return[f[0]+e*a*j/2,f[1]+c*d/i,f[2]+h*b*j/2]},k=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let a=0;a<4;a++){let[b,c]=k[a],[d,f]=k[(a+1)%4];h.push(l(j(0,b,c),j(i,b,c),1.4*e));for(let a=0;a<i;a++)h.push(l(j(a+1,b,c),j(a+1,d,f),.85*e)),h.push(l(j(a,b,c),j(a+1,d,f),.5*e),l(j(a,d,f),j(a+1,b,c),.5*e))}return h}let n=(a,b,d,e)=>{let f=new c.cE((a[0]+b[0])/2,(a[1]+b[1])/2-2*d,(a[2]+b[2])/2);return new c.Dn(new c.pN(new c.cE(...a),f,new c.cE(...b)),24,e,5)},o=(a,b)=>{let e=new c.kE((0,d.f)(a.map(a=>{let b=a.index?a.toNonIndexed():a;for(let a of Object.keys(b.attributes))/position|normal|uv$/.test(a)||b.deleteAttribute(a);return b})),b);return e.castShadow=e.receiveShadow=!0,e};function p(a,b,d,e,f,g,h,i){let j=new c.aV({color:a,roughness:b,metalness:d});return j.onBeforeCompile=a=>{a.uniforms.sc={value:e},a.uniforms.sn={value:i??null},a.vertexShader=a.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 wp; varying vec3 wn;").replace("#include <begin_vertex>","#include <begin_vertex>\nwp=position; wn=normal;"),a.fragmentShader=a.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 wp; varying vec3 wn; uniform sampler2D sc; uniform sampler2D sn;").replace("#include <map_fragment>",`vec3 wb=pow(abs(wn),vec3(4.)); wb/=wb.x+wb.y+wb.z; vec3 wq=wp/float(${f.toFixed(2)}); vec3 wt=texture2D(sc,wq.zy).rgb*wb.x+texture2D(sc,wq.xz).rgb*wb.y+texture2D(sc,wq.xy).rgb*wb.z; vec3 wa=textureLod(sc,vec2(.5),9.).rgb; float big=texture2D(sc,wp.xz*.011+wp.y*.007).g/wa.g; vec2 rv=vec2((wp.x+wp.z)*.37,wp.y*.018); float run=texture2D(sc,rv).g/wa.g*(1.-wb.y)+wb.y; diffuseColor.rgb*=mix(vec3(1.),wt/wa*big,float(${g.toFixed(2)}))*mix(1.,clamp(run*run,.35,1.2),float(${h.toFixed(2)}));`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor*mix(1.,1.5-wt.g/wa.g*.5,.7),.12,1.);`),i&&(a.fragmentShader=a.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if(wb.y>.5){ vec3 tn=texture2D(sn,wq.xz).xyz*2.-1.; normal=normalize(normal+(viewMatrix*vec4(tn.x,0.,-tn.y,0.)).xyz*.55); }`))},j.customProgramCacheKey=()=>`worn${f}${g}${h}${+!!i}`,j}let q=null;function r(a,d){let e=document.createElement("canvas");e.width=Math.round(384*a/d),e.height=384;let f=e.getContext("2d"),g=new c.Nk(e),h=e.width,i="TEVANZA";g.colorSpace=c.nj,g.anisotropy=16,f.fillStyle="#161616",f.fillRect(0,0,h,384),(q??=new FontFace("Anton Logo",`url(${b.f}/fonts/anton.woff2)`).load().then(a=>document.fonts.add(a))).then(()=>{let a=a=>(f.font=`400 ${a}px "Anton Logo"`,f.measureText(i)),b=.74*384,c=a(.74*384),d=(c.width+.357*b)/(.86*h);d>1&&(b/=d,c=a(b));let e=(h-c.width-.357*b)/2,j=192+(c.actualBoundingBoxAscent-c.actualBoundingBoxDescent)/2,k=j-(c.fontBoundingBoxAscent-c.fontBoundingBoxDescent)/2;f.fillStyle="#ffffff",f.textBaseline="alphabetic",f.fillText(i,e,j),f.fillStyle="#ff6436",f.beginPath(),f.arc(e+c.width+.25*b,k+.214*b,.107*b,0,7),f.fill(),g.needsUpdate=!0},()=>{});let j=new c.kE(new c.CQ(a,d),new c.aV({map:g,emissiveMap:g,emissive:"#ffffff",emissiveIntensity:.55,roughness:.55}));return j.receiveShadow=!0,j}let s=8;function t(a,b,d){var q;let t,u,v,w,x,y,z,A,B,C,D,E,F,G,H,I,J,K,L=new c.C9,M=d.asphalt,N=p("pslv"===a?"#7c3a2c":"#7d8288",.6,.35,M,3.1,.55,.5),O=p("#868b90",.55,.5,M,2.3,.5,.45),P=p("#8d8981",.94,0,d.concrete,7,1,.55,d.concreteN),Q=p("#85817a",.95,0,d.concrete,9,1,0,d.concreteN),R=p("#2b2c2e",.92,.05,M,4,.8,.3),S=p("#c4c7c9",.58,.05,d.concrete,9,.6,.4),T=p("#4a4a49",.97,0,M,5,1,0),U=new c.aV({color:"#1b2733",roughness:.14,metalness:.7});p("#a13a28",.6,.15,M,3,.4,.4);let V=(a,b,d,e,f,g=.06)=>{let h=new c.kE(new c.CQ(a,b).rotateX(-Math.PI/2).translate(d,g,e),f);return h.receiveShadow=!0,L.add(h),h},W=new c.kE(new c.CQ(760,900).rotateX(-Math.PI/2).translate(-40,.02,0),new c.r7({opacity:.55,color:"#03060c"}));W.receiveShadow=!0,W.renderOrder=-4,L.add(W);let X="pslv"===a?74:88,Y=new c.Ow([new c.wq(-X,-(.62*X)),new c.wq(-(.62*X),-X),new c.wq(.62*X,-X),new c.wq(X,-(.62*X)),new c.wq(X,.62*X),new c.wq(.62*X,X),new c.wq(-(.62*X),X),new c.wq(-X,.62*X)]),Z=new c.kE(new c.pY(Y).rotateX(-Math.PI/2).translate(0,.08,0),Q);Z.receiveShadow=!0,L.add(Z),L.add(o(Array.from({length:13},(a,b)=>-(.92*X)+b*X*1.84/12).flatMap(a=>{let b=Math.abs(a)<.62*X?2*X:2*(X-(Math.abs(a)-.62*X));return[j(.14,.02,b-.6,a,.1,0),j(b-.6,.02,.14,0,.1,a)]}),R));let $="pslv"===a?4.2:3.6,_=(q=d.concrete,u=new c.C9,v=new Map,w=new Map,x=(a,d,e,g)=>{let h=a+d;return w.has(h)||w.set(h,function(a,b,d,e,g=.62,h=.12){let[i,j]=function(a,b){let d=a+b,e=f.get(d);if(e)return e;let g=a=>{let c=document.createElement("canvas");c.width=c.height=b;let d=c.getContext("2d");return d.fillStyle=a,d.fillRect(0,0,b,b),[c,d]},[h,i]=g("#e9e9e7"),[j,k]=g("#808080"),l=b/16,m=7,n=()=>(m=16807*m%0x7fffffff)/0x7fffffff,o=(a,b=1)=>`rgb(${a} ${a} ${a} / ${b})`,p=(a,b,c)=>{for(let d=0;d<16/a;d++)for(let e=0;e<16/b;e++)i.fillStyle=o(.5>n()?0:255,n()*c),i.fillRect(d*a*l,e*b*l,a*l,b*l)};if("rib"===a){p(1,4,.07);for(let a=0;a<64;a++){let c=a/4*l,d=l/4,e=k.createLinearGradient(c,0,c+d,0);e.addColorStop(0,o(60)),e.addColorStop(.18,o(200)),e.addColorStop(.42,o(200)),e.addColorStop(.6,o(60)),e.addColorStop(1,o(60)),k.fillStyle=e,k.fillRect(c,0,d+1,b),i.fillStyle=o(0,.13),i.fillRect(c+.52*d,0,.16*d,b),i.fillStyle=o(255,.22),i.fillRect(c+.1*d,0,.12*d,b)}for(let a=0;a<4;a++){let c=4*a*l;i.fillStyle=o(0,.34),i.fillRect(0,c,b,Math.max(1,.04*l)),k.fillStyle=o(20),k.fillRect(0,c,b,Math.max(1.5,.07*l));for(let a=0;a<32;a++)i.fillStyle=o(40,.5),i.fillRect((a/2+.07)*l,c+.14*l,Math.max(1,.035*l),Math.max(1,.035*l))}}if("panel"===a){p(4,2,.085),i.strokeStyle=o(0,.5),k.strokeStyle=o(10),i.lineWidth=Math.max(1,.035*l),k.lineWidth=Math.max(1.5,.07*l);for(let a=0;a<4;a++)for(let b=0;b<8;b++){for(let c of[i,k])c.strokeRect(4*a*l,2*b*l,4*l,2*l);i.fillStyle=o(255,.1),i.fillRect(4*a*l,(2*b+.05)*l,4*l,.05*l)}}if("plaster"===a){for(let a=0;a<260;a++){let a=(.3+1.7*n())*l,c=n()*b,d=n()*b,e=i.createRadialGradient(c,d,0,c,d,a),f=.6>n()?60:255;e.addColorStop(0,o(f,.07)),e.addColorStop(1,o(f,0)),i.fillStyle=e,i.fillRect(c-a,d-a,2*a,2*a)}for(let a=0;a<12*b;a++)k.fillStyle=o(90+80*n(),.35),k.fillRect(n()*b,n()*b,2,2);for(let a=0;a<4;a++)k.fillStyle=o(30),k.fillRect(0,4*a*l,b,.06*l),i.fillStyle=o(0,.22),i.fillRect(0,4*a*l,b,.05*l)}if("slat"===a)for(let a=0;a<80;a++){let c=a/5*l,d=l/5,e=k.createLinearGradient(0,c,0,c+d);e.addColorStop(0,o(40)),e.addColorStop(.3,o(190)),e.addColorStop(1,o(120)),k.fillStyle=e,k.fillRect(0,c,b,d+1),i.fillStyle=o(0,.26),i.fillRect(0,c,b,Math.max(1,.14*d))}for(let a=0;a<130;a++){let a=n()*b,c=(4*Math.floor(4*n())+.3*n())*l,d=(.8+3*n())*l,e=(.03+.16*n())*l,f=i.createLinearGradient(0,c,0,c+d),g=.3>n();f.addColorStop(0,g?"rgb(120 66 34 / .32)":o(40,.2)),f.addColorStop(1,"rgb(60 50 40 / 0)"),i.fillStyle=f,i.fillRect(a,c,e,d)}let q=[h,j].map((a,b)=>{let d=new c.Nk(a);return d.wrapS=d.wrapT=c.FP,d.anisotropy=12,b||(d.colorSpace=c.nj),d});return f.set(d,q),q}(a,e?512:1024),k=new c.aV({color:b,map:i,bumpMap:j,bumpScale:"plaster"===a?.8:2.4,roughness:g,metalness:h});return k.onBeforeCompile=a=>{a.uniforms.sc={value:d},a.vertexShader=a.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 wp;").replace("#include <begin_vertex>","#include <begin_vertex>\nwp=position;"),a.fragmentShader=a.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 wp; uniform sampler2D sc;").replace("#include <map_fragment>","#include <map_fragment>\nfloat wa=textureLod(sc,vec2(.5),9.).g, w1=texture2D(sc,vec2(wp.x+wp.z,wp.y)*.021).g/wa, w2=texture2D(sc,vec2((wp.x-wp.z)*.11,wp.y*.013)).g/wa; diffuseColor.rgb*=clamp(mix(1.,w1*w2,.62),.5,1.16); diffuseColor.rgb*=mix(vec3(.56,.5,.42),vec3(1.),smoothstep(-.3,2.6+w1,wp.y));").replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.55-w1*.55),.2,1.);")},k.customProgramCacheKey=()=>"skin",k}(a,d,q,b,e,g)),w.get(h)},y=(a,b=.6,d=.2)=>{let e="p"+a;return w.has(e)||w.set(e,new c.aV({color:a,roughness:b,metalness:d})),w.get(e)},z=new c.aV({color:"#16222c",roughness:.08,metalness:.85,envMapIntensity:1.3}),A=new c.p$({color:new c.Es(1.9,1.35,.75)}),B=new c.p$({color:new c.Es(4,.25,.12)}),C=y("#8a8f94",.5,.6),D=y("#131416",.8,.1),E=new c.nd,F=(a,...b)=>{let c=v.get(a)??[];for(let d of(v.set(a,c),b))c.push(d.applyMatrix4(E))},G=(a,b,d,e=0)=>{E=new c.nd().makeRotationY(d).setPosition(a,e,b)},H=(a,b,d,e,f,h,i,k,l)=>{let m=new c.nd().makeRotationY(h).setPosition(a,b,d),n=a=>a.applyMatrix4(m);F(l?A:z,n(j(e,f,.05,0,0,.02))),F(i,...[j(e+.16,.1,.16,0,f/2,.06),j(e+.16,.1,.2,0,-f/2,.08),j(.1,f,.16,-e/2,0,.06),j(.1,f,.16,e/2,0,.06),...Array.from({length:Math.max(0,Math.round(e/1.1)-1)},(a,b)=>j(.06,f,.1,-e/2+(b+1)*e/Math.round(e/1.1),0,.06)),j(e,.05,.1,0,.18*f,.06)].map(n)),k&&F(x("plaster","#b9b4a8",.9,0),n(g(e+.7,.12,.75,0,f/2+.24,.38)))},I=(a,b,c,d=1)=>{F(y("#b4b8ba",.6,.3),j(2.2*d,1.5*d,1.5*d,a,b+.9*d,c),j(2.3*d,.1,1.6*d,a,b+1.7*d,c)),F(D,k(.52*d,.08,a-.5*d,b+1.78*d,c,18),k(.52*d,.08,a+.55*d,b+1.78*d,c,18),...Array.from({length:6},(e,f)=>j(2*d,.05,.04,a,b+(.4+.18*f)*d,c+.77*d)))},J=(a,b,c,d)=>{let e=Math.round(c/3.2);for(let c=0;c<e;c++){let e=3.2*c,f=c%2?1:-1;for(let c of[-.5,.5])F(d,l([a-2*f,e,b+c+.6*f],[a+2*f,e+3.2,b+c+.6*f],.14),l([a-2*f,e+1,b+c+.6*f],[a+2*f,e+4.2,b+c+.6*f],.05));for(let c=1;c<11;c++)F(C,j(.3,.05,1,a-2*f+c*f*4/11,e+3.2*c/11,b+.6*f));F(C,j(1.3,.1,2.4,a+2.6*f,e+3.2,b)),F(d,j(.06,1.1,2.4,a+3.2*f,e+3.75,b),j(1.3,.05,.05,a+2.6*f,e+4.3,b+1.2),j(1.3,.05,.05,a+2.6*f,e+4.3,b-1.2))}for(let e of[-3.2,3.2])for(let f of[-1.2,1.2])F(d,j(.16,c,.16,a+e,c/2,b+f))},K={root:u,put:F,place:G,S:x,plain:y,steel:C,black:D,lit:A,glass:z,unit:I,stairs:J,office(a,b,c,d,e,f,h="#cfc6b2",i="#7f93a6"){G(a,b,c);let l=3.6*f+.5,m=x("plaster",h,.9,0),n=x("plaster",i,.85,0),o=y("#e6e8e8",.5,.2);F(m,g(d,l,e,0,l/2,0),g(.2*d,l+3,.34*e,-(.3*d),l/2+1.5,-(.2*e))),F(n,g(d+.5,.5,e+.5,0,.25,0),g(d+.5,.3,e+.5,0,l+.1,0),...[-1,1].flatMap(a=>[g(d+.5,1,.22,0,l+.6,a*(e/2+.14)),g(.22,1,e+.5,a*(d/2+.14),l+.6,0)]),...Array.from({length:f-1},(a,b)=>g(d+.24,.22,e+.24,0,(b+1)*3.6+.4,0)));let p=Math.max(2,Math.round(d/4.2)),q=Math.max(1,Math.round(e/4.6));for(let a=0;a<f;a++){let b=3.6*a+2.3;for(let c=0;c<p;c++){let f=-d/2+(c+.5)*d/p;(0!==a||c!==Math.floor(p/2))&&H(f,b,e/2,2,1.5,0,o,!0,(7*c+3*a)%9==0),H(f,b,-e/2,2,1.5,Math.PI,o,!0,!1),(c+a)%3==1&&(F(y("#d4d6d4"),j(.9,.6,.35,f+1.6,b-.7,e/2+.22)),F(D,k(.22,.04,f+1.5,b-.7,e/2+.41,16,"z")))}for(let c=0;c<q;c++)for(let f of[-1,1])H(f*d/2,b,-e/2+(c+.5)*e/q,1.8,1.5,f*Math.PI/2,o,!0,(c+a)%5==2)}let r=-d/2+(Math.floor(p/2)+.5)*d/p;F(y("#3a4650",.4,.4),j(2.2,2.6,.12,r,1.5,e/2+.05)),F(n,g(4,.2,2.6,r,3.2,e/2+1.3)),F(o,k(.12,3,r-1.7,1.6,e/2+2.3,12),k(.12,3,r+1.7,1.6,e/2+2.3,12)),F(x("plaster","#9b968c",.95,0),...[0,1,2].map(a=>g(4.4,.16,.4,r,.42-.14*a,e/2+2.7+.36*a))),F(y("#17181a",.55,.05),...[0,1].flatMap(a=>[k(.75,1.7,.3*d+1.8*a,l+1.9,-(.2*e),22),k(.3,.3,.3*d+1.8*a,l+2.9,-(.2*e),16)])),F(C,j(4,.9,1.8,.3*d+.9,l+.6,-(.2*e)));for(let a=0;a<3;a++)I(-(.02*d)+3*a,l+.1,.18*e,.9);F(C,k(.07,l,d/2+.16,l/2,e/2-.5,8),k(.07,l,-d/2-.16,l/2,e/2-.5,8),k(.05,5,-(.3*d),l+5.4,-(.2*e),8))},assembly(a,b,d,e,f,h,m=!0){G(a,b,d);let n=x("rib","#c9c3cc",.55,.15),o=x("panel","#77839a",.5,.25),p=x("panel","#dcd8dd",.6,.1),q=y("#a53024",.55,.25),r=f/2,s=.1*e,t=(e-2*s-7.5)/2,u=h-9;for(let a of(F(n,g(e-.6,h-.5,f-7,0,(h-.5)/2,-3.5),g(s,h,7.4,-e/2+s/2,h/2,r-3.6),g(s,h,7.4,e/2-s/2,h/2,r-3.6)),F(p,g(e+.3,9,7.8,0,h-4.5,r-3.7),g(e+1,1.1,f+1,0,h+.1,0)),F(D,j(8.5,u,.4,0,u/2,r-7)),[-1,1]))for(let b=0;b<7;b++){let c=u/7,d=a*(3.75+t/2),e=b%2*.5;F(o,g(t-.1,c-.18,.8,d,(b+.5)*c,r-1.2-e)),F(C,j(t,.16,.5,d,(b+1)*c-.06,r-.8-e),...Array.from({length:4},(a,f)=>j(.16,c-.3,.24,d-t/2+(f+.5)*t/4,(b+.5)*c,r-.72-e)))}for(let a=1;a<11;a++){let b=a*u/11;F(x("plaster","#5d6a62",.8,.1),j(7.5,.3,4,0,b,r-5)),F(q,j(7.5,.07,.07,0,b+1.1,r-3.1),j(7.5,.07,.07,0,b+.6,r-3.1)),a%2&&F(A,j(1.6,.12,.12,-1.8,b-.4,r-3.6),j(1.6,.12,.12,1.8,b-.4,r-3.6))}for(let a of[-1,1]){let b=a*e/2;for(let c=0;c<=4;c++)F(p,j(.5,h-1,.7,b+.1*a,h/2,-r+1+c*(f-8)/4));for(let c=1;c<6;c++)F(p,j(.34,.5,f-7,b+.08*a,c*h/6,-3.5));for(let c=0;c<4;c++)F(D,...Array.from({length:9},(d,e)=>j(.3,.1,3.2,b+.14*a,.24*h+c*h*.17+.3*e,-r+6+c%2*(.3*f))));for(let c=0;c<4;c++){let d=r-2-c*(f-5)/3;if(F(q,l([b+9*a,0,d],[b+.5*a,21,d],.55),l([b+9*a,0,d],[b+.5*a,7,d],.3),l([b+5.9*a,7.6,d],[b+.5*a,7,d],.3),l([b+3*a,14.6,d],[b+.5*a,7,d],.24)),c<3)for(let[c,e]of[[5.9,7.6],[3,14.6]])F(q,l([b+a*c,e,d],[b+a*c,e,d-(f-5)/3],.26))}}if(F(C,...i(e,f,h+.6),...[-1,0,1].map(a=>k(.09,7,a*e/2.1,h+4,r-1,8)),k(.08,7,-e/2.1,h+4,-r+1,8),k(.08,7,e/2.1,h+4,-r+1,8)),F(B,...[-1,1].flatMap(a=>[r-1,-r+1].map(b=>new c.Gu(.34,10,8).translate(a*e/2.1,h+7.6,b)))),F(n,g(.34*e,5,.3*f,.12*e,h+3,-(.16*f))),I(-(.24*e),h+.6,-(.2*f),1.7),I(-(.24*e),h+.6,.06*f,1.7),E.multiply(new c.nd().makeRotationY(Math.PI/2).setPosition(-e/2-2.6,0,-(.24*f))),J(0,0,h-4,q),m){let c=Math.cos(d),g=Math.sin(d),h=(d,e)=>[a+d*c+e*g,b-d*g+e*c];K.office(...h(e/2+19,-(.1*f)),d,18,22,3),K.office(...h(-e/2-24,-(.24*f)),d,24,14,2,"#d8d3c6")}},hangar(a,b,d,e,f,i){G(a,b,d);let l=x("rib","#d9dcdd",.42,.25),m=y("#2f3438",.5,.35),n=.11*e,o=a=>a.rotateY(Math.PI/2);F(l,o(h([[-e/2,0],[-e/2,i],[0,i+n],[e/2,i],[e/2,0]],f))),F(x("rib","#aeb4b8",.45,.35),...[-1,1].map(a=>o(g(Math.hypot(e/2,n)+1,.24,f+1.4).rotateZ(-a*Math.atan2(n,e/2)).translate(a*e/4,i+n/2+.14,0)))),F(m,o(j(.6,.3,f+1.5,0,i+n+.3,0)),...[-1,1].flatMap(a=>[o(j(.34,.4,f+1.4,a*e/2+.3*a,i+.1,0))]));let p=Math.round(f/7.5);for(let a of[-1,1])for(let b=0;b<=p;b++){let c=-f/2+b*f/p;F(l,j(.5,i,.4,c,i/2,-a*(e/2+.16))),b<p&&(F(z,j(f/p-1.4,1.5,.1,c+f/p/2,i-2.3,-a*(e/2+.06))),F(m,j(f/p-1.2,.12,.2,c+f/p/2,i-3.1,-a*(e/2+.06)),j(f/p-1.2,.12,.2,c+f/p/2,i-1.5,-a*(e/2+.06))),b%3==1&&(F(x("slat","#9ba2a7",.5,.4),g(4.6,4.8,.14,c+f/p/2,2.4,-a*(e/2+.07))),F(m,j(5,.3,.5,c+f/p/2,4.95,-a*(e/2+.2))))),b%2&&F(C,k(.1,i,c+.5,i/2,-a*(e/2+.3),8))}let q=.62*e,r=.9*i;for(let a of[-1,1]){F(m,j(.4,r+1,q+1.4,a*f/2,(r+1)/2,0));for(let b=0;b<6;b++)F(x("panel","#c3c8ca",.5,.3),g(.3,r,q/6-.12,a*(f/2+.25+b%2*.22),r/2,-q/2+(b+.5)*q/6));F(C,j(.5,.5,.96*e,a*(f/2+.5),r+.5,0)),F(A,j(.3,.2,.9,a*(f/2+.4),r+1.4,0),j(.3,.2,.9,a*(f/2+.4),3.4,.42*e)),F(D,j(.16,2.2,1.1,a*(f/2+.06),1.1,.42*e))}for(let a=1;a<6;a++){let b=-f/2+a*f/6;F(C,k(.7,1.2,b,i+n+.8,0,20),new c.e0(1.1,.7,20).translate(b,i+n+1.7,0))}F(l,j(.5*f,5,9,-(.1*f),2.5,e/2+4.5)),F(m,j(.5*f+.6,.3,9.6,-(.1*f),5.1,e/2+4.6));for(let a=0;a<9;a++)H(-(.33*f)+a*f*.46/8,2.7,e/2+9,2.4,1.3,0,m,!1,a%4==1);for(let a=0;a<4;a++)I(-(.28*f)+a*f*.12,5.2,e/2+5,1.2)},shed(a,b,c,d,e,f,i="#c9cdcd"){G(a,b,c);let l=x("rib",i,.5,.2),m=y("#4a5258",.55,.3);F(l,h([[-d/2,0],[-d/2,f],[0,f+.08*d],[d/2,f],[d/2,0]],e)),F(m,...[-1,1].flatMap(a=>[j(Math.hypot(d/2,.08*d)+.5,.14,e+.9).rotateZ(-a*Math.atan2(.16,1)).translate(a*d/4,f+.04*d+.1,0),k(.07,f,a*d/2,f/2,e/2+.12,8)]),j(.3*d+.3,.2,.3,-(.18*d),.66*f,e/2+.1)),F(x("slat","#8c969c",.5,.35),g(.3*d,.64*f,.1,-(.18*d),.32*f,e/2+.05)),F(D,j(1,2.1,.08,.3*d,1.05,e/2+.05),...Array.from({length:7},(a,b)=>j(1.8,.07,.14,.28*d,.7*f+.16*b,e/2+.06))),H(d/2,.6*f,0,2,1.1,Math.PI/2,m,!1,!1),H(-d/2,.6*f,.2*e,2,1.1,-Math.PI/2,m,!1,!1),I(.5*d+1.8,-.1,-(.2*e),1)},fenceWall(a,b){let c=Math.hypot(b[0]-a[0],b[1]-a[1]),d=Math.round(c/5);G((a[0]+b[0])/2,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0])),F(x("plaster","#cdbb9c",.92,0),g(c,3.6,.24,0,1.8,0)),F(x("plaster","#8fa0ae",.88,0),g(c+.6,.4,.6,0,3.7,0),g(c+.6,.5,.5,0,.25,0),...Array.from({length:d+1},(a,b)=>g(.55,3.7,.6,-c/2+b*c/d,1.85,0)))},waterTower(a,b,d){G(a,b,0);let e=y("#d3d6d6",.45,.25);F(e,new c.Gu(7.4,48,32).translate(0,d,0),k(7.55,.5,0,d-.6,0,48),k(1.1,d-6,0,(d-6)/2,0,24));for(let a=0;a<6;a++){let b=a/6*6.2832,c=(a+1)/6*6.2832,f=(a,b)=>{let c=11-4.6*a;return[Math.cos(b)*c,(d-2)*a,Math.sin(b)*c]};F(e,l(f(0,b),f(1,b),.75));for(let a=1;a<6;a++)F(e,l(f(a/6,b),f(a/6,c),.34));for(let a=0;a<6;a++)F(e,l(f(a/6,b),f((a+1)/6,c),.11),l(f(a/6,c),f((a+1)/6,b),.11))}F(C,...i(13,13,d-.4),k(.06,5,0,d+9.6,0,8)),F(B,new c.Gu(.4,10,8).translate(0,d+12.2,0))},ball(a,b,d){G(a,b,0);let e=y("#dfe1e0",.42,.15);F(e,new c.Gu(d,56,36).translate(0,d+3.4,0));for(let a=0;a<12;a++){let b=a/12*6.2832;F(e,k(.42,d+3.4,Math.cos(b)*d*.97,(d+3.4)/2,Math.sin(b)*d*.97,14));let c=b+.5236;F(C,l([Math.cos(b)*d*.97,1,Math.sin(b)*d*.97],[Math.cos(c)*d*.97,.8*d,Math.sin(c)*d*.97],.09),l([Math.cos(c)*d*.97,1,Math.sin(c)*d*.97],[Math.cos(b)*d*.97,.8*d,Math.sin(b)*d*.97],.09))}let f=(a,b,c=0)=>{let e=-1.2+2.6*a,f=3.4*a;return[Math.cos(f)*Math.cos(e)*(d+b),d+3.4+Math.sin(e)*(d+b)+c,Math.sin(f)*Math.cos(e)*(d+b)]};for(let a=4;a<40;a++)F(C,l(f(a/40,.5),f((a+1)/40,.5),.5),l(f(a/40,1.1,1),f((a+1)/40,1.1,1),.06),l(f(a/40,1.1),f(a/40,1.1,1),.05));F(C,...i(4,4,2*d+3.5),k(.3,4.4,0,1.6,0,14))},umbilical(a,b){G(0,0,0,b);let d=x("rib","#aab7af",.55,.25),e=y("#9fada5",.55,.35),f=y("#b43a2a",.5,.25);F(e,...m(5.4,5,a,3.5,.24,[1.6,0,-11.6])),F(d,g(1.5,a,5.4,-2,a/2,-11.6),g(6.6,13,6.2,.6,6.5,-11.8),g(2.4,a-4,.3,-.9,a/2-2,-14.2));for(let b=0;b<13;b++){let c=13+b*(a-14)/12,d=b%3==1?2.6:b%2?1.5:.7;for(let a of(F(C,j(5.8+d,.14,5.8,1.5+d/2,c,-11.6)),[.55,1.1]))F(f,j(5.8+d,.07,.07,1.5+d/2,c+a,-8.7),j(.07,.07,5.8,4.4+d,c+a,-11.6),j(5.8+d,.07,.07,1.5+d/2,c+a,-14.5));for(let a=0;a<4;a++)F(f,j(.07,1.1,.07,-1.2+a*(5.6+d)/3,c+.55,-8.7));let g=b%2?1:-1;b<12&&F(e,l([1.6-1.8*g,c,-12.6],[1.6+1.8*g,c+(a-14)/12,-12.6],.18),l([1.6-1.8*g,c,-13.4],[1.6+1.8*g,c+(a-14)/12,-13.4],.18)),b%3==0&&F(y("#c8ccca"),j(1.2,1.5,.7,3.2,c+.9,-9.6))}for(let[b,d]of[[3.1,.34],[3.95,.24]])F(y("#dadfdc",.35,.4),k(d,a-16,b,a/2+4,-8.9,18),new c.fa(1.4,d,12,18,Math.PI).translate(b-1.4,a-4,-8.9),k(d,8,b-2.8,a-8,-8.9,18));for(let[b,c]of(F(C,k(.1,9,1.6,a+4.5,-11.6,8),...i(5.6,5.2,a).map(a=>a.translate(1.6,0,-11.6))),[[a-9,1.6],[a-15,2.2],[a-21,2.5],[a-28,2.2],[13,1.8]]))for(let a=0;a<3;a++)F(y("#d9dcda",.6,.05),n([-.7+.5*a,b,-8.7],[-.4+.35*a,b-1.2,-1.5],c+.35*a,.07))},done(){for(let[a,b]of v){let c=o(b,a);(a===A||a===B)&&(c.castShadow=!1),u.add(c)}return u}});if("pslv"===a){_.place(0,0,0);let a=_.S("plaster","#dfdcd6",.8,0),b=s-1.95;for(let c of(_.put(a,j(11-$,3.9,22,-(11+$)/2,b),j(11-$,3.9,22,(11+$)/2,b),j(2*$,3.9,11-$,0,b,(11+$)/2),j(2*$,3.9,11-$,0,b,-(11+$)/2),j(22.5,.4,.5,0,s+.05,11),j(22.5,.4,.5,0,s+.05,-11),j(.5,.4,22.5,11,s+.05,0),j(.5,.4,22.5,-11,s+.05,0),j(22.5,.35,22.5,0,s-3.9+.1,0).scale(1,1,1)),[-1,1]))for(let b of[-1,1])_.put(a,j(4.6,s-3.9+.2,4.6,8.7*c,(s-3.9)/2,8.7*b),j(5.2,.6,5.2,8.7*c,.3,8.7*b)),_.put(_.plain("#2f8a3e",.5,.2),j(1.5,2.6,1.3,13.2*c,1.3,9.4*b),j(1,1.1,2,13.2*c,3,9.4*b)),_.put(_.steel,k(.2,1.4,12.2*c,2.2,9.4*b,14,"x"));for(let a of[-1,1])for(let c=0;c<7;c++){let d=-6.9+2.3*c;_.put(_.black,j(.95,1.9,.12,d,b+.1,11.02*a),k(.475,.12,d,b+1.05,11.02*a,20,"z")),a>0&&_.put(_.black,j(.12,1.9,.95,11.02*a,b+.1,d),k(.475,.12,11.02*a,b+1.05,d,20,"x"))}_.put(_.plain("#3c5f8d",.6,.1),j(.1,3.4,4.2,-11.06,1.9,8.7),j(4.2,3.4,.1,-8.7,1.9,11.06)),_.put(_.black,j(12.6,s-3.9,.2,0,(s-3.9)/2,-9))}else L.add(o([j(11-$,s,22,-(11+$)/2,s/2),j(11-$,s,22,(11+$)/2,s/2),j(2*$,1.4,11-$,0,s-.7,(11+$)/2),j(2*$,1.4,11-$,0,s-.7,-(11+$)/2),j(22.6,.5,22.6,0,.3,0),...[-1,1].flatMap(a=>Array.from({length:6},(b,c)=>j(.7,s-.3,.5,11.1*a,s/2,-9.5+3.8*c)))],P));V(2*$+3,74,0,34,R,.13),L.add(o([j(1,3.4,52,-$-1.5,1.7,36),j(1,3.4,52,$+1.5,1.7,36)],P));let aa=new c.kE(new c.kG(2*$,.4,9),R);aa.position.set(0,2.6,-1),aa.rotation.x=.62,L.add(aa),L.add(o([...[.55,1.1].flatMap(a=>[j(21.6,.06,.06,0,s+a,10.8),j(21.6,.06,.06,0,s+a,-10.8),j(.06,.06,21.6,10.8,s+a,0),j(.06,.06,21.6,-10.8,s+a,0)]),...[-1,1].flatMap(a=>Array.from({length:9},(b,c)=>j(.07,1.1,.07,-10.8+2.7*c,s+.55,10.8*a))),...Array.from({length:11},(a,b)=>j(3,.14,.6,9.5,.7+.72*b,17.5-.62*b)),k(.28,60,-14,.8,38,12,"z"),k(.2,60,-15,.7,38,12,"z"),k(.28,74,-48,.8,9,12,"x"),k(.2,74,-48,.7,10,12,"x"),...Array.from({length:9},(a,b)=>j(.3,.9,2,-82+8.4*b,.45,9.5))],O));let ab="pslv"===a?[[-58,0,44],[60,0,40],[56,0,-58],[-64,0,-44]]:[[66,0,56],[56,0,-62],[-26,0,80],[-74,0,-30]],ac="pslv"===a?104:96;if(L.add(o(ab.flatMap(a=>m(4.4,4.4,ac-12,7,.28,a,.16)),O),o(ab.map(a=>k(.16,14,a[0],ac-6,a[2],8)),S),o(ab.flatMap((a,b)=>{let c=ab[(b+1)%4];return[n([a[0],ac,a[2]],[c[0],ac,c[2]],5,.045)]}),R)),"pslv"===a){_.umbilical(57,s);let a=[14,27,36].map(a=>{let b=new c.C9;return b.position.set(0,s+a,-8.4),b.add(o([...m(1.1,1.1,7,1.4,.1).map(a=>a.rotateX(Math.PI/2)),j(.9,.06,7,0,0,3.5),n([.3,.2,0],[.3,.1,7],.8,.07),n([-.3,.2,0],[-.3,.1,7],1.1,.06)],O)),L.add(b),b});_.assembly(-34,-132,0,40,32,76,!1),L.add(o([j(.5,.35,130,-11,.2,-56),j(.5,.35,130,-56,.2,-56),...Array.from({length:40},(a,b)=>j(3,.16,.5,b%2?-11:-56,.1,6-3.2*b))],R)),_.office(112,-118,-.5,30,13,2),_.office(-112,96,1.2,26,12,2,"#d9d4c8","#8d6f5d"),_.office(76,-150,-.2,18,11,1,"#c9c1ae"),_.shed(126,-62,-1.1,11,17,5.6),_.shed(-78,-98,.3,10,15,5),_.fenceWall([70,-94],[156,-48]),_.fenceWall([40,-110],[70,-94]);let b=new c.$7([[-40,-40],[-150,96],[-330,250],[-560,380],[-750,450]].map(([a,b])=>new c.cE(a,.2,b))),d=(a,d,e)=>{let f=new c.ld,g=[],h=[];for(let c=0;c<=90;c++){let f=b.getPoint(c/90),i=b.getTangent(c/90);for(let b of[a-d,a+d])g.push(f.x-i.z*b,e,f.z+i.x*b);if(c<90){let a=2*c;h.push(a,a+1,a+2,a+1,a+3,a+2)}}return f.setAttribute("position",new c.ki(g,3)),f.setAttribute("uv",new c.ki(new Float32Array(g.length/3*2),2)),f.setIndex(h),f.computeVertexNormals(),f};for(let[a,b,e,f]of[[0,5,Q,.07],[-2.4,.16,O,.2],[2.4,.16,O,.2]]){let g=new c.kE(d(a,b,f),e.clone());g.material.onBeforeCompile=e.onBeforeCompile,g.material.side=c.Vs,g.receiveShadow=!0,L.add(g)}_.assembly(-780,450,Math.PI/2-.35,46,42,68);_.assembly(-780,1600,1.3,50,44,82),L.add(o(m(14,14,76,9,.9,[-450,0,1480]),O),o([[-62,-62],[62,-62],[62,62],[-62,62]].flatMap(([a,b])=>m(6,6,110,12,.5,[-450+a,0,1480+b],.16)),O)),V(160,160,-450,1480,Q,.08),V(7,2600,292,200,T,.07),V(130,7,232,30,T,.075),t=b=>a.forEach((a,c)=>{a.rotation.y=b*(c%2?1.5:-1.5)})}else{let a=[-17,0,-13];L.add(o([...m(11,11,82,8.2,.44,a),j(3,80,3,a[0]-2,40,a[2]-3)],N),o([...function(a){let b=[];for(let c=1;c<=10;c++){let d=a[1]+8.2*c;for(let c of(b.push(j(12.76,.12,12.76,a[0],d,a[2])),[.55,1.1]))for(let e of[-1,1])b.push(j(12.76,.05,.05,a[0],d+c,a[2]+12.76*e/2),j(.05,.05,12.76,a[0]+12.76*e/2,d+c,a[2]));for(let c=0;c<5;c++)for(let e of[-1,1])b.push(j(.05,1.1,.05,a[0]-6.38+12.76*c/4,d+.55,a[2]+12.76*e/2));let e=c%2?1:-1;b.push(l([a[0]-11*e*.36,d-8.2,a[2]+2.2],[a[0]+11*e*.36,d,a[2]+2.2],.16),l([a[0]-11*e*.36,d-8.2,a[2]+3.74],[a[0]+11*e*.36,d,a[2]+3.74],.16))}return b}(a),k(.2,24,a[0],94,a[2],10),k(.2,78,a[0]+5.8,40,a[2]+5.8,10),k(.14,78,a[0]+5.3,40,a[2]+5.8,10)],O)),L.add(o([j(13,3,2.4,-8.6,s+52,-8.6)],S),o([j(12.4,1.1,2.46,-8.6,s+52.4,-8.6)],U));let b=new c.C9;b.position.set(-3.6,s,0),b.add(o([...m(2.6,3.4,58,3.6,.2,[-1.4,0,0]),j(3.4,1.2,4.2,.2,57.5,0),j(2.6,.9,4.4,1,40,0),k(.22,56,-.2,28,1,10),k(.16,56,-.2,28,-.8,10),j(3.2,3,4.6,-1.4,1.4,0)],S)),L.add(b),_.hangar(-152,26,0,48,84,17),V(118,14,-68,0,T,.11),L.add(o([j(118,.22,.4,-68,.2,-3),j(118,.22,.4,-68,.2,3)],O)),_.waterTower(84,-120,84),_.ball(-96,-112,9.4),_.shed(-70,-96,.2,9,14,4.6),_.shed(112,-66,-1,11,18,5.4,"#b9bfc0"),_.shed(128,-96,-.8,14,22,6.4),_.shed(64,-132,-.2,9,12,4.4,"#b4b0a5"),L.add(o([k(.34,70,-58,1,-60,16,"x"),k(.24,70,-58,1,-61,16,"x"),...Array.from({length:10},(a,b)=>j(.3,1,2.2,-90+7*b,.5,-60.5))],S)),t=a=>{b.rotation.z=.012+.14*Math.min(a,.25)+.72*Math.max(0,a-.25)}}"pslv"===a?(_.office(-222,-66,0,34,14,2),_.office(-292,62,1.57,30,15,3,"#cbbfa9","#8a5c4a"),_.office(-262,-58,0,16,12,1,"#d6d2c8"),_.shed(-194,86,1.57,14,22,6),_.shed(-238,96,1.57,12,18,7,"#b7c2c6"),_.shed(-334,-62,.1,18,28,8)):(_.hangar(-262,-84,0,26,44,9),_.shed(-196,102,1.57,14,24,6),_.shed(-240,104,1.57,12,18,6,"#b7bdbd"),_.shed(-300,64,1.57,20,34,8),_.shed(-334,-62,.1,16,26,7)),L.add(o([...[0,1,2].flatMap(a=>[k(2.1,15,100,3.1,-30+7*a,40,"x"),new c.Gu(2.1,32,20).translate(107.5,3.1,-30+7*a),new c.Gu(2.1,32,20).translate(92.5,3.1,-30+7*a),...[-5,0,5].map(b=>k(2.15,.16,100+b,3.1,-30+7*a,40,"x")),k(.3,1.2,100,5.6,-30+7*a,16)])],S),o([...[0,1,2].flatMap(a=>[j(1,1.6,4,95,.8,-30+7*a),j(1,1.6,4,105,.8,-30+7*a)]),k(.24,84,54,.7,-14,12,"x")],P)),V(8,900,-104,-130,T),V(560,8,-384,-24,T),V(7,160,-182,20,T),V(32,7,-88,-24,T,.09),L.add(o([j(.16,.02,900,-104,.085,-130),j(560,.02,.16,-384,.085,-24)],S));let ad=[];for(let a=-168;a<=168;a+=6)for(let b of[-1,1])b<0&&8>Math.abs(a+24)||ad.push(j(.09,2.6,.09,168*b,1.3,a)),Math.abs(a+104)>8&&ad.push(j(.09,2.6,.09,a,1.3,168*b));for(let a of[.3,1.2,2.1,2.5])for(let b of[-1,1])ad.push(j(336,.03,.03,0,a,168*b),j(.03,.03,336,168*b,a,0));L.add(o(ad,O));let ae=new c.C9,af=r(34,8.4);af.position.set(0,10.4,.32),ae.add(af,o([j(34.6,9,.5,0,10.4,0),j(34.6,.14,1.3,0,5.8,.9),...[-13,-4.4,4.4,13].flatMap(a=>[j(.5,6,.5,a,3,-.1),l([a,0,-4.2],[a,12,-.3],.26),l([a,6,.3],[a,5.7,2],.1),j(.9,.24,.34,a,5.75,2)])],O)),ae.position.set(59.7,0,-7.4),ae.rotation.y=-.74;let ag=r(15,2.9);ag.position.set(-11.12,4.9,0),ag.rotation.y=-Math.PI/2,L.add(ae,ag);let ah=new c.C9,ai=[[-40,22,62],[48,22,58],[-66,22,-18],[60,22,-34]];L.add(o(ai.flatMap(([a,b,c])=>[k(.24,b,a,b/2,c,12),j(4.4,.24,.24,a,b,c),j(4.4,.24,.24,a,b-1.1,c)]),O));let aj=new c.p$({color:new c.Es(5,5.4,6)}),ak=o(ai.flatMap(([a,b,d])=>Array.from({length:8},(e,f)=>new c.Gu(.24,10,8).translate(a-1.8+f%4*1.2,b+.1-1.1*(f>3),d))),aj);if(ak.castShadow=!1,ah.add(ak),!b)for(let a of[0,1]){let b=new c.Ou("#dfeaff",9e3,190,.42,.7,1.7);b.position.set(...ai[a]),b.target.position.set(0,26,0),ah.add(b,b.target)}return L.add(ah),L.add(...function(a,b,d){let f=[],g=11,h=()=>(g=16807*g%0x7fffffff)/0x7fffffff,i=(a,b)=>Math.sin(.021*a+1.3)*Math.sin(.017*b+.4)+.6*Math.sin(.047*a-.039*b)+.4*Math.sin(.083*b+.011*a),j=b?1400:7200,k=0;for(;f.length<j&&k++<30*j;){let a=f.length<.72*j,b=a?-620+950*h():-2900+3200*h(),c=a?-620+1240*h():-2600+5200*h();if(d(b,c)||a&&i(b,c)<-.15+.5*h()||!a&&b>-640&&640>Math.abs(c))continue;let e=h()<(b>170?.96:a?.66:.25),g=e?.5>h()?2:3:.55>h()?0:1;f.push([b,c,(e?3.4+3.4*h():7.5+6*h())*(a?1:1.5),g,.5>h()?0:1,.5>h()?-1:1])}let l=()=>{let a=new c.Kx;return a.setAttribute("position",new c.f5(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3)),a.setIndex([0,1,2,0,2,3]),a.setAttribute("at",new c.VZ(new Float32Array(f.flatMap(a=>[a[0],-.12,a[1],a[2]])),4)),a.setAttribute("kind",new c.VZ(new Float32Array(f.flatMap(a=>[a[3],a[4],a[5]])),3)),a.instanceCount=f.length,a},m={map:{value:a.trees},photo:{value:a.photo},turn:{value:a.turn},sun:{value:a.sun}},n=new c.kE(l(),new c.Zg({side:c.Vs,uniforms:m,vertexShader:"attribute vec4 at; attribute vec3 kind; varying vec2 u; varying vec3 W; varying vec3 N; uniform vec3 sun; void main(){ vec3 b=(modelMatrix*vec4(at.xyz,1.)).xyz; vec3 f=cameraPosition-b; f.y=0.; f=normalize(f); vec3 r=vec3(f.z,0.,-f.x); vec2 p=position.xy; vec3 w=b+r*p.x*at.w*kind.z+vec3(0.,p.y*at.w,0.); W=w; N=normalize(r*p.x*kind.z*1.9+vec3(0.,p.y*1.1-.25,0.)+f*.62); u=vec2((p.x+.5+kind.x)*.25,(p.y+kind.y)*.5); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",fragmentShader:`varying vec2 u; varying vec3 W; varying vec3 N; uniform sampler2D map; uniform vec3 sun; ${e.I} void main(){ float far=smoothstep(220.,1100.,length(W-cameraPosition)); vec4 c=texture2D(map,u); if(c.a<mix(.42,.13,far)) discard; vec3 k=c.rgb/c.a; k=k*k*vec3(1.1,1.16,.72)*mix(1.,.5,far)*mix(.55,1.,smoothstep(0.,.5,u.y<.5?u.y*2.:u.y*2.-1.)); vec3 v=normalize(W-cameraPosition); float l=max(dot(normalize(N),sun),0.), back=pow(max(dot(v,sun),0.),3.)*.35; vec3 o=k*(vec3(1.,.66,.38)*(l*1.05+back)+dawn(vec3(.2,.8,.5),8.)*(.45+.4*N.y)*.8); float t=length(W-cameraPosition); o=mix(o,vec3(.05,.056,.03)*(.55+l*.9),far*.92); o=mix(dawn(normalize(vec3(v.x,.02,v.z)),5.)*.45,o,exp(-t*.00003)); gl_FragColor=vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}));n.frustumCulled=!1;let o=new c.kE(l(),new c.Zg({transparent:!0,depthWrite:!1,side:c.Vs,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:m,vertexShader:"attribute vec4 at; attribute vec3 kind; uniform vec3 sun; varying vec2 u; varying float k; void main(){ vec2 s=normalize(sun.xz), r=vec2(s.y,-s.x); vec2 p=at.xz+r*position.x*at.w*kind.z-s*position.y*at.w*4.6; k=position.y; u=vec2((position.x+.5+kind.x)*.25,(position.y+kind.y)*.5); gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,.05,p.y,1.); }",fragmentShader:"varying vec2 u; varying float k; uniform sampler2D map; void main(){ float a=texture2D(map,u,1.5).a; gl_FragColor=vec4(.01,.014,.02,a*.5*(1.-k*.75)); }"}));return o.frustumCulled=!1,o.renderOrder=-3,[o,n]}(d,b,(b,c)=>b>395||115>Math.hypot(b-("pslv"===a?-168:-210),c-("pslv"===a?205:250))||b>-172&&b<172&&172>Math.abs(c)&&Math.hypot(b,c)<120+40*Math.sin(.05*b)*Math.cos(.06*c)||("pslv"===a?90>Math.hypot(b+780,c-450)||90>Math.hypot(b+780,c-1600)||30>Math.hypot(b+292,c-62):34>Math.hypot(b+262,c+84))||11>Math.abs(b+104)||b<-100&&11>Math.abs(c+24)||b>-350&&b<-170&&112>Math.abs(c)||"pslv"===a&&(7>Math.abs(b-292)||b>160&&b<300&&7>Math.abs(c-30)||95>Math.hypot(b+800,c-450)||130>Math.hypot(b+450,c-1480)||b<-100&&b>-780&&34>Math.abs(c-(96+(-150-b)*.56))))),L.add(_.done()),t(0),{root:L,retract:t,lamps:ah}}},90263,a=>{var b=a.i(90072),c=a.i(4373);let d="uniform sampler2D photo; uniform float turn; vec3 dawn(vec3 d, float lod){ float u=atan(d.z,d.x)/6.2831853+turn, v=asin(clamp(d.y,0.,1.))/1.5707963; return pow(textureLod(photo,vec2(u,.003+v*.994),lod).rgb,vec3(2.6))*6.; }";a.s(["A",0,(a,e,f,g)=>new b.Zg({depthTest:!1,depthWrite:!1,defines:{OCT:f?3:5},uniforms:{nz:{value:(0,c.U)()},photo:{value:g.photo},turn:{value:g.turn},grass:{value:g.grass},scrub:{value:g.scrub},sand:{value:g.sand},day:{value:a},maps:{value:e},cam:{value:new b.hm},tan:{value:new b.wq},upC:{value:new b.cE(0,1,0)},h:{value:.01},M:{value:new b.hm},off:{value:new b.wq},sun:{value:new b.cE(0,1,0)},time:{value:0},splash:{value:new b.$i(0,0,-1,0)},kind:{value:0},shore:{value:.42}},vertexShader:"varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,1.,1.); }",fragmentShader:`precision highp float; varying vec2 p; uniform sampler2D day, maps; uniform mat3 cam, M; uniform vec2 tan, off; uniform vec3 upC, sun; uniform float h, time, kind, shore; uniform vec4 splash; uniform sampler2D grass, scrub, sand, nz;
${d}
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
}`}),"I",0,d])},43012,a=>{var b=a.i(90072),c=a.i(4373);let d={pslv:{base:[0,20.4,31.3,35.1],top:44.4,fair:35.1},falcon9:{base:[0,42.9],top:70,fair:57.1}},e=(a,c=.2,d=.6)=>new b.aV({color:a,metalness:c,roughness:d});function f(a,b){a.forEach((a,c)=>{let d=c<3?-1:1,e=c%3;a.rotation.y=0===e?-(d*(1-b)*1.57):(1===e?1:-1)*d*(1-b)*3.1})}function g(a,c,d,e=0,f=0){let h=new b.kE(new b.o1(.42*a,a,c,28,1,!0),new b.aV({color:"#3a3d42",metalness:.8,roughness:.42,side:b.Vs}));return h.position.set(e,d-c/2,f),h.castShadow=!0,h}let h=(a,c)=>{let d=new b.kE(new b.o1(a,a,.12,36),e("#16181c",.4,.7));return d.position.y=c,d};function i(a,c){let d=a.index?a.toNonIndexed():a,e=Object.keys(d.attributes),f=e.map(a=>d.getAttribute(a).itemSize);for(let a of c){let c=e.map(a=>d.getAttribute(a)),g=e.map(()=>[]),h=e.indexOf("position"),i=c[0].count,j=a=>c.map((b,c)=>Array.from({length:f[c]},(c,d)=>b.getComponent(a,d))),k=a=>a.forEach((a,b)=>g[b].push(...a)),l=(a,b,c)=>a.map((a,d)=>a.map((a,e)=>a+(b[d][e]-a)*c));for(let b=0;b<i;b+=3){let c=[j(b),j(b+1),j(b+2)],d=c.map(b=>b[h][1]>a),e=d.filter(Boolean).length;if(0===e||3===e){c.forEach(k);continue}let f=d.findIndex(a=>a===(1===e)),g=c[f],i=c[(f+1)%3],m=c[(f+2)%3],n=l(g,i,(a-g[h][1])/(i[h][1]-g[h][1])),o=l(g,m,(a-g[h][1])/(m[h][1]-g[h][1]));[g,n,o,n,i,m,n,m,o].forEach(k)}d=new b.ld,e.forEach((a,c)=>d.setAttribute(a,new b.f5(new Float32Array(g[c]),f[c])))}return d}a.s(["B",0,function(a,j){let k=j.clone(!0),l=[];k.traverse(a=>{"exhaust"===a.name&&l.push(a)}),l.forEach(a=>a.removeFromParent()),k.updateMatrixWorld(!0);let m=new b.VQ;k.traverse(a=>{a.isMesh&&m.expandByObject(a,!0)});let n=d[a],o=n.top/(m.max.y-m.min.y),p="pslv"===a?0:(m.min.x+m.max.x)/2,q=new Map,r=a=>(q.has(a)||q.set(a,new b.C9),q.get(a));k.traverse(c=>{if(!c.isMesh)return;let d="";for(let a=c;a;a=a.parent)a.name&&a.parent===k&&(d=a.name);let e=c.geometry.getAttribute("position"),f=new b.cE,g=new Float32Array(3*e.count);for(let a=0;a<e.count;a++)f.fromBufferAttribute(e,a).applyMatrix4(c.matrixWorld),g.set([(f.x-p)*o,(f.y-m.min.y)*o,f.z*o],3*a);let h=new b.ld;for(let a of(h.setAttribute("position",new b.f5(g,3)),c.geometry.index&&h.setIndex(c.geometry.index),["uv","uv1","color"])){let b=c.geometry.getAttribute(a);b&&h.setAttribute(a,b)}let j=c.geometry.getAttribute("normal");if(j){let a=new Float32Array(3*j.count),d=new b.hm().getNormalMatrix(c.matrixWorld);for(let b=0;b<j.count;b++)f.fromBufferAttribute(j,b).applyMatrix3(d).normalize(),a.set([f.x,f.y,f.z],3*b);h.setAttribute("normal",new b.f5(a,3))}"pslv"===a&&(h=i(h,n.base.slice(1)));let l=h.getAttribute("position"),q=h.index,s=q?q.count:l.count,t=new Map;for(let b=0;b<s;b+=3){let c,e=q?q.getX(b):b,f=q?q.getX(b+1):b+1,g=q?q.getX(b+2):b+2,h=(l.getX(e)+l.getX(f)+l.getX(g))/3,i=(l.getY(e)+l.getY(f)+l.getY(g))/3,j=(l.getZ(e)+l.getZ(f)+l.getZ(g))/3;c="pslv"===a?i>n.fair?h<0?"fl":"fr":i<15&&Math.hypot(h,j)>1.53?`b${(Math.round((Math.atan2(j,h)-Math.PI/6)/(Math.PI/3))+6)%6}`:i<n.base[1]?"0":i<n.base[2]?"1":"2":"fairing"===d?h<0?"fl":"fr":/second-stage|merlin-vacuum/.test(d)?"1":"0",t.has(c)||t.set(c,[]),t.get(c).push(e,f,g)}for(let[d,e]of t){let f=new b.ld;for(let a of Object.keys(h.attributes))f.setAttribute(a,h.getAttribute(a));f.setIndex(e);let g=c.material.clone();("pslv"===a||"f"===d[0])&&(g.side=b.Vs);let i=new b.kE(f,g);i.castShadow=!0,i.receiveShadow=!0,i.frustumCulled=!1,r(d).add(i)}});let s=new b.C9,t=n.base.map((a,b)=>r(String(b)));if("pslv"===a){t[0].add(h(1.38,20.3)),t[1].add(h(1.36,21),g(.85,1.7,21.1),h(1.3,31.2)),t[2].add(h(1.3,31.9),g(.6,1.1,31.9),h(1.25,35));let a=e("#cfd3d8",.4,.5),c=new b.kE(new b.o1(1.25,1.35,2.2,36),a);c.position.y=36.6,c.castShadow=!0,t[3].add(c,h(1.3,35.5),g(.3,.7,35.5,.5),g(.3,.7,35.5,-.5))}else t[0].add(h(1.7,42));let{g:u,panels:v}=function(){let a=new b.C9,d=e("#d59a3c",1,.3),f=e("#ffffff",.55,.32),g=e("#b8bec6",.6,.4),h=[];d.bumpMap=(0,c.U)().clone(),d.bumpMap.repeat.set(2.4,2.4),d.bumpMap.needsUpdate=!0,d.bumpScale=9,d.envMapIntensity=1.5;let i=document.createElement("canvas");i.width=i.height=256;let j=i.getContext("2d");j.fillStyle="#0b1020",j.fillRect(0,0,256,256);for(let a=0;a<8;a++)for(let b=0;b<8;b++)j.fillStyle=`hsl(${222+(7*a+3*b)%5} 52% ${13+(5*a+11*b)%4}%)`,j.fillRect(32*a+1.5,32*b+1.5,29,29),j.fillStyle="rgb(160 175 200 / .28)",j.fillRect(32*a+10,32*b+1,1,30),j.fillRect(32*a+21,32*b+1,1,30);f.map=new b.Nk(i),f.map.colorSpace=b.nj,f.map.anisotropy=8;let k=(c,d,e,f=a)=>{let g=new b.kE(c,d);return g.position.set(...e),g.castShadow=!0,f.add(g),g};k(new b.kG(1.1,1.7,1.1),d,[0,0,0]),k(new b.kG(1.14,.12,1.14),g,[0,.82,0]),k(new b.kG(1.14,.12,1.14),g,[0,-.82,0]);let l=k(new b.Gu(.5,24,10,0,6.3,0,1),g,[0,1.05,.1]);for(let c of(l.rotation.x=Math.PI,l.material.side=b.Vs,k(new b.o1(.22,.28,.5,20),e("#0c0e12",.3,.3),[0,-1.05,0]),[-1,1])){let d=new b.C9;d.position.set(.58*c,0,0),a.add(d),h.push(d);for(let a=0;a<3;a++){for(let a of(k(new b.kG(1.2,1.5,.05),f,[.62*c,0,0],d),[-.76,.76]))k(new b.kG(1.22,.035,.07),g,[.62*c,a,0],d);if(a<2){let a=new b.C9;a.position.set(1.25*c,0,0),d.add(a),h.push(a),d=a}}}return{g:a,panels:h}}();for(let b of(u.scale.setScalar("falcon9"===a?1.9:1),u.position.y="pslv"===a?39.1:60.6,f(v,0),t))s.add(b);let w="pslv"===a?[0,1,2,3,4,5].map(a=>r(`b${a}`)):[];w.length&&s.add(...w);let x=[r("fl"),r("fr")];return s.add(...x,u),{root:s,stages:t,boost:w,fairing:x,sat:u,panels:v}},"M",0,i,"O",0,e,"P",0,d,"Q",0,f,"k",0,g])},89773,7985,56020,a=>{let b,c;var d=a.i(90072),e=d;let f=new e.VQ,g=new e.cE;class h extends e.Kx{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry",this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute("position",new e.ki([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute("uv",new e.ki([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(a){let b=this.attributes.instanceStart,c=this.attributes.instanceEnd;return void 0!==b&&(b.applyMatrix4(a),c.applyMatrix4(a),b.needsUpdate=!0),null!==this.boundingBox&&this.computeBoundingBox(),null!==this.boundingSphere&&this.computeBoundingSphere(),this}setPositions(a){let b;a instanceof Float32Array?b=a:Array.isArray(a)&&(b=new Float32Array(a));let c=new e.hC(b,6,1);return this.setAttribute("instanceStart",new e.Zq(c,3,0)),this.setAttribute("instanceEnd",new e.Zq(c,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(a,b=3){let c;a instanceof Float32Array?c=a:Array.isArray(a)&&(c=new Float32Array(a));let d=new e.hC(c,2*b,1);return this.setAttribute("instanceColorStart",new e.Zq(d,b,0)),this.setAttribute("instanceColorEnd",new e.Zq(d,b,b)),this}fromWireframeGeometry(a){return this.setPositions(a.attributes.position.array),this}fromEdgesGeometry(a){return this.setPositions(a.attributes.position.array),this}fromMesh(a){return this.fromWireframeGeometry(new e.nw(a.geometry)),this}fromLineSegments(a){let b=a.geometry;return this.setPositions(b.attributes.position.array),this}computeBoundingBox(){null===this.boundingBox&&(this.boundingBox=new e.VQ);let a=this.attributes.instanceStart,b=this.attributes.instanceEnd;void 0!==a&&void 0!==b&&(this.boundingBox.setFromBufferAttribute(a),f.setFromBufferAttribute(b),this.boundingBox.union(f))}computeBoundingSphere(){null===this.boundingSphere&&(this.boundingSphere=new e.L0),null===this.boundingBox&&this.computeBoundingBox();let a=this.attributes.instanceStart,b=this.attributes.instanceEnd;if(void 0!==a&&void 0!==b){let c=this.boundingSphere.center;this.boundingBox.getCenter(c);let d=0;for(let e=0,f=a.count;e<f;e++)g.fromBufferAttribute(a,e),d=Math.max(d,c.distanceToSquared(g)),g.fromBufferAttribute(b,e),d=Math.max(d,c.distanceToSquared(g));this.boundingSphere.radius=Math.sqrt(d),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(a){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(a)}}var i=d,j=a.i(8560),k=a.i(31497);class l extends i.Zg{constructor(a){super({type:"LineMaterial",uniforms:i.SP.clone(i.SP.merge([j.O.common,j.O.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new i.wq(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
				#include <common>
				#include <fog_pars_vertex>
				#include <logdepthbuf_pars_vertex>
				#include <clipping_planes_pars_vertex>

				uniform float linewidth;
				uniform vec2 resolution;

				attribute vec3 instanceStart;
				attribute vec3 instanceEnd;

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
						attribute vec4 instanceColorStart;
						attribute vec4 instanceColorEnd;
					#else
						varying vec3 vLineColor;
						attribute vec3 instanceColorStart;
						attribute vec3 instanceColorEnd;
					#endif
				#endif

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#ifdef USE_DASH

					uniform float dashScale;
					attribute float instanceDistanceStart;
					attribute float instanceDistanceEnd;
					varying float vLineDistance;

				#endif

				void trimSegment( const in vec4 start, inout vec4 end ) {

					// trim end segment so it terminates between the camera plane and the near plane

					// conservative estimate of the near plane
					float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
					float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
					float nearEstimate = - 0.5 * b / a;

					float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

					end.xyz = mix( start.xyz, end.xyz, alpha );

				}

				void main() {

					#ifdef USE_COLOR

						vLineColor = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

					#endif

					#ifdef USE_DASH

						vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
						vUv = uv;

					#endif

					float aspect = resolution.x / resolution.y;

					// camera space
					vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
					vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

					#ifdef WORLD_UNITS

						worldStart = start.xyz;
						worldEnd = end.xyz;

					#else

						vUv = uv;

					#endif

					// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
					// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
					// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
					// perhaps there is a more elegant solution -- WestLangley

					bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

					if ( perspective ) {

						if ( start.z < 0.0 && end.z >= 0.0 ) {

							trimSegment( start, end );

						} else if ( end.z < 0.0 && start.z >= 0.0 ) {

							trimSegment( end, start );

						}

					}

					// clip space
					vec4 clipStart = projectionMatrix * start;
					vec4 clipEnd = projectionMatrix * end;

					// ndc space
					vec3 ndcStart = clipStart.xyz / clipStart.w;
					vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

					// direction
					vec2 dir = ndcEnd.xy - ndcStart.xy;

					// account for clip-space aspect ratio
					dir.x *= aspect;
					dir = normalize( dir );

					#ifdef WORLD_UNITS

						// get the offset direction as perpendicular to the view vector
						vec3 worldDir = normalize( end.xyz - start.xyz );
						vec3 offset;
						if ( position.y < 0.5 ) {

							offset = normalize( cross( start.xyz, worldDir ) );

						} else {

							offset = normalize( cross( end.xyz, worldDir ) );

						}

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );

						// don't extend the line if we're rendering dashes because we
						// won't be rendering the endcaps
						#ifndef USE_DASH

							// extend the line bounds to encompass  endcaps
							start.xyz += - worldDir * linewidth * 0.5;
							end.xyz += worldDir * linewidth * 0.5;

							// shift the position of the quad so it hugs the forward edge of the line
							offset.xy -= dir * forwardOffset;
							offset.z += 0.5;

						#endif

						// endcaps
						if ( position.y > 1.0 || position.y < 0.0 ) {

							offset.xy += dir * 2.0 * forwardOffset;

						}

						// adjust for linewidth
						offset *= linewidth * 0.5;

						// set the world position
						worldPos = ( position.y < 0.5 ) ? start : end;
						worldPos.xyz += offset;

						// project the worldpos
						vec4 clip = projectionMatrix * worldPos;

						// shift the depth of the projected points so the line
						// segments overlap neatly
						vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
						clip.z = clipPose.z * clip.w;

					#else

						vec2 offset = vec2( dir.y, - dir.x );
						// undo aspect ratio adjustment
						dir.x /= aspect;
						offset.x /= aspect;

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						// endcaps
						if ( position.y < 0.0 ) {

							offset += - dir;

						} else if ( position.y > 1.0 ) {

							offset += dir;

						}

						// adjust for linewidth
						offset *= linewidth;

						// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
						offset /= resolution.y;

						// select end
						vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

						// back to clip space
						offset *= clip.w;

						clip.xy += offset;

					#endif

					gl_Position = clip;

					vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

					#include <logdepthbuf_vertex>
					#include <clipping_planes_vertex>
					#include <fog_vertex>

				}
			`,fragmentShader:`
				uniform vec3 diffuse;
				uniform float opacity;
				uniform float linewidth;

				#ifdef USE_DASH

					uniform float dashOffset;
					uniform float dashSize;
					uniform float gapSize;

				#endif

				varying float vLineDistance;

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#include <common>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <clipping_planes_pars_fragment>

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
					#else
						varying vec3 vLineColor;
					#endif
				#endif

				vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

					float mua;
					float mub;

					vec3 p13 = p1 - p3;
					vec3 p43 = p4 - p3;

					vec3 p21 = p2 - p1;

					float d1343 = dot( p13, p43 );
					float d4321 = dot( p43, p21 );
					float d1321 = dot( p13, p21 );
					float d4343 = dot( p43, p43 );
					float d2121 = dot( p21, p21 );

					float denom = d2121 * d4343 - d4321 * d4321;

					float numer = d1343 * d4321 - d1321 * d4343;

					mua = numer / denom;
					mua = clamp( mua, 0.0, 1.0 );
					mub = ( d1343 + d4321 * ( mua ) ) / d4343;
					mub = clamp( mub, 0.0, 1.0 );

					return vec2( mua, mub );

				}

				void main() {

					#include <clipping_planes_fragment>

					#ifdef USE_DASH

						if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

						if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

					#endif

					float alpha = opacity;

					#ifdef WORLD_UNITS

						// Find the closest points on the view ray and the line segment
						vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
						vec3 lineDir = worldEnd - worldStart;
						vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

						vec3 p1 = worldStart + lineDir * params.x;
						vec3 p2 = rayEnd * params.y;
						vec3 delta = p1 - p2;
						float len = length( delta );
						float norm = len / linewidth;

						#ifndef USE_DASH

							#ifdef USE_ALPHA_TO_COVERAGE

								float dnorm = fwidth( norm );
								alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

							#else

								if ( norm > 0.5 ) {

									discard;

								}

							#endif

						#endif

					#else

						#ifdef USE_ALPHA_TO_COVERAGE

							// artifacts appear on some hardware if a derivative is taken within a conditional
							float a = vUv.x;
							float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
							float len2 = a * a + b * b;
							float dlen = fwidth( len2 );

							if ( abs( vUv.y ) > 1.0 ) {

								alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

							}

						#else

							if ( abs( vUv.y ) > 1.0 ) {

								float a = vUv.x;
								float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
								float len2 = a * a + b * b;

								if ( len2 > 1.0 ) discard;

							}

						#endif

					#endif

					vec4 diffuseColor = vec4( diffuse, alpha );
					#ifdef USE_COLOR
						#ifdef USE_LINE_COLOR_ALPHA
							diffuseColor *= vLineColor;
						#else
							diffuseColor.rgb *= vLineColor;
						#endif
					#endif

					#include <logdepthbuf_fragment>

					gl_FragColor = diffuseColor;

					#include <tonemapping_fragment>
					#include <${k.f>=154?"colorspace_fragment":"encodings_fragment"}>
					#include <fog_fragment>
					#include <premultiplied_alpha_fragment>

				}
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA="1":delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(a){this.uniforms.diffuse.value=a}},worldUnits:{enumerable:!0,get:function(){return"WORLD_UNITS"in this.defines},set:function(a){!0===a?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(a){this.uniforms.linewidth.value=a}},dashed:{enumerable:!0,get:function(){return"USE_DASH"in this.defines},set(a){!!a!="USE_DASH"in this.defines&&(this.needsUpdate=!0),!0===a?this.defines.USE_DASH="":delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(a){this.uniforms.dashScale.value=a}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(a){this.uniforms.dashSize.value=a}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(a){this.uniforms.dashOffset.value=a}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(a){this.uniforms.gapSize.value=a}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(a){this.uniforms.opacity.value=a}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(a){this.uniforms.resolution.value.copy(a)}},alphaToCoverage:{enumerable:!0,get:function(){return"USE_ALPHA_TO_COVERAGE"in this.defines},set:function(a){!!a!="USE_ALPHA_TO_COVERAGE"in this.defines&&(this.needsUpdate=!0),!0===a?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(a)}}a.s(["f",0,l],7985);let m=k.f>=125?"uv1":"uv2",n=new d.$i,o=new d.cE,p=new d.cE,q=new d.$i,r=new d.$i,s=new d.$i,t=new d.cE,u=new d.nd,v=new d._i,w=new d.cE,x=new d.VQ,y=new d.L0,z=new d.$i;function A(a,b,d){return z.set(0,0,-b,1).applyMatrix4(a.projectionMatrix),z.multiplyScalar(1/z.w),z.x=c/d.width,z.y=c/d.height,z.applyMatrix4(a.projectionMatrixInverse),z.multiplyScalar(1/z.w),Math.abs(Math.max(z.x,z.y))}class B extends d.kE{constructor(a=new h,b=new l({color:0xffffff*Math.random()})){super(a,b),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let a=this.geometry,b=a.attributes.instanceStart,c=a.attributes.instanceEnd,e=new Float32Array(2*b.count);for(let a=0,d=0,f=b.count;a<f;a++,d+=2)o.fromBufferAttribute(b,a),p.fromBufferAttribute(c,a),e[d]=0===d?0:e[d-1],e[d+1]=e[d]+o.distanceTo(p);let f=new d.hC(e,2,1);return a.setAttribute("instanceDistanceStart",new d.Zq(f,1,0)),a.setAttribute("instanceDistanceEnd",new d.Zq(f,1,1)),this}raycast(a,e){let f,g,h=this.material.worldUnits,i=a.camera;null!==i||h||console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');let j=void 0!==a.params.Line2&&a.params.Line2.threshold||0;b=a.ray;let k=this.matrixWorld,l=this.geometry,n=this.material;if(c=n.linewidth+j,null===l.boundingSphere&&l.computeBoundingSphere(),y.copy(l.boundingSphere).applyMatrix4(k),h)f=.5*c;else{let a=Math.max(i.near,y.distanceToPoint(b.origin));f=A(i,a,n.resolution)}if(y.radius+=f,!1!==b.intersectsSphere(y)){if(null===l.boundingBox&&l.computeBoundingBox(),x.copy(l.boundingBox).applyMatrix4(k),h)g=.5*c;else{let a=Math.max(i.near,x.distanceToPoint(b.origin));g=A(i,a,n.resolution)}x.expandByScalar(g),!1!==b.intersectsBox(x)&&(h?function(a,e){let f=a.matrixWorld,g=a.geometry,h=g.attributes.instanceStart,i=g.attributes.instanceEnd,j=Math.min(g.instanceCount,h.count);for(let g=0;g<j;g++){v.start.fromBufferAttribute(h,g),v.end.fromBufferAttribute(i,g),v.applyMatrix4(f);let j=new d.cE,k=new d.cE;b.distanceSqToSegment(v.start,v.end,k,j),k.distanceTo(j)<.5*c&&e.push({point:k,pointOnLine:j,distance:b.origin.distanceTo(k),object:a,face:null,faceIndex:g,uv:null,[m]:null})}}(this,e):function(a,e,f){let g=e.projectionMatrix,h=a.material.resolution,i=a.matrixWorld,j=a.geometry,k=j.attributes.instanceStart,l=j.attributes.instanceEnd,n=Math.min(j.instanceCount,k.count),o=-e.near;b.at(1,s),s.w=1,s.applyMatrix4(e.matrixWorldInverse),s.applyMatrix4(g),s.multiplyScalar(1/s.w),s.x*=h.x/2,s.y*=h.y/2,s.z=0,t.copy(s),u.multiplyMatrices(e.matrixWorldInverse,i);for(let e=0;e<n;e++){if(q.fromBufferAttribute(k,e),r.fromBufferAttribute(l,e),q.w=1,r.w=1,q.applyMatrix4(u),r.applyMatrix4(u),q.z>o&&r.z>o)continue;if(q.z>o){let a=q.z-r.z,b=(q.z-o)/a;q.lerp(r,b)}else if(r.z>o){let a=r.z-q.z,b=(r.z-o)/a;r.lerp(q,b)}q.applyMatrix4(g),r.applyMatrix4(g),q.multiplyScalar(1/q.w),r.multiplyScalar(1/r.w),q.x*=h.x/2,q.y*=h.y/2,r.x*=h.x/2,r.y*=h.y/2,v.start.copy(q),v.start.z=0,v.end.copy(r),v.end.z=0;let j=v.closestPointToPointParameter(t,!0);v.at(j,w);let n=d.rB.lerp(q.z,r.z,j),p=n>=-1&&n<=1,s=t.distanceTo(w)<.5*c;if(p&&s){v.start.fromBufferAttribute(k,e),v.end.fromBufferAttribute(l,e),v.start.applyMatrix4(i),v.end.applyMatrix4(i);let c=new d.cE,g=new d.cE;b.distanceSqToSegment(v.start,v.end,g,c),f.push({point:g,pointOnLine:c,distance:b.origin.distanceTo(g),object:a,face:null,faceIndex:e,uv:null,[m]:null})}}}(this,i,e))}}onBeforeRender(a){let b=this.material.uniforms;b&&b.resolution&&(a.getViewport(n),this.material.uniforms.resolution.value.set(n.z,n.w))}}class C extends h{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(a){let b=a.length-3,c=new Float32Array(2*b);for(let d=0;d<b;d+=3)c[2*d]=a[d],c[2*d+1]=a[d+1],c[2*d+2]=a[d+2],c[2*d+3]=a[d+3],c[2*d+4]=a[d+4],c[2*d+5]=a[d+5];return super.setPositions(c),this}setColors(a,b=3){let c=a.length-b,d=new Float32Array(2*c);if(3===b)for(let e=0;e<c;e+=b)d[2*e]=a[e],d[2*e+1]=a[e+1],d[2*e+2]=a[e+2],d[2*e+3]=a[e+3],d[2*e+4]=a[e+4],d[2*e+5]=a[e+5];else for(let e=0;e<c;e+=b)d[2*e]=a[e],d[2*e+1]=a[e+1],d[2*e+2]=a[e+2],d[2*e+3]=a[e+3],d[2*e+4]=a[e+4],d[2*e+5]=a[e+5],d[2*e+6]=a[e+6],d[2*e+7]=a[e+7];return super.setColors(d,b),this}fromLine(a){let b=a.geometry;return this.setPositions(b.attributes.position.array),this}}a.s(["f",0,C],56020),a.s(["f",0,class extends B{constructor(a=new C,b=new l({color:0xffffff*Math.random()})){super(a,b),this.isLine2=!0,this.type="Line2"}}],89773)},52260,a=>{var b=a.i(90072);function c(a){let c,d,e,f=-1,g=0;for(let h=0;h<a.length;++h){let i=a[h];if(void 0===c&&(c=i.array.constructor),c!==i.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(void 0===d&&(d=i.itemSize),d!==i.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(void 0===e&&(e=i.normalized),e!==i.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let j=i.isInterleavedBufferAttribute?b.h5:i.gpuType;if(-1===f&&(f=j),f!==j)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;g+=i.count*d}let h=new c(g),i=new b.f5(h,d,e),j=0;for(let b=0;b<a.length;++b){let c=a[b];if(c.isInterleavedBufferAttribute){let a=j/d;for(let b=0,e=c.count;b<e;b++)for(let e=0;e<d;e++){let d=c.getComponent(b,e);i.setComponent(b+a,e,d)}}else h.set(c.array,j);j+=c.count*d}return void 0!==f&&(i.gpuType=f),i}new Float64Array(1).buffer,a.s(["f",0,function(a,d=!1){let e=null!==a[0].index,f=new Set(Object.keys(a[0].attributes)),g=new Set(Object.keys(a[0].morphAttributes)),h={},i={},j=a[0].morphTargetsRelative,k=new b.ld;k.morphTargetsRelative=j;let l=0;for(let b=0;b<a.length;++b){let c=a[b],m=0,n=0;if(e!==(null!==c.index))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let a in c.attributes){if(!f.has(a))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+'. All geometries must have compatible attributes; make sure "'+a+'" attribute exists among all geometries, or in none of them.'),null;void 0===h[a]&&(h[a]=[]),h[a].push(c.attributes[a]),m++}if(m!==f.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". Make sure all geometries have the same number of attributes."),null;if(j!==c.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in c.morphAttributes){if(!g.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+".  .morphAttributes must be consistent throughout all geometries."),null;if(c.morphAttributes[d].length!==a[0].morphAttributes[d].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+'. All geometries must have the same number of morph targets for the "'+d+'" morph attribute.'),null;void 0===i[d]&&(i[d]=[]),i[d].push(c.morphAttributes[d]),n++}if(n!==g.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". Make sure all geometries have the same number of morph attributes."),null;if(d){let a;if(e)a=c.index.count;else{if(void 0===c.attributes.position)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". The geometry must have either an index or a position attribute"),null;a=c.attributes.position.count}k.addGroup(l,a,b),l+=a}}if(e){let b=0,c=[];for(let d=0;d<a.length;++d){let e=a[d].index;for(let a=0;a<e.count;++a)c.push(e.getX(a)+b);b+=a[d].attributes.position.count}k.setIndex(c)}for(let a in h){let b=c(h[a]);if(!b)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+a+" attribute."),null;k.setAttribute(a,b)}for(let a in i){let b=i[a][0].length;if(0!==b){k.morphAttributes=k.morphAttributes||{},k.morphAttributes[a]=[];for(let d=0;d<b;++d){let b=[];for(let c=0;c<i[a].length;++c)b.push(i[a][c][d]);let e=c(b);if(!e)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+a+" morphAttribute."),null;k.morphAttributes[a].push(e)}}}return k}])}]);})()