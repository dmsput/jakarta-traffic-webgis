# Pembangun posisi kamera

Sumber kamera (Bina Marga, JakCCTV) **tidak menyediakan koordinat**, tetapi nama kamera memuat gerbang tol, simpang susun, dan nomor KM.
Skrip di sini mengubah nama itu menjadi posisi **perkiraan** di peta. Hanya butuh Python 3 (stdlib), tanpa pustaka tambahan.

```powershell
python tools/fetch_osm.py              # sekali: unduh jalan tol, simpang susun, gerbang tol (Overpass) dan beberapa nama (Nominatim) ke tools/cache/
python tools/place_cameras.py --compare  # hitung posisi -> tools/out/positions.json, lalu bandingkan dengan data/stations.js
```

`fetch_osm.py` bisa lama dan sering gagal di Overpass publik (502/406); skrip mencoba ulang dengan jeda. Hormati batas penggunaan Overpass dan Nominatim.

## Cara kerja

1. **Nama tempat.** Nama gerbang dan simpang susun pada nama kamera ("SLIPI - SS TOMANG", "GT FATMAWATI 2") dicocokkan ke `barrier=toll_booth` dan
   `highway=motorway_junction` di OSM. Singkatan (TJ DUREN, KR TENGAH, TM MINI, ...) ada di tabel `ALIAS`.
2. **Kamera ber-KM dengan segmen "A - B".** Kamera disebar di antara A dan B menurut nomor KM, sepanjang jalur terpendek di graf jalan tol OSM.
   Arah KM disimpulkan dari segmen tetangga (segmen mana yang ber-KM lebih rendah); bila tak jelas, kamera diletakkan di tengah segmen. Akurasi ±2 km.
3. **Kamera bernama gerbang** diletakkan di gerbangnya (±300 m).
4. **JakCCTV** memakai nama jalan pendek atau landmark lewat Nominatim (±2 km). Jalan panjang hanya dipetakan bila bagian jalannya jelas dari nama sumber (mis. Jl. Jend. Gatot Subroto wilayah Jakarta Pusat, titik di Gelora/Bendungan Hilir); selain itu tidak diberi koordinat (Jl. S. Parman, Jl. KH. Mas Mansyur, Jl. Cideng Timur). **Nama di portal JakCCTV tidak selalu cocok dengan siarannya** (29 Des 2026: 9 dari 52 entri): periksa dengan lokasi yang tertulis pada alamat siaran dan teks pada video, dan isi `camera-names.json` dengan lokasi itu, bukan nama portal.
5. **Kamera ber-KM tanpa nama segmen (JORR, Jagorawi, Akses Tanjung Priok, Jakarta–Merak, ...)** dipetakan lewat kalibrasi jarak jalur OSM: jarak sepanjang garis jalan tol OSM dari ujung ruas dibandingkan dengan KM gerbang/simpang susun pada tabel Wikipedia (hanya angka KM yang dipakai); selisih konstan menjadi offset, lalu posisi KM kamera = titik pada jalur di jarak `KM*1000 - offset`. Sisa median pada JORR 61 m dan Jagorawi 59 m. Skrip kalibrasi ini belum dikemas di `tools/`; kontribusi dipersilakan.
6. **Selebihnya tidak diberi koordinat.** Lebih baik tanpa penanda daripada penanda yang meleset.

Tolok ukur kewajaran: jarak jalur di graf harus masuk akal terhadap jarak lurus dan terhadap rentang KM kamera; jika tidak, dipakai garis lurus antar simpang susun,
atau kamera ditolak bila jarak segmen tak masuk akal.

## Batasan yang perlu diketahui

- **OSM tidak punya penanda KM.** Posisi hanya sebaik nama simpang susun/gerbang yang cocok. Tidak diverifikasi di lapangan.
- **Pelajaran:** interpolasi garis lurus antar titik tengah wilayah pernah meleset sampai 3,8 km (penanda jatuh di permukiman). Itu sebabnya skrip memakai geometri jalan.
- **Hasil Nominatim untuk sebuah jalan** hanyalah satu potongan jalan (bounding box kecil), bukan panjang jalan. Jangan dipakai untuk jalan panjang.
- **Data OSM berubah.** Dengan snapshot OSM 22 Des 2026, skrip ini mereproduksi koordinat di `data/stations.js` (selisih median 0 m, maksimum 82 m = sebaran titik kembar). Dengan data OSM yang lebih baru hasilnya bisa sedikit berbeda.
- `tools/input/camera-names.json` berisi nama kamera pada sumber (**tanpa URL stream**) untuk kamera yang hidup dan live pada uji 22 Des 2026 dan dalam cakupan proyek.
  Skrip pengumpul dan penguji stream tidak disertakan karena bekerja pada URL operator; tambahkan nama kamera baru ke berkas itu dengan format yang sama.
- Titik berposisi sama disebar kecil di `data/stations.js` agar semuanya bisa diklik; keluaran skrip ini belum disebar.
- Data peta © OpenStreetMap contributors, lisensi [ODbL](https://www.openstreetmap.org/copyright). Berkas unduhan ada di `tools/cache/` dan tidak di-commit.
