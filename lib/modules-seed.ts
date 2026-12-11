import type { ModuleRecord } from "./types";

const SEED_TIME = "2026-12-11T00:00:00.000Z";

export const SEED_MODULES: ModuleRecord[] = [
  {
    id: "mod-hrd-perkenalan",
    slug: "wawancara-hrd-perkenalan",
    title: "Wawancara HRD: Perkenalan & Kelemahan Diri",
    summary:
      "Latih cara memperkenalkan latar belakang secara ringkas dan menjawab pertanyaan kelemahan tanpa terdengar klise.",
    interviewer_role: "HRD Tech Startup",
    interviewer_initials: "HR",
    category: "INTERVIEW",
    difficulty: "Pemula",
    duration_minutes: 6,
    total_turns: 4,
    is_premium: false,
    system_prompt:
      "Kamu adalah HRD Tech Startup di Indonesia yang menilai kesiapan kandidat fresh graduate berdasarkan relevansi, struktur STAR, kejelasan, dan minim kata pengisi.",
    initial_question:
      "Halo, terima kasih sudah meluangkan waktu. Bisa ceritakan secara singkat tentang diri kamu, pengalaman paling relevan, dan satu kelemahan yang sedang kamu perbaiki?",
    rubric_schema: {
      keywords: [
        "pengalaman",
        "proyek",
        "kelemahan",
        "perbaiki",
        "hasil",
        "peran",
        "tim",
        "target",
        "belajar",
        "posisi",
      ],
      star_hint:
        "Bagi jawaban dalam 3 bagian: ringkasan profil relevan (30 detik), 1 contoh aksi nyata dari proyek/magang, lalu kelemahan spesifik beserta langkah perbaikan yang sudah kamu jalankan.",
      ideal_example:
        "Saya lulusan Sistem Informasi yang 6 bulan terakhir magang sebagai analis operasional. Di sana saya membantu merapikan laporan mingguan dari 4 cabang hingga waktu rekap turun dari 5 jam menjadi 90 menit. Kelemahan saya sebelumnya adalah terlalu detail saat presentasi; sekarang saya memakai ringkasan 3 poin di awal slide agar rekan tim cepat menangkap intinya.",
      followups: {
        LEVEL_UP: [
          "Menarik. Dari perbaikan yang kamu lakukan terhadap kelemahan itu, bukti terukur apa yang membuat atasan atau rekan tim melihat perubahannya?",
          "Jika dalam 30 hari pertama di sini kamu menghadapi target yang berubah mendadak, bagaimana kebiasaan kerjamu membantu menyesuaikan prioritas?",
          "Sebutkan satu keputusan sulit yang pernah kamu ambil di proyek sebelumnya dan dampak langsungnya terhadap hasil akhir.",
        ],
        MAINTAIN: [
          "Bisa ceritakan satu proyek atau tugas kampus yang paling mencerminkan cara kerjamu sehari-hari?",
          "Saat menerima masukan kritis dari senior atau dosen pembimbing, bagaimana langkah konkret yang biasanya kamu ambil?",
          "Apa alasan utama kamu memilih jalur karier ini dibandingkan bidang lain yang sesuai jurusanmu?",
        ],
        REINFORCE: [
          "Coba fokus pada satu kelemahan nyata saja: ceritakan kapan kelemahan itu pernah terjadi dan satu langkah konkret yang sudah kamu lakukan untuk mengatasinya.",
          "Mari kita buat lebih spesifik. Dalam 3 kalimat, sebutkan latar belakangmu, satu tugas yang pernah kamu selesaikan, dan hasil akhirnya.",
          "Ceritakan satu contoh kecil saat kamu berhasil menyelesaikan pekerjaan sebelum tenggat, mulai dari situasi awalnya hingga langkah yang kamu ambil.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-konflik-tim",
    slug: "wawancara-konflik-tim",
    title: "Menghadapi Konflik dengan Rekan Tim",
    summary:
      "Susun cerita penyelesaian perbedaan pendapat di tim dengan alur STAR yang tenang, objektif, dan berfokus solusi.",
    interviewer_role: "People Manager",
    interviewer_initials: "PM",
    category: "INTERVIEW",
    difficulty: "Menengah",
    duration_minutes: 7,
    total_turns: 4,
    is_premium: false,
    system_prompt:
      "Kamu adalah People Manager yang menggali kematangan kolaborasi dan cara kandidat menyelesaikan konflik tim secara objektif.",
    initial_question:
      "Ceritakan pengalaman saat kamu menghadapi konflik atau perbedaan pendapat yang tajam dengan rekan tim, dan bagaimana kamu menyelesaikannya.",
    rubric_schema: {
      keywords: [
        "konflik",
        "rekan",
        "diskusi",
        "solusi",
        "komunikasi",
        "sepakat",
        "tenggat",
        "data",
        "hasil",
        "tanggung jawab",
      ],
      star_hint:
        "Jelaskan Situasi pemicu konflik secara netral (tanpa menyalahkan), Tugas yang harus diselamatkan, Aksi mediasi atau data yang kamu bawa, dan Hasil kesepakatan akhirnya.",
      ideal_example:
        "Saat proyek aplikasi kampus H-5 peluncuran, rekan desainer ingin menambah alur baru sementara saya melihat waktu pengembangan tidak cukup. Tugas saya memastikan rilis tepat waktu. Saya mengajak diskusi 20 menit dengan daftar estimasi jam kerja tiap fitur, lalu kami sepakat merilis fitur inti dulu dan menjadwalkan ide baru di versi berikutnya. Hasilnya presentasi berjalan lancar tanpa bug kritis.",
      followups: {
        LEVEL_UP: [
          "Kalau saat itu rekan timmu tetap menolak kompromi meski data sudah ditunjukkan, langkah eskalasi seperti apa yang akan kamu tempuh?",
          "Apa perubahan proses kerja yang kamu terapkan setelah konflik itu agar pola yang sama tidak terulang di sprint berikutnya?",
          "Pernahkah kamu sendiri yang keliru dalam sebuah perdebatan tim? Bagaimana kamu mengakui dan memperbaikinya?",
        ],
        MAINTAIN: [
          "Bagaimana kamu memastikan hubungan kerja dengan rekan tersebut tetap profesional setelah perbedaan pendapat itu selesai?",
          "Ketika satu anggota tim terlambat menyerahkan bagiannya dan menghambat pekerjaanmu, apa langkah pertama yang kamu lakukan?",
          "Menurutmu tanda awal apa yang menunjukkan sebuah diskusi mulai berubah menjadi konflik yang tidak produktif?",
        ],
        REINFORCE: [
          "Coba ceritakan ulang dengan urutan jelas: apa masalah awalnya, tindakan spesifik apa yang kamu lakukan, dan apa hasil akhirnya bagi tim?",
          "Fokus pada peranmu sendiri: kalimat atau langkah konkret apa yang kamu pakai untuk menenangkan diskusi saat itu?",
          "Sebutkan satu ukuran sederhana yang membuktikan konflik itu benar-benar terselesaikan.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-motivasi-perusahaan",
    slug: "wawancara-motivasi-perusahaan",
    title: "Kenapa Melamar di Perusahaan Ini?",
    summary:
      "Hubungkan riset produk perusahaan dengan keterampilanmu agar jawaban tidak terdengar seperti template lamaran massal.",
    interviewer_role: "Talent Acquisition",
    interviewer_initials: "TA",
    category: "INTERVIEW",
    difficulty: "Pemula",
    duration_minutes: 5,
    total_turns: 4,
    is_premium: false,
    system_prompt:
      "Kamu adalah Talent Acquisition yang menilai keseriusan riset kandidat dan kecocokan kontribusi kandidat dengan peran yang dilamar.",
    initial_question:
      "Dari sekian banyak lowongan yang tersedia saat ini, kenapa kamu tertarik melamar posisi ini di perusahaan kami, dan kontribusi nyata apa yang bisa kamu bawa?",
    rubric_schema: {
      keywords: [
        "produk",
        "riset",
        "posisi",
        "kontribusi",
        "keterampilan",
        "pengguna",
        "dampak",
        "target",
        "pengalaman",
        "perusahaan",
      ],
      star_hint:
        "Hindari pujian umum seperti 'perusahaan besar'. Sebutkan 1 fitur/masalah produk yang kamu amati, hubungkan dengan 1 pengalamanmu, lalu tutup dengan kontribusi spesifik di 90 hari pertama.",
      ideal_example:
        "Saya mencoba langsung fitur onboarding produk ini minggu lalu dan melihat proses verifikasi usaha kecilnya ringkas, tetapi panduan unggah dokumen masih sering membuat pengguna bingung. Pada magang terakhir saya merancang ulang panduan pelanggan hingga tiket bantuan turun 25%. Saya ingin membawa pengalaman riset pengguna itu untuk membantu tim produk meningkatkan rasio aktivasi di 3 bulan pertama.",
      followups: {
        LEVEL_UP: [
          "Jika kamu diterima besok, metrik apa yang akan kamu pantau di 30 hari pertama untuk menilai apakah kontribusimu berdampak?",
          "Bagian mana dari produk atau layanan kami saat ini yang menurutmu masih punya ruang perbaikan paling besar?",
          "Apa yang akan membuatmu tetap bertahan dan berkembang di peran ini selama dua tahun ke depan?",
        ],
        MAINTAIN: [
          "Bagaimana kamu biasanya mempelajari produk atau industri baru saat baru bergabung di lingkungan kerja?",
          "Dari daftar tanggung jawab posisi ini, bagian mana yang paling kamu kuasai dan bagian mana yang butuh adaptasi?",
          "Ceritakan satu contoh saat kamu berinisiatif memahami kebutuhan pengguna tanpa diminta atasan terlebih dahulu.",
        ],
        REINFORCE: [
          "Coba ganti alasan umum dengan satu hal konkret: fitur atau layanan apa yang kamu perhatikan, dan keterampilan spesifik apa yang kamu punya untuk membantu?",
          "Dalam 3 kalimat, jelaskan satu pencapaianmu di masa lalu yang paling relevan dengan tugas utama posisi ini.",
          "Sebutkan satu hal yang ingin kamu capai di bulan pertama jika bergabung, dan langkah awal untuk mencapainya.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-negosiasi-gaji",
    slug: "negosiasi-gaji-freshgrad",
    title: "Negosiasi Gaji & Ekspektasi Benefit",
    summary:
      "Latih menyampaikan rentang gaji berbasis riset pasar dan nilai kontribusi tanpa canggung atau terburu-buru.",
    interviewer_role: "HR Business Partner",
    interviewer_initials: "HB",
    category: "INTERVIEW",
    difficulty: "Menengah",
    duration_minutes: 7,
    total_turns: 4,
    is_premium: true,
    system_prompt:
      "Kamu adalah HR Business Partner yang melakukan diskusi ekspektasi kompensasi secara profesional dan realistis.",
    initial_question:
      "Sebelum kita lanjut ke tahap penawaran, berapa ekspektasi gaji yang kamu harapkan untuk posisi ini, dan apa dasar pertimbanganmu?",
    rubric_schema: {
      keywords: [
        "rentang",
        "riset",
        "pasar",
        "tanggung jawab",
        "nilai",
        "kontribusi",
        "kompensasi",
        "benefit",
        "fleksibel",
        "pengalaman",
      ],
      star_hint:
        "Sebutkan rentang realistis berdasarkan riset peran & kota, kaitkan dengan cakupan tugas serta pengalamanmu, dan tunjukkan keterbukaan membahas total paket kompensasi.",
      ideal_example:
        "Berdasarkan riset standar industri untuk peran Junior Analyst di Jakarta dan ruang lingkup analisis data lintas tim di posisi ini, rentang ekspektasi saya berada di Rp7,5 juta hingga Rp8,5 juta per bulan. Saya juga terbuka melihat keseluruhan paket kompensasi termasuk tunjangan belajar dan skema evaluasi kinerja setelah masa percobaan.",
      followups: {
        LEVEL_UP: [
          "Anggaran maksimal kami saat ini 12% di bawah batas bawah rentangmu. Bagaimana kamu menanggapi tawaran tersebut?",
          "Kalau kami menawarkan review kenaikan gaji setelah 6 bulan, indikator kinerja apa yang menurutmu adil untuk disepakati?",
          "Antara gaji pokok, bonus kinerja, dan fleksibilitas kerja hybrid, bagaimana kamu mengurutkan prioritasmu?",
        ],
        MAINTAIN: [
          "Selain gaji pokok, komponen benefit apa yang paling penting buatmu agar bisa bekerja optimal?",
          "Jika kamu mendapat penawaran lain di waktu bersamaan, faktor apa yang menjadi penentu keputusanmu?",
          "Bagaimana kamu meriset kisaran kompensasi untuk posisi ini sebelum wawancara hari ini?",
        ],
        REINFORCE: [
          "Coba sebutkan angka rentang yang jelas disertai 2 alasan konkret: riset pasar dan pengalaman relevan yang kamu bawa.",
          "Latih kalimat pembuka yang tenang saat menanyakan total paket kompensasi tanpa terkesan hanya mengejar angka.",
          "Sampaikan ulang ekspektasimu dalam 3 kalimat yang tegas namun tetap kolaboratif.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-user-product",
    slug: "wawancara-user-product",
    title: "Studi Kasus User Interview: Prioritas Fitur",
    summary:
      "Latih menjawab pertanyaan prioritas produk saat sumber daya tim terbatas dan dua divisi meminta fitur bersamaan.",
    interviewer_role: "Product Lead",
    interviewer_initials: "PL",
    category: "INTERVIEW",
    difficulty: "Menengah",
    duration_minutes: 8,
    total_turns: 4,
    is_premium: true,
    system_prompt:
      "Kamu adalah Product Lead yang mengevaluasi ketajaman prioritas berbasis dampak pengguna dan data.",
    initial_question:
      "Tim sales meminta fitur ekspor laporan PDF minggu ini untuk 1 klien besar, sementara tim CS melapor 30% pengguna baru gagal verifikasi akun. Tim engineer hanya cukup untuk satu pekerjaan. Mana yang kamu dahulukan dan kenapa?",
    rubric_schema: {
      keywords: [
        "prioritas",
        "dampak",
        "data",
        "pengguna",
        "verifikasi",
        "retensi",
        "alternatif",
        "komunikasi",
        "tim",
        "metrik",
      ],
      star_hint:
        "Tentukan keputusan tegas di kalimat awal, jelaskan perbandingan dampak bisnis & pengguna, lalu berikan solusi sementara (workaround) untuk permintaan yang ditunda.",
      ideal_example:
        "Saya memprioritaskan perbaikan gagal verifikasi akun karena 30% drop-off menghambat seluruh funnel akuisisi setiap hari. Untuk klien besar dari tim sales, saya cek dulu apakah ekspor CSV manual sementara bisa memenuhi kebutuhan rapat mereka minggu ini, lalu menjadwalkan PDF di sprint berikutnya dengan estimasi pasti.",
      followups: {
        LEVEL_UP: [
          "Klien besar itu bernilai 20% target pendapatan kuartal ini dan mengancam batal kontrak bila tidak ada PDF hari Jumat. Apakah keputusanmu berubah?",
          "Metrik apa yang kamu cek dalam 48 jam setelah perbaikan verifikasi dirilis untuk memastikan akar masalah benar-benar selesai?",
          "Bagaimana cara menyampaikan keputusan penundaan ke kepala tim sales agar tetap menjaga kepercayaan lintas divisi?",
        ],
        MAINTAIN: [
          "Data tambahan apa yang akan kamu minta ke tim CS sebelum menyuruh engineer mulai mengerjakan perbaikan?",
          "Ceritakan pengalaman nyata saat kamu harus menolak atau menunda permintaan penting karena keterbatasan waktu.",
          "Kerangka prioritas apa yang paling sering kamu pakai dan kapan kerangka itu justru kurang cocok?",
        ],
        REINFORCE: [
          "Pilih salah satu opsi secara tegas dulu, lalu berikan dua alasan terukur mengapa opsi itu berdampak lebih besar.",
          "Tambahkan rencana solusi sementara untuk pihak yang permintaannya tidak dikerjakan minggu ini.",
          "Ringkas keputusanmu dalam alur: pilihan utama, alasan berbasis angka, dan langkah komunikasi ke kedua tim.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-tech-insiden",
    slug: "wawancara-tech-system",
    title: "Pertanyaan Teknis & Debugging Insiden Produksi",
    summary:
      "Uji ketenangan menjelaskan langkah triase, isolasi akar masalah, dan pencegahan pasca-insiden sistem produksi.",
    interviewer_role: "Engineering Manager",
    interviewer_initials: "EM",
    category: "INTERVIEW",
    difficulty: "Senior",
    duration_minutes: 8,
    total_turns: 4,
    is_premium: true,
    system_prompt:
      "Kamu adalah Engineering Manager yang menguji sistematisasi debugging, komunikasi insiden, dan postmortem tanpa saling menyalahkan.",
    initial_question:
      "Sepuluh menit setelah rilis malam ini, waktu respons API checkout melonjak dari 200ms menjadi 8 detik dan error 504 mulai muncul. Ceritakan langkah sistematismu dari menit pertama hingga layanan pulih.",
    rubric_schema: {
      keywords: [
        "rollback",
        "log",
        "metrik",
        "database",
        "isolasi",
        "mitigasi",
        "komunikasi",
        "postmortem",
        "monitoring",
        "akar masalah",
      ],
      star_hint:
        "Urutkan dari stabilisasi dampak pengguna (cek metrik & opsi rollback), isolasi penyebab (log, query lambat, dependensi), komunikasi status, hingga tindakan pencegahan pasca-insiden.",
      ideal_example:
        "Di menit pertama saya fokus memulihkan layanan: cek dashboard error rate, bandingkan dengan commit rilis terbaru, dan siapkan rollback bila lonjakan berkorelasi langsung dengan rilis. Sambil memantau rollback, saya inspeksi slow query database dan latency dependensi pembayaran, memberi pembaruan status tiap 15 menit ke tim operasional, lalu menutup dengan postmortem serta uji beban di staging.",
      followups: {
        LEVEL_UP: [
          "Ternyata rilis terbaru membawa migrasi skema database sehingga rollback kode langsung tidak aman. Bagaimana strategi mitigasi cepatmu?",
          "Bagaimana kamu membedakan apakah bottleneck berada di connection pool database atau di thread aplikasi?",
          "Tindakan pencegahan konkret apa yang kamu masukkan ke pipeline CI/CD agar regresi performa tertangkap sebelum produksi?",
        ],
        MAINTAIN: [
          "Informasi apa saja yang wajib ada saat kamu menulis pembaruan insiden ke stakeholder non-teknis?",
          "Ceritakan bug produksi tersulit yang pernah kamu tangani dan pelajaran teknis terbesarnya.",
          "Bagaimana kamu menentukan batas waktu kapan harus terus debugging versus langsung melakukan rollback?",
        ],
        REINFORCE: [
          "Pisahkan langkahmu menjadi dua fase yang jelas: menyelamatkan pengguna dulu, baru menginvestigasi akar penyebab.",
          "Sebutkan minimal dua sinyal observabilitas (misal log error, latensi query, CPU) yang pertama kali kamu periksa.",
          "Tambahkan satu langkah pasca-insiden agar masalah serupa tidak terulang pada rilis berikutnya.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-kegagalan-proyek",
    slug: "wawancara-kegagalan-proyek",
    title: "Menceritakan Kegagalan Proyek Tanpa Defensif",
    summary:
      "Tunjukkan kepemilikan penuh atas kesalahan kerja, perbaikan cepat yang diambil, dan perubahan kebiasaan setelahnya.",
    interviewer_role: "Operations Lead",
    interviewer_initials: "OL",
    category: "INTERVIEW",
    difficulty: "Menengah",
    duration_minutes: 6,
    total_turns: 4,
    is_premium: true,
    system_prompt:
      "Kamu adalah Operations Lead yang menilai akuntabilitas pribadi, kejujuran refleksi, dan bukti perbaikan nyata kandidat.",
    initial_question:
      "Ceritakan satu kegagalan atau kesalahan kerja yang benar-benar berdampak di proyekmu sebelumnya, dan apa yang kamu ubah setelah kejadian itu?",
    rubric_schema: {
      keywords: [
        "kesalahan",
        "tanggung jawab",
        "dampak",
        "perbaikan",
        "checklist",
        "evaluasi",
        "belajar",
        "hasil",
        "komunikasi",
        "pencegahan",
      ],
      star_hint:
        "Pilih kegagalan nyata (bukan pujian terselubung), akui bagian kesalahanmu secara lugas, jelaskan cara meminimalkan dampaknya saat itu, dan sebutkan sistem pencegahan yang kini kamu pakai.",
      ideal_example:
        "Saat mengoordinasi acara webinar kampus untuk 250 peserta, saya lupa menguji tautan formulir daftar ulang yang ternyata masih mengarah ke acara lama sehingga 40 peserta awal kebingungan. Saya langsung memperbaiki tautan dalam 10 menit, mengirim email koreksi personal, dan membuat checklist uji tautan H-2 yang saya pakai di 4 acara berikutnya tanpa satu pun kesalahan serupa.",
      followups: {
        LEVEL_UP: [
          "Bagaimana kamu menyampaikan kesalahan itu ke atasan atau klien saat dampaknya masih berlangsung?",
          "Apakah sistem pencegahan yang kamu buat sempat diadopsi juga oleh anggota tim lain?",
          "Kalau menghadapi situasi berisiko tinggi serupa di peran ini, titik verifikasi mana yang akan kamu pasang pertama kali?",
        ],
        MAINTAIN: [
          "Apa reaksi pertama tim atau atasanmu saat itu, dan bagaimana kamu membangun kembali kepercayaan mereka?",
          "Bagaimana cara kamu membedakan kesalahan yang perlu langsung dieskalasi versus yang cukup dibereskan mandiri?",
          "Ceritakan momen ketika kebiasaan baru dari pelajaran itu menyelamatkanmu di proyek lain.",
        ],
        REINFORCE: [
          "Hindari menyalahkan kondisi luar: sebutkan satu hal spesifik yang menjadi tanggung jawabmu dalam kejadian itu.",
          "Jelaskan tindakan cepat apa yang kamu ambil saat menyadari kesalahan terjadi, lalu apa hasil akhirnya.",
          "Tutup dengan satu kebiasaan atau alat bantu baru yang sekarang rutin kamu gunakan untuk mencegahnya.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-kepemimpinan-senior",
    slug: "wawancara-kepemimpinan-senior",
    title: "Memimpin Tim Lintas Divisi di Bawah Tekanan",
    summary:
      "Uji kemampuan menyelaraskan target, mendelegasikan peran, dan menjaga kualitas eksekusi saat tenggat ketat.",
    interviewer_role: "VP of Operations",
    interviewer_initials: "VP",
    category: "INTERVIEW",
    difficulty: "Senior",
    duration_minutes: 8,
    total_turns: 4,
    is_premium: true,
    system_prompt:
      "Kamu adalah VP of Operations yang menilai kepemimpinan lintas fungsi, kejelasan delegasi, dan ketangguhan eksekusi.",
    initial_question:
      "Ceritakan pengalaman saat kamu harus menyelaraskan beberapa divisi dengan prioritas berbeda untuk mengejar satu tenggat ketat. Bagaimana kamu menjaga eksekusi tetap berjalan?",
    rubric_schema: {
      keywords: [
        "koordinasi",
        "lintas divisi",
        "delegasi",
        "tenggat",
        "risiko",
        "keputusan",
        "target",
        "hasil",
        "komunikasi",
        "metrik",
      ],
      star_hint:
        "Jabarkan skala lintas divisi & taruhannya, ritme koordinasi dan kejelasan PIC yang kamu tetapkan, konflik sumber daya yang kamu selesaikan, serta angka hasil akhirnya.",
      ideal_example:
        "Menjelang kampanye akhir tahun, tim konten, engineering, dan operasional memiliki tenggat bertabrakan dengan waktu efektif 10 hari. Saya memetakan jalur kritis di satu dokumen bersama, menetapkan PIC tunggal tiap ketergantungan, dan menjalankan sinkronisasi 15 menit tiap pagi hanya untuk hambatan. Dua fitur tambahan saya potong sementara atas persetujuan pimpinan, sehingga kampanye meluncur tepat waktu dengan tingkat pemenuhan pesanan 98%.",
      followups: {
        LEVEL_UP: [
          "Saat salah satu kepala divisi menolak pemotongan ruang lingkup karena takut KPI timnya turun, argumen berbasis data apa yang kamu pakai?",
          "Bagaimana kamu menjaga moral tim agar tidak kelelahan saat bekerja di bawah tenggat ketat seperti itu?",
          "Jika proyek serupa diulang dengan waktu dua kali lebih panjang, struktur kerja mana yang akan kamu ubah?",
        ],
        MAINTAIN: [
          "Bagaimana kamu membagi pekerjaan antara hal yang harus kamu tangani sendiri versus yang didelegasikan?",
          "Tanda awal apa yang membuatmu sadar sebuah proyek lintas tim mulai melenceng dari jadwal?",
          "Bagaimana kamu mengukur keberhasilan koordinasi selain sekadar selesai tepat waktu?",
        ],
        REINFORCE: [
          "Sebutkan secara spesifik divisi apa saja yang terlibat dan apa peran kepemimpinanmu di antara mereka.",
          "Jelaskan satu mekanisme kerja nyata yang kamu buat agar semua pihak tetap sejalan hingga akhir.",
          "Tambahkan hasil akhir yang terukur agar dampak kepemimpinanmu terlihat jelas.",
        ],
      },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-prompting-laporan",
    slug: "latihan-prompting-operasional",
    title: "Menyusun Prompt Ringkasan Laporan Bulanan",
    summary:
      "Modul Fase 2: praktik menyusun instruksi AI terstruktur untuk operasional harian tanpa jargon teknis.",
    interviewer_role: "Lead Operations Coach",
    interviewer_initials: "OP",
    category: "PROMPTING",
    difficulty: "Pemula",
    duration_minutes: 6,
    total_turns: 4,
    is_premium: true,
    coming_soon: true,
    system_prompt: "Modul Fase 2 (segera hadir).",
    initial_question: "Modul ini sedang disiapkan untuk rilis Fase 2.",
    rubric_schema: {
      keywords: ["konteks", "format", "batasan", "output"],
      star_hint: "Tersedia pada rilis Fase 2.",
      ideal_example: "Tersedia pada rilis Fase 2.",
      followups: { LEVEL_UP: [], MAINTAIN: [], REINFORCE: [] },
    },
    created_at: SEED_TIME,
  },
  {
    id: "mod-sandbox-keuangan",
    slug: "sandbox-alokasi-gaji",
    title: "Sandbox Alokasi Gaji Pertama & Dana Darurat",
    summary:
      "Modul Fase 2: ruang simulasi aman untuk menguji keputusan pembagian gaji, dana darurat, dan profil risiko.",
    interviewer_role: "Financial Sim Coach",
    interviewer_initials: "FN",
    category: "FINANCE",
    difficulty: "Pemula",
    duration_minutes: 7,
    total_turns: 4,
    is_premium: true,
    coming_soon: true,
    system_prompt: "Modul Fase 2 (segera hadir).",
    initial_question: "Modul ini sedang disiapkan untuk rilis Fase 2.",
    rubric_schema: {
      keywords: ["alokasi", "dana darurat", "risiko", "anggaran"],
      star_hint: "Tersedia pada rilis Fase 2.",
      ideal_example: "Tersedia pada rilis Fase 2.",
      followups: { LEVEL_UP: [], MAINTAIN: [], REINFORCE: [] },
    },
    created_at: SEED_TIME,
  },
];
