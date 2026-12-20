import { THREE as T, stage, softboxes, Buffers } from "/lib/three-kit.js";

function surface(w,h,draw) {
  const canvas=document.createElement("canvas");
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext("2d"),w,h);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}
function willow() {
  return surface(384,2048,(c,w,h)=>{
    c.fillStyle="#f6dba2"; c.fillRect(0,0,w,h);
    for(let i=0;i<1400;i++){
      const x=(i*137.51)%w;
      c.beginPath(); c.moveTo(x,0);
      c.bezierCurveTo(x+10,450,x-18,1540,x+4,h);
      c.strokeStyle=i%3?"#9d5e1910":"#fff9df30";
      c.lineWidth=i%8===0?1.5:.45;
      c.stroke();
    }
    for(let x=12;x<w;x+=34) {
      c.strokeStyle="#9e61273d";c.lineWidth=2;
      c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x-12,920,x+4,h);c.stroke();
    }
    c.fillStyle="#d2a966";c.beginPath();c.moveTo(94,0);c.lineTo(192,770);c.lineTo(290,0);c.fill();
    c.fillStyle="#073d30";c.fillRect(16,258,352,579);
    c.fillStyle="#d8fa5b";c.fillRect(16,768,352,69);
    c.fillStyle="#f4f0df"; c.textAlign="center"; c.font="900 italic 173px Arial"; c.fillText("CD",182,552);
    c.font="bold 35px Arial"; c.fillText("COVER DRIVE",192,666);
    c.fillStyle="#11382d";c.font="bold 30px monospace";c.fillText("ACADEMY  /  01",192,814);
    c.fillRect(38,1698,308,6);c.fillRect(38,1890,308,6);
    c.font="900 italic 94px Arial"; c.fillText("XI",192,1822);
    c.font="bold 24px Arial"; c.fillText("WILLOW SERIES",192,1860);
  });
}
function leather() {
  return surface(1024,512,(c,w,h)=>{
    c.fillStyle="#d51a1d";c.fillRect(0,0,w,h);
    let seed=47;
    for(let i=0;i<42000;i++){
      seed=seed*16807%2147483647;
      const x=seed%w;
      seed=seed*16807%2147483647;
      c.fillStyle=i%2?"#ff93931c":"#70070b22";
      c.fillRect(x,seed%h,2,2);
    }
    for(let y=0;y<h;y+=10){
      c.strokeStyle="#600009bb";c.lineWidth=3;
      c.beginPath();c.moveTo(w/4,y);c.lineTo(w/4,y+8);c.stroke();
      c.beginPath();c.moveTo(3*w/4,y);c.lineTo(3*w/4,y+8);c.stroke();
    }
  });
}

