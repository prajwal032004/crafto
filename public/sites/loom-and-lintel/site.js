import Lenis from "./lenis.js";
import {ambience} from "./sound.js";

const names=["Terrace","Living room","Infinity pool","Kitchen","Primary suite","Bathroom","Guest suite","Roof lounge","Forest trail","Private beach","Waterfall","Yacht","Viaduct"];
const times=["Sunrise","Midday","Golden hour","Sunset","Midnight"];
const weather=["Clear","Mist","Rain","Thunderstorm"];
const btn=(id,label)=>'<button data-do="'+id+'">'+label+'</button>';
export function controls({root,signal}){
 const $=s=>root.querySelector(s), el=$("#alta"), dlg=$("dialog"), panel=$(".panel"), msg=$(".notice");
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal});
 const state={mode:"home",hour:17.4,weather:0,cycle:false,names,sound:ambience(signal),sensitivity:1,invert:false,pad:matchMedia("(pointer: coarse)").matches,paused:()=>dlg.open};
 let index=0,world,pending,timer,request=0,returnY=0,guide;
 function tell(s,time=4000){clearTimeout(timer);msg.hidden=false;msg.textContent=s;if(time)timer=setTimeout(()=>msg.hidden=true,time)}
 function slide(i){
   index=(i+4)%4;
   $(".pins").hidden=index!==0;
   $("h1").innerHTML=["Villa <i>Alta</i>","Living <i>room</i>","Infinity <i>pool</i>","Primary <i>suite</i>"][index];
   $(".eyebrow").textContent=index===0?"Lake Como, Italy":"Villa Alta  /  Lake Como";
   el.classList.toggle("detail",index!==0);
   root.querySelectorAll(".still img").forEach((img,n)=>img.classList.toggle("on",n===index));
   $(".gallery span").textContent="0"+(index+1);
   $(".gallery i").style.translate=index*100+"%";
 }
 const settingsKey="villa-alta-controls";
 try{
   const saved=JSON.parse(localStorage.getItem(settingsKey)||"{}");
   if([.5,1,1.5,2].includes(saved.sensitivity))state.sensitivity=saved.sensitivity;
   state.invert=saved.invert===true;
   if(typeof saved.pad==="boolean")state.pad=saved.pad;
 }catch{}
 function saveControls(){
   const {sensitivity,invert,pad}=state;
   el.classList.toggle("pad",pad);
   try{localStorage.setItem(settingsKey,JSON.stringify({sensitivity,invert,pad}))}catch{}
 }
 saveControls();
 dlg.setAttribute("aria-labelledby","alta-panel-title");
 function panelFor(title,html){
   if(document.pointerLockElement)document.exitPointerLock();
   world?.resetInput();
   panel.innerHTML='<div class="panel-title">'+(title==="Villa Alta"?"":'<button data-do="menu" aria-label="Back to menu">←</button>')+'<h2 id="alta-panel-title">'+title+'</h2></div><div class="panel-body">'+html+'</div>';
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;dlg.querySelector("[data-do=close]").focus({preventScroll:true});
 }
 function sky(){
   const list=(labels,key,val)=>labels.map((t,i)=>btn(key+i,t+(i===val?" ✓":""))).join("");
   panelFor("Atmosphere",list(times,"t",[6,12,17.4,18.6,0].indexOf(state.hour))+btn("cycle","Day cycle · "+(state.cycle?"On":"Off"))+list(weather,"w",state.weather));
 }
 function map(){
   const floor=(name,ids)=>name+'<div class="plan">'+ids.map(i=>btn("go"+i,names[i]+(state.mode==="walk"&&$(".hud strong").textContent===names[i]?" •":""))).join("")+'</div>';
   panelFor("Villa map",floor("02   /   Rooftop",[7])+floor("01   /   Suites",[4,6,5])+floor("00   /   Residence",[1,3,2,0])+floor("Grounds",[8,10,9,11,12]));
 }
 function mode(m){
   if(m==="home"||m==="guided")world?.stop();
   state.mode=m;el.classList.toggle("guided",m==="guided");el.classList.toggle("tour",m==="tour");el.classList.toggle("live",m!=="home");el.classList.toggle("walk",m==="walk");
   el.classList.remove("wet");$(".use").hidden=true;msg.hidden=true;
   $('[data-do=switch]').textContent=m==="tour"?"Walk here":"Cinematic tour";
   if(document.pointerLockElement)document.exitPointerLock();
 }
 const loading=document.createElement("dialog");
 loading.className="arrival";
 loading.innerHTML='<div><small>LOOM &amp; LINTEL</small><h2></h2><div class="track"><i></i></div><span role="status"></span><button data-do="exit">Cancel</button></div>';
 el.append(loading);
 on(loading,"cancel",e=>{e.preventDefault();leave(false)});
 function progress(label,width){
   loading.querySelector("span").textContent=label;
   loading.querySelector("i").style.width=width+"%";
 }
 function leave(top){
   loading.close();
   request++;mode("home");if(top)slide(0);state.sound.update(0,0,16,false,0);el.scrollTop=top?0:returnY;
 }
 function section(id){
   if(state.mode!=="home")leave(true);
   $("#"+id).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
 }
 async function guided(i){
   const ticket=++request;
   if(state.mode==="home")returnY=el.scrollTop;
   tell("Opening guided views…",0);
   try{
     if(!guide){const mod=await import("./guided.js");guide??=mod.guided({root,state,signal})}
     await guide.show(i);
     if(ticket!==request||signal.aborted)return;
     el.scrollTop=0;mode("guided");
     tell(innerWidth<760?"Drag to look around · Tap the arrows to change spaces":"Move with the arrows or WASD · Drag to look · Scroll to change spaces",4400);
   }catch(e){console.error(e);tell("The guided view could not load. Try the free walk or gallery.")}
 }
 async function enter(m,i){
   if(state.mode==="home")returnY=el.scrollTop;
   const ticket=++request;
   if(!world){
     const view=["villa","room","pool","kitchen","suite","suite","suite","villa","falls","como","falls","como"][i]||"villa";
     loading.style.backgroundImage=i===12?"linear-gradient(#12110d55,#12110dcc),url(/sites/loom-and-lintel/viaduct.png)":"linear-gradient(#12110d77,#12110dd9),url(/sites/loom-and-lintel/"+view+".webp)";
     loading.querySelector("h2").textContent=m==="tour"?"Villa Alta":names[i]||"Villa Alta";
     progress("Preparing the villa",10);
     loading.showModal();
     try{
       pending??=import("./world.js").then(x=>x.build({root,signal,state,tell,progress,initial:i}));
       world=await pending;
     }catch(e){pending=null;loading.close();console.error(e);tell("3D unavailable. Check WebGL 2 and reload to explore.",7000);return}
   }
   if(signal.aborted||ticket!==request)return;
   el.scrollTop=0;mode(m);world.start(m,i);
   if(loading.open){
     progress("Entering the villa",100);
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     if(signal.aborted||ticket!==request)return;
     loading.close();
   }
   el.focus({preventScroll:true});
   tell(m==="tour"?"Scroll to move through the tour":"Drag to look · WASD or arrow keys to walk · E to interact",4200);
   if(i===12)tell("Drag to look · Use arrows or the touch pad to move the aerial camera");
   else if(i===11)tell("Take the wheel to drive · Go aft to fish or swim",3200);
   else if(m==="walk"&&matchMedia("(pointer: coarse)").matches)tell("Drag to look · Use the left pad to move");
 }
 const actions={
   next:()=>slide(index+1),prev:()=>slide(index-1),walk:()=>guided([0,1,2,4][index]),tour:()=>enter("tour",0),
   switch:()=>enter(state.mode==="walk"?"tour":"walk",-1),
   home:()=>leave(true),exit:()=>leave(false),
   firstView:()=>guided(0),free:()=>enter("walk",guide.location()),backView:()=>guide.next(-1),nextView:()=>guide.next(1),
   residence:()=>section("residence"),interiors:()=>section("interiors"),landscape:()=>section("landscape"),
   sound:()=>{$('[data-do=sound] span').textContent=state.sound.toggle()?"Sound on":"Sound off"},
   full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await el.requestFullscreen()}catch{tell("Fullscreen is unavailable in this browser")}},
   map,sky,cycle:()=>{state.cycle=!state.cycle;if(state.mode==="guided"){dlg.close();enter("walk",guide.location())}else if(state.mode==="home"){dlg.close();enter("walk",[0,1,2,4][index])}else sky()},
   help:()=>panelFor("Controls",
     '<div class="settings"><label>Look sensitivity<select aria-label="Look sensitivity">'+[.5,1,1.5,2].map(n=>'<option value="'+n+'" '+(state.sensitivity===n?'selected':'')+'>'+n+'×</option>').join("")+'</select></label>'+
     '<label>Invert vertical look<input type="checkbox" data-setting="invert" '+(state.invert?"checked":"")+'></label>'+
     '<label>On-screen controls<input type="checkbox" data-setting="pad" '+(state.pad?"checked":"")+'></label></div>'+
     '<p><b>Walk</b>Use WASD, arrows or the movement pad. Drag to look. E or a tap uses the nearby object. Shift runs, Space jumps or rises and C crouches or dives.</p>'+
     '<p><b>Navigate</b>Esc opens or closes the menu. M opens the map. L switches mouse capture on or off in Free walk. Esc releases the mouse.</p>'+
     '<p><b>Yacht &amp; fishing</b>Take the wheel to steer. Press V to change cameras. Leave the wheel to walk aft and jump in. Swim alongside to climb aboard. Fish with F from shore or the aft deck. Press E when the float dips, then reel in short pulls.</p>'+
     '<p><b>Swimming &amp; tours</b>Swim to the striped pool tube to ride it. In a tour, scroll to move and tap or press Space to pause.</p>'+
     (state.mode==="home"?btn("go0","Start free walk →"):btn("resume","Resume"))),
   menu:()=>panelFor("Villa Alta",
     '<div class="menu-links"><h3>Explore</h3>'+btn("walk","Guided views")+btn("go0","Free walk")+btn("go11","Ride the yacht")+btn("go12","Steam railway")+btn("tour","Cinematic tour")+btn("map","Villa map")+
     '<h3>Settings</h3>'+btn("sky","Atmosphere")+btn("help","Controls")+
     '<h3>Design</h3>'+btn("residence","The residence")+btn("interiors","Interiors")+btn("landscape","Landscape")+btn("home","Opening gallery")+
     '<a href="/templates/">All templates ↗</a><a href="/?template=loom-and-lintel#contact">Contact Tevanza ↗</a></div>'),
 };
 function warmUp(e){
   if(!world&&!pending&&!navigator.connection?.saveData&&e.target.closest?.('[data-do^="go"],[data-do="free"],[data-do="tour"],[data-do="map"]')){
     import("./world.js").catch(()=>{});
     el.removeEventListener("pointerover",warmUp);
   }
 }
 on(el,"pointerover",warmUp);
 on(panel,"change",e=>{
   const control=e.target;
   if(control.matches("select"))state.sensitivity=Number(control.value);
   else if(control.matches("[data-setting]"))state[control.dataset.setting]=control.checked;
   else return;
   saveControls();world?.resetInput();
 });
 on(el,"click",e=>{
   if(e.target===dlg){dlg.close();return}
   const id=e.target.closest("[data-do]")?.dataset.do;if(!id)return;
   if(dlg.open&&!["menu","help","sky","map","cycle"].includes(id))dlg.close();
   if(id.startsWith("view"))return slide(+id.slice(4));
   if(id.startsWith("go"))return enter("walk",+id.slice(2));
   if(/^[tw]\d$/.test(id)){
     const n=+id[1];
     if(id[0]==="t"){state.hour=[6,12,17.4,18.6,0][n];state.cycle=false;$('[data-do=sky] span').textContent=times[n]}
     else state.weather=n;
     if(state.mode==="guided")enter("walk",guide.location());else if(state.mode==="home")enter("walk",[0,1,2,4][index]);else if(id[0]==="w")tell(weather[n],1600);
     return;
   }
   actions[id]?.();
 });
 let x,y;
 on(el,"touchstart",e=>{x=e.touches[0].clientX;y=e.touches[0].clientY});
 on(el,"touchend",e=>{const d=x-e.changedTouches[0].clientX;if(!dlg.open&&state.mode==="home"&&el.scrollTop<20&&Math.abs(d)>Math.max(55,Math.abs(y-e.changedTouches[0].clientY)*1.5))slide(index+Math.sign(d))});
 on(window,"keydown",e=>{if(dlg.open||loading.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.code==="Escape"&&state.mode!=="home"&&!document.pointerLockElement){
     e.preventDefault();actions.menu();return;
   }
   if(state.mode==="home"&&el.scrollTop<20&&/ArrowLeft|ArrowRight/.test(e.key))slide(index+(/Right|Down/.test(e.key)?1:-1));if(e.code==="KeyM"){if(document.pointerLockElement)document.exitPointerLock();map()}});
 state.track=p=>world?.seek(p);
 el.alta=state;
 signal.addEventListener("abort",()=>{clearTimeout(timer);loading.remove()});
}

