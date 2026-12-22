# Melanjutkan proyek ini

Terima kasih sudah mau meneruskan. Proyek ini statis (HTML/CSS/JS), tanpa build step. Fork, ubah, lalu jalankan lokal:

```powershell
python -m http.server 8765
```

Kunjungi <http://127.0.0.1:8765/>. Untuk GitHub Pages, aktifkan Pages dari branch `main`.

## Aturan yang tidak boleh dilanggar

1. **Tidak ada identitas kendaraan.** Hanya jenis kendaraan dan kepadatan. Jangan menambah pembacaan pelat nomor (ANPR/ALPR), pengenalan wajah, atau penyimpanan frame mentah.
2. **Jangan menyimpan atau memproksi siaran.** Video diputar langsung di browser pengunjung dari server operator. Jangan menambah gambar/frame CCTV ke repositori.
3. **Hak atas stream ada pada operatornya.** Lisensi MIT di repositori ini hanya berlaku untuk kode dan data buatan proyek ini, bukan untuk siaran CCTV. Periksa ketentuan operator sebelum membuat pipeline otomatis atau menyebarkan URL stream baru.
4. **Jangan mengaku sebagai layanan resmi.** Proyek ini independen.

## Data kamera (`data/stations.js`)

Setiap entri punya `id, stream, sourceUrl, src, name, corridor, resolution, status, observedAt, coord, accuracy, note`.

- `status`: `lengang | lancar | padat` hanya untuk kamera yang dinilai manusia pada satu frame; selain itu `belum`. **Jangan mengisinya dari tebakan.** Isi dari pengamatan nyata atau keluaran model yang sudah divalidasi.
- `coord: null` berarti posisi belum bisa dipastikan. Kamera tanpa koordinat tetap bisa diputar dari daftar. Lebih baik tanpa penanda daripada penanda yang meleset.
- `accuracy` wajib jujur dan tampil di popup:

| Nilai | Arti |
| :--- | :--- |
| `landmark` | Gerbang/landmark bernama, ±300 m |
| `ruas` | Di atas garis tengah jalan tol OSM, KM diperkirakan, ±1 km |
| `segmen`, `segmen-tengah` | Di antara dua simpang susun menurut KM, ±2 km |
| `jalan` | Nama jalan pendek atau landmark, ±2 km |
| `kelurahan` | Titik tengah wilayah, ±2 km |
| `koridor` | Interpolasi antar titik jangkar, ±3 km (tidak dipakai lagi) |

- **Bagaimana posisi dibuat** (skrip ada di [`tools/`](tools/README.md)). Sumber (Bina Marga, JakCCTV) tidak menyediakan koordinat. Nama kamera memuat gerbang tol, simpang susun, dan nomor KM. Nama itu dicocokkan ke `barrier=toll_booth` dan `highway=motorway_junction` di OpenStreetMap (lewat Overpass), lalu kamera disebar di antara dua simpang susun menurut KM. OSM tidak punya penanda KM, jadi hasilnya tetap perkiraan.
- **Pelajaran.** Jangan interpolasi garis lurus antar titik tengah wilayah: penanda pernah meleset sampai 3,8 km ke permukiman. Hitung sepanjang geometri jalan. Bounding box hasil Nominatim untuk sebuah jalan hanyalah satu potongan jalan, bukan panjangnya.
- **Label arah A/B** mengikuti teks pada video, yang tidak selalu sama dengan label di halaman sumber.
- **URL stream bisa mati atau berubah kapan saja.** Uji ulang sebelum mempercayainya. Saat menguji banyak stream beruntun di browser, koneksi ke satu host bisa menggantung dan membuat stream sehat tampak gagal; muat ulang sebelum menyimpulkan rusak.
- Browser menyimpan `data/stations.js` lama. Naikkan nilai `?v=` pada tag skrip di `index.html` setiap mengubah data atau skrip.

## Ide lanjutan

1. Deteksi jenis kendaraan (YOLO) pada frame yang diproses di memori lalu dibuang; simpan hanya agregat.
2. Pelacakan dan hitung lintasan per lajur (ByteTrack), lalu skor kepadatan per interval.
3. Memperbaiki posisi kamera: bandingkan landmark yang terlihat di video dengan peta, atau tambah sumber koordinat resmi bila ada.
4. Menilai kamera yang masih berstatus `belum`.
