# Website Desa Kolisia B

File: `index.html`, `style.css`, `script.js` (frontend statis) dan `Code.gs` (backend Google Apps Script).

## 1. Database (Google Sheets + Apps Script)
1. Buat Google Sheets baru, lalu buka Extensions > Apps Script.
2. Tempel isi `Code.gs`, simpan.
3. Deploy > New deployment > Web app. Execute as: **Me**, Who has access: **Anyone**. Salin URL `/exec`.
4. Buka `URL/exec?action=setup` sekali agar semua sheet (Surat, Laporan, Transparansi, Bumdes, Berita, Perangkat) dan kolomnya terbuat.
5. Isi data Transparansi, Bumdes, Berita, Perangkat langsung di Sheets. Ubah kolom **Status** di Surat/Laporan untuk memperbarui status warga.
Setiap mengubah `Code.gs`, buat deployment versi baru.

## 2. Jalankan
- VS Code: buka folder, pasang ekstensi Live Server, klik Go Live.
- Buka menu Lainnya > Koneksi API, tempel URL `/exec`, simpan, lalu tes koneksi.

## 3. Hosting
- GitHub Pages: push ke repo, Settings > Pages > Deploy from branch `main` / root.
- Vercel: Import repo, Framework: Other, tanpa build command.

Catatan: isi URL `/exec` sekali di `config.js` (baris `API_DEFAULT`) agar HP dan semua pengunjung otomatis terhubung. Nama file harus huruf kecil semua (`extras.js`), karena hosting membedakan huruf besar/kecil.

## Foto (opsional)
Letakkan foto di folder `img/` dengan nama: `hero.jpg` (latar utama), `tentang.jpg` (bagian Tentang Desa), `warga.jpg` (bagian laporan). Tanpa foto, situs memakai warna hijau polos. Angka di bagian "Desa Kolisia B dalam angka" diganti manual di `index.html`.
