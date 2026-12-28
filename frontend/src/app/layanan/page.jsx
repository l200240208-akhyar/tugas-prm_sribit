import {
  ArrowRight,
  BookOpen,
  HandCoins,
  HeartHandshake,
  Layers,
  Megaphone,
  Music,
  Sprout,
} from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorBanner } from "@/components/StatusViews";
import { getLayananList, resolveMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

const PROGRAM_PER_BIDANG = [
  {
    bidang: "Tabligh",
    icon: Megaphone,
    program: [
      "Kajian Jumat sore dua minggu sekali berkeliling di 11 masjid dan musholla Desa Sribit",
      "Kajian tafsir Kamis sore di Masjid Baiturrahim",
      "Tarawih keliling dan pengajian Ramadan",
      "Salat Idulfitri dan Iduladha di Lapangan Desa Sribit",
      "Pelatihan khatib Jumat dan pemulasaraan jenazah",
    ],
  },
  {
    bidang: "Pendidikan",
    icon: BookOpen,
    program: [
      "Lembaga Bimbingan Belajar Muhammadiyah Sribit",
      "Sribit Menghafal dan Jambore Anak Islam Sribit (JAIS)",
      "Pengelolaan TPQ di Desa Sribit",
      "Pengelolaan Madin Muhammadiyah Sribit pada Senin–Kamis sore",
    ],
  },
  {
    bidang: "Ekonomi",
    icon: Sprout,
    program: [
      "Muhammadiyah Expo yang menghadirkan UMKM Desa Sribit",
      "Pengelolaan sawah kas desa dan AyamMu",
      "Kelas bisnis dan pengembangan usaha warga",
      "Pengembangan usaha ternak sapi dan kambing",
    ],
  },
  {
    bidang: "Sosial",
    icon: HeartHandshake,
    program: [
      "Pasar murah Ramadan",
      "Pelaksanaan kurban terpusat se-Desa Sribit",
      "Pengobatan gratis dan khitanan massal",
      "Program tabungan kurban",
    ],
  },
  {
    bidang: "Zakat, Infak & Sedekah (ZIS)",
    icon: HandCoins,
    program: [
      "Bedug Sedekah dan Sedekah Rosok",
      "Pengelolaan Zakat Fitri dan Zakat Amwal",
      "Donor darah dan santunan fakir miskin",
      "Dukungan operasional Mobil Layanan Umat",
    ],
  },
  {
    bidang: "Olahraga, Seni & Budaya",
    icon: Music,
    program: [
      "Jalan sehat warga Muhammadiyah",
      "Gowes Muhammadiyah menyambut Ramadan",
      "Lomba takbir Iduladha",
      "Inisiasi grup musik dakwah",
    ],
  },
];

export const metadata = {
  title: "Layanan & Program",
  description:
    "Daftar layanan umat, pendidikan keislaman, bakti sosial, kesehatan, dan pemberdayaan ekonomi PRM Sribit.",
};

export default async function LayananPage() {
  const res = await getLayananList();
  const layanan = res.data || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Layanan Umat &amp; Amal Usaha
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
          Layanan &amp; Program PRM Sribit
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          Berbagai inisiatif dakwah, pendidikan, sosial, kesehatan, dan pemberdayaan ekonomi yang
          dijalankan untuk kemaslahatan warga Desa Sribit.
        </p>
      </div>

      {res.error && (
        <div className="mt-8">
          <ErrorBanner message={res.error} />
        </div>
      )}

      {layanan.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-serif text-xl font-bold text-ink group-hover:text-primary">
                    {item.nama}
                  </h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">
                    {item.ringkasan}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <span>Baca Detail Program</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title="Belum ada data layanan"
            description="Layanan dan program kerja PRM Sribit akan segera ditampilkan di halaman ini."
          />
        </div>
      )}

      <section className="mt-16 border-t border-border pt-12">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            Rencana Kerja Tahunan
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl">
            Program Kerja per Bidang
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Ringkasan program berikut diambil dari materi profil PRM Sribit. Waktu
            pelaksanaan dapat menyesuaikan agenda dan keputusan pengurus.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PROGRAM_PER_BIDANG.map(({ bidang, icon: Icon, program }) => (
            <article
              key={bidang}
              className="rounded-2xl border border-border bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-lg font-bold leading-snug text-ink">
                  {bidang}
                </h3>
              </div>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink-muted">
                {program.map((nama) => (
                  <li key={nama} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{nama}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
