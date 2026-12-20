export function controls({root,signal}) {
  const one=s=>root.querySelector(s);
  const on=(el,type,fn)=>el?.addEventListener(type,fn,{signal});
  const menu=one(".cd-menu");
  const toggle=open=>menu.setAttribute("aria-expanded",String(open));
  on(menu,"click",()=>toggle(menu.getAttribute("aria-expanded")!=="true"));
  on(document,"click",e=>{if(!menu.contains(e.target))toggle(false)});
  on(document,"keydown",e=>{
    if(e.key==="Escape" && menu.getAttribute("aria-expanded")==="true"){toggle(false);menu.focus()}
  });
  const line=one("[data-line]"), ball=one("[data-ball]");
  root.querySelectorAll("[data-shot]").forEach(btn=>on(btn,"click",()=>{
    root.querySelectorAll("[data-shot]").forEach(other=>other.setAttribute("aria-pressed",String(btn===other)));
    root.querySelectorAll("[data-copy]").forEach(copy=>copy.hidden=copy.dataset.copy!==btn.dataset.shot);
    line.setAttribute("d",btn.dataset.path);
    const end=line.getPointAtLength(line.getTotalLength());
    ball.setAttribute("cx",end.x);
    ball.setAttribute("cy",end.y);
  }));
  const filters=root.querySelectorAll("[data-filter]");
  filters.forEach(btn=>on(btn,"click",()=>{
    filters.forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
    const group=btn.dataset.filter;
    let count=0;
    root.querySelectorAll("[data-session]").forEach(slot=>{
      const s=slot.dataset.session;
      slot.hidden=group!=="All sessions" && !s.startsWith(group) && !["Match day","Fielding for all"].includes(s);
      if(!slot.hidden)count++;
    });
    root.querySelectorAll("[data-day]").forEach(day=>day.hidden=!day.querySelector("[data-session]:not([hidden])"));
    one("[data-count]").textContent=count+" slots shown · "+group;
  }));
  const form=one(".cd-trial form"), review=one(".cd-review");
  if(form){
    const group=new URLSearchParams(location.search).get("group");
    if(["0","1","2"].includes(group)) form.elements.group.selectedIndex=Number(group);
    on(form,"submit",e=>{
      e.preventDefault();
      const data=new FormData(form);
      review.querySelector("p").textContent=[data.get("group"),data.get("role"),data.get("slot")].join("\n");
      form.hidden=true;
      review.hidden=false;
      review.querySelector("h2").focus();
    });
    on(review.querySelector("button"),"click",()=>{
      review.hidden=true;
      form.hidden=false;
      form.elements.group.focus();
    });
  }
}

export function motion({root,gsap,signal}) {
  const one=s=>root.querySelector(s);
  const hero=one(".cd-hero");
  gsap.from(root.querySelectorAll(hero?".cd-text h1 span":".cd h1"),{y:28,opacity:0,stagger:.08,duration:.68,ease:"power3.out"});
  root.querySelectorAll(".cd-cards article,.cd-field,.cd-trial form").forEach(el=>{
    gsap.from(el,{scrollTrigger:{trigger:el,start:"top 97%",once:true},y:36,opacity:0,duration:.7,ease:"power2.out"});
  });
  const lab=one(".cd-lab");
  if(lab){
    const line=one("[data-line]"),ball=one("[data-ball]"), replay=one("[data-replay]");
    replay.style.display="inline-block";
    const path={t:0};
    function play(){
      const length=line.getTotalLength();
      gsap.fromTo(path,{t:0},{t:1,duration:1,ease:"power2.out",overwrite:true,onUpdate(){
        const p=line.getPointAtLength(length*path.t);
        ball.setAttribute("cx",p.x);
        ball.setAttribute("cy",p.y);
      }});
    }
    lab.querySelectorAll("[data-shot],[data-replay]").forEach(btn=>btn.addEventListener("click",play,{signal}));
    signal.addEventListener("abort",()=>gsap.killTweensOf(path));
    play();
  }
  if(!hero)return;
  const display=one(".cd-display"), play=one("[data-play]");
  gsap.from(display,{scale:.88,rotation:-7,duration:1,ease:"power3.out"});
  import("./kit.js").then(async({setup})=>{
    if(signal.aborted)return;
    const state=await setup(root,signal);
    if(!state || signal.aborted)return;
    const context=gsap.context(()=>{
      gsap.to(state,{progress:1,ease:"none",scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:.4}});
      const turn=gsap.quickTo(state,"turn",{duration:.55,ease:"power2.out"});
      display.addEventListener("pointermove",e=>{
        if(e.pointerType==="touch")return;
        const r=display.getBoundingClientRect();
        turn(((e.clientX-r.left)/r.width-.5)*.55);
      },{signal});
      display.addEventListener("pointerleave",()=>turn(0),{signal});
      play.hidden=false;
      play.addEventListener("click",()=>{
        gsap.fromTo(state,{delivery:0},{delivery:1,overwrite:"auto",duration:1.55,ease:"none",onComplete:()=>{state.delivery=-1}});
      },{signal});
    },root);
    signal.addEventListener("abort",()=>{gsap.killTweensOf(state);context.revert()});
  }).catch(()=>{one("[data-kit]").removeAttribute("data-three")});
}
