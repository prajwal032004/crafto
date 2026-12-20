export function controls({root,signal}){
  const one=s=>root.querySelector(s);
  const form=one(".kr form"),review=one(".kr-review"),menu=one(".kr-menu");
  document.addEventListener("click",e=>{
    menu.setAttribute("aria-expanded",String(e.target===menu&&menu.getAttribute("aria-expanded")!=="true"));
  },{signal});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){
      menu.setAttribute("aria-expanded","false");menu.focus();
    }
  },{signal});
  function edit(){
    form.hidden=false;review.hidden=true;
  }
  root.querySelectorAll("[data-plan]").forEach(btn=>btn.addEventListener("click",()=>{
    edit();form.elements.plan.selectedIndex=Number(btn.dataset.plan);
  },{signal}));
  const topics=root.querySelectorAll("[data-topic]");
  topics.forEach((btn,i)=>btn.addEventListener("click",()=>{
    topics.forEach(other=>other.setAttribute("aria-pressed",String(btn===other)));
    root.querySelectorAll("[data-description]").forEach((p,j)=>p.hidden=i!==j);
    edit();form.elements.topic.selectedIndex=i+1;
  },{signal}));
  form.addEventListener("submit",e=>{
    e.preventDefault();
    review.querySelector("p").textContent=[form.elements.plan.value,form.elements.topic.value].join(" / ");
    form.hidden=true;review.hidden=false;
    review.querySelector("h3").focus({preventScroll:true});
  },{signal});
  review.querySelector("button").addEventListener("click",()=>{
    edit();form.elements.plan.focus({preventScroll:true});
  },{signal});
}

export function motion({root,gsap,signal}){
  const one=s=>root.querySelector(s);
  const walk=one(".kr-walk"),screen=one(".kr-screen"),box=one(".kr-canvas");
  const copy=one(".kr-copy"),enter=one(".kr-enter"),settle=one(".kr-settle");
  const mobile=matchMedia("(max-width: 760px) and (orientation: portrait)");
  const state={progress:0,turn:0,mobile:mobile.matches};
  mobile.addEventListener("change",()=>state.mobile=mobile.matches,{signal});
  gsap.from(copy.children,{opacity:0,y:18,duration:.7,stagger:.075,ease:"power3.out"});
  root.querySelectorAll(".kr-grid article,.kr-pair>div,.kr-pair figure").forEach(el=>{
    gsap.from(el,{opacity:0,y:26,ease:"power2.out",duration:.7,scrollTrigger:{trigger:el,start:"top 97%",once:true}});
  });
  // The global Lenis instance owns scroll input. ScrollTrigger follows its native scroll position.
  walk.dataset.live="";
  const timeline=gsap.timeline({
    scrollTrigger:{
      trigger:walk,
      start:()=>"top "+parseFloat(getComputedStyle(screen).top),
      end:()=>"+="+(walk.offsetHeight-screen.offsetHeight),
      scrub:.28,invalidateOnRefresh:true
    }
  });
  timeline.fromTo(state,{progress:0},{progress:1,duration:1,ease:"none"},0)
    .to(copy,{autoAlpha:0,y:-34,duration:.22,ease:"power1.out"},0)
    .to(enter,{autoAlpha:0,duration:.14},0)
    .fromTo(settle,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.16},.84);
  const turn=gsap.quickTo(state,"turn",{duration:.84,ease:"power2.out"});
  screen.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse")turn((e.clientX/innerWidth-.5)*1.28);
  },{signal});
  screen.addEventListener("pointerleave",()=>turn(0),{signal});
  const fallback=()=>{
    if(signal.aborted)return;
    timeline.scrollTrigger?.kill();
    timeline.revert();
    delete walk.dataset.live;
    box.dataset.three="none";
  };
  box.addEventListener("webglcontextlost",fallback,{capture:true,signal});
  import("./room.js").then(async({enter})=>{
    if(signal.aborted)return;
    await enter(box,signal,state);
    if(box.dataset.three!=="ready")fallback();
  }).catch(fallback);
  signal.addEventListener("abort",()=>{delete walk.dataset.live;gsap.killTweensOf(state)});
}
