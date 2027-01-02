import {railway} from "./railway.js";
import {flock} from "./birds.js";
import {lakeside} from "./lake.js";
import {waterfall} from "./falls.js";
import {ecology,scan,unpack} from "./ecology.js";
import {THREE as T,model,texture,hdr,Reflector} from "/lib/three-kit.js";

const {sin,cos,abs,max,min,PI}=Math,clamp=T.MathUtils.clamp;
const channel=z=>17.7+2.5*Math.exp(-Math.pow((z-32)/2.9,2))+1.1*sin((z-32)*.54);
export const path=z=>9+6*sin((z-21)*.16);
export function ground(x,z){
 const hill=max(0,abs(x)-16,-z-10);
 const banks=max(0,abs(x)-48)*.38*clamp((z-43)/10,0,1)*clamp((83-z)/20,0,1)*(1+.25*sin(x*.6+z*.23));
 return banks-.04-clamp((z-21)*.43,0,17.2)+min(1,max(0,58-z)/10)*hill*(.35+.17*sin(x*.31)*cos(z*.32))-max(0,z-64)*.24;
}
export const pool=(x,z)=>x>-8&&x<4&&z>10&&z<19;
export async function grounds(S,home,state,signal,progress,initial){
 const {scene,camera,small}=S, time={value:0};
 const scans=Promise.all([scan("earth",48,48,.115),scan("trail",1,14,.14),scan("grit",1,18,.09),scan("ridge",45,4,4.2),scan("litter",2,14,.09),texture("/sites/loom-and-lintel/water.webp",false)]);
 const [sky,trees,pine]=await Promise.all([hdr("/sites/aster-residences/sky.hdr"),model("/sites/long-sunday/tree-aspen.glb"),model("/sites/karvane/tree-pine.glb")]);
 scene.environment=sky;
 const skyUniforms={sky:{value:sky},day:{value:.6},angle:{value:0},haze:{value:0},lightDir:{value:new T.Vector3()}};
 const dome=new T.Mesh(new T.SphereGeometry(365,48,32),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:skyUniforms,
   vertexShader:"varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:`uniform sampler2D sky;uniform float day,angle,haze;uniform vec3 lightDir;varying vec3 dir;
   void main(){
     vec3 n=normalize(dir);vec2 st=vec2(fract(atan(n.z,n.x)/6.283185+.5+angle),asin(max(.026,n.y))/.31415926*.1+.5);
     vec3 clouds=texture2D(sky,st).rgb;
     float horizon=pow(1.-abs(n.y),3.);
     float sun=clamp(dot(n,lightDir),0.,1.);
     vec3 col=clouds*day*vec3(1.,.9,.85)+vec3(.009,.017,.044);
     col+=vec3(1.,.44,.13)*(horizon*.7+pow(sun,17.)*1.9+pow(sun,750.)*8.)*smoothstep(.03,.26,day)*(1.-smoothstep(.55,1.,day));
     col=mix(col,vec3(.29,.33,.39)*day,haze);
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }));scene.add(dome);
 signal.addEventListener("abort",()=>sky.dispose());
 const sun=new T.DirectionalLight(0xffdca7,3),hemi=new T.HemisphereLight(0xfff2db,0xa39484,1);
 scene.add(sun,sun.target,hemi);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.1,far:110});
 sun.shadow.normalBias=.025;sun.shadow.bias=-.00018;
 const fog=scene.fog=new T.FogExp2(0xe5ccaf,.008);
 function surface(w,h,n,material,loc,colour){
   const geo=new T.PlaneGeometry(w,h,n,n),a=geo.attributes.position,colors=[];
   for(let i=0;i<a.count;i++){
     const v=loc(a.getX(i),-a.getY(i));a.setXYZ(i,...v);
     if(colour)colors.push(...colour(...v).toArray());
   }
   if(colour){geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));material.vertexColors=true}
   geo.computeVertexNormals();const mesh=new T.Mesh(geo,material);scene.add(mesh);mesh.receiveShadow=true;return mesh;
 }
 const [earth,trail,grit,ridge,litter,waterNormal]=await scans;
 const mat=(color,map=null)=>new T.MeshStandardMaterial({color,map});
 waterNormal.wrapS=waterNormal.wrapT=T.RepeatWrapping;
 surface(172,172,small?166:224,earth,(x,z)=>[x,x>=-8.4&&x<=4.4&&z>=9.6&&z<=19.4?-3:ground(x,z)-.025,z],
 (x,y,z)=>new T.Color(0xffffff).multiplyScalar(.82+.13*sin(x*1.2+z*.17)+.12*cos(x*.8-z*.55)));
 // Break up the margins of the mountain path with irregular bands of leaf litter.
 const pathMesh=(width,m,h)=>{
   const g=new T.PlaneGeometry(width,39,small?26:52,small?215:390),a=g.attributes.position;
   for(let i=0;i<a.count;i++){
     const z=40.5-a.getY(i),offset=a.getX(i);
     const x=path(z)+offset*(1+.068*sin(z*1.1)+.041*cos(z*4.5)+.02*sin(z*11));
     a.setXYZ(i,x,ground(x,z)+h-.10*Math.pow(Math.abs(offset)*2/width,5),z);
   }
   g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;scene.add(mesh);
 };
 pathMesh(6,litter,.013);pathMesh(3.1,trail,.065);
 const sand=await texture("/sites/orbital/app/tex/launch/sand.webp");
 sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.repeat.set(32,4.5);
 const shore=surface(130,18,50,mat(0xffe4b3,sand),(x,z)=>[x,ground(x,z+67)+.07,z+67]);
 shore.material.bumpMap=sand;shore.material.bumpScale=.11;
 const road=z=>-22+4*sin(.13*z);
 surface(4,64,150,grit,(x,z)=>[road(z+13)+x,ground(road(z+13)+x,z+13)+.16,z+13]);
 const sea=surface(550,255,small?110:185,mat(0x32737a),(x,z)=>[x,-18+.045*sin(x)*sin(z),z+194]);
 sea.material.onBeforeCompile=s=>{
   s.uniforms.waterTime=time;s.uniforms.oceanMap={value:waterNormal};
   s.vertexShader="uniform float waterTime; varying vec3 wavePos;\n"+s.vertexShader.replace("#include <begin_vertex>",
    "#include <begin_vertex>\nwavePos=position;transformed.y+=.085*sin(position.z*1.77+waterTime*1.4)+.043*sin(position.x+position.z+waterTime);");
   s.fragmentShader="uniform sampler2D oceanMap;uniform float waterTime; varying vec3 wavePos;\n"+s.fragmentShader.replace("#include <normal_fragment_maps>",
    `#include <normal_fragment_maps>
     vec2 p=wavePos.xz;
     p+=.21*vec2(sin(p.y*.83+waterTime*.61)+cos(p.x*1.3),sin(p.x*1.1+waterTime*.5)+cos(p.y*1.33));
     float h=sin(p.x*6.+p.y*12.+waterTime*3.)+cos(p.y*19.+sin(p.x*4.)+waterTime*4.);
     vec3 a=texture2D(oceanMap,wavePos.xz*.085+vec2(.011,.021)*waterTime).rgb;
     vec3 b=texture2D(oceanMap,wavePos.zx*.172-vec2(.023,.009)*waterTime).rgb;
     vec2 ripple=(a.xy+b.xy-1.)*.52;
     normal=normalize(normal+vec3(ripple.x,ripple.y,h*.012));
     float shore=1.-smoothstep(.15,1.3,abs(p.y-67.1+.28*sin(p.x*1.7)+.24*sin(waterTime*2.)));
     diffuseColor.rgb+=vec3(.43,.54,.53)*shore*smoothstep(-1.,.5,h);`);
 };
 sea.material.roughness=.19;sea.material.metalness=.45;
 // Close to shore, reflect the actual mountains and moving clouds into the lake.
 const lake=new Reflector(new T.PlaneGeometry(550,255,160,144),{textureWidth:small?512:1024,textureHeight:small?320:600,multisample:0});
 lake.position.set(0,-18,193);lake.rotation.x=-PI/2;scene.add(lake);
 const underside=new T.Mesh(new T.PlaneGeometry(550,255),new T.MeshStandardMaterial({color:0x4faeb4,side:T.BackSide,transparent:true,opacity:.85,normalMap:waterNormal}));
 underside.rotation.x=-PI/2;underside.position.copy(lake.position);scene.add(underside);
 const bed=new T.Mesh(new T.PlaneGeometry(200,110),new T.MeshStandardMaterial({map:sand,color:0x467677}));
 bed.rotation.x=-PI/2;bed.position.set(0,-22.2,113);scene.add(bed);
 const lakeMat=lake.material;
 Object.assign(lakeMat.uniforms,{waves:{value:waterNormal},seconds:time,daylight:skyUniforms.day,lightDir:skyUniforms.lightDir});
 lakeMat.vertexShader="varying vec2 lakeCoord;uniform float seconds;\n"+lakeMat.vertexShader.replace(
    "gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );",
    "lakeCoord=vec2(position.x,193.-position.y);float h=.042*sin(position.y*1.87+seconds*1.62)+.024*sin(position.x+position.y+seconds);gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,h,1.);");
 lakeMat.fragmentShader=`varying vec2 lakeCoord;uniform sampler2D waves;uniform float seconds,daylight;uniform vec3 lightDir;
 `+lakeMat.fragmentShader.replace("vec4 base = texture2DProj( tDiffuse, vUv );",`
   vec2 p=lakeCoord;
   vec2 a=texture2D(waves,p*.061+seconds*vec2(.006,-.011)).xy;
   vec2 b=texture2D(waves,p.yx*.129+seconds*vec2(-.008,.019)).xy;
   vec2 c=texture2D(waves,p*.37+seconds*vec2(.019,.032)).xy;
   vec2 gradient=(a+b+c*.55-1.275)*.65;
   vec3 view=normalize(cameraPosition-vec3(p.x,-18.,p.y));
   vec3 n=normalize(vec3(gradient.x,1.,gradient.y));
   vec3 skyColor=texture2D(tDiffuse,clamp(vUv.xy/vUv.w+gradient*vec2(.042,.13),.001,.999)).rgb;
   float fresnel=.065+.935*pow(1.-clamp(dot(view,n),0.,1.),4.);
   float depth=smoothstep(66.,76.,p.y);
   float spec=pow(max(dot(reflect(-view,n),lightDir),0.),320.);
   vec3 base=mix(vec3(.17,.31,.25),vec3(.014,.099,.115),depth)*daylight;
   float foam=1.-smoothstep(.07,.65,abs(p.y-67.25+.24*sin(p.x*1.35)+.24*sin(seconds*1.8)+gradient.x*2.4));
   vec3 finalWater=mix(base,skyColor,fresnel*.85)+vec3(1.,.74,.32)*spec*daylight*6.+foam*daylight*smoothstep(.3,.64,c.y);
 `).replace("vec4( blendOverlay( base.rgb, color ), 1.0 )","vec4(finalWater,1.)");
 signal.addEventListener("abort",()=>lake.getRenderTarget().dispose());
 ridge.side=T.DoubleSide;
 for(let i=0;i<3;i++){
   const radius=115+75*i;
   surface(Math.PI*2,80,small?96:142,ridge,(a,b)=>{
     const k=a+2*i,r=radius+(b+40)*.83+15*sin(k*5),ridge=48+i*21+14*sin(k*6)+10*cos(k*13)+5*sin(k*28);
     const h=-24-150*clamp((cos(a)+.17)*4.,0,1)+(b+40)/80*ridge+3*sin(r*.26+k*31)+2*sin(k*58+r*.3)+Math.random()*2;
     return [r*sin(a),h,r*cos(a)];
   },(x,y,z)=>new T.Color(y>53+sin(x)*3?0xfffdf4:y>22?0xbdb6ac:0x536857)).material.side=T.DoubleSide;
 }
 function instances(g,m,items,cast=false){
   const mesh=new T.InstancedMesh(g,m,items.length);
   items.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 const obj=new T.Object3D();
 function transform(x,y,z,w,h,d,angle=0){
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=angle;obj.updateMatrix();return obj.matrix.clone();
 }
 const house=await home;
 if(signal.aborted)return;
 progress("Planting the shoreline",62);
 let seed=315;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const near=[],far=[];
 for(let i=0;i<1700;i++){
   const x=rand()*145-72,z=rand()*118-61,h=4+rand()*10,y=ground(x,z);
   if(x>10&&x<26&&z>26&&z<38)continue;
   if(abs(x-road(z))<2.7||abs(x-21)<3&&abs(z-32)<3)continue;
   if((abs(x)<16&&z<23&&z>-11)||abs(x-path(z))<3||z>56)continue;
   if(Math.hypot(x,z-10)<31&&near.length<(small?10:21)){
     near.push(transform(x,y-.2,z,h,h,h,rand()*6));house.block(x,y+2,z,.44,4,.44);
   }else if(Math.hypot(x,z-10)>30)far.push(transform(x,y+h*.48,z,h*.68,h,h*.68,rand()*PI));

 }
 for(let i=0;i<165;i++){
   const x=(i%2?1:-1)*(53+rand()*23),z=53+rand()*17,h=4+rand()*7;
   far.push(transform(x,ground(x,z)+h*.46,z,h*.68,h,h*.68,rand()*PI));
 }
 const branches=[];
 const bark=new T.MeshStandardMaterial({color:0x554231});
 for(const [x,z,h,dir] of [[-2,61,6.7,1],[14,62.6,7.2,-1],[-15.9,17,7.4,1],[16.3,19,8,-1],[10,37,5.8,1],[11.3,66.1,4.9,-1]]){
   const y=ground(x,z);
   near.push(transform(x,y-.14,z,h,h,h,x));house.block(x,y+2,z,.42,4,.42);
   const a=new T.Vector3(x,y+h*.35,z),b=new T.Vector3(x+dir*2.65,y+h*.48,z+.65);
   const curve=new T.CatmullRomCurve3([a,a.clone().lerp(b,.26).add(new T.Vector3(0,.34,0)),a.clone().lerp(b,.54),b]);
   const limb=new T.Mesh(new T.TubeGeometry(curve,15,.042,7,false),bark);
   limb.castShadow=true;scene.add(limb);branches.push(curve.getPoint(.89));
 }
 const fly=flock(scene,branches);
 const bounds=new T.Box3().setFromObject(trees.scene,true),factor=1/(bounds.max.y-bounds.min.y);
 trees.scene.updateMatrixWorld(true);
 const sway=m=>{
   m.onBeforeCompile=s=>{
     s.uniforms.windTime=time;
     s.vertexShader="uniform float windTime;\n"+s.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n gl_Position.x+=sin(windTime*1.7+gl_Position.y*.4)*.006*clamp(position.y,0.,1.);");
   };return m;
 };
 trees.scene.traverse(o=>{
   if(!o.isMesh)return;
   const geo=unpack(o).translate(0,-bounds.min.y,0).scale(factor,factor,factor);
   const m=o.material.clone();if(m.name==="leaf"){m.alphaTest=.43;m.transparent=false;m.side=T.DoubleSide}instances(geo,sway(m),near,true);
 });
 // Render one detailed pine to a transparent atlas for the outer forest.
 const forest=new T.Scene(),source=pine.scene.clone(),extent=new T.Box3().setFromObject(source,true);
 const size=extent.getSize(new T.Vector3()),center=extent.getCenter(new T.Vector3());
 const lens=new T.OrthographicCamera(-size.y*.34,size.y*.34,size.y*.51,-size.y*.51,.01,size.y*5);
 lens.position.set(center.x,center.y,center.z+size.y*2);
 const key=new T.DirectionalLight(0xffedcc,2.7);key.position.set(-2,3,1);
 forest.add(source,key,new T.HemisphereLight(0xfff8ed,0x57604d,1));
 const atlas=new T.WebGLRenderTarget(256,384,{generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter});
 const renderer=S.renderer;renderer.setClearAlpha(0);renderer.setRenderTarget(atlas);renderer.render(forest,lens);renderer.setRenderTarget(null);renderer.setClearAlpha(1);
 signal.addEventListener("abort",()=>atlas.dispose());
 const leaves=sway(new T.MeshBasicMaterial({map:atlas.texture,color:0xd6e5c9,alphaTest:.38,side:T.DoubleSide}));
 const rail=railway({scene,surface,earth,stone:house.slate,far,transform,rand,signal,sound:state.sound});
 const crossed=new T.PlaneGeometry();
 instances(crossed,leaves,far);
 instances(crossed.clone().rotateY(Math.PI/2),leaves,far);
 let updateVegetation,planting;
 function plant(){
   return planting??=ecology({S,sway,transform,instances,rand,ground,path,channel,house,pine,signal})
     .then(update=>{if(!signal.aborted)updateVegetation=update})
     .catch(error=>console.warn("Forest detail unavailable",error));
 }
 if(initial>=8)await plant();
 house.block(23.5,-1,32,5,10,9);
 const updateFalls=waterfall(scene,small,time,waterNormal);
 // Follow the downhill contour. The banks taper below the soil between boulders.
 const streamMap=waterNormal.clone();streamMap.repeat.set(.76,7);
 const current=new T.MeshStandardMaterial({color:0x467475,normalMap:streamMap,normalScale:new T.Vector2(.36,.54),roughness:.33,metalness:.21,transparent:true,opacity:.84});
 const stream=surface(2.3,35.5,130,current,(x,d)=>{
   const z=d+48.2,edge=Math.abs(x)/1.15;
   const px=channel(z)+x*(.83+.21*sin(z*3.1)+.08*cos(z*8));
   return [px,ground(px,z)+.072-.162*edge**3+.034*sin(z*6+x),z];
 });
 current.onBeforeCompile=s=>{
   s.uniforms.torrent=time;
   s.vertexShader="varying vec2 course;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncourse=uv;");
   s.fragmentShader="uniform float torrent;varying vec2 course;\n"+s.fragmentShader.replace("#include <color_fragment>",
     `#include <color_fragment>
      float white=sin(course.y*225.+torrent*3.5+3.*sin(course.x*13.-torrent*2.3))+cos(course.x*43.+course.y*165.+torrent*3.);
      diffuseColor.rgb+=smoothstep(1.15,2.,white)*.24;
      diffuseColor.a*=smoothstep(0.,.16,min(course.x,1.-course.x));`);
 };

 const sail=await lakeside(scene,waterNormal);
 // Planar reflection, wave displacement, optical depth and expanding impact ring.
 const water=new Reflector(new T.PlaneGeometry(12,9,96,72),{textureWidth:small?384:768,textureHeight:small?256:512,multisample:0});
 const reflect=water.onBeforeRender;let lastReflection=-1;
 water.onBeforeRender=function(...args){
   if(camera.position.y<-.12||time.value-lastReflection<(small?.06:.025))return;
   lastReflection=time.value;reflect.apply(this,args);
 };
 water.rotation.x=-Math.PI/2;water.position.set(-2,-.12,14.5);scene.add(water);
 const u=water.material.uniforms;
 u.rippleMap={value:waterNormal};u.sunPosition=skyUniforms.lightDir;u.storm={value:0};u.sunStrength={value:1};u.basin={value:house.tile.map};u.clock=time;u.hit={value:new T.Vector3(0,0,-50)};
 water.material.transparent=true;water.material.side=T.DoubleSide;
 const glsl=`uniform float clock;uniform vec3 hit;varying vec2 pos;
 float wave(vec2 p){
   float age=clock-hit.z;float r=length(p-hit.xy);
   return .012*sin(5.*p.x+2.*p.y+clock*2.)+.008*cos(8.*p.y-clock*2.3)+.004*sin(p.x*15.+p.y*13.+clock*3.)+.065*sin(13.*(r-age*2.))*exp(-abs(r-age*2.)*2.-age*.72);
 }`;
 water.material.vertexShader=glsl+water.material.vertexShader.replace("gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );","pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,wave(pos),1.);");
 water.material.fragmentShader="uniform sampler2D rippleMap;uniform sampler2D basin;uniform vec3 sunPosition;uniform float storm,sunStrength;"+glsl+water.material.fragmentShader.replace("vec4 base = texture2DProj( tDiffuse, vUv );",`
   float h=wave(pos);vec2 grad=vec2(wave(pos+vec2(.04,0.))-h,wave(pos+vec2(0.,.04))-h)*18.;
   vec2 q=pos*vec2(19.,27.);
   vec2 n1=texture2D(rippleMap,pos*.15+vec2(.014,-.018)*clock).xy;
   vec2 n2=texture2D(rippleMap,pos.yx*.31+vec2(-.024,.014)*clock).xy;
   grad=grad*.49+(n1+n2-1.)*.27;
   vec2 cell=pos*2.5,local=fract(cell)-.5;
   float jitter=fract(sin(dot(floor(cell),vec2(18.2,78.93)))*456.8);
   float age=fract(clock*1.4+jitter);
   float edge=length(local)-age*.45;
   grad+=storm*.11*local*sin(edge*86.)*exp(-abs(edge)*14.)*(1.-age);
   vec3 refl=texture2D(tDiffuse,vUv.xy/vUv.w+grad*.066).rgb;
   vec3 eye=normalize(cameraPosition-vec3(pos.x-2.,-.12,14.5-pos.y));
   vec3 normal=normalize(vec3(-grad.x,1.,grad.y));
   float f=.065+.935*pow(1.-abs(dot(normal,eye)),3.9);
   float spec=pow(max(0.,dot(reflect(-eye,normal),normalize(sunPosition))),540.);
   float froth=smoothstep(.04,.085,h);
   vec3 ray=refract(-eye,normalize(vec3(-grad.x,1.,grad.y)),.75);
   vec2 bottom=vec2(pos.x,-pos.y)+ray.xz*2.53/max(.15,abs(ray.y));
   vec3 transmitted=texture2D(basin,bottom*.65).rgb*vec3(.075,.43,.44);
   vec3 atten=exp(-vec3(.55,.135,.115)*2.53/max(.23,abs(ray.y)));
   vec3 lit=transmitted*atten+vec3(.003,.082,.096)*(1.-atten);
   float light=.13+.87*sunStrength;
   vec3 col=mix(lit*light,refl,f)+froth*.65+vec3(1.,.78,.43)*spec*sunStrength*5.;
   if(eye.y<0.)col=mix(vec3(.014,.18,.24),refl,.4*abs(eye.y))+.45*spec;
 `).replace("vec4( blendOverlay( base.rgb, color ), 1.0 )","vec4(col,.58+.4*f)");
 signal.addEventListener("abort",()=>water.getRenderTarget().dispose());
 const caustics=new T.Mesh(new T.PlaneGeometry(12,9),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time},
 vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"uniform float t; varying vec2 v;void main(){vec2 p=v*50.;float a=sin(p.x+2.*sin(p.y+t))+sin(p.y+sin(p.x+t*.8));gl_FragColor=vec4(.5,1.,.95,.32*exp(-abs(a)*7.));}"}));
 caustics.rotation.x=-Math.PI/2;caustics.position.set(-2,-2.64,14.5);scene.add(caustics);
 const disk=document.createElement("canvas");disk.width=disk.height=32;
 const dc=disk.getContext("2d"),edge=dc.createRadialGradient(16,16,1,16,16,16);
 edge.addColorStop(0,"white");edge.addColorStop(.62,"#ffffffc0");edge.addColorStop(1,"#ffffff00");
 dc.fillStyle=edge;dc.fillRect(0,0,32,32);const speck=new T.CanvasTexture(disk);
 function particles(n,color,size,opacity){
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(new Float32Array(n*3),3));
   const m=new T.Points(g,new T.PointsMaterial({map:speck,color,size,opacity,transparent:true,depthWrite:false}));m.frustumCulled=false;scene.add(m);
   return (show,place)=>{m.visible=show;if(!show)return;const a=g.attributes.position;for(let i=0;i<n;i++)a.setXYZ(i,...place(i));a.needsUpdate=true};
 }
 const drops=particles(1700,0xc3dbff,.045,.65),spray=particles(130,0xffffff,.015,.65),bubbles=particles(180,0xeaffff,.025,.5),drift=particles(80,0xbc873c,.09,.85),smoke=particles(60,0xaaa9a5,.34,.13);
 const lakeDrops=particles(145,0xc8f4ff,.065,.76),hit=new T.Vector3(0,-99,0);
 const birds=[];
 for(let i=6;i<12;i++){
   const g=new T.Group();for(const dir of [-1,1]){
     const wing=new T.Mesh(new T.CircleGeometry(1,7),new T.MeshBasicMaterial({color:0xfcb04c,side:T.DoubleSide}));
     wing.geometry.translate(dir,0,0);wing.scale.set(.35,.09,1);g.add(wing);
   }
   scene.add(g);birds.push(g);
 }
 const color=new T.Color();let nextFlash=10;
 function frame(t,dt,wet){
   time.value=t;
   const {x:cx,z:cz}=camera.position;
   if(cz>21||abs(cx)>12||cz< -7)plant();
   updateVegetation?.(camera.position);
   if(!small && (cz>22||abs(cx)>14||cz< -9)){
     for(const m of [earth,cz>22&&trail,cz>22&&litter,cx< -12&&grit,cz>36&&ridge]){
       if(m)m.userData.refine?.(signal).catch(error=>console.warn("Keeping terrain preview",error));
     }
   }
   if(state.cycle)state.hour=(state.hour+dt*.18)%24;
   const phase=(state.hour-6)*Math.PI/12,k=clamp(.22+sin(phase)*1.18,.025,1),rain=state.weather>=2;
   const flash=state.weather===3&&t>=nextFlash;
   if(flash){nextFlash=t+5+rand()*10;state.sound.play("thunder")}
   sun.position.set(-cos(phase)*39,Math.max(3,sin(phase)*42),22);
   u.sunStrength.value=rain?k*.45:k;u.storm.value=rain?1:0;
   sun.intensity=flash?12:rain?.2:k*3.5;sun.color.set(0xffa25a).lerp(color.set(0xfff5de),k);
   hemi.intensity=.22+k*.62;scene.environmentIntensity=.13+k*.45;
   skyUniforms.day.value=k;skyUniforms.angle.value=t*.00055;skyUniforms.haze.value=rain?.77:state.weather?.36:0;
   skyUniforms.lightDir.value.copy(sun.position).normalize();dome.position.copy(camera.position);
   fog.color.set(wet?0x07596c:rain?0x919ca7:0xf2d7bd).multiplyScalar(wet?1:k+.075);
   fog.density=wet?.24:[.009,.037,.019,.027][state.weather];
   house.wood.roughness=rain?.26:.68;house.marble.roughness=rain?.13:.3;
   underside.visible=wet&&camera.position.z>65;bed.visible=underside.visible;
   sail.helm.mountains.visible=!underside.visible;
   lake.visible=camera.position.z>=44&&!underside.visible;sea.visible=camera.position.z<44;sea.position.y=.08*sin(t);sea.material.envMapRotation.y=t*.01;
   const {x,y,z}=camera.position;
   const shift=clamp((z-14)/15,0,1);
   sun.target.position.set(Math.round(x*shift),Math.round((y-1)*shift),Math.round(z*shift));
   const aerial=z>68&&y>4;
   const radius=aerial?59:23;
   if(sun.shadow.camera.right!==radius){
     Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:aerial?210:110});
     sun.shadow.camera.updateProjectionMatrix();sun.shadow.needsUpdate=true;
   }
   if(aerial){
     sun.target.position.set(87,0,111);
     sun.position.set(cos(phase)*74,Math.max(7,sin(phase)*61),-43);
   }
   sun.position.add(sun.target.position);
   water.visible=z<44&&Math.hypot(x+2,z-14.5)<53;
   updateFalls(camera.position,k);streamMap.offset.y=t*.28;
   drops(rain&&!wet,i=>{const a=x+sin(i*33)*11,b=z+cos(i*84)*11,c=y+10-((i*1.43+t*14)%18);return [a,abs(a)<13&&abs(b)<8.5?max(c,8):c,b]});

   bubbles(wet,i=>[x+sin(i*35)*2,(z>65?y-1.2:-2.6)+((t*.44+i*.36)%2.5),z+cos(i)*2]);
   drift(true,i=>[sin(i)*21+sin(t+i),5-(t*.4+i)%6,cos(i*12)*24+sin(t)]);
   smoke(state.fire>.05,i=>[-5+sin(i)*.28+((i+t)%6)*.2,8+(i+t)%6,-2.7+cos(i)*.24]);
   const impact=u.hit.value,age=t-impact.z;
   spray(age>.14&&age<.92,i=>[impact.x-2+sin(i)*age*2,-.1+age*(2+i%4)-5*age*age,14.5-impact.y+cos(i)*age*2]);
   const splashTime=t-hit.y;
   lakeDrops(splashTime>=0&&splashTime<1,i=>{
     const r=(.62+splashTime*1.55)*(1+.23*sin(i*5));
     return [hit.x+sin(i)*r,-18+splashTime*(3.9+1.6*sin(i*23))-5.5*splashTime*splashTime,hit.z+cos(i)*r];
   });
   rail.frame(t,dt,k,camera);fly(t);sail.update(t,k,state.weather,dt);
   birds.forEach((b,i)=>{
     {b.scale.setScalar(.12);b.position.set(14+3*sin(t+i),1+sin(t*2+i)*.5,17+cos(t+i)*5)}
     b.children.forEach((w,j)=>w.rotation.x=Math.PI/2+(j?1:-1)*sin(t*18+i)*.8);
   });
 }
 return {frame,rail,helm:sail.helm,lakeSplash:p=>hit.set(p.x,time.value,p.z),splash:(x,z)=>u.hit.value.set(x+2,14.5-z,time.value)};
}
