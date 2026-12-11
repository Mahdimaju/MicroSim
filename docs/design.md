# Technical & UI/UX Design Document (`design.md`)

**Produk:** MicroSim AI (LatihCepat) — Web Edukasi Adaptif & Simulasi Interaktif  
**Referensi:** `prd.md` (Versi 1.0 MVP)  
**Target Platform:** Mobile-First Responsive Web (Next.js + Tailwind CSS + Shadcn/UI)

---

## 1. Prinsip Desain & Identitas Visual

Aplikasi ini dirancang dengan pendekatan **Focused Utility**—mengurangi distraksi visual agar pengguna merasa nyaman berbicara di depan mikrofon dan fokus pada umpan balik AI.

### 1.1. Prinsip Utama
1. **Zero-Friction Entry:** Pengunjung harus bisa melihat dan mencoba simulasi mini langsung di *above-the-fold* halaman utama.
2. **Distraction-Free Workspace:** Saat berada di ruang simulasi (`/play/[slug]`), sembunyikan *sidebar* dan navigasi global; sisakan hanya tombol keluar, indikator progres, dan area interaksi.
3. **Clear State Feedback:** Karena melibatkan pemrosesan suara dan AI (latensi 2–4 detik), setiap transisi (*merekam $\rightarrow$ memproses $\rightarrow$ menilai*) wajib memiliki indikator visual yang jelas.
4. **Thumb-Zone Ergonomics:** Pada tampilan mobile, tombol mikrofon utama (*Record/Stop*) dan tombol *Kirim* diletakkan di area bawah layar agar mudah dijangkau ibu jari.

### 1.2. Palet Warna (Tailwind Tokens)
* **Background Utama:** `#F8FAFC` (`slate-50`) — bersih, tidak melelahkan mata.
* **Surface / Card:** `#FFFFFF` (`white`) dengan border halus `#E2E8F0` (`slate-200`).
* **Primary Brand (Aksi Utama):** `#2563EB` (`blue-600`) / Hover `#1D4ED8` (`blue-700`) — memberi kesan profesional dan tepercaya.
* **Recording / Active Voice:** `#EF4444` (`red-500`) dengan animasi *pulse ring*.
* **Semantic Feedback:**
  * Skor Tinggi ($\ge 80$): `#16A34A` (`green-600`) / Latar `#F0FDF4` (`green-50`).
  * Skor Menengah ($60\text{–}79$): `#D97706` (`amber-600`) / Latar `#FFFBEB` (`amber-50`).
  * Perlu Perbaikan ($< 60$): `#DC2626` (`red-600`) / Latar `#FEF2F2` (`red-50`).

### 1.3. Tipografi
* **Font Utama (UI & Bacaan):** `Plus Jakarta Sans` atau `Inter` (mudah dibaca di layar kecil).
* **Font Angka / Skor / Timer:** `JetBrains Mono` atau kelas `tabular-nums` agar angka timer dan skor tidak bergeser saat berubah.

---

## 2. Desain Antarmuka & Tata Letak Halaman

### 2.1. Halaman Utama (`/`)
* **Header Minimalis:** Logo di kiri, tombol `Masuk` dan `Harga` di kanan.
* **Hero Section (Split Layout di Desktop, Stack di Mobile):**
  * **Kiri:** *Headline* singkat (*"Latihan Wawancara Kerja 5 Menit dengan Penilai AI"*), sub-headline, dan tombol CTA `Coba Gratis Sekarang`.
  * **Kanan:** **Interactive Mini-Sim Widget** — 1 pertanyaan wawancara nyata dengan tombol rekam/ketik langsung yang bisa dicoba pengunjung tanpa login.
* **Section Katalog Skenario:** Grid 3 kolom berisi kartu modul populer (label `Gratis` vs `Pro`).

### 2.2. Ruang Simulasi (`/play/[slug]`)
Tata letak satu kolom terpusat (`max-w-3xl mx-auto`) yang terbagi menjadi 4 zona vertikal:

```text
+-------------------------------------------------------+
| [<- Keluar]    Giliran 2 dari 4 (████░░░░)   [Teks/🎙️]|
+-------------------------------------------------------+
|  [Avatar Pewawancara]  HRD Tech Startup (Level: Mid)  |
|  "Ceritakan pengalaman saat kamu menghadapi konflik   |
|   dengan rekan tim dan bagaimana menyelesaikannya."   |
|                                       [💡 Lihat Hint] |
+-------------------------------------------------------+
|  (Area Dinamis: Menampilkan Transkrip / Kartu Skor)   |
|  - Saat menjawab: Waveform audio + Timer (00:45/01:30)|
|  - Setelah dinilai: Skor 3 aspek + 1 Saran Utama      |
+-------------------------------------------------------+
|        [ 🎙️ Tahan / Klik untuk Bicara ]               |
|           atau "Beralih ke mode ketik"                |
+-------------------------------------------------------+
```

### 2.3. State Interaksi Input Suara & Teks
1. **Idle:** Tombol mikrofon biru besar dengan label *"Mulai Menjawab"*.
2. **Recording:** Tombol berubah menjadi merah berdenyut (*pulse*), muncul visualisasi *audio waveform* sederhana dari Web Audio API, dan *countdown timer* (maks. 90 detik).
3. **Processing:** Tombol dinonaktifkan dengan teks status bertahap (*"Mengirim audio..."* $\rightarrow$ *"Menganalisis struktur jawaban..."*).
4. **Fallback Teks:** Jika browser tidak mendukung mikrofon atau izin ditolak, sistem otomatis menampilkan `textarea` (maks. 1.000 karakter) beserta penghitung karakter tanpa memblokir sesi.

