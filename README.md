# Kembar Community — Link-in-Bio Hub

Website Link-in-Bio modern dengan layout **single-column list ke bawah**, gaya visual royal midnight-blue dengan pita diagonal bertekstur micro-dot, live Discord stats, dan **Admin Live Editor** yang tersimpan permanen di **Supabase**.

## Fitur

- **Pengunjung Biasa**: Halaman tampil bersih tanpa tombol edit, langsung memuat konfigurasi terbaru dari `/api/config`.
- **Mode Admin (`?admin` atau `Ctrl + Shift + E`)**:
  - Diverifikasi melalui `/api/verify-admin` dengan `ADMIN_PASSCODE` sisi server (token HMAC bertanda waktu).
  - Edit logo langsung (upload file atau URL), edit profil & copyright, buat card baru, atur urutan, dan ubah warna card (preset atau custom color picker).
  - Setiap perubahan otomatis disimpan permanen ke tabel `public.site_configs` di Supabase sehingga langsung terlihat oleh semua pengunjung di perangkat mana pun.

## Cara Setup Supabase & Deploy ke Vercel

1. **Buat tabel di Supabase**:
   - Buka project Supabase Anda -> **SQL Editor** -> jalankan isi file [`supabase/schema.sql`](supabase/schema.sql).
2. **Push repo ke GitHub**:
   - `.gitignore` sudah mengecualikan `node_modules`, `dist`, `.env`, dan `*.zip`.
3. **Deploy ke Vercel**:
   - Import repository di **Vercel** (Framework Preset: **Vite**).
   - Masuk ke **Settings -> Environment Variables**, tambahkan 3 variabel berikut:
     - `ADMIN_PASSCODE` = kode rahasia admin Anda
     - `SUPABASE_URL` = Project URL dari Supabase (`Project Settings -> API`)
     - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` key dari Supabase (`Project Settings -> API`)
   - **Redeploy** project agar environment variables aktif.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```
