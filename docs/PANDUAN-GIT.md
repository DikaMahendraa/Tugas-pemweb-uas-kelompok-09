# Panduan Git Kelompok (UAS Milestone 1)

## A. Ketua (sekali saja)
1. Buat repo **kosong** di GitHub: `pemweb-uas-kelompok-[NomorKelompok]` (Public, tanpa README otomatis).
2. Settings → Collaborators → undang ke-3 anggota lain.
3. Dari folder proyek ini:
   ```bash
   git remote add uas https://github.com/[username-ketua]/pemweb-uas-kelompok-[NomorKelompok].git
   git push uas main
   git push uas development
   ```
4. Pastikan `.env` tidak ada di GitHub (`.env.example` harus ada).

## B. Tiap anggota (kerja di cabang sendiri, commit atas nama sendiri)
```bash
git config user.name  "Nama Lengkap"
git config user.email "email-akun-github@contoh.com"   # harus sama dengan email GitHub
git clone <url-repo-uas> && cd <folder>
git switch development
git switch -c feature/frontend-<modul>-<nama>          # contoh: feature/frontend-caregiver-mahesa
# ... ubah / pelajari file modul sendiri, simpan, tes di browser ...
git add public/js/modul-<modul>.js views/...
git commit -m "feat(<modul>): <deskripsi>"
git push -u origin feature/frontend-<modul>-<nama>
```
Lalu buka **Pull Request** ke `development` di GitHub, minta teman me-review, kemudian merge.

## C. Akhir (ketua)
Buat Pull Request `development` → `main` dan merge setelah semua PR modul masuk.

## Cabang & file tiap anggota
| Anggota | Cabang | File milik modul |
|---|---|---|
| Dika | `feature/frontend-lansia-dika` | `public/js/modul-lansia.js`, `views/admin/residents.ejs`, `resident-form.ejs`, `resident-detail.ejs` |
| Mahesa | `feature/frontend-caregiver-mahesa` | `public/js/modul-caregiver.js`, `views/admin/caregivers.ejs`, `caregiver-form.ejs`, `caregiver-detail.ejs` |
| Agatha | `feature/frontend-penugasan-agatha` | `public/js/modul-penugasan.js`, `views/admin/assignments.ejs` |
| Swastika | `feature/frontend-alert-swastika` | `public/js/modul-alert.js`, `views/caregiver/alerts.ejs`, `alert-detail.ejs`, `public/css/alerts.css` |
| Dika (komponen bersama) | `feature/frontend-ui-dika` | `public/js/ui.js`, `public/js/admin.js`, `public/css/ui.css`, `views/partials/ui-modal.ejs`, `views/admin/partials/*` |

Perintah Git untuk demo (config, branch, revert, dll.) ada di `Materi_Demo_dan_Tanya_Jawab_UAS.pdf` bagian G.
