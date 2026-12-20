import { THREE as T } from "/lib/three-kit.js";

const clamp = T.MathUtils.clamp;
// Local X/Z positions in the imported plan, including the terrace and stair void.
function locator(root, house, signal) {
  const map = document.createElement("canvas");
  map.className = "as-map";
  map.width = map.height = 320;
  map.setAttribute("aria-hidden","true");
  root.querySelector(".as-tour").append(map);
  signal.addEventListener("abort",()=>map.remove(),{once:true});
  const pen = map.getContext("2d");
  return (floor,pos,yaw) => {
    pen.resetTransform();
    pen.clearRect(0,0,320,320);
    pen.translate(20,25);
    pen.scale(20,20);
    pen.lineWidth = .075;
    for (const r of house.rooms) {
      if (r.floor!==floor || r.name==="Roof") continue;
      pen.beginPath();
      for (const [x,z] of r.points) pen.lineTo(x,z);
      pen.closePath();
      pen.fillStyle="#ffffff22";
      pen.fill();
    }
    pen.strokeStyle="#faf0d9";
    for (const [level,x,z,u,v] of house.walls) {
      if (level!==floor) continue;
      pen.beginPath();pen.moveTo(x,z);pen.lineTo(u,v);pen.stroke();
    }
    pen.translate(clamp(pos.x,-.5,14.5),clamp(pos.z,-.6,13.9));
    pen.rotate(-yaw);
    pen.fillStyle="#ffd185";
    pen.beginPath();pen.moveTo(0,-.95);pen.lineTo(.48,.48);
    pen.lineTo(0,.28);pen.lineTo(-.48,.48);pen.closePath();pen.fill();
  };
}

