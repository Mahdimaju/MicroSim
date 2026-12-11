import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Ketentuan Layanan & Privasi Audio",
  description:
    "Kebijakan pemrosesan audio sementara (ephemeral), kuota penggunaan, dan ketentuan paket LatihCepat.",
};

export default function KetentuanPage() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8"
      >
        <div className="border-b-[1.5px] border-ink pb-5 space-y-2">
          <p className="font-numeric text-xs font-bold text-ink-muted">
            DOKUMEN KEBIJAKAN
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
            Ketentuan Layanan &amp; Privasi Audio
          </h1>
          <p className="text-sm text-ink-muted">
            Berlaku untuk versi MVP 1.0 LatihCepat (MicroSim).
          </p>
        </div>

        <section className="studio-panel p-6 space-y-3">
          <h2 className="text-xl font-bold text-ink">
            1. Pemrosesan Audio Sementara (Ephemeral)
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Rekaman suara yang kamu kirim di ruang simulasi hanya diproses di memori server selama evaluasi berlangsung dan langsung dibuang setelah transkrip serta skor rubrik dihasilkan. Kami tidak menyimpan file audio mentah secara permanen.
          </p>
        </section>

        <section className="studio-panel p-6 space-y-3">
          <h2 className="text-xl font-bold text-ink">
            2. Batas Input &amp; Kuota Harian
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Setiap giliran dibatasi maksimal 90 detik rekaman suara atau 1.000 karakter teks untuk menjaga kecepatan evaluasi dan kendali biaya operasional. Kuota harian berlaku 2 sesi untuk tamu dan paket Gratis, 15 sesi untuk Paket Siap Kerja (30-Day Pass), serta 30 sesi untuk Pro Bulanan.
          </p>
        </section>

        <section className="studio-panel p-6 space-y-3">
          <h2 className="text-xl font-bold text-ink">
            3. Ketentuan Paket &amp; Verifikasi Pembayaran
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Paket Siap Kerja (30-Day Pass) berlaku 30 hari kalender sejak transaksi diverifikasi server melalui webhook bertanda tangan kriptografis, tanpa perpanjangan otomatis. Evaluasi AI bersifat alat bantu latihan mandiri dan tidak menjamin hasil seleksi kerja pada perusahaan tertentu.
          </p>
        </section>

        <div>
          <Link href="/" className="studio-btn-secondary text-sm">
            Kembali ke Halaman Utama
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
