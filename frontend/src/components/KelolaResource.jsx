"use client";

import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/api";
import { authFetch } from "@/lib/auth";
import { formatDateTimeLocalInput, formatWaktuLengkap } from "@/lib/format";

const RESOURCE_CONFIG = {
  agenda: {
    title: "Agenda",
    endpoint: "/api/kelola/agenda/",
    primaryField: "nama_kegiatan",
    summary: (item) => `${formatWaktuLengkap(item.waktu_mulai)} · ${item.tempat}`,
    fields: [
      { name: "nama_kegiatan", label: "Nama Kegiatan", required: true },
      { name: "waktu_mulai", label: "Waktu Mulai", type: "datetime-local", required: true },
      { name: "tempat", label: "Tempat", required: true },
      { name: "keterangan", label: "Keterangan", type: "textarea", required: true },
    ],
  },
  layanan: {
    title: "Layanan / Program",
    endpoint: "/api/kelola/layanan/",
    primaryField: "nama",
    summary: (item) => item.ringkasan,
    fields: [
      { name: "nama", label: "Nama Layanan", required: true },
      {
        name: "slug",
        label: "Slug URL",
        required: false,
        help: "Kosongkan agar slug dibuat otomatis dari nama.",
      },
      { name: "ringkasan", label: "Ringkasan", required: true },
      { name: "deskripsi", label: "Deskripsi", type: "textarea", required: true },
      { name: "gambar", label: "Gambar", type: "file", required: false },
      { name: "urutan", label: "Urutan Tampil", type: "number", defaultValue: 0 },
    ],
  },
  pengurus: {
    title: "Pengurus",
    endpoint: "/api/kelola/pengurus/",
    primaryField: "nama",
    summary: (item) => `${item.jabatan} · ${item.bidang} · Periode ${item.periode}`,
    fields: [
      { name: "nama", label: "Nama", required: true },
      { name: "jabatan", label: "Jabatan", required: true },
      { name: "bidang", label: "Bidang", required: true, defaultValue: "Pimpinan Harian" },
      { name: "periode", label: "Periode", required: true, defaultValue: "2022–2027" },
      { name: "foto", label: "Foto", type: "file", required: false },
      { name: "urutan", label: "Urutan Tampil", type: "number", defaultValue: 0 },
    ],
  },
  profil: {
    title: "Profil Organisasi",
    endpoint: "/api/kelola/profil/",
    single: true,
    allowDelete: false,
    primaryField: "nama",
    summary: (item) => `${item.nama_singkat} · ${item.organisasi_induk}`,
    fields: [
      { name: "nama", label: "Nama Organisasi", required: true },
      { name: "nama_singkat", label: "Nama Singkat", required: true },
      {
        name: "jenis",
        label: "Jenis Organisasi",
        type: "select",
        required: true,
        options: [
          ["PRM", "PRM"],
          ["AUM pendidikan", "AUM Pendidikan"],
          ["AUM kesehatan", "AUM Kesehatan"],
          ["AUM sosial", "AUM Sosial"],
          ["AUM ekonomi", "AUM Ekonomi"],
          ["AUM lainnya", "AUM Lainnya"],
        ],
      },
      { name: "organisasi_induk", label: "Organisasi Induk", required: true },
      { name: "tagline", label: "Tagline", required: true },
      { name: "tentang", label: "Tentang", type: "textarea", required: true },
      { name: "sejarah", label: "Sejarah", type: "textarea", required: true },
      { name: "visi", label: "Visi", type: "textarea", required: true },
      { name: "misi", label: "Misi (satu per baris)", type: "textarea", required: true },
      { name: "alamat", label: "Alamat", type: "textarea", required: true },
      { name: "telepon", label: "Telepon", required: false },
      { name: "email", label: "Email", type: "email", required: false },
      { name: "jam_layanan", label: "Jam Layanan", required: false },
      { name: "gambar_utama", label: "Gambar Utama", type: "file", required: false },
      { name: "angka_1_label", label: "Label Angka 1", required: true },
      { name: "angka_1_nilai", label: "Nilai Angka 1", required: true },
      { name: "angka_2_label", label: "Label Angka 2", required: true },
      { name: "angka_2_nilai", label: "Nilai Angka 2", required: true },
      { name: "angka_3_label", label: "Label Angka 3", required: true },
      { name: "angka_3_nilai", label: "Nilai Angka 3", required: true },
    ],
  },
  tautan: {
    title: "Tautan Terkait",
    endpoint: "/api/kelola/tautan/",
    primaryField: "nama",
    summary: (item) => item.url,
    fields: [
      { name: "nama", label: "Nama Tautan", required: true },
      { name: "url", label: "URL", type: "url", required: true },
      { name: "urutan", label: "Urutan Tampil", type: "number", defaultValue: 0 },
    ],
  },
  pengguna: {
    title: "Pengguna",
    endpoint: "/api/kelola/pengguna/",
    primaryField: "username",
    optionsEndpoint: "/api/kelola/grup/",
    summary: (item, options) => {
      const groups = (item.groups || [])
        .map((id) => options.groups?.find((group) => group.id === id)?.name)
        .filter(Boolean);
      const role = item.is_superuser ? "Superuser" : item.is_staff ? "Staf" : "Pengguna";
      return [item.email, role, groups.length ? groups.join(", ") : null].filter(Boolean).join(" · ");
    },
    fields: [
      { name: "username", label: "Nama Pengguna", required: true },
      {
        name: "password",
        label: "Kata Sandi",
        type: "password",
        requiredOnCreate: true,
        help: "Saat mengubah akun, kosongkan bila tidak ingin mengganti kata sandi.",
      },
      { name: "email", label: "Email", type: "email", required: false },
      { name: "first_name", label: "Nama Depan", required: false },
      { name: "last_name", label: "Nama Belakang", required: false },
      { name: "groups", label: "Grup", type: "multiselect", optionsKey: "groups", required: false },
      { name: "is_active", label: "Akun Aktif", type: "checkbox", defaultValue: true },
      { name: "is_staff", label: "Staf", type: "checkbox", defaultValue: false },
      { name: "is_superuser", label: "Superuser", type: "checkbox", defaultValue: false },
    ],
  },
  grup: {
    title: "Grup",
    endpoint: "/api/kelola/grup/",
    primaryField: "name",
    optionsEndpoint: "/api/kelola/izin/",
    summary: (item) => `${item.permissions?.length || 0} izin`,
    fields: [
      { name: "name", label: "Nama Grup", required: true },
      {
        name: "permissions",
        label: "Izin",
        type: "multiselect",
        optionsKey: "permissions",
        required: false,
      },
    ],
  },
};

