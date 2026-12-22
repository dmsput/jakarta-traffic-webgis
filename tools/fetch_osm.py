#!/usr/bin/env python3
"""Unduh data OpenStreetMap yang dibutuhkan place_cameras.py ke tools/cache/ (aman diulang: berkas yang sudah ada dilewati).

  python tools/fetch_osm.py            # Overpass (jalan tol, simpang susun, gerbang tol) + Nominatim (sedikit nama tambahan)

Data OSM berlisensi ODbL. Overpass publik sering membalas 502/406; skrip mencoba ulang dengan jeda. Hanya stdlib.
"""
import json, os, sys, time, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

S, W, N, E = BBOX
B = "(%s,%s,%s,%s)" % (S, W, N, E)
QUERIES = {
    "ways_motorway.json": 'way["highway"="motorway"]%s;out geom tags;' % B,
    "ways_links.json": '(way["highway"~"^(trunk|trunk_link|motorway_link)$"]["toll"="yes"]%s;way["highway"~"^(trunk|trunk_link|motorway_link)$"]["name"~"Tol"]%s;);out geom tags;' % (B, B),
    "poi_junction.json": 'node["highway"="motorway_junction"]%s;out tags center;' % B,
    "poi_toll.json": 'node["barrier"="toll_booth"]%s;out tags center;' % B,
}

def overpass(q, tries=5):
    for i in range(tries):
        try:
            data = urllib.parse.urlencode({"data": "[out:json][timeout:150];" + q}).encode()
            raw = urllib.request.urlopen(urllib.request.Request(OVERPASS, data=data, headers={"User-Agent": UA, "Accept": "application/json"}), timeout=170).read()
            return json.loads(raw)["elements"]
        except Exception as e:
            print("  percobaan %d gagal: %s" % (i + 1, str(e)[:60]), flush=True); time.sleep(30)
    sys.exit("Overpass gagal setelah %d percobaan; coba lagi nanti." % tries)

def nominatim(q):
    u = NOMINATIM + "?" + urllib.parse.urlencode({"q": q, "format": "jsonv2", "limit": 1, "countrycodes": "id"})
    r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=30).read())
    return {"lat": float(r[0]["lat"]), "lon": float(r[0]["lon"]), "bb": [float(v) for v in r[0]["boundingbox"]], "type": r[0].get("type")} if r else None

def main():
    os.makedirs(CACHE, exist_ok=True)
    for fn, q in QUERIES.items():
        f = os.path.join(CACHE, fn)
        if os.path.exists(f): print("lewati", fn); continue
        print("unduh", fn, flush=True)
        json.dump(overpass(q), open(f, "w")); time.sleep(10)          # jeda sopan antar-kueri
    f = os.path.join(CACHE, "nominatim.json"); cache = json.load(open(f)) if os.path.exists(f) else {}
    for q in list(EXTRA_GEOCODES.values()) + sorted(set(JAK_QUERIES.values())):
        if q in cache: continue
        print("cari", q, flush=True)
        try: cache[q] = nominatim(q)
        except Exception as e: print("  gagal:", str(e)[:60]); continue
        json.dump(cache, open(f, "w"), ensure_ascii=False); time.sleep(1.5)  # Nominatim: maks 1 permintaan/detik
    print("selesai ->", CACHE)

if __name__ == "__main__":
    main()
