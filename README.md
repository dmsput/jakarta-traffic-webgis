# Jakarta Traffic Vision

Prototipe dashboard **WebGIS bertema smart city** untuk memantau kepadatan lalu lintas tol Jakarta dari CCTV publik.
Yang dianalisis hanya **jenis kendaraan dan kepadatan**; tidak ada pembacaan pelat nomor atau identitas kendaraan.

> **Status: prototipe.** Status "padat / lancar / lengang" pada peta adalah **penilaian visual manusia** terhadap satu frame per kamera
> (22 Des 2026, sekitar 10.55–10.57 WIB), **bukan keluaran model**. Model deteksi belum dijalankan.
> Tombol "simulasi live" menghasilkan angka acak untuk demo tampilan dan selalu diberi label di antarmuka.

## Isi

| Berkas | Fungsi |
| :--- | :--- |
| `index.html` | Halaman dashboard (hero skyline, KPI, peta, daftar kamera) |
| `assets/skyline.js` | Latar kota malam (canvas): gedung berlapis, Monas, lalu lintas |
| `assets/app.js` | Peta Leaflet, penanda, pemutar live di popup, filter, mode simulasi |
| `data/stations.js` | 16 titik pantau hasil pengamatan manual |

Murni statis (HTML/CSS/JS), tanpa build step. Buka lewat server lokal, misalnya:

```powershell
python -m http.server 8765
```

lalu kunjungi <http://127.0.0.1:8765/>.

## Data dan batasan

- **Koordinat adalah perkiraan.** Dicari dari nama landmark terdekat lewat OpenStreetMap Nominatim; tingkat akurasi tertera di popup.
  Untuk 12 kamera tambahan, posisi tingkat "koridor" (±3 km) diinterpolasi menurut nomor KM di antara dua titik jangkar OSM, dan tingkat "kelurahan"
  memakai titik tengah wilayah, jadi penanda bisa meleset dari lokasi kamera sebenarnya. Dua kamera JORR belum dipetakan karena tidak ada landmark yang bisa dipastikan.
- **Repositori memuat URL HLS publik untuk 14 kamera** (`stream` di `data/stations.js`). Video diputar langsung di browser pengunjung dari server operator tol,
  hanya saat titik diklik; tidak ada proxy, penyalinan, atau perekaman. Konsekuensinya pelat nomor pada video bisa terlihat, sama seperti di situs resmi.
  **Tidak ada gambar/frame CCTV di repositori.** URL bisa berubah atau mati kapan saja (pemutar menampilkan pesan bila gagal).
- Kamera tol bersumber dari halaman publik Bina Marga (stream dihosting Jasa Marga). Hak atas stream ada pada pemiliknya;
  periksa ketentuan penggunaannya sebelum membuat pipeline otomatis.
- Daftar kamera dirujuk dari [SkyUnik/CCTV-Jakarta](https://github.com/SkyUnik/CCTV-Jakarta) (repo tersebut tidak mencantumkan lisensi, sehingga datanya **tidak disalin** ke sini).
- Proyek independen; tidak berafiliasi dengan Pemprov DKI Jakarta, Bina Marga, atau Jasa Marga.

## Rencana

1. ✅ Inventarisasi stream publik
2. ✅ Ambil frame uji dari 6 ruas
3. ⏳ Deteksi jenis kendaraan (YOLO, fine-tuning pada frame CCTV tol)
4. ⏳ Pelacakan dan hitung lintasan (ByteTrack)
5. ⏳ Skor kepadatan per interval (disimpan sebagai agregat saja)
6. ⏳ Dashboard live

## Kredit

Peta © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL) · [Leaflet](https://leafletjs.com) (BSD-2-Clause) · [hls.js](https://github.com/video-dev/hls.js) (Apache-2.0).
