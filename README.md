# Website PRM Sribit — Tugas 2 Pemrograman Web berbasis Framework (TIF1336)

Website informasi dan dashboard pengurus untuk **Pimpinan Ranting Muhammadiyah (PRM) Sribit** (Desa Sribit, Kecamatan Delanggu, Kabupaten Klaten, Jawa Tengah) yang dibangun menggunakan arsitektur terpisah:

- **Backend (`backend/`):** Django 6.x + Django REST Framework (DRF) + SimpleJWT + drf-spectacular + WhiteNoise + Gunicorn
- **Frontend (`frontend/`):** Next.js (App Router, JavaScript/JSX) + Tailwind CSS v4
- **Orkestrasi Lokal:** Docker Compose (`postgres:17`, `api`, `web`)

> **Catatan Tugas Kuliah:** Website ini dibuat untuk tugas kuliah *Pemrograman Web berbasis Framework* (TIF1336), **bukan website resmi** PRM Sribit. Website resmi PRM Sribit dapat diakses di [https://www.prmsribit.or.id/](https://www.prmsribit.or.id/).

---

## Identitas Kelompok

| Nama | NIM | Akun GitHub | Kontribusi |
|---|---|---|---|
| *(Isi Nama Anda)* | *(Isi NIM)* | *(Isi GitHub)* | Backend, Frontend, Docker, Dokumentasi |

---

## Objek PRM/AUM & Sumber Data Riil

- **Nama Organisasi:** Pimpinan Ranting Muhammadiyah (PRM) Sribit
- **Jenis:** PRM (Pimpinan Ranting Muhammadiyah)
- **Wilayah:** Sendang, Desa Sribit, Kecamatan Delanggu, Kabupaten Klaten, Jawa Tengah 57471 (Plus Code: `9MCH+5QQ`, koordinat `-7.629538, 110.679484`)
- **Organisasi Induk:** Pimpinan Cabang Muhammadiyah (PCM) Delanggu — PDM Klaten
- **Website Resmi Referensi:** [https://www.prmsribit.or.id/](https://www.prmsribit.or.id/)

### Tabel Sumber Data

| Data | Sumber | Tanggal Diambil |
|---|---|---|
| Profil, visi/orientasi dakwah, bidang kerja | [prmsribit.or.id](https://www.prmsribit.or.id/) | 26 Desember 2026 |
| Susunan pengurus bidang (Pendidikan, Sosial, Ekonomi & Kewirausahaan, Tabligh) | [prmsribit.or.id](https://www.prmsribit.or.id/) | 26 Desember 2026 |
| Nama Ketua PRM Sribit (`Joko Suseo, A.Md.`), Mobil Layanan Umat, Juara I CRM Award 2026 | [pcmdelanggu.or.id](https://pcmdelanggu.or.id/) | 26 Desember 2026 |
| Berita Jalan Sehat Milad ke-114 (22 Nov 2026), Pemeriksaan Kesehatan Gratis (RSU PKU Muhammadiyah Delanggu), Simulasi Damkar Klaten, Sribit Berkisah, Expo Muhammadiyah | [prmsribit.or.id](https://www.prmsribit.or.id/) | 26 Desember 2026 |
| Program *Sribit Menghafal* & Gedung Diniyah PRM Sribit | [pcmdelanggu.or.id](https://pcmdelanggu.or.id/) & pemberitaan lokal | 26 Desember 2026 |
| Dasar pendirian, Musyran, enam bidang kerja, program tahunan, organisasi otonom, amal usaha, dan email sekretariat | Materi presentasi **Profil PRM Sribit.pptx** yang diberikan untuk proyek ini | 27 Desember 2026 |
| Tautan PP Muhammadiyah | [muhammadiyah.or.id](https://muhammadiyah.or.id/) | 26 Desember 2026 |
| Logo Muhammadiyah | [Wikimedia Commons — File:Muhammadiyah.svg](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) | 26 Desember 2026 |

**Perlindungan Data Pribadi & Aset Gambar:**
- Nomor telepon/HP pribadi, alamat rumah, dan data pribadi pengurus **tidak** ditampilkan.
- Nomor telepon sekretariat tidak ditampilkan karena tidak tersedia secara publik. Email sekretariat `sekretariat@prmsribit.or.id` dicantumkan sesuai materi profil organisasi.
- Gambar banner hero, kartu layanan, sampul berita, dan avatar monogram pengurus dihasilkan secara programatis di `seed_data.py` sebagai **ilustrasi grafis editorial tugas kuliah** (tanpa foto wajah/anak/santri tanpa izin tertulis). Pengurus dapat menggantinya kapan saja melalui panel `/kelola` atau Django Admin dengan foto resmi yang berizin.
- **Logo Muhammadiyah:** K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0 (digunakan tanpa diubah).

### Kode yang Dipakai Ulang dari Tugas 1

Tidak ada kode Tugas 1 yang disalin langsung; seluruh struktur proyek dibangun ulang khusus untuk Tugas 2 dengan referensi aset `logo-muhammadiyah.svg`.

---

## Arsitektur Sistem

```mermaid
flowchart LR
    Browser["Browser Pengguna / Pengurus"] -->|HTTPS| FE["Frontend Next.js (App Router)<br/>Port 3000 / Vercel"]
    FE -->|"SSR Internal (API_INTERNAL_URL)<br/>& Browser Fetch (NEXT_PUBLIC_API_URL)"| API["Backend Django 6 + DRF<br/>SimpleJWT • OpenAPI<br/>Port 8000 / Render / Cloud Run"]
    API --> DB[("PostgreSQL 17<br/>(SQLite saat dev lokal)")]
    API --> Media[("Volume /media<br/>atau Object Storage S3/R2/Supabase")]
```

---

## Struktur Repo

```text
prm_sribit/
├── backend/
│   ├── config/                # settings.py, urls.py, wsgi.py, asgi.py
│   ├── website/               # models, serializers, views, permissions, throttles, admin, tests
│   │   └── management/commands/seed_data.py
│   ├── pyproject.toml
│   ├── uv.lock
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
├── frontend/
│   ├── public/images/logo-muhammadiyah.svg
│   ├── src/
│   │   ├── app/               # Halaman publik & dashboard (/masuk, /kelola)
│   │   ├── components/        # Header, Footer, KontakForm, StatusViews, BeritaSearchForm
│   │   └── lib/               # api.js, auth.js, format.js
│   ├── package.json
│   ├── package-lock.json
│   ├── next.config.mjs
│   ├── jsconfig.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
├── compose.yaml
├── .gitignore
└── README.md
```

---

## Cara Menjalankan di Laptop (Tanpa Docker)

### 1. Backend (Django + DRF dengan `uv`)

```bash
cd backend
cp .env.example .env
# Edit .env: pastikan DEBUG=True untuk SQLite lokal
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser   # untuk login /kelola dan /admin/
uv run python manage.py runserver 8000
```

Endpoint lokal:
- Root backend: `http://localhost:8000/` (dialihkan ke dokumentasi Swagger)
- API Root: `http://localhost:8000/api/`
- Swagger UI: `http://localhost:8000/api/docs/`
- OpenAPI Schema: `http://localhost:8000/api/schema/`
- Django Admin: `http://localhost:8000/admin/`

Menjalankan pengujian otomatis (`APITestCase`):
```bash
uv run python manage.py test
```

### 2. Frontend (Next.js dengan `npm`)

```bash
cd frontend
cp .env.example .env.local
# Pastikan NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

Frontend berjalan di `http://localhost:3000`.

---

## Cara Menjalankan dengan Docker Compose

Dari folder root `prm_sribit/`:

```bash
docker compose up --build
```

Setelah container berjalan, jalankan pengisian data awal dan pembuatan akun staf:

```bash
docker compose exec api python manage.py seed_data
docker compose exec api python manage.py createsuperuser
```

Akses layanan:
- Frontend: `http://localhost:3000`
- REST API: `http://localhost:8000/api/`
- Swagger UI: `http://localhost:8000/api/docs/`
- Admin Django: `http://localhost:8000/admin/`

Data PostgreSQL tersimpan pada volume `postgres_data` dan gambar unggahan tersimpan pada volume `media_data`, sehingga tetap aman setelah `docker compose down` lalu `docker compose up`.

---

## Penyimpanan Token JWT & Keamanan

- Autentikasi menggunakan **SimpleJWT** (`POST /api/auth/token/` dan `POST /api/auth/token/refresh/`).
- Token dikirim melalui header HTTP `Authorization: Bearer <access_token>` (bukan cookie), sehingga aman digunakan lintas domain antara Frontend dan Backend.
- **Lokasi penyimpanan:** Token `access` dan `refresh` disimpan di **`window.sessionStorage`** (`prm_sribit_access_token` dan `prm_sribit_refresh_token`) pada `frontend/src/lib/auth.js`.
- **Pertimbangan risiko (XSS):** Seperti `localStorage`, `sessionStorage` masih dapat dibaca oleh JavaScript jika terjadi celah *Cross-Site Scripting* (XSS). Namun, `sessionStorage` memiliki keunggulan karena otomatis terhapus ketika tab browser ditutup (memperkecil jendela paparan dibanding `localStorage`). Risiko XSS dimitigasi dengan tidak menggunakan `dangerouslySetInnerHTML`, melakukan sanitasi input di backend, dan menerapkan validasi ketat.
- **Saat token kedaluwarsa:** Masa berlaku access token adalah 60 menit. Ketika request dashboard mendapat respons `401`, fungsi `authFetch()` otomatis mencoba memperbarui token sekali menggunakan `/api/auth/token/refresh/`. Jika refresh token juga kedaluwarsa/tidak valid, seluruh token dihapus dari `sessionStorage` dan pengguna diarahkan kembali ke `/masuk`.

---

## Environment Variables

Rujuk masing-masing file contoh:
- Backend: [`backend/.env.example`](backend/.env.example) (`SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL`, `DB_SSL_REQUIRE`, serta variabel `AWS_*` untuk S3-compatible object storage).
- Frontend: [`frontend/.env.example`](frontend/.env.example) (`NEXT_PUBLIC_API_URL`, `API_INTERNAL_URL`).

**Jangan pernah men-commit file `.env` atau `.env.local`.**

---

## Panduan Deployment & Domain (Produksi)

| Komponen | Rekomendasi Platform | Catatan Konfigurasi |
|---|---|---|
| Frontend | Vercel (Root Directory: `frontend/`) | Set `NEXT_PUBLIC_API_URL` ke domain HTTPS API |
| Backend | Render / Railway / Cloud Run (Root Directory: `backend/`) | Set `DEBUG=False`, `SECRET_KEY`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS` |
| Database | Neon / Supabase PostgreSQL | Set `DATABASE_URL` dan `DB_SSL_REQUIRE=True` |
| Media | Supabase Storage / Cloudflare R2 / AWS S3 | Set variabel `AWS_STORAGE_BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_ENDPOINT_URL` |

### Template Catatan Domain & DNS

*(Lengkapi setelah domain pribadi terdaftar dan deployment selesai)*

- **Registrar:** *(contoh: Niagahoster / DomaiNesia / Rumahweb)*
- **Domain Pribadi:** *(contoh: `namamhs.my.id`)*
- **URL Frontend:** `https://prm-sribit.namamhs.my.id`
- **URL Backend API:** `https://api.prm-sribit.namamhs.my.id`
- **URL Swagger Docs:** `https://api.prm-sribit.namamhs.my.id/api/docs/`

| Type | Name / Host | Value / Target | TTL |
|---|---|---|---|
| `CNAME` | `prm-sribit` | `cname.vercel-dns.com` | Auto |
| `CNAME` | `api.prm-sribit` | *(target dari Render/Railway/Cloud Run)* | Auto |

---

## Endpoint API Ringkas

### Publik
- `GET /api/profil/` — Satu objek profil organisasi
- `GET /api/pengurus/` — Daftar pengurus urut `urutan`
- `GET /api/layanan/` & `GET /api/layanan/<slug>/` — Daftar & detail layanan
- `GET /api/berita/?page=&search=` — Berita terbit (6 per halaman)
- `GET /api/berita/<slug>/` — Detail berita (draf / masa depan → `404`)
- `GET /api/agenda/?waktu=akan-datang|selesai` — Agenda mendatang / terlaksana
- `GET /api/tautan/` — Tautan resmi terkait
- `POST /api/pesan/` — Kirim pesan kontak (`201` valid, `400` invalid, throttle 5/jam/IP)

### Staf (`Authorization: Bearer <token>`, `is_staff=True`)
- `POST /api/auth/token/` & `POST /api/auth/token/refresh/` — Login JWT & refresh
- `GET /api/kelola/me/` — Info akun staf aktif
- `GET/POST/PATCH/DELETE /api/kelola/berita/` — CRUD berita termasuk draf & unggah gambar multipart
- `GET/POST/PATCH/DELETE /api/kelola/agenda/`, `/api/kelola/layanan/`, `/api/kelola/pengurus/`, `/api/kelola/tautan/` — CRUD konten
- `GET/POST /api/kelola/profil/` & `PATCH/PUT /api/kelola/profil/` — Baca, buat bila belum ada, atau ubah profil tunggal
- `GET/PATCH/DELETE /api/kelola/pesan/` & `POST /api/kelola/pesan/<id>/tandai-dibaca/` — Baca pesan, tandai sudah dibaca, dan hapus pesan (isi pesan tidak bisa diubah/dibuat)

### Superuser
- `GET/POST/PATCH/DELETE /api/kelola/pengguna/` & `/api/kelola/grup/` — CRUD akun dan grup
- `GET /api/kelola/izin/` — Daftar izin untuk menetapkan izin ke grup
