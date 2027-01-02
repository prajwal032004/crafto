import {THREE as T,model,texture} from "/lib/three-kit.js";
const {sin,cos,PI}=Math;

// Shoreline and peak samples along the panorama. The foreground headlands sit
// closer than the high ridges so they slide past each other from the terrace.
const skyline=[[0,142],[48,156],[90,197],[134,230],[182,244],[210,255],[240,245],[293,213],[333,244],[364,241],[420,236],[472,246],[557,226],[592,184],[633,218],[703,191],[764,211],[797,238],[815,214],[856,233],[902,255],[968,248],[1016,190],[1050,219],[1070,193],[1100,205],[1179,169],[1202,169],[1260,189],[1307,238],[1341,232],[1382,270],[1435,285],[1469,290],[1523,310],[1567,329],[1624,332],[1659,317],[1714,311],[1762,285],[1794,306],[1839,278],[1862,264],[1896,254],[1945,242],[1983,219],[2017,206],[2080,197],[2133,199],[2172,179]];
export async function lakeside(scene,normal){
 const [map,file]=await Promise.all([texture("/sites/loom-and-lintel/como.webp"),model("/sites/aurel/app/models/aurel.glb")]);
 const mountain=new T.PlaneGeometry(1,1,896,48),pos=mountain.attributes.position,uv=mountain.attributes.uv;
 for(let i=0;i<pos.count;i++){
   // Close the loop behind the ridge. Both ends share position, height and UV.
   const angle=(.5-uv.getX(i))*2*PI;
   const back=Math.max(0,-cos(angle));
   const u=.5-Math.asin(sin(angle))/PI,v=uv.getY(i),x=u*2172;
   const j=Math.max(1,skyline.findIndex(p=>p[0]>=x)),[l,a]=skyline[j-1],[r,b]=skyline[j];
   const top=a+(b-a)*(x-l)/(r-l)+4+1.4*sin(x*.6);
   const py=604+(top-604)*v;

   const d=129+v*47+16*cos(angle*3)+10*sin(5*angle+v*3)+back*26;
   // Keep the eastern backdrop beyond the full railway valley, including its far abutment.
   const depth=1+.76*T.MathUtils.smoothstep(sin(angle),.19,.53);
   pos.setXYZ(i,d*depth*sin(angle),-19.5+depth*((602-py)*.166+v*back*(10*sin(angle*7)+6*cos(angle*13))),58+d*depth*cos(angle));
   uv.setXY(i,u,1-py/724);
 }
 mountain.computeBoundingSphere();
 const mountains=new T.Mesh(mountain,new T.MeshBasicMaterial({map,side:T.DoubleSide,fog:false,toneMapped:false}));
 scene.add(mountains);
 const vessel=file.scene.clone();
 // The model uses its own deck coordinates. Keep fittings and passengers in that frame.
 const hull=new T.Group();hull.scale.setScalar(.46);hull.rotation.y=-PI/2;hull.position.y=-.42;
 vessel.traverse(o=>{
   if(!o.isMesh)return;
   if(/^blinds_|^door_saloon/.test(o.name)){o.visible=false;return}
   o.material=o.material.clone();
   if(/glass|window/i.test(o.name)){o.material.color.set(0x243a41);o.material.transparent=true;o.material.opacity=.095;o.material.depthWrite=false;o.material.metalness=.38;o.material.roughness=.12}
   if(/hull|stone_floor/i.test(o.name))o.material.color.set(0xebe5da);
 });
 hull.add(vessel);
 const boat=new T.Group();boat.add(hull);scene.add(boat);
 const wake=new T.Mesh(new T.PlaneGeometry(22,9),new T.ShaderMaterial({
   uniforms:{t:{value:0},waves:{value:normal},strength:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D waves;uniform float t,strength;varying vec2 v;void main(){
    float w=abs(v.y-.5)*2.;
    float f=texture2D(waves,vec2(v.x+t*.074,v.y)*vec2(4.,1.3)).r;
    float trail=abs(w-(.93-.78*v.x)+.09*(f-.5));
    float alpha=(exp(-trail*24.)+.62*exp(-w*3.))*smoothstep(.15,.65,f)*sin(3.14159*v.x);
    gl_FragColor=vec4(.9,.98,1.,strength*alpha);
   }`
 }));
 wake.rotation.x=-PI/2;scene.add(wake);
 const tint=new T.Color();
 // The player and the ambient cruise share one hull, wake and position.
 const helm={hull,boat,mountains,active:false,x:0,z:94,heading:0,speed:0,turn:0};
 let phase=-.16,returning=false;
 function cruise(){
   helm.x=5+41*sin(phase);helm.z=108-14*cos(phase);
   helm.heading=-Math.atan2(14*sin(phase),41*cos(phase));
 }
 cruise();
 helm.release=()=>{
   returning=true;
   phase=Math.atan2((helm.x-5)/41,(108-helm.z)/14);
 };
 helm.board=()=>{returning=false;helm.active=true;helm.speed=0;helm.turn=0};
 helm.drive=(steering,throttle,dt)=>{
   const {damp,clamp}=T.MathUtils;
   const rudder=clamp(steering,-1,1);
   const authority=.26+.37*Math.min(1,Math.abs(helm.speed)/6);
   helm.turn=damp(helm.turn,-rudder*authority*(helm.speed<-.2?-1:1),3.4,dt);
   helm.heading+=helm.turn*dt;
   helm.speed=damp(helm.speed,clamp(throttle,-1,1)*(throttle<0?4:11),throttle*helm.speed<0?2.3:throttle?.85:.48,dt);
   const x=helm.x+cos(helm.heading)*helm.speed*dt,z=helm.z-sin(helm.heading)*helm.speed*dt;
   helm.edge=Math.abs(x)>44||z<89||z>134;
   if(helm.edge)helm.speed=0;
   else{helm.x=x;helm.z=z}
 };
 function update(t,day,weather,dt){
   mountains.material.color.setScalar(.045+day*1.45).lerp(tint.set(0xafa8a3),weather?.24:0);
   if(weather===1)mountains.material.color.multiplyScalar(.67);
   if(!helm.active){
     if(returning){
       const dx=5+41*sin(phase)-helm.x,dz=108-14*cos(phase)-helm.z;
       const distance=Math.hypot(dx,dz);
       const course=distance>.12?-Math.atan2(dz,dx):-Math.atan2(14*sin(phase),41*cos(phase));
       const delta=course-helm.heading;
       helm.heading+=Math.atan2(sin(delta),cos(delta))*Math.min(1,dt*2.5);
       const fraction=Math.min(1,2.8*dt/Math.max(.001,distance));
       helm.x+=dx*fraction;helm.z+=dz*fraction;
       returning=distance>.12||Math.cos(delta)<.996;
     }else{phase+=.044*dt;cruise()}
   }
   const yaw=helm.heading;
   boat.position.set(helm.x,-18+.052*sin(1.65*t)+.023*cos(2.4*t),helm.z);
   boat.rotation.set( .009*cos(t*1.54)+(helm.active?helm.turn*helm.speed*.008:0),yaw, .006*sin(t*1.12)+.002*helm.speed,"YXZ");
   wake.position.set(boat.position.x-24*cos(yaw),-17.913,boat.position.z+24*sin(yaw));
   wake.rotation.order="YXZ";wake.rotation.y=yaw;
   wake.material.uniforms.t.value=t;wake.material.uniforms.strength.value=Math.sqrt(day)*1.35*(helm.active?Math.min(1,Math.max(0,helm.speed)*.28):.76);
 }
 return {helm,update};
}
