import {THREE as T,stage,patch,RoundedBoxGeometry,Buffers} from "/lib/three-kit.js";

function landscape(){
  const c=document.createElement("canvas");c.width=768;c.height=960;
  const g=c.getContext("2d");
  const sky=g.createLinearGradient(0,0,0,960);
  sky.addColorStop(0,"#fdb89e");sky.addColorStop(.63,"#ffedc2");sky.addColorStop(1,"#fffbef");
  g.fillStyle=sky;g.fillRect(0,0,768,960);
  g.fillStyle="#fff9d8";g.beginPath();g.arc(532,350,106,0,7);g.fill();
  for(const [i,col] of ["#dcacd6","#b18cd2","#8267bb","#665098"].entries()){
    g.fillStyle=col;g.beginPath();g.moveTo(0,960);
    for(let x=0;x<=768;x+=2)g.lineTo(x,558+90*i+Math.sin(i*2.5+x*.006)*83+Math.cos(x*.011)*21);
    g.lineTo(768,960);g.fill();
  }
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export async function enter(box,signal,state){
  const S=stage(box,{signal,alpha:true,fov:38,exposure:1.13});
  if(!S)return;
  const {scene,camera,renderer}=S;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  scene.add(new T.HemisphereLight(0xfff3ed,0xd1b6e8,1.87));
  const sun=new T.DirectionalLight(0xffe1b7,2.38);
  sun.position.set(-4,7,4);sun.castShadow=true;
  sun.shadow.mapSize.setScalar(S.small?1024:2048);
  Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-6,top:7,near:.1,far:22});
  sun.shadow.normalBias=.009;sun.shadow.bias=-.00016;sun.shadow.radius=4;
  scene.add(sun);
  const mat=color=>new T.MeshStandardMaterial({color,roughness:.86});
  const wall=mat(0xc8aff2),trim=mat(0x9877d6),wood=mat(0xb2683e),oak=mat(0xffbd79),violet=mat(0x6131d4),lilac=mat(0x9a73ee);
  const apricot=mat(0xff924d),butter=mat(0xffc86d),cream=mat(0xfff1d4),jade=mat(0x257563),mint=mat(0x5aab82),soil=mat(0x492439);
  const batches=new Map();
  function put(m,g,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=.035,rx=0,ry=0,rz=0){
    put(m,new RoundedBoxGeometry(w,h,d,3,r),x,y,z,rx,ry,rz);
  }
  function disc(m,x,y,z,r,h,r2=r){put(m,new T.CylinderGeometry(r,r2,h,48),x,y,z)}
  function ball(m,x,y,z,w,h,d,ry=0,rz=0){
    const g=new T.SphereGeometry(1,24,16);g.scale(w,h,d);put(m,g,x,y,z,0,ry,rz);
  }
  function shadow(x,y,z,w,d,s=.51){
    const spot=patch(w,d,s,"62,26,74");spot.position.set(x,y,z);scene.add(spot);
  }
  function arch(r,h,d,m,z,y=0){
    const shape=new T.Shape();
    shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,h);
    shape.absarc(0,h,r,0,Math.PI,false);shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:d,curveSegments:50,bevelThickness:.048,bevelSize:.048,bevelSegments:4});
    put(m,g,0,y,z);
  }
  arch(3.87,2.94,.28,trim,-2.52);arch(3.73,2.94,.18,wall,-2.22);
  block(trim,0,-.17,.08,7.94,.4,4.94,.19);
  block(oak,0,.03,.08,7.86,.16,4.85,.078);
  for(let i=-8;i<=8;i++)block(wood,.45*i,.11,.09,.009,.008,4.6,0);
  shadow(0,.115,-1.52,8,1.6);
  disc(cream,0,.128,.32,2.23,.035);
  for(const r of [1.76,1.85,2.1])put(butter,new T.TorusGeometry(r,.015,6,96),0,.15,.32,Math.PI/2);
  // Recessed picture window with an arched frame and a painted valley.
  arch(1.51,1.88,.15,cream,-1.99,2.18);

  // Shape the window texture to the inner curve.
  const windowShape=new T.Shape();
  windowShape.moveTo(-1.37,-1.58);windowShape.lineTo(1.37,-1.58);windowShape.lineTo(1.37,.21);
  windowShape.absarc(0,.21,1.37,0,Math.PI);windowShape.closePath();
  const valley=new T.Mesh(new T.ShapeGeometry(windowShape,48),new T.MeshBasicMaterial({map:landscape(),toneMapped:false}));
  valley.position.set(0,3.96,-1.76);
  const uv=valley.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.74+.5,uv.getY(i)/3.16+.5);
  scene.add(valley);
  block(cream,0,3.94,-1.7,.085,3.26,.08);
  block(cream,0,3.66,-1.7,2.84,.077,.085);
  block(cream,0,2.26,-1.72,3.33,.14,.6,.065);
  function plant(x,y,z,k){
    disc(apricot,x,y+.26*k,z,.31*k,.51*k,.22*k);
    disc(butter,x,y+.49*k,z,.345*k,.088*k);
    disc(soil,x,y+.54*k,z,.29*k,.01);
    for(let i=0;i<12;i++){
      const a=i*2.4,u=.22+Math.sin(i*4)*.12;
      ball(i%3?jade:mint,x+Math.cos(a)*k*u,y+k*(.82+.15*Math.cos(i*5)),z-Math.sin(a)*k*u,.155*k,.44*k,.056*k,a,-.24-u*2);
    }
  }
  plant(-1.14,2.34,-1.5,.5);
  plant(-3.08,.12,1.13,1.28);shadow(-3.08,.119,1.13,1.3,1.05);
  for(const side of [-1,1]){
    const x=1.62*side,a=-side*.34;
    function chair(m,dx,y,z,w,h,d,r,rx=0,rz=0){
      block(m,x+dx*Math.cos(a)+z*Math.sin(a),y,.34+z*Math.cos(a)-dx*Math.sin(a),w,h,d,r,rx,a,rz);
    }
    shadow(x,.154,.42,2.8,2.8,.7);
    for(const leg of [-1,1])for(const z of [-.57,.57])chair(wood,leg*.67,.39,z,.15,.58,.15,.06,0,-leg*.1);
    chair(violet,0,.71,0,1.99,.47,1.71,.2);
    chair(violet,0,1.55,-.69,1.98,1.99,.58,.29,-.14);
    chair(lilac,0,1.04,.13,1.62,.35,1.56,.17);
    for(const arm of [-1,1])chair(violet,arm*.87,1.19,.06,.47,1.28,1.77,.23);
    chair(side>0?apricot:butter,side*.12,1.63,-.09,.91,.91,.33,.16,-.27,-side*.23);
    chair(side>0?butter:apricot,side*.15,1.65,.08,.136,.136,.07,.034,-.27);
  }
  // A low table, two cups and a little stack of books.
  shadow(0,.155,1.47,1.76,1.45,.62);
  disc(wood,0,.54,1.47,.22,.78,.39);
  disc(oak,0,.97,1.47,.745,.14);
  disc(wood,0,.91,1.47,.736,.04);
  for(const s of [-1,1]){
    disc(cream,s*.35,1.056,1.54,.181,.03);
    disc(cream,s*.35,1.17,1.54,.119,.204,.1);
    disc(wood,s*.35,1.274,1.54,.102,.009);
    put(cream,new T.TorusGeometry(.065,.019,8,22),s*.474,1.18,1.54);
  }
  plant(0,1.04,1.21,.37);
  block(wood,-2.54,3.2,-1.71,1.47,.095,.49);
  for(let i=0;i<5;i++){
    const h=.49+.18*Math.sin(i*4);
    block([jade,cream,apricot,violet,butter][i],-2.96+i*.176,3.25+h/2,-1.7,.154,h,.29,.017,0,0,i===4?.18:0);
  }
  disc(wood,2.96,.19,-.72,.43,.15);
  disc(wood,2.96,1.99,-.72,.055,3.56);
  disc(new T.MeshBasicMaterial({color:0xffe1a8}),2.96,3.35,-.72,.34,.79,.69);
  disc(cream,2.96,2.96,-.72,.69,.06);
  const glow=new T.PointLight(0xffb54f,5,3.6);glow.position.set(2.96,2.81,-.78);scene.add(glow);
  for(const [m,parts] of batches){
    const mesh=new T.Mesh(Buffers.mergeGeometries(parts),m);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
    parts.forEach(part=>part.dispose());
  }
  let prev="";
  S.frame=()=>{
    const {progress:p,turn}=state;
    const key=[p,turn,S.w,S.h,state.mobile].join("/");
    if(prev===key)return false;
    prev=key;
    const mobile=state.mobile;
    const mix=T.MathUtils.lerp;
    const u=T.MathUtils.smootherstep(p,0,1);
    const center=1-T.MathUtils.smootherstep(p,0,.6);
    const aspect=S.wide;
    const start=state.single?14.4:mobile?Math.max(14/aspect,25.6):Math.max(27/aspect,13.9);
    const end=state.single?Math.max(4.68,5.8/aspect):Math.min(6.2,Math.max(3.6,6.4/aspect));
    camera.position.set(turn+Math.sin(p*6.28)*.52,mix(5.35,1.94,u),start*Math.pow(end/start,u));
    camera.lookAt(0,mix(2.84,1.95,u),0);
    camera.fov=mix(38,58,u);
    const x=state.single||mobile?0:-.233*center;
    const y=state.single?0:mobile?-.20*center:0;
    camera.setViewOffset(S.w,S.h,x*S.w,y*S.h,S.w,S.h);
    return true;
  };
  await S.go();
}
