#!/usr/bin/env python3
"""Pembangun posisi kamera (perkiraan). Sumber kamera (Bina Marga, JakCCTV) tidak menyediakan koordinat, tetapi nama kamera memuat
gerbang tol, simpang susun, dan nomor KM. Skrip ini:

  1. mencocokkan nama gerbang/simpang susun ke OpenStreetMap (toll_booth, motorway_junction);
  2. untuk kamera ber-KM dengan segmen "A - B": menyebar kamera di antara A dan B menurut KM, sepanjang jalur terpendek di graf jalan tol OSM
     (arah KM disimpulkan dari segmen tetangga; bila tak jelas, diletakkan di tengah segmen);
  3. untuk kamera bernama gerbang: meletakkannya di gerbang itu;
  4. untuk kamera kota JakCCTV: nama jalan pendek/landmark lewat Nominatim (jalan panjang sengaja tidak dipetakan);
  5. selebihnya TIDAK diberi koordinat (lebih baik tanpa penanda daripada penanda yang meleset).

Hasil: tools/out/positions.json. Dengan --compare, hasil dibandingkan dengan data/stations.js.
Prasyarat: jalankan tools/fetch_osm.py dulu. Hanya stdlib. Akurasi tetap perkiraan (±300 m sampai ±2 km); tidak diverifikasi di lapangan.

  python tools/place_cameras.py --compare
"""
import collections, heapq, json, math, os, re, statistics as stt, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

# ------------------------------------------------------------------ geometri
def hav(a, b):
    R = 6371000; p1, p2 = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1]); dp = p2 - p1
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))

def load(name):
    f = os.path.join(CACHE, name)
    if not os.path.exists(f): sys.exit("Berkas %s belum ada. Jalankan: python tools/fetch_osm.py" % f)
    return json.load(open(f, encoding="utf-8"))

class Graph:
    """Graf jalan tol (tanpa arah) dari geometri way OSM; simpul = koordinat dibulatkan 5 desimal."""
    def __init__(self, ways):
        self.adj = collections.defaultdict(list)
        for w in ways:
            g = w["geometry"]
            for a, b in zip(g, g[1:]):
                ka, kb = (round(a["lat"], 5), round(a["lon"], 5)), (round(b["lat"], 5), round(b["lon"], 5))
                if ka == kb: continue
                d = hav(ka, kb); self.adj[ka].append((kb, d)); self.adj[kb].append((ka, d))
        self.grid = collections.defaultdict(list)
        for n in self.adj: self.grid[(int(n[0] * 200), int(n[1] * 200))].append(n)

    def snap(self, p, maxd=900):
        best, bd = None, 1e18; gx, gy = int(p[0] * 200), int(p[1] * 200)
        for r in (1, 2, 3, 5, 8):
            for x in range(gx - r, gx + r + 1):
                for y in range(gy - r, gy + r + 1):
                    for n in self.grid.get((x, y), ()):
                        d = hav(p, n)
                        if d < bd: best, bd = n, d
            if best and bd < r * 400: break
        return best if best and bd <= maxd else None

    def path(self, src, dst, cap=14000):
        dist = {src: 0}; prev = {}; pq = [(0, src)]
        while pq:
            d, u = heapq.heappop(pq)
            if u == dst: break
            if d > dist.get(u, 1e18) or d > cap: continue
            for v, w in self.adj[u]:
                nd = d + w
                if nd < dist.get(v, 1e18): dist[v] = nd; prev[v] = u; heapq.heappush(pq, (nd, v))
        if dst not in dist: return None
        p = [dst]
        while p[-1] != src: p.append(prev[p[-1]])
        return p[::-1]

def plen(path): return sum(hav(a, b) for a, b in zip(path, path[1:]))

def at(path, s):
    acc = 0
    for a, b in zip(path, path[1:]):
        d = hav(a, b)
        if acc + d >= s:
            t = (s - acc) / d if d else 0
            return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
        acc += d
    return path[-1]

