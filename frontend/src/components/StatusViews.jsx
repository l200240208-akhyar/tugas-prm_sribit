import { AlertCircle, Inbox } from "lucide-react";

export function ErrorBanner({ title = "Gagal memuat data", message }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-red-800">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({
  title = "Belum ada data",
  description = "Informasi akan segera ditampilkan di sini.",
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-ink-muted">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-serif text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-muted">{description}</p>
    </div>
  );
}

export function LoadingGrid({ count = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-sm"
        >
          <div className="h-44 w-full animate-pulse rounded-xl bg-slate-200/80" />
          <div className="mt-4 h-4 w-24 animate-pulse rounded bg-slate-200/80" />
          <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-slate-200/80" />
          <div className="mt-2 h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="mt-1.5 h-4 w-3/4 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