export function walk({ root, S, house, blocks, actions, on, refresh, signal }) {
  const {canvas, camera, scene} = S;
  const $ = selector => root.querySelector(selector);
  const use = $("[data-use]"), lock = $("[data-lock]"), room = $("[data-room]");
  const initialOverlaps = new Set();
  const drawMap = locator(root,house,signal);
  const shots = house.cameras.slice();
  function stop(name, item, distance, pitch) {
    const {x,z,floor,angle} = item;
    shots.push({ x:x-Math.sin(angle)*distance, z:z+Math.cos(angle)*distance,
      y:house.levels[floor]+1.56, yaw:Math.PI+angle, pitch });
    const option = document.createElement("option");
    option.textContent=name;
    option.value=String(shots.length-1);
    room.append(option);
    signal.addEventListener("abort",()=>option.remove(),{once:true});
  }
  const find = (id, floor=0) => house.items.find(i=>i.id===id && i.floor===floor);
  stop("Television",find("flatTV"),2.2,.03);
  stop("Drawers",find("chest"),1.72,.69);
  stop("Wardrobe",house.items.find(i=>i.id==="wardrobe" && i.z<3),1.7,.32);
  shots.at(-1).x -= .18;
  stop("Bedroom door",find("door",1),-1.25,.32);
  shots.at(-1).yaw += Math.PI;
  const stair = find("curveStaircase");
  stop("Stairs",stair,stair.d*.39,-.3);
  const keys = new Set(), ray = new T.Raycaster(), pointer = new T.Vector2();
  const pos = camera.position;
  const upper = house.levels[1];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let yaw, pitch, floor, target, lastAction, drag, moved = true, index = 0, eye;
  camera.rotation.order = "YXZ";
  function jump(i) {
    lastAction = null;
    index = i;
    const shot = shots[i];
    floor = Number(shot.y > upper);
    eye = shot.y - floor*upper;
    pos.set(shot.x,shot.y,shot.z);
    yaw = Math.PI-shot.yaw;
    pitch = -shot.pitch;
    keys.clear();
    initialOverlaps.clear();
    for (const block of blocks) {
      if (block.floor===floor && collides(pos.x,pos.z,block,.14)) initialOverlaps.add(block);
    }
    moved = true;
  }

  const look = (x,y) => {
    lastAction = null;
    yaw -= x*.004; pitch = clamp(pitch-y*.004,-1.49,1.49);
    moved = true;
  };
  function pick(x=0,y=0) {
    pointer.set(x,y);
    ray.setFromCamera(pointer,camera);
    ray.far = 3;
    const hit = ray.intersectObjects(scene.children,true).find(h => h.object.material.depthWrite);
    return hit?.object.userData.action;
  }
  function toggle(action) {
    if (!action) return;
    lastAction = action;
    action.open = !action.open;
    action.switch?.(action.open);
    moved = true;
  }
  const locked = () => document.pointerLockElement === canvas;
  on(canvas,"pointerdown", e => {
    if (locked()) { toggle(target); return; }
    canvas.focus({preventScroll:true});
    drag = { id:e.pointerId, x:e.clientX,y:e.clientY, length:0 };
    canvas.setPointerCapture(e.pointerId);
  });
  on(document,"pointermove",e=>{
    if (locked()) look(e.movementX,e.movementY);
    else if (drag?.id===e.pointerId) {
      const x=e.clientX-drag.x, y=e.clientY-drag.y;
      drag.length+=Math.abs(x)+Math.abs(y);
      drag.x=e.clientX;drag.y=e.clientY;
      look(x,y);
    }
  });
  on(canvas,"pointerup",e=>{
    if (drag?.id!==e.pointerId) return;
    if (drag.length<5) {
      const r=canvas.getBoundingClientRect();
      toggle(pick((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height));
    }
    drag=null;
  });
  on(canvas,"pointercancel",()=>drag=null);
  if (!canvas.requestPointerLock) lock.hidden=true;
  on(lock,"click",async()=>{
    if (locked()) document.exitPointerLock();
    else try { await canvas.requestPointerLock(); } catch { lock.textContent="Drag to look"; }
  });
  on(document,"pointerlockchange",()=>{keys.clear();drag=null;lock.textContent=locked()?"Esc to release":"Mouse look";});
  const container=$(".as-tour");
  const full=$("[data-full]");
  if (!container.requestFullscreen) full.hidden=true;
  on(full,"click",()=>document.fullscreenElement ? document.exitFullscreen() : container.requestFullscreen().catch(()=>{}));
  on($("[data-reset]"),"click",()=>jump(index));
  on(use,"click",()=>toggle(target));
  const aliases = {arrowup:"w",arrowleft:"a",arrowdown:"s",arrowright:"d"};
  const key = e => aliases[e.key.toLowerCase()] || e.key.toLowerCase();
  on(window,"keydown",e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target.tagName==="SELECT" && e.key.startsWith("Arrow"))) return;
    const k=key(e);
    if (k==="e" && !e.repeat) toggle(target);
    if (["w","a","s","d"].includes(k)) { e.preventDefault();keys.add(k); }
  });
  on(window,"keyup",e=>keys.delete(key(e)));
  on(window,"blur",()=>{ keys.clear(); drag=null; });
  on(document,"visibilitychange",()=>keys.clear());
  signal.addEventListener("abort",()=>{if(locked())document.exitPointerLock();},{once:true});
  root.querySelectorAll("[data-key]").forEach(btn=>{
    on(btn,"pointerdown",e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.key);});
    on(btn,"lostpointercapture",()=>keys.delete(btn.dataset.key));
    on(btn,"pointerup",()=>keys.delete(btn.dataset.key));
  });

  const inside = (x,z,points) => {
    let within=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++) {
      const [a,b]=points[i], [c,d]=points[j];
      if ((b>z)!==(d>z) && x<(c-a)*(z-b)/(d-b)+a) within=!within;
    }
    return within;
  };
  const above = house.rooms.filter(r=>r.floor===1 && r.name!=="Roof");
  const stairs = house.items.find(i=>i.id==="curveStaircase");
  const stairZone = (x,z) => x>stairs.x-stairs.w/2 && x<stairs.x+stairs.w/2 && z>stairs.z-stairs.d/2-.15 && z<stairs.z+stairs.d/2;
  const doors = actions.filter(a=>a.type==="door");
  const collides = (x,z,b,pad) => {
    const c=Math.cos(b.angle||0),s=Math.sin(b.angle||0);
    const dx=x-b.x,dz=z-b.z;
    return Math.abs(dx*c+dz*s)<b.w/2+pad && Math.abs(-dx*s+dz*c)<b.d/2+pad;
  };
  jump(room.selectedIndex);
  function allowed(x,z) {
    if(x < -10 || z < -10 || x > 24 || z > 24) return false;
    if(stairZone(pos.x,pos.z) && pos.z<4.08 && pos.z>2.05 && !stairZone(x,z)) return false;
    if(floor && !stairZone(x,z) && !above.some(r=>inside(x,z,r.points)) &&
      !house.items.some(i=>i.floor===1 && i.wall!=null && collides(x,z,i,.08))) return false;
    for (const b of initialOverlaps) if (!collides(pos.x,pos.z,b,.14)) initialOverlaps.delete(b);
    if (blocks.some(b=>b.floor===floor && !initialOverlaps.has(b) && collides(x,z,b,.14))) return false;
    for(const action of doors) {
      if (action.item.floor!==floor || !collides(x,z,action.item,.14)) continue;
      if (!action.open) toggle(action);
      if (action.value<.78) return false;
    }
    return true;
  }
  S.frame = (_,dt) => {
    let redraw = moved;
    const dx=Number(keys.has("d"))-Number(keys.has("a")), dz=Number(keys.has("s"))-Number(keys.has("w"));
    if (dx || dz) {
      lastAction = null;
      const speed=dt*2.5/Math.hypot(dx,dz), c=Math.cos(yaw),s=Math.sin(yaw);
      const nextX=pos.x+(dx*c+dz*s)*speed, nextZ=pos.z+(dz*c-dx*s)*speed;
      if(allowed(nextX,pos.z)) pos.x=nextX;
      if(allowed(pos.x,nextZ)) pos.z=nextZ;
      const y=stairZone(pos.x,pos.z) ? upper*clamp((stairs.z+stairs.d/2-pos.z)/stairs.d,0,1) : floor*upper;
      floor=Number(y>upper/2);
      pos.y=eye+y;
      redraw=true;
    }
    for(const a of actions) {
      const goal=Number(a.open);
      if(a.value===goal) continue;
      a.value = reduced ? goal : clamp(a.value + (goal?1:-1)*dt*1.7,0,1);
      const ease = a.value*a.value*(3-2*a.value);
      if(a.type==="door") a.mount.rotation.y=-ease*1.51;
      if(a.type==="wardrobe") a.mount.rotation.y=Math.sign(a.mount.position.x)*ease*1.55;
      if(a.type==="slider") a.mount.position.x=a.dir*ease*a.item.w*.43;
      if(a.type==="drawer") a.mount.position.z=ease*a.item.d*.68;
      refresh();
      redraw=true;
    }
    if(redraw) {
      camera.rotation.set(pitch,yaw,0,"YXZ");
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      drawMap(floor,pos,yaw);
      target=lastAction || pick();
      use.hidden=!target;
      if(target) use.textContent=(target.type==="TV" ? (target.open?"Switch off":"Switch on") : (target.open?"Close":"Open"))+" "+target.type+" · E";
      moved=false;
    }
    return redraw;
  };
  return jump;
}
