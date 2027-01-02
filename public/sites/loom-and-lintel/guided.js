import {THREE as T,texture} from "/lib/three-kit.js";

// Relative inverse-depth grids are generated offline. Unproject every sample into
// the source camera's frustum, preserving the color UV on the resulting surface.
const stops=[
 ["villa",0,"Terrace"],["room",1,"Living room"],["fire",1,"Hearth"],["kitchen",3,"Kitchen"],
 ["suite",4,"Primary suite"],["pool",2,"Infinity pool"],["falls",10,"Waterfall"]
];
const base="/sites/loom-and-lintel/";
const {clamp,damp}=T.MathUtils;
async function reconstruct(name,signal){
 const [color,grid]=await Promise.all([texture(base+name+".webp"),
   fetch(base+name+".depth",{signal}).then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b))]);
 if(grid.length!==256*192)throw Error("Depth data unavailable");
 const aspect=color.image.width/color.image.height;
 const g=new T.PlaneGeometry(2*aspect,2,255,191),p=g.attributes.position;
 // Distances are relative, with a conservative near plane for disocclusion.
 for(let i=0;i<grid.length;i++){
   const z=1.8/(.12+grid[i]/255);
   p.setXYZ(i,p.getX(i)*z*.56,p.getY(i)*z*.56,-z);
 }
 g.computeBoundingSphere();
 const m=new T.MeshBasicMaterial({map:color,side:T.DoubleSide,toneMapped:false});
 const clock={value:0};
 // Local light changes are evaluated on the reconstructed surfaces, in source UVs.
 const effects={
   falls:`float lane=1.-smoothstep(.028,.109,abs(uv.x-.66-uv.y*.27));
     lane+=.48*(1.-smoothstep(.008,.047,abs(uv.x-.58-uv.y*.20)));
     float aerated=lane*smoothstep(.26,.39,uv.y)*(1.-smoothstep(.77,.86,uv.y))*smoothstep(.34,.72,col.g);
     float t=sqrt(max(.0,.86-uv.y))*33.+clock*20.;
     float strands=sin(t+sin(uv.x*160.)*4.)+sin(t*2.7+uv.x*114.+sin(uv.x*330.));
     col*=1.+aerated*strands*.165;
     col+=.07*aerated*pow(.5+.5*sin(uv.x*513.+t*4.),4.);
     col+=.028*smoothstep(.6,.9,col.r)*sin(clock*2.+uv.x*7.);`,
   fire:`float flicker=sin(clock*8.+uv.x*48.)+.55*sin(clock*14.-uv.y*21.);
     col*=1.+flicker*.13*smoothstep(.33,.54,uv.x)*smoothstep(.38,.52,uv.y)*(1.-smoothstep(.54,.65,uv.y));`,
   pool:`float glint=sin(uv.y*170.+clock*1.4+sin(uv.x*17.+clock)*2.)*sin(uv.y*291.-clock*1.8);
     col*=1.+glint*.19*(1.-smoothstep(.38,.52,uv.y))*(1.-smoothstep(.5,.74,uv.x));`,
   villa:`float glint=sin(uv.y*262.+clock*1.7+sin(uv.x*22.+clock))*cos(uv.y*410.-clock);
     col*=1.+glint*.13*(1.-smoothstep(.23,.31,uv.y))*smoothstep(.2,.46,uv.x)*(1.-smoothstep(.54,.74,uv.x));`
 };
 if(effects[name]){
   m.customProgramCacheKey=()=>name;
   m.onBeforeCompile=s=>{
     s.uniforms.clock=clock;
     s.fragmentShader="uniform float clock;\n"+s.fragmentShader.replace("#include <map_fragment>",
       "#include <map_fragment>\n{vec3 col=diffuseColor.rgb;vec2 uv=vMapUv;"+effects[name]+"diffuseColor.rgb=col;}");
   };
 }
 return {object:new T.Mesh(g,m),aspect,clock};
}
export function guided({root,state,signal}){
 const el=root.querySelector(".depth"),text=root.querySelector(".journey span");
 const active=()=>state.mode==="guided"&&!state.paused();
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
 el.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.025,50);
 let stop=0,picture,token=0,frame=0,drag,progress=.13,side=0,lift=0,heading=0,angle=0,steps=0,moving=false,last=0,stamp=0;
 const keys=new Set(),cache=new Map();
 const on=(o,type,fn)=>o.addEventListener(type,fn,{signal});
 const clear=o=>{o.material.map.dispose();o.material.dispose();o.geometry.dispose()};
 const listener=new ResizeObserver(()=>{
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3400000/Math.max(1,el.clientWidth*el.clientHeight))));
   renderer.setSize(Math.max(1,el.clientWidth),Math.max(1,el.clientHeight),false);
 });listener.observe(el);
 async function change(n){
   const id=++token;
   const name=stops[n][0]==="villa"&&innerWidth<innerHeight?"portrait":stops[n][0];
   if(!cache.has(name))cache.set(name,reconstruct(name,signal));
   const next=await cache.get(name);
   if(signal.aborted||id!==token)return;
   if(picture)scene.remove(picture.object);
   scene.add(next.object);picture=next;stop=n;text.textContent=stops[n][2];
   for(const [key,value] of cache)if(cache.size>3&&key!==name){cache.delete(key);value.then(p=>clear(p.object))}
   side=lift=heading=angle=0;progress=.12;keys.clear();drag=null;last=0;stamp=performance.now();
   camera.position.set(0,0,.032);camera.rotation.set(0,0,0);
   if(!matchMedia("(prefers-reduced-motion: reduce)").matches)el.animate([{opacity:.24},{opacity:1}],{duration:500});
   if(!frame)frame=requestAnimationFrame(draw);
 }
 const next=d=>change((stop+d+stops.length)%stops.length);
 const direction=(a,b)=>Number(keys.has(a)||keys.has(b));
 function draw(now){
   frame=0;if(signal.aborted||state.mode!=="guided")return;
   frame=requestAnimationFrame(draw);
   if(!active()||!picture||document.hidden)return;
   const dt=last?Math.min(.06,(now-last)/1000):.016;last=now;
   const ax=direction("ArrowRight","KeyD")-direction("ArrowLeft","KeyA");
   const dz=direction("ArrowUp","KeyW")-direction("ArrowDown","KeyS");
   const prev=progress;
   progress=clamp(progress+dz*dt*.47,0,1);
   side=clamp(side+ax*dt*.76,-1,1);
   if((dz>0&&prev===1||dz<0&&prev===0)&&now-stamp>900){next(dz);keys.clear()}
   moving=Boolean(ax||dz||drag);
   const aspect=el.clientWidth/Math.max(1,el.clientHeight),ratio=picture.aspect/aspect;
   const h=.56*Math.min(1,ratio);
   camera.aspect=aspect;camera.fov=2*Math.atan(h*.865)*180/Math.PI;camera.updateProjectionMatrix();
   const parallax=Math.min(1,picture.aspect);
   const target=progress*.49;
   steps+=moving?dt*7:0;
   camera.position.x=damp(camera.position.x,side*.085*parallax,6,dt);
   camera.position.y=damp(camera.position.y,lift*.044+(moving?.007*Math.sin(steps):0),7,dt);
   camera.position.z=damp(camera.position.z,target,4,dt);
   const extraX=Math.max(0,(picture.aspect-aspect)*.42);
   const extraY=Math.max(0,(1-ratio)*.43);
   camera.rotation.order="YXZ";
   camera.rotation.y=damp(camera.rotation.y,-heading*(.049+extraX)-side*.014,7,dt);
   camera.rotation.x=damp(camera.rotation.x,angle*(.043+extraY),7,dt);
   picture.clock.value=now/1000;renderer.render(scene,camera);
   const loc=stops[stop][1];
   const pos=loc===10?[17,0,32]:loc===2?[-2,1,14]:loc===1?[-4,1,0]:loc===0?[-9,1,16]:[3,2,2];
   state.sound.update(...pos,false,0,camera.rotation.y,loc===1?1:0);
 }
 on(window,"keydown",e=>{
   if(!active()||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code.startsWith("Arrow"))e.preventDefault();keys.add(e.code);
 });
 on(window,"keyup",e=>keys.delete(e.code));on(window,"blur",()=>keys.clear());
 on(el,"pointerdown",e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]});
 on(el,"pointermove",e=>{
   if(!drag)return;
   const dx=(e.clientX-drag[0])*state.sensitivity,dy=(e.clientY-drag[1])*state.sensitivity*(state.invert?-1:1);
   heading=clamp(heading-dx/220,-1,1);angle=clamp(angle+dy/220,-1,1);
   side=clamp(side-dx/440,-1,1);lift=clamp(lift+dy/480,-1,1);
   progress=clamp(progress-dy/440,0,1);drag=[e.clientX,e.clientY];
 });
 on(el,"lostpointercapture",()=>drag=null);
 on(el,"wheel",e=>{
   if(!active()||performance.now()-stamp<420)return;
   if((progress===1&&e.deltaY>0||progress===0&&e.deltaY<0)&&performance.now()-stamp>850){
     stamp=performance.now();next(Math.sign(e.deltaY));
   }else progress=clamp(progress+e.deltaY*.0016,0,1);
 });
 signal.addEventListener("abort",()=>{
   listener.disconnect();cancelAnimationFrame(frame);renderer.domElement.remove();
   cache.forEach(v=>v.then(p=>clear(p.object)).catch(()=>{}));renderer.dispose();
 });
 return {show:location=>change(Math.max(0,stops.findIndex(s=>s[1]===location))),location:()=>stops[stop][1],next};
}
