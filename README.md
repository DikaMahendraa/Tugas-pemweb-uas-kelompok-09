# CareConnect — Proyek UAS Pemrograman Web (Milestone 1: Frontend Interaktif)

Aplikasi koordinasi dan pemantauan perawatan lansia (Node.js, Express, EJS, MySQL).
Pada Milestone 1 UAS, lapisan frontend dimodernisasi dengan **Vanilla JavaScript (ES6+)** dan **manipulasi DOM**:
custom modal + toast (pengganti `alert()`/`confirm()`), event delegation `closest()`, validasi Regex real-time,
serta live search tanpa reload halaman. Belum ada REST API / Fetch API (sesuai ketentuan tugas).

## 1. Identitas Proyek & Tim

- **Judul aplikasi:** CareConnect — Sistem Koordinasi dan Pemantauan Perawatan Lansia
- **Mata kuliah:** Pemrograman Web (4 SKS), Semester Ganjil 2026/2027 — Universitas Pendidikan Nasional
- **Nomor kelompok:** `[ISI NOMOR KELOMPOK]`
- **Repositori:** `https://github.com/[username-ketua]/pemweb-uas-kelompok-[NomorKelompok]`

| No. | Nama Lengkap | NIM | Peran |
|---|---|---|---|
| 1 | I Gede Dika Mahendra Putra | 42530027 | Ketua, modul Lansia, komponen bersama `ui.js` |
| 2 | I Gede Mahesa Adinata | 42530041 | Modul Caregiver |
| 3 | I Gusti Agung Agatha Nanda | 42530044 | Modul Penugasan |
| 4 | I Gede Swastika | 42530046 | Modul Alert |

## 2. Pembagian Modul Frontend

| Anggota | Berkas JS (`public/js/`) | Halaman | Fitur interaktivitas DOM / Regex |
|---|---|---|---|
| Semua (ketua) | `ui.js`, `admin.js`, `ui.css` | semua halaman | Custom modal (`classList` add/remove/toggle; tutup lewat Batal, klik luar, `Escape`), `confirmDialog()` berbasis Promise, `showToast()`, flash server menjadi toast |
| I Gede Dika Mahendra Putra | `modul-lansia.js` | `/admin/residents`, `/new`, `/:id/edit`, `/:id` | Event delegation `closest()` pada `<tbody>`; regex nama, tanggal lahir, alamat, No. HP (opsional untuk lansia); live search + filter status + penghitung "Menampilkan X dari Y lansia" |
| I Gede Mahesa Adinata | `modul-caregiver.js` | `/admin/caregivers`, `/new`, `/:id/edit`, `/:id` | Event delegation; regex nama, email, No. HP, alamat, kata sandi (lookahead huruf + angka, min. 8); live search + filter status + penghitung aktif |
| I Gusti Agung Agatha Nanda | `modul-penugasan.js` | `/admin/assignments` | Delegation untuk 2 jenis tombol (hapus + edit) dan daftar antrean `<ul>`; modal edit; regex ID `^[1-9]\d*$`; live preview "Lansia X akan dipantau oleh Caregiver Y"; live search |
| I Gede Swastika | `modul-alert.js` | `/caregiver/alerts`, `/caregiver/alerts/:id` | Klik baris via delegation; live search + filter status tanpa reload; regex catatan `10-2000` karakter; penghitung karakter; konfirmasi "Selesaikan alert" |

Semua pesan galat ditulis memakai `textContent` (anti-XSS). Tidak ada `innerHTML`, `alert()`, maupun `confirm()` di kode klien.

## 3. Panduan Instalasi Lokal

Prasyarat: Node.js LTS, MySQL, Git.

```bash
git clone https://github.com/[username-ketua]/pemweb-uas-kelompok-[NomorKelompok].git
cd pemweb-uas-kelompok-[NomorKelompok]
npm install
cp .env.example .env          # lalu isi DB_PASS, SESSION_SECRET, dan data admin
```

Impor database. **Catatan:** `database.sql` di repo UTS hanya berisi kerangka kosong (tanpa `CREATE TABLE`). Ganti isinya dengan export `.sql` dari phpMyAdmin (Export, Quick, SQL) sebelum diimpor:

```bash
mysql -u root -p < database.sql
node scripts/createAdmin.js   # membuat akun admin dari nilai ADMIN_* di .env
```

Jalankan aplikasi:

```bash
npm run dev        # server + MySQL, http://localhost:3000
npm run preview    # tanpa database, data dummy, http://localhost:4000/admin/residents
```

Halaman Alert (login caregiver) pada mode preview: `http://localhost:4000/caregiver/alerts`.

## 4. Alur Git (Feature Branch Workflow)

- `main` — versi stabil; `development` — cabang integrasi.
- Tiap anggota bekerja di `feature/frontend-[modul]-[nama]` lalu membuka **Pull Request** ke `development`.
- Pesan commit memakai Conventional Commits, mis. `feat(lansia): validasi regex real-time`.

Panduan lengkap ada di [`docs/PANDUAN-GIT.md`](docs/PANDUAN-GIT.md). Dokumentasi UTS ada di `docs/`.
