// Usage: node scripts/aster-assets.mjs path/to/extracted-archives
// Extract 3BedroomHouseWithMezzanine.sh3x there as Home.xml, then each linked
// model zip in a folder named after the archive. See the site's sources.md.
import fs from "node:fs";
import * as T from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const src = process.argv[2];
const out = "public/sites/aster-residences/";
const xml = fs.readFileSync(src + "/Home.xml", "utf8");
const attrs = text => Object.fromEntries([...text.matchAll(/(\w+)='([^']*)'/g)].map(([, k, v]) => [k, v.replaceAll("&amp;", "&")]));
const tags = (tag, input = xml) => [...input.matchAll(new RegExp("<(?:" + tag + ")\\s+([^>]+)>", "g"))].map(m => attrs(m[1]));
const level = a => +a.level.at(-1);
const m = v => Math.round(Number(v || 0) * 100) / 10000;
const rooms = [...xml.matchAll(/<room ([^>]+)>([\s\S]*?)<\/room>/g)].map(([, head, body]) => {
  const a = attrs(head);
  return { floor: level(a), name: (a.name || "").replace("Bedrom", "Bedroom"), points: tags("point", body).map(p => [m(p.x), m(p.y)]) ,
    visible: a.floorVisible !== "false" };
}).filter(r => r.visible);
const items = tags("pieceOfFurniture|light|doorOrWindow").map(a => ({
  floor: level(a), name: a.name, id: a.model.split("/").at(-1).split(".")[0],
  x: m(a.x), z: m(a.y), y: m(a.elevation), w: m(a.width), h: m(a.height), d: m(a.depth),
  angle: +(Number(a.angle || 0)).toFixed(5), mirror: a.modelMirrored === "true",
  ...(a.cutOutShape ? { wall: Number(a.wallDistance || 0) + Number(a.wallThickness || 1) / 2 } : {}),
}));
const walls = tags("wall").map(a => [level(a), m(a.xStart), m(a.yStart), m(a.xEnd), m(a.yEnd), m(a.height), m(a.thickness)]);
const cameras = tags("observerCamera").filter(a => a.name).map(a => ({ name: a.name, x: m(a.x), z: m(a.y), y: m(a.z), yaw: +a.yaw, pitch: +a.pitch }));
const levels = tags("level").map(a => m(a.elevation));
fs.writeFileSync(out + "house.json", JSON.stringify({ levels, rooms, walls, items, cameras }, null, 1));

const scene = new T.Scene();
const loader = new OBJLoader();
const material = new T.MeshStandardMaterial();
// The catalogue uses concave faces around door jambs. A triangle fan would
// fill the doorway and intercept the pointer before it reaches the leaf.
function triangulate(text) {
  const vertices = [];
  return text.split(/\r?\n/).map(line => {
    if (line.startsWith("v ")) vertices.push(new T.Vector3(...line.trim().split(/\s+/).slice(1).map(Number)));
    if (!line.startsWith("f ")) return line;
    const refs = line.trim().split(/\s+/).slice(1);
    if (refs.length <= 4) return line;
    const points = refs.map(ref => {
      const index = Number(ref.split("/")[0]);
      return vertices.at(index < 0 ? index : index-1);
    });
    const normal = new T.Vector3();
    points.forEach((p,i) => normal.add(new T.Vector3().crossVectors(p,points[(i+1)%points.length])));
    const u = new T.Vector3().subVectors(points[1],points[0]).normalize();
    const v = new T.Vector3().crossVectors(normal,u).normalize();
    const flat = points.map(p => new T.Vector2(p.dot(u),p.dot(v)));
    const faces = T.ShapeUtils.triangulateShape(flat, []);
    return faces.map(f => "f " + f.map(i=>refs[i]).join(" ")).join("\n");
  }).join("\n");
}
for (const id of new Set(items.map(i => i.id))) {
  const file = src + "/" + id + "/" + id + ".obj";
  const group = loader.parse(triangulate(fs.readFileSync(file, "utf8")));
  group.name = id;
  if (id === "fittedBath") group.children.forEach(o => o.geometry.rotateY(-Math.PI / 2));
  const bounds = new T.Box3().setFromObject(group);
  const size = bounds.getSize(new T.Vector3());
  const center = bounds.getCenter(new T.Vector3());
  for (const part of [...group.children]) {
    const geo = part.geometry;
    geo.translate(-center.x, -bounds.min.y, -center.z);
    geo.scale(1 / size.x, 1 / size.y, 1 / size.z);
    group.remove(part);
    const pieces = Array.isArray(part.material) ? geo.groups : [{ start: 0, count: geo.attributes.position.count }];
    for (const { start, count, materialIndex } of pieces) {
      const finish = (Array.isArray(part.material) ? part.material[materialIndex] : part.material).name;
      const piece = new T.BufferGeometry();
      for (const [key, attribute] of Object.entries(geo.attributes)) {
        const n = attribute.itemSize;
        piece.setAttribute(key, new T.BufferAttribute(attribute.array.slice(start*n, (start+count)*n), n));
      }
      const mesh = new T.Mesh(mergeVertices(piece), material);
      mesh.userData = { part: part.name, finish };
      group.add(mesh);
    }
  }
  scene.add(group);
}
// Three's exporter reads binary buffers with this subset of the browser API.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
fs.writeFileSync(out + "furniture.glb", Buffer.from(glb));
console.log(items.length, "fittings,", walls.length, "walls,", rooms.length, "slabs,", glb.byteLength, "bytes");
