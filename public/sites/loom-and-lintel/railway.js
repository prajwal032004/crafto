import {THREE as T,Buffers,texture} from "/lib/three-kit.js";
const {sin,cos,PI,abs,exp}=Math;
const {clamp}=T.MathUtils;
const R=94,span=7.4,end=span*7;
function track(s,r=0){
 const a=s/R-.27;
 return [-3+(R-r)*cos(a),136+(R-r)*sin(a),-PI/2-a];
}
export function railway({scene,surface,earth,stone,far,transform,rand,signal,sound}){
 const root=new T.Group();scene.add(root);
 function ground(x,z){
   const s=(Math.atan2(z-136,x+3)+.27)*R;
   const bank=Math.hypot(x+3,z-136)-R;
   const slope=clamp((147-x)/18,0,1)*clamp((x-53)/23,0,1)*clamp((201-z)/19,0,1)*clamp((z-16)/20,0,1);
   const hills=5*sin(x*.17+z*.08)+3*sin(z*.23+x*.12)+1.6*sin(z*.46+x*.42)+.6*cos(z*.94-x*.55);
   const ravine=exp(-bank*bank/350);
   const mouth=clamp((abs(s)-end+2)/6,0,1);
   const base=-21+slope*(10+Math.max(0,bank)*.64+hills*(1-.75*ravine)+mouth*(17+2*sin(s*.15))+3*cos(s*.14));
   // Both approaches sit on continuous banks. Bring the ground up to the
   // track bed at each portal, then cover the train behind the tunnel lining.
   const along=abs(s)-end;
   const falloff=exp(-((along-6)**2/294+bank*bank/242));
   const ridge=base+(25+2*cos(bank*.35)+hills*.42)*falloff;
   const distance=Math.max(0,abs(bank)-2.1);
   const bankHeight=.9+T.MathUtils.smoothstep(along,-.4,4)*8+distance*.64+Math.min(0,along+1)*1.52;
   const hill=Math.min(ridge,bankHeight);
   const foundation=.82+Math.min(0,along+1)*1.85-Math.max(0,abs(bank)-3)*1.05;
   const height=Math.max(base,hill,foundation-1.8*Math.max(0,along-11));
   const margin=T.MathUtils.smoothstep(x,29,56)*T.MathUtils.smoothstep(z,16,35)*T.MathUtils.smoothstep(201-z,0,15);
   const cover=8-.035*(along-6)**2-.065*bank*bank;
   const crown=height>8?8+(height-8)*.42:height;
   return -22+(Math.max(crown,Math.min(cover,bankHeight))+22)*margin;

 }
 const grass=new T.MeshStandardMaterial({map:earth.map,normalMap:earth.normalMap,roughness:.98,emissive:0x242506,emissiveMap:earth.map});
 grass.normalScale.setScalar(.81);
 // Keep close-up scans out of the villa's critical path.
 let materials;
 async function finishScan(name,targets,u,v){
   const [map,normalMap,arm]=await Promise.all(["diff","nor","arm"].map(k=>texture("/sites/loom-and-lintel/"+name+"-"+k+".webp",k==="diff")));
   if(signal.aborted){for(const t of [map,normalMap,arm])t.dispose();return}
   for(const t of [map,normalMap,arm]){
     t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;
   }
   for(const m of targets){
     Object.assign(m,{map,normalMap,roughnessMap:arm,aoMap:arm,aoMapIntensity:.78});
     if(m.emissiveMap)m.emissiveMap=map;
     m.needsUpdate=true;
   }
 }
 function detail(){
   materials??=Promise.all([
     finishScan("tunnel",[masonry,trim],.88,.88),
     finishScan("viaduct",[portalStone],1,1),
     finishScan("moor",[grass],6,9),
     finishScan("steel",[tread],1.8,.55),
     texture("/sites/tevanza-residence/tour/assets/tex/gravel_diff.webp").then(tex=>{if(signal.aborted){tex.dispose();return}gravel.map=tex;gravel.needsUpdate=true})
   ]).catch(err=>console.warn("Using base railway materials",err));
 }
 surface(118,185,240,grass,(x,z)=>[x+88,ground(x+88,z+108.5),z+108.5],(x,y,z)=>{
   const d=.7+.16*sin(.36*x+.28*z)+.14*sin(z*.64)+.08*cos(z*1.43+x*1.82);
   const shadow=1-.65*exp(-((Math.hypot(x+3,z-136)-96)**2)/6);
   return new T.Color(.91*d,1.21*d,.66*d).multiplyScalar(1.67*shadow);
 });
 for(let i=0;i<2200;i++){
   const x=54+rand()*77,z=48+rand()*133,y=ground(x,z),h=2+rand()*5;
   if(y< -17.4||abs(Math.hypot(x+3,z-136)-R)<4.6||sin(x*.18)+sin(z*.15)<-.62)continue;
   far.push(transform(x,y+h*.44,z,h*.74,h,h*.74,rand()*PI));
 }
 const paint=(color,roughness=.66,metalness=.12)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const masonry=stone.clone();masonry.color.setRGB(1.59,2.02,2.41);masonry.emissiveMap=stone.map;masonry.emissive.set(0x626f7c);masonry.normalScale.setScalar(.46);masonry.side=T.DoubleSide;
 const portalStone=masonry.clone(),tread=paint(0x948470,.56,.61);
 masonry.color.setRGB(1.82,2.01,2.22);
 masonry.emissive.set(0x798690);
 masonry.onBeforeCompile=s=>{
   s.vertexShader="varying vec3 stonePoint;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nstonePoint=position;");
   s.fragmentShader="varying vec3 stonePoint;\n"+s.fragmentShader.replace("#include <opaque_fragment>",`
    float offset=length(stonePoint.xz-vec2(-3.,136.))-94.;
    float wetline=smoothstep(-16.,-5.,stonePoint.y);
    float shelter=smoothstep(-1.32,-.94,offset)*(1.-smoothstep(1.,1.31,offset));
    float stains=texture2D(map,stonePoint.zy*vec2(.51,.024)).r;
    outgoingLight=mix(vec3(dot(outgoingLight,vec3(.29,.59,.12))),outgoingLight,.27);
    outgoingLight*=vec3(.98,1.,1.04)*(.79+.48*stains)*(.52+.48*wetline)*(1.-.69*shelter);
    #include <opaque_fragment>`);
 };
 const trim=paint(0x9c9584),iron=paint(0x262525),rail=paint(0xa1947b,.35,.6),gravel=paint(0x504137);
 const black=paint(0x0c1011,.29,.5),red=paint(0x981828,.31,.34),brass=paint(0xf4c268,.32,.48),glass=paint(0x17313b,.16,.62),roof=paint(0x676768,.48,.5);
 // Batch each rigid body by finish. The arch vertices follow the same curve as the rails.
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16);
 let parts=new Map();
 function put(geo,m,x,y,z,w,h,d,rx=0,rz=0){
   const g=geo.clone().scale(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z);
   if(!parts.has(m))parts.set(m,[]);
   parts.get(m).push(g);
 }
 function box(m,...args){put(cube,m,...args)}
 function finish(parent,curve=false){
   for(const [m,list] of parts){
     const geo=Buffers.mergeGeometries(list.map(g=>g.index?g.toNonIndexed():g));
     if(curve){
       const p=geo.attributes.position;
       for(let j=0;j<p.count;j++){
         const [x,z]=track(p.getX(j),p.getZ(j));
         p.setXYZ(j,x,p.getY(j),z);
       }
       geo.computeVertexNormals();
     }
     const mesh=new T.Mesh(geo,m);
     mesh.castShadow=mesh.receiveShadow=true;
     parent.add(mesh);
     for(const g of list)g.dispose();
   }
   parts.clear();
 }
 for(let i=-7;i<7;i++){
   const x=i*span;
   const arch=new T.Shape();
   arch.moveTo(0,-22);arch.lineTo(.59,-22);arch.lineTo(.59,-3.25);
   for(let j=0;j<=24;j++){
     const a=PI*(1-j/24);arch.lineTo(span/2+3.11*cos(a),-3.25+3.11*sin(a));
   }
   arch.lineTo(span-.59,-22);arch.lineTo(span,-22);arch.lineTo(span,.92);arch.lineTo(0,.92);
   const g=new T.ExtrudeGeometry(arch,{depth:2.65,bevelEnabled:false});
   const uv=g.attributes.uv;
   for(let j=0;j<uv.count;j++){
     const p=g.attributes.position;
     uv.setXY(j,(x+p.getX(j)+p.getZ(j))*.165,p.getY(j)*.185);
   }
   put(g,masonry,x,0,-1.325,1,1,1);g.dispose();
   box(trim,x,-3.39,0,1.38,.21,2.83);
   box(portalStone,x,.46,0,.53,1.22,2.93);
   for(let j=0;j<19;j++){
     const a=(j+.5)*PI/19;
     box(trim,x+span/2+3.22*cos(a),-3.25+3.22*sin(a),1.34,.514,.22,.08,0,a-PI/2);
   }
   for(let j=0;j<10;j++){
     const s=x+span*(j+.5)/10;
     box(gravel,s,.99,0,.75,.14,2.43);
     for(const side of [-1,1]){
       box(trim,s,1.07,side*1.29,.748,.32,.19);
       box(iron,s,1.49,side*1.29,.75,.038,.038);
       box(iron,s,1.34,side*1.29,.031,.34,.031);
       box(rail,s,1.16,side*.405,.75,.075,.065);
     }
     box(iron,s,1.085,0,.13,.058,1.35);
   }
 }
 for(const sign of [-1,1]){
   const x=sign*end;
   const face=x-sign*.32;
   box(portalStone,x,-9,0,2.6,20.3,6.4);
   for(const side of [-1,1]){
     box(portalStone,x+sign*.8,2.38,side*2.39,2.65,3.32,1.95);
     box(trim,face-sign*.22,1.96,side*1.38,.25,1.74,.23);
     box(trim,face-sign*.23,2.74,side*1.48,.31,.16,.58);
     box(portalStone,x-sign*1.45,-6,side*2.28,2.7,14,.78);
     box(trim,x-sign*1.47,1.04,side*2.28,2.82,.19,.88);
   }
   const portal=new T.Shape();portal.moveTo(-1.45,2.74);
   for(let j=0;j<=22;j++){
     const a=PI*(1-j/22);
     portal.lineTo(1.45*cos(a),2.74+1.45*sin(a));
   }
   portal.lineTo(1.45,4.65);portal.lineTo(-1.45,4.65);
   const tunnel=new T.ExtrudeGeometry(portal,{depth:2.7,bevelEnabled:false});
   tunnel.rotateY(PI/2);put(tunnel,portalStone,x+sign*.8-1.35,0,0,1,1,1);tunnel.dispose();
   for(let j=0;j<17;j++){
     const a=(j+.5)*PI/17;
     box(trim,face-sign*.31,2.73+1.44*sin(a),1.44*cos(a),.27,.25,.26,PI/2-a);
   }
   box(portalStone,x+sign*.8,4.3,0,2.67,.71,6.71);
   box(trim,x+sign*.8,4.74,0,2.91,.2,6.94);
   box(black,x-sign*.46,2.69,0,.07,3.27,3.12);
   for(const side of [-1,1])box(rail,x,1.16,side*.405,1.25,.075,.065);
 }
 finish(root,true);
 red.emissive.set(0x4d0006);trim.color.setRGB(1.49,1.5,1.46);trim.emissive.set(0x191916);gravel.color.set(0xae9483);
 const carriage=new T.Group();
 box(iron,0,.38,0,6.53,.24,1.34);
 box(red,0,1.08,0,6.47,1.2,1.45);
 put(cylinder,roof,0,1.645,0,.21,6.51,.795,0,PI/2);
 for(let j=-3;j<=3;j++){
   box(iron,j*.84,1.86,0,.21,.06,.36);
   put(cylinder,rail,j*.84,1.888,0,.086,.055,.11);
   put(cylinder,iron,j*.84+.32,1.646,0,.218,.019,.796,0,PI/2);
 }
 box(black,0,1,0,6.84,1.21,1.17);
 for(const side of [-1,1]){
   box(black,0,.445,side*.724,6.55,.074,.14);
   for(const end of [-1,1]){
     box(iron,3*end,1.055,.735*side,.02,1.14,.03);
     box(brass,2.975*end,.91,.754*side,.06,.035,.03);
     box(rail,2.81*end,.347,.74*side,.66,.05,.197);
     box(black,2.25*end,.23,.605*side,1.27,.18,.086);
   }
   for(const y of [.61,.97,1.58])box(brass,0,y,side*.732,6.42,.03,.018);
   for(let i=-4;i<=4;i++){
     box(rail,i*.68,1.27,side*.733,.53,.48,.019);
     box(glass,i*.68,1.27,side*.75,.465,.413,.018);
     box(brass,i*.68-.15,1.27,side*.763,.018,.41,.01);
     box(iron,i*.68,1.39,side*.766,.48,.022,.014);
     if(i%3)box(trim,i*.68+.19,1.24,side*.766,.065,.33,.013);
   }
   for(const x of [-2.68,-2,2,2.68])put(cylinder,iron,x,.2,side*.51,.205,.18,.205,PI/2);
 }
 finish(carriage);
 const engine=new T.Group();
 box(black,0,.57,0,5.92,.24,1.32);
 put(cylinder,black,-.62,1.2,0,.632,4.55,.632,0,PI/2);
 for(const x of [-2.81,-1.89,-.56,.77,1.52])put(cylinder,rail,x,1.2,0,.645,.045,.645,0,PI/2);
 for(const x of [-2.23,-.85,.34]){
   put(cylinder,black,x,1.9,0,.213,x< -2?.85:.42,.213);
   put(cylinder,brass,x,x< -2?2.27:2.05,0,.24,.06,.24);
 }
 box(red,-3,.51,0,.18,.18,1.62);
 box(black,2.22,1.25,0,1.54,1.44,1.49);box(roof,2.23,2,0,1.77,.1,1.65);
 box(black,4.78,.93,0,3.15,1.18,1.37);
 box(iron,4.78,1.545,0,3.06,.09,1.32);
 for(let j=0;j<47;j++)put(cylinder,iron,3.42+rand()*2.77,1.5+rand()*.075,(rand()-.5)*1.08,.12,.11,.13,rand());
 const hoop=new T.TorusGeometry(.52,.035,8,32);hoop.rotateY(PI/2);put(hoop,rail,-2.914,1.2,0,1,1,1);
 for(let j=0;j<14;j++)put(cylinder,brass,-2.931,1.2+.46*cos(j*PI/7),.46*sin(j*PI/7),.023,.05,.023,0,PI/2);
 const lamp=new T.MeshBasicMaterial({color:0xffdfa2});
 put(cylinder,lamp,-2.94,1.11,0,.14,.1,.14,0,PI/2);
 for(const side of [-1,1]){
   box(glass,2.18,1.56,side*.76,.83,.57,.03);
   put(cylinder,brass,4.78,1.02,side*.69,.17,.04,.17,PI/2);
   for(const y of [.54,1.42])box(brass,4.78,y,side*.69,2.93,.026,.018);
   for(let j=0;j<12;j++)put(cylinder,rail,3.42+j*.24,1.32,side*.7,.017,.026,.017,PI/2);
   box(tread,-.51,.846,side*.66,4.8,.06,.24);
   for(let j=0;j<8;j++)box(rail,-2.45+j*.54,1.35,side*.63,.024,.48,.04);
   box(rail,-.52,1.5,side*.646,4.26,.024,.043);
   box(brass,2.18,1.58,side*.788,.04,.57,.026);
   put(cylinder,iron,-3.1,.52,side*.49,.123,.17,.123,0,PI/2);
   box(brass,-.55,1.08,side*.66,4.7,.05,.05);
   for(const x of [-2.52,-1.67,-.68,.3,1.3,2.24,3.66,4.7,5.8]){
     const r=x> -2&&x<2?.47:.29;
     put(cylinder,black,x,r,side*.55,r,.21,r,PI/2);
     put(cylinder,rail,x,r,side*.67,r*.77,.025,r*.77,PI/2);
     put(cylinder,iron,x,r,side*.69,r*.58,.03,r*.58,PI/2);
   }

 }
 finish(engine);
 const rods=new T.Group();engine.add(rods);
 const spokeScale=new T.Vector3(.68,.03,.025);
 const spokes=new T.InstancedMesh(cube,rail,40),matrix=new T.Matrix4();engine.add(spokes);
 for(const side of [-1,1]){
   box(rail,-.19,.46,side*.747,3.14,.075,.062);
   for(const x of [-1.67,-.68,.3,1.3])put(cylinder,brass,x,.46,side*.77,.065,.09,.065,PI/2);
 }
 finish(rods);
 const train=[engine,...Array.from({length:7},()=>carriage.clone())];root.add(...train);
 const canvas=document.createElement("canvas");canvas.width=canvas.height=96;
 const c=canvas.getContext("2d");
 for(let i=0;i<85;i++){
   const a=rand()*PI*2,r=rand()*31,x=48+r*cos(a),y=48+r*sin(a);
   const g=c.createRadialGradient(x,y,1,x,y,16);g.addColorStop(0,"#ffffff6a");g.addColorStop(1,"#ffffff00");
   c.fillStyle=g;c.fillRect(x-16,y-16,32,32);
 }
 const vapor=new T.CanvasTexture(canvas);
 const steam=Array.from({length:23},()=>{const o=new T.Sprite(new T.SpriteMaterial({map:vapor,depthWrite:false}));root.add(o);return o});
 let lead=-7,lastBeat=-1;
 function frame(t,dt,k,camera){
   root.visible=camera.position.y> -18.1;
   if(!root.visible)return;
   if(camera.position.z>29)detail();
   lead-=dt*3.5;if(lead< -114)lead=57;
   const spin=-lead/.47;
   const beat=Math.floor(spin*2/PI);
   if(beat!==lastBeat&&abs(lead)<end){
     const [x,z]=track(lead),dx=x-camera.position.x,dz=z-camera.position.z;
     const distance=Math.hypot(dx,dz,2-camera.position.y);
     const pan=(cos(camera.rotation.y)*dx-sin(camera.rotation.y)*dz)/Math.max(.1,distance);
     sound.exhaust(pan,1/(1+(distance/32)**2),beat%2===0);
   }
   lastBeat=beat;
   rods.position.set(.197*cos(spin),.197*sin(spin),0);
   let index=0;
   for(const x of [-1.67,-.68,.3,1.3])for(const side of [-1,1])for(let j=0;j<5;j++){
     matrix.makeRotationZ(spin+j*PI/5).scale(spokeScale).setPosition(x,.47,.708*side);
     spokes.setMatrixAt(index++,matrix);
   }
   spokes.instanceMatrix.needsUpdate=true;
   train.forEach((body,i)=>{
     const s=lead+(i?9.88+(i-1)*6.72:0),[x,z,a]=track(s);
     body.visible=abs(s)<end+3.5;body.position.set(x,1.18,z);body.rotation.y=a;
   });
   steam.forEach((o,i)=>{
     const f=(t*.37+i/steam.length)%1,s=lead-2.23+f*10;
     o.visible=abs(s)<end&&s>lead-3;
     const [x,z]=track(s);
     o.position.set(x-f*2+sin(i*56)*f,3.37+f*6+.46*sin(11*f),z+cos(i)*f);
     o.scale.setScalar(.68+f*4.2);o.material.rotation=t*.24+i;
     o.material.opacity=(1-f)*.74;o.material.color.setScalar(.18+k*2.7);
   });
 }
 const overhead=new T.Vector3();
 function alongside(camera,wide){
   const s=clamp(lead,-41,43);
   const [x,z]=track(s-9,wide?19:15),[tx,tz]=track(s+2);
   camera.position.set(x,Math.max(ground(x,z)+3.8,wide?7.8:6),z);
   camera.lookAt(overhead.set(tx,2.13,tz));
 }
 return {frame,alongside,get passed(){return lead< -53},restart(s=-5){lead=s}};
}
