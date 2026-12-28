import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Halaman Tidak Ditemukan (404)",
  description: "Halaman yang Anda tuju tidak tersedia di Website PRM Sribit.",
};

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-accent">
        Galat 404
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-4 text-base text-ink-muted">
        Maaf, halaman, berita, atau layanan yang Anda cari tidak tersedia atau mungkin telah
        dipindahkan.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
        <Link
          href="/berita"
          className="inline-flex items-center rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
        >
          Lihat Daftar Berita
        </Link>
      </div>
    </section>
  );
}
