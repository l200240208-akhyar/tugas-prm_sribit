const PUBLIC_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const INTERNAL_BASE = (
  process.env.API_INTERNAL_URL || PUBLIC_BASE
).replace(/\/+$/, "");

/** Base URL API untuk browser (Client Components). */
export function getPublicApiBase() {
  return PUBLIC_BASE;
}

/** Base URL API yang sesuai dengan runtime (Server Component di Docker vs Browser). */
export function getServerApiBase() {
  return typeof window === "undefined" ? INTERNAL_BASE : PUBLIC_BASE;
}

/**
 * Mengubah origin URL media internal Docker (mis. http://api:8000/media/...)
 * menjadi URL publik yang dapat diakses oleh browser (mis. http://localhost:8000/media/...).
 */
export function resolveMediaUrl(url) {
  if (!url) return null;
  if (INTERNAL_BASE !== PUBLIC_BASE && url.startsWith(INTERNAL_BASE)) {
    return `${PUBLIC_BASE}${url.slice(INTERNAL_BASE.length)}`;
  }
  if (url.startsWith("/")) {
    return `${PUBLIC_BASE}${url}`;
  }
  return url;
}

async function fetchJson(path) {
  const base = getServerApiBase();
  try {
    const res = await fetch(`${base}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      return {
        data: null,
        error:
          res.status === 404
            ? "Data tidak ditemukan."
            : `Gagal memuat data dari server (HTTP ${res.status}).`,
        status: res.status,
      };
    }

    const data = await res.json();
    return { data, error: null, status: res.status };
  } catch {
    return {
      data: null,
      error:
        "Tidak dapat terhubung ke server API. Pastikan backend Django sedang berjalan.",
      status: 0,
    };
  }
}

export function getProfil() {
  return fetchJson("/api/profil/");
}

export function getPengurus() {
  return fetchJson("/api/pengurus/");
}

export function getLayananList() {
  return fetchJson("/api/layanan/");
}

export function getLayananDetail(slug) {
  return fetchJson(`/api/layanan/${encodeURIComponent(slug)}/`);
}

export function getBeritaList(params) {
  const qs = new URLSearchParams();
  if (params?.page && params.page > 1) qs.set("page", String(params.page));
  if (params?.search?.trim()) qs.set("search", params.search.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return fetchJson(`/api/berita/${suffix}`);
}

export function getBeritaDetail(slug) {
  return fetchJson(`/api/berita/${encodeURIComponent(slug)}/`);
}

export function getAgendaList(waktu) {
  const suffix = waktu ? `?waktu=${waktu}` : "";
  return fetchJson(`/api/agenda/${suffix}`);
}

export function getTautanTerkait() {
  return fetchJson("/api/tautan/");
}
