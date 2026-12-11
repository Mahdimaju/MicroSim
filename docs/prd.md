# Product Requirements Document (PRD)
**Nama Produk (Sementara):** LatihCepat / MicroSim AI  
**Versi:** 1.0 (MVP)  
**Tanggal:** 11 Desember 2026  
**Status:** Draft Perencanaan Fullstack  

---

## 1. Ringkasan Eksekutif (Executive Summary)
**MicroSim AI** adalah aplikasi web *microlearning* adaptif berbasis simulasi interaktif berdurasi **5–10 menit per sesi**. Berbeda dengan platform kursus video pasif (LMS konvensional), produk ini langsung menempatkan pengguna dalam skenario praktik nyata, mengevaluasi respons mereka secara otomatis menggunakan AI berbasis rubrik terukur, dan menyesuaikan tingkat kesulitan tantangan berikutnya secara *real-time*.

Untuk mempercepat waktu rilis (*time-to-market*) sesuai tren *Disposable Applications*, pengembangan **Fase 1 (MVP)** akan difokuskan pada satu *niche* dengan urgensi konversi tertinggi: **Simulasi Wawancara Kerja Berbahasa Indonesia (Berbasis Suara & Teks)**, dengan arsitektur *engine* skenario yang modular agar mudah diperluas ke modul *Latihan Prompting Praktis* dan *Sandbox Keuangan* pada Fase 2.

---

## 2. Latar Belakang & Peluang Pasar
* **Pergeseran ke Aplikasi Ringan (*Disposable Applications*):** Laporan Gartner menyoroti meningkatnya adopsi aplikasi web ringan yang dibangun cepat untuk menyelesaikan satu masalah spesifik secara instan tanpa kurva belajar yang rumit.
* **Tren EdTech 2027:** Pengguna semakin meninggalkan video pembelajaran berdurasi panjang yang pasif dan beralih ke tutor adaptif serta simulasi interaktif yang memberikan umpan balik langsung.
* **Tingginya Minat Praktik Mandiri:** Lonjakan pencarian terkait *vibe coding* (+334%) menunjukkan tingginya antusiasme masyarakat non-teknis untuk belajar keterampilan digital secara langsung (*learning by doing*).

---

## 3. Target Pengguna & Persona

| Persona | Profil Singkat | Masalah Utama (*Pain Points*) | Kebutuhan Utama |
| :--- | :--- | :--- | :--- |
| **Fresh Graduate / Pencari Kerja** *(Fokus MVP)* | Usia 21–27 tahun, sedang melamar kerja di berbagai perusahaan. | Gugup saat wawancara, jawaban bertele-tele (tidak terstruktur), tidak punya teman latihan yang bisa memberi kritik objektif. | Simulasi wawancara realistis berbahasa Indonesia yang bisa diakses kapan saja dengan penilaian instan. |
| **Karyawan Non-Teknis** *(Fase 2)* | Usia 24–38 tahun (Admin, HR, Marketing, Operasional). | Ingin memanfaatkan AI untuk kerja harian, tetapi bingung menyusun *prompt* yang akurat. | Latihan studi kasus kerja nyata berdurasi singkat tanpa teori teknis berlebih. |
| **Pekerja Awal** *(Fase 2)* | Usia 22–30 tahun, baru mulai mengelola gaji mandiri. | Takut salah ambil keputusan investasi/keuangan di dunia nyata. | Ruang simulasi (*sandbox*) aman untuk mencoba skenario alokasi gaji dan risiko pasar. |

---

## 4. Tujuan Produk & Metrik Keberhasilan (KPI)
* **North Star Metric:** Jumlah sesi simulasi yang diselesaikan secara penuh (*Completed Simulation Sessions*) per minggu.
* **Time-to-Value (TTV):** Pengguna dapat memulai dan menyelesaikan giliran simulasi pertama dalam waktu **< 60 detik** sejak membuka halaman utama (tanpa wajib login).
* **Completion Rate:** Minimal **65%** pengguna yang memulai sesi menyelesaikan hingga layar ringkasan skor.
* **Conversion Rate (Free to Paid):** Target **3%–5%** pengguna aktif bulanan membeli paket sekali bayar (*Pass*) atau langganan.
* **Margin Operasional AI:** Biaya API AI per pengguna berbayar dijaga di bawah **20%** dari harga jual paket.

---

## 5. Ruang Lingkup Produk (Scope)

### In-Scope (MVP Fase 1)
1. **Guest Mode Demo:** Pengguna bisa mencoba 1 sesi simulasi pengantar langsung dari *landing page* tanpa registrasi.
2. **Autentikasi Ringan:** Login/Daftar via Google OAuth dan Email (Magic Link / Password) untuk menyimpan riwayat dan membuka paket berbayar.
3. **Ruang Simulasi Interaktif (`/play/[slug]`):**
   * Mendukung input **Suara** (rekam via mikrofon browser) dan **Teks** (sebagai *fallback* atau preferensi pengguna).
   * Tampilan konteks skenario, persona pewawancara, timer ringan, dan tombol *Hint* (petunjuk struktur jawaban, misal metode STAR).
