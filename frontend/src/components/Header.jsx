"use client";

import { Menu, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/layanan", label: "Layanan" },
  { href: "/berita", label: "Berita" },
  { href: "/agenda", label: "Agenda" },
  { href: "/kontak", label: "Kontak" },
];

export default function Header({ namaSingkat, organisasiInduk }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setOpen(false)}
        >
          {/* Logo Muhammadiyah tidak diubah */}
          <img
            src="/images/logo-muhammadiyah.svg"
            alt="Logo Muhammadiyah"
            className="h-10 w-10 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-base font-bold tracking-tight text-primary sm:text-lg">
              {namaSingkat}
            </span>
            <span className="block truncate text-[11px] font-medium text-ink-muted">
              {organisasiInduk}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-0.5 md:flex lg:gap-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2 py-2 text-xs font-medium transition-colors lg:px-3 lg:text-sm ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-ink-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/kelola"
            className="ml-1 inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-light lg:ml-2 lg:gap-1.5 lg:px-3.5 lg:text-sm"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Pengurus</span>
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-ink hover:bg-canvas md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {open && (
        <nav
          className="border-t border-border bg-white px-4 pb-4 pt-2 shadow-lg md:hidden"
          aria-label="Navigasi mobile"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-ink-muted hover:bg-canvas hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/kelola"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Dashboard Pengurus</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
