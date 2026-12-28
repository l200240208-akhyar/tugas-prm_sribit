import {
  Building2,
  CalendarDays,
  CheckCircle2,
  History,
  Landmark,
  Network,
  Target,
  Users,
} from "lucide-react";
import { EmptyState, ErrorBanner } from "@/components/StatusViews";
import { getPengurus, getProfil, resolveMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

const FAKTA_ORGANISASI = [
  {
    icon: Landmark,
    judul: "Dasar pendirian",
    isi: "Surat Keputusan PDM Kabupaten Klaten Nomor 333/Kep/III.0/B/2025.",
  },
  {
    icon: CalendarDays,
    judul: "Musyawarah Ranting",
    isi: "Pimpinan harian dipilih dalam Musyran periode Muktamar ke-48 pada 18 November 2023 di Aula Madrasah Diniyah Awaliyah Muhammadiyah Sribit.",
  },
];

const ORTOM = [
  "Pimpinan Ranting Aisyiyah Sribit",
  "Pimpinan Ranting Pemuda Muhammadiyah Sribit",
  "Pimpinan Ranting Nasyiatul Aisyiyah Sribit",
];

const ASET_ORGANISASI = [
  "Masjid Al-Furqan Karang Gumul",
  "Musholla Al-Mujahidin Sribit Lor",
  "Musholla Al-Mabruri Karangwetan",
  "BA Sribit Kampus 1",
  "Sawah kering Desa Sribit",
  "Rumah Qur'an Al-Qalam (proses)",
  "BA Sribit Kampus 2 (proses)",
];

export const metadata = {
  title: "Profil & Susunan Pengurus",
  description:
    "Profil, sejarah singkat, visi dan misi, serta susunan pengurus Pimpinan Ranting Muhammadiyah (PRM) Sribit.",
};

export default async function ProfilPage() {
  const [profilRes, pengurusRes] = await Promise.all([
    getProfil(),
    getPengurus(),
  ]);

  const profil = profilRes.data;
  const pengurus = pengurusRes.data || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      {/* Header Halaman */}
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Mengenal Lebih Dekat
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
          Profil {profil?.nama_singkat || "PRM Sribit"}
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          {profil?.jenis || "PRM"} &middot; {profil?.organisasi_induk || "PCM Delanggu (PDM Klaten)"}
        </p>
      </div>

      {profilRes.error && (
        <div className="mt-8">
          <ErrorBanner message={profilRes.error} />
        </div>
      )}

      {profil && (
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Tentang & Sejarah */}
          <div className="space-y-8 lg:col-span-7">
            <section className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5 text-primary">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-serif text-xl font-bold text-ink">Tentang Organisasi</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                {profil.tentang}
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5 text-primary">
                <History className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-serif text-xl font-bold text-ink">Sejarah Singkat</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                {profil.sejarah}
              </p>
            </section>
          </div>

          {/* Visi & Misi */}
          <div className="space-y-8 lg:col-span-5">
            <section className="rounded-2xl bg-primary p-6 text-white shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5 text-accent-light">
                <Target className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-serif text-xl font-bold text-white">Visi</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-emerald-50 sm:text-base">
                {profil.visi}
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5 text-primary">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-serif text-xl font-bold text-ink">Misi</h2>
              </div>
              <ol className="mt-4 space-y-3">
                {profil.misi_list.map((misi, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-primary-dark">
                      {idx + 1}
                    </span>
                    <span>{misi}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      )}

      <section className="mt-16">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            Berdasarkan Materi Profil Organisasi
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl">
            Organisasi &amp; Amal Usaha
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Ringkasan berikut melengkapi profil, sejarah, visi, dan misi PRM Sribit.
          </p>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {FAKTA_ORGANISASI.map(({ icon: Icon, judul, isi }) => (
            <article
              key={judul}
              className="rounded-2xl border border-border bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2.5 text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
                <h3 className="font-serif text-lg font-bold text-ink">{judul}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{isi}</p>
            </article>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5 text-primary">
              <Network className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-serif text-lg font-bold text-ink">
                Organisasi Otonom
              </h3>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-ink-muted">
              {ORTOM.map((nama) => (
                <li key={nama} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{nama}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5 text-primary">
              <Building2 className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-serif text-lg font-bold text-ink">
                Aset &amp; Amal Usaha
              </h3>
            </div>
            <ul className="mt-4 grid gap-2 text-sm text-ink-muted sm:grid-cols-2">
              {ASET_ORGANISASI.map((aset) => (
                <li key={aset} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{aset}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Susunan Pengurus */}
      <section className="mt-16">
        <div className="flex items-center gap-2.5">
          <Users className="h-6 w-6 text-primary" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            Susunan Pengurus
          </h2>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Daftar pimpinan dan pengurus bidang PRM Sribit berdasarkan informasi yang dipublikasikan
          pada website resmi PRM Sribit dan PCM Delanggu. Foto ditampilkan sebagai avatar monogram
          tanpa foto pribadi tanpa izin.
        </p>

        {pengurusRes.error && (
          <div className="mt-6">
            <ErrorBanner message={pengurusRes.error} />
          </div>
        )}

        {pengurus.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pengurus.map((orang) => {
              const fotoUrl = resolveMediaUrl(orang.foto);
              return (
                <article
                  key={orang.id}
                  className="flex flex-col items-center rounded-2xl border border-border bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-accent/50 bg-primary/5">
                    {fotoUrl ? (
                      <img
                        src={fotoUrl}
                        alt={`Avatar ${orang.nama}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-xl font-bold text-primary">
                        {orang.nama.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h3 className="mt-4 font-serif text-base font-bold leading-snug text-ink">
                    {orang.nama}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-primary">{orang.jabatan}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{orang.bidang}</p>
                  <span className="mt-3 rounded-full bg-canvas px-3 py-1 text-[11px] font-semibold text-ink-muted">
                    Periode {orang.periode}
                  </span>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="Data pengurus belum tersedia"
              description="Susunan pengurus akan ditampilkan setelah data dimuat."
            />
          </div>
        )}
      </section>
    </div>
  );
}
