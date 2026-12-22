/*
 * Titik pantau CCTV tol Jakarta — HASIL PENGAMATAN MANUAL, bukan keluaran model.
 * Setiap baris berasal dari satu frame yang dilihat manusia pada 22 Des 2026 (WIB).
 * Koordinat dicari mandiri lewat OpenStreetMap Nominatim (ODbL) berdasarkan nama
 * landmark terdekat, jadi hanya PERKIRAAN. coord: null = belum dipetakan.
 * accuracy: "landmark" (±300 m) | "kelurahan" (±2 km) | "koridor" (±3 km)
 */
window.STATIONS = [
  {
    id: "pluit",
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
    id: "cakung",
    name: "IC Bekasi–Cakung KM 28+150",
    corridor: "6 Tol Dalam Kota (Kelapa Gading–Pulo Gebang)",
    resolution: [1920, 1080],
    status: "lengang",
    observedAt: "22 Des 2026, 10:57 WIB",
    coord: [-6.1734, 106.9358],
    accuracy: "kelurahan",
    note: "Ruas sangat lengang; hanya satu truk bak terpal dan satu minibus."
  },
  {
    id: "gembrong",
    name: "Loop Pasar Gembrong (PTZ)",
    corridor: "Bekasi–Cawang–Kampung Melayu",
    resolution: [640, 480],
    status: "lengang",
    observedAt: "22 Des 2026, 10:56 WIB",
    coord: [-6.2262, 106.8811],
    accuracy: "landmark",
    note: "Satu mobil boks pada ramp. Kamera dapat diputar (PTZ)."
  },
  {
    id: "atp",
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
    name: "JORR W1 KM 7+950 B",
    corridor: "JORR W1",
    resolution: [500, 400],
    status: "lancar",
    observedAt: "22 Des 2026, 10:56 WIB",
    coord: null,
    accuracy: null,
    note: "Arus lancar, beberapa mobil pribadi."
  }
];
