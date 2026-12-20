import { THREE as T, stage, softboxes, RoundedBoxGeometry } from "/lib/three-kit.js";

export async function icons(box,signal,state) {
  const S=stage(box,{signal,alpha:true,shadows:false,fov:32,exposure:1.22});
  if(!S)return;
  const {scene,camera}=S;
  camera.position.z=12.5;
  scene.environment=softboxes(S.renderer,[
    {at:[-5,4,2],size:[2,9],power:5},
    {at:[1,6,-2],size:[9,4],power:4},
    {at:[4,1,2],size:[.8,9],power:4},
    {at:[-2,-4,1],size:[6,2],power:2,colour:"#ff7431"},
    {at:[2,-3,-3],size:[4,1],power:3},
    {at:[-2,1,5],size:[5,2],power:1.3}
  ],"#403e44");
  scene.add(new T.HemisphereLight(0xfff8ef,0xf54c1b,.68));
  const silver=new T.MeshStandardMaterial({color:0xe8e5e2,metalness:.93,roughness:.22});
  const steel=new T.MeshStandardMaterial({color:0x47454b,metalness:.9,roughness:.24});
  const orange=new T.MeshStandardMaterial({color:0xff500c,metalness:.32,roughness:.24,emissive:0x9b2000,emissiveIntensity:.42});
  const groups=Array.from({length:6},()=>{
    const g=new T.Group();scene.add(g);return g;
  });
  function mesh(i,material,geometry,x,y,z){
    const part=new T.Mesh(geometry,material);
    part.position.set(x,y,z);groups[i].add(part);return part;
  }
  function slab(i,m,x,y,z,w,h,d,r=.14){
    return mesh(i,m,new RoundedBoxGeometry(w,h,d,4,r),x,y,z);
  }
  function form(i,m,points,depth,x,y,z){
    const outline=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    return mesh(i,m,new T.ExtrudeGeometry(outline,{depth,bevelSegments:5,bevelSize:.075,bevelThickness:.09}),x,y,z-depth/2);
  }
  function sphere(i,m,x,y,z,r){mesh(i,m,new T.SphereGeometry(r,40,24),x,y,z)}
  // Design layers with an inset layout grid.
  for(const [level,m] of [steel,silver,orange].entries()){
    slab(0,m,0,(level-1)*1.22,0,4.2,.46,4.2,.19);
  }
  slab(0,steel,0,1.46,-1.42,3.46,.06,.32);
  slab(0,steel,-1.36,1.46,.36,.74,.06,2.56);
  slab(0,silver,.53,1.47,.36,2.37,.12,2.56);
  // Development brackets.
  for(const s of [-1,1]){
    const bracket=form(1,silver,[[0,1.75],[.47,1.27],[-.85,0],[.47,-1.27],[0,-1.75],[-1.86,0]],.66,s*1.6,0,0);
    if(s===1)bracket.rotation.y=Math.PI;
  }
  slab(1,orange,0,0,.15,.7,4.7,.68).rotation.z=-.32;
  // Landing page pointer and click rings.
  form(2,orange,[[-1.52,2],[-1.29,-1.94],[-.33,-1.04],[.64,-2.48],[1.41,-1.96],[.39,-.55],[1.78,-.42]],.68,.25,.1,.6);
  for(const r of [1.1,1.86])mesh(2,silver,new T.TorusGeometry(r,.16,20,72),-1.08,1.02,-.45);
  // Business skyline.
  for(const [j,h] of [2.9,4.85,3.74].entries()){
    const x=(j-1)*1.68,z=j===1?-.4:.3;
    slab(3,j===1?orange:silver,x,h/2-2.3,z,1.59,h,1.59);
    for(let n=0;n<Math.floor(h/.66);n++)slab(3,steel,x,h-2.75-n*.64,z+.8,1.05,.18,.08);
  }
  // Two halves of a refresh symbol.
  for(const s of [-1,1]){
    const a=s===1?0:Math.PI,m=s===1?orange:silver;
    mesh(4,m,new T.TorusGeometry(2,.39,24,64,2.32),0,0,0).rotation.z=a+.12;
    form(4,m,[[-.97,0],[.97,0],[0,-1.05]],.65,2*s,.26*s,0).rotation.z=a;
  }
  // Consultation speech bubbles.
  for(const s of [-1,1]){
    const m=s===1?orange:silver;
    slab(5,m,s*.77,-s*.72,s*.47,4.1,2.63,.87,.42);
    form(5,m,[[-.63,0],[.62,0],[.62*s,-.94]],.4,s*1.71,-s*.72-1.13,s*.47);
    for(let j=-1;j<=1;j++)sphere(5,steel,s*.77+j*.84,-s*.72,s*.47+.38,.23);
  }
  const angles=[[.48,-.66,-.14],[-.22,-.32,.13],[.12,-.35,.12],[.31,-.46,0],[.18,-.44,.18],[.11,-.38,-.11]];
  let last="";
  S.frame=()=>{
    const {index,x,y,progress,spin}=state;
    const key=[index,x,y,progress,spin].join("/");
    if(key===last)return false;
    last=key;
    groups.forEach((g,i)=>g.visible=i===index);
    const g=groups[index],a=angles[index];
    g.rotation.set(a[0]+x+progress*.33,a[1]+y+progress*1.36+spin,a[2]+progress*.18);
    g.scale.setScalar((index === 5 ? .86 : .97)*(1-Math.abs(spin)*.17));
    g.position.y=index === 5 ? .38 : index === 0 ? .16 : 0;
    return true;
  };
  await S.go();
}
