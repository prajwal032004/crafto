const stops=[0,.25,.61,1];
const images=["river","front","deck","room"];

export function controls({root,signal}){
  const one=s=>root.querySelector(s);
  const nights=one("[data-nights]");
  if(nights){
    const fleet=root.querySelectorAll("[data-rate]");
    function estimate(boat){
      fleet.forEach(btn=>btn.setAttribute("aria-pressed",String(btn===boat)));
      const total=Number(boat.dataset.rate)*Number(nights.value);
      one("[data-name]").textContent=boat.querySelector("strong").textContent;
      one("output").textContent="₹"+total.toLocaleString("en-IN")+" for "+nights.selectedOptions[0].textContent;
    }
    fleet.forEach(btn=>btn.addEventListener("click",()=>estimate(btn),{signal}));
    nights.addEventListener("change",()=>estimate(one("[data-rate][aria-pressed=true]")),{signal});
    estimate(fleet[0]);
  }
  const tour=one(".sw-tour");
  if(!tour)return;
  const world=one(".sw-world");
  const buttons=tour.querySelectorAll("[data-stop]");
  const captions=tour.querySelectorAll("[data-caption]");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state={progress:0,look:0,active:-1};
  function show(i){
    if(state.active===i)return;
    state.active=i;
    tour.dataset.stop=i;
    buttons.forEach((btn,j)=>btn.setAttribute("aria-pressed",String(i===j)));
    captions.forEach((el,j)=>el.hidden=i!==j);
    one(".sw-scroll").textContent=i===3?"Life aboard ↓":i?"Continue ↓":reduced?"Next view ↓":"Scroll to board ↓";
    if(world.dataset.three!=="ready"){
      const path="/sites/slow-water/";
      world.querySelector("source").srcset=path+(i?images[i]:"phone")+".webp";
      world.querySelector("img").src=path+images[i]+".webp";
    }
  }
  function go(i){
    if(!tour.hasAttribute("data-live")){show(i);return}
    const offset=parseFloat(getComputedStyle(one(".sw-view")).top);
    const start=tour.getBoundingClientRect().top+scrollY-offset;
    const distance=tour.offsetHeight-one(".sw-view").offsetHeight;
    window.scrollTo({top:start+stops[i]*distance,behavior:"smooth"});
  }
  buttons.forEach((btn,i)=>btn.addEventListener("click",()=>go(i),{signal}));
  one(".sw-scroll").addEventListener("click",e=>{
    if(state.active===3)return;
    e.preventDefault();go(state.active+1);
  },{signal});
  show(0);
  tour.cruise={state,show};
  if(reduced)return;
  import("./river.js").then(({create})=>{
    if(!signal.aborted)return create(world,signal,state);
  }).catch(()=>world.dataset.three="none");
  world.addEventListener("webglcontextlost",()=>{
    const i=state.active;state.active=-1;show(i);
  },{capture:true,signal});
}

export function motion({root,gsap,signal}){
  const tour=root.querySelector(".sw-tour");
  if(tour){
    const {state,show}=tour.cruise;
    const view=tour.querySelector(".sw-view");
    tour.dataset.live="";
    const look=gsap.quickTo(state,"look",{duration:.8,ease:"power2.out"});
    view.addEventListener("pointermove",e=>{
      if(e.pointerType==="mouse")look((e.clientX/innerWidth-.5)*.6);
    },{signal});
    view.addEventListener("pointerleave",()=>look(0),{signal});
    gsap.fromTo(state,{progress:0},{progress:1,ease:"none",scrollTrigger:{
      trigger:tour,start:()=>"top "+parseFloat(getComputedStyle(view).top),
      end:()=>"+="+(tour.offsetHeight-view.offsetHeight),scrub:.3,invalidateOnRefresh:true
    },onUpdate(){
      const p=state.progress;
      show(p<.14?0:p<.44?1:p<.835?2:3);
      view.style.setProperty("--progress",p);
    }});
    signal.addEventListener("abort",()=>{delete tour.dataset.live;gsap.killTweensOf(state)});
  }
  gsap.from(root.querySelector(".sw h1"),{opacity:0,y:20,duration:.8,ease:"power3.out"});
  root.querySelectorAll(".sw-pair>*,.sw-days article,.sw-fleet button,.sw-note").forEach(el=>{
    gsap.from(el,{y:32,opacity:0,ease:"power2.out",duration:.75,scrollTrigger:{trigger:el,start:"top 98%",once:true}});
  });
}
