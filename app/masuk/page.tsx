"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "/dashboard";
  // Guard against open redirects by allowing only internal paths
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/dashboard";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          name: mode === "register" ? name : undefined,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Autentikasi gagal. Periksa kembali isianmu.");
        setSubmitting(false);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setErrorMsg("Gangguan jaringan saat memproses akun. Coba lagi.");
      setSubmitting(false);
    }
  }

  return (
    <div className="studio-panel-lifted max-w-md w-full mx-auto p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <p className="font-numeric text-xs font-bold text-ink-muted">
          AKUN LATIHCEPAT
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
          {mode === "login" ? "Masuk ke akunmu" : "Buat akun baru"}
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          {mode === "login"
            ? "Simpan riwayat simulasi, pantau skor antar sesi, dan aktifkan paket Pass."
            : "Riwayat simulasi tamu dari browser ini akan otomatis terhubung ke akun barumu."}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Pilih masuk atau daftar"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-[8px] border-[1.5px] border-ink bg-paper"
      >
        <button
          role="tab"
          type="button"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setErrorMsg(null);
          }}
          className={`min-h-[44px] rounded-[6px] text-sm font-bold ${
            mode === "login"
              ? "bg-ink text-paper"
              : "text-ink hover:bg-surface-tint"
          }`}
        >
          Masuk
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={mode === "register"}
          onClick={() => {
            setMode("register");
            setErrorMsg(null);
          }}
          className={`min-h-[44px] rounded-[6px] text-sm font-bold ${
            mode === "register"
              ? "bg-ink text-paper"
              : "text-ink hover:bg-surface-tint"
          }`}
        >
          Daftar
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {mode === "register" && (
          <div className="space-y-1.5">
            <label htmlFor="auth-name" className="block text-sm font-bold text-ink">
              Nama lengkap
            </label>
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkapmu"
              aria-invalid={Boolean(errorMsg && name.trim().length < 2)}
              className="studio-input text-sm"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="auth-email" className="block text-sm font-bold text-ink">
            Alamat email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            aria-invalid={Boolean(errorMsg)}
            className="studio-input text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="auth-password"
            className="block text-sm font-bold text-ink"
          >
            Kata sandi
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            aria-invalid={Boolean(errorMsg)}
            className="studio-input text-sm"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-[8px] border-[1.5px] border-[#b91c1c] bg-[#fef2f2] text-sm font-semibold text-[#b91c1c]"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="studio-btn-primary w-full text-sm sm:text-base"
        >
          {submitting
            ? "Memproses..."
            : mode === "login"
            ? "Masuk Sekarang"
            : "Daftar & Simpan Progres"}
        </button>
      </form>

      <div className="pt-4 border-t border-[#d6d2c7] space-y-2 text-xs text-ink-muted leading-relaxed">
        <p>
          Login Google OAuth aktif setelah kredensial Supabase Auth dipasang pada environment produksi. Saat ini autentikasi email lokal sudah aktif penuh.
        </p>
        <p>
          Ingin mencoba tanpa akun dulu?{" "}
          <Link
            href="/play/wawancara-hrd-perkenalan"
            className="font-semibold text-accent underline underline-offset-4"
          >
            Langsung buka simulasi tamu
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export default function MasukPage() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 px-4 py-10 sm:py-16 flex items-center justify-center"
      >
        <Suspense
          fallback={
            <div className="studio-panel max-w-md w-full h-96 bg-surface-tint" />
          }
        >
          <AuthFormInner />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
