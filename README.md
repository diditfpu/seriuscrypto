# React + TypeScript + Vite

## Backend Supabase

Backend berita menggunakan Supabase:

1. Buat project Supabase dan jalankan [`supabase/schema.sql`](./supabase/schema.sql) melalui SQL Editor.
   Jika schema sudah pernah dijalankan sebelumnya, jalankan [`supabase/analytics.sql`](./supabase/analytics.sql) untuk menambahkan penghitung pembaca.
2. Buat user admin/editor melalui Authentication > Users.
3. Tambahkan profile user pertama melalui SQL Editor dengan `role = 'admin'`:

```sql
insert into public.profiles (id, display_name, role)
values ('UUID_USER_DARI_AUTH', 'Admin SeriusCryptoID', 'admin');
```

4. Salin `.env.example` menjadi `.env.local`, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.

Client hanya memakai anon key yang aman untuk frontend. Keamanan akses admin ditegakkan oleh Row Level Security; service-role key tidak boleh dimasukkan ke environment `VITE_*` atau kode browser.

### Popup homepage

Pengaturan popup pengunjung tersimpan pada tabel `popup_settings`. Admin dapat mengatur status aktif, headline, gambar, dan link tujuan dari halaman `/admin`. Popup tampil satu kali per sesi browser dan hanya dibaca publik saat `is_active = true`.

### Statistik pembaca

Setiap artikel memiliki `views_count`. Angka bertambah saat pengunjung membuka detail berita dan tampil di homepage, halaman `/news`, serta daftar artikel admin. Untuk database lama, jalankan `supabase/analytics.sql` satu kali di SQL Editor.

### Market API

Harga crypto dipanggil melalui `/api/market`, bukan langsung dari browser. Tambahkan `COINGECKO_API_KEY` di Vercel sebagai **Secret** tanpa prefix `VITE_`, untuk Production, Preview, dan Development. Setelah menyimpan variable, lakukan redeploy.

### Google Indexing API

Saat artikel dipublikasikan atau diperbarui dari dashboard admin, aplikasi mengirim permintaan indexing ke Google melalui `/api/indexing`. Tambahkan environment variables server-side berikut di Vercel:

- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: nilai `client_email` dari kredensial service account.
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: nilai `private_key` dari kredensial service account. Jika ditempel sebagai satu baris, pertahankan escape `\n`.

Aktifkan Google Indexing API pada project Google Cloud, berikan akses service account ke properti Search Console, dan jangan menyimpan file `credentials.json` atau private key ke repository. Endpoint ini hanya dapat dipanggil oleh sesi admin yang sudah login.

### SEO artikel

Artikel memiliki URL permanen `/news/{slug}`, metadata SEO dari field `seo_title` dan `seo_description`, Open Graph, schema `NewsArticle`, serta sitemap dinamis di `/sitemap.xml`. Untuk sitemap Vercel, tambahkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` sebagai environment variables server-side (tanpa prefix `VITE_`).

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
