import { ArrowLeft, Calendar, Newspaper } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorBanner } from "@/components/StatusViews";
import { getBeritaDetail, getBeritaList, resolveMediaUrl } from "@/lib/api";
import { formatTanggalIndonesia } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const res = await getBeritaDetail(slug);
  if (!res.data) {
    return { title: "Berita Tidak Ditemukan" };
  }
  return {
    title: res.data.judul,
    description: res.data.ringkasan,
  };
}

export default async function BeritaDetailPage({ params }) {
  const { slug } = await params;
  const [detailRes, listRes] = await Promise.all([
    getBeritaDetail(slug),
    getBeritaList({ page: 1 }),
  ]);

  if (detailRes.status === 404) {
    notFound();
  }

  if (detailRes.error || !detailRes.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorBanner message={detailRes.error || "Gagal memuat detail berita."} />
      </div>
    );
  }

  const berita = detailRes.data;
  const imgUrl = resolveMediaUrl(berita.gambar_sampul);
  const paragraphs = berita.isi
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const beritaLainnya = (listRes.data?.results || [])
    .filter((item) => item.slug !== berita.slug)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <article className="mx-auto max-w-3xl">
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-light"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Berita</span>
        </Link>

        <header className="mt-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Calendar className="h-4 w-4 text-accent" aria-hidden="true" />
            <time>{formatTanggalIndonesia(berita.tanggal_terbit)}</time>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {berita.judul}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">{berita.ringkasan}</p>
        </header>

        {imgUrl && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <img
              src={imgUrl}
              alt={berita.judul}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        )}

        <div className="article-body mt-8 rounded-2xl border border-border bg-white p-6 text-base leading-relaxed text-ink shadow-sm sm:p-10">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </article>

      {/* Berita lainnya */}
      {beritaLainnya.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-serif text-2xl font-bold text-ink">Berita Lainnya</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {beritaLainnya.map((item) => {
              const thumb = resolveMediaUrl(item.gambar_sampul);
              return (
                <Link
                  key={item.id}
                  href={`/berita/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-primary/5">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.judul}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-primary/40">
                        <Newspaper className="h-8 w-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <time className="text-xs font-semibold text-primary">
                      {formatTanggalIndonesia(item.tanggal_terbit)}
                    </time>
                    <h3 className="mt-1.5 font-serif text-base font-bold leading-snug text-ink group-hover:text-primary">
                      {item.judul}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
