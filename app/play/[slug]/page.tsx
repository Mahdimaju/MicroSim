import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SimulationRoom } from "@/components/simulation-room";
import { SEED_MODULES } from "@/lib/modules-seed";
import { getModuleBySlug } from "@/lib/store";

export function generateStaticParams() {
  return SEED_MODULES.map((m) => ({ slug: m.slug }));
}

export const metadata: Metadata = {
  title: "Ruang Simulasi Wawancara",
  description:
    "Ruang latihan wawancara kerja adaptif bebas distraksi dengan dukungan suara dan teks.",
};

async function SimulationLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getModuleBySlug(slug);

  if (!mod) {
    return (
      <main
        id="main-content"
        className="min-h-dvh flex items-center justify-center p-4 bg-paper"
      >
        <div className="studio-panel-lifted max-w-md w-full p-6 space-y-4">
          <p className="font-numeric text-xs font-bold text-ink-muted">404</p>
          <h1 className="text-2xl font-bold text-ink">
            Skenario simulasi tidak ditemukan
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Tautan skenario yang kamu buka tidak terdaftar di katalog saat ini.
          </p>
          <Link href="/#katalog" className="studio-btn-primary text-sm">
            Pilih Skenario di Katalog
          </Link>
        </div>
      </main>
    );
  }

  return (
    <SimulationRoom
      module={{
        id: mod.id,
        slug: mod.slug,
        title: mod.title,
        summary: mod.summary,
        interviewer_role: mod.interviewer_role,
        interviewer_initials: mod.interviewer_initials,
        difficulty: mod.difficulty,
        duration_minutes: mod.duration_minutes,
        total_turns: mod.total_turns,
        is_premium: mod.is_premium,
        coming_soon: mod.coming_soon,
        initial_question: mod.initial_question,
        star_hint: mod.rubric_schema.star_hint,
      }}
    />
  );
}

export default function PlaySlugPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh max-w-3xl mx-auto px-4 py-10 space-y-4">
          <div className="h-12 rounded-[8px] bg-surface-tint border border-ink" />
          <div className="h-64 rounded-[10px] bg-surface-tint border border-ink" />
        </main>
      }
    >
      <SimulationLoader params={props.params} />
    </Suspense>
  );
}
