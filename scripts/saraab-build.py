"""Saraab Air: turn the raw OpenStreetMap download (scripts/saraab-fetch.py) into the files the site loads.
Data (c) OpenStreetMap contributors, ODbL.
  public/sites/saraab/ground.webp  R: signed distance to the shore (sqrt-encoded), G: parks and grass, B: paved city
  public/sites/saraab/city.bin     buildings, roads and runways, packed
Usage: python scripts/saraab-build.py <raw-folder> [preview-folder]"""
import glob, json, math, os, struct, sys
import numpy as np, cv2
from scipy import ndimage
from shapely.geometry import Polygon, LineString, Point
from shapely.strtree import STRtree

RAW = sys.argv[1]
PREVIEW = sys.argv[2] if len(sys.argv) > 2 else None
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sites", "saraab")
LAT0, LON0 = 25.17, 55.24
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110574
X0, X1, Z0, Z1 = -16400, 16000, -14200, 13600  # ground extent, metres (x east, z south)
GW = 4096; GH = round(GW * (Z1 - Z0) / (X1 - X0))

def P(lat, lon): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)
def load(name):
    p = os.path.join(RAW, name + ".json")
    return json.load(open(p, encoding="utf-8"))["elements"] if os.path.exists(p) else []
def geo(g): return [P(q["lat"], q["lon"]) for q in g if q]

def rings(el):
    """Outer rings (and inner) of a way or a multipolygon relation, in metres."""
    if el["type"] == "way":
        g = geo(el.get("geometry", []))
        return ([g] if len(g) >= 4 else []), []
    outs, ins = [], []
    for role, bag in (("outer", outs), ("inner", ins)):
        segs = [geo(m.get("geometry", [])) for m in el.get("members", []) if m.get("role", "outer") == role and m.get("type") == "way" and m.get("geometry")]
        bag.extend(join(segs))
    return outs, ins

def join(segs):
    segs = [s for s in segs if len(s) >= 2]; done = []
    key = lambda p: (round(p[0], 1), round(p[1], 1))
    while segs:
        cur = segs.pop(0)
        changed = True
        while key(cur[0]) != key(cur[-1]) and changed:
            changed = False
            for i, s in enumerate(segs):
                if key(s[0]) == key(cur[-1]): cur = cur + s[1:]
                elif key(s[-1]) == key(cur[-1]): cur = cur + s[::-1][1:]
                elif key(s[-1]) == key(cur[0]): cur = s + cur[1:]
                elif key(s[0]) == key(cur[0]): cur = s[::-1] + cur[1:]
                else: continue
                segs.pop(i); changed = True; break
        if len(cur) >= 4: done.append(cur)
    return done

# ---------------------------------------------------------------- ground
def px(pts, scale):
    a = np.array(pts, dtype=np.float64)
    return np.stack([(a[:, 0] - X0) / (X1 - X0) * GW * scale, (a[:, 1] - Z0) / (Z1 - Z0) * GH * scale], 1)

