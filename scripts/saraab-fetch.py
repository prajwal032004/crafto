"""Saraab Air: fetch Dubai from OpenStreetMap (Overpass API) into a raw folder. Data (c) OpenStreetMap contributors, ODbL.
Usage: python scripts/saraab-fetch.py <raw-folder>"""
import json, os, sys, time, urllib.parse, urllib.request

OUT = sys.argv[1]
S, W, N, E = 25.045, 55.075, 25.300, 55.400
SERVERS = ["https://overpass-api.de/api/interpreter"]  # the kumi.systems mirror was down on 2026-12-18

def ask(q, name):
    path = os.path.join(OUT, name + ".json")
    if os.path.exists(path) and os.path.getsize(path) > 100: return
    body = urllib.parse.urlencode({"data": "[out:json][timeout:180];" + q}).encode()
    for attempt in range(8):
        url = SERVERS[attempt % len(SERVERS)]
        try:
            req = urllib.request.Request(url, data=body, headers={"User-Agent": "map-render-script/1.0"})
            with urllib.request.urlopen(req, timeout=240) as r: data = r.read()
            json.loads(data)
            open(path, "wb").write(data); print(name, len(data), flush=True); time.sleep(2); return
        except Exception as e:
            print(name, "retry", attempt, e, flush=True); time.sleep(15 + attempt * 10)
    print(name, "FAILED", flush=True)

bb = f"({S},{W},{N},{E})"
ask(f'way["natural"="coastline"]{bb};out geom;', "coast")
ask(f'(way["natural"="water"]{bb};relation["natural"="water"]{bb};way["waterway"~"canal|river"]{bb};way["water"]{bb};relation["water"]{bb};);out geom;', "water")
ask(f'way["highway"~"^(motorway|trunk|primary|secondary|motorway_link|trunk_link|primary_link|tertiary)$"]{bb};out geom;', "roads")
ask(f'(way["leisure"~"park|golf_course|garden|pitch"]{bb};relation["leisure"~"park|golf_course"]{bb};way["landuse"~"grass|meadow|forest|recreation_ground|village_green"]{bb};way["natural"~"wood|scrub|grassland"]{bb};relation["landuse"~"grass|forest"]{bb};);out geom;', "green")
ask(f'(way["natural"~"beach|sand"]{bb};relation["natural"~"beach|sand"]{bb};);out geom;', "beach")
ask(f'(way["aeroway"~"runway|taxiway|apron|terminal|helipad"]{bb};relation["aeroway"]{bb};);out geom;', "aero")
ask(f'(way["landuse"~"residential|commercial|retail|industrial|construction"]{bb};relation["landuse"~"residential|commercial|retail|industrial"]{bb};);out geom;', "landuse")
step = 0.05
la = S
while la < N:
    lo = W
    while lo < E:
        b = f"({la:.3f},{lo:.3f},{min(N, la+step):.3f},{min(E, lo+step):.3f})"
        ask(f'(way["building"]{b};relation["building"]{b};way["building:part"]{b};);out geom;', f"b_{la:.3f}_{lo:.3f}")
        lo += step
    la += step
print("done")
