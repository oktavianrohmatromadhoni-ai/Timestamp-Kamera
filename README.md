# Timestamp Camera

Aplikasi kamera web tanpa halaman login. Foto diberi watermark yang tertanam pada gambar:

- Waktu lokal lengkap sampai detik dan zona waktu.
- Hari, tanggal, bulan, dan tahun.
- Koordinat GPS serta perkiraan akurasinya.
- Nama alamat hasil reverse geocoding OpenStreetMap.
- Arah kompas perangkat jika sensor tersedia.
- Kamera depan/belakang bisa diganti dari tombol kamera pada perangkat yang mendukungnya, dan tampilan mirror kamera depan dapat diaktifkan atau dimatikan.

Lokasi dan waktu ditampilkan terpisah pada bagian bawah foto: lokasi di kiri, waktu/tanggal di kanan. Setelah memilih folder, foto dapat diunggah ke Google Drive.
Nama file foto diisi otomatis dengan timestamp dan bisa diedit sebelum diunggah.
Tombol **Keluar dari Google Drive** mencabut izin aplikasi dan menghapus folder tersimpan di perangkat; data checklist privat di Drive tetap ada untuk digunakan kembali setelah login. Akun Google di browser tetap masuk.

## Jalankan lokal

Kamera dan GPS memerlukan secure context. Gunakan localhost, bukan membuka `index.html` sebagai file:

```powershell
python -m http.server 3000
```

Buka `http://localhost:3000`.

## Konfigurasi Google Maps dan Drive

Integrasi Google memerlukan project Google Cloud milikmu:

1. Aktifkan **Google Maps JavaScript API**, **Google Picker API**, dan **Google Drive API**.
2. Buat API key, batasi referrer ke domain lokal dan domain situsmu, serta izinkan Maps JavaScript API dan Google Picker API pada key yang sesuai.
3. Buat OAuth Client ID tipe **Web application**. Tambahkan origin lokal dan domain Vercel di *Authorized JavaScript origins*. OAuth meminta scope `drive.file` untuk upload foto dan `drive.appdata` untuk cadangan checklist privat per akun.
4. Isi `googleMapsApiKey`, `googlePickerApiKey`, `googleClientId`, dan `googleProjectNumber` di `config.js`. Jika memakai satu API key untuk Maps dan Picker, `googlePickerApiKey` boleh dikosongkan.
5. Deploy ke Vercel dengan preset `Other`, build command kosong, dan output directory `.`.

Jika Google Maps tidak tersedia karena API key, kuota, atau jaringan, aplikasi menampilkan peta OpenStreetMap sebagai fallback dengan lokasi GPS saat ini.

Client ID dan API key browser bukan password. Jangan masukkan kredensial service account atau secret ke kode frontend. Batasi API key menurut domain dan API di Google Cloud Console. API key Picker hanya dipakai membuka Picker; upload Drive tetap menggunakan OAuth Client ID dan token OAuth.

## Nama dan kamar penghuni

Nama dan kamar dapat dicari dari spreadsheet dengan mengetik nama atau kode kamar; aplikasi mempertahankan data lama, tetapi mengganti data lama pada rentang kamar **DR4 (`4xx`)**, **DR5 (`5xx`)**, **DR6 (`6xx`)**, dan **DR8 (`8xx`)** dengan data revisi terbaru. Data CB dan data DR lain tetap dipertahankan. Sistem membaca kolom nama dan kamar, lalu mengisi nomor kamar berulang untuk baris yang kosong dalam blok kamar. Nama file memakai angka kamar saja, sehingga `CB-201` menjadi `201_<nama>.jpg` tanpa prefiks gedung seperti `CB-` atau `DR-`; spasi pada nama tetap dipertahankan, misalnya `201_Nama Panjang.jpg`. Checklist lipat di bawah kolom nama terbagi menjadi **CB** dan **DR**, kemudian berdasarkan **lantai 2 sampai 8** dan akhirnya berdasarkan **nomor kamar**. Setiap gedung, lantai, dan kamar memiliki tombol pilih semua atau batalkan semua. Jika nama sudah ada, revisi kamar diperbarui tanpa menambah duplikat; nama baru ditambahkan sekali. Setelah foto berhasil diupload, nama dan nomor kamar dibaca dari nama file seperti `819_Nama Penghuni`; nama yang cocok dicentang otomatis di checklist perangkat. Checklist disimpan lokal di browser dan dapat dicadangkan/ dipulihkan melalui tombol **Ekspor** dan **Impor**. Tombol **Sinkron Google** menyimpan checklist privat per akun di Google Drive `appDataFolder`, sehingga cache browser tidak menghapus status yang sudah tercadangkan. Jika sebagian spreadsheet gagal dimuat, sumber lain tetap dapat digunakan. Setelah upload berhasil, kolom nama, nomor kamar, dan nama foto dikosongkan.

## Catatan perangkat

Kamera, GPS, dan kompas meminta izin dari browser. GPS dan kompas mengikuti sensor perangkat, sehingga akurasinya bergantung pada perangkat, izin, kondisi sinyal, serta kalibrasi. Deploy melalui HTTPS agar fitur browser tersedia.
Nama alamat diambil dari layanan reverse geocoding dan bisa berbeda tingkat detailnya antarwilayah. Koordinat GPS beserta estimasi akurasinya tetap ditampilkan sebagai data pendamping.
Pencarian nama alamat memakai layanan publik Nominatim/OpenStreetMap, tidak memerlukan API key, dan mengirim koordinat GPS untuk dicari. Permintaan dibatasi agar tidak memanggil layanan terlalu sering; cakupan alamat bergantung pada data OpenStreetMap di wilayah tersebut. Atribusi OpenStreetMap ditampilkan pada halaman dan watermark foto.
