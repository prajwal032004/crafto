import {THREE as T} from "/lib/three-kit.js";

// Sample turbulent emissive gas through the depth of the firebox in world space.
export function hearth(scene,animations,hot,state){
 const time={value:0},strength={value:1},origin=new T.Vector3(-5,.505,-2.08);
 const flame=new T.Mesh(new T.BoxGeometry(3.54,.8,.42),new T.ShaderMaterial({
   uniforms:{time,strength,origin:{value:origin}},transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,
   vertexShader:`varying vec3 point;
   void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
   fragmentShader:`varying vec3 point;uniform vec3 origin;uniform float time,strength;
   float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float noise(vec3 p){
     vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
     vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;
     return mix(mix(mix(hash(i),hash(i+x),u.x),mix(hash(i+y),hash(i+y+x),u.x),u.y),
                mix(mix(hash(i+z),hash(i+x+z),u.x),mix(hash(i+y+z),hash(i+x+y+z),u.x),u.y),u.z);
   }
   void main(){
     vec3 dir=normalize(point-cameraPosition),p=point-origin;vec3 light=vec3(0);
     p+=dir*.018*hash(vec3(gl_FragCoord.xy,0.));
     for(int j=0;j<15;j++){
       if(abs(p.x)>1.775||abs(p.z)>.211||p.y<0.||p.y>.801)break;
       float h=p.y/max(.05,strength);
       vec3 q=vec3(p.x*8.,h*3.5-time*2.4,p.z*8.);
       q.x+=h*1.6*sin(time*3.+p.x*8.+h*5.);
       float f=noise(q)*.64+noise(q*2.3)*.26+noise(q*5.1)*.1;
       float heat=clamp((f-.23-h*.85-abs(p.z)*1.34)*3.,0.,1.);
       heat*=1.-smoothstep(1.56,1.77,abs(p.x));
       light+=vec3(1.85,.77*heat,.21*heat*heat)*heat*heat;
       p+=dir*.031;
     }
     gl_FragColor=vec4(light*strength,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }));
 flame.position.copy(origin);flame.position.y+=.4;scene.add(flame);
 const lit=new T.PointLight(0xff7a29,5,4.8);lit.position.set(-5,.79,-1.82);scene.add(lit);
 const char=new T.MeshStandardMaterial({color:0x221710,roughness:.98,emissive:0xc43e0b});
 const embers=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),char,140);
 const piece=new T.Object3D();
 for(let i=0;i<140;i++){
   piece.position.set(-6.66+3.32*i/140,.53,-2.19+Math.random()*.28);piece.rotation.set(i,2*i,3*i);
   piece.scale.set(.044+Math.random()*.056,.047,.048);piece.updateMatrix();embers.setMatrixAt(i,piece.matrix);
 }
 scene.add(embers);
 let burning=true;
 hot(-5,0,-1.6,()=>burning?"Extinguish fire":"Light fire",()=>burning=!burning,2.05);
 animations.push((t,dt)=>{
   strength.value=T.MathUtils.damp(strength.value,+burning,4,dt);
   time.value=t;flame.visible=strength.value>.01;
   lit.intensity=strength.value*(5+Math.sin(8*t)+.65*Math.sin(19*t)+.43*Math.sin(32*t));
   char.emissiveIntensity=lit.intensity*.21;state.fire=strength.value;
 });
}
