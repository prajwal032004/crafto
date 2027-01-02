import {THREE as T,stage} from "/lib/three-kit.js";
import {marine,onDeck} from "./marine.js";
import {angling as setupFishing} from "./angling.js";
import {house} from "./house.js";
import {grounds,ground,pool} from "./grounds.js";

const {abs,sin,cos,hypot,PI}=Math,{clamp,damp}=T.MathUtils;
const spots=[
 [-10.1,0,19.8,-.68,.065],[-1.15,0,5.6,.79,-.19],[-2,-1.35,14,PI,-.08],
 [1,0,1,-.76,-.19],[1,4,5.9,-.24,-.18],[9,4,2.7,-2.78,-.2],
 [6.1,4,5.95,-.13,-.2],[0,8,6,-.2,-.25],[9,-.14,21.25,PI+.54,-.34],[6,-17.2,62,PI,-.08],[13.6,ground(13.6,33),33,-1.42,.25]
];
// Camera positions and sight lines share the walkable scene's metre coordinates.
const shots=[
 [[-26,17,38],[-15,8,29],[-10,3,20],[-4,2,12],[0,1.7,8],[0,1.65,5],[-1.3,1.55,3],[-2.6,1.36,.1]],
 [[0,2,2],[1,3,1],[0,3,4],[0,3,6],[0,2,3],[-4,1.4,1],[-5,1,1],[-5,1,-2]]
];
const curves=shots.map(points=>new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))));
export async function build({root,state,signal,tell,progress,initial}){
 const $=s=>root.querySelector(s),el=$("#alta"),use=$(".use"),title=$(".hud strong");
 const S=stage($(".world"),{signal,fov:68,exposure:1.12});
 if(!S)throw Error("WebGL unavailable");
 const {camera,scene,canvas}=S;
 S.renderer.shadowMap.autoUpdate=false;
 S.renderer.shadowMap.needsUpdate=true;
 S.least=.51;
 // Software WebGL can take longer than the adaptive renderer's timing window.
 const gl=S.renderer.getContext(),info=gl.getExtension("WEBGL_debug_renderer_info");
 const software=info&&/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
 if(software)S.small=true;
 progress("Finishing stone and timber",25);
 const building=house(scene,state);
 const [home,nature]=await Promise.all([building,grounds(S,building,state,signal,progress,initial)]);
 progress("Setting the light",90);
 if(software)scene.traverse(o=>{
   for(const m of [].concat(o.material||[])){
     for(const t of [m.map,m.normalMap,m.aoMap,m.displacementMap])if(t)t.anisotropy=1;
   }
 });
 if(signal.aborted)return;
 const p=new T.Vector3(),v=new T.Vector3(),keys=new Set();
 let yaw=0,pitch=0,aim=0,tilt=0,eye=1.63,bob=0,step=0,wet=false,swimming=false,nearest,seated=false;
 let tour=0,playing=true,hold=0,moveX=0,moveY=0,drag=null;
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal});
 let drone=false,chase=false,follow=0,tracking=false;
 const helm=nature.helm,gear=marine(scene,helm,home.wood,home.deckMap),angling=setupFishing(scene,camera,state,tell);
 const deck=new T.Vector3(),local=new T.Vector3();
 let driving=false,aboard=false,lakeSwim=false,airborne=false,floating=false,action=null;
 const touch=matchMedia("(pointer: coarse)").matches;
 const bar=document.createElement("div");bar.className="marine-tools";$(".opening").append(bar);
 function tool(text,fn){
   const b=document.createElement("button");bar.append(b);b.textContent=text;
   on(b,"click",()=>{fn();b.blur()});return b;
 }
 const castButton=tool("Fish",cast),aft=tool("Aft deck",()=>place(0,20,PI)),bridge=tool("Bridge",()=>place(0,-16.15,0));
 const view=tool("Chase view",toggleCamera);
 function toggleCamera(){
   if(!driving)return;
   chase=!chase;view.textContent=chase?"Helm view":"Chase view";
   follow=helm.heading;yaw=aim=0;pitch=tilt=chase?-.27:-.185;
 }
 const railRide=tool("Board yacht",()=>jumpTo(11));
 const replay=tool("Replay crossing",()=>nature.rail.restart(48));
 const trainCam=tool("Follow train",()=>{
   tracking=!tracking;
   if(tracking) nature.rail.restart(34);
   trainCam.textContent=tracking?"Free camera":"Follow train";
 });
 const saloon=tool("Saloon",()=>place(1.02,16.8,0));
 const dive=tool("Jump in",leap),shore=tool("Beach",()=>jumpTo(9));
 function resetTools(){for(const b of bar.children)b.hidden=true}
 resetTools();
 function controls(){
   el.classList.toggle("riding",driving);
   el.classList.toggle("on-deck",aboard);
   el.classList.toggle("fishing",angling.active);
   keys.clear();moveX=moveY=0;nearest=null;action=null;
 }
 function riding(){
   if(helm.active)helm.release();
   tracking=drone=chase=false;trainCam.textContent="Follow train";helm.active=driving=aboard=lakeSwim=airborne=floating=swimming=false;
   angling.end();controls();resetTools();
 }
 function place(x,z,a){
   angling.end();aboard=true;driving=lakeSwim=airborne=swimming=false;
   deck.set(x,6.5,z);yaw=aim=a;pitch=tilt=-.16;helm.speed=helm.turn=0;v.setScalar(0);controls();
 }
 function board(){
   helm.board();place(0,-16.65,0);
   tell("Use the wheel to drive · Walk aft to fish or swim",3800);
 }
 function takeWheel(){
   driving=!driving;chase=false;view.textContent="Chase view";helm.speed=helm.turn=0;
   deck.set(0,6.5,driving?-16.56:-16.02);yaw=aim=0;pitch=tilt=driving?-.185:-.18;controls();
   if(driving)tell(touch?"Use the pad to steer and accelerate":"WASD or arrows to steer · E to leave the wheel",3000);
 }
 function leap(){
   if(!aboard||driving||deck.z<18.6||angling.active)return;
   const side=deck.x<0?-1:1;
   deck.x=side*5.1;deck.y=7.55;helm.hull.localToWorld(p.copy(deck));
   yaw=aim=helm.heading-PI/2-side*PI/2;pitch=tilt=-.35;
   v.set(-sin(yaw)*3.1,3,-cos(yaw)*3.1);
   airborne=true;aboard=false;controls();state.sound.play("swim");
 }
 function cast(){
   if(angling.active){angling.end();controls();return}
   if(castButton.hidden)return;
   if(aboard){
     const side=deck.x<0?-1:1;
     deck.set(side*4.7,6.5,Math.max(19,deck.z));yaw=aim=-side*PI/2;
     deckView(0);
   }else{
     yaw=aim=PI;camera.rotation.set(-.2,PI,0,"YXZ");
   }
   pitch=tilt=-.2;angling.cast();controls();tell("Wait for the bite, then hook and reel in short pulls",2350);
 }
 function deckView(t){
   const h=deck.z>22&&abs(deck.x)<3.3?clamp((deck.z-22)*.18,0,.8):0;
   deck.y=6.5+h;
   camera.position.copy(deck);camera.position.y+=driving?1.61:1.66+.024*sin(bob);
   helm.hull.localToWorld(camera.position);
   camera.rotation.set(pitch,yaw,0,"YXZ");camera.quaternion.premultiply(helm.hull.getWorldQuaternion(orientation));
 }
 const orientation=new T.Quaternion();
 function prompt(label,fn){
   action=fn;use.hidden=!label;
   if(label)use.textContent=(touch?"":"E · ")+label;
 }
 function voyage(t,dt,dx,dz,up,low){
   if(drone){
     if(tracking&&nature.rail.passed){tracking=false;trainCam.textContent="Follow train"}
     if(tracking){
       nature.rail.alongside(camera,S.wide>=.85);title.textContent="Steam railway";return true;
     }
     const step=dt*13;
     p.x=clamp(p.x+step*(dx*cos(yaw)+dz*sin(yaw)),30,69);
     p.z=clamp(p.z+step*(dz*cos(yaw)-dx*sin(yaw)),70,150);
     p.y=clamp(p.y+(up-low)*step,8,32);
     camera.position.copy(p);camera.rotation.set(pitch,yaw,0,"YXZ");
     title.textContent="Viaduct";prompt("",null);return true;
   }
   view.hidden=!driving;
   const stern=aboard&&!driving&&deck.z>18.6;
   const beach=!aboard&&!lakeSwim&&!airborne&&p.z>57&&p.z<67;
   aft.hidden=!aboard||stern||angling.active;
   bridge.hidden=!aboard||driving||deck.z< -15||angling.active;
   saloon.hidden=!aboard||driving||angling.active||deck.z>8&&deck.z<18.6;
   dive.hidden=!stern||angling.active;
   shore.hidden=(!aboard&&!lakeSwim)||angling.active;
   castButton.hidden=!(stern||beach);castButton.textContent=angling.active?"Stop fishing":touch?"Fish":"F · Fish";
   action=null;
   if(angling.active){
     if(aboard)deckView(t);else camera.rotation.set(pitch,yaw,0,"YXZ");
     const label=angling.update(t,dt);
     prompt(label,()=>{angling.strike();if(!angling.active)controls()});
     title.textContent="Fishing";
     if(!angling.active)controls();
     return true;
   }
   if(aboard){
     if(driving){
       helm.drive(dx,-dz,dt);aim=clamp(aim,-1.4,1.4);tilt=clamp(tilt,-1,.55);
       if(chase){
         follow+=Math.atan2(sin(helm.heading-follow),cos(helm.heading-follow))*(1-Math.exp(-dt*4));
         const a=follow-PI/2+yaw;
         tilt=clamp(tilt,-.62,-.16);
         const d=Math.min((S.wide<.82?46:39)*cos(pitch),(helm.z-63)/Math.max(.01,-cos(a)),(71-helm.x)/Math.max(.01,sin(a)));
         camera.position.set(helm.x+d*sin(a),Math.max(-13.6-d*Math.tan(pitch),ground(helm.x+d*sin(a),helm.z+d*cos(a))+2),helm.z+d*cos(a));
         camera.rotation.set(pitch,a,0,"YXZ");
       }
       title.textContent=helm.edge?"Turn back":Math.round(abs(helm.speed)*1.944)+" kn";
       prompt("Leave wheel",takeWheel);
     }else{
       const scale=(keys.has("ShiftLeft")?6.4:3.9)*dt/Math.max(1,hypot(dx,dz));
       const x=deck.x+(dx*cos(yaw)+dz*sin(yaw))*scale,z=deck.z+(dz*cos(yaw)-dx*sin(yaw))*scale;
       const beforeX=deck.x,beforeZ=deck.z;
       if(onDeck(x,deck.z))deck.x=x;
       if(onDeck(deck.x,z))deck.z=z;
       const d=hypot(deck.x-beforeX,deck.z-beforeZ);bob+=d*4;step+=d;
       if(step>1.1){step=0;state.sound.play("wood")}
       title.textContent=deck.z< -8?"Bridge":stern?"Aft deck":"Saloon";
       if(hypot(deck.x,deck.z+17.5)<2.2)prompt("Take wheel",takeWheel);
       else if(stern)prompt("Jump in",leap);
       else prompt("",null);
       if(up&&stern)leap();
     }
     if(aboard){if(!driving||!chase)deckView(t);return true}
   }
   if(airborne){
     prompt("",null);v.y-=9.81*dt;p.addScaledVector(v,dt);camera.position.copy(p);camera.rotation.set(pitch,yaw,0,"YXZ");
     if(p.y< -18.3){nature.lakeSplash(p);airborne=false;lakeSwim=true;state.sound.play("splash");v.set(0,-2.3,0);tell("Swim alongside to board or head for the beach")}
     return true;
   }
   if(lakeSwim){
     const speed=(keys.has("ShiftLeft")?5.2:3.35)/Math.max(1,hypot(dx,dz));
     v.x=damp(v.x,(dx*cos(yaw)+dz*sin(yaw))*speed,5,dt);
     v.z=damp(v.z,(dz*cos(yaw)-dx*sin(yaw))*speed,5,dt);
     const x=clamp(p.x+v.x*dt,-58,58),z=clamp(p.z+v.z*dt,66.95,146);
     local.set(x,-18,z);helm.hull.worldToLocal(local);
     const near=abs(local.x)<7.9&&local.z> -36&&local.z<41;
     if(!near||abs(local.x)>7.15||local.z>40){p.x=x;p.z=z}
     v.y+=((low?-20.6:up?-17.44:-17.72)-p.y)*dt*16-v.y*6*dt;
     p.y=Math.max(p.y+v.y*dt,ground(p.x,p.z)+.33,-21.3);
     camera.position.copy(p);camera.position.y+=.047*sin(3*t);camera.rotation.set(pitch,yaw,0,"YXZ");
     step+=hypot(v.x,v.z)*dt;if(step>2.1){state.sound.play("swim");step=0}
     title.textContent="Lake Como";
     if(abs(local.x)<12&&local.z> -38&&local.z<45)prompt("Climb aboard",()=>{helm.board();place(0,21,0)});
     else prompt("",null);
     if(p.z<67.1&&abs(p.x)<47){lakeSwim=false;p.set(p.x,ground(p.x,66.7),66.7);v.setScalar(0);eye=.4;state.sound.play("swim")}
     return true;
   }
   return false;
 }
 function jumpTo(i){
   riding();
   if(i===12){
     drone=true;trainCam.hidden=railRide.hidden=replay.hidden=false;nature.rail.restart();
     p.set(42,15,90);yaw=aim=-2.05;pitch=tilt=-.345;return;
   }
   if(i===11){board();return}
   const [x,y,z,a,b]=spots[i];p.set(x,y,z);v.setScalar(0);
   yaw=aim=a;pitch=tilt=b;eye=i===2?1.5:1.63;seated=false;nearest=null;
 }
 function start(m,i){
   riding();use.hidden=true;seated=false;
   if(m==="tour"){tour=0;playing=true;hold=0;state.resetTour?.()}
   else if(i>=0)jumpTo(i);
   else{
     const {x,z}=camera.position;
     if(z>21||abs(x)>14)jumpTo(0);
     else{
       const a=new T.Euler().setFromQuaternion(camera.quaternion,"YXZ");
       p.set(x,pool(x,z)?-1.35:0,z);yaw=aim=a.y;pitch=tilt=a.x;v.setScalar(0);
     }
   }
   S.dirty=true;
 }
 function seek(progress){if(state.mode==="tour"){tour=progress;hold=1.5}}
 function interact(){
   if(action){action();return}
   if(seated){p.copy(seated);seated=false;return}
   nearest?.run(p);
 }
 state.sit=(position,x,y,z)=>{seated=position.clone();p.set(x,y,z);yaw=aim=PI;pitch=tilt=-.12};
 on(use,"click",interact);
 on(window,"keydown",e=>{
   if(state.mode==="home"||state.mode==="guided"||state.paused()||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code==="Space"&&e.target.closest?.("button")&&e.target.matches(":focus-visible"))return;
   if(e.code==="Space"||e.code.startsWith("Arrow"))e.preventDefault();
   if(e.repeat)return;
   if(state.mode==="tour"){if(e.code==="Space")playing=!playing;return}
   if(e.code==="Space"&&aboard){leap();return}
   if(e.code==="KeyL"){
     if(document.pointerLockElement)document.exitPointerLock();
     else if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(()=>tell("Mouse capture unavailable · Drag to look"));
     else tell("Drag to look around");
     return;
   }
   if(e.code==="KeyV"){toggleCamera();return}
   if(e.code==="KeyF"){cast();return}
   keys.add(e.code);if(e.code==="KeyE")interact();
 });
 on(window,"keyup",e=>keys.delete(e.code));
 function resetInput(){
   keys.clear();drag=null;moveX=moveY=0;
   $(".stick").removeAttribute("style");
 }
 on(window,"blur",resetInput);
 on(document,"pointerlockchange",()=>{
   resetInput();
   if(document.pointerLockElement===canvas)tell("Mouse look · Esc to release · M for map");
 });
 function look(dx,dy){aim-=dx*.003*state.sensitivity;tilt=clamp(tilt-dy*.003*state.sensitivity*(state.invert?-1:1),-1.49,1.49)}
 on(canvas,"pointerdown",e=>{
   if(state.mode==="home")return;
   el.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,total:0};
 });
 on(canvas,"pointermove",e=>{
   if(document.pointerLockElement===canvas||!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.total+=hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
   if(state.mode==="walk")look(dx,dy);
   else if(state.mode==="tour")seek(clamp(tour-dy/750,0,1));
 });
 on(document,"mousemove",e=>{if(document.pointerLockElement===canvas&&state.mode==="walk")look(e.movementX,e.movementY)});
 on(canvas,"pointerup",e=>{
   if(drag&&drag.total<5){
     if(state.mode==="tour")playing=!playing;

   }
   drag=null;
 });
 on(canvas,"pointercancel",()=>drag=null);
 const stick=$(".stick");
 function steer(e){
   const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
   const r=Math.max(hypot(x,y),30);moveX=x/r;moveY=y/r;
   stick.style.setProperty("--x",moveX*27+"px");stick.style.setProperty("--y",moveY*27+"px");
 }
 on(stick,"pointerdown",e=>{stick.setPointerCapture(e.pointerId);steer(e)});
 on(stick,"pointermove",e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)});
 on(stick,"lostpointercapture",()=>{moveX=moveY=0;stick.removeAttribute("style")});
 root.querySelectorAll("[data-key]").forEach(b=>{
   on(b,"pointerdown",e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)});
   on(b,"lostpointercapture",()=>keys.delete(b.dataset.key));
 });
 const liftAt=(x,z)=>abs(x-9)<1.3&&abs(z+5)<1.3;
 function floor(x,z){
   if(liftAt(x,z))return home.lift.position.y+.09;
   if(p.y>=7.65&&abs(x)<=13&&abs(z)<=8.5)return 8;
   if(abs(x+10)<1.05&&z>=-4&&z<=3)return (3-z)*4/7;
   if(p.y>=3.62&&abs(x)<=12&&z>=-7&&z<=8.5&&(x>=-1||z<=-4||z>=6.5))return 4;
   if(pool(x,z))return -2.65;
   if(abs(x)<15&&z>=-10&&z<=21)return 0;
   return ground(x,z);
 }
 function allowed(x,z){
   if(abs(x)>48||z>67||z< -31)return false;
   const f=floor(x,z);
   if(liftAt(x,z)&&abs(f-p.y)>.32)return false;
   if(!swimming&&f>p.y+.29)return false;
   if(swimming&&!pool(x,z)&&p.y< -1.65)return false;
   if(p.y>3.55&&p.y<7.5&&z>6.55&&x< -1&&z<7)return false;
   if(abs(p.x)<12.1&&abs(p.z)<8.5&&p.y>3.6&&p.y<7.6&&(abs(x)>11.88||z< -6.89||z>8.3))return false;
   if(abs(p.x)<13&&abs(p.z)<8.5&&p.y>=7.6&&(abs(x)>12.77||abs(z)>8.3))return false;
   if(z> -4&&z<3&&abs(x+10)<1.25&&abs(x+10)>.77&&p.z> -4&&p.z<3)return false;
   return !home.walls.some(o=>abs(x-o.x)<o.w/2+.23&&abs(z-o.z)<o.d/2+.23&&p.y<o.y+o.h/2-.02&&p.y+eye>o.y-o.h/2);
 }
 function walk(t,dt){
   yaw=damp(yaw,aim,19,dt);pitch=damp(pitch,tilt,19,dt);
   const down=code=>Number(keys.has(code)),low=down("KeyC"),up=down("Space");
   const dx=(down("KeyD")||down("ArrowRight"))-(down("KeyA")||down("ArrowLeft"))+moveX;
   const dz=(down("KeyS")||down("ArrowDown"))-(down("KeyW")||down("ArrowUp"))+moveY;
   if(voyage(t,dt,dx,dz,up,low))return;
   if(floating){
     const r=gear.ring.position;
     r.x=clamp(r.x+((dx*cos(yaw)+dz*sin(yaw))*1.2+.09*sin(t))*dt,-7.14,3.14);
     r.z=clamp(r.z+((dz*cos(yaw)-dx*sin(yaw))*1.2+.07*cos(t))*dt,10.86,18.14);
     p.set(r.x,-1.36,r.z);camera.position.copy(r);camera.position.y+=.77;
     camera.rotation.set(pitch,yaw,.026*sin(t*1.75),"YXZ");
     title.textContent="Pool float";
     prompt("Leave tube",()=>{floating=false;p.x+=r.x>0?-1.1:1.1;controls();state.sound.play("swim")});
     return;
   }
   if(p.z>=66.7&&v.z>0&&abs(p.x)<47){
     lakeSwim=true;p.y=-17.62;p.z=67.38;v.setScalar(0);state.sound.play("swim");return;
   }
   const speed=(swimming?2.25:low?1.35:down("ShiftLeft")||down("ShiftRight")?6:3.1)/Math.max(1,hypot(dx,dz));
   v.x=damp(v.x,(dx*cos(yaw)+dz*sin(yaw))*speed,10,dt);
   v.z=damp(v.z,(dz*cos(yaw)-dx*sin(yaw))*speed,10,dt);
   if(!seated){
     const ox=p.x,oz=p.z;
     if(allowed(p.x+v.x*dt,p.z))p.x+=v.x*dt;
     if(allowed(p.x,p.z+v.z*dt))p.z+=v.z*dt;
     const f=floor(p.x,p.z),dist=hypot(ox-p.x,oz-p.z),was=swimming;
     swimming=pool(p.x,p.z)&&p.y<-.73;
     if(swimming){
       if(!was){nature.splash(p.x,p.z);state.sound.play("splash");tell("C to dive · Space to rise",2300)}
       const target=low?-2.62:up?-1.18:-1.37;
       v.y+=((target-p.y)*15-5*v.y-dz*sin(pitch)*3)*dt;
       p.y=clamp(p.y+v.y*dt,-2.65,-.75);
     }else{
       if(was){p.y=0;v.y=0;state.sound.play("splash")}
       if(up&&abs(p.y-f)<.05&&!pool(p.x,p.z)&&!liftAt(p.x,p.z))v.y=4.25;
       v.y-=10.5*dt;p.y+=v.y*dt;
       if(p.y<f||(p.y-f<.18&&v.y<0)){p.y=f;v.y=0}
     }
     bob+=dist*5.4;step+=dist;
     if(step>(swimming?1.7:.86)&&abs(v.y)<1.8){
       state.sound.play(swimming?"swim":p.z>21?"sand":p.z>10||p.y>1?"wood":"stone");step=0;
       if(swimming)nature.splash(p.x,p.z);
     }
   }
   eye=damp(eye,seated?.36:swimming?1.48:low?.97:1.63,10,dt);
   camera.position.copy(p);camera.position.y+=eye+(swimming?.035*sin(t*3):.026*sin(bob));
   camera.rotation.set(pitch,yaw,0,"YXZ");
   let best=Infinity;nearest=null;
   for(const a of home.actions){
     const d=hypot(p.x-a.x,p.z-a.z);
     if(a.z===11.3&&!swimming)continue;
     if(abs(p.y-a.y)<(swimming?2.5:1.1)&&d<a.range&&d<best){nearest=a;best=d}
   }
   if(swimming&&hypot(p.x-gear.ring.position.x,p.z-gear.ring.position.z)<1.95)nearest={label:()=>"Ride tube",run:()=>{floating=true;tilt=-.48;controls();swimming=true;state.sound.play("swim")}};
   if(p.z>57&&!nearest)nearest={label:()=>"Ride the yacht",run:board};
   use.hidden=!nearest&&!seated;
   if(!use.hidden)use.textContent=(matchMedia("(pointer: coarse)").matches?"":"E  ·  ")+(seated?"Stand up":nearest.label());
   const loc=hypot(p.x-18,p.z-32)<5.8?10:swimming?2:p.z>57?9:p.z>21?8:p.y>=7.8?7:p.y>=3.9?p.x>8?5:p.x>5?6:4:p.z>=7||abs(p.x)>12?0:p.x>0?3:1;
   const label=p.y>=3.9&&p.y<7.6&&p.z< -2?"Gallery":state.names[loc];
   if(title.textContent!==label)title.textContent=label;
 }
 jumpTo(0);
 S.frame=(t,dt)=>{
   if(state.mode==="home"||state.mode==="guided"||state.paused()){keys.clear();return false}
   if(state.mode==="tour"){
     hold-=dt;if(playing&&hold<0){if(tour===1)tour=0;tour+=dt/40;}
     if(tour>=1){tour=1;playing=false}
     el.style.setProperty("--tour",tour);
     camera.position.copy(curves[0].getPoint(tour));camera.lookAt(curves[1].getPoint(tour));
     title.textContent=playing?"Cinematic tour":"Paused";
   }else walk(t,dt);
   const pos=camera.position;
   gear.update(t,floating);
   wet=(pool(pos.x,pos.z)&&pos.y<-.12)||(pos.z>65&&pos.y< -18.06);
   el.classList.toggle("wet",wet);
   const fov=drone?(S.wide<.8?68:47):aboard?(S.wide<.85?88:74):wet?78+sin(t*3)*1.4:state.mode==="tour"?54+sin(tour*PI)*8:S.wide<.8?81:68;
   camera.fov=damp(camera.fov,fov,6,dt);camera.updateProjectionMatrix();
   for(const run of home.animations)run(t,dt,p);
   if(state.cycle||state.hour!==S.lastHour||Math.floor(t*3)!==S.lastShadow){
     S.renderer.shadowMap.needsUpdate=true;S.lastHour=state.hour;S.lastShadow=Math.floor(t*3);
   }
   nature.frame(t,dt,wet);
   state.sound.update(pos.x,pos.y,pos.z,wet,state.weather>=2?1:0,camera.rotation.y,state.fire,helm.active?abs(helm.speed):0);
   if(state.cycle)$('[data-do=sky] span').textContent=String(Math.floor(state.hour)).padStart(2,"0")+" · "+String(Math.floor(state.hour*60)%60).padStart(2,"0");
 };
 // Let the driver prepare material programs in parallel before the first draw.
 await S.renderer.compileAsync(scene,camera);
 if(signal.aborted)return;
 S.ready=true;
 return {start,seek,resetInput,stop(){
   resetInput();riding();seated=false;use.hidden=true;
 }};
}
