"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ reset }) {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-serif text-2xl font-bold text-ink">
        Terjadi Kendala Saat Memuat Halaman
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Sistem sedang kesulitan mengakses data dari server API. Silakan coba muat ulang beberapa
        saat lagi.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>Muat Ulang</span>
      </button>
    </section>
  );
}