export async function setup(root,signal) {
  const box=root.querySelector("[data-kit]");
  const S=stage(box,{signal,alpha:true,shadows:false,exposure:1.16,fov:32});
  if(!S) return;
  const {scene,camera}=S;
  scene.environment=softboxes(S.renderer,[
    {at:[-4,5,6],size:[3,4],power:5,colour:"#fff2cd"},
    {at:[4,1,2],size:[1,8],power:2.6,colour:"#eafaff"},
    {at:[0,5,-3],size:[6,3],power:3,colour:"#ffeabd"}
  ],"#52493c");
  scene.environmentIntensity=.48;
  const key=new T.DirectionalLight(0xfff3dd,2.45);
  key.position.set(-5,7,4);scene.add(key,new T.HemisphereLight(0xfff9ee,0xafb18a,.8));
  function group(parent){const g=new T.Group();parent.add(g);return g;}
  const kit=group(scene), bat=group(kit), ball=group(kit), stumps=group(kit);
  const finish=(color,roughness=.6,map=null)=>new T.MeshStandardMaterial({color,roughness,map});
  const wood=finish(0xe9ba7d), grip=finish(0x102a23), accent=finish(0xc2f737), ivory=finish(0xffefc9);
  function add(parent,geo,mat,x=0,y=0,z=0){
    const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const rod=(parent,mat,x,y,r,h)=>add(parent,new T.CylinderGeometry(r,r,h,36),mat,x,y);
  // The shoulder curves into the splice. The side material stays clear of the face decal.
  const profile=new T.Shape();
  profile.moveTo(-.48,-4.15);profile.quadraticCurveTo(0,-4.24,.48,-4.15);
  profile.quadraticCurveTo(.55,-4.15,.55,-4.02);profile.lineTo(.55,1.04);
  profile.quadraticCurveTo(.55,1.32,.16,1.44);profile.lineTo(-.16,1.44);
  profile.quadraticCurveTo(-.55,1.32,-.55,1.04);profile.lineTo(-.55,-4.02);
  profile.quadraticCurveTo(-.55,-4.15,-.48,-4.15);
  const blade=new T.ExtrudeGeometry(profile,{depth:.31,bevelSegments:5,bevelSize:.046,bevelThickness:.05,curveSegments:10});
  const p=blade.attributes.position,uv=blade.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/1.2+.5,(p.getY(i)+4.24)/5.72);
  add(bat,blade,[finish(0xffffff,.48,willow()),wood],0,0,-.155);
  rod(bat,wood,0,1.56,.144,.6);
  rod(bat,grip,0,2.97,.171,2.65);
  const grooves=[];
  for(let i=0;i<62;i++){
    const g=new T.TorusGeometry(.169,.012,6,32).rotateX(Math.PI/2+.055);
    grooves.push(g.translate(0,1.7+i*.041,0));
  }
  add(bat,Buffers.mergeGeometries(grooves),finish(0x244239));
  for(const y of [1.68,1.78,4.14,4.27])rod(bat,accent,0,y,.187,.056);
  rod(bat,grip,0,4.34,.199,.095);

  const r=1.04;
  add(ball,new T.SphereGeometry(r,80,56),finish(0xffffff,.31,leather()));
  const thread=[];
  for(let row=-3;row<=3;row++){
    const y=row*.035, radius=Math.sqrt(r*r-y*y);
    add(ball,new T.TorusGeometry(radius,.012,8,128).rotateX(Math.PI/2),finish(row?0x9e1414:0x700c0d));
    if(!row)continue;
    for(let i=0;i<70;i++){
      const t=(i+(row%2)*.18)*Math.PI/35;
      const stitch=new T.CapsuleGeometry(.009,.042,3,5);
      stitch.rotateZ(Math.PI/2+.14*Math.sign(row)).translate(0,y,radius+.012).rotateY(t);
      thread.push(stitch);
    }
  }
  add(ball,Buffers.mergeGeometries(thread),ivory);
  for(let i=-1;i<=1;i++){
    const x=i*.63;
    rod(stumps,wood,x,0,.142,5.9);
    for(const y of [2.52,2.64,-2.45])rod(stumps,grip,x,y,.144,.058);
    rod(stumps,ivory,x,2.8,.145,.13);
  }
  for(const x of [-.315,.315]){
    rod(stumps,wood,x,3.015,.054,.61).rotation.z=Math.PI/2;
    rod(stumps,ivory,x,3.015,.085,.33).rotation.z=Math.PI/2;
  }

  const state={ progress:0, turn:0, delivery:-1 };
  const single=box.dataset.object;
  if(single) for(const [name,g] of Object.entries({bat,ball,stumps}))g.visible=name===single;
  S.resize=()=>{
    camera.position.z=(single==="ball"?2.7:single==="stumps"?7:9.85)/(.5735*Math.min(1,S.wide));
    camera.lookAt(0,0,0);
  };
  S.resize();
  let last="";
  S.frame=()=>{
    const {progress:k,turn,delivery:t}=state;
    const signature=[k,turn,t].join("/");
    if(signature===last)return false;
    last=signature;
    kit.rotation.y=turn;
    stumps.position.set(single?0:1.37,single?0:-.1,single?0:-1.45);
    stumps.rotation.z=-.13;
    bat.position.set(single?0:-.65,single?0:.14,.08);
    bat.rotation.set(.11,-.31+k*.46,-.49-k*.22);
    ball.position.set(single?0:1.48,single?0:-2.06-k*.6,single?0:1.65);
    ball.rotation.set(.23+k*2,-.3,-.82+k*.7);
    if(t>=0){
      // Pitch, rebound into the blade, then follow through towards cover.
      const start=new T.Vector3(1.48,-2.06-k*.6,1.65);
      const bounce=new T.Vector3(.48,-3.36,1.35);
      const contact=new T.Vector3(-1.09,-1.29,1.13);
      if(t<.28)ball.position.lerpVectors(start,bounce,(t/.28)**2);
      else if(t<.52){
        const a=(t-.28)/.24;
        ball.position.lerpVectors(bounce,contact,a);
        ball.position.y+=.43*4*a*(1-a);
      }else{
        const a=(t-.52)/.48;
        ball.position.lerpVectors(contact,new T.Vector3(4.2,3.48,3.2),a);
        ball.position.y+=.48*4*a*(1-a);
      }
      const swing=Math.sin(t*Math.PI);
      bat.rotation.z+=swing*.83;bat.rotation.y+=swing*.32;
      ball.rotation.x+=t*11;ball.rotation.z-=t*6;
      ball.scale.setScalar(t>.9?Math.max(.001,(1-t)*10):1);
    }else ball.scale.setScalar(1);
    return true;
  };
  await S.go();
  if(signal.aborted)return;
  root.dispatchEvent(new CustomEvent("kit-ready",{detail:state}));
  return state;
}
