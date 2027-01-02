import {THREE as T} from "/lib/three-kit.js";
const {sin,cos,PI}=Math;
export function angling(scene,camera,state,tell){
 const kit=new T.Group(),rod=new T.Group();scene.add(kit);kit.add(rod);kit.visible=false;
 const mat=(color,metalness=.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.34});
 const carbon=mat(0x1a2624),gold=mat(0xcd9d54,.75),orange=mat(0xff4115),white=mat(0xf7f3d9);
 function mesh(parent,g,m,x,y,z){
   const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;
 }
 const shaft=mesh(rod,new T.CylinderGeometry(.004,.015,1.96,10),carbon,0,0,-.98);shaft.rotation.x=-PI/2;
 for(let i=0;i<6;i++)mesh(rod,new T.TorusGeometry(.023-i*.002,.003,6,12),gold,0,-.021,-.28-i*.33);
 mesh(rod,new T.CylinderGeometry(.022,.022,.4,14),mat(0xc09465),0,0,-.2).rotation.x=PI/2;
 const reel=mesh(rod,new T.CylinderGeometry(.066,.066,.078,22),gold,0,-.069,-.39);reel.rotation.z=PI/2;
 const float=new T.Group();kit.add(float);
 mesh(float,new T.SphereGeometry(.085,16,10),white,0,0,0);
 mesh(float,new T.CylinderGeometry(.025,.053,.26,12),orange,0,.145,0);
 const line=new T.Line(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(new Float32Array(75),3)),new T.LineBasicMaterial({color:0xfff7df,transparent:true,opacity:.79}));
 line.frustumCulled=false;kit.add(line);
 // Cross sections from the caudal peduncle through the shoulders to the snout.
 const fish=new T.Group();kit.add(fish);
 const profile=[[-.34,.02],[-.28,.029],[-.19,.055],[-.08,.078],[.03,.086],[.14,.079],[.21,.063],[.28,.033],[.31,.006]];
 const skinCanvas=document.createElement("canvas");skinCanvas.width=768;skinCanvas.height=256;
 const paint=skinCanvas.getContext("2d"),col=paint.createLinearGradient(0,0,0,256);
 for(const [p,c] of [[0,"#263832"],[.24,"#465b49"],[.46,"#819783"],[.55,"#b49a81"],[.67,"#c3c6ac"],[1,"#f7eacb"]])col.addColorStop(p,c);
 paint.fillStyle=col;paint.fillRect(0,0,768,256);
 for(let j=0;j<35;j++)for(let i=0;i<84;i++){
   paint.fillStyle="rgba(255,253,216,"+Math.random()*.26+")";
   paint.beginPath();paint.ellipse(i*8+j%2*4,j*7,3,1.7,0,0,PI*2);paint.fill();
 }
 for(let i=0;i<230;i++){
   paint.fillStyle=i%6?"#d7ca9e":"#273733";paint.beginPath();
   paint.ellipse(Math.random()*630,Math.random()*147,1.7+Math.random()*3,1.3+Math.random()*3,0,0,PI*2);paint.fill();
 }
 paint.strokeStyle="#4b564b";paint.lineWidth=4;paint.beginPath();paint.moveTo(604,54);paint.quadraticCurveTo(567,154,636,212);paint.stroke();
 paint.beginPath();paint.moveTo(665,164);paint.lineTo(765,134);paint.stroke();
 const scales=new T.CanvasTexture(skinCanvas);scales.colorSpace=T.SRGBColorSpace;
 const vertices=[],uvs=[],indices=[];
 profile.forEach(([x,r],i)=>{
   for(let j=0;j<=32;j++){
     const a=j*PI/16,k=i*33+j;
     vertices.push(x,r*cos(a),r*.65*sin(a));uvs.push((x+.34)/.65,.5+.5*cos(a));
     if(i&&j)indices.push(k-34,k-1,k,k-34,k,k-33);
   }
 });
 const body=new T.BufferGeometry();body.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
 body.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));body.setIndex(indices);body.computeVertexNormals();
 const skin=new T.MeshStandardMaterial({map:scales,roughness:.25,metalness:.18,side:T.DoubleSide});
 mesh(fish,body,skin,0,0,0);
 const finMat=new T.MeshStandardMaterial({color:0x806848,roughness:.38,side:T.DoubleSide});
 function fin(x,y,z,points){
   const s=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
   return mesh(fish,new T.ShapeGeometry(s),finMat,x,y,z);
 }
 const tail=fin(-.314,0,0,[[0,.015],[-.12,.095],[-.091,.003],[-.13,-.091],[0,-.015]]);
 fin(-.01,.065,0,[[.04,0],[-.02,.069],[-.095,.07],[-.07,0]]);
 fin(-.17,-.042,0,[[.035,0],[-.043,-.05],[-.078,-.04],[-.042,.016]]);
 for(const s of [-1,1]){
   fin(.14,-.012,s*.047,[[0,0],[-.076,-.02],[-.114,-.05],[-.043,-.039]]).rotation.x=-s*.44;
   mesh(fish,new T.SphereGeometry(.016,14,10),gold,.23,.019,.032*s);
   mesh(fish,new T.SphereGeometry(.011,14,10),carbon,.233,.019,.041*s);
 }
 const dir=new T.Vector3(),tip=new T.Vector3(),target=new T.Vector3();
 let stage="",clock=0,bite=0,progress=0,tension=0,count=0,weight=0;
 function end(){
   if(stage==="caught")tell("Trout released · Catch "+count,2000);
   stage="";kit.visible=false;
 }
 function cast(){
   kit.visible=true;stage="cast";clock=progress=tension=0;bite=2.8+Math.random()*3.5;
   weight=.6+Math.random()*3.2;
   camera.getWorldDirection(dir);dir.y=0;dir.normalize();
   target.copy(camera.position).addScaledVector(dir,11);target.y=-18;
   state.sound.play("swim");
 }
 function strike(){
   if(stage==="bite"){stage="fight";tension=.22;state.sound.play("splash")}
   else if(stage==="fight"){
     tension+=.24;progress+=.157/(.86+weight*.09);
     state.sound.play("swim");
     if(tension>1){end();tell("Line snapped · Cast again")}
     else if(progress>=1){stage="caught";clock=0;count++;state.sound.play("splash");tell("Lake trout · "+weight.toFixed(1)+" kg · Catch "+count+" · Catch and release",3500)}
   }else end();
 }
 function update(t,dt){
   if(!stage)return "";
   clock+=dt;
   if(stage==="cast"&&clock>=bite){stage="bite";clock=0;state.sound.play("swim")}
   if(stage==="bite"&&clock>2.3){end();tell("Missed the bite · Try again");return ""}
   if(stage==="fight"){
     tension=Math.max(0,tension-dt*(.32+.11*sin(t*4)));
     progress=Math.max(0,progress-dt*.027);
     if(clock>27){end();tell("The trout got away");return ""}
   }
   if(stage==="caught"&&clock>5){end();return ""}
   rod.position.set(.18,-.29,-.14).applyQuaternion(camera.quaternion).add(camera.position);
   rod.quaternion.copy(camera.quaternion);rod.rotateY(.09);rod.rotateX(.18+.54*Math.max(0,1-clock*2)*(stage==="cast")-.1*tension);
   rod.updateMatrixWorld();tip.set(0,0,-1.96).applyMatrix4(rod.matrixWorld);
   const f=stage==="cast"?Math.min(1,clock/.82):1;
   float.position.copy(tip).lerp(target,f*(1-progress*.91));
   float.position.y+=sin(f*PI)*2.6+.04*sin(t*4)-(stage==="bite"?.21+.12*sin(t*19):0);
   if(stage==="fight")float.position.x+=.21*sin(t*5);
   float.visible=line.visible=stage!=="caught";
   fish.scale.setScalar(.75+weight*.086);
   fish.visible=stage==="caught"||stage==="fight"&&progress>.42;
   fish.position.copy(float.position);fish.position.y-=.11;tail.rotation.y=.4*sin(15*t);
   if(stage==="caught"){
     fish.position.set(.045,-.065,camera.aspect<.85?-1.32:-.95).applyQuaternion(camera.quaternion).add(camera.position);
     fish.quaternion.copy(camera.quaternion);fish.rotateZ(.13*sin(7*t));float.position.copy(fish.position);float.position.y+=.19;
   }
   const a=line.geometry.attributes.position;
   for(let i=0;i<25;i++){
     const u=i/24,b=float.position;
     a.setXYZ(i,tip.x+(b.x-tip.x)*u,tip.y+(b.y-tip.y)*u-.23*sin(u*PI)*(1-tension),tip.z+(b.z-tip.z)*u);
   }
   a.needsUpdate=true;
   return stage==="bite"?"Bite! Set hook":stage==="fight"?(tension>.75?"Ease off":"Reel")+" · "+Math.floor(progress*100)+"% · Tension "+Math.round(tension*100)+"%":stage==="caught"?"Release trout":"Watch the float · Cancel";
 }
 return {get active(){return !!stage},cast,strike,update,end};
}
