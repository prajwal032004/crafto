import {THREE as T} from "/lib/three-kit.js";

// Release successive strands from different points along the lip. Positions follow
// ballistic arcs, with a second drop where the smaller stream meets the ledge.
export function waterfall(scene,small,time,normal){
 const falls=new T.Group();scene.add(falls);
 let seed=38;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const geometry=new T.BufferGeometry(),vertices=[],uv=[],speed=[],indices=[];
 const splashes=[];
 function cascade(x,y,z,base,width,velocity,streams){
   const duration=Math.sqrt((y-base)/4.905);
   for(let i=0;i<streams;i++){
     const offset=(i+.5)/streams-.5,spread=width*offset;
     const radius=width/streams*(2.35+random()*2.98),v=velocity*(.84+random()*.25);
     const cx=x+random()*.28,cy=y+random()*.13,cz=z+spread;
     const phase=random()*25,n=vertices.length/3;
     for(let j=0;j<=40;j++){
       const k=j/40,t=k*duration;
       const a=cx-t*v,b=cy-4.905*t*t;
       const c=cz+spread*k*k*.32+.034*Math.sin(k*12+phase);
       for(let q=0;q<3;q++){
         vertices.push(a+(q===1?-.055:.015),b,c+(q-1)*radius*(1-.38*k+.75*k*k));
         uv.push(q*.5,k);speed.push(phase,duration);
         if(j&&q){
           const m=n+j*3+q;indices.push(m-4,m-3,m,m-4,m,m-1);
         }
       }
     }
     splashes.push([cx-v*duration,base+.12,cz+spread*.32]);
   }
 }
 cascade(21.86,2.95,32.65,-3.5,1.47,2.02,29);
 cascade(21.92,2.72,31.13,.26,.83,2.26,17);
 cascade(20.52,.33,31.08,-3.26,1.06,1.44,20);
 cascade(21.73,2.86,33.58,-3.71,.34,2.28,8);
 geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute("timing",new T.Float32BufferAttribute(speed,2));geometry.setIndex(indices);
 const water=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:time,noiseTex:{value:normal},day:{value:1}},
   vertexShader:`uniform float clock;attribute vec2 timing;varying vec3 stream;
   void main(){
     float k=uv.y;float stepTime=k*timing.y-clock;
     vec3 p=position;
     p.x+=k*(.068*sin(14.*stepTime+timing.x)+.039*cos(22.*stepTime+timing.x));
     p.z+=k*.093*sin(10.*stepTime+timing.x);
     stream=vec3(uv.x,k,stepTime+timing.x);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`uniform sampler2D noiseTex;uniform float day; varying vec3 stream;
   void main(){
     float u=stream.x,k=stream.y;
     vec2 flow=vec2(.21*u,stream.z*.69);
     float f=texture2D(noiseTex,flow).r*.7+texture2D(noiseTex,flow*vec2(2.4,1.7)).g*.3;
     float edge=sin(3.1415926*u);f=.5+(f-.5)*2.2;
     float a=smoothstep(.32,.69,f+edge*.08-k*.075)*edge*edge;
     vec3 c=mix(vec3(.05,.09,.085),vec3(1.29,1.35,1.38),smoothstep(.25,.83,f+.24*k));
     gl_FragColor=vec4(c*day,a*.43);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(geometry,water);falls.add(mesh);
 function spray(count,mist){
   const g=new T.BufferGeometry(),data=[];
   for(let i=0;i<count;i++){
     const [x,y,z]=splashes[i%splashes.length];
     data.push(x,y,z,random(),random(),random());
   }
   const a=new T.InterleavedBuffer(new Float32Array(data),6);
   g.setAttribute("position",new T.InterleavedBufferAttribute(a,3,0));
   g.setAttribute("randoms",new T.InterleavedBufferAttribute(a,3,3));
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:water.uniforms,
     vertexShader:`uniform float clock;attribute vec3 randoms;varying float fade;
       void main(){
         float age=fract(clock*${mist?".31":"1.08"}+randoms.x);
         vec3 p=position;
         p.x-=age*(.35+randoms.y*1.6);
         p.z+=age*(randoms.z-.5)*2.6;
         p.y+=${mist?"age*(.7+randoms.z)":"age*(1.4+randoms.y*3.5)-4.9*age*age"};
         fade=sin(age*3.14159)*${mist?".057":".48"};
         vec4 v=modelViewMatrix*vec4(p,1.);
         gl_PointSize=clamp((.6+randoms.x)*${mist?"550.":"13."}/max(1.,-v.z),1.,190.);
         gl_Position=projectionMatrix*v;
       }`,
     fragmentShader:`varying float fade;uniform float day;void main(){
       float a=1.-smoothstep(.02,.5,length(gl_PointCoord-.5));
       gl_FragColor=vec4(vec3(.93,.98,1.)*sqrt(day),a*a*fade);
     }`
   });
   falls.add(new T.Points(g,m));
 }
 spray(small?650:1900,false);spray(small?90:190,true);
 return (pos,light)=>{falls.visible=Math.hypot(pos.x-20,pos.z-32)<76;water.uniforms.day.value=.09+light*1.3};
}