def ground():
    S = 2; H, W = GH * S, GW * S
    wall = np.zeros((H, W), np.uint8)
    for w in load("coast"):
        g = geo(w["geometry"])
        if len(g) > 1: cv2.polylines(wall, [np.round(px(g, S)).astype(np.int32)], False, 255, 1, cv2.LINE_8)
    # Sea or land: OSM coastlines keep the land on their left. Every region between coastlines votes by the side it lies on.
    regions, n = ndimage.label(wall == 0)
    votes = np.zeros((n + 1, 2), np.int64)
    for w in load("coast"):
        g = px(geo(w["geometry"]), S)
        for (ax, ay), (bx, by) in zip(g[:-1], g[1:]):
            dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy)
            if L < 1e-6: continue
            lx, ly = dy / L, -dx / L
            for k in np.linspace(0, 1, max(2, int(L / 2))):
                cx, cy = ax + dx * k, ay + dy * k
                for sgn, col in ((2.5, 0), (-2.5, 1)):
                    qx, qy = int(cx + lx * sgn), int(cy + ly * sgn)
                    if 0 <= qx < W and 0 <= qy < H: votes[regions[qy, qx], col] += 1
    is_sea = votes[:, 1] > votes[:, 0]; is_sea[0] = False
    water = is_sea[regions]
    lakes = np.zeros((H, W), np.uint8)
    for el in load("water"):
        t = el.get("tags", {})
        if t.get("waterway") and el["type"] == "way" and not t.get("natural"): continue  # centre lines, not areas
        if t.get("water") in ("fountain", "wastewater"): continue
        outs, ins = rings(el)
        for r in outs: cv2.fillPoly(lakes, [np.round(px(r, S)).astype(np.int32)], 255)
        for r in ins: cv2.fillPoly(lakes, [np.round(px(r, S)).astype(np.int32)], 0)
    water |= lakes > 0
    # A coastline pixel belongs to whichever side most of its neighbours are on.
    wall_px = wall > 0
    nb = ndimage.uniform_filter(water.astype(np.float32), 3)
    water = np.where(wall_px, nb > 0.3, water)
    # Signed distance in metres, positive on land.
    m = (X1 - X0) / W
    d_land = ndimage.distance_transform_edt(~water) * m
    d_sea = ndimage.distance_transform_edt(water) * m
    sdf = np.where(water, -d_sea + m * 0.5, d_land - m * 0.5)
    sdf = cv2.resize(sdf.astype(np.float32), (GW, GH), interpolation=cv2.INTER_AREA)
    enc = 128 + np.sign(sdf) * np.sqrt(np.minimum(np.abs(sdf), 2000) / 2000) * 127
    R = np.clip(np.round(enc), 0, 255).astype(np.uint8)
    # Parks, golf and grass.
    G = np.zeros((GH, GW), np.uint8)
    for el in load("green"):
        outs, ins = rings(el)
        for r in outs: cv2.fillPoly(G, [np.round(px(r, 1) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        for r in ins: cv2.fillPoly(G, [np.round(px(r, 1) * 16).astype(np.int32)], 0, cv2.LINE_AA, 4)
    # Paved city: landuse, aprons, and a soft halo around every building.
    B = np.zeros((GH, GW), np.uint8)
    for el in load("landuse"):
        if el.get("tags", {}).get("landuse") == "construction": continue
        for r in rings(el)[0]: cv2.fillPoly(B, [np.round(px(r, 1) * 16).astype(np.int32)], 150, cv2.LINE_AA, 4)
    for el in load("aero"):
        if el.get("tags", {}).get("aeroway") in ("apron", "terminal"):
            for r in rings(el)[0]: cv2.fillPoly(B, [np.round(px(r, 1) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return R, G, B, water

# ---------------------------------------------------------------- buildings
LANDMARKS = {  # lat, lon, clear radius (m): our own models stand here
    "burj-khalifa": (25.19716, 55.27437, 75), "burj-al-arab": (25.14117, 55.18532, 60), "museum-future": (25.21925, 55.28204, 55),
    "frame": (25.23563, 55.30046, 45), "ain-dubai": (25.07968, 55.12226, 0), "atlantis": (25.13045, 55.11717, 0),
}
def height_of(t, area):
    def num(v):
        try: return float(str(v).split()[0].replace("m", "").replace(",", "."))
        except Exception: return None
    h = num(t.get("height")) if t.get("height") else None
    lv = num(t.get("building:levels")) if t.get("building:levels") else None
    known = h is not None or lv is not None
    if h is None and lv is not None: h = lv * 3.6 + 2
    if h is None:
        b = t.get("building", "yes")
        if b in ("house", "villa", "detached", "residential") and area < 700: h = 7.5
        elif b in ("garage", "shed", "roof", "carport", "kiosk", "hut"): h = 3.5
        elif area < 250: h = 6
        elif area < 1200: h = 9 + (hash(t.get("name", "")) % 5)
        else: h = 14
    mh = num(t.get("min_height")) or ((num(t.get("building:min_level")) or 0) * 3.6)
    return max(2.5, min(h, 700)), max(0, mh or 0), known

def buildings():
    items = []
    seen = set()
    for f in sorted(glob.glob(os.path.join(RAW, "b_*.json"))):
        for el in json.load(open(f, encoding="utf-8"))["elements"]:
            k = (el["type"], el["id"])
            if k in seen: continue
            seen.add(k)
            t = el.get("tags", {})
            for r in rings(el)[0]:
                try: poly = Polygon(r)
                except Exception: continue
                if not poly.is_valid: poly = poly.buffer(0)
                if poly.geom_type != "Polygon" or poly.area < 12: continue
                items.append((poly, t, "building:part" in t and "building" not in t))
    print("raw buildings", len(items))
    # Outlines that contain parts are replaced by their parts.
    parts = [p for p, t, isp in items if isp]
    tree = STRtree(parts) if parts else None
    keep = []
    for poly, t, isp in items:
        if not isp and tree is not None:
            hits = tree.query(poly)
            if any(poly.contains(parts[i].representative_point()) for i in hits): continue
        keep.append((poly, t))
    clear = []
    for name, (lat, lon, r) in LANDMARKS.items():
        if r: clear.append(Point(*P(lat, lon)).buffer(r))
    out = []
    for poly, t in keep:
        nm = (t.get("name:en") or t.get("name") or "")
        if "Atlantis" in nm and poly.area > 3000: continue
        if any(c.intersects(poly) for c in clear): continue
        x, z = poly.centroid.x, poly.centroid.y
        if not (X0 < x < X1 and Z0 < z < Z1): continue
        h, mh, known = height_of(t, poly.area)
        if mh >= h: continue
        tol = 0.6 if poly.area < 2000 else 1.2
        s = poly.simplify(tol, preserve_topology=True)
        if s.geom_type != "Polygon" or s.is_empty: continue
        ring = list(s.exterior.coords)[:-1]
        if len(ring) < 3: continue
        if len(ring) > 250: ring = list(poly.simplify(4).exterior.coords)[:-1][:250]
        # Counter-clockwise in (x, z) seen from above is clockwise in maths axes; store as-is and let the runtime orient.
        out.append((x, z, h, mh, known, ring, t))
    print("buildings kept", len(out))
    return out

# ---------------------------------------------------------------- roads and runways
ROAD = {"motorway": 0, "trunk": 1, "primary": 2, "secondary": 3, "tertiary": 4, "motorway_link": 5, "trunk_link": 5, "primary_link": 6}
def roads():
    out = []
    for el in load("roads"):
        t = el["tags"]; c = ROAD.get(t["highway"])
        if c is None or not el.get("geometry"): continue
        g = geo(el["geometry"])
        if len(g) < 2: continue
        ls = LineString(g).simplify(1.2)
        pts = list(ls.coords)
        try: lanes = int(str(t.get("lanes", "")).split(";")[0])
        except Exception: lanes = {0: 3, 1: 3, 2: 2, 3: 2, 4: 1, 5: 1, 6: 1}[c] * (1 if t.get("oneway") == "yes" or c in (0, 5) else 2)
        lanes = max(1, min(lanes, 8))
        layer = 0
        if t.get("bridge") and t.get("bridge") != "no":
            try: layer = max(1, int(t.get("layer", 1)))
            except Exception: layer = 1
        if t.get("tunnel") and t.get("tunnel") != "no": continue
        out.append((c, lanes, min(layer, 3), 1 if (t.get("oneway") == "yes" or c in (0, 5)) else 0, pts))
    for el in load("aero"):
        t = el.get("tags", {}); a = t.get("aeroway")
        if el["type"] != "way" or a not in ("runway", "taxiway"): continue
        g = geo(el["geometry"])
        if len(g) < 2: continue
        closed = g[0] == g[-1] and len(g) > 4
        if closed: continue
        try: wd = float(t.get("width", "60" if a == "runway" else "23"))
        except Exception: wd = 60 if a == "runway" else 23
        pts = list(LineString(g).simplify(1.0).coords)
        out.append((7 if a == "runway" else 8, max(1, min(int(wd), 90)), 0, 0, pts))
    print("roads", len(out), sum(len(r[4]) for r in out), "points")
    return out

# The flight path and the stopover places: buildings are kept only near these, the ground carries the rest of the city.
ROUTE = [(25.176, 55.05), (25.152, 55.093), (25.1318, 55.1145), (25.112, 55.137), (25.093, 55.139), (25.0815, 55.1355), (25.0905, 55.1515), (25.116, 55.168), (25.1435, 55.1825), (25.153, 55.209), (25.176, 55.245), (25.1995, 55.2715), (25.2205, 55.2855), (25.238, 55.2985), (25.262, 55.3005), (25.2795, 55.2985), (25.2885, 55.308), (25.2855, 55.3127), (25.2761, 55.3297), (25.2667, 55.3466), (25.2575, 55.3633), (25.248, 55.38)]
PLACES = [(25.1124, 55.139), (25.1304, 55.1172), (25.0805, 55.1403), (25.0797, 55.1223), (25.1412, 55.1853), (25.159, 55.1985), (25.1972, 55.2744), (25.2193, 55.282), (25.2356, 55.3005), (25.1415, 55.2265), (25.2637, 55.2972), (25.2705, 55.2969), (25.1985, 55.3325), (25.2532, 55.3657), (25.1325, 55.1846)]
def corridor():
    from shapely.ops import unary_union
    line = LineString([P(*q) for q in ROUTE]).buffer(2600)
    return unary_union([line] + [Point(*P(*q)).buffer(1800) for q in PLACES])

def rect_of(ring):
    """A building that is (nearly) a rectangle becomes centre, size and angle."""
    poly = Polygon(ring)
    r = poly.minimum_rotated_rectangle
    if r.geom_type != "Polygon" or r.area <= 0 or poly.area / r.area < 0.9: return None
    c = list(r.exterior.coords)[:4]
    e1 = (c[1][0] - c[0][0], c[1][1] - c[0][1]); e2 = (c[2][0] - c[1][0], c[2][1] - c[1][1])
    w, d = math.hypot(*e1), math.hypot(*e2); ang = math.atan2(e1[1], e1[0]) % math.pi
    if w > 63 or d > 63: return None
    return r.centroid.x, r.centroid.y, w, d, ang

def pack(bs, rs, path):
    zone = corridor(); from shapely.prepared import prep; pz = prep(zone)
    bs = [b for b in bs if pz.contains(Point(b[0], b[1]))]
    rs = [r for r in rs if r[0] <= 3 or r[0] >= 5 or pz.intersects(LineString(r[4]))]
    bs.sort(key=lambda b: (int((b[1] - Z0) // 1000), int((b[0] - X0) // 1000)))
    U = lambda x, z: (max(0, min(65535, int(round((x - X0) * 2)))), max(0, min(65535, int(round((z - Z0) * 2)))))
    rects, polys, verts = [], [], []
    for x, z, h, mh, known, ring, t in bs:
        villa = t.get("building") in ("house", "villa", "detached", "residential")
        r = rect_of(ring) if (mh == 0 and h <= 63) else None
        if r:
            cx, cz, w, d, ang = r; ux, uz = U(cx, cz)
            rects.append(struct.pack("<HHBBBB", ux, uz, int(round(w * 4)), int(round(d * 4)), int(round(ang / math.pi * 255)) % 256, int(round(h * 4))))
            continue
        ux, uz = U(x, z); ox, oz = ux / 2 + X0, uz / 2 + Z0
        polys.append(struct.pack("<HHHHBB", ux, uz, int(round(h * 10)), int(round(mh * 10)), len(ring), (1 if known else 0) | (2 if villa else 0)))
        px_, pz_ = ox, oz
        for vx, vz in ring:
            dx, dz = int(round((vx - px_) * 5)), int(round((vz - pz_) * 5))
            dx, dz = max(-32768, min(32767, dx)), max(-32768, min(32767, dz))
            verts.append(struct.pack("<hh", dx, dz)); px_ += dx / 5; pz_ += dz / 5
    rh, rp = [], []
    for c, lanes, layer, oneway, pts in rs:
        rh.append(struct.pack("<BBBBH", c, lanes, layer, oneway, len(pts)))
        for x, z in pts: rp.append(struct.pack("<HH", *U(x, z)))
    with open(path, "wb") as f:
        f.write(struct.pack("<4sIIIII", b"SRB2", len(rects), len(polys), len(verts), len(rs), len(rp)))
        f.write(b"".join(rects)); f.write(b"".join(polys)); f.write(b"".join(verts)); f.write(b"".join(rh)); f.write(b"".join(rp))
    print("city.bin", os.path.getsize(path), "bytes;", len(rects), "boxes", len(polys), "outlines", len(verts), "vertices", len(rs), "roads", len(rp), "road points")

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    cache = os.path.join(RAW, "ground-cache.npz")
    if os.path.exists(cache) and "--fresh" not in sys.argv:
        z = np.load(cache); R, G, B = z["R"], z["G"], z["B"]
    else:
        R, G, B, water = ground(); np.savez_compressed(cache, R=R, G=G, B=B)
    bs = buildings() if "--ground-only" not in sys.argv else []
    # Halo of paving around buildings, so towers stand on concrete and villas on streets, not dunes.
    den = np.zeros((GH, GW), np.float32)
    for x, z, h, mh, known, ring, t in bs:
        cx, cy = (x - X0) / (X1 - X0) * GW, (z - Z0) / (Z1 - Z0) * GH
        if 0 <= int(cx) < GW and 0 <= int(cy) < GH: den[int(cy), int(cx)] += 1
    den = cv2.GaussianBlur(den, (0, 0), 6) * 140
    B = np.maximum(B, np.clip(den * 255, 0, 255).astype(np.uint8))
    G = cv2.GaussianBlur(G, (0, 0), 0.8)
    from PIL import Image
    # Shore distance alone, lossless (grey compresses to one channel); parks and paving at half size, lossy.
    # Half size is plenty for a signed distance field: the shader interpolates between samples (about 16 m apart).
    Image.fromarray(R, "L").resize((R.shape[1] // 2, R.shape[0] // 2), Image.LANCZOS).convert("RGB").save(os.path.join(OUT, "shore.webp"), lossless=True, quality=100, method=6)
    half = cv2.resize(np.dstack([G, G, B]), (GW // 2, GH // 2), interpolation=cv2.INTER_AREA)
    Image.fromarray(half, "RGB").save(os.path.join(OUT, "land.webp"), quality=82, method=6)
    for n in ("shore.webp", "land.webp"): print(n, os.path.getsize(os.path.join(OUT, n)))
    if PREVIEW and PREVIEW != "--fresh":
        prev = np.dstack([np.where(R > 128, 200, 60), G, B]).astype(np.uint8)
        Image.fromarray(prev, "RGB").resize((GW // 2, GH // 2)).save(os.path.join(PREVIEW, "ground-preview.png"))
    rs = roads()
    pack(bs, rs, os.path.join(OUT, "city.bin"))
