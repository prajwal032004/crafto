import {THREE as T,model,texture} from "/lib/three-kit.js";

const root="/sites/loom-and-lintel/";
export async function scan(name,x,y,height){
 const [map,normalMap,arm,displacementMap]=await Promise.all(["lite","nor_gl","arm","Displacement"].map(k=>texture(root+name+"-"+k+".webp",k==="lite")));
 for(const t of [map,normalMap,arm,displacementMap]){
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=6;
 }
 const material=new T.MeshStandardMaterial({map,normalMap,roughnessMap:arm,aoMap:arm,aoMapIntensity:.8,displacementMap,displacementScale:height,displacementBias:-height*.48});
 material.userData.refine=async signal=>{
   delete material.userData.refine;
   const detail=await texture(root+name+"-Diffuse.webp",true);
   if(signal.aborted){detail.dispose();return}
   detail.wrapS=detail.wrapT=T.RepeatWrapping;detail.repeat.copy(map.repeat);detail.anisotropy=6;
   material.map=detail;map.dispose();
 };
 return material;
}

// Meshopt quantizes positions. Restore metre units before baking node transforms.
export function unpack(o){
 const g=o.geometry.clone();
 for(const name of ["position","normal"]){
   const a=g.attributes[name];if(!a)continue;
   const values=new Float32Array(a.count*3);
   for(let i=0;i<a.count;i++){
     values[i*3]=a.getX(i);values[i*3+1]=a.getY(i);values[i*3+2]=a.getZ(i);
   }
   g.setAttribute(name,new T.BufferAttribute(values,3));
 }
 return g.applyMatrix4(o.matrixWorld);
}