function optionLabel(option, source) {
  if (source === "permissions") {
    return `${option.app_label}.${option.model}: ${option.name}`;
  }
  return option.name;
}

function getInitialForm(config, item) {
  return Object.fromEntries(
    config.fields.map((field) => {
      if (field.type === "file" || field.type === "password") {
        return [field.name, ""];
      }
      if (field.type === "datetime-local") {
        return [field.name, item?.[field.name] ? formatDateTimeLocalInput(item[field.name]) : ""];
      }
      if (field.type === "multiselect") {
        return [field.name, item?.[field.name] || []];
      }
      return [field.name, item?.[field.name] ?? field.defaultValue ?? (field.type === "checkbox" ? false : "")];
    }),
  );
}

function errorText(error) {
  if (Array.isArray(error)) return error.join(" ");
  return typeof error === "string" ? error : "";
}

function resourceItems(data, single) {
  if (single) return data && typeof data === "object" ? [data] : [];
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export default function KelolaResource({ resourceId, staff, onUnauthorized }) {
  const config = RESOURCE_CONFIG[resourceId];
  const [items, setItems] = useState([]);
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(() => getInitialForm(config, null));

  const fetchData = useCallback(async () => {
    try {
      const response = await authFetch(config.endpoint);
      if (response.status === 401) {
        return { unauthorized: true };
      }
      if (response.status === 404 && config.single) {
        return { items: [] };
      }
      if (!response.ok) {
        return {
          error: `Gagal memuat ${config.title.toLowerCase()} (HTTP ${response.status}).`,
        };
      }
      const data = await response.json();
      return { items: resourceItems(data, config.single) };
    } catch {
      return {
        error: `Tidak dapat terhubung ke server saat memuat ${config.title.toLowerCase()}.`,
      };
    }
  }, [config]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    const result = await fetchData();
    if (result.unauthorized) {
      onUnauthorized();
    } else if (result.error) {
      setNotice({ type: "error", text: result.error });
    } else {
      setItems(result.items);
    }
    setLoading(false);
  }, [fetchData, onUnauthorized]);

  useEffect(() => {
    let active = true;
    const loadOptions = async () => {
      if (!config.optionsEndpoint) {
        return;
      }
      try {
        const response = await authFetch(config.optionsEndpoint);
        if (!active) return;
        if (response.status === 401) {
          onUnauthorized();
          return;
        }
        if (!response.ok) {
          setNotice({ type: "error", text: `Gagal memuat pilihan form (HTTP ${response.status}).` });
          return;
        }
        const data = await response.json();
        const key = resourceId === "pengguna" ? "groups" : "permissions";
        setOptions((prev) => ({ ...prev, [key]: resourceItems(data, false) }));
      } catch {
        if (active) {
          setNotice({ type: "error", text: "Tidak dapat memuat pilihan grup atau izin dari server." });
        }
      }
    };
    loadOptions();
    return () => {
      active = false;
    };
  }, [config.optionsEndpoint, onUnauthorized, resourceId]);

  useEffect(() => {
    let active = true;
    fetchData().then((result) => {
      if (!active) return;
      if (result.unauthorized) {
        onUnauthorized();
      } else if (result.error) {
        setNotice({ type: "error", text: result.error });
      } else {
        setItems(result.items);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchData, onUnauthorized]);

  const openCreateForm = () => {
    setEditingItem(null);
    setForm(getInitialForm(config, null));
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    setForm(getInitialForm(config, item));
    setFormErrors({});
    setShowForm(true);
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field.name]: value }));
    if (formErrors[field.name]) {
      setFormErrors((prev) => ({ ...prev, [field.name]: undefined }));
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormErrors({});
    setNotice(null);

    try {
      const hasFile = config.fields.some(
        (field) => field.type === "file" && form[field.name] instanceof File,
      );
      const body = hasFile ? new FormData() : {};
      for (const field of config.fields) {
        const value = form[field.name];
        if (field.type === "file") {
          if (value instanceof File) body.append(field.name, value);
          continue;
        }
        if (field.type === "password" && !value) continue;

        let serializedValue = value;
        if (field.type === "datetime-local" && value) {
          serializedValue = new Date(value).toISOString();
        } else if (field.type === "number" && value !== "") {
          serializedValue = Number(value);
        }

        if (hasFile) {
          body.append(
            field.name,
            Array.isArray(serializedValue) ? JSON.stringify(serializedValue) : String(serializedValue),
          );
        } else {
          body[field.name] = serializedValue;
        }
      }

      const method = editingItem ? "PATCH" : "POST";
      const url = config.single && editingItem ? config.endpoint : editingItem
        ? `${config.endpoint}${editingItem.id}/`
        : config.endpoint;
      const init = { method, body };
      if (!hasFile) {
        init.headers = { "Content-Type": "application/json" };
        init.body = JSON.stringify(body);
      }

      const response = await authFetch(url, init);
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 400 && data && typeof data === "object") {
          setFormErrors(data);
        } else {
          setNotice({
            type: "error",
            text: data.detail || `Gagal menyimpan ${config.title.toLowerCase()} (HTTP ${response.status}).`,
          });
        }
        return;
      }

      setShowForm(false);
      setNotice({
        type: "success",
        text: `${config.title} berhasil ${editingItem ? "diperbarui" : "ditambahkan"}.`,
      });
      await refreshData();
    } catch {
      setNotice({ type: "error", text: `Terjadi kesalahan saat menyimpan ${config.title.toLowerCase()}.` });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus "${item[config.primaryField]}" secara permanen?`)) return;
    setDeletingId(item.id);
    setNotice(null);
    try {
      const response = await authFetch(`${config.endpoint}${item.id}/`, { method: "DELETE" });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok && response.status !== 204) {
        const data = await response.json().catch(() => ({}));
        setNotice({
          type: "error",
          text: data.detail || `Gagal menghapus data (HTTP ${response.status}).`,
        });
        return;
      }
      setNotice({ type: "success", text: `${config.title} berhasil dihapus.` });
      await refreshData();
    } catch {
      setNotice({ type: "error", text: `Tidak dapat menghapus ${config.title.toLowerCase()} karena koneksi server bermasalah.` });
    } finally {
      setDeletingId(null);
    }
  };

  const activeSuperuserCount = items.filter((item) => item.is_superuser && item.is_active).length;
  const canDeleteItem = (item) => {
    if (resourceId !== "pengguna") return true;
    if (item.id === staff?.id) return false;
    return !(item.is_superuser && item.is_active && activeSuperuserCount <= 1);
  };

  return (
    <section className="min-w-0">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">{config.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola data {config.title.toLowerCase()} yang ditampilkan pada website.
          </p>
        </div>
        {(!config.single || items.length === 0) && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-light"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah {config.title}</span>
          </button>
        )}
      </div>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <span className="flex items-center gap-2">
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            {notice.text}
          </span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Tutup notifikasi">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-ink-muted">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            Memuat data...
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-ink-muted">
            Belum ada data {config.title.toLowerCase()}. Gunakan tombol tambah untuk membuat data baru.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => {
              const canDelete = config.allowDelete !== false && canDeleteItem(item);
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">
                      {item[config.primaryField] || "(tanpa nama)"}
                    </h3>
                    <p className="mt-1 break-words text-sm text-ink-muted">
                      {config.summary(item, options)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-primary"
                      aria-label={`Ubah ${config.title}: ${item[config.primaryField]}`}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>
                    {config.allowDelete !== false && (
                      <button
                        type="button"
                        disabled={!canDelete || deletingId === item.id}
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label={`Hapus ${config.title}: ${item[config.primaryField]}`}
                        title={!canDelete ? "Akun sendiri atau superuser aktif terakhir tidak dapat dihapus." : undefined}
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-form-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
              <h2 id="resource-form-title" className="font-serif text-xl font-bold text-ink">
                {editingItem ? `Ubah ${config.title}` : `Tambah ${config.title}`}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
                aria-label="Tutup form"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2">
              {config.fields.map((field) => {
                const error = errorText(formErrors[field.name]);
                const required = field.required ?? (field.requiredOnCreate && !editingItem);
                const wide = ["textarea", "file", "multiselect"].includes(field.type);
                const sharedClass =
                  "mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";
                const fieldOptions = field.options || options[field.optionsKey] || [];

                return (
                  <div key={field.name} className={wide ? "sm:col-span-2" : ""}>
                    {field.type === "checkbox" ? (
                      <label className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-3.5 py-2.5 text-sm font-semibold text-ink">
                        <input
                          type="checkbox"
                          checked={Boolean(form[field.name])}
                          onChange={(event) => handleFieldChange(field, event.target.checked)}
                          className="h-4 w-4 accent-primary"
                        />
                        {field.label}
                      </label>
                    ) : (
                      <>
                        <label htmlFor={`resource-${field.name}`} className="block text-sm font-semibold text-ink">
                          {field.label}
                          {required && <span className="ml-1 text-red-500">*</span>}
                        </label>
                        {field.type === "textarea" ? (
                          <textarea
                            id={`resource-${field.name}`}
                            required={required}
                            rows={field.name === "isi" ? 7 : 4}
                            value={form[field.name]}
                            onChange={(event) => handleFieldChange(field, event.target.value)}
                            className={sharedClass}
                          />
                        ) : field.type === "select" ? (
                          <select
                            id={`resource-${field.name}`}
                            required={required}
                            value={form[field.name]}
                            onChange={(event) => handleFieldChange(field, event.target.value)}
                            className={sharedClass}
                          >
                            {field.options.map(([value, label]) => (
                              <option key={value} value={value}>{label}</option>
                            ))}
                          </select>
                        ) : field.type === "multiselect" ? (
                          <select
                            id={`resource-${field.name}`}
                            multiple
                            value={(form[field.name] || []).map(String)}
                            onChange={(event) =>
                              handleFieldChange(
                                field,
                                Array.from(event.target.selectedOptions, (option) => Number(option.value)),
                              )
                            }
                            className={`${sharedClass} min-h-36`}
                          >
                            {fieldOptions.map((option) => (
                              <option key={option.id} value={option.id}>
                                {optionLabel(option, field.optionsKey)}
                              </option>
                            ))}
                          </select>
                        ) : field.type === "file" ? (
                          <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
                            <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {form[field.name]?.name || "Pilih gambar (maks. 4 MB)"}
                            </span>
                            <input
                              id={`resource-${field.name}`}
                              type="file"
                              accept="image/*"
                              onChange={(event) => handleFieldChange(field, event.target.files?.[0] || "")}
                              className="sr-only"
                            />
                          </label>
                        ) : (
                          <input
                            id={`resource-${field.name}`}
                            type={field.type || "text"}
                            required={required}
                            min={field.type === "number" ? 0 : undefined}
                            value={form[field.name]}
                            onChange={(event) => handleFieldChange(field, event.target.value)}
                            className={sharedClass}
                          />
                        )}
                        {field.help && <p className="mt-1.5 text-xs text-ink-muted">{field.help}</p>}
                      </>
                    )}
                    {error && <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">{error}</p>}
                  </div>
                );
              })}

              {formErrors.detail && (
                <p className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {errorText(formErrors.detail)}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-light disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export { RESOURCE_CONFIG };