4. **Mesin Evaluasi AI Adaptif:**
   * Penilaian otomatis menggunakan *Structured Outputs* (JSON) berdasarkan rubrik tetap (Relevansi, Struktur, Kejelasan, dan *Filler Words* untuk suara).
   * Penyesuaian otomatis tingkat kesulitan pertanyaan berikutnya berdasarkan skor jawaban sebelumnya.
5. **Dashboard Progres (`/dashboard`):** Katalog modul (gratis & terkunci), riwayat sesi, dan grafik perkembangan skor per kompetensi.
6. **Sistem Pembayaran Lokal (`/pricing`):** Integrasi QRIS, E-Wallet, dan Virtual Account untuk pembelian paket *Pass* (sekali bayar).

### Out-of-Scope (Ditunda ke Fase 2+)
* Aplikasi mobile native (iOS/Android) — MVP fokus pada *mobile-responsive web*.
* Video avatar 3D/AI *real-time* (biaya terlalu tinggi dan latensi besar).
* Fitur komunitas/forum diskusi antar pengguna.
* Dashboard B2B untuk tim HR perusahaan atau kampus.

---

## 6. Spesifikasi Fungsional & Alur Pengguna

### 6.1. Alur Utama (Loop 5–10 Menit)
1. **Landing & Kalibrasi (1 Menit):** Pengguna memilih 1 skenario spesifik (contoh: *"Wawancara HRD: Perkenalan & Kelemahan Diri"*) dan tingkat kesulitan (*Pemula / Menengah / Senior*).
2. **Eksekusi Simulasi (3–5 Menit):** Pengguna menjalani 3–5 giliran pertanyaan. Pada setiap giliran, pengguna menjawab via mikrofon (maks. 90 detik) atau teks (maks. 1.000 karakter).
3. **Evaluasi & Umpan Balik Adaptif (1–2 Menit):**
   * Sistem menampilkan skor numerik (0–100) per aspek rubrik.
   * Menampilkan **1 perbaikan paling berdampak** dan **contoh jawaban ideal**.
   * **Logika Adaptif:** Jika skor $\ge 80$, pertanyaan berikutnya naik level (pertanyaan lanjutan/jebakan). Jika skor $< 60$, sistem memberikan soal pengulangan terarah pada aspek yang lemah.
4. **Ringkasan & Konversi (Pasca-sesi):** Menampilkan kartu skor akhir, perbandingan progres, dan tombol CTA untuk menyimpan riwayat (login) atau membuka modul lanjutan (bayar).

### 6.2. Struktur Halaman
* `/` — Landing page, proposisi nilai, dan widget simulasi mini interaktif.
* `/play/[slug]` — Ruang kerja simulasi *distraction-free*.
* `/dashboard` — Daftar modul, status akses, dan analitik skor pengguna.
* `/pricing` — Perbandingan paket gratis vs berbayar dan alur *checkout*.
* `/admin` — (Internal) Manajemen modul skenario, rubrik prompt, dan pemantauan penggunaan kuota AI.

---

## 7. Persyaratan Non-Fungsional (NFR)
* **Performa & Latensi:**
  * Waktu muat halaman awal (*First Contentful Paint*) $< 1.5$ detik.
  * Waktu respons evaluasi AI (teks/suara ke JSON) ditargetkan $< 4$ detik dengan indikator *loading state* yang informatif.
* **Keamanan & Privasi:**
  * File audio pengguna diproses secara *ephemeral* (tidak disimpan permanen di server kecuali pengguna secara eksplisit mengaktifkan fitur arsip audio).
  * Validasi kepemilikan sesi dan status pembayaran dilakukan sepenuhnya di sisi server (*server-side verification*).
* **Kendali Biaya AI (*Cost Guardrails*):**
  * *Rate limiting* ketat pada sesi tamu berdasarkan IP dan *session cookie* (maks. 2 sesi/hari).
  * Pembatasan panjang input (maks. 90 detik audio / 1.000 karakter teks per giliran).
  * Pemisahan konten statis (deskripsi kasus, pertanyaan awal) di database agar tidak membuang token AI untuk generasi ulang.

---

## 8. Arsitektur Teknis & Tech Stack

