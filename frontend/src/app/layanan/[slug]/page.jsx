import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorBanner } from "@/components/StatusViews";
import { getLayananDetail, resolveMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const res = await getLayananDetail(slug);
  if (!res.data) {
    return { title: "Layanan Tidak Ditemukan" };
  }
  return {
    title: res.data.nama,
    description: res.data.ringkasan,
  };
}

export default async function LayananDetailPage({ params }) {
  const { slug } = await params;
  const res = await getLayananDetail(slug);

  if (res.status === 404) {
    notFound();
  }

  if (res.error || !res.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorBanner message={res.error || "Gagal memuat detail layanan."} />
      </div>
    );
  }

  const layanan = res.data;
  const imgUrl = resolveMediaUrl(layanan.gambar);
  const paragraphs = layanan.deskripsi
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href="/layanan"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-light"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Daftar Layanan</span>
      </Link>

      <header className="mt-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Layanan &amp; Program
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
          {layanan.nama}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{layanan.ringkasan}</p>
      </header>

      {imgUrl && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
          <img src={imgUrl} alt={layanan.nama} className="aspect-[16/9] w-full object-cover" />
        </div>
      )}

      <div className="article-body mt-8 rounded-2xl border border-border bg-white p-6 text-base leading-relaxed text-ink shadow-sm sm:p-10">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary/5 p-6">
        <div>
          <h2 className="font-serif text-lg font-bold text-ink">Ingin bertanya tentang program ini?</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Kirim pesan kepada pengurus PRM Sribit melalui formulir kontak resmi kami.
          </p>
        </div>
        <Link
          href="/kontak"
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
        >
          Hubungi Pengurus
        </Link>
      </div>
    </article>
  );
}
