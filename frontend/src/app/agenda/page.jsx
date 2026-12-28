import { CalendarCheck2, CalendarClock, MapPin } from "lucide-react";
import { EmptyState, ErrorBanner } from "@/components/StatusViews";
import { getAgendaList } from "@/lib/api";
import { formatWaktuLengkap } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Agenda Kegiatan",
  description:
    "Jadwal agenda mendatang dan riwayat kegiatan yang sudah terlaksana di Pimpinan Ranting Muhammadiyah (PRM) Sribit.",
};

export default async function AgendaPage() {
  const [upcomingRes, pastRes] = await Promise.all([
    getAgendaList("akan-datang"),
    getAgendaList("selesai"),
  ]);

  const upcoming = upcomingRes.data || [];
  const past = pastRes.data || [];
  const apiError = upcomingRes.error || pastRes.error;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Kalender Persyarikatan
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
          Agenda PRM Sribit
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          Daftar kegiatan mendatang dan dokumentasi agenda yang telah terlaksana.
        </p>
      </div>

      {apiError && (
        <div className="mt-8">
          <ErrorBanner message={apiError} />
        </div>
      )}

      {/* Akan Datang */}
      <section className="mt-12">
        <div className="flex items-center gap-2.5">
          <CalendarClock className="h-6 w-6 text-primary" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-bold text-ink">Akan Datang</h2>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-primary-dark">
            {upcoming.length}
          </span>
        </div>

        {upcoming.length > 0 ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-l-4 border-border border-l-accent bg-white p-6 shadow-sm"
              >
                <p className="text-xs font-bold text-primary">
                  {formatWaktuLengkap(item.waktu_mulai)}
                </p>
                <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-ink">
                  {item.nama_kegiatan}
                </h3>
                <p className="mt-2.5 flex items-start gap-1.5 text-sm text-ink-muted">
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
          <div className="mt-6">
            <EmptyState
              title="Belum ada agenda mendatang"
              description="Jadwal kegiatan baru akan diumumkan oleh pengurus PRM Sribit."
            />
          </div>
        )}
      </section>

      {/* Sudah Terlaksana */}
      <section className="mt-16 border-t border-border pt-12">
        <div className="flex items-center gap-2.5">
          <CalendarCheck2 className="h-6 w-6 text-ink-muted" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-bold text-ink">Sudah Terlaksana</h2>
          <span className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-bold text-ink-muted">
            {past.length}
          </span>
        </div>

        {past.length > 0 ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {past.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-border bg-white/80 p-6"
              >
                <p className="text-xs font-semibold text-ink-muted">
                  {formatWaktuLengkap(item.waktu_mulai)}
                </p>
                <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-ink">
                  {item.nama_kegiatan}
                </h3>
                <p className="mt-2.5 flex items-start gap-1.5 text-sm text-ink-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span>{item.tempat}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {item.keterangan}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="Belum ada riwayat agenda"
              description="Agenda yang telah selesai akan tercatat di bagian ini."
            />
          </div>
        )}
      </section>
    </div>
  );
}