# ------------------------------------------------------------------ nama tempat -> koordinat OSM
def norm(s):
    s = unicodedata.normalize("NFKD", s).lower()
    s = re.sub(r"\(.*?\)", " ", s); s = re.sub(r"[^a-z ]", " ", s)
    s = re.sub(r"\b(gerbang tol|toll gate|gerbang|simpang susun)\b", " ", s)
    return re.sub(r"\s+", " ", s).strip()

# Singkatan pada nama kamera -> nama di OSM
ALIAS = {
    "tj duren": "tanjung duren", "kr tengah": "karang tengah barat", "tm mini": "tmii", "ps rebo": "pasar rebo", "kb bawang": "kebon bawang",
    "t tinggi": "tanah tinggi", "pd ranji": "pondok ranji", "pd pinang": "pondok pinang", "ss pluit": "pluit", "meruya sel": "meruya selatan",
    "benda utm": "benda", "ss benda": "benda", "ss kamal": "kamal", "ss cibubur": "cibubur", "sentul utr": "sentul", "sentul sel": "sentul selatan",
    "bekasi brt": "bekasi barat", "bekasi tmr": "bekasi timur", "cikarang brt": "cikarang barat", "koja barat": "terminal koja", "koja timur": "terminal koja",
    "koja direct": "terminal koja", "semper i": "semper", "semper ii": "semper", "kembangan": "kembangan utara", "kaw": "kamal", "ss serpong": "serpong",
    "ss kuningan": "kuningan",
}

class Places:
    def __init__(self):
        poi = collections.defaultdict(list)
        for fn in ("poi_junction.json", "poi_toll.json"):
            for x in load(fn):
                n = x["tags"].get("name")
                c = (x.get("lat", (x.get("center") or {}).get("lat")), x.get("lon", (x.get("center") or {}).get("lon")))
                if not n or c[0] is None: continue
                poi[re.sub(r"\s*\d+\s*$", "", norm(n)).strip()].append(c)     # "kukusan 3" -> "kukusan"
        self.pos = {}
        for n, pts in poi.items():                                           # kelompok terbesar dalam 2,5 km (hindari nama kembar di tempat jauh)
            best = max(([q for q in pts if hav(p, q) < 2500] for p in pts), key=len)
            self.pos[n] = (sum(q[0] for q in best) / len(best), sum(q[1] for q in best) / len(best))
        nom = load("nominatim.json") if os.path.exists(os.path.join(CACHE, "nominatim.json")) else {}
        for key, q in EXTRA_GEOCODES.items():
            if nom.get(q): self.pos[key] = (nom[q]["lat"], nom[q]["lon"])
        self.nom = nom

    def lookup(self, tok, fuzzy=True):
        t = re.sub(r"^(ss|gt) ", "", norm(tok)).strip(); t = ALIAS.get(t, t)
        if t in self.pos: return t
        if fuzzy:
            for k in self.pos:
                if k.startswith(t + " "): return k
        return None

    def suffix(self, txt):      # nama tempat di ujung kanan teks
        w = txt.split()
        for fz in (False, True):
            for n in (3, 2, 1):
                if len(w) >= n:
                    k = self.lookup(" ".join(w[-n:]), fz)
                    if k: return k
    def prefix(self, txt):      # nama tempat di ujung kiri teks
        w = txt.split()
        for fz in (False, True):
            for n in (3, 2, 1):
                if len(w) >= n:
                    k = self.lookup(" ".join(w[:n]), fz)
                    if k: return k

# ------------------------------------------------------------------ penguraian nama kamera
KMRE = re.compile(r"(\d{1,3})\s*\+\s*(\d{3})")

def clean(s): return re.sub(r"\s+", " ", s.replace("|", " ")).strip()

