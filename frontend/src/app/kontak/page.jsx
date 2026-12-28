import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import KontakForm from "@/components/KontakForm";
import { ErrorBanner } from "@/components/StatusViews";
import { getProfil } from "@/lib/api";
import { EMAIL_SEKRETARIAT } from "@/lib/organization";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kontak",
  description:
    "Alamat sekretariat, jam layanan, dan formulir pesan untuk menghubungi Pimpinan Ranting Muhammadiyah (PRM) Sribit.",
};

export default async function KontakPage() {
  const profilRes = await getProfil();
  const profil = profilRes.data;
  const email = profil?.email || EMAIL_SEKRETARIAT;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Hubungi Kami
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
          Kontak {profil?.nama_singkat || "PRM Sribit"}
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          Sampaikan pertanyaan, saran, atau informasi kegiatan kepada pengurus melalui formulir di
          bawah ini.
        </p>
      </div>

      {profilRes.error && (
        <div className="mt-8">
          <ErrorBanner message={profilRes.error} />
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 sm:mt-10 sm:gap-8 lg:grid-cols-12">
        {/* Informasi Sekretariat */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl bg-primary p-6 text-white shadow-sm sm:p-8">
            <h2 className="font-serif text-xl font-bold text-white">Informasi Resmi</h2>
            <p className="mt-2 text-sm text-emerald-100/85">
              Demi perlindungan data pribadi, hanya kontak resmi sekretariat yang dipublikasikan.
            </p>

            <div className="mt-6 space-y-4 text-sm text-emerald-50">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">Alamat</p>
                  <p className="mt-0.5 text-emerald-100/90">
                    {profil?.alamat ||
                      "Sendang, Desa Sribit, Kecamatan Delanggu, Kabupaten Klaten, Jawa Tengah 57471"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">Jam Layanan</p>
                  <p className="mt-0.5 text-emerald-100/90">
                    {profil?.jam_layanan || "Menyesuaikan jadwal kegiatan ranting dan layanan umat"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">Telepon Sekretariat</p>
                  <p className="mt-0.5 text-emerald-100/90">
                    {profil?.telepon || "Belum tersedia"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">Email Resmi</p>
                  <p className="mt-0.5 text-emerald-100/90">
                    <a href={`mailto:${email}`} className="hover:underline">
                      {email}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <section
            aria-labelledby="lokasi-sekretariat"
            className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
          >
            <div className="flex items-center gap-3 px-5 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="lokasi-sekretariat" className="font-serif text-lg font-bold text-ink">
                  Lokasi Sekretariat
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Sendang, Desa Sribit · Delanggu, Klaten
                </p>
              </div>
            </div>
            <iframe
              title="Peta lokasi sekretariat PRM Sribit di Sendang, Desa Sribit"
              src="https://maps.google.com/maps?q=-7.629538%2C110.679484&z=15&output=embed"
              className="block h-60 w-full max-w-full border-0 sm:h-64"
              style={{ width: "100%" }}
              loading="lazy"
            />
            <div className="flex flex-col gap-4 border-t border-border bg-canvas/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Plus Code
                </p>
                <p className="mt-0.5 text-sm font-bold text-ink">
                  9MCH+5QQ{" "}
                  <span className="font-normal tabular-nums text-ink-muted">
                    · -7.629538, 110.679484
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://www.openstreetmap.org/?mlat=-7.629538&mlon=110.679484#map=17/-7.629538/110.679484"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  OpenStreetMap
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=-7.629538,110.679484"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  Petunjuk arah
                </a>
              </div>
            </div>
          </section>
        </aside>

        {/* Formulir Kontak */}
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-8 lg:col-span-7">
          <h2 className="font-serif text-xl font-bold text-ink">Kirim Pesan</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Semua kolom bertanda bintang (<span className="text-red-500">*</span>) wajib diisi.
          </p>
          <div className="mt-6">
            <KontakForm />
          </div>
        </section>
      </div>
    </div>
  );
}
