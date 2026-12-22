/*
 * Titik pantau CCTV tol Jakarta — HASIL PENGAMATAN MANUAL, bukan keluaran model.
 * Setiap baris berasal dari satu frame yang dilihat manusia pada 22 Des 2026 (WIB).
 * Koordinat dicari mandiri lewat OpenStreetMap Nominatim (ODbL) berdasarkan nama
 * landmark terdekat, jadi hanya PERKIRAAN. coord: null = belum dipetakan.
 * sourceUrl: halaman live RESMI Bina Marga untuk ruas tersebut (hanya tautan keluar; tidak ada stream yang disematkan).
 * stream: URL HLS publik dari server operator tol, diputar langsung di browser pengunjung HANYA saat titik diklik (tanpa proxy/rekam).
 * accuracy: "landmark" (±300 m) | "kelurahan" (±2 km) | "koridor" (±3 km)
 * Batch kedua (12 kamera, 22 Des 2026): dipilih dari daftar kandidat (sudut pandang A + beberapa B). Posisi bertanda "koridor"
 * diperkirakan dengan interpolasi menurut KM di antara dua jangkar OSM; bertanda "kelurahan" memakai titik tengah wilayah. Bukan koordinat kamera.
 */
window.STATIONS = [
  {
    id: "pluit",
    stream: "https://cctv.citramarga.com/hls/cam3-interchange-pluit/stream.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=cawang-tj-priok-ancol-timur-jembatan-tigapluit",
    name: "Interchange Pluit KM 24+800",
    corridor: "Tol Pelabuhan (Cawang–Tj Priok–Pluit)",
    resolution: [1280, 720],
    status: "padat",
    observedAt: "22 Des 2026, 10:56 WIB",
    coord: [-6.1320, 106.7879],
    accuracy: "landmark",
    note: "Lajur kiri hampir berhenti. Didominasi truk boks dan mobil pribadi."
  },
  {
    id: "atp",
    stream: "https://pub2.hk-opt.com/LiveApp/streams/131194518355658410125310.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=akses-tanjung-priok",
    name: "Akses Tanjung Priok KM 63+000 B",
    corridor: "Akses Tanjung Priok",
    resolution: [480, 360],
    status: "lengang",
    observedAt: "22 Des 2026, 10:55 WIB",
    coord: [-6.1292, 106.8885],
    accuracy: "koridor",
    note: "Lengang. Kendaraan hanya beberapa piksel, resolusi terlalu rendah untuk deteksi andal."
  },
  {
    id: "jorrs",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=jorr-s",
    name: "JORR S KM 33+400 A",
    corridor: "JORR Selatan",
    resolution: [640, 480],
    status: "lancar",
    observedAt: "22 Des 2026, 10:55 WIB",
    coord: null,
    accuracy: null,
    note: "Arus lancar dengan banyak truk dan bus."
  },
  {
    id: "jorrw1",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=jorr-w1",
    name: "JORR W1 KM 7+950 B",
    corridor: "JORR W1",
    resolution: [500, 400],
    status: "lancar",
    observedAt: "22 Des 2026, 10:56 WIB",
    coord: null,
    accuracy: null,
    note: "Arus lancar, beberapa mobil pribadi."
  },
  {
    id: "tdk-27100",
    stream: "https://camera.jtd.co.id/camera/share/tios/2/19/index.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=6-tol-dalam-kota-kelapa-gading-pulo-gebang",
    name: "Tol Dalam Kota KM 27+100",
    corridor: "6 Tol Dalam Kota (Kelapa Gading–Pulo Gebang)",
    resolution: [1280, 720],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.1958, 106.9401],
    accuracy: "koridor",
    note: "Sangat lengang; pandangan sepanjang sumbu jalan dari overpass, dua arah terlihat."
  },
  {
    id: "tdk-24150",
    stream: "https://camera.jtd.co.id/camera/share/tios/2/25/index.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=6-tol-dalam-kota-kelapa-gading-pulo-gebang",
    name: "Tol Dalam Kota KM 24+150",
    corridor: "6 Tol Dalam Kota (Kelapa Gading–Pulo Gebang)",
    resolution: [1280, 720],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.1775, 106.9162],
    accuracy: "koridor",
    note: "Lengang; satu truk di lajur kiri. Dua arah terlihat dari overpass."
  },
  {
    id: "tdk-23150",
    stream: "https://camera.jtd.co.id/camera/share/tios/2/27/index.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=6-tol-dalam-kota-kelapa-gading-pulo-gebang",
    name: "Tol Dalam Kota KM 23+150",
    corridor: "6 Tol Dalam Kota (Kelapa Gading–Pulo Gebang)",
    resolution: [1280, 720],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.1713, 106.9081],
    accuracy: "koridor",
    note: "Lengang; kendaraan sangat sedikit, sudut sejajar sumbu jalan."
  },
  {
    id: "tdk-22670",
    stream: "https://camera.jtd.co.id/camera/share/tios/2/78/index.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=6-tol-dalam-kota-kelapa-gading-pulo-gebang",
    name: "Tol Dalam Kota KM 22+670",
    corridor: "6 Tol Dalam Kota (Kelapa Gading–Pulo Gebang)",
    resolution: [1280, 720],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.1683, 106.9042],
    accuracy: "koridor",
    note: "Lengang; ruas layang tanpa kendaraan pada frame pengamatan."
  },
  {
    id: "tdk-25540",
    stream: "https://camera.jtd.co.id/camera/share/tios/2/80/index.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=6-tol-dalam-kota-kelapa-gading-pulo-gebang",
    name: "Tol Dalam Kota KM 25+540",
    corridor: "6 Tol Dalam Kota (Kelapa Gading–Pulo Gebang)",
    resolution: [1280, 720],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.1861, 106.9274],
    accuracy: "koridor",
    note: "Lengang; ruas layang tanpa kendaraan pada frame pengamatan."
  },
  {
    id: "cawang",
    stream: "https://cctv.citramarga.com/hls/cam1-interchange-cawang/stream.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=cawang-tj-priok-ancol-timur-jembatan-tigapluit",
    name: "Interchange Cawang KM 00+400",
    corridor: "Tol Pelabuhan (Cawang–Tj Priok–Pluit)",
    resolution: [1280, 720],
    status: "padat",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.247, 106.8775],
    accuracy: "landmark",
    note: "Sisi kanan padat: antrean mobil pribadi dan truk. Sudut serong tinggi, kendaraan terlihat jelas."
  },
  {
    id: "sb-12900-b",
    stream: "https://info.serbaraja-tollroad.co.id:20443/LiveApp/streams/10001.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=serpong-balaraja-seksi-1",
    name: "Serpong–Balaraja KM 12+900 B",
    corridor: "Serpong–Balaraja Seksi 1",
    resolution: [1920, 1080],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.3147, 106.6762],
    accuracy: "koridor",
    note: "Lengang; satu mobil pada frame. Arah B."
  },
  {
    id: "sb-12900-a",
    stream: "https://info.serbaraja-tollroad.co.id:20443/LiveApp/streams/10002.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=serpong-balaraja-seksi-1",
    name: "Serpong–Balaraja KM 12+900 A",
    corridor: "Serpong–Balaraja Seksi 1",
    resolution: [1920, 1080],
    status: "lengang",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.3149, 106.6762],
    accuracy: "koridor",
    note: "Lengang; satu truk pada frame. Arah A (arah berlawanan dengan B)."
  },
  {
    id: "bsd-barat",
    stream: "https://info.serbaraja-tollroad.co.id:20443/LiveApp/streams/10020.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=serpong-balaraja-seksi-1",
    name: "Akses On-Ramp BSD Barat 1",
    corridor: "Serpong–Balaraja Seksi 1",
    resolution: [1920, 1080],
    status: "lancar",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.308, 106.6498],
    accuracy: "kelurahan",
    note: "Beberapa kendaraan bergerak lancar di jalur akses; lensa normal."
  },
  {
    id: "bsd-timur",
    stream: "https://info.serbaraja-tollroad.co.id:20443/LiveApp/streams/10021.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=serpong-balaraja-seksi-1",
    name: "Akses On-Ramp BSD Timur 1",
    corridor: "Serpong–Balaraja Seksi 1",
    resolution: [1920, 1080],
    status: "lancar",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.2935, 106.6668],
    accuracy: "kelurahan",
    note: "Kendaraan bergerak lancar di jalur akses dan jalan tol di belakangnya."
  },
  {
    id: "desari-1600b",
    stream: "https://mgt.desari.co.id/1/video/stream.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=depok-antasari",
    name: "Depok–Antasari KM 1+600 B",
    corridor: "Depok–Antasari",
    resolution: [1280, 720],
    status: "lancar",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.3031, 106.8089],
    accuracy: "koridor",
    note: "Tiga lajur; van dan truk bergerak lancar."
  },
  {
    id: "desari-6100a",
    stream: "https://mgt.desari.co.id/2/video/stream.m3u8",
    sourceUrl: "https://binamarga.pu.go.id/contents/cctv_tol/?id_ruas=depok-antasari",
    name: "Depok–Antasari KM 6+100 A",
    corridor: "Depok–Antasari",
    resolution: [1920, 1080],
    status: "lancar",
    observedAt: "22 Des 2026, sekitar 12:00 WIB",
    coord: [-6.338, 106.7996],
    accuracy: "koridor",
    note: "Dua arah dari overpass; kendaraan sedikit hingga sedang."
  }
];
