import Link from "next/link";
import { MiniSimWidget } from "@/components/mini-sim-widget";
import { ModuleCatalog } from "@/components/module-catalog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SEED_MODULES } from "@/lib/modules-seed";

const LOOP_STEPS = [
  {
    num: "01",
    title: "Kalibrasi skenario dan level",
    detail:
      "Pilih kasus wawancara spesifik (HRD, konflik tim, studi kasus produk, atau negosiasi gaji) beserta level Pemula, Menengah, atau Senior.",
  },
  {
    num: "02",
    title: "Jawab via mikrofon atau ketikan",
    detail:
      "Rekam suara maksimal 90 detik dengan visualisasi gelombang audio langsung, atau pindah ke mode teks maksimal 1.000 karakter kapan saja.",
  },
  {
    num: "03",
    title: "Penilaian rubrik STAR dan adaptasi soal",
    detail:
      "Setiap giliran dinilai 0 sampai 100 pada relevansi, struktur STAR, kejelasan, dan kata pengisi. Skor minimal 80 menaikkan tantangan; di bawah 60 melatih ulang aspek terlemah.",
  },
  {
    num: "04",
    title: "Ringkasan skor dan perbaikan langsung",
    detail:
      "Lihat satu saran paling berdampak, bandingkan dengan contoh jawaban ideal, lalu pantau perkembangan tiap kompetensi di Dashboard.",
  },
];

export default function HomePage() {
  const starterModule = SEED_MODULES[0];

  return (
    <>
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Hero: Asymmetric 5:7 Split with Zero-Friction Mini-Sim above the fold */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-12 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-6 lg:pt-3">
              <h1 className="text-[clamp(2rem,4.4vw,3.35rem)] font-extrabold text-ink leading-[1.06]">
                Latihan wawancara kerja 5 menit, langsung dinilai per aspek.
              </h1>

              <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
                Praktik langsung menjawab pertanyaan HRD dan user berbahasa Indonesia lewat suara atau teks. Dapatkan skor struktur STAR, deteksi kata pengisi, dan pertanyaan lanjutan adaptif tanpa daftar dulu.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/play/${starterModule.slug}`}
                  className="studio-btn-primary text-sm sm:text-base"
                >
                  Mulai Simulasi HRD
                </Link>
                <a href="#katalog" className="studio-btn-secondary text-sm sm:text-base">
                  Lihat 8 Skenario
                </a>
              </div>

              <dl className="pt-4 border-t-[1.5px] border-ink grid grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <dt className="font-numeric font-bold text-ink">RUBRIK PENILAIAN</dt>
                  <dd className="text-ink-muted mt-1">
                    Relevansi, Struktur STAR, Kejelasan, Minim Filler Words
                  </dd>
                </div>
                <div>
                  <dt className="font-numeric font-bold text-ink">PRIVASI AUDIO</dt>
                  <dd className="text-ink-muted mt-1">
                    Audio diproses sementara di memori dan tidak disimpan di server
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <MiniSimWidget
                moduleSlug={starterModule.slug}
                interviewerRole={starterModule.interviewer_role}
                interviewerInitials={starterModule.interviewer_initials}
                question={starterModule.initial_question}
                starHint={starterModule.rubric_schema.star_hint}
              />
            </div>
          </div>
        </section>

        {/* Section 2: Ruled Editorial Process Band (4 real phases from PRD 6.1) */}
        <section className="border-y-[1.5px] border-ink bg-surface">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-3">
              <p className="font-numeric text-xs font-bold text-ink-muted">
                01 / CARA KERJA SESI
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink leading-tight">
                Satu putaran latihan selesai dalam 5 sampai 10 menit.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Tidak ada video panjang. Kamu langsung berlatih merespons pertanyaan nyata dan memperbaiki struktur jawaban di giliran berikutnya.
              </p>
            </div>

            <ol className="lg:col-span-8 divide-y-[1.5px] divide-ink border-y-[1.5px] border-ink">
              {LOOP_STEPS.map((step) => (
                <li
                  key={step.num}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                >
                  <span className="sm:col-span-2 font-numeric text-sm font-bold text-accent">
                    {step.num}
                  </span>
                  <div className="sm:col-span-10 space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-ink">
                      {step.title}
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 3: Filterable Scenario Catalog */}
        <ModuleCatalog modules={SEED_MODULES} />

        {/* Section 4: Focused Pass Summary Band */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="studio-panel-lifted p-6 sm:p-10 bg-ink text-paper grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <p className="font-numeric text-xs font-bold text-[#c7d7fe]">
                03 / PAKET SIAP KERJA
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-paper leading-tight">
                Butuh latihan intensif menjelang panggilan wawancara minggu ini?
              </h2>
              <p className="text-sm sm:text-base text-[#dcd9cf] leading-relaxed max-w-2xl">
                Mulai gratis dengan 3 skenario pembuka (2 sesi/hari), atau aktifkan 30-Day Pass Rp59.000 sekali bayar via QRIS untuk membuka seluruh skenario wawancara dengan kuota 15 sesi/hari tanpa perpanjangan otomatis.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                href="/pricing"
                className="min-h-[46px] px-5 py-3 inline-flex items-center justify-center rounded-[8px] border-[1.5px] border-paper bg-accent text-white font-semibold text-sm hover:bg-accent-hover transition-colors"
              >
                Lihat Paket &amp; Harga QRIS
              </Link>
              <Link
                href="/dashboard"
                className="min-h-[46px] px-5 py-3 inline-flex items-center justify-center rounded-[8px] border-[1.5px] border-paper bg-transparent text-paper font-semibold text-sm hover:bg-paper/10 transition-colors"
              >
                Buka Dashboard Progres
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
