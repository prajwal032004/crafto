export function controls({root,signal}){
  const one=s=>root.querySelector(s);
  const menu=one(".ph-menu");
  const close=()=>menu.setAttribute("aria-expanded","false");
  document.addEventListener("click",e=>{
    if(e.target===menu)menu.setAttribute("aria-expanded",String(menu.getAttribute("aria-expanded")!=="true"));
    else close();
  },{signal});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){close();menu.focus()}
  },{signal});
  const hero=one(".ph-hero");
  if(hero){
    const scents=JSON.parse(one("[data-scents]").textContent);
    const state={index:0,angle:0,spray:0};
    const stage=one("[data-flask]");
    const buttons=root.querySelectorAll(".ph-picker button");
    function select(i,sprayed){
      state.index=i;
      hero.dataset.tone=i;
      buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
      stage.querySelectorAll("img").forEach((img,j)=>img.hidden=i!==j);
      one(".ph-scent h2").textContent=scents[i][1];
      one(".ph-scent p").textContent=sprayed?scents[i].slice(3,6).join(" · "):scents[i][2]+" · Eau de parfum";
      hero.dispatchEvent(new CustomEvent(sprayed?"spritz":"blend"));
    }
    buttons.forEach((btn,i)=>btn.addEventListener("click",()=>select(i,false),{signal}));
    root.querySelectorAll("[data-spray]").forEach(btn=>btn.addEventListener("click",()=>select(state.index,true),{signal}));
    hero.flask=state;
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      import("./bottle.js").then(({setup})=>{
        if(!signal.aborted)return setup(stage,signal,state,scents.map(s=>s[1]));
      }).catch(()=>stage.dataset.three="none");
    }
  }
  const items=[...root.querySelectorAll("[data-product]")];
  if(!items.length)return;
  const review=one("[data-review]");
  const money=v=>"₹"+v.toLocaleString("en-IN");
  const quantities=items.map(()=>0);
  let reviewing=false;
  function update(){
    let total=0;
    const lines=[];
    items.forEach((item,i)=>{
      const n=quantities[i],sum=n*Number(item.dataset.product);
      const [minus,plus]=item.querySelectorAll("button");
      item.querySelector("output").textContent=n;
      minus.disabled=reviewing||!n;plus.disabled=reviewing||n>=9;
      if(n)lines.push(n+" × "+item.querySelector("h3").textContent+" · "+money(sum));
      total+=sum;
    });
    if(quantities[0]&&quantities.slice(1).some(Boolean)){
      total-=650;lines.push("Discovery credit −₹650");
    }
    lines.push(total?"Total  "+money(total):"Choose a set or a bottle to begin.");
    one("[data-summary]").textContent=lines.join("\n");
    review.disabled=!total;
    review.textContent=reviewing?"Edit selection ↩":"Review order ↗";
    one(".ph-shop aside h2").textContent=reviewing?"Order preview":"Your selection";
  }
  items.forEach((item,i)=>item.querySelectorAll("button").forEach((b,j)=>b.addEventListener("click",()=>{
    quantities[i]+=j?1:-1;update();
  },{signal})));
  review.addEventListener("click",()=>{reviewing=!reviewing;update()},{signal});
  update();
}

export function motion({root,gsap,signal}){
  const one=s=>root.querySelector(s);
  const hero=one(".ph-hero");
  gsap.from(one(".ph h1"),{opacity:0,y:25,duration:.9,ease:"power3.out"});
  root.querySelectorAll(".ph-grid a,.ph-pair,.ph-quote h2,.ph-shop article").forEach(el=>{
    gsap.from(el,{y:36,opacity:0,duration:.85,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 99%",once:true}});
  });
  if(!hero)return;
  const state=hero.flask;
  const flask=one("[data-flask]");
  const turn=gsap.quickTo(state,"angle",{duration:.7,ease:"power2.out"});
  flask.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse"){
      const r=flask.getBoundingClientRect();
      turn(((e.clientX-r.left)/r.width-.5)*.8);
    }
  },{signal});
  flask.addEventListener("pointerleave",()=>turn(0),{signal});
  gsap.to(one(".ph-hero>.ph-leaves"),{yPercent:12,rotation:4,scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:.5}});
  const caption=one(".ph-scent");
  const reveal=()=>gsap.fromTo(caption,{y:7,opacity:.5},{y:0,opacity:1,duration:.6,overwrite:true});
  hero.addEventListener("blend",()=>{
    gsap.killTweensOf(state,"spray");state.spray=0;
    gsap.fromTo(state,{angle:-.45},{angle:0,duration:.85,ease:"power3.out",overwrite:"auto"});
    reveal();
  },{signal});
  hero.addEventListener("spritz",()=>{
    gsap.fromTo(state,{spray:0},{spray:1,duration:1.65,ease:"none",overwrite:"auto"});
    reveal();
  },{signal});
  signal.addEventListener("abort",()=>gsap.killTweensOf([state,caption]));
}
