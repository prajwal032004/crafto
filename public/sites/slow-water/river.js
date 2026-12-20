import {THREE as T,Reflector,RoundedBoxGeometry,Buffers,stage,patch} from "/lib/three-kit.js";

let seed=9382;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function paint(w,h,draw){
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  draw(canvas.getContext("2d"),w,h);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return map;
}
function shore(c,w,h){
  const sky=c.createLinearGradient(0,0,0,h);
  ["#4c9d9b","#97c8af","#ffe4ab","#ffb574"].forEach((s,i)=>sky.addColorStop(i/3,s));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let j=0;j<360;j++){
    c.fillStyle="rgba(255,254,205,.067)";
    c.beginPath();c.ellipse(rand()*w,rand()*h*.68,rand()*165,rand()*6,0,0,7);c.fill();
  }
  const sun=c.createRadialGradient(w*.61,h*.76,24,w*.61,h*.76,320);
  sun.addColorStop(0,"#fffadd");sun.addColorStop(.004,"#ffe19cb5");sun.addColorStop(1,"#ffdb9300");
  c.fillStyle=sun;c.fillRect(0,0,w,h);
  function palm(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    c.rotate(rand()*.55-.275);
    c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-13,-70,-2,-139);c.lineTo(2,-139);c.quadraticCurveTo(-6,-70,4,0);c.fill();
    c.translate(0,-139);
    for(let j=0;j<11;j++){
      c.save();c.rotate(-2.45+j*.49+rand()*.18);c.scale(.72+rand()*.48,.76+rand()*.5);
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-51,67,-49);
      for(let k=36;k>=0;k--){
        const a=k/36;
        const u=28*a+39*a*a,v=-102*a+53*a*a;
        c.lineTo(u+rand()*4,v+Math.sin(a*3.14)*(8+rand()*15));c.lineTo(u,v+2);
      }
      c.fill();c.restore();
    }
    c.restore();
  }
  for(let j=0;j<3;j++){
    const colors=[["#97ad84","#9bad87"],["#537d60","#618767"],["#214f40","#305d40"]];
    for(let x=-5;x<w+10;x+=5){
      const y=h-52+j*22;
      c.fillStyle=colors[j][rand()>.6?0:1];
      if(rand()<.074)palm(x,y,(.19+j*.29)*(.6+rand()));
      c.beginPath();c.arc(x,y,8+rand()*21,0,7);c.fill();c.fillRect(x,y,7,60);
    }
  }
}
export async function create(box,signal,state){
  const S=stage(box,{signal,fov:48,exposure:1.09});
  if(!S)return;
  const {scene,camera}=S;
  // Only the camera moves, so one shadow map covers the entire trip.
  S.renderer.shadowMap.autoUpdate=false;
  S.renderer.shadowMap.needsUpdate=true;
  scene.background=new T.Color("#92c4ae");
  const skyMap=paint(4096,1024,shore);
  const sky=new T.Mesh(new T.CylinderGeometry(83,83,130,160,1,true),new T.MeshBasicMaterial({map:skyMap,side:T.DoubleSide,toneMapped:false}));
  sky.position.y=64.9;sky.rotation.y=.48;scene.add(sky);
  const sun=new T.DirectionalLight(0xffdd9b,3.1);
  sun.position.set(9,8,5);sun.castShadow=true;
  sun.shadow.mapSize.setScalar(S.small?1024:2048);
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:34});
  sun.shadow.normalBias=.018;sun.shadow.bias=-.00018;
  scene.add(sun,new T.HemisphereLight(0xfff4dd,0x975b39,1.55));
  const shader=Reflector.ReflectorShader;
  const water=new Reflector(new T.PlaneGeometry(190,190),{
    textureWidth:S.small?384:768,textureHeight:512,clipBias:.002,
    shader:{...shader,uniforms:{...shader.uniforms,clock:{value:0}},
      fragmentShader:"uniform float clock;\n"+shader.fragmentShader.replace("vec4 base = texture2DProj( tDiffuse, vUv );",`
        vec2 uv=vUv.xy/vUv.w;
        float y=uv.y*800.;
        float r=sin(y+4.*sin(y*.4+uv.x*53.+clock)+clock)*.45+sin(y*2.3+uv.x*19.-clock)*.35+sin(y*.48+uv.x*14.+clock)*.2;
        vec4 base=texture2D(tDiffuse,uv+vec2(.004,.017)*r);
      `).replace("blendOverlay( base.rgb, color )","mix(base.rgb,vec3(.018,.18,.15),.39)+.045*r+.35*smoothstep(.86,1.,r)") }
  });
  water.rotation.x=-Math.PI/2;scene.add(water);
  signal.addEventListener("abort",()=>water.getRenderTarget().dispose());
  const mat=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:.79,side:T.DoubleSide});
  const plank=paint(512,512,c=>{
    c.fillStyle="#b56832";c.fillRect(0,0,512,512);
    for(let i=0;i<2600;i++){
      c.fillStyle=rand()>.5?"#ffbe7333":"#52280d35";
      c.fillRect(rand()*512,rand()*512,rand()*160,rand()*2);
    }
    c.fillStyle="#381c0e";for(let j=0;j<8;j++)c.fillRect(0,j*64,512,2);
  });
  const reed=paint(512,512,c=>{
    for(let x=0;x<512;x+=8)for(let y=0;y<512;y+=4){
      c.fillStyle=`hsl(${31+rand()*10} 53% ${38+rand()*30}%)`;c.fillRect(x,y,8,4);
      c.fillStyle="#38240555";c.fillRect(x,y,8,1);
    }
  });reed.repeat.set(6,3);
  const timber=mat(0xffd7a3,plank), roof=mat(0xffedbb,reed), teak=mat(0x65331e), rim=mat(0x371f15), brass=mat(0xd9973c);
  const linen=mat(0xfff0cd), leaf=mat(0x135746), orange=mat(0xcb5929), straw=mat(0xd6a463);
  const groups=new Map(),green=mat(0x648332),bulb=new T.MeshBasicMaterial({color:0xffec95});
  function add(g,m,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  }
  function pole(m,x,y,z,r,h,rx=0,rz=0){add(new T.CylinderGeometry(r,r,h,16),m,x,y,z,rx,0,rz)}
  function tube(m,pts,r){add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),36,r,8,false),m,0,0,0)}
  // Tapered hull planks rise to a curved prow at either end.
  for(const side of [-1,1]){
    const rail=(y,w)=>[[-10,.02,1.35],[-9.2,1,.4],[-7,2.21,0],[0,2.38,0],[6.6,2.21,0],[8.9,1,.38],[10,.02,1.55]].map(([z,x,h])=>[side*x*w,y+h,z]);
    for(let j=0;j<9;j++)tube(j===7?brass:j%2?rim:teak,rail(-.32+j*.15,.85+j*.02),.096);
    tube(rim,rail(1.01,1.03),.1);
    for(let z=-6;z<=6;z+=2){
      pole(teak,side*2.09,2,z,.075,2.22);
      for(const y of [1.2,2.69,2.77])pole(brass,side*2.09,y,z,.082,.045);
    }
    for(let z=-5;z<0;z+=2){
      block(timber,side*2.09,1.53,z,.1,1.2,2);
      block(teak,side*2.09,2.93,z,.12,.18,2);
      for(let n=0;n<6;n++)block(teak,side*2.09,2.36,z-.81+n*.32,.06,1.04,.035);
    }
    block(teak,side*2.13,1.48,3,.12,.12,6);
    for(let i=0;i<17;i++)pole(teak,side*2.13,1.21,.25+i*.34,.028,.52);
    block(timber,side*1.51,1.96,0,1.38,2.12,.15);
    block(rim,side*.81,2,0,.14,2.2,.25);
    for(let j=0;j<7;j++)block(linen,side*(.88+.058*j),2,.135+.048*Math.cos(j*2.7),.093,2.14,.1,.04);
    block(teak,side*1.58,1.22,3.4,1, .52,3.92,.065);
    block(linen,side*1.53,1.57,3.4,1.08,.26,3.92,.11);
    block(linen,side*1.94,1.94,3.4,.25,.82,3.92,.12,0,0,-side*.12);
    for(let j=0;j<3;j++)block([leaf,orange,straw][j],side*1.67,2.01,2+j*1.34,.32,.68,.72,.14,.12,j*.08,-side*.29);
  }
  block(timber,0,.89,0,4.38,.16,13.85);
  for(const s of [-1,1])for(let i=0;i<14;i++)block(teak,0,.94,s*(7+i*.16),4.26-i*.275,.09,.17);
  const arch=(z,r=2.33)=>Array.from({length:19},(_,j)=>{const a=j*Math.PI/18;return [Math.cos(a)*r,2.94+Math.sin(a)*1.31,z]});
  const canopy=new T.CylinderGeometry(2.34,2.34,13.16,48,1,true,-Math.PI/2,Math.PI);
  canopy.rotateX(-Math.PI/2);canopy.scale(1,.56,1);add(canopy,roof,0,2.94,0);
  for(let j=-8;j<=8;j++)tube(j%2?teak:rim,arch(j*.814),.062);
  for(let j=-6;j<=6;j++){
    const a=j*Math.PI/14;
    pole(teak,2.28*Math.sin(a),2.92+1.26*Math.cos(a),0,.038,13.15,Math.PI/2);
  }
  for(const s of [-1,1]){
    block(rim,s*2.28,2.95,0,.19,.2,13.27);
    for(let n=0;n<6;n++)block(straw,s*2.33,2.84+n*.074,0,.07,.062,13.23);
    block(teak,s*1.12,3.05,0,2.25,.25,.22);
    block(timber,s*1.1,1.85,-5.87,2.2,1.95,.16);
    block(rim,s*1.09,1.4,-4.4,.12,.82,2.6);
    pole(teak,s*1.59,1.34,-4.9,.45,.74);
    pole(brass,s*1.59,1.76,-4.9,.32,.08);
    block(linen,s*.52,1.96,-5,1,.35,.76,.16,.35);
    block(leaf,s*.46,2.1,-4.7,.67,.58,.27,.115,-.32);
    for(const z of [-4.85,2.15,5.55]){
      const x=s*1.46;
      pole(rim,x,3.28,z,.016,.92);
      pole(straw,x,2.93,z,.208,.39);
      for(let i=0;i<7;i++)pole(teak,x,2.74+i*.062,z,.213,.017);
      pole(bulb,x,2.71,z,.154,.08);
    }
  }
  block(teak,0,1.93,-5.68,2.53,1.88,.12,.06);
  block(linen,0,1.52,-4.38,2.25,.58,2.62,.13);
  block(leaf,0,1.78,-3.59,2.29,.17,1.01,.08);
  for(let i=0;i<3;i++)block(straw,0,1.868,-3.42+i*.063,2.13,.014,.026);
  block(roof,0,.99,-2.35,3.5,.025,2.65);
  block(roof,0,.99,3.42,1.99,.03,3.87);
  pole(teak,0,1.24,3.23,.23,.51);pole(timber,0,1.54,3.23,.71,.12);
  for(const x of [-.35,.37]){
    pole(linen,x,1.61,3.24,.16,.022);pole(linen,x,1.7,3.24,.097,.17);pole(rim,x,1.79,3.24,.08,.005);
  }
  for(const [x,y,z] of [[0,1.6,3.09],[-1.5,1.8,-4.9],[1.6,.98,5.94],[-1.6,.98,5.94]]){
    const k=x===0?.36:1;
    add(new T.CylinderGeometry(.21*k,.16*k,.4*k,24),orange,x,y+.2*k,z);
    for(let j=0;j<15;j++){
      const a=j*2.4,r=(.14+rand()*.25)*k;
      const g=new T.SphereGeometry(1,9,7);g.scale(.09*k,.41*k,.033*k);g.rotateZ(-.9+rand()*.62);g.rotateY(a);
      add(g,j%3?leaf:green,x+Math.cos(a)*r,y+.62*k,z-Math.sin(a)*r);
    }
  }
  for(const [m,parts] of groups){
    const mesh=new T.Mesh(Buffers.mergeGeometries(parts),m);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
    parts.forEach(g=>g.dispose());
  }
  for(const z of [3.23,-4.45]){
    const light=new T.PointLight(0xffb552,7,5);light.position.set(0,3.36,z);scene.add(light);
    const shade=patch(3.4,4,.64);shade.position.set(0,1.01,z);scene.add(shade);
  }
  let prev="";
  const view=new T.Vector3();
  S.frame=()=>{
    const {progress:p,look}=state;
    const key=[p,look,S.wide].join("/");
    if(key===prev)return false;
    prev=key;
    water.material.uniforms.clock.value=p*14+look*.6;
    const narrow=Math.min(1,Math.max(0,(1.4-S.wide)/.9));
    const stops=[
      [0,15+10*narrow,4.15,15+17*narrow,-1.14,4.5+1.25*narrow,1.14,46],
      [.25,5,3.26,16.5+5*narrow,0,2.34,3,49],
      [.43,0,3.28,8.8,0,2.12,1,56],
      [.61,0,2.55,5.8,0,1.95,1,64],
      [.78,0,2.39,1.54,0,2.14,-4,65],
      [1,0,2.51,-1.2,0,1.99,-4.5,66+12*narrow]
    ];
    let i=1;while(i<stops.length-1&&p>stops[i][0])i++;
    const a=stops[i-1],b=stops[i],u=T.MathUtils.smootherstep(p,a[0],b[0]);
    const f=j=>T.MathUtils.lerp(a[j],b[j],u);
    camera.position.set(f(1),f(2),f(3));
    view.set(f(4)+look*(1+p),f(5),f(6));camera.lookAt(view);
    camera.fov=f(7);camera.updateProjectionMatrix();
    return true;
  };
  await S.go();
}
