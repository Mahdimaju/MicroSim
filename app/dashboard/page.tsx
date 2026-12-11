"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CompetencyChart,
  type CompetencyScores,
} from "@/components/competency-chart";
import { LockIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Difficulty, ModuleCategory, UserTier } from "@/lib/types";

interface DashboardPayload {
  user: {
    id: string;
    email: string;
    name: string;
    role: "USER" | "ADMIN";
    tier: UserTier;
    pass_expires_at: string | null;
  } | null;
  quota: { used: number; limit: number; remaining: number };
  summary: {
    total_completed_sessions: number;
    average_score: number | null;
    history_truncated: boolean;
  };
  competency: CompetencyScores | null;
  history: Array<{
    id: string;
    module_slug: string;
    module_title: string;
    current_difficulty: Difficulty;
    total_score: number | null;
    turns_count: number;
    last_improvement: string;
    completed_at: string | null;
  }>;
  modules: Array<{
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
    coming_soon: boolean;
    accessible: boolean;
  }>;
}

function tierLabel(tier: UserTier | null, expiresAt: string | null): string {
  if (!tier || tier === "FREE") return "Gratis (Free Tier)";
  if (tier === "PRO_PASS") {
    const exp = expiresAt
      ? new Date(expiresAt).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "30 hari";
    return `30-Day Pass aktif hingga ${exp}`;
  }
  return "Pro Bulanan (Aktif)";
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"modules" | "history">("modules");

  const [reloadTick, setReloadTick] = useState(0);

  const loadDashboard = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat data progres dari server.");
        return (await res.json()) as DashboardPayload;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi gangguan jaringan saat memuat dashboard."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  return (
    <>
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-[1.5px] border-ink pb-6">
          <div className="space-y-1.5">
            <p className="font-numeric text-xs font-bold text-ink-muted">
              DASHBOARD PROGRES
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
              {data?.user ? `Halo, ${data.user.name}` : "Progres Latihanmu"}
            </h1>
            <p className="text-sm text-ink-muted">
              {data?.user
                ? "Riwayat dan rata-rata skor tersimpan pada akunmu."
                : "Kamu sedang memakai mode tamu. Masuk agar riwayat latihan tersimpan di akunmu."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {!data?.user && (
              <Link href="/masuk" className="studio-btn-secondary text-sm">
                Masuk untuk Simpan Riwayat
              </Link>
            )}
            <Link href="/pricing" className="studio-btn-primary text-sm">
              Kelola Paket &amp; Kuota
            </Link>
          </div>
        </div>

        {/* Loading state (R-27) */}
        {loading && (
          <div role="status" aria-live="polite" className="space-y-5">
            <p className="text-sm font-semibold text-ink">
              Memuat ringkasan sesi dan peta kompetensi...
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-[10px] border-[1.5px] border-ink bg-surface-tint"
                />
              ))}
            </div>
            <div className="h-64 rounded-[10px] border-[1.5px] border-ink bg-surface-tint" />
          </div>
        )}

        {/* Error state (R-27) */}
        {!loading && error && (
          <div
            role="alert"
            className="studio-panel p-6 border-[#b91c1c] bg-[#fef2f2] space-y-3"
          >
            <h2 className="text-lg font-bold text-[#b91c1c]">
              Gagal memuat data dashboard
            </h2>
            <p className="text-sm text-[#b91c1c]">{error}</p>
            <button
              type="button"
              onClick={loadDashboard}
              className="studio-btn-secondary text-sm"
            >
              Muat Ulang Data
            </button>
          </div>
        )}

        {!loading && !error && data && (
          <>
            {/* Top summary strip wired strictly to real session & quota values (R-17, R-38) */}
            <section
              aria-label="Ringkasan status latihan"
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="studio-panel p-5 space-y-1">
                <p className="font-numeric text-xs font-bold text-ink-muted">
                  TOTAL SESI SELESAI
                </p>
                <p className="font-numeric text-3xl font-extrabold text-ink">
                  {data.summary.total_completed_sessions}
                </p>
                <p className="text-xs text-ink-muted">
                  Kuota hari ini: {data.quota.used}/{data.quota.limit} sesi terpakai
                </p>
              </div>

              <div className="studio-panel p-5 space-y-1">
                <p className="font-numeric text-xs font-bold text-ink-muted">
                  RATA-RATA SKOR KESELURUHAN
                </p>
                <p className="font-numeric text-3xl font-extrabold text-ink">
                  {data.summary.average_score !== null
                    ? `${data.summary.average_score}/100`
                    : "Belum ada"}
                </p>
                <p className="text-xs text-ink-muted">
                  {data.summary.average_score !== null
                    ? "Dihitung dari seluruh sesi selesai"
                    : "Selesaikan 1 sesi untuk mendapatkan rata-rata"}
                </p>
              </div>

              <div className="studio-panel p-5 space-y-1">
                <p className="font-numeric text-xs font-bold text-ink-muted">
                  STATUS PAKET
                </p>
                <p className="text-lg font-bold text-ink leading-snug pt-1">
                  {tierLabel(
                    data.user?.tier ?? "FREE",
                    data.user?.pass_expires_at ?? null
                  )}
                </p>
                <p className="text-xs text-ink-muted">
                  Sisa kuota hari ini: {data.quota.remaining} sesi
                </p>
              </div>
            </section>

            {/* 4-Aspect Competency Visualization */}
            <CompetencyChart competency={data.competency} />

            {/* ARIA Tabs: Katalog Modul vs Riwayat Sesi */}
            <section className="space-y-4">
              <div
                role="tablist"
                aria-label="Tampilan katalog modul dan riwayat sesi"
                className="flex flex-wrap gap-2 border-b-[1.5px] border-ink pb-3"
              >
                <button
                  role="tab"
                  type="button"
                  id="tab-modules"
                  aria-selected={activeTab === "modules"}
                  aria-controls="panel-modules"
                  onClick={() => setActiveTab("modules")}
                  className={`min-h-[44px] px-4 rounded-[8px] border-[1.5px] text-sm font-bold ${
                    activeTab === "modules"
                      ? "border-ink bg-ink text-paper"
                      : "border-ink bg-surface text-ink hover:bg-surface-tint"
                  }`}
                >
                  Katalog Modul ({data.modules.length})
                </button>
                <button
                  role="tab"
                  type="button"
                  id="tab-history"
                  aria-selected={activeTab === "history"}
                  aria-controls="panel-history"
                  onClick={() => setActiveTab("history")}
                  className={`min-h-[44px] px-4 rounded-[8px] border-[1.5px] text-sm font-bold ${
                    activeTab === "history"
                      ? "border-ink bg-ink text-paper"
                      : "border-ink bg-surface text-ink hover:bg-surface-tint"
                  }`}
                >
                  Riwayat Sesi ({data.history.length})
                </button>
              </div>

              {activeTab === "modules" ? (
                <div
                  role="tabpanel"
                  id="panel-modules"
                  aria-labelledby="tab-modules"
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {data.modules.map((mod) => (
                    <article
                      key={mod.id}
                      className="studio-panel p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="text-ink-muted">
                            {mod.interviewer_role} / {mod.difficulty}
                          </span>
                          {mod.coming_soon ? (
                            <span className="px-2 py-0.5 rounded-[4px] border border-[#6e6b63] bg-surface-tint text-ink-muted">
                              Fase 2: Segera hadir
                            </span>
                          ) : mod.accessible ? (
                            <span className="px-2 py-0.5 rounded-[4px] border border-[#166534] bg-[#f0fdf4] text-[#166534]">
                              Terbuka
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-ink bg-ink text-paper">
                              <LockIcon className="w-3.5 h-3.5" />
                              <span>Terkunci (Pro)</span>
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-ink">
                          {mod.title}
                        </h3>
                        <p className="text-sm text-ink-muted leading-relaxed">
                          {mod.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#d6d2c7] flex items-center justify-between gap-3">
                        <span className="font-numeric text-xs text-ink-muted">
                          {mod.duration_minutes} menit, {mod.total_turns} giliran
                        </span>
                        {mod.coming_soon ? (
                          <span className="text-xs font-semibold text-ink-muted">
                            Dijadwalkan Fase 2
                          </span>
                        ) : mod.accessible ? (
                          <Link
                            href={`/play/${mod.slug}`}
                            className="studio-btn-primary text-xs sm:text-sm"
                          >
                            Mulai Latihan
                          </Link>
                        ) : (
                          <Link
                            href="/pricing"
                            className="studio-btn-secondary text-xs sm:text-sm"
                          >
                            Buka dengan Pass
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div
                  role="tabpanel"
                  id="panel-history"
                  aria-labelledby="tab-history"
                  className="space-y-4"
                >
                  {data.history.length === 0 ? (
                    <div className="studio-panel p-8 text-center space-y-3">
                      <h3 className="text-lg font-bold text-ink">
                        Belum ada riwayat sesi selesai
                      </h3>
                      <p className="text-sm text-ink-muted max-w-md mx-auto">
                        Setelah kamu menuntaskan simulasi wawancara, skor akhir dan perbaikan terpenting dari setiap sesi akan tercatat di sini.
                      </p>
                      <Link
                        href="/play/wawancara-hrd-perkenalan"
                        className="studio-btn-primary text-sm"
                      >
                        Mulai Simulasi HRD Sekarang
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="studio-panel divide-y-[1.5px] divide-[#d6d2c7]">
                        {data.history.map((item) => (
                          <div
                            key={item.id}
                            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs font-numeric text-ink-muted">
                                <span>
                                  {item.completed_at
                                    ? new Date(
                                        item.completed_at
                                      ).toLocaleDateString("id-ID", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                      })
                                    : "Baru saja"}
                                </span>
                                <span>/ Level akhir: {item.current_difficulty}</span>
                                <span>/ {item.turns_count} giliran</span>
                              </div>
                              <h3 className="text-base font-bold text-ink">
                                {item.module_title}
                              </h3>
                              {item.last_improvement && (
                                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                                  Catatan terakhir: {item.last_improvement}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-numeric text-lg font-extrabold px-3 py-1.5 rounded-[6px] border-[1.5px] border-ink bg-paper text-ink">
                                {item.total_score ?? 0}
                              </span>
                              <Link
                                href={`/play/${item.module_slug}`}
                                className="studio-btn-secondary text-xs sm:text-sm"
                              >
                                Latih Ulang
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>

                      {data.summary.history_truncated && (
                        <div className="studio-panel p-4 bg-surface-tint flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-sm text-ink">
                            Paket Gratis menampilkan 3 riwayat terakhir. Aktifkan 30-Day Pass untuk melihat seluruh riwayat latihanmu.
                          </p>
                          <Link
                            href="/pricing"
                            className="studio-btn-primary text-xs sm:text-sm shrink-0"
                          >
                            Lihat Paket Pass
                          </Link>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
