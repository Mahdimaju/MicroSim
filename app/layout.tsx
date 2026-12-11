import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LatihCepat | Simulasi Wawancara Kerja Adaptif 5 Menit",
    template: "%s | LatihCepat",
  },
  description:
    "Ruang simulasi wawancara kerja berbahasa Indonesia berbasis suara dan teks dengan penilaian rubrik STAR otomatis dan pertanyaan adaptif.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-dvh flex flex-col bg-paper text-ink">
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
