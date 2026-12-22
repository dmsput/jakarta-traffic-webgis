"""Konstanta bersama untuk skrip pembangun posisi kamera."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
OUT = os.path.join(HERE, "out")
STATIONS_JS = os.path.join(HERE, "..", "data", "stations.js")
NAMES_JSON = os.path.join(HERE, "input", "camera-names.json")

UA = "jakarta-traffic-webgis-tools/1.0 (proyek terbuka; lihat repositori)"   # pakai nama klien generik, bukan kontak pribadi
OVERPASS = "https://overpass-api.de/api/interpreter"
NOMINATIM = "https://nominatim.openstreetmap.org/search"
BBOX = (-6.62, 106.40, -6.05, 107.05)      # selatan, barat, utara, timur: Jabodetabek tanpa jauh ke timur

# Nama yang tidak ada sebagai simpang susun/gerbang bernama di OSM; dicari lewat Nominatim.
EXTRA_GEOCODES = {"pancoran": "Pancoran, Jakarta Selatan"}

# Kamera kota JakCCTV: nama pada portal -> kueri pencarian. Portal tidak menyediakan koordinat.
JAK_QUERIES = {
    "JKP POLDA JL. GERBANG PEMUDA C02": "Jalan Gerbang Pemuda, Jakarta Pusat", "JKP POLDA JL. GERBANG PEMUDA C03": "Jalan Gerbang Pemuda, Jakarta Pusat",
    "JKP SATPOL PP JL. GERBANG PEMUDA C04": "Jalan Gerbang Pemuda, Jakarta Pusat",
    "JKP POLDA JL. TENTARA PELAJAR C04": "Jalan Tentara Pelajar, Jakarta Pusat",
    "JKP SATPOL PP SIMPANG JL. MH. THAMRIN C08": "Jalan M.H. Thamrin, Jakarta Pusat", "JKP DISHUB JL. MH. THAMRIN C01": "Jalan M.H. Thamrin, Jakarta Pusat",
    "JKP SATPOLPP JL. MH. THAMRIN C02": "Jalan M.H. Thamrin, Jakarta Pusat", "JKP SATPOL PP SIMPANG JL. MH. THAMRIN C09": "Jalan M.H. Thamrin, Jakarta Pusat",
    "JKP POLRI UOB PLAZA C01": "UOB Plaza, Jakarta Pusat",
    "Simpang Jl. Panglima Polim-C01": "Jalan Panglima Polim Raya, Jakarta Selatan",
    "Jl. Sultan Agung-C03": "Jalan Sultan Agung, Jakarta Selatan", "Simpang Jl. Sultan Agung-C01": "Jalan Sultan Agung, Jakarta Selatan",
    "Simpang Jl. Sultan Agung-C02": "Jalan Sultan Agung, Jakarta Selatan",
    "Pasar Tanah Abang-C02": "Pasar Tanah Abang, Jakarta Pusat",
    "Jl. Jati Baru Raya-C02": "Jalan Jati Baru Raya, Jakarta Pusat",
    "Simpang Jl Nurdin Raya C01": "Jalan Nurdin Raya, Jakarta",
}
# Sengaja TIDAK ada di daftar ini: jalan panjang (mis. Jl. Jend. Gatot Subroto ~7 km, Jl. S. Parman). Hasil Nominatim untuk sebuah jalan hanyalah
# satu potongan jalan, jadi posisinya bisa meleset beberapa km. Kamera itu dibiarkan tanpa penanda.
