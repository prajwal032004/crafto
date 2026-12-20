import { THREE as T, stage, model, texture, hdr, Buffers } from "/lib/three-kit.js";
import { walk } from "./walk.js";

const base = "/sites/aster-residences/";
const clamp = T.MathUtils.clamp;


// Wall openings are measured from the back edge of each catalogue model.
// An already-open door has a much deeper bounding box than its jamb.
function opening(item) {
  const offset = (item.wall - .5) * item.d;
  return { ...item, x: item.x - Math.sin(item.angle)*offset, z: item.z + Math.cos(item.angle)*offset };
}

export async function create(root, box, house, signal) {
  const mode = box.dataset.scene, tour = mode === "tour", plan = mode === "plan", plot = mode === "plot";
  const S = stage(box, { signal, fov: tour ? 68 : 40, exposure: 1.15 });
  if (!S) return null;
  const { scene, camera, renderer, canvas } = S;
  const on = (el, name, fn, options) => el.addEventListener(name, fn, { signal, ...options });
  const [library, oak, stone, sky, grass] = await Promise.all([
    model(base+"furniture.glb"), texture(base+"oak.webp"), texture(base+"stone.webp"),
    hdr(base+"sky.hdr"), texture(base+"grass.webp")
  ]);
  if (signal.aborted) return;
  for (const t of [oak, stone, grass]) t.wrapS = t.wrapT = T.RepeatWrapping;
  const mats = new Map();
  function material(color, map = null, metalness = 0) {
    const id = color + "/" + map?.id + "/" + metalness;
    if (!mats.has(id)) mats.set(id, new T.MeshStandardMaterial({
      color, map, metalness, roughness: metalness ? .32 : .75, side: T.DoubleSide,
    }));
    return mats.get(id);
  }
  const glass = new T.MeshStandardMaterial({ color: 0xc6e3e8, transparent: true, opacity: .19, depthWrite: false, roughness: .16, metalness: .45, side: T.DoubleSide });
  const oakMat = material(0xe8c69f, oak), walnut = material(0x896347, oak), limestone = material(0xf2dfc4, stone);
  const plaster = material(0xeee7d8), brass = material(0xc99755, null, .65), black = material(0x292721, null, .35);
  const screen = new T.MeshStandardMaterial({ color: 0x11161b, metalness: .45, roughness: .15 });
  const screenOn = new T.MeshBasicMaterial({ envMap: sky, color: 0x92b9d6, reflectivity: .48 });
  const solid = (g, mat, parent) => {
    const mesh = new T.Mesh(g, mat);
    mesh.castShadow = mat !== glass;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const group = parent => { const g = new T.Group(); parent.add(g); return g; };
  const building = group(scene), levels = house.levels.map(y => {
    const g = group(building); g.position.y = y; return g;
  });
  const blocks = [], actions = [], openings = house.items.filter(i => i.wall != null).map(opening);
  const min = new T.Vector2(Infinity, Infinity), max = new T.Vector2(-Infinity, -Infinity);
  house.rooms.forEach(r => r.points.forEach(([x,z]) => { min.min({x,y:z}); max.max({x,y:z}); }));
  const centre = new T.Vector3((min.x+max.x)/2,0,(min.y+max.y)/2);
  const shapeSize = max.clone().sub(min);


  // Planar texture coordinates in metres keep wood grain consistent across adjoining pieces.
  function mapped(geo, scale = 2) {
    const {position: p, normal: n} = geo.attributes;
    const uv = [];
    for (let i = 0; i < p.count; i++) {
      const x = Math.abs(n.getX(i)) > .6 ? p.getZ(i) : p.getX(i);
      const y = Math.abs(n.getY(i)) > .6 ? p.getZ(i) : p.getY(i);
      uv.push(x/scale, y/scale);
    }
    geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    return geo;
  }
  for (const r of house.rooms) {
    const shape = new T.Shape(r.points.map(([x,z]) => new T.Vector2(x,-z)));
    const slab = new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false});
    slab.rotateX(-Math.PI/2).translate(0,-.12,0);
    const outside = ["Roof","Terrace","Balcony","Bathroom"].includes(r.name);
    solid(mapped(slab,3),outside ? limestone : oakMat,levels[r.floor]);
    if (!plan && r.floor) {
      const ceiling = new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,-.122,0);
      solid(ceiling,plaster,levels[r.floor]);
    }
  }
  for (const [floor,x1,z1,x2,z2,height,t] of house.walls) {
    const alongX = Math.abs(x2-x1) > Math.abs(z2-z1);
    const fixed = alongX ? (z1+z2)/2 : (x1+x2)/2;
    const a = Math.min(alongX?x1:z1,alongX?x2:z2), b = Math.max(alongX?x1:z1,alongX?x2:z2);
    const holes = openings.filter(o => Math.abs((alongX?o.z:o.x)-fixed)<.08 &&
      (Math.abs(Math.sin(o.angle)) < .5) === alongX &&
      o.y + house.levels[o.floor] < house.levels[floor]+height &&
      o.y + house.levels[o.floor]+o.h > house.levels[floor]).map(o => {
        const mid = alongX?o.x:o.z;
        return { lo:mid-o.w/2, hi:mid+o.w/2, y:o.y + house.levels[o.floor]-house.levels[floor], h:o.h };
      }).filter(o => o.lo<b && o.hi>a).sort((l,r)=>l.lo-r.lo);
    function section(start,end,low,high) {
      const len = end-start, h = high-low;
      if (len < .001 || h < .001) return;
      const mid = (start+end)/2, x = alongX?mid:fixed, z = alongX?fixed:mid;
      const w = alongX?len:t, d = alongX?t:len;
      const geo = new T.BoxGeometry(w,h,d).translate(x,low+h/2,z);
      solid(mapped(geo,3),t>.2 ? material(0xfff9ee,stone) : plaster,levels[floor]);
      if (low < 1.66 && high > .23) blocks.push({ x,z,w,d,floor });
      if (low === 0 && high > 1 && t>.04) {
        const trim = new T.BoxGeometry(w+.012,.068,d+.012).translate(x,.034,z);
        solid(trim,material(0xb4a088),levels[floor]);
      }
    }
    let start = a;
    for (const hole of holes) {
      section(start,Math.min(b,hole.lo),0,height);
      section(Math.max(start,hole.lo),Math.min(b,hole.hi),0,hole.y);
      section(Math.max(start,hole.lo),Math.min(b,hole.hi),hole.y+hole.h,height);
      start = Math.max(start,hole.hi);
    }
    section(start,b,0,height);
  }

  const contactCanvas = document.createElement("canvas");
  contactCanvas.width = contactCanvas.height = 96;
  const ctx = contactCanvas.getContext("2d");
  const falloff = ctx.createRadialGradient(48,48,10,48,48,48);
  falloff.addColorStop(0,"#0009"); falloff.addColorStop(.65,"#0004"); falloff.addColorStop(1,"#0000");
  ctx.fillStyle = falloff; ctx.fillRect(0,0,96,96);
  const shadowMat = new T.MeshBasicMaterial({ map:new T.CanvasTexture(contactCanvas), transparent:true, depthWrite:false });
  function finish(i,part,coat) {
    const id = i.id;
    if (/window_pane/i.test(part) || (i.wall != null && coat === "flltgrey")) return glass;
    if (/handle|^sweethome3d_hinge/i.test(part)) return brass;
    if (/Lamp|Uplight/.test(id)) return /white|yellow/.test(coat) ? material(0xffefc6) : brass;
    if (i.wall != null) return /door/i.test(id) && /door/i.test(part) ? walnut : black;
    if (id === "plant" || id === "flowers") return /feuille|leaf|stem|tige/i.test(part) ? material(0x365339) : material(0xb98e65);
    if (i.name === "Carpet") return material(0xc2ab92,stone);
    if (/sofa|armchair/i.test(id)) return material(id==="armchair"?0x8d694c:0xd9c9ae);
    if (/pillow|matress|mattress/i.test(part)) return plaster;
    if (/blanket|drap|couverture/i.test(part)) return material(0x788b85);
    if (id === "flatTV") return /screen/i.test(part) ? screen : black;
    if (/bookcase|cabinet|staircase|wardrobe|table|chest|bed|slidingDoors|chair/i.test(id)) return /silver|grey/.test(coat) ? black : walnut;
    if (/black|dkgrey/.test(coat) || id==="piano") return black;
    if (/silver|grey/.test(coat)) return material(0xaaa69d,null,.55);
    return plaster;
  }
  const sources = new Map(library.scene.children.map(child => [child.name,child]));
  for (let i of house.items) {
    // Use the matching closed catalogue leaf for doors authored in the open pose.
    if (i.id === "openDoor") {
      const o = opening(i);
      i = {...o, id:"door",d:.145,x:o.x-Math.sin(i.angle)*.025,z:o.z+Math.cos(i.angle)*.025};
    }
    const source = sources.get(i.id);
    const obj = group(levels[i.floor]);
    obj.position.set(i.x,i.y,i.z); obj.rotation.y = -i.angle;
    if (i.mirror) obj.scale.x = -1;
    const moving = new Map();
    const hinge = source.children.find(c => c.userData.part?.includes("_hinge_1_3"));
    let pivot = new T.Vector3(-.45,0,0);
    if (hinge) {
      hinge.geometry.computeBoundingBox();
      hinge.geometry.boundingBox.getCenter(pivot);
    }
    pivot.multiply(new T.Vector3(i.w,0,i.d));
    for (const child of source.children) {
      const {part,finish:coat} = child.userData;
      const geo = child.geometry.clone().scale(i.w,i.h,i.d);
      const mat = finish(i,part,coat);
      if (mat.map === oak || mat.map === stone) mapped(geo,1.5);
      const wardrobe = tour && i.id === "wardrobe" && part.match(/opening_on_hinge_(\d+)/);
      const slider = tour && i.id==="sliderWindow126x200" && part.match(/on_rail_(\d+)/);
      const leaf = tour && /^(door|frontDoor|frenchWindow85x200)$/.test(i.id) && part.includes("opening_on_hinge");
      const drawer = tour && i.id==="chest" && part.match(/rail_(\d+)_/);
      const tv = tour && mat===screen;
      const key = wardrobe ? "wardrobe"+wardrobe[1] : slider ? "slider"+slider[1] : leaf ? "door" : drawer ? drawer[1] : tv ? "TV" : "";
      let parent = obj;
      if (key) {
        if (!moving.has(key)) {
          const mount = group(obj);
          if (leaf) mount.position.copy(pivot);
          if (wardrobe) {
            const pin = source.children.find(c=>c.userData.part === "sweethome3d_hinge_"+wardrobe[1]);
            pin.geometry.computeBoundingBox();
            pin.geometry.boundingBox.getCenter(mount.position).multiply(new T.Vector3(i.w,0,i.d));
          }
          const action = { mount, item:i, type:wardrobe?"wardrobe":slider?"slider":leaf?"door":drawer?"drawer":"TV", open:false, value:0 };
          moving.set(key,action); actions.push(action);
        }
        parent = moving.get(key).mount;
        if (leaf || wardrobe) geo.translate(-parent.position.x,0,-parent.position.z);
        if (slider) {
          geo.computeBoundingBox();
          moving.get(key).dir = geo.boundingBox.getCenter(new T.Vector3()).x>0 ? -1 : 1;
        }
      }
      const mesh = solid(geo,mat,parent);
      if (key) mesh.userData.action = moving.get(key);
      if (tv) moving.get(key).switch = on => { mesh.material = on ? screenOn : screen; };
    }
    if (i.wall == null && i.y < 1.45 && i.h+i.y > .23 && i.id!=="curveStaircase") {
      blocks.push(i);
      if (i.y < .05) {
        const shade = solid(new T.PlaneGeometry(i.w*1.6,i.d*1.6),shadowMat,obj);
        shade.rotation.x = -Math.PI/2; shade.position.y = .018; shade.castShadow = false;
      }
    }
  }

  // Batch static surfaces per storey. Hinges and runners retain local coordinates.
  for (const floor of levels) {
    const batches = new Map();
    floor.updateMatrixWorld(true);
    const inverse = floor.matrixWorld.clone().invert();
    floor.traverse(o => {
      if (!o.isMesh || o.userData.action || o.material.transparent) return;
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
      if (!o.material.map) g.deleteAttribute("uv");
      if (!batches.has(o.material)) batches.set(o.material, []);
      batches.get(o.material).push(g);
      o.visible = false;
    });
    for (const [mat,geos] of batches) solid(Buffers.mergeGeometries(geos),mat,floor);
    const remove = [];
    floor.traverse(o => { if (o.isMesh && !o.visible) remove.push(o); });
    remove.forEach(o => { o.removeFromParent(); o.geometry.dispose(); });
  }

  scene.environment = sky;
  scene.environmentIntensity = tour ? .48 : .4;
  scene.background = plan || plot ? new T.Color(0xd6cdbb) : sky;
  scene.backgroundIntensity = .65;
  scene.add(new T.HemisphereLight(0xfff4e0,0xdac8b4,tour ? .9 : .72));
  const sun = new T.DirectionalLight(0xffdfaf, plan ? 2 : 3.4);
  sun.target.position.copy(centre);
  sun.position.copy(centre).add(new T.Vector3(-11,14,12));
  sun.castShadow = true;
  const radius = 13;
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,bottom:-radius,top:radius,near:.1,far:55});
  sun.shadow.camera.updateProjectionMatrix();
  const resolution = S.small ? 1024 : 2048;
  sun.shadow.mapSize.set(resolution,resolution);
  sun.shadow.bias = -.00024; sun.shadow.normalBias = .012;
  sun.shadow.radius = 3;
  scene.add(sun,sun.target);
  renderer.shadowMap.autoUpdate = false;
  function refresh() { S.dirty = true; renderer.shadowMap.needsUpdate = true; }
  if (!plan && !plot) {
    const ground = solid(mapped(new T.PlaneGeometry(250,250).rotateX(-Math.PI/2),6),material(0xb6b989,grass),scene);
    ground.position.y = -.135;
    scene.fog = new T.FogExp2(0xd6dacc,.012);
    const tree = (await model("/sites/long-sunday/tree-oak.glb")).scene;
    if (signal.aborted) return;
    const bounds = new T.Box3().setFromObject(tree);
    const size = bounds.getSize(new T.Vector3());
    const centreTree = bounds.getCenter(new T.Vector3());
    for (let i=0;i<20;i++) {
      const a = i * 2.4, r = 19 + (i%4)*3;
      const copy = tree.clone(), k = (7+i%6)/size.y;
      const grove = group(scene);
      grove.position.set(centre.x+Math.cos(a)*r,-.15,centre.z+Math.sin(a)*r);
      copy.scale.multiplyScalar(k);
      copy.position.add(new T.Vector3(-centreTree.x,-bounds.min.y,-centreTree.z).multiplyScalar(k));
      grove.rotation.y = a;
      grove.add(copy);
    }
  }
  const api = {};
  const reset = root.querySelector("[data-reset]");
  if (tour) {
    api.jump = walk({ root, S, house, blocks, actions, on, refresh, signal });
  } else {
    let spin, tilt, zoom, span = 21;
    const update = () => {
      const diagonal = span / Math.min(1,S.wide);
      const distance = zoom * (mode==="hero" ? 1 : 1.48) * diagonal;
      const target = centre.clone();
      target.y = plan ? 1 : mode==="hero" ? (S.wide<1 ? -1.2 : 1.3) : 0;
      camera.position.set(Math.sin(spin)*Math.cos(tilt),Math.sin(tilt),Math.cos(spin)*Math.cos(tilt))
        .multiplyScalar(distance).add(target);
      camera.lookAt(target);
      S.dirty = true;
    };
    function restore() {
      spin = plan ? -.16 : -.68;
      tilt = plan ? 1.18 : plot ? 1.12 : .165;
      zoom = mode==="hero" ? 1.08 : 1;
      update();
    }
    S.resize = update;
    restore();
    on(reset,"click",restore);
    root.querySelectorAll("[data-spin]").forEach(btn => on(btn,"click",()=>{spin += Number(btn.dataset.spin)*Math.PI/6;update();}));
    on(canvas,"pointerdown",e=>canvas.setPointerCapture(e.pointerId));
    on(canvas,"pointermove",e=>{
      if (!canvas.hasPointerCapture(e.pointerId)) return;
      spin -= e.movementX*.007;
      tilt = clamp(tilt+e.movementY*.005, .045,1.565);
      update();
    });
    if (mode!=="hero") on(canvas,"wheel",e=>{
      e.preventDefault(); zoom = clamp(zoom*Math.exp(e.deltaY*.001),.5,2); update();
    },{ passive:false });
    if (plan) {
      api.floor = n => {
        levels.forEach((g,i)=> {g.visible = n===i;});
        building.position.y = -house.levels[n];
        refresh();
      };
      api.floor(0);
    }
    if (plot) {
      const land = solid(new T.PlaneGeometry().rotateX(-Math.PI/2),material(0x7a875c,grass),scene);
      grass.repeat.set(5,5);
      land.position.copy(centre); land.position.y = -.14;
      const boundary = new T.LineLoop(new T.BufferGeometry().setFromPoints([
        new T.Vector3(-.5,0,-.5),new T.Vector3(.5,0,-.5),new T.Vector3(.5,0,.5),new T.Vector3(-.5,0,.5)
      ]),new T.LineBasicMaterial({depthTest:false}));
      boundary.position.copy(centre); boundary.renderOrder=10;
      scene.add(boundary);
      api.plot = (w,d,m,a,fits) => {
        land.scale.set(w,1,d);
        boundary.scale.set(Math.max(.01,w-2*m),1,Math.max(.01,d-2*m));
        boundary.material.color.set(fits?0xffed9c:0xff3112);
        building.rotation.y = a*Math.PI/180;
        building.position.copy(centre).sub(centre.clone().applyQuaternion(building.quaternion));
        span = Math.max(Math.hypot(w,d),shapeSize.length());
        update(); refresh();
      };
    }
    S.frame = () => false;
  }
  refresh();
  await S.go();
  return api;
}