export async function ecology({S,sway,transform,instances,rand,ground,path,channel,house,pine,signal}){
 const species=["rock_moss_set_01","rock_moss_set_02","fern_02","grass_bermuda_01","grass_medium_01","pine_sapling_small","rock_07","boulder_01"];
 const assets=await Promise.all(species.map(n=>model(root+n+".glb")));
 if(signal.aborted)return ()=>{};
 assets.push(pine);
 const masks=await Promise.all(species.map(async(id,i)=>{
   if(i<2||i>5)return null;
   const mask=await texture(root+id+"-alpha.webp",false);mask.flipY=false;return mask;
 }));
 const batches=[],shadowMatrices=[];
 // Fractured rock strata, stepped back at the lip and following the shallower shelf.
 const wall=new T.PlaneGeometry(11,10.5,130,120),v=wall.attributes.position;
 for(let i=0;i<v.count;i++){
   const z=32+v.getX(i),y=v.getY(i)-1.15;
   const shelf=z<32&&y<.23?1.4:0;
   const noise=.23*Math.sin(z*4+y*.66)+.18*Math.sin(y*3.8+z*.84)+rand()*.125;
   v.setXYZ(i,22.05-shelf+noise+.028*y,y+.18*Math.sin(z*2.5)+.08*Math.cos(7*z),z);
 }
 wall.computeVertexNormals();
 const cliff=await texture(root+"ridge-lite.webp"),rockNormal=await texture(root+"ridge-nor_gl.webp",false);
 for(const t of [cliff,rockNormal]){t.repeat.set(2.3,2);t.wrapS=t.wrapT=T.RepeatWrapping}
 const escarpment=new T.Mesh(wall,new T.MeshStandardMaterial({map:cliff,color:0x938879,normalMap:rockNormal,roughness:.48,side:T.DoubleSide}));
 escarpment.castShadow=escarpment.receiveShadow=true;S.scene.add(escarpment);
 // Index each variant once. Only the closest specimens use the full geometry.
 function populate(id,places,distance,maxCount,wind=false){
   const src=assets[id].scene;src.updateMatrixWorld(true);
   const nodes=id===8?[src]:src.children.filter(n=>n.isMesh||n.children.length);
   if(!nodes.length)return;
   const selected=id===3?nodes.slice(3,8):id===4?nodes.filter(n=>/tall|tiny/.test(n.name)).slice(0,6):nodes;
   const variants=selected.map(node=>{
     const bounds=new T.Box3().setFromObject(node,true),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
     const scale=1/(wind?s.y:Math.max(s.x,s.z));
     const parts=[];
     node.traverse(o=>{
       if(!o.isMesh)return;
       const geo=unpack(o).translate(-c.x,-bounds.min.y,-c.z).scale(scale,scale,scale);
       const m=o.material.clone();m.roughness=Math.max(.72,m.roughness);
       if(wind){
         m.side=T.DoubleSide;m.alphaTest=.36;m.transparent=false;m.depthWrite=true;
         if(masks[id]&&!m.name.includes("bark"))m.alphaMap=masks[id];
         if(id===3||id===4){m.metalness=0;m.color.set(0xc1ca86);m.emissive.set(0x14190b);m.aoMapIntensity=.35;}
         m.color.multiplyScalar(id===8?1.26:1.12);sway(m);
       }
       const mesh=instances(geo,m,Array(maxCount).fill(new T.Matrix4()),id!==3&&id!==4);
       mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parts.push(mesh);
     });
     return parts;
   });
   for(const item of places)item.variant=variants[Math.floor(rand()*variants.length)];
   batches.push({variants,places,distance,maxCount});
 }
 function item(x,z,size,y=ground(x,z),stretch=1){
   return {x,z,matrix:transform(x,y,z,size,size*stretch,size,rand()*Math.PI*2)};
 }
 const stones=[],shore=[],ferns=[],saplings=[],grass=[],meadow=[],pines=[],boulders=[],pebbles=[];
 for(let i=0;i<260;i++){
   const side=i%2?1:-1,z=22+rand()*35,x=path(z)+side*(1.7+rand()*6);
   const size=.32+rand()*1.6;
   if(i%4===0)stones.push(item(x,z,size,ground(x,z)-size*.21));
   if(i%3===0&&Math.abs(x+.5-channel(z))>1.2)ferns.push(item(x+.5,z,.24+rand()*.49,ground(x+.5,z)-.07));
   if(i%9===0)saplings.push(item(x,z,.9+rand()*1.6,ground(x,z)-.13));
   const px=path(z)+side*(1+rand()*.8);
   pebbles.push(item(px,z,.05+rand()*.17,ground(px,z)+.025));
 }
 for(let i=0;i<230;i++){
   const x=rand()*88-44,z=rand()*82-26;
   if((Math.abs(x)<15.8&&z<22&&z> -11)||Math.abs(path(z)-x)<3||Math.abs(x+22-4*Math.sin(z*.13))<3)continue;
   pines.push(item(x,z,5+rand()*10,ground(x,z)-.38));
   if(Math.abs(x)<45&&z> -22)house.block(x,ground(x,z)+2,z,.32,4,.32);
   if(i%5===0)stones.push(item(x+1.7,z,1+rand()*2,ground(x+1.7,z)-.38));
 }
 for(let i=0;i<25;i++){
   const z=1.6*i-12,x=(i%2?1:-1)*(16.6+rand()*2.5);
   pines.push(item(x,z,4+rand()*6,ground(x,z)-.35));
   saplings.push(item(x*.96,z,.9+rand()*2.3,ground(x*.96,z)-.14));
   stones.push(item(x,z+1,1+rand()*1.8,ground(x,z+1)-.43));
 }
 for(let i=0;i<4200;i++){
   const z=21+rand()*36,x=path(z)+(i%2?1:-1)*(1.43+rand()**2*5);
   const h=.075+rand()*.21;
   grass.push(item(x,z,h,ground(x,z)-.035));
   if(i%5===0)meadow.push(item(x,z,h*1.65,ground(x,z)-.048));
 }
 for(let i=0;i<110;i++){
   const x=rand()*66-33,z=58+rand()*10;
   if(Math.abs(x-6)<5&&z<64)continue;
   const size=(i%8? .25:2.3)*(.4+rand());
   shore.push(item(x,z,size,ground(x,z)+.035-size*.15));
 }
 for(let i=0;i<98;i++){
   const z=30.5+rand()*31,x=channel(z)+(i%2?1:-1)*(.56+rand()*.72);
   const size=.3+rand()*.94;
   stones.push(item(x,z,size,ground(x,z)-size*.14));
 }
 for(const [x,z,size,stretch] of [[24.6,32,6.3,2.1],[24,29,5.8,2.3],[24.7,35.5,6.5,2.3],[22.45,31,3.9,2.1],[22,34,3.6,1.35]])boulders.push(item(x,z,size,-5,stretch));
 for(const group of [pines,ferns,saplings]){
   for(let i=group.length-1;i>=0;i--){
     const {x,z}=group[i];if(x>10&&x<26&&z>26&&z<38)group.splice(i,1);
   }
 }
 for(let i=0;i<18;i++){
   const x=19+rand()*3,z=(i%2?34.3:29.6)+rand()*.85;
   stones.push(item(x,z,.65+rand()*1.6,ground(x,z)-.15));
   ferns.push(item(x-.7,z,.42+rand()*.55,ground(x-.7,z)-.1));
 }
 for(const a of [...stones,...shore,...ferns,...saplings,...pines]){
   const r=new T.Vector3().setFromMatrixScale(a.matrix).x*(pines.includes(a)?.25:1.45);
   if(a.z>21&&a.z<58)continue;
   shadowMatrices.push(transform(a.x,ground(a.x,a.z)+(a.z>58?.085:.024),a.z,r,1,r));
 }
 const canvas=document.createElement("canvas");canvas.width=canvas.height=96;
 const ctx=canvas.getContext("2d"),shade=ctx.createRadialGradient(48,48,0,48,48,48);
 shade.addColorStop(0,"#1c1208af");shade.addColorStop(1,"#1c120800");ctx.fillStyle=shade;ctx.fillRect(0,0,96,96);
 instances(new T.PlaneGeometry().rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}),shadowMatrices);
 const count=n=>S.small?Math.ceil(n*.58):n;
 populate(0,stones,34,count(65));populate(1,shore,30,count(44));populate(2,ferns,22,count(42),true);
 populate(3,grass,16,count(1100),true);populate(4,meadow,16,count(235),true);
 populate(5,saplings,19,count(9),true);populate(6,pebbles,8,count(20));
 populate(7,boulders,23,5);populate(8,pines,36,count(30),true);
 const last=new T.Vector3(999,999,999);
 return camera=>{
   if(last.distanceToSquared(camera)<.8)return;
   last.copy(camera);
   for(const {variants,places,distance,maxCount} of batches){
     for(const parts of variants)for(const part of parts)part.count=0;
     const nearby=[];
     for(const a of places){
       a.d=(camera.x-a.x)**2+(camera.z-a.z)**2;
       if(a.d<distance*distance)nearby.push(a);
     }
     nearby.sort((a,b)=>a.d-b.d);
     for(const a of nearby.slice(0,maxCount))for(const part of a.variant)part.setMatrixAt(part.count++,a.matrix);
     for(const parts of variants)for(const part of parts){part.visible=part.count>0;part.instanceMatrix.needsUpdate=true}
   }
 };
}
