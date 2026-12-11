"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Difficulty, ModuleCategory } from "@/lib/types";
import { LockIcon } from "./icons";

export interface CatalogModuleItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  interviewer_role: string;
  interviewer_initials: string;
  category: ModuleCategory;
  difficulty: Difficulty;
  duration_minutes: number;
  total_turns: number;
  is_premium: boolean;
  coming_soon?: boolean;
  initial_question: string;
}

const CATEGORY_TABS: Array<{ id: "ALL" | ModuleCategory; label: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "INTERVIEW", label: "Wawancara Kerja" },
  { id: "PROMPTING", label: "Prompting (Fase 2)" },
  { id: "FINANCE", label: "Keuangan (Fase 2)" },
];

const DIFFICULTY_FILTERS: Array<"ALL" | Difficulty> = [
  "ALL",
  "Pemula",
  "Menengah",
  "Senior",
];

export function ModuleCatalog({ modules }: { modules: CatalogModuleItem[] }) {
  const [category, setCategory] = useState<"ALL" | ModuleCategory>("ALL");
  const [difficulty, setDifficulty] = useState<"ALL" | Difficulty>("ALL");

  const filtered = useMemo(() => {
    return modules.filter((mod) => {
      if (category !== "ALL" && mod.category !== category) return false;
      if (difficulty !== "ALL" && mod.difficulty !== difficulty) return false;
      return true;
    });
  }, [modules, category, difficulty]);

  const flagship =
    category === "ALL" && difficulty === "ALL"
      ? filtered.find((m) => !m.is_premium && !m.coming_soon) ?? null
      : null;
  const remaining = flagship
    ? filtered.filter((m) => m.id !== flagship.id)
    : filtered;

  return (
    <section id="katalog" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className="font-numeric text-xs font-bold text-ink-muted">
            02 / KATALOG SKENARIO
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-ink leading-tight">
            Pilih skenario sesuai tahap wawancara yang sedang kamu hadapi.
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <div
            role="group"
            aria-label="Filter kategori modul"
            className="flex flex-wrap gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                aria-pressed={category === tab.id}
                className={`min-h-[44px] px-3.5 rounded-[8px] border-[1.5px] text-xs sm:text-sm font-semibold transition-colors ${
                  category === tab.id
                    ? "border-ink bg-ink text-paper"
                    : "border-ink bg-surface text-ink hover:bg-surface-tint"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
            <span className="sr-only">Filter tingkat kesulitan</span>
            <select
              aria-label="Filter tingkat kesulitan"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as "ALL" | Difficulty)}
              className="min-h-[44px] px-3 rounded-[8px] border-[1.5px] border-ink bg-surface text-sm font-semibold text-ink"
            >
              {DIFFICULTY_FILTERS.map((d) => (
                <option key={d} value={d}>
                  {d === "ALL" ? "Semua Level" : `Level: ${d}`}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="studio-panel p-8 text-center space-y-3">
          <p className="font-display text-lg font-bold text-ink">
            Tidak ada skenario untuk kombinasi filter ini.
          </p>
          <p className="text-sm text-ink-muted">
            Ubah kategori atau tingkat kesulitan untuk melihat skenario yang tersedia.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("ALL");
              setDifficulty("ALL");
            }}
            className="studio-btn-secondary text-sm"
          >
            Tampilkan semua skenario
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {flagship && (
            <article className="studio-panel-lifted p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-[4px] border border-[#166534] bg-[#f0fdf4] text-[#166534]">
                    Gratis
                  </span>
                  <span className="px-2.5 py-1 rounded-[4px] border border-ink bg-surface-tint text-ink font-numeric">
                    {flagship.difficulty}
                  </span>
                  <span className="text-ink-muted font-numeric">
                    {flagship.duration_minutes} menit, {flagship.total_turns} giliran
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-ink">
                  {flagship.title}
                </h3>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {flagship.summary}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/play/${flagship.slug}`}
                    className="studio-btn-primary text-sm"
                  >
                    Mulai Skenario Pembuka
                  </Link>
                  <span className="text-xs font-semibold text-ink-muted">
                    Pewawancara: {flagship.interviewer_role}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-[8px] border-[1.5px] border-ink bg-paper space-y-2">
                <p className="font-numeric text-xs font-bold text-ink-muted">
                  CONTOH PERTANYAAN PEMBUKA
                </p>
                <p className="text-sm font-medium text-ink leading-relaxed">
                  &ldquo;{flagship.initial_question}&rdquo;
                </p>
              </div>
            </article>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {remaining.map((mod) => (
              <article
                key={mod.id}
                className="studio-panel p-5 flex flex-col justify-between gap-4 hover:bg-surface-tint/40 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] border-[1.5px] border-ink bg-paper font-numeric text-xs font-bold text-ink">
                        {mod.interviewer_initials}
                      </span>
                      <span className="text-xs font-semibold text-ink-muted">
                        {mod.interviewer_role}
                      </span>
                    </div>

                    {mod.coming_soon ? (
                      <span className="px-2.5 py-0.5 rounded-[4px] border border-[#6e6b63] bg-surface-tint text-xs font-semibold text-ink-muted">
                        Fase 2: Segera hadir
                      </span>
                    ) : mod.is_premium ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[4px] border border-ink bg-ink text-xs font-semibold text-paper">
                        <LockIcon className="w-3.5 h-3.5" />
                        <span>Pro Pass</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-[4px] border border-[#166534] bg-[#f0fdf4] text-xs font-semibold text-[#166534]">
                        Gratis
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-ink leading-snug">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {mod.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#d6d2c7] flex flex-wrap items-center justify-between gap-3">
                  <span className="font-numeric text-xs font-semibold text-ink-muted">
                    {mod.difficulty} / {mod.duration_minutes} mnt / {mod.total_turns} giliran
                  </span>

                  {mod.coming_soon ? (
                    <span className="min-h-[44px] inline-flex items-center text-xs font-semibold text-ink-muted">
                      Dijadwalkan Fase 2
                    </span>
                  ) : mod.is_premium ? (
                    <Link
                      href={`/play/${mod.slug}`}
                      className="studio-btn-secondary text-xs sm:text-sm"
                    >
                      Buka Skenario
                    </Link>
                  ) : (
                    <Link
                      href={`/play/${mod.slug}`}
                      className="studio-btn-primary text-xs sm:text-sm"
                    >
                      Latih Sekarang
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
