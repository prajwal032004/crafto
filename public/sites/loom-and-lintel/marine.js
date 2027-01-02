import {THREE as T,RoundedBoxGeometry} from "/lib/three-kit.js";
const {sin,cos,PI,abs}=Math;
export function marine(scene,helm,wood,deckMap){
 const {hull}=helm;
 // Apply the cabin lights in model coordinates so they travel with the hull.
 const vessel=hull.children[0];vessel.updateMatrixWorld(true);
 vessel.traverse(o=>{
   if(!o.isMesh||!o.visible)return;
   const floor=o.name==="CJ_Boat_1"||o.name==="cj_boat_wood_2";
   const door=o.name==="CJ_WOOD5";
   const m=o.material;
   if(!m.isMeshStandardMaterial)return;
   m.customProgramCacheKey=()=>"alta-cabin-"+floor+"-"+door;
   const toDeck=o.matrixWorld.clone();
   m.onBeforeCompile=s=>{
     s.uniforms.toDeck={value:toDeck};
     s.uniforms.planks={value:deckMap};
     s.vertexShader="varying vec3 cabin;uniform mat4 toDeck;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n cabin=(toDeck*vec4(position,1.)).xyz;");
     s.fragmentShader="varying vec3 cabin;uniform sampler2D planks;\n"+s.fragmentShader.replace("#include <color_fragment>",`
       #include <color_fragment>
       ${door?"if(abs(cabin.x)<1.12&&abs(cabin.z-8.05)<.12&&cabin.y>6.48&&cabin.y<8.7)discard;":""}
       ${floor?"if(abs(cabin.y-6.5)<.09&&cabin.z<33.)diffuseColor.rgb=texture2D(planks,cabin.xz*.28).rgb*vec3(1.4,1.15,.87);":""}
     `).replace("#include <opaque_fragment>",`
       vec3 offset=cabin-vec3(sign(cabin.x)*1.7,8.81,clamp(floor((cabin.z+2.)/4.)*4.,-16.,16.));
       float warm=1.3/(1.+dot(offset,offset)*.62);
       float room=smoothstep(6.35,6.55,cabin.y)*(1.-smoothstep(8.75,8.95,cabin.y))*(1.-smoothstep(3.,4.6,abs(cabin.x)))*step(-19.,cabin.z)*step(cabin.z,18.);
       outgoingLight+=room*vec3(1.,.71,.41)*(.07+diffuseColor.rgb*.75)*warm;
       #include <opaque_fragment>
     `);
   };
 });
 const metal=new T.MeshStandardMaterial({color:0xd6c4a1,metalness:.84,roughness:.24});
 const leather=new T.MeshStandardMaterial({color:0x211d18,roughness:.55});
 const ivory=new T.MeshStandardMaterial({color:0xfff6d9,roughness:.38});
 function add(parent,g,m,x,y,z){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
 }
 const trim=(p,m,x,y,z,w,h,d,r=.025)=>add(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
 const bridge=new T.Group();bridge.position.set(0,6.37,-18.14);hull.add(bridge);
 trim(bridge,wood,0,.57,-.28,2.36,1.14,.86,.1);
 trim(bridge,leather,0,1.11,-.28,2.43,.15,.94,.07);
 trim(bridge,metal,0,1,-.26,2.42,.025,.93);
 const panel=document.createElement("canvas");panel.width=768;panel.height=164;
 const c=panel.getContext("2d"),map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;
 const dash=add(bridge,new T.PlaneGeometry(1.86,.39),new T.MeshBasicMaterial({map,toneMapped:false}),0,1.28,-.16);
 dash.rotation.x=-.5;
 trim(bridge,leather,0,1.27,-.22,1.95,.46,.09).rotation.x=-.5;
 const wheel=new T.Group();bridge.add(wheel);wheel.position.set(0,.99,.395);wheel.rotation.x=-.33;
 add(wheel,new T.TorusGeometry(.315,.032,14,64),leather,0,0,0);
 add(wheel,new T.TorusGeometry(.339,.006,8,64),metal,0,0,0);
 for(let i=0;i<3;i++){
   const a=PI*(i*2/3+.5);
   trim(wheel,metal,cos(a)*.165,sin(a)*.165,0,.29,.046,.025).rotation.z=a;
 }
 for(const [r,z,d,m] of [[.07,-.16,.34,metal],[.095,.01,.046,metal],[.079,.04,.035,leather],[.023,.061,.008,metal]])
   add(wheel,new T.CylinderGeometry(r,r,d,36),m,0,0,z).rotation.x=PI/2;
 const throttle=new T.Group();bridge.add(throttle);throttle.position.set(.68,1.07,.19);
 trim(throttle,metal,0,.1,0,.034,.26,.048);trim(throttle,leather,0,.23,0,.14,.072,.085);
 for(let i=0;i<5;i++)trim(bridge,i===1?ivory:metal,-.92+i*.087,1.04,.205,.05,.065,.025);
 // Aft boarding rails reach below the waterline.
 for(const x of [-.46,.46])trim(hull,metal,x,.15,39.85,.07,4.1,.07);
 for(let y=-1.7;y<1.45;y+=.36)trim(hull,metal,0,y,39.85,.95,.06,.13);
 const ring=new T.Group();scene.add(ring);ring.position.set(-2,-.015,15.65);
 const rubber=new T.MeshStandardMaterial({color:0x137872,roughness:.26});
 for(let i=0;i<16;i++){
   const part=add(ring,new T.TorusGeometry(.55,.183,24,12,PI/8+.002),i%2?ivory:rubber,0,0,0);
   part.rotation.set(PI/2,0,i*PI/8);
 }
 for(const x of [-.55,.55])trim(ring,leather,x,.18,0,.045,.046,.25);
 let prev="";
 function update(t,float){
   ring.position.y=-.02+.026*sin(t*2.3)-(float?.086:0);
   ring.rotation.z=.052*sin(t*1.75);ring.rotation.x=.04*cos(t*1.3);
   wheel.rotation.z=helm.turn*2.4;throttle.rotation.x=-helm.speed*.07;
   const speed=(Math.abs(helm.speed)*1.944).toFixed(1);
   const bearing=String((Math.round(90-helm.heading*180/PI)%360+360)%360).padStart(3,"0");
   if(prev===speed+bearing)return;
   prev=speed+bearing;c.fillStyle="#071d24";c.fillRect(0,0,768,164);
   c.textAlign="center";
   ["SPEED   /   KN","LAKE COMO","HEADING"].forEach((s,i)=>{
     c.fillStyle="#86c9c6";c.font="bold 18px Arial";c.fillText(s,128+256*i,40);
     c.fillStyle="#f8f4de";c.font=i===1?"italic 40px Georgia":"56px monospace";
     c.fillText([speed,"Alta",bearing+"°"][i],128+256*i,108);
   });
   c.fillStyle="#d1af76";for(let i=0;i<64;i++)c.fillRect(10+i*12,150,2,i%4?5:12);
   map.needsUpdate=true;
 }
 return {ring,update};
}

// One continuous passage through the bridge, stairwell, saloon and aft deck.
export function onDeck(x,z){
 const w=abs(x);
 if(z< -18.35||z>32||w>5.1)return false;
 if(z< -16&&w>3.6)return false;
 if(z< -17.45&&w<1.46)return false;
 if(z<8.45&&w>4.05)return false;
 if(z> -2.4&&z<1.75&&w<1.63)return false;
 if(z>2.7&&z<3.85&&w>.7&&w<2.22)return false;
 if(z>7.62&&z<8.65&&w>1.03)return false;
 if(z>=8.45&&z<18.53&&w>(z>17.45?1.15:z<11.55?1.97:1.62))return false;
 if(z>9.4&&z<10.95&&w<1.67)return false;
 if(z>11.67&&z<15.29&&w<.69)return false;
 if(z>24.45&&w>4.68)return false;
 return true;
}
