import {THREE as T,Buffers} from "/lib/three-kit.js";
const {PI,sin,cos}=Math;
const V=(...x)=>new T.Vector3(...x);
const smooth=t=>t*t*(3-2*t);
const plumage=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide});
function bird(){
 const group=new T.Group();
 function piece(parts,x,y,z,width,height,depth,color,angle=0){
   const g=new T.SphereGeometry(1,10,7);g.scale(width,height,depth);g.rotateX(angle);g.translate(x,y,z);
   const shade=new T.Color(color),c=[];
   for(let j=0;j<g.attributes.position.count;j++)c.push(...shade.toArray());
   g.setAttribute("color",new T.Float32BufferAttribute(c,3));parts.push(g);
 }
 function joint(parent,parts,x,y,z){
   const o=new T.Mesh(Buffers.mergeGeometries(parts),plumage);o.position.set(x,y,z);parent.add(o);
   parts.forEach(g=>g.dispose());return o;
 }
 const body=[];
 piece(body,0,0,0,.085,.085,.186,0x909395);
 piece(body,0,-.022,.026,.08,.069,.144,0xf1efe9);
 for(let i=-2;i<=2;i++)piece(body,.022*i,.012,-.192,.024,.01,.112,0x383734,-.16);
 joint(group,body,0,0,0);
 const head=[];
 piece(head,0,0,0,.062,.064,.069,0xeceae1);
 piece(head,0,-.012,.078,.022,.014,.06,0xc99442);
 for(const side of [-1,1])piece(head,.053*side,.008,.031,.009,.009,.009,0x090705);
 const neck=joint(group,head,0,.044,.147);
 const wings=[];
 for(const side of [-1,1]){
   const upper=[],tips=[];
   piece(upper,side*.108,0,-.025,.164,.026,.102,0x797d81);
   for(let i=0;i<8;i++){
     const length=.116-i*.006;
     piece(upper,side*(i*.03+.016),-.008,-.071,.027,.011,length,i%2?0x686b6e:0x74797d);
   }
   for(let i=0;i<8;i++){
     const length=.13-i*.007;
     const offset=side*(.081-i*.004);
     piece(tips,0,0,0,length,.009,.019,i<5?0x282a2e:0x535962);
     tips.at(-1).rotateY(side*(.18+i*.096)).translate(offset,0,.029-i*.021);
   }
   const wing=joint(group,upper,.052*side,.038,.022),tip=joint(wing,tips,.231*side,0,.016);
   wings.push({side,wing,tip});
 }
 const feet=[];
 for(const side of [-1,1]){
   piece(feet,.038*side,-.036,0,.006,.054,.006,0xb27b32);
   piece(feet,.038*side,-.085,.014,.012,.006,.033,0xb27b32);
 }
 const legs=joint(group,feet,0,-.054,-.012);
 function pose(t,fold,flap,flare){
   const beat=t*21;
   for(const {side,wing,tip} of wings){
     wing.rotation.order="YXZ";
     wing.rotation.y=side*fold*1.13;
     wing.rotation.z=side*((.14+flap*.79*sin(beat)+flare*.42)*(1-fold)-fold*.14);
     tip.rotation.z=side*((.52*flap*sin(beat-1.13)-.16)*(1-fold)-fold*.12);
     tip.rotation.y=side*(.16+fold*1.11);
   }
   neck.rotation.y=fold*.64*sin(t*2.43);neck.rotation.x=fold*.24*sin(t*4.7);
   legs.rotation.x=(1-Math.max(fold,flare))*1.32;
 }
 return {group,pose};
}

export function flock(scene,perches){
 const birds=perches.map((point,i)=>{
   const {group,pose}=bird();scene.add(group);
   const z=1,side=point.x>5?-1:1;
   const route=new T.CatmullRomCurve3([point,point.clone().add(V(side*2,1.3,z*2)),
     point.clone().add(V(side*7,3,z*8)),point.clone().add(V(side*14,4,z*13)),
     point.clone().add(V(side*19,2.5,z*7)),point.clone().add(V(side*12,1,z*3)),
     point.clone().add(V(side*4,1.2,z*1.6)),point.clone().add(V(side*.75,.33,z*.3)),point]);
   const tangent=V(),at=V();group.scale.setScalar(1.29);
   return t=>{
     const cycle=(t+[2.25,8,1.4,15.5,14.8,19.5][i])%25,flight=Math.min(1,cycle/16);
     const u=flight<.14?.14*(flight/.14)**2*(2-flight/.14):flight>.86?1-.14*((1-flight)/.14)**2*(2-(1-flight)/.14):flight;
     route.getPointAt(u,at);route.getTangentAt(u,tangent);
     const perched=cycle>=16,flare=smooth(T.MathUtils.clamp((flight-.88)/.11,0,1));
     const fold=perched?smooth(Math.min(1,(cycle-16)*2, (25-cycle)*2)):0;
     const flap=perched?0:flight<.29||flight>.84?.94:.14+.12*cos(t*3.1);
     group.position.copy(at);group.position.y+=.17+(!perched?.024*sin(t*21)*flap:0);
     group.rotation.order="YXZ";group.rotation.y=Math.atan2(tangent.x,tangent.z);
     group.rotation.x=perched?-.08:-Math.asin(tangent.y)*.72-flare*.47;
     group.rotation.z=perched?0:.41*sin(PI*flight)*sin(PI*flight*1.75);
     pose(t,fold,flap,flare);
   };
 });
 return t=>birds.forEach(fly=>fly(t));
}
