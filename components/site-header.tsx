"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "./icons";

type AuthSummary = {
  user: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
    tier: "FREE" | "PRO_PASS" | "SUBSCRIBER";
  } | null;
};

const NAV_ITEMS = [
  { href: "/#katalog", label: "Katalog" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/pricing", label: "Harga" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [auth, setAuth] = useState<AuthSummary>({ user: null });
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: AuthSummary) => {
        if (active) setAuth(data);
      })
      .catch(() => {
        if (active) setAuth({ user: null });
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuth({ user: null });
    setMenuOpen(false);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-paper/95 border-b-[1.5px] border-ink">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 min-h-[44px] pr-2 text-ink no-underline group"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] bg-ink text-paper font-numeric text-xs font-bold tracking-tight">
            LC
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            LatihCepat
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href !== "/#katalog" && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`min-h-[44px] px-3.5 inline-flex items-center rounded-[6px] text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-ink text-paper"
                    : "text-ink hover:bg-surface-tint"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {auth.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
              className={`min-h-[44px] px-3.5 inline-flex items-center rounded-[6px] text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-ink text-paper"
                  : "text-ink hover:bg-surface-tint"
              }`}
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {auth.user ? (
            <>
              <Link
                href="/dashboard"
                className="min-h-[44px] px-3 inline-flex items-center gap-2 rounded-[6px] border-[1.5px] border-ink bg-surface text-sm font-semibold text-ink hover:bg-surface-tint"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] bg-accent text-white font-numeric text-xs font-bold">
                  {auth.user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{auth.user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] px-3.5 rounded-[6px] text-sm font-semibold text-ink-muted hover:text-ink hover:bg-surface-tint"
              >
                Keluar
              </button>
            </>
          ) : (
            <Link href="/masuk" className="studio-btn-secondary text-sm">
              Masuk
            </Link>
          )}
        </div>

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-[8px] border-[1.5px] border-ink bg-surface text-sm font-semibold text-ink"
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
          <span>Menu</span>
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t-[1.5px] border-ink bg-surface px-4 py-4 space-y-2"
        >
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3.5 rounded-[8px] flex items-center text-base font-semibold text-ink hover:bg-surface-tint"
              >
                {item.label}
              </Link>
            ))}
            {auth.user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3.5 rounded-[8px] flex items-center text-base font-semibold text-ink hover:bg-surface-tint"
              >
                Admin
              </Link>
            )}
          </nav>
          <div className="pt-2 border-t border-[#d6d2c7] flex flex-col gap-2">
            {auth.user ? (
              <>
                <p className="px-3.5 text-sm text-ink-muted">
                  Masuk sebagai <strong className="text-ink">{auth.user.email}</strong>
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="studio-btn-secondary w-full text-sm"
                >
                  Keluar akun
                </button>
              </>
            ) : (
              <Link
                href="/masuk"
                onClick={() => setMenuOpen(false)}
                className="studio-btn-primary w-full text-sm"
              >
                Masuk atau Daftar
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
