import {THREE as T, RoundedBoxGeometry, texture, Buffers, model} from "/lib/three-kit.js";
import {hearth} from "./hearth.js";
import {piece} from "/sites/long-sunday/room.js";

export async function house(scene,state){
 const walls=[],actions=[],jobs=[],lights=[],animations=[],batches=new Map();
 const material=(color,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const wood=material(0xb78563),concrete=material(0xbcb4a5),marble=material(0xfff4d9,.25),metal=material(0x282521,.3,.65),linen=material(0xeee4d3),bronze=material(0xc69759,.26,.8);
 const tile=material(0x6ab8b0,.23),deck=material(0xe6d2b5,.59);
 const base="/sites/tevanza-residence/tour/assets/tex/";
 async function finish(m,name,scale){
   const scanned=["walnut","calacatta","board","deck","ashlar"].includes(name);
   const prefix=scanned?"/sites/loom-and-lintel/"+name+"-":base+name+"_";
   const [diff,normal,arm]=await Promise.all(["diff","nor","arm"].map(k=>texture(prefix+k+".webp",k==="diff")));
   for(const tex of [diff,normal,arm]){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.setScalar(scale)}
   m.map=diff;m.normalMap=normal;m.normalScale.setScalar(name==="ashlar"?1.15:name==="calacatta"?.23:.55);m.roughnessMap=arm;m.aoMap=arm;m.aoMapIntensity=.4;
 }
 const slate=material(0xd7bda0),fabric=material(0xdfd3bf),teak=material(0xedd2b3,.45),cladding=material(0xdfcdb4),plaster=material(0xd3bfa7);
 await Promise.all([finish(tile,"walltile",1.8),finish(wood,"walnut",1.12),finish(concrete,"board",.72),finish(deck,"deck",.82),finish(marble,"calacatta",.55),finish(slate,"ashlar",.77),finish(fabric,"wool",3),finish(linen,"linen",3),finish(teak,"teak",1.4),finish(cladding,"clad",.72),finish(plaster,"plaster",.85)]);
 linen.color.setRGB(1.56,1.04,.67);
 wood.color.setRGB(1.5,.78,.43);
 for(const tex of [wood.map,wood.normalMap,wood.roughnessMap])tex.rotation=Math.PI/2;
 marble.color.setRGB(1.25,1.18,1.09);slate.color.setRGB(1.27,1.29,1.25);concrete.color.set(0xbab6af);
 const crown=model("/sites/loom-and-lintel/planter.glb").then(({scene:plant})=>{
   const b=new T.Box3().setFromObject(plant,true),c=b.getCenter(new T.Vector3());
   const centered=plant.clone();centered.position.sub(new T.Vector3(c.x,b.min.y,c.z));
   centered.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true});
   const group=new T.Group();group.add(centered);return group;
 });
 const surface=document.createElement("canvas");surface.width=surface.height=128;
 const ctx=surface.getContext("2d"),fade=ctx.createRadialGradient(64,64,0,64,64,64);
 fade.addColorStop(0,"#170c04ae");fade.addColorStop(.55,"#170c0466");fade.addColorStop(1,"#170c0400");
 ctx.fillStyle=fade;ctx.fillRect(0,0,128,128);
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(surface),transparent:true,depthWrite:false});
 function contact(x,y,z,w,d){
   const o=new T.Mesh(new T.PlaneGeometry(w*1.65,d*1.65),shade);
   o.rotation.x=-Math.PI/2;o.position.set(x,y+.008,z);scene.add(o);
 }
 const glass=new T.MeshStandardMaterial({color:0xb8d3d7,transparent:true,opacity:.17,roughness:.07,metalness:.7,depthWrite:false});
 glass.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",
    "float grazing=pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.0);diffuseColor.a=.095+.49*grazing;\n#include <opaque_fragment>");
 };
 const glow=new T.MeshBasicMaterial({color:new T.Color(0xffcf86).multiplyScalar(2.7)});
 const block=(x,y,z,w,h,d)=>{const o={x,y,z,w,h,d};walls.push(o);return o};
 function box(m,x,y,z,w,h,d,solid=false,movable=false,r=0){
   const g=r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d);
   if(m.map){
     const uv=g.attributes.uv,n=g.attributes.normal;
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(Math.abs(n.getX(i))>.5?d:w)/2,uv.getY(i)*(Math.abs(n.getY(i))>.5?d:h)/2);
   }
   const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=m!==glass&&m!==glow;
   if(solid)o.userData.bound=block(x,y,z,w,h,d);
   if(movable||r||m.map){scene.add(o);o.userData.static=!movable&&!r}
   else {if(!batches.has(m))batches.set(m,[]);batches.get(m).push(o)}
   return o;
 }
 function fit(id,x,y,z,angle=0,s=1,collision=true){
   jobs.push((id==="plant"?crown.then(o=>o.clone()):piece(id)).then(o=>{
     o.rotation.y=angle;o.scale.setScalar(s);o.position.set(x,y,z);o.userData.cloth?.("#d9c8b1");o.userData.glow?.(1);
     o.traverse(n=>{if(n.isLight)n.visible=false});
     scene.add(o);
     const size=new T.Box3().setFromObject(o).getSize(new T.Vector3());
     if(collision&&id!=="dusk")contact(x,y,z,size.x,size.z);
     if(collision)block(x,y+size.y/2,z,size.x*.9,size.y,size.z*.9);
   }));
 }
 const hot=(x,y,z,label,run,range=2.4)=>actions.push({x,y,z,label,run,range});
 function light(x,y,z,power=26){
   const l=new T.PointLight(0xffb566,power,9,2);l.position.set(x,y,z);scene.add(l);lights.push(l);
 }
 let lit=true;
 function toggle(){lit=!lit;lights.forEach(l=>l.visible=lit);glow.color.set(lit?0xffda96:0x403b32)}
 // Deck slabs surround an open pool basin. Floor heights are also used by the controller.
 box(marble,0,-.18,0,30,.36,20);
 box(deck,-11.5,-.18,14.5,7,.36,9);box(deck,9.5,-.18,14.5,11,.36,9);
 box(deck,0,-.18,20,30,.36,2);

 box(tile,-2,-2.75,14.5,12,.2,9);
 for(const x of [-8.08,4.08])box(tile,x,-1.42,14.5,.16,2.6,9);
 for(const z of [9.92,19.08])box(tile,-2,-1.42,z,12,2.6,.16);
 for(const z of [11,11.6])box(bronze,3.78,-.68,z,.055,2.7,.055);
 for(let y=-1.8;y<.1;y+=.28)box(bronze,3.78,y,11.3,.06,.045,.65);
 hot(3.8,0,11.3,()=>"Climb ladder",p=>p.set(4.7,0,11.3),2);
 for(const y of [0,4]){
   box(plaster,0,y+1.88,-7,24,3.76,.22,true);
   for(const x of [-12,12]){
     box(glass,x,y+1.9,0,.08,3.8,14,true);
     for(let z=-7;z<=7;z+=2)box(metal,x,y+1.9,z,.12,3.8,.09);
   }
   for(let x=-12;x<12;x+=2){
     if(x===-2||x===0||(!y&&x===6))continue;
     box(glass,x+1,y+1.9,7,2,3.8,.075,true);
     box(metal,x,y+1.9,7,.075,3.8,.13);
   }
   box(wood,0,y+.08,-6.86,23.9,.16,.055);
   for(let x=-11;x<=11;x+=2){
     box(bronze,x,y+3.65,7.65,.19,.034,.19);
     box(glow,x,y+3.625,7.65,.135,.022,.135);
   }
   for(const x of [6,11])box(cladding,x,y+1.85,6.95,.44,3.7,.5,true);
   for(const x of [-12,-8,11.85])box(slate,x,y+1.86,6.93,.47,3.72,.63,true);
   box(metal,0,y+.035,7.04,24,.065,.11);
   box(metal,0,y+3.615,7.04,24,.14,.12);
   box(glow,0,y+3.67,7.49,23.6,.025,.04);
   for(let x=-11.5;x<12;x+=2.5)box(metal,x,y+3.65,7.78,.2,.035,.2);
   for(const x of [-7,-3,3,7,10])box(teak,x,y+3.54,7.51,.055,.16,1.58);
   for(let x=2;x<=5;x+=.12)box(teak,x,y+1.85,7.1,.055,3.7,.14);
   box(glow,4,y+3.62,7.22,3,.03,.04);
   hot(1.96,y,7,()=>lit?"Lights off":"Lights on",toggle,1.7);
   box(bronze,1.98,y+1.25,7,.12,.22,.2);
 }
 // Upper gallery wraps the double-height salon and stair opening.
 for(const [x,z,w,d] of [[-6.5,-5.5,11,3],[5.5,.75,13,15.5],[-6.5,7.5,11,2]]){
   box(marble,x,3.9,z,w,.2,d);box(wood,x,3.74,z,w,.12,d);
 }
 box(concrete,0,4,8.54,24.5,.38,.22);
 box(metal,0,3.8,8.55,24.56,.04,.24);
 box(metal,0,4.2,8.55,24.56,.04,.24);
 box(metal,0,7.98,8.52,26.06,.06,.14);
 box(metal,0,7.66,8.52,26.06,.06,.14);
 for(let x=-11.8;x<12;x+=2)box(metal,x,4.58,8.4,.035,1.12,.04);
 for(const x of [-10,-6,11])fit("plant",x,4,7.79,0,.95);
 for(const x of [-13.6,13.55])for(const z of [5,9,13,17]){
   box(slate,x,.3,z,1.25,.6,1.25,true,true,.04);fit("plant",x,.58,z,0,1.35);
 }
 for(const x of [-8.14,4.14])box(marble,x,.005,14.5,.28,.04,9.4);
 for(const z of [9.9,19.1])box(marble,-2,.005,z,12,.04,.2);
 for(let x=-7;x<=3;x+=2.5)box(glow,x,-.56,10.018,.18,.06,.035);
 box(concrete,0,7.9,0,26,.2,17);box(wood,0,7.73,0,26,.14,17);
 for(let z=-3.6;z<=7;z+=.24)box(metal,0,7.65,z,24,.018,.015);
 for(const [x,z,w,d] of [[0,8.45,24,.06],[-1,1.2,.06,10.4],[-5,-4,8,.06],[-6.5,6.5,11,.06],[0,-8.4,26,.06],[-13,0,.06,17],[13,0,.06,17]]){
   for(const y of z===8.45?[4,8]:[Math.abs(x)===13||z===-8.4?8:4]){
     box(glass,x,y+.55,z,w,1.1,d,true);box(metal,x,y+1.1,z,w,.04,d);
   }
 }
 for(let i=0;i<24;i++){
   box(wood,-10,(i+1)/6-.065,3-(i+.5)*7/24,2,.13,.31);
   box(glow,-10,(i+1)/6-.09,3-i*7/24,1.8,.018,.02);
 }
 box(concrete,-5,8.35,-2.7,1.2,.76,1);
 box(glass,-8.98,2.5,-.5,.05,1,8.06).rotation.x=.519;
 for(const x of [-11.05,-8.95])box(metal,x,3.05,-.5,.045,.05,8.08).rotation.x=.519;
 // Open lift with a call control on each landing.
 const lift=box(wood,9,-.09,-5,2.6,.18,2.6,false,true);
 let destination=0,rider=false;
 for(const x of [7.64,10.36])box(metal,x,4,-5,.12,8,2.7,true);
 box(wood,9,4,-6.36,2.8,8,.12,true);
 for(const y of [0,4,8]){
   box(bronze,7.64,y+1.24,-3.59,.16,.35,.1);
   box(glow,7.64,y+1.25,-3.52,.06,.06,.04);
 }
 for(const y of [0,4,8]){
   hot(9,y,-4.3,()=>Math.abs(lift.position.y+.09-y)>.1?"Call lift":"Lift to "+(y===0?"suites":y===4?"roof":"ground"),p=>{
     rider=Math.abs(lift.position.y+.09-y)<.1;
     destination=rider?(y+4)%12:y;if(rider)p.set(9,y,-5);
     state.sound.play("door");
   },1.85);
 }
 function cut(x,z,w,d){
   // Split the slab around the lift shaft.
   return [[(x+7.7)/2,z,7.7-x,d],[(10.3+w)/2,z,w-10.3,d],[9,(-3.7+8.5)/2,2.6,12.2],[9,(-6.3+z-d/2)/2,2.6,-6.3-z+d/2]];
 }
 for(const o of [...scene.children]){
   if(!o.isMesh||![3.9,3.74,7.9,7.73].includes(o.position.y)||o.position.x<0)continue;
   const {width,height,depth}=o.geometry.parameters;if(!width)continue;
   scene.remove(o);o.geometry.dispose();
   for(const [x,z,w,d] of cut(o.position.x-width/2,o.position.z,o.position.x+width/2,depth))box(o.material,x,o.position.y,z,w,height,d);
 }
 animations.push((t,dt,p)=>{
   const dy=T.MathUtils.clamp(destination-.09-lift.position.y,-dt*2,dt*2);
   lift.position.y+=dy;if(rider){p.set(9,lift.position.y+.09,-5);if(Math.abs(dy)<.00001)rider=false}
 });
 // Salon, stone hearth, joinery, pendant clusters and kitchen.
 box(slate,-5,3.85,-2.7,5,7.7,.6,true);
 box(material(0x120f0d,.98),-5,.86,-2.36,3.7,.93,.12);
 box(marble,-5,.28,-2.13,4.8,.42,.9,true);
 for(const z of [-1.84,-2.29])box(metal,-5,.514,z,3.7,.035,.035);
 for(const x of [-6.84,-3.16])box(metal,x,.91,-2.085,.035,.83,.48);
 box(metal,-5,1.32,-2.085,3.71,.045,.48);
 hearth(scene,animations,hot,state);
 light(-5,3,2,24);light(5,3,1,21);light(2,6.9,3,19);light(7,2.9,8,31);light(7.4,6.55,3,17);
 for(const side of [-1,1]){
   const x=-5+side*2.58;
   box(bronze,x,3.8,-2.39,.035,7.6,.09);
   for(let i=0;i<9;i++)box(wood,x+side*(.08+i*.082),3.79,-2.51,.058,7.58,.19);
   box(glow,x+side*.085,3.82,-2.44,.02,7.55,.02);
 }
 box(fabric,-5,.014,2,6,.028,5);
 fit("matinee",-5,.03,3.65,Math.PI,1.25);fit("cup",-7.3,.03,1.3,1.9);fit("nap",-2.6,.03,1.2,-1.7);
 fit("crumbs",-5,.03,1.65);fit("vase",-5,.52,1.65,0,1,false);fit("plant",-10,0,5.7,0,1.3);fit("plant",10,0,5.7);
 fit("sight",-5,0,-6.45);fit("half",-2,0,-6.5);
 for(const x of [-6,-5,-4])fit("dusk",x,7.63,1.7,0,1,false);
 for(let x=1;x<7;x+=.75){
   box(teak,x,1.5,-6.4,.735,3,.8,true);box(bronze,x+.24,1.4,-5.98,.022,.42,.03);
 }
 box(teak,4,.46,-2,5,.92,1.4,true);box(marble,4,.95,-2,5.2,.12,1.55);
 box(metal,3,1.02,-2,1.1,.018,.72);
 for(const x of [2.7,3.3])for(const z of [-2.18,-1.82]){
   const ring=new T.Mesh(new T.TorusGeometry(.14,.006,6,32),bronze);ring.rotation.x=Math.PI/2;ring.position.set(x,1.04,z);scene.add(ring);
 }
 for(const x of [1,1.75,6.25]){
   box(metal,x,1.57,-5.98,.71,.61,.035);
   box(bronze,x,1.74,-5.93,.58,.025,.035);
 }
 box(marble,4,1.01,-5.87,3.62,.07,.8);
 box(glow,4,2.16,-5.95,3.72,.024,.04);
 box(metal,4.47,1.02,-2,.91,.036,.58);
 box(bronze,4.47,1.28,-2.32,.038,.51,.038);
 box(bronze,4.47,1.53,-2.16,.038,.04,.34);
 contact(4,0,-2,5.8,2.4);contact(5,0,3.2,4,2.15);
 fit("jug",5.4,1.02,-2);fit("plant",11,0,-1);
 box(teak,5,.77,3.2,3.6,.11,1.25,true,true,.05);
 for(const x of [3.6,6.4])box(wood,x,.38,3.2,.2,.76,1);
 for(const x of [3.8,5,6.2])for(const z of [2.1,4.3]){
   box(linen,x,.47,z,.58,.15,.58,true,true,.07);box(wood,x,.75,z+(z<3?-.27:.27),.58,.56,.07);
   for(const a of [-.21,.21])for(const b of [-.21,.21])box(metal,x+a,.22,z+b,.04,.45,.04);
 }
 fit("dusk",5,3.66,3.2,0,1,false);fit("vase",5,.83,3.2);
 // Bedroom partitions and retractable doors.
 for(const [x,w] of [[.1,2.2],[5.5,4.6],[10.9,2.2]])box(wood,x,5.85,-2,w,3.7,.16,true);
 for(const x of [2.2,8.8]){
   const door=box(wood,x,5.8,-2,2,3.6,.1,true,true);let open=true;door.position.x=x+2;
   hot(x,4,-2,()=>open?"Close door":"Open door",p=>{if(open&&Math.abs(p.z+2)<.45)return;open=!open;state.sound.play("door")});
   animations.push((t,dt)=>{door.position.x=T.MathUtils.damp(door.position.x,x+(open?2:0),7,dt);door.userData.bound.x=door.position.x});
 }
 box(plaster,5,5.85,2.5,.18,3.7,9,true);
 box(concrete,8,5.85,4.9,.14,3.7,4.2,true);
 for(const x of [2,6.45]){
   contact(x,4,1.4,3.4,3.3);
   box(fabric,x,4.012,2.08,2.76,.02,3.95);
   for(const a of [-1.42,1.42]){
     box(wood,x+a,4.32,.49,.43,.64,.7,true);
     box(bronze,x+a,5.9,.48,.016,3.5,.016);
     const bulb=new T.Mesh(new T.SphereGeometry(.126,24,12),glow);bulb.position.set(x+a,5.2,.49);scene.add(bulb);
   }
   box(slate,x,5.7,-.02,3.22,3.42,.12,true);
   box(glow,x,5.62,.05,2.84,.026,.025);
   box(wood,x,4.24,1.4,2.44,.46,2.54,true,true,.08);
   box(linen,x,4.61,1.4,2.36,.36,2.48,false,true,.14);
   box(teak,x,4.84,.13,2.55,1.58,.12);
   for(let i=0;i<21;i++)box(teak,x-1.17+i*.117,5.11,.21,.072,1.01,.046);
   for(const a of [-.54,.54])box(linen,x+a,4.9,.6,.98,.24,.68,false,true,.12);
   const throwCloth=fabric.clone();throwCloth.color.set(0xb29c86);
   const fold=new T.PlaneGeometry(2.9,1.42,78,34),p=fold.attributes.position;
   for(let j=0;j<p.count;j++){
     const u=p.getX(j),v=p.getY(j),drop=Math.max(0,Math.abs(u)-1.12);
     p.setXYZ(j,Math.sign(u)*(Math.min(1.12,Math.abs(u))+.092*Math.tanh(drop*14)),.028*Math.sin(17*u+v*.8)+.009*Math.sin(42*u+v*3)-drop,-v+.013*Math.cos(u*14));
   }
   fold.computeVertexNormals();throwCloth.side=T.DoubleSide;const blanket=new T.Mesh(fold,throwCloth);
   blanket.position.set(x,4.84,2.03);blanket.receiveShadow=blanket.castShadow=true;scene.add(blanket);
   if(x===2)fit("sight",4.6,4,3.5,-Math.PI/2,.65);fit("plant",x+1.22,4,5.4);
 }
 box(slate,11.82,5.84,4.1,.18,3.66,5.65,true);
 box(glass,9.8,5.25,3.78,1.85,2.5,.045,true);
 box(bronze,11.3,6.65,3.09,.93,.04,.04);
 box(bronze,10.86,6.56,3.09,.46,.06,.46);
 box(marble,10.55,4.45,5.8,2.45,.9,1.4,true,true,.3);box(tile,10.55,4.91,5.8,2.09,.03,1.06,false,true,.015);
 box(wood,11.43,4.48,1,.9,.94,2.4,true);box(marble,11.43,5,1,1,.14,2.55);
 box(glass,11.89,6,1,.04,1.7,2.46);
 for(const z of [.45,1.55]){
   box(linen,11.39,5.14,z,.6,.2,.85,false,true,.09);box(bronze,11.72,5.23,z,.05,.39,.05);
   box(bronze,11.61,5.42,z,.26,.04,.04);
 }
 let closed=false;
 for(let i=0;i<46;i++){
   const c=box(linen,-11.7,3.78,6.8,.123,7.5,.055,false,true);
   animations.push((t,dt)=>{c.position.x=T.MathUtils.damp(c.position.x,-11.68+i*(closed?.119:.029),5,dt);c.position.z=6.75+.05*(i%2)+.047*Math.sin(t+i*.13)});
 }
 hot(-10.4,0,6.7,()=>closed?"Draw curtains back":"Close curtains",()=>closed=!closed);
 fit("matinee",1,8,1);fit("crumbs",1,8,3);fit("plant",-3,8,1);fit("cup",3.5,8,3,-1.7);
 for(const x of [6.5,9,11.5]){
   contact(x,0,14,1.55,2.7);
   box(teak,x,.2,14,1.2,.32,2.5,true,true,.07);box(linen,x,.46,14,1.15,.22,2.48,false,true,.1);
   box(linen,x,.77,13.23,1.14,.22,1.05,false,true,.09).rotation.x=.45;
   hot(x,0,14,()=>"Recline",p=>state.sit(p,x,.98,14));
 }
 await Promise.all(jobs);
 for(const [m,objects] of batches){
   const mesh=new T.InstancedMesh(new T.BoxGeometry(),m,objects.length);
   objects.forEach((o,i)=>{const {width,height,depth}=o.geometry.parameters;o.scale.set(width,height,depth);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);o.geometry.dispose()});
   mesh.castShadow=m!==glass&&m!==glow;mesh.receiveShadow=true;scene.add(mesh);
 }
 // Keep dynamic pieces separate and batch fixed textured joinery by finish.
 const grouped=new Map();
 for(const o of scene.children){
   if(!o.userData.static)continue;
   if(!grouped.has(o.material))grouped.set(o.material,[]);
   grouped.get(o.material).push(o);
 }
 for(const [m,parts] of grouped){
   const geo=Buffers.mergeGeometries(parts.map(o=>{
     o.updateMatrix();return o.geometry.applyMatrix4(o.matrix);
   }));
   if(!geo)continue;
   for(const o of parts){scene.remove(o);o.geometry.dispose()}
   const mesh=new T.Mesh(geo,m);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);
 }
 return {walls,actions,lift,animations,marble,wood,block,tile,slate,deckMap:deck.map};
}
