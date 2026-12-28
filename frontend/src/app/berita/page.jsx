import { ChevronLeft, ChevronRight, Newspaper } from "lucide-react";
import Link from "next/link";
import BeritaSearchForm from "@/components/BeritaSearchForm";
import { EmptyState, ErrorBanner } from "@/components/StatusViews";
import { getBeritaList, resolveMediaUrl } from "@/lib/api";
import { formatTanggalIndonesia } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Berita & Informasi",
  description:
    "Kumpulan berita kegiatan, pengumuman, dan dokumentasi program Pimpinan Ranting Muhammadiyah (PRM) Sribit.",
};

const PAGE_SIZE = 6;

function buildBeritaUrl(page, q) {
  const qs = new URLSearchParams();
  if (page > 1) qs.set("page", String(page));
  if (q) qs.set("q", q);
  const str = qs.toString();
  return str ? `/berita?${str}` : "/berita";
}

export default async function BeritaPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const q = (params.q || "").trim();

  const res = await getBeritaList({ page, search: q });
  const data = res.data;
  const items = data?.results || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            Kabar Ranting
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
            Berita PRM Sribit
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Berita kegiatan, prestasi, kolaborasi sosial, dan informasi terkini dari PRM Sribit.
          </p>
        </div>

        <BeritaSearchForm initialQuery={q} />
      </div>

      {q && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm">
          <p className="text-ink-muted">
            Menampilkan <strong className="text-ink">{totalCount}</strong> hasil pencarian untuk{" "}
            <strong className="text-primary">&ldquo;{q}&rdquo;</strong>
          </p>
          <Link href="/berita" className="font-semibold text-primary hover:underline">
            Reset pencarian
          </Link>
        </div>
      )}

      {res.error && (
        <div className="mt-8">
          <ErrorBanner message={res.error} />
        </div>
      )}

      {items.length > 0 ? (
        <>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const imgUrl = resolveMediaUrl(item.gambar_sampul);
              return (
                <Link
                  key={item.id}
                  href={`/berita/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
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
                    <h2 className="mt-2 font-serif text-lg font-bold leading-snug text-ink group-hover:text-primary">
                      {item.judul}
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
                      {item.ringkasan}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Navigasi halaman */}
          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman berita"
              className="mt-12 flex flex-wrap items-center justify-center gap-2"
            >
              {page > 1 ? (
                <Link
                  href={buildBeritaUrl(page - 1, q)}
                  className="inline-flex items-center gap-1 rounded-xl border border-border bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-xl border border-border/60 bg-canvas px-4 py-2 text-sm font-medium text-ink-muted/60">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </span>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildBeritaUrl(p, q)}
                  aria-current={p === page ? "page" : undefined}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                    p === page
                      ? "bg-primary text-white shadow-sm"
                      : "border border-border bg-white text-ink hover:bg-canvas"
                  }`}
                >
                  {p}
                </Link>
              ))}

              {page < totalPages ? (
                <Link
                  href={buildBeritaUrl(page + 1, q)}
                  className="inline-flex items-center gap-1 rounded-xl border border-border bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-xl border border-border/60 bg-canvas px-4 py-2 text-sm font-medium text-ink-muted/60">
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="mt-10">
          <EmptyState
            title={q ? "Berita tidak ditemukan" : "Belum ada berita terbit"}
            description={
              q
                ? `Tidak ada berita yang cocok dengan kata kunci "${q}". Coba gunakan kata kunci lain.`
                : "Berita terbaru dari PRM Sribit akan segera dipublikasikan."
            }
          />
        </div>
      )}
    </div>
  );
}