* **Frontend & Backend Framework:** Next.js (App Router, TypeScript) + Tailwind CSS + Shadcn/UI.
* **Hosting & Deployment:** Vercel (Edge/Serverless Functions).
* **Database & Autentikasi:** Supabase (PostgreSQL + Supabase Auth) dengan Prisma ORM.
* **Mesin AI & Audio:**
  * **LLM Evaluasi:** Gemini 2.5 Flash (atau model kelas ringan/cepat setara) dengan fitur *Structured Outputs* (JSON Schema) untuk menjamin format skor konsisten.
  * **Pemrosesan Suara:** Web Audio API / MediaRecorder di browser $\rightarrow$ dikirim langsung ke model multimodal audio atau Speech-to-Text berlatensi rendah.
* **Payment Gateway:** Midtrans atau Xendit (fokus utama: **QRIS**, GoPay/OVO/Dana, Virtual Account).
* **Analitik & Monitoring:** PostHog (pelacakan *funnel* konversi & *drop-off* simulasi) + Sentry (pelacakan error).

---

## 9. Desain Database (Skema Inti)

1. **`users`**: `id`, `email`, `name`, `role` (`USER`, `ADMIN`), `tier` (`FREE`, `PRO_PASS`, `SUBSCRIBER`), `pass_expires_at`, `daily_quota_used`, `created_at`.
2. **`modules`**: `id`, `slug`, `title`, `category` (`INTERVIEW`, `PROMPTING`, `FINANCE`), `difficulty`, `is_premium` (boolean), `system_prompt`, `rubric_schema` (JSONB), `initial_question`, `created_at`.
3. **`sessions`**: `id`, `user_id` (nullable untuk *guest*), `module_id`, `status` (`IN_PROGRESS`, `COMPLETED`), `current_difficulty`, `total_score`, `started_at`, `completed_at`.
4. **`session_turns`**: `id`, `session_id`, `turn_number`, `question_text`, `user_input_text`, `input_mode` (`VOICE`, `TEXT`), `ai_evaluation` (JSONB: skor per rubrik, kritik utama, saran jawaban), `tokens_used`, `created_at`.
5. **`transactions`**: `id`, `user_id`, `package_type`, `amount_idr`, `payment_method`, `status` (`PENDING`, `PAID`, `EXPIRED`), `external_id`, `paid_at`.

---

## 10. Strategi Monetisasi & Paket Harga

| Paket | Harga | Akses & Batasan | Target Konversi |
| :--- | :--- | :--- | :--- |
| **Gratis (Free Tier)** | Rp0 | 3 modul pengantar, maks. 2 sesi/hari, riwayat 3 sesi terakhir. | Akuisisi & pembuktian nilai (*hook*). |
| **Paket Siap Kerja (30-Day Pass)** | **Rp59.000** *(Sekali Bayar)* | Buka semua modul wawancara (30+ skenario), kuota 15 sesi/hari, analisis mendalam, tanpa perpanjangan otomatis. | **Produk Utama** — friksi rendah, cocok untuk kebutuhan mendesak. |
| **Pro Bulanan (Subscription)** | **Rp39.000 / bulan** | Akses semua kategori (Wawancara + Prompting + Keuangan saat rilis), kuota harian besar, grafik progres jangka panjang. | Retensi pengguna yang ingin belajar lintas topik. |

---

## 11. Roadmap Pengembangan (MVP 4 Minggu)

* **Minggu 1 (Fondasi & Auth):** Setup Next.js, Tailwind, Supabase, Prisma schema, autentikasi Google/Email, dan *landing page*.
* **Minggu 2 (Core Simulation Engine):** Pembangunan halaman `/play/[slug]`, integrasi perekam suara browser, integrasi API LLM dengan *Structured Outputs*, dan logika adaptif antar giliran.
* **Minggu 3 (Dashboard, Konten & Monetisasi):** Pembuatan 10–15 modul skenario wawancara awal, halaman `/dashboard`, integrasi *payment gateway* (QRIS), serta *rate limiting* kuota.
* **Minggu 4 (QA, Optimasi Biaya & Peluncuran):** Pengujian akurasi rubrik AI, optimasi latensi audio, pemasangan PostHog/Sentry, dan *soft launch* ke komunitas pencari kerja.

---

## 12. Risiko & Mitigasi

| Risiko | Dampak | Strategi Mitigasi |
| :--- | :--- | :--- |
| **Pembengkakan biaya API AI** akibat penyalahgunaan akun gratis. | Margin negatif / boncos. | Terapkan *rate limiting* IP + cookie, batas durasi audio 90 detik, dan gunakan model LLM kelas *Flash/Mini*. |
| **Kualitas audio buruk / mikrofon bermasalah** di perangkat pengguna. | Pengguna gagal menyelesaikan sesi (*drop-off*). | Sediakan tombol *switch* instan ke mode **Teks** kapan saja di dalam ruang simulasi. |
| **Penilaian AI terlalu generik** atau tidak konsisten. | Pengguna merasa aplikasi tidak bermanfaat. | Gunakan *JSON Schema Structured Outputs* yang ketat dan lakukan uji coba *prompt* pada minimal 20 sampel jawaban nyata sebelum rilis. |