export function motion({root,gsap,ScrollTrigger,signal}){
 const el=root.querySelector("#alta"), state=el.alta;
 const track=document.createElement("div");
 track.style.cssText="position:fixed;inset:0;overflow:auto;pointer-events:none;scrollbar-width:none";
 track.innerHTML='<div style="height:600%"></div>';el.append(track);
 const smooth=new Lenis({wrapper:track,content:track.firstChild,lerp:.12});
 el.addEventListener("wheel",e=>{
   if(state.mode!=="tour"||state.paused()||e.ctrlKey)return;
   e.preventDefault();
   const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1);
   smooth.scrollTo(smooth.targetScroll+dy);
 },{signal,passive:false});
 const tick=t=>smooth.raf(t*1000);gsap.ticker.add(tick);
 smooth.on("scroll",ScrollTrigger.update);
 state.resetTour=()=>smooth.scrollTo(0,{immediate:true,force:true});
 ScrollTrigger.create({scroller:track,trigger:track.firstChild,start:"top top",end:"bottom bottom",onUpdate:self=>state.track(self.progress)});
 el.querySelectorAll(".book .copy,.book .pair>div").forEach(node=>{
   gsap.from(node,{y:32,autoAlpha:0,duration:.85,scrollTrigger:{scroller:el,trigger:node,start:"top 96%",once:true}});
 });
 gsap.fromTo(el.querySelector(".intro"),{yPercent:-50,y:18,opacity:0},{yPercent:-50,y:0,opacity:1,duration:.9,ease:"power2.out"});
 el.addEventListener("pointermove",e=>{
   if(state.mode==="home"&&e.pointerType==="mouse")gsap.to(el.querySelector(".still"),{x:8*(.5-e.clientX/innerWidth),y:6*(.5-e.clientY/innerHeight),scale:1.012,duration:1,overwrite:true});
 },{signal});
 signal.addEventListener("abort",()=>{smooth.destroy();gsap.ticker.remove(tick);track.remove()});
}
