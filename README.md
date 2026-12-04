# Software Engineer Online Portfolio (Supabase + VS Code + GitHub Pages)

Portofolio Software Engineer modern dengan desain transparan (glassmorphism) paduan warna merah & putih, animasi teknologi interaktif, transisi mode malam radial eclipse, dukungan 7 bahasa (EN, ID, JA, KO, ZH, AR, RU), serta sistem manajemen data mandiri berbasis **Supabase Auth & Postgres**.

---

## 1. Menjalankan Secara Lokal di VS Code

1. Clone atau buka folder project ini di **VS Code**.
2. Buka terminal VS Code dan install dependencies:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
4. Jalankan development server lokal:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser Anda.

---

## 2. Menghubungkan Database & Login Owner via Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, lalu jalankan seluruh isi file `supabase/schema.sql`.
3. Buka **Authentication → Users → Add User** dan buat akun email + password khusus Anda sebagai pemilik portofolio (atau matikan public signup di Auth Settings agar hanya Anda yang bisa login).
4. Buka **Project Settings → API**, salin **Project URL** dan **anon public key**, lalu isi di file `.env`:
   ```env
   VITE_SUPABASE_URL="https://xxxx.supabase.co"
   VITE_SUPABASE_ANON_KEY="eyJhbGciOi..."
   ```
5. Restart `npm run dev`. Sekarang tombol **Owner Sign In** akan login langsung ke Supabase dan semua perubahan profil, pengalaman, proyek, dan keahlian akan tersimpan di database Supabase!

*(Catatan: Sebelum `.env` diisi, aplikasi tetap bisa dicoba secara langsung dalam Mode Preview Lokal.)*

---

## 3. Hosting Gratis di GitHub Pages

1. Push repository ini ke GitHub (`branch: main`).
2. Di repository GitHub Anda, buka **Settings → Secrets and variables → Actions → New repository secret**, lalu tambahkan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Buka **Settings → Pages → Source**, pilih **GitHub Actions**.
4. Setiap kali Anda push ke `main`, workflow `.github/workflows/deploy.yml` akan otomatis membangun dan mempublikasikan portofolio Anda ke GitHub Pages!
