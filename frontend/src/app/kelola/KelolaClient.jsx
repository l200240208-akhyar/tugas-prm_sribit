"use client";

import {
  Building2,
  CalendarDays,
  AlertCircle,
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  ImagePlus,
  Link2,
  Loader2,
  LogOut,
  Mail,
  MailOpen,
  Newspaper,
  Pencil,
  Plus,
  Shield,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/api";
import { authFetch, clearTokens, getAccessToken } from "@/lib/auth";
import KelolaResource from "@/components/KelolaResource";
import {
  formatDateTimeLocalInput,
  formatTanggalIndonesia,
  formatWaktuLengkap,
} from "@/lib/format";

const EMPTY_FORM = {
  judul: "",
  ringkasan: "",
  isi: "",
  status: "draf",
  tanggal_terbit: formatDateTimeLocalInput(),
  gambar_sampul: null,
};

const RESOURCE_GROUPS = [
  {
    label: "Konten Website",
    items: [
      { id: "berita", label: "Berita", icon: Newspaper },
      { id: "agenda", label: "Agenda", icon: CalendarDays },
      { id: "layanan", label: "Layanan / Program", icon: BriefcaseBusiness },
      { id: "pengurus", label: "Pengurus", icon: UsersRound },
      { id: "profil", label: "Profil Organisasi", icon: Building2 },
      { id: "tautan", label: "Tautan Terkait", icon: Link2 },
    ],
  },
  {
    label: "Komunikasi",
    items: [{ id: "pesan", label: "Pesan Masuk", icon: Mail }],
  },
  {
    label: "Akun & Otorisasi",
    superuserOnly: true,
    items: [
      { id: "pengguna", label: "Pengguna", icon: UserRound },
      { id: "grup", label: "Grup & Izin", icon: Shield },
    ],
  },
];

export default function KelolaClient() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [staff, setStaff] = useState(null);
  const [tab, setTab] = useState("berita");

  const [beritaList, setBeritaList] = useState([]);
  const [pesanList, setPesanList] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState(null);

  // State modal/form berita
  const [showForm, setShowForm] = useState(false);
  const [editingBerita, setEditingBerita] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [savingBerita, setSavingBerita] = useState(false);

  // State detail pesan
  const [selectedPesan, setSelectedPesan] = useState(null);
  const [markingId, setMarkingId] = useState(null);
  const [deletingPesanId, setDeletingPesanId] = useState(null);

  const redirectToLogin = useCallback(() => {
    clearTokens();
    router.replace("/masuk");
  }, [router]);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [beritaRes, pesanRes] = await Promise.all([
        authFetch("/api/kelola/berita/"),
        authFetch("/api/kelola/pesan/"),
      ]);

      if (beritaRes.status === 401 || pesanRes.status === 401) {
        redirectToLogin();
        return;
      }

      if (beritaRes.ok) {
        const bData = await beritaRes.json();
        setBeritaList(Array.isArray(bData) ? bData : bData.results || []);
      }
      if (pesanRes.ok) {
        const pData = await pesanRes.json();
        setPesanList(Array.isArray(pData) ? pData : pData.results || []);
      }
    } catch {
      setNotice({
        type: "error",
        text: "Gagal memuat data dari server API. Pastikan backend sedang aktif.",
      });
    } finally {
      setLoadingData(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!getAccessToken()) {
        redirectToLogin();
        return;
      }
      try {
        const meRes = await authFetch("/api/kelola/me/");
        if (!active) return;
        if (!meRes.ok) {
          redirectToLogin();
          return;
        }
        const meData = await meRes.json();
        setStaff(meData);
        setCheckingAuth(false);
        await loadData();
      } catch {
        if (active) {
          redirectToLogin();
        }
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [loadData, redirectToLogin]);

  const handleLogout = () => {
    clearTokens();
    router.replace("/masuk");
  };

  const openCreateForm = () => {
    setEditingBerita(null);
    setForm({
      ...EMPTY_FORM,
      tanggal_terbit: formatDateTimeLocalInput(),
    });
    setPreviewUrl(null);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingBerita(item);
    setForm({
      judul: item.judul,
      ringkasan: item.ringkasan,
      isi: item.isi,
      status: item.status,
      tanggal_terbit: formatDateTimeLocalInput(item.tanggal_terbit),
      gambar_sampul: null,
    });
    setPreviewUrl(resolveMediaUrl(item.gambar_sampul));
    setFormErrors({});
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setForm((prev) => ({ ...prev, gambar_sampul: null }));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFormErrors((prev) => ({
        ...prev,
        gambar_sampul: ["Ukuran file melebihi batas maksimal 4 MB."],
      }));
      return;
    }
    setFormErrors((prev) => ({ ...prev, gambar_sampul: [] }));
    setForm((prev) => ({ ...prev, gambar_sampul: file }));
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSaveBerita = async (e) => {
    e.preventDefault();
    setSavingBerita(true);
    setFormErrors({});
    setNotice(null);

    try {
      const fd = new FormData();
      fd.append("judul", form.judul);
      fd.append("ringkasan", form.ringkasan);
      fd.append("isi", form.isi);
      fd.append("status", form.status);
      fd.append("tanggal_terbit", new Date(form.tanggal_terbit).toISOString());
      if (form.gambar_sampul) {
        fd.append("gambar_sampul", form.gambar_sampul);
      }

      const url = editingBerita
        ? `/api/kelola/berita/${editingBerita.id}/`
        : "/api/kelola/berita/";
      const method = editingBerita ? "PATCH" : "POST";

      const res = await authFetch(url, { method, body: fd });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 400 && data && typeof data === "object") {
          setFormErrors(data);
        } else {
          setNotice({
            type: "error",
            text: data?.detail || `Gagal menyimpan berita (HTTP ${res.status}).`,
          });
        }
        return;
      }

      setShowForm(false);
      setNotice({
        type: "success",
        text: editingBerita
          ? "Perubahan berita berhasil disimpan."
          : "Berita baru berhasil ditambahkan.",
      });
      await loadData();
    } catch {
      setNotice({
        type: "error",
        text: "Gagal terhubung ke server saat menyimpan berita.",
      });
    } finally {
      setSavingBerita(false);
    }
  };

  const handleDeleteBerita = async (item) => {
    const confirmed = window.confirm(
      `Hapus berita "${item.judul}" secara permanen?`,
    );
    if (!confirmed) return;

    setNotice(null);
    try {
      const res = await authFetch(`/api/kelola/berita/${item.id}/`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok && res.status !== 204) {
        setNotice({ type: "error", text: `Gagal menghapus berita (HTTP ${res.status}).` });
        return;
      }
      setNotice({ type: "success", text: `Berita "${item.judul}" berhasil dihapus.` });
      await loadData();
    } catch {
      setNotice({ type: "error", text: "Gagal terhubung ke server saat menghapus berita." });
    }
  };

  const handleMarkAsRead = async (item) => {
    setMarkingId(item.id);
    setNotice(null);
    try {
      const res = await authFetch(`/api/kelola/pesan/${item.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sudah_dibaca: true }),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok) {
        setNotice({ type: "error", text: "Gagal memperbarui status pesan." });
        return;
      }
      const updated = await res.json();
      setPesanList((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      if (selectedPesan?.id === updated.id) {
        setSelectedPesan(updated);
      }
      setNotice({ type: "success", text: "Pesan ditandai sudah dibaca." });
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setMarkingId(null);
    }
  };

  const handleDeletePesan = async (item) => {
    const confirmed = window.confirm(
      `Hapus pesan "${item.subjek}" dari ${item.nama} secara permanen?`,
    );
    if (!confirmed) return;

    setDeletingPesanId(item.id);
    setNotice(null);
    try {
      const res = await authFetch(`/api/kelola/pesan/${item.id}/`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok && res.status !== 204) {
        setNotice({
          type: "error",
          text: `Gagal menghapus pesan (HTTP ${res.status}).`,
        });
        return;
      }
      setPesanList((prev) => prev.filter((p) => p.id !== item.id));
      if (selectedPesan?.id === item.id) {
        setSelectedPesan(null);
      }
      setNotice({ type: "success", text: `Pesan "${item.subjek}" berhasil dihapus.` });
    } catch {
      setNotice({ type: "error", text: "Gagal terhubung ke server saat menghapus pesan." });
    } finally {
      setDeletingPesanId(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-24 text-ink-muted">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium">Memeriksa sesi pengurus...</p>
      </div>
    );
  }

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header Dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            Dashboard Pengurus
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
            Kelola Konten PRM Sribit
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Masuk sebagai <strong className="text-ink">{staff?.full_name || staff?.username}</strong>{" "}
            ({staff?.username})
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Notifikasi */}
      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`mt-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded p-1 hover:bg-black/5"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-8 grid min-w-0 gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav
          aria-label="Menu pengelolaan"
          className="min-w-0 rounded-2xl border border-border bg-white p-2 shadow-sm lg:sticky lg:top-24 lg:self-start lg:p-3"
        >
          <div className="flex gap-2 overflow-x-auto lg:block lg:overflow-visible">
            {RESOURCE_GROUPS.filter((group) => !group.superuserOnly || staff?.is_superuser).map(
              (group) => (
                <div key={group.label} className="shrink-0 lg:mb-5 lg:last:mb-0">
                  <p className="hidden px-3 text-[11px] font-bold uppercase tracking-wider text-ink-muted lg:block">
                    {group.label}
                  </p>
                  <div className="flex gap-1 lg:mt-2 lg:flex-col">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const count =
                        item.id === "berita"
                          ? beritaList.length
                          : item.id === "pesan"
                            ? pesanList.length
                            : null;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTab(item.id)}
                          aria-pressed={tab === item.id}
                          className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors lg:w-full ${
                            tab === item.id
                              ? "bg-primary text-white"
                              : "text-ink-muted hover:bg-canvas hover:text-ink"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{item.label}{count === null ? "" : ` (${count})`}</span>
                          {item.id === "pesan" && unreadCount > 0 && (
                            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-primary-dark">
                              {unreadCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ),
            )}
          </div>
        </nav>

        <div className="min-w-0">
          {(tab === "berita" || tab === "pesan") && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-ink">
                  {tab === "berita" ? "Berita" : "Pesan Masuk"}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {tab === "berita"
                    ? "Tambah, ubah, dan hapus berita website."
                    : "Baca pesan masyarakat dan tandai statusnya."}
                </p>
              </div>
              {tab === "berita" && (
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-light"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Berita</span>
                </button>
              )}
            </div>
          )}

      {/* Konten Tab Berita */}
      {tab === "berita" && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
          {loadingData ? (
            <div className="flex items-center justify-center py-16 text-sm text-ink-muted">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
              Memuat daftar berita...
            </div>
          ) : beritaList.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-ink-muted">
              Belum ada berita. Klik tombol <strong>Tambah Berita</strong> untuk membuat berita baru.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-5 py-3.5">Berita</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Tanggal Terbit</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {beritaList.map((item) => {
                    const thumb = resolveMediaUrl(item.gambar_sampul);
                    return (
                      <tr key={item.id} className="hover:bg-canvas/50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt=""
                                className="h-12 w-20 shrink-0 rounded-lg border border-border object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-canvas text-ink-muted">
                                <Newspaper className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">{item.judul}</p>
                              <p className="line-clamp-1 text-xs text-ink-muted">
                                {item.ringkasan}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              item.status === "terbit"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {item.status === "terbit" ? "Terbit" : "Draf"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
                          {formatTanggalIndonesia(item.tanggal_terbit)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {item.status === "terbit" && (
                              <Link
                                href={`/berita/${item.slug}`}
                                target="_blank"
                                className="rounded-lg border border-border p-2 text-ink-muted hover:bg-canvas hover:text-primary"
                                title="Lihat berita publik"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              className="rounded-lg border border-border p-2 text-ink-muted hover:bg-canvas hover:text-primary"
                              title="Ubah berita"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBerita(item)}
                              className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                              title="Hapus berita"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Konten Tab Pesan Masuk */}
      {tab === "pesan" && (
        <section className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {loadingData ? (
              <div className="flex items-center justify-center rounded-2xl border border-border bg-white py-12 text-sm text-ink-muted">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
                Memuat pesan...
              </div>
            ) : pesanList.length === 0 ? (
              <div className="rounded-2xl border border-border bg-white px-6 py-12 text-center text-sm text-ink-muted">
                Belum ada pesan masuk dari masyarakat.
              </div>
            ) : (
              pesanList.map((pesan) => {
                const selected = selectedPesan?.id === pesan.id;
                return (
                  <button
                    key={pesan.id}
                    type="button"
                    onClick={() => setSelectedPesan(pesan)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : pesan.sudah_dibaca
                          ? "border-border bg-white hover:bg-canvas/60"
                          : "border-accent/60 bg-accent-soft/40 hover:bg-accent-soft/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        {pesan.sudah_dibaca ? (
                          <MailOpen className="h-3.5 w-3.5 text-ink-muted" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-accent" />
                        )}
                        <span className={pesan.sudah_dibaca ? "text-ink-muted" : "text-primary-dark"}>
                          {pesan.sudah_dibaca ? "Sudah dibaca" : "Belum dibaca"}
                        </span>
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {formatTanggalIndonesia(pesan.waktu_kirim)}
                      </span>
                    </div>
                    <p className="mt-2 font-semibold text-ink">{pesan.subjek}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Dari: {pesan.nama} &middot; {pesan.email}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7">
            {selectedPesan ? (
              <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                  <div>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        selectedPesan.sudah_dibaca
                          ? "bg-slate-100 text-slate-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {selectedPesan.sudah_dibaca ? "Sudah dibaca" : "Belum dibaca"}
                    </span>
                    <h2 className="mt-2 font-serif text-xl font-bold text-ink">
                      {selectedPesan.subjek}
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      <strong className="text-ink">{selectedPesan.nama}</strong> ({selectedPesan.email})
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Diterima: {formatWaktuLengkap(selectedPesan.waktu_kirim)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!selectedPesan.sudah_dibaca && (
                      <button
                        type="button"
                        disabled={markingId === selectedPesan.id || deletingPesanId === selectedPesan.id}
                        onClick={() => handleMarkAsRead(selectedPesan)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-light disabled:opacity-60"
                      >
                        {markingId === selectedPesan.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>Tandai Sudah Dibaca</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={deletingPesanId === selectedPesan.id || markingId === selectedPesan.id}
                      onClick={() => handleDeletePesan(selectedPesan)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                    >
                      {deletingPesanId === selectedPesan.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      <span>Hapus Pesan</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {selectedPesan.pesan}
                </div>
                <p className="mt-6 rounded-xl bg-canvas px-4 py-3 text-xs text-ink-muted">
                  Catatan: Isi pesan masuk bersifat baca-saja dan tidak dapat diubah atau dibuat dari
                  dashboard pengurus, namun pengurus dapat menandai sudah dibaca atau menghapus pesan.
                </p>
              </div>
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-ink-muted">
                <Mail className="h-8 w-8 text-border" aria-hidden="true" />
                <p className="mt-3">Pilih salah satu pesan di sebelah kiri untuk membaca isinya.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {tab !== "berita" && tab !== "pesan" && (
        <KelolaResource
          key={tab}
          resourceId={tab}
          staff={staff}
          onUnauthorized={redirectToLogin}
        />
      )}

      {/* Modal Tambah / Ubah Berita */}
      {tab === "berita" && showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-berita-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
              <h2 id="modal-berita-title" className="font-serif text-xl font-bold text-ink">
                {editingBerita ? "Ubah Berita" : "Tambah Berita Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
                aria-label="Tutup form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBerita} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink">Judul Berita *</label>
                <input
                  type="text"
                  value={form.judul}
                  onChange={(e) => setForm((prev) => ({ ...prev, judul: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
                {formErrors.judul?.length > 0 && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.judul.join(" ")}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink">Ringkasan *</label>
                <textarea
                  rows={2}
                  value={form.ringkasan}
                  onChange={(e) => setForm((prev) => ({ ...prev, ringkasan: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
                {formErrors.ringkasan?.length > 0 && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.ringkasan.join(" ")}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink">Isi Berita *</label>
                <textarea
                  rows={6}
                  value={form.isi}
                  onChange={(e) => setForm((prev) => ({ ...prev, isi: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
                {formErrors.isi?.length > 0 && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.isi.join(" ")}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-ink">Status Terbit</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  >
                    <option value="draf">Draf (belum tampil ke publik)</option>
                    <option value="terbit">Terbit (tampil ke publik)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-ink">Tanggal Terbit</label>
                  <input
                    type="datetime-local"
                    value={form.tanggal_terbit}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, tanggal_terbit: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink">
                  Gambar Sampul (maks. 4 MB)
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Pilih Gambar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="sr-only"
                    />
                  </label>
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Pratinjau sampul"
                      className="h-16 w-28 rounded-lg border border-border object-cover"
                    />
                  )}
                </div>
                {formErrors.gambar_sampul?.length > 0 && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.gambar_sampul.join(" ")}</p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingBerita}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-light disabled:opacity-60"
                >
                  {savingBerita && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingBerita ? "Simpan Perubahan" : "Simpan Berita"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
