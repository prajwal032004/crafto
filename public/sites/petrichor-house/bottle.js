import {THREE as T,stage,softboxes} from "/lib/three-kit.js";

function label(name,index) {
  const c=document.createElement("canvas");
  c.width=1024;c.height=830;
  const ctx=c.getContext("2d");
  ctx.fillStyle="#f8f3dd";ctx.fillRect(0,0,1024,830);
  ctx.strokeStyle="#927545";ctx.lineWidth=3;
  ctx.strokeRect(26,26,972,778);
  ctx.fillStyle="#263123";ctx.textAlign="center";
  ctx.font="55px Georgia";ctx.fillText("P E T R I C H O R",512,135);
  ctx.font="34px Georgia";ctx.fillText("H O U S E",512,195);
  ctx.beginPath();
  for(let i=-2;i<=2;i++){
    ctx.moveTo(512,385);
    ctx.quadraticCurveTo(475+i*60,310,512+i*70,247+Math.abs(i)*26);
    ctx.quadraticCurveTo(549+i*60,310,512,385);
  }
  ctx.stroke();
  ctx.font="italic 126px Georgia";ctx.fillText(name,512,545,905);
  ctx.font="36px Georgia";ctx.fillText("N° 0"+(index+1)+"    —    EAU DE PARFUM",512,657);
  ctx.fillText("50 ml      /      1.69 fl oz",512,740);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export async function setup(box,signal,state,names){
  const S=stage(box,{signal,alpha:true,shadows:false,fov:28});
  if(!S)return;
  const {scene,camera}=S;
  camera.position.set(0,1,13.5);camera.lookAt(0,0,0);
  scene.environment=softboxes(S.renderer,[
    {at:[-4,3,3],size:[2,7],power:5,colour:"#fff5dc"},
    {at:[4,1,2],size:[.6,8],power:4,colour:"#ffffff"},
    {at:[0,5,-2],size:[6,4],power:3,colour:"#fff7df"}
  ],"#5c503a");
  const flask=new T.Group();scene.add(flask);
  const add=(g,m,y=0,parent=flask)=>{
    const mesh=new T.Mesh(g,m);mesh.position.y=y;parent.add(mesh);return mesh;
  };
  const lathe=points=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),128);
  const gold=new T.MeshStandardMaterial({color:0xefc682,metalness:.93,roughness:.23});
  const dark=new T.MeshStandardMaterial({color:0x312513,roughness:.55});
  const shades=["#974520","#677530","#629595","#a66481"];
  // Analytic studio reflections, a thick clear heel and a meniscus at the shoulder.
  const glass=new T.ShaderMaterial({
    uniforms:{ink:{value:new T.Color()}},
    vertexShader:`
      varying vec3 n,v,p;
      void main(){
        p=position;
        n=normalMatrix*normal;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        v=-eye.xyz;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 n,v,p;
      uniform vec3 ink;
      float band(float x,float a,float w){return exp(-pow(abs((x-a)/w),2.));}
      void main(){
        vec3 N=normalize(n);
        float rim=1.-abs(dot(N,normalize(v)));
        float x=N.x,y=p.y;
        float volume=smoothstep(-2.68,-2.61,y)*(1.-smoothstep(1.12,1.15,y));
        vec3 clear=mix(vec3(.81,.78,.58),vec3(.12,.11,.045),.52+.37*sin(19.*y+2.*x));
        vec3 body=mix(ink*.24,ink*1.55+vec3(.28,.19,.045),.47+.46*cos(4.*x+.5*y));
        body+=vec3(.52,.35,.14)*band(y,-2.45,.19);
        body*=1.-.83*band(abs(x),.895,.049);
        vec3 col=mix(clear,body,volume);
        col*=1.-.84*band(y,1.11,.028)-.67*band(y,-2.68,.035);
        col+=vec3(1.,.89,.66)*(.38*band(y,1.16,.024)+.5*band(y,-2.84,.039));
        col=mix(col,vec3(.024,.017,.01),smoothstep(.42,.82,rim));
        float gloss=.71*band(x,-.69,.09)+.25*band(x,-.54,.014)+.91*band(x,.81,.025)+.17*band(x,.62,.11);
        gloss+=.65*band(abs(x),.965,.011)+.88*band(N.y,.58,.13)+.33*band(N.y,-.47,.14);
        col+=vec3(1.,.97,.83)*gloss;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  add(lathe([[0,-2.98],[1.21,-2.98],[1.35,-2.94],[1.43,-2.83],[1.45,-2.68],[1.45,1.16],[1.43,1.32],[1.35,1.45],[1.19,1.52],[.63,1.57],[.55,1.65],[.54,1.82],[0,1.82]]),glass);
  const paper=new T.MeshBasicMaterial({toneMapped:false});
  add(new T.CylinderGeometry(1.456,1.456,1.94,72,1,true,-.86,1.72),paper,-.66);
  add(lathe([[0,1.73],[.58,1.73],[.62,1.77],[.62,2.12],[.6,2.16],[.41,2.16],[.41,2.22],[0,2.22]]),gold);
  const ring=(r,y,h,m)=>add(new T.CylinderGeometry(r,r,h,96),m,y);
  ring(.625,1.85,.025,dark);ring(.18,2.34,.37,gold);
  const pump=new T.Group();scene.add(pump);
  add(lathe([[0,0],[.405,0],[.43,.025],[.43,.51],[.4,.54],[0,.54]]),gold,0,pump);
  const nozzle=new T.Vector3(-.88,0,.475).normalize();
  for(const [radius,depth,mat] of [[.118,.415,dark],[.083,.435,gold],[.046,.45,dark]]){
    const port=add(new T.CylinderGeometry(radius,radius,.04,32),mat,0,pump);
    port.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),nozzle);
    port.position.copy(nozzle).multiplyScalar(depth);port.position.y=.29;
  }
  const count=2250,coords=new T.BufferAttribute(new Float32Array(count*3),3);
  const particles=new T.BufferGeometry();particles.setAttribute("position",coords);
  const seeds=Array.from({length:count},()=>[Math.random(),Math.random(),Math.random()*6.283,Math.random()]);
  const sprite=document.createElement("canvas");
  sprite.width=sprite.height=32;
  const ctx=sprite.getContext("2d");
  const grad=ctx.createRadialGradient(16,16,0,16,16,16);
  grad.addColorStop(0,"white");grad.addColorStop(.48,"#ffffffa0");grad.addColorStop(1,"#ffffff00");
  ctx.fillStyle=grad;ctx.fillRect(0,0,32,32);
  const material=new T.PointsMaterial({map:new T.CanvasTexture(sprite),toneMapped:false,color:0xffffff,size:.036,transparent:true,opacity:0,depthWrite:false});
  const mist=new T.Points(particles,material);mist.frustumCulled=false;scene.add(mist);
  let last="",active=-1;
  S.frame=()=>{
    const {index,angle,spray:t}=state;
    const key=[index,angle,t].join("/");
    if(key===last)return false;
    last=key;
    if(active!==index){
      active=index;
      paper.map?.dispose();
      paper.map=label(names[index],index);paper.needsUpdate=true;
      glass.uniforms.ink.value.set(shades[index]);
    }
    flask.rotation.y=angle;
    pump.position.y=2.42-.19*Math.sin(Math.min(t*4,1)*Math.PI);
    mist.visible=t>0&&t<1;
    if(mist.visible){
      seeds.forEach(([lag,speed,a,r],i)=>{
        const u=t-lag*.26;
        if(u<0){coords.setXYZ(i,0,0,0);return;}
        const d=3.05*(1-Math.exp(-u*3))*(.36+.64*speed);
        coords.setXYZ(i,-.4-d,pump.position.y+.29+d*(.24*Math.sin(a)*r-.13)-u*u*.62,.24+d*(.46+.28*Math.cos(a)*r));
      });
      coords.needsUpdate=true;
      material.opacity=.88*(1-t);
      material.size=.049+t*.082;
    }
    return true;
  };
  await S.go();
}
