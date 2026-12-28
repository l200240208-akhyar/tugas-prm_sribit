import {
  ArrowRight,
  Award,
  CalendarDays,
  ChevronRight,
  Layers,
  MapPin,
  Newspaper,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorBanner } from "@/components/StatusViews";
import {
  getAgendaList,
  getBeritaList,
  getLayananList,
  getProfil,
  resolveMediaUrl,
} from "@/lib/api";
import { formatTanggalIndonesia, formatWaktuLengkap } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Beranda — Pimpinan Ranting Muhammadiyah Sribit",
  description:
    "Portal informasi dakwah, layanan umat, berita kegiatan, dan agenda Pimpinan Ranting Muhammadiyah (PRM) Sribit, Delanggu, Klaten.",
};

export default async function HomePage() {
  const [profilRes, layananRes, beritaRes, agendaRes] = await Promise.all([
    getProfil(),
    getLayananList(),
    getBeritaList({ page: 1 }),
    getAgendaList("akan-datang"),
  ]);

  const profil = profilRes.data;
  const layanan = (layananRes.data || []).slice(0, 3);
  const berita = (beritaRes.data?.results || []).slice(0, 3);
  const agenda = (agendaRes.data || []).slice(0, 3);
  const heroImage = resolveMediaUrl(profil?.gambar_utama);

  const angkaPenting = profil?.angka_penting || [
    { label: "Penghargaan CRM Award 2026", nilai: "Juara I" },
    { label: "Bidang Kerja Aktif", nilai: "5" },
    { label: "Program & Layanan Utama", nilai: "6" },
  ];

  const apiError =
    profilRes.error || layananRes.error || beritaRes.error || agendaRes.error;

  return (
    <div>
      {/* Hero */}
      <section className="relative z-0 overflow-hidden bg-primary-dark text-white">
        <div className="pattern-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-14 sm:px-6 md:pb-24 md:pt-20 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3.5 py-1 text-xs font-semibold text-accent-light">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profil?.organisasi_induk || "PCM Delanggu (PDM Klaten)"}</span>
            </span>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {profil?.nama || "Pimpinan Ranting Muhammadiyah Sribit"}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              {profil?.tagline ||
                "Menebar dakwah Islam berkemajuan, melayani umat dan masyarakat Desa Sribit dengan amanah."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/layanan"
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-primary-dark shadow-sm transition-colors hover:bg-accent-light"
              >
                <span>Jelajahi Program</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/profil"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <span>Tentang PRM Sribit</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-primary shadow-2xl">
              {heroImage ? (
                <img
                  src={heroImage}
                  alt={profil?.nama || "Ilustrasi PRM Sribit"}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center bg-primary px-6 text-center">
                  <img
                    src="/images/logo-muhammadiyah.svg"
                    alt="Logo Muhammadiyah"
                    className="h-24 w-24 opacity-90"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tiga Angka Penting */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 rounded-2xl border border-border bg-white p-6 shadow-lg sm:grid-cols-3 sm:divide-x sm:divide-border">
          {angkaPenting.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center px-4 text-center sm:items-start sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                {idx === 0 ? (
                  <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                ) : idx === 1 ? (
                  <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
                ) : (
                  <Newspaper className="h-4 w-4 text-accent" aria-hidden="true" />
                )}
                <span>Data Ringkas</span>
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-ink">{item.nilai}</p>
              <p className="mt-1 text-sm text-ink-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Error banner jika API tidak dapat dihubungi */}
      {apiError && (
        <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
          <ErrorBanner message={apiError} />
        </section>
      )}

      {/* 3 Layanan / Program */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Layanan &amp; Program
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Program Unggulan PRM Sribit
            </h2>
          </div>
          <Link
            href="/layanan"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-light"
          >
            <span>Lihat semua program</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {layanan.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {layanan.map((item) => {
              const imgUrl = resolveMediaUrl(item.gambar);
              return (
                <Link
                  key={item.id}
                  href={`/layanan/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-primary/5">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.nama}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-primary/40">
                        <Layers className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-serif text-lg font-bold text-ink group-hover:text-primary">
                      {item.nama}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                      {item.ringkasan}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      <span>Selengkapnya</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="Belum ada layanan"
              description="Data layanan dan program kerja akan tampil di sini setelah dimuat dari API."
            />
          </div>
        )}
      </section>

      {/* 3 Berita Terbaru */}
      <section className="border-y border-border bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Kabar Ranting
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
                Berita Terbaru
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-light"
            >
              <span>Arsip berita</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {berita.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {berita.map((item) => {
                const imgUrl = resolveMediaUrl(item.gambar_sampul);
                return (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-canvas/50 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-white hover:shadow-md"
                  >
                    <div className="aspect-[16/9] overflow-hidden bg-primary/5">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.judul}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/40">
                          <Newspaper className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <time className="text-xs font-semibold text-primary">
                        {formatTanggalIndonesia(item.tanggal_terbit)}
                      </time>
                      <h3 className="mt-2 font-serif text-base font-bold leading-snug text-ink group-hover:text-primary">
                        {item.judul}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                        {item.ringkasan}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="Belum ada berita terbit"
                description="Berita terbaru dari PRM Sribit akan tampil di sini."
              />
            </div>
          )}
        </div>
      </section>

      {/* 3 Agenda Mendatang */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Jadwal Kegiatan
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Agenda Mendatang
            </h2>
          </div>
          <Link
            href="/agenda"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-light"
          >
            <span>Semua agenda</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {agenda.length > 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {agenda.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-border bg-white p-6 shadow-sm"
              >
                <div className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1 text-xs font-bold text-primary-dark">
                  <CalendarDays className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{formatWaktuLengkap(item.waktu_mulai)}</span>
                </div>
                <h3 className="mt-4 font-serif text-lg font-bold leading-snug text-ink">
                  {item.nama_kegiatan}
                </h3>
                <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item.tempat}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {item.keterangan}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="Belum ada agenda mendatang"
              description="Lihat riwayat kegiatan yang telah terlaksana pada halaman Agenda."
            />
          </div>
        )}
      </section>
    </div>
  );
}
