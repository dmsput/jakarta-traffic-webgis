# Jakarta Traffic Vision

Prototipe dashboard **WebGIS bertema smart city** untuk memantau kepadatan lalu lintas tol Jakarta dari CCTV publik.
Yang dianalisis hanya **jenis kendaraan dan kepadatan**; tidak ada pembacaan pelat nomor atau identitas kendaraan.

> **Status: prototipe.** Semua kamera di dashboard hidup dan memutar siaran live saat diuji (22 Des 2026). Status "padat / lancar / lengang" hanya ada untuk 56 kamera yang sempat
> dinilai manusia pada satu frame (sekitar 10.55–10.57 WIB), **bukan keluaran model**; kamera lain berstatus "belum dinilai". Model deteksi belum dijalankan.
> Tombol "simulasi live" menghasilkan angka acak untuk demo tampilan dan selalu diberi label di antarmuka.

## Isi

| Berkas | Fungsi |
| :--- | :--- |
| `index.html` | Halaman dashboard (hero skyline, KPI, peta, daftar kamera) |
| `assets/skyline.js` | Latar kota malam (canvas): gedung berlapis, Monas, lalu lintas |
| `assets/app.js` | Peta Leaflet, penanda, pemutar live (popup atau dialog), filter, pencarian, mode simulasi |
| `tools/` | Skrip pembangun posisi kamera dari nama gerbang/simpang susun dan KM (Python, lihat `tools/README.md`) |
| `data/stations.js` | 333 kamera live: 56 dinilai manual, 277 belum dinilai (313 berpenanda di peta, 20 hanya diputar dari daftar) |

Murni statis (HTML/CSS/JS), tanpa build step. Buka lewat server lokal, misalnya:

```powershell
python -m http.server 8765
```

lalu kunjungi <http://127.0.0.1:8765/>.

## Data dan batasan

- **Koordinat adalah perkiraan.** Dicari dari nama landmark terdekat lewat OpenStreetMap Nominatim; tingkat akurasi tertera di popup.
  Untuk 48 kamera di Tol Dalam Kota, Serpong–Balaraja, dan Depok–Antasari, posisi dihitung sepanjang garis tengah jalan tol dari OpenStreetMap menurut nomor KM (tingkat "ruas", ±1 km).
  Ini bergantung pada asumsi KM ujung ruas (Tol Dalam Kota: ujung timur KM 28+600; Serpong–Balaraja: ujung timur KM 12+600; Depok–Antasari: KM 0 di Antasari), jadi penanda ada di jalan tol
  tetapi bisa meleset sepanjang jalan. Posisi awal yang diinterpolasi lurus sempat meleset sampai 3,8 km dan sudah dikoreksi. Kamera tingkat "kelurahan" memakai titik tengah wilayah.
  Untuk 103 kamera yang sebelumnya tanpa penanda (JORR Selatan/W1, Jagorawi, Akses Tanjung Priok, BORR, Serpong–Balaraja Legok, dll.), posisi dihitung dari nomor KM sepanjang garis tol OSM yang dikalibrasi dengan tabel KM gerbang dan simpang susun di Wikipedia (jarak jalur OSM terbukti sesuai KM resmi dalam ±100 m pada JORR dan Jagorawi) -> tingkat "ruas" (±1 km).
  Akses Tanjung Priok memakai asumsi KM 58,3 di ujung timur dan hanya diberi tingkat "segmen" (±2 km) karena tabel Wikipedia di tengah ruas berbeda sekitar 1 km dari asumsi itu. Terowongan JORR Selatan dipasangkan dengan nama menurut urutan barat ke timur. Untuk BORR hanya titik tengah segmen yang dipakai.
  Untuk 276 kamera tambahan (ditambah satu kamera jalan nasional, CT-05 Cakung Timur 1 dari halaman CCTV non-tol Bina Marga, yang hanya diberi titik tengah kelurahan), posisi diturunkan dari nama pada sumbernya: simpang susun dan gerbang tol dicocokkan ke OSM, lalu kamera disebar di antara dua simpang susun menurut nomor KM
  (tingkat "segmen", ±2 km; arah KM disimpulkan dari segmen tetangga, atau di tengah segmen bila tak jelas); kamera bernama gerbang diletakkan di gerbangnya ("landmark", ±300 m);
  kamera kota JakCCTV memakai nama jalan pendek atau landmark ("jalan", ±2 km, ditumpuk-sebar agar bisa diklik). Kamera yang posisinya tak bisa dipastikan (20: Jl. S. Parman, Jl. KH. Mas Mansyur, Jl. Cideng Timur, dan Tangerang–Merak di barat Cikupa) **tidak diberi penanda**
  dan diputar dari daftar. Posisi ini tidak diverifikasi di lapangan.
  Label arah A/B mengikuti teks yang tertera pada video; di halaman Bina Marga label itu tertukar untuk sebagian kamera (KM 12+750 sampai 16+650).
- **Repositori memuat URL HLS publik untuk 331 kamera** (`stream` di `data/stations.js`). Video diputar langsung di browser pengunjung dari server operator tol,
  hanya saat titik diklik; tidak ada proxy, penyalinan, atau perekaman. Konsekuensinya pelat nomor pada video bisa terlihat, sama seperti di situs resmi.
  **Tidak ada gambar/frame CCTV di repositori.** URL bisa berubah atau mati kapan saja (pemutar menampilkan pesan bila gagal).
- **Cakupan:** kamera tol Bina Marga dan kamera kota JakCCTV (Pemprov DKI) yang hidup dan live, tanpa kawasan Bekasi (ruas Jakarta–Cikampek hanya bagian Cawang–Halim, JORR E hanya Pulo Gebang–Rorotan).
- Kamera tol bersumber dari halaman publik Bina Marga (stream dihosting operator tol). Hak atas stream ada pada pemiliknya;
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

## Lisensi dan kontribusi

Kode dan data buatan proyek ini berlisensi [MIT](LICENSE). Lisensi itu **tidak** mencakup siaran CCTV: hak atasnya ada pada operatornya. Ingin meneruskan proyek? Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Kredit

Peta © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL) · [Leaflet](https://leafletjs.com) (BSD-2-Clause) · [hls.js](https://github.com/video-dev/hls.js) (Apache-2.0).
