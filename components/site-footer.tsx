import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-[1.5px] border-ink bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-md">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] bg-ink text-paper font-numeric text-[11px] font-bold">
              LC
            </span>
            <span className="font-display text-base font-bold text-ink">
              LatihCepat (MicroSim)
            </span>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed">
            Latihan simulasi wawancara kerja berbahasa Indonesia berdurasi 5 sampai 10 menit. Audio diproses sementara dan tidak disimpan permanen.
          </p>
        </div>

        <nav
          aria-label="Navigasi bawah"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold"
        >
          <Link
            href="/#katalog"
            className="min-h-[44px] inline-flex items-center text-ink hover:text-accent underline-offset-4 hover:underline"
          >
            Katalog Skenario
          </Link>
          <Link
            href="/dashboard"
            className="min-h-[44px] inline-flex items-center text-ink hover:text-accent underline-offset-4 hover:underline"
          >
            Dashboard
          </Link>
          <Link
            href="/pricing"
            className="min-h-[44px] inline-flex items-center text-ink hover:text-accent underline-offset-4 hover:underline"
          >
            Paket Harga
          </Link>
          <Link
            href="/admin"
            className="min-h-[44px] inline-flex items-center text-ink hover:text-accent underline-offset-4 hover:underline"
          >
            Panel Admin
          </Link>
          <Link
            href="/ketentuan"
            className="min-h-[44px] inline-flex items-center text-ink hover:text-accent underline-offset-4 hover:underline"
          >
            Ketentuan &amp; Privasi
          </Link>
        </nav>
      </div>
    </footer>
  );
}
