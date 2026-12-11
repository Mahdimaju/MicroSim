"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Difficulty, ModuleCategory, ModuleRecord } from "@/lib/types";

interface AdminMetrics {
  total_users: number;
  total_sessions: number;
  completed_sessions: number;
  total_turns: number;
  total_tokens_used: number;
  paid_transactions: number;
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [modules, setModules] = useState<ModuleRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Create module form state
  const [title, setTitle] = useState("");
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("Pemula");
  const [category, setCategory] = useState<ModuleCategory>("INTERVIEW");
  const [isPremium, setIsPremium] = useState(false);
  const [initialQuestion, setInitialQuestion] = useState("");
  const [starHint, setStarHint] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/dashboard"), fetch("/api/modules")])
      .then(async ([dashRes, modRes]) => {
        const dash = await dashRes.json();
        const modData = await modRes.json();
        if (!active) return;
        if (dash.user?.role === "ADMIN") {
          setAuthorized(true);
          setMetrics(dash.admin_metrics);
          setModules(modData.modules ?? []);
        } else {
          setAuthorized(false);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg("Gagal memuat data panel admin.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleTogglePremium(mod: ModuleRecord) {
    setFeedbackMsg(null);
    setErrorMsg(null);
    const res = await fetch("/api/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: mod.id, is_premium: !mod.is_premium }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Gagal memperbarui status modul.");
      return;
    }
    setModules((prev) =>
      prev.map((m) => (m.id === mod.id ? { ...m, is_premium: !m.is_premium } : m))
    );
    setFeedbackMsg(
      `Modul "${mod.title}" diubah menjadi ${!mod.is_premium ? "Pro Pass" : "Gratis"}.`
    );
  }

  async function handleCreateModule(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedbackMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          interviewer_role: role || "HRD Pewawancara",
          difficulty,
          category,
          is_premium: isPremium,
          initial_question: initialQuestion,
          star_hint: starHint,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menambahkan modul baru.");
        return;
      }
      setModules((prev) => [...prev, data.module]);
      setTitle("");
      setRole("");
      setInitialQuestion("");
      setStarHint("");
      setFeedbackMsg(`Modul "${data.module.title}" berhasil ditambahkan ke katalog.`);
    } catch {
      setErrorMsg("Gangguan jaringan saat menyimpan modul.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8"
      >
        <div className="border-b-[1.5px] border-ink pb-5 space-y-1.5">
          <p className="font-numeric text-xs font-bold text-ink-muted">
            INTERNAL / MANAJEMEN MODUL &amp; KUOTA
          </p>
          <h1 className="text-3xl font-extrabold text-ink">Panel Admin LatihCepat</h1>
        </div>

        {loading ? (
          <div role="status" className="studio-panel p-6">
            <p className="text-sm font-semibold text-ink">
              Memeriksa hak akses admin...
            </p>
          </div>
        ) : !authorized ? (
          <section className="studio-panel-lifted max-w-xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold text-ink">
              Akses khusus akun Admin
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Halaman ini dipakai untuk mengelola skenario wawancara, rubrik prompt, dan memantau penggunaan token AI. Silakan masuk menggunakan akun admin terlebih dahulu.
            </p>
            <div className="p-3.5 rounded-[8px] border border-ink bg-paper text-xs text-ink space-y-1">
              <p className="font-bold">Akun Admin Lokal (Mode Pengembangan):</p>
              <p className="font-numeric">
                Email: admin@latihcepat.id / Sandi: admin123
              </p>
            </div>
            <Link href="/masuk?next=/admin" className="studio-btn-primary text-sm">
              Masuk sebagai Admin
            </Link>
          </section>
        ) : (
          <>
            {metrics && (
              <section
                aria-label="Ringkasan penggunaan nyata"
                className="grid grid-cols-2 lg:grid-cols-6 gap-3"
              >
                {[
                  { label: "Pengguna", value: metrics.total_users },
                  { label: "Total Sesi", value: metrics.total_sessions },
                  { label: "Sesi Selesai", value: metrics.completed_sessions },
                  { label: "Total Giliran", value: metrics.total_turns },
                  { label: "Token AI", value: metrics.total_tokens_used },
                  { label: "Transaksi Lunas", value: metrics.paid_transactions },
                ].map((m) => (
                  <div key={m.label} className="studio-panel p-4">
                    <p className="text-xs font-semibold text-ink-muted">
                      {m.label}
                    </p>
                    <p className="font-numeric text-2xl font-extrabold text-ink mt-1">
                      {m.value}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {feedbackMsg && (
              <div
                role="status"
                className="p-3.5 rounded-[8px] border-[1.5px] border-[#166534] bg-[#f0fdf4] text-sm font-semibold text-[#166534]"
              >
                {feedbackMsg}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-[8px] border-[1.5px] border-[#b91c1c] bg-[#fef2f2] text-sm font-semibold text-[#b91c1c]"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Module list */}
              <section className="lg:col-span-7 studio-panel p-5 space-y-4">
                <h2 className="text-lg font-bold text-ink">
                  Daftar Modul Skenario ({modules.length})
                </h2>
                <div className="divide-y-[1.5px] divide-[#d6d2c7]">
                  {modules.map((mod) => (
                    <div
                      key={mod.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-sm font-bold text-ink">{mod.title}</p>
                        <p className="font-numeric text-xs text-ink-muted">
                          /{mod.slug} / {mod.category} / {mod.difficulty}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!mod.coming_soon && (
                          <button
                            type="button"
                            onClick={() => handleTogglePremium(mod)}
                            className="studio-btn-secondary text-xs"
                          >
                            {mod.is_premium ? "Ubah ke Gratis" : "Ubah ke Pro"}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Create new module */}
              <section className="lg:col-span-5 studio-panel-lifted p-5 space-y-4">
                <h2 className="text-lg font-bold text-ink">
                  Tambah Skenario Baru
                </h2>
                <form onSubmit={handleCreateModule} className="space-y-3.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="mod-title"
                      className="block text-xs font-bold text-ink"
                    >
                      Judul skenario
                    </label>
                    <input
                      id="mod-title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Wawancara Magang Data Analyst"
                      className="studio-input text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="mod-role"
                        className="block text-xs font-bold text-ink"
                      >
                        Peran pewawancara
                      </label>
                      <input
                        id="mod-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="Lead Data Analyst"
                        className="studio-input text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="mod-diff"
                        className="block text-xs font-bold text-ink"
                      >
                        Tingkat kesulitan
                      </label>
                      <select
                        id="mod-diff"
                        value={difficulty}
                        onChange={(e) =>
                          setDifficulty(e.target.value as Difficulty)
                        }
                        className="studio-input text-sm"
                      >
                        <option value="Pemula">Pemula</option>
                        <option value="Menengah">Menengah</option>
                        <option value="Senior">Senior</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 items-center">
                    <div className="space-y-1">
                      <label
                        htmlFor="mod-cat"
                        className="block text-xs font-bold text-ink"
                      >
                        Kategori
                      </label>
                      <select
                        id="mod-cat"
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as ModuleCategory)
                        }
                        className="studio-input text-sm"
                      >
                        <option value="INTERVIEW">Wawancara</option>
                        <option value="PROMPTING">Prompting</option>
                        <option value="FINANCE">Keuangan</option>
                      </select>
                    </div>

                    <label className="inline-flex items-center gap-2 pt-4 text-sm font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={isPremium}
                        onChange={(e) => setIsPremium(e.target.checked)}
                      />
                      <span>Khusus Pro Pass</span>
                    </label>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="mod-q"
                      className="block text-xs font-bold text-ink"
                    >
                      Pertanyaan pembuka
                    </label>
                    <textarea
                      id="mod-q"
                      required
                      rows={3}
                      value={initialQuestion}
                      onChange={(e) => setInitialQuestion(e.target.value)}
                      placeholder="Tulis pertanyaan pembuka pewawancara dalam Bahasa Indonesia..."
                      className="studio-input text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="mod-hint"
                      className="block text-xs font-bold text-ink"
                    >
                      Panduan hint STAR (opsional)
                    </label>
                    <textarea
                      id="mod-hint"
                      rows={2}
                      value={starHint}
                      onChange={(e) => setStarHint(e.target.value)}
                      placeholder="Arahkan struktur Situasi, Tugas, Aksi, dan Hasil..."
                      className="studio-input text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="studio-btn-primary w-full text-sm"
                  >
                    {saving ? "Menyimpan..." : "Simpan Skenario ke Katalog"}
                  </button>
                </form>
              </section>
            </div>
          </>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
