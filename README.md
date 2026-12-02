# Technical Test — Garuda Cyber Indonesia

Aplikasi web full-stack untuk dokumentasi dan manajemen artikel sejarah Indonesia dengan autentikasi berbasis token menggunakan **Laravel 12 (REST API + Sanctum)** dan **Next.js (App Router + TypeScript + Tailwind CSS + DaisyUI)**.

---

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Tech Stack](#tech-stack)
3. [Struktur Proyek](#struktur-proyek)
4. [Cara Instalasi & Menjalankan (Manual)](#cara-instalasi--menjalankan-manual)
5. [Menjalankan dengan Docker Compose (Bonus)](#menjalankan-dengan-docker-compose-bonus)
6. [Dokumentasi REST API](#dokumentasi-rest-api)
7. [Akun Demo & Pengujian Otomatis](#akun-demo--pengujian-otomatis)
8. [Catatan Teknis & Keputusan Arsitektur](#catatan-teknis--keputusan-arsitektur)

---

## Fitur Utama

- **Authentication (Laravel Sanctum Token-Based)**
  - Sign Up (`POST /api/register`)
  - Sign In (`POST /api/login`)
  - Sign Out (`POST /api/logout` — mencabut token aktif)
- **Post Management (CRUD)**
  - Daftar seluruh post dengan **server-side pagination** (5 atau 10 data per halaman), pencarian, dan filter *Post Saya*
  - Melihat detail post (`GET /api/posts/{id}`)
  - Membuat post baru (`POST /api/posts`)
  - Mengedit post milik sendiri (`PUT /api/posts/{id}`)
  - Menghapus post milik sendiri (`DELETE /api/posts/{id}`) dengan dialog konfirmasi
- **Otorisasi Ketat**
  - Seluruh endpoint `/api/posts` dilindungi middleware `auth:sanctum`
  - Edit & delete hanya diizinkan untuk pemilik post (`PostPolicy` → mengembalikan `403 Forbidden` jika diakses pengguna lain)
- **Antarmuka Modern dengan DaisyUI**
  - Komponen bersih dan responsif (Navbar, Card, Badge, Modal, Pagination Join, Alert, Skeleton loading, serta toggle tema terang/gelap)

---

## Tech Stack

| Layer | Teknologi |
| --- | --- |
| **Backend** | PHP 8.2+, Laravel 12, Laravel Sanctum |
| **Database** | MySQL 8.0 (migrasi penuh + seeder) |
| **Frontend** | Next.js (App Router), React, TypeScript |
| **UI & Styling** | Tailwind CSS v4, DaisyUI v5, Lucide React |
| **Containerization** | Docker & Docker Compose |

---

## Struktur Proyek

```text
.
├── docker-compose.yml              # Orkestrasi MySQL, Laravel API, dan Next.js
├── README.md
├── laravel/                        # Backend REST API (Laravel + Sanctum)
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/    # AuthController, PostController
│   │   │   ├── Requests/           # FormRequest (Auth & Post)
│   │   │   └── Resources/          # UserResource, PostResource
│   │   ├── Models/                 # User, Post
│   │   └── Policies/               # PostPolicy (ownership authorization)
│   ├── bootstrap/app.php           # API exception JSON rendering (401, 403, 404, 422)
│   ├── config/cors.php             # Konfigurasi CORS untuk Next.js
│   ├── database/
│   │   ├── factories/              # PostFactory
│   │   ├── migrations/             # users, personal_access_tokens, posts
│   │   └── seeders/                # DatabaseSeeder (demo user & sample posts)
│   ├── routes/api.php              # Definisi endpoint REST API
│   ├── tests/Feature/              # AuthTest & PostTest (PHPUnit)
│   ├── Dockerfile
│   └── .env.example
└── nextjs/                         # Frontend App Router (Next.js + DaisyUI)
    ├── src/
    │   ├── app/                    # Halaman App Router (/, /login, /register, /posts/*)
    │   ├── components/             # Navbar, PostForm, Pagination, DeletePostModal, Route Guards
    │   ├── context/                # AuthContext (token hydration & session state)
    │   ├── lib/                    # api-client.ts, services/auth.ts, services/posts.ts
    │   └── types/                  # TypeScript interfaces
    ├── Dockerfile
    └── .env.example
```

---

## Cara Instalasi & Menjalankan (Manual)

### Prasyarat

- PHP >= 8.2 & Composer
- MySQL >= 8.0 (atau MariaDB)
- Node.js >= 20 & npm

### 1. Setup Backend (`/laravel`)

```bash
cd laravel

# Install dependency PHP
composer install

# Salin file environment
cp .env.example .env

# Generate application key
php artisan key:generate
```

Sesuaikan konfigurasi database MySQL pada `laravel/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=garuda_cyber_posts
DB_USERNAME=root
DB_PASSWORD=
```

Buat database `garuda_cyber_posts` di MySQL, lalu jalankan migrasi, seeder, dan server:

```bash
php artisan migrate --seed
php artisan serve
```

Backend API akan berjalan di `http://localhost:8000`.

### 2. Setup Frontend (`/nextjs`)

Buka terminal baru:

```bash
cd nextjs

# Install dependency Node.js
npm install

# Salin file environment
cp .env.example .env.local

# Jalankan mode development
npm run dev
```

Pastikan isi `nextjs/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Frontend akan berjalan di `http://localhost:3000`.

---

## Menjalankan dengan Docker Compose (Bonus)

Pastikan Docker dan Docker Compose sudah terpasang, lalu jalankan dari direktori root repository:

```bash
docker compose up --build
```

Docker Compose akan otomatis:
1. Menjalankan container **MySQL 8.0** beserta healthcheck.
2. Membangun & menjalankan **Laravel API** di `http://localhost:8000` (otomatis menjalankan `migrate` dan `db:seed`).
3. Membangun & menjalankan **Next.js App** di `http://localhost:3000`.

---

## Dokumentasi REST API

Semua endpoint berada di bawah prefix `/api` dan mengembalikan respons JSON terstandar.

### Authentication

| Method | Endpoint | Auth | Deskripsi | Status Code |
| --- | --- | --- | --- | --- |
| `POST` | `/api/register` | Public | Registrasi user baru & mengembalikan token | `201`, `422` |
| `POST` | `/api/login` | Public | Login user & mengembalikan token | `200`, `401`, `422` |
| `POST` | `/api/logout` | Bearer | Mencabut token user saat ini | `200`, `401` |
| `GET` | `/api/user` | Bearer | Mengambil profil user yang sedang login | `200`, `401` |

### Post Management (Wajib Login — `Authorization: Bearer <token>`)

| Method | Endpoint | Auth | Deskripsi | Status Code |
| --- | --- | --- | --- | --- |
| `GET` | `/api/posts` | Bearer | List post dengan pagination server-side (`per_page=5` atau `10`, opsional `search`, `mine=1`) | `200`, `401` |
| `GET` | `/api/posts/{id}` | Bearer | Detail satu post | `200`, `401`, `404` |
| `POST` | `/api/posts` | Bearer | Membuat post baru | `201`, `401`, `422` |
| `PUT` | `/api/posts/{id}` | Bearer + Owner | Mengedit post milik sendiri | `200`, `401`, `403`, `404`, `422` |
| `DELETE` | `/api/posts/{id}` | Bearer + Owner | Menghapus post milik sendiri | `200`, `401`, `403`, `404` |

---

## Akun Demo & Pengujian Otomatis

### Akun Demo (dari `DatabaseSeeder`)

Seeder membuat 2 akun dan 13 post agar pagination dan aturan kepemilikan (`403 Forbidden` pada post milik orang lain) dapat langsung diuji:

- **Akun Utama:** `demo@garudacyber.co.id` / `password123` (memiliki 8 post)
- **Akun Kedua:** `budi@garudacyber.co.id` / `password123` (memiliki 5 post)

### Menjalankan Automated Tests

**Backend (PHPUnit Feature Tests):**
```bash
cd laravel
php artisan test
```

**Frontend (Lint & Production Build):**
```bash
cd nextjs
npm run lint
npm run build
```

---

## Catatan Teknis & Keputusan Arsitektur

1. **Token-Based Auth dengan Laravel Sanctum (`Bearer Token`)**
   Dipilih untuk menjaga pemisahan yang jelas (stateless API) antara frontend Next.js dan backend Laravel tanpa ketergantungan pada cookie domain yang sama.
2. **Validasi & Otorisasi Berlapis**
   - `FormRequest` (`RegisterRequest`, `LoginRequest`, `StorePostRequest`, `UpdatePostRequest` mewarisi `BasePostRequest`) memastikan aturan validasi terpusat dan otomatis mengembalikan `422 Unprocessable Entity`.
   - `PostPolicy` memverifikasi `$post->user_id === $user->id` pada aksi `update` dan `delete` sehingga menghasilkan `403 Forbidden` untuk non-pemilik.
3. **Konsistensi JSON & HTTP Status Code**
   `bootstrap/app.php` dikonfigurasi agar seluruh request ke `/api/*` selalu merender respons JSON (termasuk `401`, `403`, `404`, dan `422`) meskipun header `Accept` tidak diset secara eksplisit.
4. **Pagination Server-Side Terkendali**
   `PostController@index` membatasi parameter `per_page` secara ketat pada nilai `5` atau `10` (default `5`), menggunakan eager loading `with('user')` untuk mencegah N+1 query, dan menyediakan index komposit `(created_at, id)` pada tabel `posts`.
5. **Frontend API Client & Reusable Components**
   `src/lib/api-client.ts` memusatkan penyisipan header `Authorization`, parsing error validasi Laravel `422`, serta penanganan token kedaluwarsa `401` secara global melalui `AuthContext`. Form Create dan Edit berbagi komponen `PostForm` agar tidak ada duplikasi kode.