def parse(name):
    m = KMRE.search(name); km = int(m.group(1)) + int(m.group(2)) / 1000 if m else None
    tail = name[m.end():] if m else name
    tail = re.sub(r"\|", " ", tail); tail = re.sub(r"\b[AB]\b", " ", tail); tail = re.sub(r"\s+", " ", tail).strip()
    mm = re.search(r"(.+?)\s+-\s+(.+)$", tail)
    return km, ((mm.group(1).strip(), mm.group(2).strip()) if mm else None)

LANDMARK_PREF = re.compile(r"^(JORRS|JORR W2S|JORR W2U|JKC|ATP|JANGER|SEDYATMO|CSJ|MTN|JJS|GT\.?|TUNNEL)\s+", re.I)

# ------------------------------------------------------------------ penempatan Bina Marga
def place_binamarga(rows, graph, pl):
    cams = []
    for r in rows:
        km, seg = parse(r["name"]); rec = {"corridor": r["corridor"], "name": r["name"], "km": km, "keys": None, "coord": None, "accuracy": None, "why": None}
        if seg:
            a, b = pl.suffix(seg[0]), pl.prefix(seg[1])
            if a and b and a != b: rec["keys"] = (a, b)
        cams.append(rec)
    SEG = collections.defaultdict(list)
    for r in cams:
        if r["keys"] and r["km"] is not None: SEG[(r["corridor"], frozenset(r["keys"]))].append(r["km"])

    def low_end(corr, sk, X):
        """True bila X adalah ujung ber-KM rendah segmen; None bila tak dapat ditentukan (suara segmen tetangga seri atau tak ada)."""
        if not SEG.get((corr, sk)): return None
        me = stt.mean(SEG[(corr, sk)]); votes = [stt.mean(k) < me for (c2, s2), k in SEG.items() if c2 == corr and s2 != sk and X in s2]
        if not votes or sum(votes) * 2 == len(votes): return None
        return sum(votes) * 2 > len(votes)

    cache = {}
    def route(A, B):
        if (A, B) not in cache:
            sa, sb = graph.snap(pl.pos[A]), graph.snap(pl.pos[B])
            cache[(A, B)] = graph.path(sa, sb) if sa and sb else None
        return cache[(A, B)]

    for r in cams:
        corr = r["corridor"]
        if r["keys"]:
            A, B = r["keys"]; sk = frozenset(r["keys"]); straight = hav(pl.pos[A], pl.pos[B])
            p = route(A, B) or (route(B, A)[::-1] if route(B, A) else None)
            if p and plen(p) <= 1.8 * straight + 300: L = plen(p)
            else: L = straight; p = [pl.pos[A], pl.pos[B]]                 # jalur graf tak masuk akal -> garis lurus antar simpang susun
            kms = SEG.get((corr, sk)) or [0.0]; span = 0 if r["km"] is None else max(kms) - min(kms)
            if L < 150 or L > 9000 or L < 0.6 * span:
                r["why"] = "jarak segmen tidak masuk akal (%.1f km, rentang KM %.1f km)" % (L / 1000, span); continue
            la, lb = low_end(corr, sk, A), low_end(corr, sk, B)
            orient = la if la is not None else (not lb if lb is not None else None)
            if orient is None or span == 0: f = 0.5
            else:
                f = 0.15 + 0.7 * ((r["km"] - min(kms)) / span)
                if not orient: f = 1 - f                                    # A bukan ujung ber-KM rendah
            pos = at(p, f * L); r["coord"] = [round(pos[0], 5), round(pos[1], 5)]
            r["accuracy"] = "segmen" if orient is not None and span > 0 else "segmen-tengah"
            continue
        t = LANDMARK_PREF.sub("", r["name"]).strip()                        # gerbang/terowongan bernama, tanpa KM
        t = re.sub(r"\b(lajur|arah|jakarta|serpong|kunciran|exit|entrance|entr|tunnel|a|b|\d+)\b", " ", t, flags=re.I); t = re.sub(r"\s+", " ", t).strip()
        k = pl.lookup(t) if (r["km"] is None and t) else None
        if k:
            sn = graph.snap(pl.pos[k]) or pl.pos[k]; r["coord"] = [round(sn[0], 5), round(sn[1], 5)]; r["accuracy"] = "landmark"
        else: r["why"] = "tanpa segmen atau gerbang yang dikenali"
    return cams

