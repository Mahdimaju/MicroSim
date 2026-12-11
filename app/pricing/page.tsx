"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { PackageType, UserTier } from "@/lib/types";

type PaymentMethod = "QRIS" | "EWALLET" | "VIRTUAL_ACCOUNT";

interface CheckoutResponse {
  transaction: {
    id: string;
    external_id: string;
    package_type: PackageType;
    amount_idr: number;
    payment_method: PaymentMethod;
    payment_code: string;
    status: string;
  };
  sandbox_mode: boolean;
  sandbox_webhook: {
    payload: string;
    signature: string;
  } | null;
}

const METHODS: Array<{ id: PaymentMethod; label: string; desc: string }> = [
  { id: "QRIS", label: "QRIS", desc: "Scan lewat aplikasi bank atau e-wallet" },
  {
    id: "EWALLET",
    label: "GoPay / OVO / DANA",
    desc: "Pembayaran dompet digital lokal",
  },
  {
    id: "VIRTUAL_ACCOUNT",
    label: "Virtual Account",
    desc: "Transfer otomatis BCA, Mandiri, BNI, BRI",
  },
];

export default function PricingPage() {
  const [userTier, setUserTier] = useState<UserTier | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [selectedPkg, setSelectedPkg] = useState<PackageType | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [checkoutState, setCheckoutState] = useState<
    "select" | "creating" | "invoice" | "confirming" | "paid"
  >("select");
  const [invoice, setInvoice] = useState<CheckoutResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (data.user) {
          setIsLoggedIn(true);
          setUserTier(data.user.tier);
        } else {
          setIsLoggedIn(false);
          setUserTier(null);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!selectedPkg) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedPkg(null);
        setInvoice(null);
        setCheckoutState("select");
        setErrorMsg(null);
        lastTriggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPkg]);

  function openCheckout(pkg: PackageType, triggerEl: HTMLButtonElement | null) {
    lastTriggerRef.current = triggerEl;
    setSelectedPkg(pkg);
    setCheckoutState("select");
    setInvoice(null);
    setErrorMsg(null);
  }

  function closeCheckout() {
    setSelectedPkg(null);
    setInvoice(null);
    setCheckoutState("select");
    setErrorMsg(null);
    lastTriggerRef.current?.focus();
  }

  async function handleCreateTransaction() {
    if (!selectedPkg) return;
    setErrorMsg(null);
    setCheckoutState("creating");
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          package_type: selectedPkg,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal membuat transaksi pembayaran.");
        setCheckoutState("select");
        return;
      }
      setInvoice(data);
      setCheckoutState("invoice");
    } catch {
      setErrorMsg("Gangguan jaringan saat membuat invoice. Coba lagi.");
      setCheckoutState("select");
    }
  }

  async function handleConfirmSandbox() {
    if (!invoice?.sandbox_webhook) return;
    setErrorMsg(null);
    setCheckoutState("confirming");
    try {
      const res = await fetch("/api/webhooks/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-signature": invoice.sandbox_webhook.signature,
        },
        body: invoice.sandbox_webhook.payload,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Verifikasi webhook gagal.");
        setCheckoutState("invoice");
        return;
      }
      setUserTier(data.tier);
      setCheckoutState("paid");
    } catch {
      setErrorMsg("Gagal menghubungi endpoint verifikasi pembayaran.");
      setCheckoutState("invoice");
    }
  }

  return (
    <>
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10"
      >
        <div className="max-w-2xl space-y-3">
          <p className="font-numeric text-xs font-bold text-ink-muted">
            PAKET &amp; PEMBAYARAN LOKAL
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink leading-[1.08]">
            Bayar sesuai kebutuhan persiapan wawancaramu.
          </h1>
          <p className="text-base text-ink-muted leading-relaxed">
            Mendukung QRIS, GoPay, OVO, DANA, dan Virtual Account. Status paket diverifikasi langsung di server setelah pembayaran tercatat.
          </p>
        </div>

        {/* Featured primary package: 30-Day Pass (asymmetric editorial highlight per PRD Section 10, avoids generic 3-column pricing template R-05) */}
        <section
          aria-label="Paket utama Siap Kerja 30-Day Pass"
          className="studio-panel-lifted p-6 sm:p-9 bg-surface grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-[4px] border border-ink bg-ink text-paper font-numeric text-xs font-bold">
                PAKET UTAMA / SEKALI BAYAR
              </span>
              {userTier === "PRO_PASS" && (
                <span className="px-2.5 py-1 rounded-[4px] border border-[#166534] bg-[#f0fdf4] text-[#166534] text-xs font-bold">
                  Aktif di akunmu
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
              Paket Siap Kerja (30-Day Pass)
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              Dirancang untuk kebutuhan mendesak menjelang panggilan HRD dan user interview. Bayar sekali untuk 30 hari penuh tanpa perpanjangan otomatis.
            </p>
            <ul className="space-y-2.5 text-sm text-ink">
              {[
                "Akses seluruh skenario wawancara kerja (termasuk Negosiasi Gaji, Studi Kasus Produk, dan Teknis Senior)",
                "Kuota latihan hingga 15 sesi per hari dengan evaluasi rubrik STAR dan kata pengisi",
                "Riwayat sesi lengkap tanpa batas pemotongan di Dashboard",
                "Berakhir otomatis setelah 30 hari, tanpa tagihan berulang",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckIcon className="w-4 h-4 text-[#166534] mt-0.5 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 p-6 rounded-[10px] border-[1.5px] border-ink bg-paper space-y-5">
            <div>
              <p className="font-numeric text-xs font-bold text-ink-muted">
                HARGA SEKALI BAYAR
              </p>
              <p className="font-numeric text-4xl font-extrabold text-ink mt-1">
                Rp59.000
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Aktif 30 hari sejak pembayaran terverifikasi
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => openCheckout("PRO_PASS", e.currentTarget)}
              className="studio-btn-primary w-full text-sm sm:text-base"
            >
              Aktifkan 30-Day Pass via QRIS
            </button>
          </div>
        </section>

        {/* Secondary options: Free Tier + Pro Bulanan */}
        <section
          aria-label="Pilihan paket lainnya"
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <article className="studio-panel p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-ink">Gratis (Free Tier)</h2>
                <span className="font-numeric text-2xl font-extrabold text-ink">
                  Rp0
                </span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                Cukup untuk mencoba format simulasi suara dan teks serta mengukur struktur STAR dasarmu.
              </p>
              <ul className="space-y-2 text-sm text-ink">
                <li className="flex items-start gap-2">
                  <CheckIcon className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                  <span>3 skenario wawancara pengantar gratis</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                  <span>Maksimal 2 sesi latihan per hari</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                  <span>Menyimpan 3 riwayat sesi terakhir</span>
                </li>
              </ul>
            </div>

            <Link
              href="/play/wawancara-hrd-perkenalan"
              className="studio-btn-secondary w-full text-sm"
            >
              Mulai Latihan Gratis
            </Link>
          </article>

          <article className="studio-panel p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-ink">
                  Pro Bulanan (Subscription)
                </h2>
                <div className="text-right">
                  <span className="font-numeric text-2xl font-extrabold text-ink">
                    Rp39.000
                  </span>
                  <span className="text-xs text-ink-muted block">/ bulan</span>
                </div>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                Untuk latihan rutin jangka panjang dan akses awal modul Prompting Praktis serta Sandbox Keuangan saat Fase 2 meluncur.
              </p>
              <ul className="space-y-2 text-sm text-ink">
                <li className="flex items-start gap-2">
                  <CheckIcon className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                  <span>Semua skenario wawancara + kategori Fase 2 saat rilis</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                  <span>Kuota harian besar (hingga 30 sesi/hari)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="w-4 h-4 text-ink mt-0.5 shrink-0" />
                  <span>Grafik perkembangan kompetensi dan riwayat penuh</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => openCheckout("SUBSCRIBER", e.currentTarget)}
              className="studio-btn-secondary w-full text-sm"
            >
              {userTier === "SUBSCRIBER"
                ? "Paket Pro Bulanan Aktif"
                : "Pilih Pro Bulanan"}
            </button>
          </article>
        </section>
      </main>

      {/* Checkout Dialog (Escape closable + accessible role="dialog") */}
      {selectedPkg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4"
        >
          <div className="studio-panel-lifted max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 space-y-5 animate-studio-enter">
            <div className="flex items-start justify-between gap-4 border-b-[1.5px] border-ink pb-4">
              <div>
                <p className="font-numeric text-xs font-bold text-ink-muted">
                  CHECKOUT LOKAL
                </p>
                <h2
                  id="checkout-modal-title"
                  className="text-xl font-bold text-ink mt-0.5"
                >
                  {selectedPkg === "PRO_PASS"
                    ? "Paket Siap Kerja (30-Day Pass)"
                    : "Pro Bulanan (Subscription)"}
                </h2>
                <p className="font-numeric text-sm font-bold text-accent mt-1">
                  {selectedPkg === "PRO_PASS"
                    ? "Rp59.000 sekali bayar"
                    : "Rp39.000 / bulan"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeCheckout}
                aria-label="Tutup dialog pembayaran"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] border border-ink bg-paper text-ink hover:bg-surface-tint"
              >
                <CloseIcon />
              </button>
            </div>

            {!isLoggedIn ? (
              <div className="space-y-4">
                <p className="text-sm text-ink leading-relaxed">
                  Untuk memastikan status paket tersimpan ke akunmu, masuk atau daftar terlebih dahulu sebelum membuat kode pembayaran.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/masuk?next=/pricing"
                    className="studio-btn-primary text-sm"
                  >
                    Masuk atau Daftar Akun
                  </Link>
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="studio-btn-secondary text-sm"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : checkoutState === "paid" ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[8px] border-[1.5px] border-[#166534] bg-[#f0fdf4] text-[#166534] space-y-1">
                  <p className="text-sm font-bold">
                    Pembayaran terverifikasi dan paket sudah aktif.
                  </p>
                  <p className="text-xs">
                    Referensi transaksi: {invoice?.transaction.external_id}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link href="/dashboard" className="studio-btn-primary text-sm">
                    Buka Dashboard &amp; Mulai Skenario Pro
                  </Link>
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="studio-btn-secondary text-sm"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : checkoutState === "invoice" || checkoutState === "confirming" ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[8px] border-[1.5px] border-ink bg-paper space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-numeric">
                    <span className="font-bold text-ink">
                      METODE: {invoice?.transaction.payment_method}
                    </span>
                    <span className="text-ink-muted">
                      ID: {invoice?.transaction.external_id}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-ink-muted">
                    Kode pembayaran / payload QRIS:
                  </p>
                  <p className="font-numeric text-xs break-all p-2.5 rounded-[6px] border border-ink bg-surface text-ink">
                    {invoice?.transaction.payment_code}
                  </p>
                </div>

                {invoice?.sandbox_mode && (
                  <div className="p-3.5 rounded-[8px] border border-[#92400e] bg-[#fffbeb] text-xs text-[#92400e] space-y-2">
                    <p className="font-bold">Mode Sandbox Lokal</p>
                    <p className="leading-relaxed">
                      Kunci gateway Midtrans/Xendit belum dipasang di environment ini. Kamu bisa menguji alur webhook verifikasi tanda tangan HMAC secara nyata dengan tombol di bawah.
                    </p>
                  </div>
                )}

                {errorMsg && (
                  <p role="alert" className="text-sm font-semibold text-[#b91c1c]">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5">
                  {invoice?.sandbox_webhook && (
                    <button
                      type="button"
                      disabled={checkoutState === "confirming"}
                      onClick={handleConfirmSandbox}
                      className="studio-btn-primary flex-1 text-sm"
                    >
                      {checkoutState === "confirming"
                        ? "Memverifikasi Webhook..."
                        : "Simulasikan Pembayaran Lunas (Sandbox)"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="studio-btn-secondary text-sm"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <fieldset className="space-y-2">
                  <legend className="text-sm font-bold text-ink">
                    Pilih metode pembayaran
                  </legend>
                  {METHODS.map((m) => (
                    <label
                      key={m.id}
                      className={`flex items-start gap-3 p-3.5 rounded-[8px] border-[1.5px] transition-colors ${
                        paymentMethod === m.id
                          ? "border-ink bg-surface-tint"
                          : "border-[#6e6b63] bg-surface hover:bg-paper"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={() => setPaymentMethod(m.id)}
                        className="mt-1"
                      />
                      <span>
                        <span className="block text-sm font-bold text-ink">
                          {m.label}
                        </span>
                        <span className="block text-xs text-ink-muted">
                          {m.desc}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>

                {errorMsg && (
                  <p role="alert" className="text-sm font-semibold text-[#b91c1c]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="button"
                  disabled={checkoutState === "creating"}
                  onClick={handleCreateTransaction}
                  className="studio-btn-primary w-full text-sm sm:text-base"
                >
                  {checkoutState === "creating"
                    ? "Membuat Kode Pembayaran..."
                    : "Buat Kode Pembayaran"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <SiteFooter />
    </>
  );
}