### 2.4. Dashboard Progres (`/dashboard`)
* **Top Summary Cards:** Total Sesi Selesai, Rata-rata Skor Keseluruhan, dan Status Paket (*Free* / *30-Day Pass aktif hingga DD/MM/YYYY*).
* **Radar / Bar Chart Kompetensi:** Visualisasi 4 aspek utama (*Relevansi*, *Struktur STAR*, *Kejelasan*, *Minim Filler Words*) menggunakan Recharts.
* **Daftar Modul & Riwayat:** Tab untuk berpindah antara *Katalog Modul* dan *Riwayat Sesi Terakhir*.

---

## 3. Arsitektur Sistem & Alur Data

```text
[Browser Client (Next.js + Web Audio API)]
       |
       | 1. Kirim Audio (WebM/MP4) atau Teks via FormData/JSON
       v
[Next.js API Routes / Server Actions (Vercel)]
       |---> [Rate Limiter (Upstash Redis / DB Check)]
       |---> [Supabase Auth & Prisma ORM (PostgreSQL)]
       |---> [Gemini 2.5 Flash API (Multimodal + Structured Outputs)]
       |---> [Payment Gateway (Midtrans / Xendit) + Webhook]
```

### Alur Pemrosesan Satu Giliran Simulasi (`Turn`)
1. Client merekam audio via `MediaRecorder` (`audio/webm` atau `audio/mp4` untuk Safari) lalu mengirimkannya ke endpoint `/api/sessions/[id]/turn`.
2. Server memvalidasi sesi, memeriksa kuota harian pengguna/IP, dan memastikan durasi audio $\le 90$ detik.
3. Server mengambil konteks skenario (`system_prompt` dan `rubric_schema`) dari database PostgreSQL.
4. Server mengirim audio/teks + konteks ke **Gemini 2.5 Flash** dengan konfigurasi `responseMimeType: "application/json"` dan `responseSchema` ketat.
5. Server menerima hasil evaluasi JSON, menghitung penyesuaian kesulitan (*adaptive logic*), menyimpan hasilnya ke tabel `session_turns` (tanpa menyimpan file audio mentah), lalu mengembalikan JSON ke client.

---

## 4. Desain Mesin Evaluasi AI & Logika Adaptif

### 4.1. Skema JSON Structured Outputs
Setiap respons dari AI penilai wajib mematuhi skema JSON berikut agar UI dapat merender kartu skor secara konsisten:

```json
{
  "transcript": "Transkrip jawaban pengguna jika input berupa suara",
  "scores": {
    "relevance": 82,
    "structure_star": 65,
    "clarity": 78,
    "overall": 75
  },
  "filler_words_detected": ["eee", "kayak", "gitu"],
  "top_improvement": "Satu saran perbaikan paling berdampak dalam 2 kalimat.",
  "ideal_answer_example": "Contoh jawaban ringkas menggunakan metode STAR.",
  "next_difficulty_action": "MAINTAIN",
  "next_question": "Pertanyaan lanjutan yang menyesuaikan jawaban pengguna."
}
```

### 4.2. Aturan Logika Adaptif (*Adaptive State Machine*)
* **Jika `scores.overall >= 80`:** `next_difficulty_action = "LEVEL_UP"`. AI memberikan pertanyaan lanjutan (*follow-up probing*) yang lebih menantang atau menggali detail metrik/dampak.
* **Jika `60 <= scores.overall < 80`:** `next_difficulty_action = "MAINTAIN"`. AI melanjutkan ke pertanyaan berikutnya pada tingkat kesulitan yang sama.
* **Jika `scores.overall < 60`:** `next_difficulty_action = "REINFORCE"`. AI memberikan pertanyaan pengulangan terarah atau memecah pertanyaan menjadi lebih spesifik agar pengguna bisa mempraktikkan saran perbaikan.

---

## 5. Kontrak API Utama (REST Endpoints)

| Method & Endpoint | Autentikasi | Fungsi Utama |
| :--- | :--- | :--- |
| `GET /api/modules` | Publik | Mengambil daftar modul simulasi beserta status gratis/premium. |
| `POST /api/sessions` | Opsional (*Guest* / User) | Memulai sesi baru untuk `module_id` tertentu; memeriksa *rate limit* kuota harian. |
| `POST /api/sessions/[id]/turn` | Opsional (*Guest* / User) | Menerima input audio/teks, menjalankan evaluasi AI, dan mengembalikan skor + pertanyaan berikutnya. |
| `POST /api/sessions/[id]/complete` | Opsional (*Guest* / User) | Menutup sesi, menghitung skor akhir rata-rata, dan memperbarui statistik pengguna. |
| `POST /api/payments/checkout` | Wajib Login | Membuat transaksi baru di Midtrans/Xendit dan mengembalikan URL/QRIS pembayaran. |
| `POST /api/webhooks/payment` | Signature Verified | Menerima notifikasi `PAID` dari payment gateway dan mengaktifkan tier `PRO_PASS` di database. |

---

## 6. Strategi Keamanan, Privasi & Performa

* **Privasi Audio (*Ephemeral Processing*):** Buffer audio hanya hidup di memori serverless function selama proses permintaan ke API AI, lalu langsung dibuang setelah transkrip dan skor tersimpan.
* **Proteksi Webhook Pembayaran:** Endpoint `/api/webhooks/payment` wajib memverifikasi *cryptographic signature* dari Midtrans/Xendit sebelum mengubah status `tier` pengguna.
* **Optimasi Kecepatan:**
  * Gunakan *Next.js Server Components* untuk halaman `/` dan `/pricing` agar *First Contentful Paint* $< 1.5$ detik.
  * Gunakan *Skeleton UI* pada kartu umpan balik AI agar waktu tunggu 2–4 detik terasa lebih singkat.