# ------------------------------------------------------------------ JakCCTV
def place_jakcctv(names, pl):
    out = []
    for n in names:
        q = JAK_QUERIES.get(n); g = (pl.nom.get(q) if q else None)
        out.append({"name": n, "coord": [round(g["lat"], 5), round(g["lon"], 5)] if g else None, "accuracy": "jalan" if g else None,
                    "why": None if g else "jalan panjang/tak ada kueri: sengaja tanpa penanda"})
    return out

# ------------------------------------------------------------------ pembacaan data/stations.js (hanya untuk --compare)
def read_stations():
    src = open(STATIONS_JS, encoding="utf-8").read(); out = []
    for blk in re.findall(r'\{\s*id:\s*"[^"{}]+",[^{}]*\}', src):
        g = lambda key: re.search(key + r"\s*:\s*(\"(?:[^\"\\]|\\.)*\"|\[[^\]]*\]|null)", blk)
        f = lambda m: json.loads(m.group(1)) if m else None
        out.append({"id": f(g("id")), "name": f(g("name")), "corridor": f(g("corridor")), "coord": f(g("coord")), "accuracy": f(g("accuracy"))})
    return out

def main():
    if not os.path.exists(NAMES_JSON): sys.exit("tools/input/camera-names.json tidak ada")
    rows = json.load(open(NAMES_JSON, encoding="utf-8"))
    graph = Graph(load("ways_motorway.json") + load("ways_links.json")); pl = Places()
    print("simpul graf: %d | nama tempat OSM: %d" % (len(graph.adj), len(pl.pos)))
    bm = place_binamarga(rows["binamarga"], graph, pl); jk = place_jakcctv(rows["jakcctv"], pl)
    os.makedirs(OUT, exist_ok=True)
    json.dump({"binamarga": bm, "jakcctv": jk}, open(os.path.join(OUT, "positions.json"), "w"), ensure_ascii=False, indent=1)
    c = collections.Counter(r["accuracy"] for r in bm + jk)
    print("Bina Marga: %d kamera, berposisi %d | JakCCTV: %d, berposisi %d | akurasi: %s" % (
        len(bm), sum(1 for r in bm if r["coord"]), len(jk), sum(1 for r in jk if r["coord"]), dict(c)))
    if "--compare" in sys.argv:
        mine = {}
        for r in bm: mine.setdefault(clean(r["name"]), []).append(r)
        for r in jk: mine.setdefault(clean(r["name"]), []).append(r)
        ds, miss, same, tot = [], [], 0, 0
        for s in read_stations():
            if s["accuracy"] not in ("segmen", "segmen-tengah", "landmark", "jalan"): continue
            base = re.sub(r" · CCTV-\d+$", "", s["name"]); cand = mine.get(clean(base)) or []
            if len(cand) != 1: miss.append(s["name"]); continue
            tot += 1
            if cand[0]["coord"]:
                ds.append(hav(cand[0]["coord"], s["coord"])); same += cand[0]["accuracy"] == s["accuracy"]
            else: miss.append(s["name"])
        if ds:
            ds.sort(); print("dibandingkan dengan data/stations.js: %d kamera; akurasi sama %d; selisih median %.0f m, p95 %.0f m, maks %.0f m (selisih kecil = sebaran titik kembar)" % (
                tot, same, ds[len(ds) // 2], ds[int(len(ds) * .95)], ds[-1]))
        print("tidak dapat dibandingkan (nama kembar/tak ditemukan): %d" % len(miss))

if __name__ == "__main__":
    main()
