"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function BeritaSearchForm({ initialQuery = "" }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/berita?page=1&q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/berita");
    }
  };

  const handleClear = () => {
    setQuery("");
    router.push("/berita");
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-lg items-center gap-2" role="search">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari berita berdasarkan judul atau isi..."
          className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-canvas hover:text-ink"
            aria-label="Hapus kata kunci pencarian"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="shrink-0 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
      >
        Cari
      </button>
    </form>
  );
}
